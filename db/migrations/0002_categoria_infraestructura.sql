ALTER TABLE "incidents" DROP CONSTRAINT "incidents_category_check";--> statement-breakpoint
ALTER TABLE "incidents" DROP CONSTRAINT "incidents_category_suggested_check";--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_category_check" CHECK ("incidents"."category" in ('C1', 'C2', 'C3', 'C4', 'C5', 'C7', 'C6'));--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_category_suggested_check" CHECK ("incidents"."category_suggested" in ('C1', 'C2', 'C3', 'C4', 'C5', 'C7', 'C6'));
--> statement-breakpoint
INSERT INTO priority_rules (kind, key, value) VALUES ('impact', 'category:C7', 'medio')
ON CONFLICT (kind, key) DO NOTHING;
