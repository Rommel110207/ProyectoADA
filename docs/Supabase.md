# Supabase

## RPCs requeridas para juegos

- `obtener_opciones_reactivo`
- `responder_reactivo`
- `obtener_pasos_reactivo`
- `responder_reactivo_orden`
- `registrar_resultado_minijuego`

## Contrato de ordenar

### `obtener_pasos_reactivo(p_idreactivo)`

Devuelve los pasos disponibles para un reactivo de tipo ordenar, sin exponer el orden correcto en el cliente.

Campos esperados:

- `idopcion`
- `texto`

### `responder_reactivo_orden(p_idreactivo, p_orden_ids)`

Recibe los `idopcion` en el orden elegido por la estudiante y valida la respuesta en Supabase.

Campos esperados:

- `es_correcta`
- `puntaje_obtenido`
- `mensaje`
- `explicacion`
