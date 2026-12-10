-- Historial de solo inserción. UPDATE nunca; DELETE solo cuando un script de datos
-- de ejemplo lo habilita dentro de su propia transacción.
CREATE FUNCTION forbid_event_changes() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' AND current_setting('ecotrack.allow_purge', true) = 'on' THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'incident_events es de solo inserción';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER incident_events_append_only
BEFORE UPDATE OR DELETE ON incident_events
FOR EACH ROW EXECUTE FUNCTION forbid_event_changes();
--> statement-breakpoint
INSERT INTO app_config (key, value) VALUES
  ('ai_enabled', 'true'),
  ('ai_rate_limit_per_hour', '10'),
  ('ai_budget_usd', '5'),
  -- Precios sin verificar: reemplazar por los de la cuenta (docs/pendientes.md).
  ('ai_price_input_per_mtok_usd', '1'),
  ('ai_price_output_per_mtok_usd', '6'),
  ('crews', '["Cuadrilla de plomería", "Cuadrilla de aseo", "Cuadrilla de jardinería", "Cuadrilla de infraestructura"]')
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO priority_rules (kind, key, value) VALUES
  ('impact', 'category:C1', 'alto'),
  ('impact', 'category:C2', 'medio'),
  ('impact', 'category:C3', 'alto'),
  ('impact', 'category:C4', 'medio'),
  ('impact', 'category:C5', 'alto'),
  ('impact', 'category:C6', 'bajo'),
  ('impact', 'space:aula', 'alto'),
  ('impact', 'space:baño', 'alto'),
  ('impact', 'space:pasillo', 'medio'),
  ('urgency', 'default', 'media'),
  ('urgency', 'high_age_hours', '72')
ON CONFLICT (kind, key) DO NOTHING;
--> statement-breakpoint
INSERT INTO sla_targets (priority, hours) VALUES ('P1', 24), ('P2', 72), ('P3', 168), ('P4', 336)
ON CONFLICT (priority) DO NOTHING;
--> statement-breakpoint
CREATE FUNCTION is_on_time(i incidents) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT i.resolved_at - i.created_at <= make_interval(hours => s.hours)
  FROM sla_targets s
  WHERE s.priority = coalesce(i.confirmed_priority, i.suggested_priority, 'P3');
$$;
--> statement-breakpoint
CREATE VIEW location_paths AS
WITH RECURSIVE tree AS (
  SELECT id, id AS building_id, name AS building_name, NULL::text AS floor_name,
         NULL::text AS space_name, type
  FROM campus_locations WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, t.building_id, t.building_name,
         CASE WHEN c.level = 'floor' THEN c.name ELSE t.floor_name END,
         CASE WHEN c.level = 'space' THEN c.name ELSE t.space_name END,
         c.type
  FROM campus_locations c JOIN tree t ON c.parent_id = t.id
)
SELECT * FROM tree;
--> statement-breakpoint
CREATE VIEW inbox AS
SELECT i.id, i.code, i.category, i.status, i.has_risk, i.is_synthetic, i.created_at,
       coalesce(i.confirmed_priority, i.suggested_priority, 'P3') AS priority,
       l.building_id, l.building_name, l.floor_name, l.space_name,
       t.assignee_id, t.assignee_label, s.hours AS sla_hours,
       (i.status NOT IN ('resolved', 'duplicate', 'cancelled')
         AND now() - i.created_at > make_interval(hours => s.hours)) AS overdue,
       (SELECT p.storage_key FROM incident_photos p
         WHERE p.incident_id = i.id AND p.kind = 'report'
         ORDER BY p.created_at LIMIT 1) AS photo_key
FROM incidents i
JOIN location_paths l ON l.id = i.location_id
JOIN sla_targets s ON s.priority = coalesce(i.confirmed_priority, i.suggested_priority, 'P3')
LEFT JOIN maintenance_tasks t ON t.incident_id = i.id;
--> statement-breakpoint
CREATE VIEW incident_metrics AS
SELECT i.id, i.category, i.status, i.is_synthetic, i.created_at, i.location_id,
       l.building_id, l.building_name, l.floor_name,
       coalesce(i.confirmed_priority, i.suggested_priority, 'P3') AS priority,
       extract(epoch FROM a.assigned_at - i.created_at) / 3600 AS hours_to_assign,
       CASE WHEN i.status = 'resolved'
            THEN extract(epoch FROM i.resolved_at - i.created_at) / 3600 END AS hours_to_resolve,
       CASE WHEN i.status = 'resolved' THEN is_on_time(i) END AS on_time
