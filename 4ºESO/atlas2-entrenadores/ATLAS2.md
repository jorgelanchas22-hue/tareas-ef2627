# Atlas II · Escuela de Entrenadores — documentación técnica

Módulo de la 2.ª evaluación de 4.º ESO (trabajo en grupo sobre deportes). Vive dentro de `tareas-ef2627`, en `4ºESO/atlas2-entrenadores/`.

## Entrega 1 (17/12/2026): banco de baloncesto y motor de animación

### Archivos nuevos (no se ha modificado ningún archivo existente)

| Archivo | Función |
|---|---|
| `index.html` | Página del módulo: cabecera, pestañas, contenedor de la app |
| `css/atlas2.css` | Estilos con la identidad del portal (negro/rojo `#dc0614`, Arial, bordes gruesos) |
| `js/pistas.js` | Pistas en SVG vistas desde arriba. Registro `PISTAS[deporte]`; hoy, baloncesto (28 × 15 m a escala) |
| `js/motor.js` | Motor de representación y animación: compila el ejercicio, calcula quién tiene el balón en cada paso y lo anima |
| `data/baloncesto.js` | 14 fichas didácticas originales de baloncesto |
| `js/app.js` | Banco: selector de deporte, buscador, filtros, tarjetas y ficha con reproductor |

### Decisiones técnicas

- **Mismo patrón que el resto de apps**: HTML + JavaScript sin compilación ni dependencias, apto para GitHub Pages y Chromebooks.
- **SVG con `requestAnimationFrame`**: ligero y nítido a cualquier tamaño. Unidades de la pista: 1 = 10 cm.
- **Animación con lógica, no decorativa**: cada paso declara acciones (`m` desplazamiento, `b` bloqueo, `p` pase, `t` lanzamiento, `r` rebote). El motor:
  - comprueba que quien pasa o lanza tiene el balón (si no, da error al cargar la ficha);
  - dibuja como **bote** (zigzag morado) el desplazamiento de quien lleva el balón y no lo pasa;
  - envía el pase al punto donde **llegará** el receptor;
  - lanza al aro correcto y simula la altura del balón aumentando su tamaño.
- **Códigos visuales**: atacantes rojos, defensores azules, tercer equipo verde, comodín amarillo; línea continua = sin balón, zigzag = bote, discontinua azul = pase, punteada naranja = lanzamiento, línea con «T» = bloqueo.
- **Controles**: reproducir/pausa, paso anterior, paso siguiente, reiniciar, velocidad (0,5× a 2×), mostrar/ocultar trayectorias y ver todo el recorrido; botones numerados para saltar a un paso.
- **Reutilizable**: para otro deporte basta con registrar su pista en `pistas.js` y añadir `data/<deporte>.js`. El motor no cambia.
- **Accesibilidad**: botones con `aria-label`, texto del paso con `aria-live`, foco visible, leyenda textual, contraste alto.

### Pruebas realizadas (Chrome sin interfaz, escritorio 1280 px y móvil 390 px)

- Las 14 fichas compilan sin errores (pases y lanzamientos coherentes con la posesión).
- Buscador («bloqueo» → 2 resultados) y filtros de categoría, nivel y jugadores.
- Reproducir, pausar a mitad, paso siguiente, velocidad 2× hasta el final («Repetir»), ver todo el recorrido.
- Sin errores de JavaScript en consola.

### Pendiente (siguientes entregas)

1. **Integración en el portal**: tarjeta en la 2.ª evaluación de 4.º y acceso con la identificación existente (cuenta Google + grupo + nombre).
2. **Fase 5 · Pizarra táctica**: crear variantes, deshacer/rehacer, guardar, exportar imagen, duplicar del banco; validación para que una variante no sea solo un cambio de nombre.
3. **Fase 6 · Planificador de sesiones** con tiempo total automático y límites del profesor.
4. **Fase 7 · Panel del profesor**: grupos de 4.º A/B/C, estado por colores, rúbricas y notas; rutas nuevas en Firebase `tareas-alumnado2y4eso` y revisión de reglas.
5. **Fase 9**: voleibol, balonmano, pádel y fútbol sala; ampliar a unos 40 ejercicios por deporte.
6. Mejora de móvil: girar la pista completa en vertical en pantallas estrechas.
