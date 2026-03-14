Skill: Architecture-Guardian

    Contexto: Se activa al realizar cambios en la estructura de archivos o integrar nuevos módulos.

    Regla de Oro: Mantener la separación total entre la lógica de datos (bitecs), la lógica matemática (Rot.js) y la vista (PixiJS).

    Restricción: No permitir que los sistemas de bitecs manipulen directamente el DOM o el Canvas sin pasar por el RenderSystem.

2. Skill: Map-Procedural-Master

    Contexto: Se activa al editar archivos en src/map/.

    Lógica de Altura: Al generar "Abismos" (Z-levels), asegurar que las entidades sin el componente Flying reciban un flag de Falling si su coordenada Z disminuye.

    Coherencia de Semilla: Cualquier función de generación local debe recibir la semilla global como parámetro para garantizar determinismo.

3. Skill: ECS-Performance-Audit

    Contexto: Se activa al crear nuevas entidades o enemigos (más de 100).

    Optimización: Priorizar el uso de Sparse Sets de bitecs. Si se detecta un bucle forEach sobre todas las entidades dentro de un sistema de renderizado, sugerir el uso de un Query filtrado.