FROM incidents i
JOIN location_paths l ON l.id = i.location_id
LEFT JOIN LATERAL (
  SELECT min(e.created_at) AS assigned_at FROM incident_events e
  WHERE e.incident_id = i.id AND e.to_status = 'assigned'
) a ON true;
--> statement-breakpoint
-- Única definición de los indicadores del dashboard. NULL = sin filtro.
CREATE FUNCTION kpi_summary(
  p_start timestamptz, p_end timestamptz, p_category text, p_building uuid
) RETURNS TABLE (
  reports int, resolved int, pct_on_time float8, median_resolution_hours float8,
  median_assignment_hours float8, recurrence_pct float8, open_over_7d int, has_synthetic boolean
) LANGUAGE sql STABLE AS $$
  WITH scope AS (
    SELECT * FROM incident_metrics m
    WHERE (p_start IS NULL OR m.created_at >= p_start)
      AND (p_end IS NULL OR m.created_at < p_end)
      AND (p_category IS NULL OR m.category = p_category)
      AND (p_building IS NULL OR m.building_id = p_building)
  ), places AS (
    SELECT location_id, bool_or(n > 1) AS repeated FROM (
      SELECT location_id, category, count(*) AS n FROM scope
      WHERE status NOT IN ('duplicate', 'cancelled')
      GROUP BY location_id, category
    ) g GROUP BY location_id
  )
  SELECT
    count(*)::int,
    count(*) FILTER (WHERE status = 'resolved')::int,
    (100.0 * count(*) FILTER (WHERE on_time) / nullif(count(*) FILTER (WHERE status = 'resolved'), 0))::float8,
    (percentile_cont(0.5) WITHIN GROUP (ORDER BY hours_to_resolve))::float8,
    (percentile_cont(0.5) WITHIN GROUP (ORDER BY hours_to_assign))::float8,
    (SELECT (100.0 * count(*) FILTER (WHERE repeated) / nullif(count(*), 0))::float8 FROM places),
    count(*) FILTER (WHERE status NOT IN ('resolved', 'duplicate', 'cancelled')
                       AND created_at < now() - interval '7 days')::int,
    coalesce(bool_or(is_synthetic), false)
  FROM scope;
$$;
--> statement-breakpoint
CREATE VIEW reopen_stats AS
WITH closures AS (
  SELECT i.id, i.is_synthetic, l.building_id, l.building_name,
         date_trunc('month', min(e.created_at)) AS month
  FROM incidents i
  JOIN location_paths l ON l.id = i.location_id
  JOIN incident_events e ON e.incident_id = i.id AND e.to_status = 'resolved'
  GROUP BY i.id, i.is_synthetic, l.building_id, l.building_name
)
SELECT c.building_id, c.building_name, c.month, c.is_synthetic,
       count(*)::int AS closed,
       coalesce(sum(r.n), 0)::int AS reopened,
       (100.0 * coalesce(sum(r.n), 0) / count(*))::float8 AS reopened_pct
FROM closures c
LEFT JOIN LATERAL (
  SELECT count(*) AS n FROM incident_events e WHERE e.incident_id = c.id AND e.type = 'reopened'
) r ON true
GROUP BY c.building_id, c.building_name, c.month, c.is_synthetic;
--> statement-breakpoint
CREATE VIEW ai_spend AS SELECT coalesce(sum(cost_usd), 0)::float8 AS total_usd FROM ai_predictions;
--> statement-breakpoint
CREATE VIEW product_report_times AS
WITH sessions AS (
  SELECT session_id,
         min(created_at) FILTER (WHERE name = 'report_started') AS started,
         min(created_at) FILTER (WHERE name = 'report_submitted') AS submitted
  FROM product_events GROUP BY session_id
)
SELECT count(*)::int AS reports,
       (percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM submitted - started)))::float8 AS median_seconds,
       (percentile_cont(0.9) WITHIN GROUP (ORDER BY extract(epoch FROM submitted - started)))::float8 AS p90_seconds
FROM sessions WHERE started IS NOT NULL AND submitted IS NOT NULL;
