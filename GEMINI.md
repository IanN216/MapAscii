# Project: MapAscii (Roguelike Engine)

## Contexto del Proyecto
Este es un motor Roguelike tradicional de alto rendimiento inspirado en *Cave of Qud* y *Dwarf Fortress*. Utiliza un sistema de mapas jerárquico (Mundo vs. Local) y una arquitectura basada en datos (ECS).

## Tech Stack
- **Engine de Render:** PixiJS (WebGL) con soporte para Tilesets ASCII/Sprites.
- **Arquitectura:** bitecs (Entity Component System).
- **Lógica Roguelike:** Rot.js (FOV, Pathfinding, Generación Procedural).
- **Lenguaje:** TypeScript.

## Estructura de Datos (ECS)
### Componentes Principales:
- `Position`: Almacena `x, y, z` y el `mapID`.
- `Appearance`: Almacena `tileID` (ASCII o Sprite), `tint` (color) y `layerPriority`.
- `Stats`: Salud, energía y flags de estado (Radiactividad, Temperatura).

## Lógica de Mapas
1. **World Map ($100 \times 100$):** Basado en Simplex Noise. Define Biomas y Elevación Base.
2. **Local Map ($60 \times 60$):** Generado por semillas derivadas de la posición global. Soporta Z-levels (Abismos y Montañas).

## Escalabilidad (Roadmap)
- **Visuales:** El sistema de renderizado debe ser agnóstico. Si se cambia el `TilesetManager`, el juego pasa de ASCII a Sprites de 32x32 sin tocar `bitecs`.
- **Mecánicas:** La adición de nuevos efectos (fuego, radiación) se hace mediante nuevos `Systems` en la carpeta `/systems`.

## Controles de Debug
- `M`: Toggle entre Vista Global (World) y Vista Local.
- `Seed Input`: Permite regenerar el mundo con coherencia determinista.