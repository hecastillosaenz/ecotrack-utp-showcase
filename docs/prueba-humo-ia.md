# Prueba de humo de la IA (HU-38 y HU-41)

**Estado: cerrada. Los 5 criterios pasan.**

Fecha: 9 dic 2026 · Modelo: gpt-6-luna · Prompt: PROMPT_V2 · Banco: 16 fotos · `npm run smoke:run`

| Criterio | Pasa / No pasa | Observación |
|---|---|---|
| El JSON es válido en todas las fotos | Pasa | 16 de 16 al primer intento |
| Los casos evidentes se clasifican bien | Pasa | Las 11 claras coinciden con su etiqueta; la foto sin incidencia da `needs_review`. UTP-05 (ambigua) esperaba C3 y devuelve C7 |
| La falla queda controlada (modo manual) | Pasa | En local, a 360 px, con un proveedor falso: error 500, sin respuesta (aviso a los 7,4 s) y respuesta que no es JSON (2 intentos). En los tres sale "No pudimos sugerir una categoría. Elígela tú.", el reporte se envía y queda registrada la predicción fallida |
| Latencia y costo aceptables | Pasa | 1,2 a 3,6 s por foto. 554 tokens de entrada; US$ 0,019 las 16 con precios supuestos (1 y 6 por millón) |
| Se puede reportar con la IA apagada | Pasa | En local, con `ai_enabled = false`: sin sugerencia ni aviso, el reporte se envía, 0 llamadas al proveedor y ninguna predicción |

**Decisión:** aprobar la IA para la demostración, con el prompt ajustado (`PROMPT_V2`).

**Por qué:** `PROMPT_V1` sugería "Residuos" para un contenedor limpio. Se comparó con 20 fotos (2 veces cada una): la regla nueva acertó en los 5 casos sin daño y no cambió ninguna de las 14 anteriores. Una variante general (decidir primero si hay problema visible) se descartó porque empeoró UTP-04 y UTP-08.

**Límite:** solo hay una foto real sin incidencia. Que la regla funcione con otros objetos en buen estado (grifos, baños, jardines) no está probado.
