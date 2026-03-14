Documentación Técnica: MapAscii Roguelike Engine
1. Visión General

MapAscii es un motor de juego Roguelike de alto rendimiento inspirado en clásicos como Cave of Qud y Dwarf Fortress. El sistema está diseñado para manejar miles de entidades concurrentes y mecánicas emergentes mediante una arquitectura desacoplada y orientada a datos.
2. Arquitectura del Sistema (El Tridente)

El proyecto se basa en tres pilares fundamentales que no deben mezclarse:
Pilar	Librería	Responsabilidad
Datos (ECS)	bitecs	Gestión de entidades mediante TypedArrays. Almacena posición, apariencia y estados.
Lógica (Math)	Rot.js	Generación de mazmorras, cálculo de Campo de Visión (FOV) y algoritmos de Pathfinding (A*).
Vista (Render)	PixiJS	Renderizado por GPU (WebGL). Maneja el Atlas de texturas (ASCII/Sprites) y el Viewport.
3. Sistema de Mapas Jerárquico

El mundo se genera en dos capas para optimizar la memoria y permitir escalas masivas:

    Macro-Mapa (Mundo): Grilla de 100×100 generada mediante ruido Simplex. Define biomas (Bosque, Nevado, Desierto, Montaña) y elevación base.

    Micro-Mapa (Local): Grilla de 60×60 generada proceduralmente al entrar el jugador.

        Coherencia: Utiliza semillas deterministas derivadas de la coordenada global.

        Z-Levels: Soporte nativo para altura, permitiendo abismos profundos y cimas de montañas.

4. Estándares de Desarrollo (Skills)

El proyecto utiliza archivos .md de Skills para guiar a la IA en la toma de decisiones:

    Architecture-Guardian: Protege la separación de capas.

    Map-Procedural-Master: Asegura la persistencia de semillas y lógica de biomas.

    ECS-Performance-Audit: Optimiza el uso de memoria para sistemas de más de 1,000 entidades.

5. Integración de IA y Herramientas (MCP)

El proyecto incluye un ecosistema de Model Context Protocol (MCP):

    ProjectAuditor (Python/FastMCP): Ubicado en /mcp, coordina auditorías técnicas automáticas.

    Filesystem & Sequential Thinking: Permiten a la IA navegar y razonar sobre el código de forma estructurada.

6. Roadmap de Mejora

    [ ] Implementar Frustum Culling: Solo renderizar lo que la cámara ve.

    [ ] Spatial Hashing: Optimizar colisiones de IAs masivas.

    [ ] Sistema de Fluidos: Radiación y agua que fluye entre niveles Z.

    [ ] Soporte de Sprites HD: Cambiar el atlas ASCII por texturas de 32x32 sin tocar la lógica del ECS.