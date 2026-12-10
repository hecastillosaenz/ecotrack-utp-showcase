# Banco de fotos de la prueba de humo (HU-37)

Las `extra-*.jpg` solo ilustran casos de ejemplo (`db/seed/demo-incidents.ts`): no van en `manifest.csv` ni en la prueba de la IA.

Coloca las fotos en esta carpeta y añade una fila por foto en `manifest.csv`:

- `label`: C1–C7 o `none`
- `kind`: `clara`, `ambigua` o `sin_incidencia`
- `source`: `campus`, `equivalente` o `publica`

Mínimo: 5 fotos (3 claras, 1 ambigua, 1 sin incidencia clara). Sin rostros.

```bash
npm run smoke:validate
npm run smoke:run          # necesita OPENAI_API_KEY; consume crédito
```
