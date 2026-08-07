# Estructura del proyecto ADA

## Objetivo

Definir la responsabilidad de las carpetas principales del proyecto para mantener el código ordenado y fácil de entender para el equipo.

## Carpetas principales

| Carpeta | Responsabilidad |
|---|---|
| `src/app/` | Configuración principal de la aplicación: rutas, layout raíz y arranque de pantallas. |
| `src/assets/` | Archivos estáticos usados por React: imágenes, íconos, sonidos ligeros o recursos visuales. |
| `src/components/layout/` | Componentes de estructura visual: encabezado, navegación, contenedores y layout general. |
| `src/components/ui/` | Componentes reutilizables pequeños: botones, tarjetas, inputs, barras de progreso y mensajes. |
| `src/features/auth/` | Código relacionado con login, registro, sesión y roles. |
| `src/features/catalog/` | Navegación educativa: grados, unidades, competencias y actividades. |
| `src/features/progress/` | Progreso del estudiante, avance por unidad y resultados. |
| `src/features/gamification/` | Puntos, niveles, insignias y recompensas. |
| `src/features/games/` | Minijuegos educativos: trivia, emparejar y arrastrar/soltar. |
| `src/lib/` | Configuración de servicios externos, por ejemplo Supabase. |
| `src/styles/` | Estilos globales y configuración relacionada con Tailwind/CSS. |
| `src/utils/` | Funciones auxiliares reutilizables que no pertenecen a una feature específica. |
| `docs/` | Documentación técnica del proyecto. |

## Reglas

1. No crear carpetas nuevas sin una razón clara.
2. No mezclar lógica de juegos dentro de componentes generales.
3. No poner código de Supabase dentro de componentes visuales.
4. Los componentes reutilizables van en `components/`.
5. La lógica específica de una funcionalidad va en `features/`.
6. La documentación técnica va en `docs/`.