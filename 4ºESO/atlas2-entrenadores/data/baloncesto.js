/* Atlas II · Banco de ejercicios de BALONCESTO (fichas didácticas originales).
   Adaptadas al contexto escolar de 4.º ESO: participación, inclusión, cooperación y toma de decisiones.
   Coordenadas en la pista: x 0–280 (de canasta izquierda a derecha), y 0–150 (de banda a banda).
   Equipos: atq (rojo), def (azul), ver (verde), com (amarillo, comodín). */
window.ATLAS2_BANCO = window.ATLAS2_BANCO || {};
window.ATLAS2_BANCO.baloncesto = [
{
  codigo: 'BA-01', nombre: 'Contraataque 2 contra 1 y regreso 1 contra 2', deporte: 'baloncesto',
  categoria: 'Táctica', nivel: 2, edad: '15-16 años', min: 3, max: 4,
  material: '1 balón por oleada, 2 conos para marcar la espera', duracion: '10-12 min',
  objetivos: ['Aprovechar la superioridad numérica fijando al defensor antes de pasar.', 'Desde el lado del defensor, retrasar el ataque cuando se está en inferioridad (1 contra 2).', 'Pasar con rapidez de atacar a defender y viceversa.'],
  organizacion: 'Dos atacantes rojos salen desde el centro con un balón. Un defensor azul espera en la zona de la canasta derecha. Otro jugador azul espera en la banda, junto al cono.',
  desarrollo: ['Los dos atacantes avanzan por carriles separados. El defensor se encuentra en inferioridad (1 contra 2) y debe frenar el balón sin dejarse superar fácilmente.', 'Quien lleva el balón ataca al defensor; si este sale, pasa al compañero libre.', 'Tras el lanzamiento, el defensor recoge el balón y sale con su compañero de la banda. Ahora atacan 2 contra 1 hacia la otra canasta y defiende quien lanzó.', 'Rotación: el otro atacante rojo pasa a esperar en la banda contraria.'],
  seguridad: ['Dejar 3-4 m libres detrás de las canastas.', 'La siguiente oleada no sale hasta que la anterior ha cruzado el medio campo.'],
  fuente: 'Elaboración propia a partir de situaciones clásicas de superioridad numérica.',
  animacion: { vista: 'completa', balon: 'R1', conos: [[200, 145], [200, 4]],
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 150, y: 55 }, { id: 'R2', equipo: 'atq', num: 2, x: 150, y: 100 }, { id: 'B1', equipo: 'def', num: 1, x: 220, y: 75 }, { id: 'B2', equipo: 'def', num: 2, x: 200, y: 138 }],
    pasos: [
      { texto: 'R1 avanza botando y R2 corre por su carril. B1, en inferioridad (1 contra 2), sale a frenar el balón.', acciones: [['m', 'R1', 200, 58], ['m', 'R2', 205, 105], ['m', 'B1', 228, 70]] },
      { texto: 'B1 se compromete con el balón. R1 lo ha fijado y pasa a R2, que queda libre.', acciones: [['m', 'B1', 214, 62], ['m', 'R2', 238, 100], ['p', 'R1', 'R2']] },
      { texto: 'R2 bota hasta la canasta y lanza. B1 intenta recuperar.', acciones: [['m', 'R2', 252, 86], ['m', 'B1', 246, 70], ['t', 'R2', 'dcha']] },
      { texto: 'B1 recoge el rebote. B2 sale desde la banda. R2, que ha lanzado, vuelve a defender.', acciones: [['r', 'B1'], ['m', 'B1', 252, 64], ['m', 'B2', 215, 118], ['m', 'R2', 180, 80], ['m', 'R1', 200, 10]] },
      { texto: 'B1 pasa a B2 y ambos atacan la canasta contraria (2 contra 1).', acciones: [['p', 'B1', 'B2'], ['m', 'B2', 170, 112], ['m', 'B1', 180, 42, 225, 40], ['m', 'R2', 120, 78]] },
      { texto: 'B2 bota y fija a R2. B1 corre por su carril.', acciones: [['m', 'B2', 100, 102], ['m', 'B1', 100, 45], ['m', 'R2', 70, 82]] },
      { texto: 'R2 sale al balón y B2 pasa a B1, que lanza.', acciones: [['m', 'R2', 82, 92], ['p', 'B2', 'B1'], ['m', 'B1', 40, 62]] },
      { texto: 'Final de la oleada: B1 lanza a la canasta izquierda.', acciones: [['t', 'B1', 'izq']] }
    ] }
},
{
  codigo: 'BA-02', nombre: 'Contraataque entre tres jugadores', deporte: 'baloncesto',
  categoria: 'Técnica', nivel: 1, edad: '15-16 años', min: 3, max: 3,
  material: '1 balón por trío', duracion: '8-10 min',
  objetivos: ['Ocupar los tres carriles en una salida rápida.', 'Pasar y recibir en carrera sin perder el ritmo.', 'Elegir la entrada a canasta más cercana y segura.'],
  organizacion: 'Tríos debajo de la canasta izquierda. El jugador central tiene el balón; los otros dos se sitúan junto a las bandas.',
  desarrollo: ['El central da un pase de salida al jugador de banda que se abre.', 'El de banda devuelve al central, que ya ocupa el carril del medio.', 'El central avanza botando hasta la línea de tiros libres y pasa a uno de los carriles laterales.', 'Lanza quien recibe; el otro lateral va al rebote.'],
  seguridad: ['Salen los tríos de uno en uno, con separación de una oleada.', 'Vuelta caminando por fuera de la pista.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'completa', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 22, y: 75 }, { id: 'R2', equipo: 'atq', num: 2, x: 28, y: 20 }, { id: 'R3', equipo: 'atq', num: 3, x: 28, y: 130 }],
    pasos: [
      { texto: 'Pase de salida: R1 pasa a R2, que se abre hacia la banda. R3 corre por su carril.', acciones: [['m', 'R2', 70, 22], ['m', 'R3', 70, 128], ['p', 'R1', 'R2']] },
      { texto: 'R1 ocupa el carril central y recibe de nuevo.', acciones: [['m', 'R1', 110, 75], ['m', 'R2', 140, 24], ['m', 'R3', 140, 126], ['p', 'R2', 'R1']] },
      { texto: 'R1 avanza botando por el centro; los laterales llegan a la altura del tiro libre.', acciones: [['m', 'R1', 205, 75], ['m', 'R2', 215, 30], ['m', 'R3', 215, 120]] },
      { texto: 'R1 se para y pasa a R3, que ataca la canasta. R2 va al rebote.', acciones: [['p', 'R1', 'R3'], ['m', 'R3', 244, 98], ['m', 'R2', 248, 48]] },
      { texto: 'R3 lanza en bandeja.', acciones: [['t', 'R3', 'dcha'], ['m', 'R3', 254, 90]] },
      { texto: 'R2 recoge el rebote.', acciones: [['r', 'R2'], ['m', 'R2', 254, 62]] }
    ] }
},
{
  codigo: 'BA-03', nombre: 'Contraataque y rotación entre tres jugadores', deporte: 'baloncesto',
  categoria: 'Técnica', nivel: 3, edad: '15-16 años', min: 3, max: 3,
  material: '1 balón por trío', duracion: '10 min',
  objetivos: ['Coordinar los movimientos de tres jugadores en una salida rápida.', 'Aplicar la regla «paso y corro por detrás de quien recibe».', 'Mantener la anchura mientras se avanza.'],
  organizacion: 'Tríos en la línea de fondo izquierda: uno en el centro con balón y dos en los laterales.',
  desarrollo: ['El central pasa a un lateral y corre por detrás de quien ha recibido.', 'El receptor pasa hacia el centro, al compañero que llega, y también corre por detrás de su receptor.', 'Se encadenan cuatro pases sin bote hasta la zona de la canasta contraria.', 'Termina con lanzamiento y rebote.'],
  seguridad: ['Empezar al paso o al trote; se acelera cuando el trío no se choca.', 'Prohibido el pase por encima de la cabeza a quien no mira.'],
  fuente: 'Elaboración propia a partir del ejercicio tradicional de «trenza».',
  animacion: { vista: 'completa', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 30, y: 75 }, { id: 'R2', equipo: 'atq', num: 2, x: 30, y: 30 }, { id: 'R3', equipo: 'atq', num: 3, x: 30, y: 120 }],
    pasos: [
      { texto: 'R1 pasa a R2 y corre por detrás de él hacia la banda.', acciones: [['p', 'R1', 'R2'], ['m', 'R2', 70, 50], ['m', 'R1', 95, 22, 55, 25], ['m', 'R3', 75, 115]] },
      { texto: 'R2 pasa a R3, que viene hacia el centro, y corre por detrás de él.', acciones: [['p', 'R2', 'R3'], ['m', 'R3', 115, 90], ['m', 'R2', 140, 128, 100, 125], ['m', 'R1', 130, 30]] },
      { texto: 'R3 pasa a R1, que cierra hacia el centro, y corre por detrás.', acciones: [['p', 'R3', 'R1'], ['m', 'R1', 165, 60], ['m', 'R3', 190, 22, 155, 30], ['m', 'R2', 175, 118]] },
      { texto: 'R1 pasa a R2 y el trío llega a la zona con anchura.', acciones: [['p', 'R1', 'R2'], ['m', 'R2', 225, 100], ['m', 'R1', 215, 130, 200, 105], ['m', 'R3', 230, 35]] },
      { texto: 'R2 ataca la canasta y lanza. R3 y R1 cierran el rebote.', acciones: [['m', 'R2', 250, 88], ['m', 'R3', 252, 55], ['m', 'R1', 240, 118], ['t', 'R2', 'dcha']] },
      { texto: 'R3 recoge el rebote.', acciones: [['r', 'R3'], ['m', 'R3', 258, 66]] }
    ] }
},
{
  codigo: 'BA-04', nombre: 'Rueda de contraataques entre cuatro jugadores', deporte: 'baloncesto',
  categoria: 'Condición física', nivel: 2, edad: '15-16 años', min: 4, max: 8,
  material: '1 balón por grupo, petos de dos colores', duracion: '12 min (series de 2 min con 1 min de pausa)',
  objetivos: ['Mejorar la resistencia con un trabajo intermitente y motivador.', 'Resolver un 3 contra 1 buscando el pase extra.', 'Cambiar rápido de rol tras finalizar.'],
  organizacion: 'Tres atacantes en el centro del campo y un defensor en la zona de la canasta derecha.',
  desarrollo: ['Los tres atacan contra un defensor y deben lanzar antes de 8 segundos.', 'Se busca un pase de más para lanzar sin oposición.', 'Rotación: el defensor recoge el rebote y empieza la siguiente oleada hacia la otra canasta con los dos que no lanzaron; quien lanzó pasa a defender.', 'Se juega de forma continua durante cada serie.'],
  seguridad: ['Controlar la intensidad con la escala de esfuerzo percibido (no pasar de 7-8 sobre 10).', 'Hidratación en las pausas.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'completa', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 70, y: 75 }, { id: 'R2', equipo: 'atq', num: 2, x: 70, y: 28 }, { id: 'R3', equipo: 'atq', num: 3, x: 70, y: 122 }, { id: 'B1', equipo: 'def', num: 1, x: 222, y: 75 }],
    pasos: [
      { texto: 'Tres atacantes avanzan ocupando los carriles. El defensor espera.', acciones: [['m', 'R1', 160, 75], ['m', 'R2', 170, 30], ['m', 'R3', 170, 120], ['m', 'B1', 218, 75]] },
      { texto: 'R1 bota hasta fijar al defensor, que sale a frenarlo.', acciones: [['m', 'R1', 192, 75], ['m', 'B1', 206, 75], ['m', 'R2', 222, 32], ['m', 'R3', 222, 118]] },
      { texto: 'R1 pasa a R3. B1 bascula hacia el balón.', acciones: [['p', 'R1', 'R3'], ['m', 'R3', 238, 106], ['m', 'B1', 236, 92]] },
      { texto: 'Pase extra: R3 pasa a R2, que queda solo.', acciones: [['p', 'R3', 'R2'], ['m', 'R2', 244, 48], ['m', 'B1', 244, 74]] },
      { texto: 'R2 lanza sin oposición.', acciones: [['t', 'R2', 'dcha']] },
      { texto: 'Rotación: B1 recoge el rebote y arranca la siguiente oleada con R1 y R3. R2 pasa a defender.', acciones: [['r', 'B1'], ['m', 'B1', 250, 72], ['m', 'R2', 80, 75], ['m', 'R1', 170, 28], ['m', 'R3', 170, 122]] }
    ] }
},
{
  codigo: 'BA-05', nombre: 'Uno contra uno en todo el campo', deporte: 'baloncesto',
  categoria: 'Ejercicios específicos', nivel: 3, edad: '15-16 años', min: 2, max: 2,
  material: '1 balón por pareja, conos para marcar un pasillo', duracion: '8 min',
  objetivos: ['Proteger el balón y cambiar de dirección y de mano.', 'Defender sin falta, orientando al atacante hacia la banda.', 'Alternar el esfuerzo intenso con la recuperación.'],
  organizacion: 'Parejas en un pasillo de unos 9 m de ancho marcado con conos. El atacante empieza en la canasta izquierda.',
  desarrollo: ['El atacante intenta llegar a la canasta contraria botando dentro del pasillo.', 'El defensor no puede robar en el primer medio campo: solo acompaña y orienta. En el segundo medio campo ya puede robar.', 'Al finalizar, se cambian los papeles de vuelta.', 'Adaptación: si hay mucha diferencia, el defensor lleva las manos detrás de la espalda.'],
  seguridad: ['Sin contacto con las manos sobre el cuerpo del atacante.', 'Pasillos separados al menos 2 m entre parejas.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'completa', balon: 'R1', zonas: [{ x: 0, y: 30, w: 280, h: 90, texto: 'Pasillo de juego' }], conos: [[0, 30], [140, 30], [280, 30], [0, 120], [140, 120], [280, 120]],
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 22, y: 75 }, { id: 'B1', equipo: 'def', num: 1, x: 42, y: 75 }],
    pasos: [
      { texto: 'R1 arranca hacia un lado. B1 recula y le acompaña sin intentar robar.', acciones: [['m', 'R1', 80, 45, 45, 50], ['m', 'B1', 96, 52, 70, 60]] },
      { texto: 'Cambio de dirección y de mano: R1 cruza hacia el otro lado. B1 reajusta su posición.', acciones: [['m', 'R1', 130, 100, 110, 50], ['m', 'B1', 145, 95, 125, 70]] },
      { texto: 'En el segundo medio campo B1 ya puede robar y orienta a R1 hacia la banda.', acciones: [['m', 'R1', 205, 104], ['m', 'B1', 216, 92]] },
      { texto: 'R1 protege el balón con el cuerpo y busca el aro.', acciones: [['m', 'R1', 242, 96], ['m', 'B1', 248, 84]] },
      { texto: 'R1 lanza; B1 se gira para cerrar el rebote.', acciones: [['t', 'R1', 'dcha'], ['m', 'B1', 252, 80]] },
      { texto: 'B1 recoge el rebote: ahora ataca él de vuelta.', acciones: [['r', 'B1'], ['m', 'R1', 230, 78]] }
    ] }
},
{
  codigo: 'BA-06', nombre: 'Tres contra tres con bloqueo directo', deporte: 'baloncesto',
  categoria: 'Estrategia', nivel: 4, edad: '15-16 años', min: 6, max: 6,
  material: '1 balón, petos', duracion: '12 min',
  objetivos: ['Aplicar el bloqueo directo como recurso para crear ventaja.', 'Leer la ayuda defensiva y pasar al compañero libre.', 'Comunicarse en defensa («¡bloqueo!», «¡cambio!»).'],
  organizacion: 'Medio campo. Tres atacantes (base y dos aleros) contra tres defensores.',
  desarrollo: ['Un alero sube a poner un bloqueo al defensor del base.', 'El base bota aprovechando el bloqueo; quien bloquea continúa hacia la canasta.', 'Si un defensor ayuda, el balón va al jugador que ha quedado libre.', 'Puntúa doble la canasta conseguida tras un bloqueo.'],
  seguridad: ['Bloqueo estático: brazos pegados al cuerpo y sin moverse en el contacto.', 'Explicar el bloqueo al paso antes de jugar con oposición real.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'media', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 178, y: 75 }, { id: 'R2', equipo: 'atq', num: 2, x: 226, y: 28 }, { id: 'R3', equipo: 'atq', num: 3, x: 226, y: 122 }, { id: 'B1', equipo: 'def', num: 1, x: 192, y: 75 }, { id: 'B2', equipo: 'def', num: 2, x: 234, y: 40 }, { id: 'B3', equipo: 'def', num: 3, x: 234, y: 110 }],
    pasos: [
      { texto: 'R2 sube a bloquear al defensor del balón (B1). B2 le sigue.', acciones: [['b', 'R2', 196, 63], ['m', 'B2', 212, 52]] },
      { texto: 'R1 bota rozando el bloqueo. B1 se queda atrapado y B2 sale a frenar el balón.', acciones: [['m', 'R1', 222, 52, 200, 48], ['m', 'B1', 200, 70], ['m', 'B2', 230, 58]] },
      { texto: 'R2 continúa hacia la canasta y recibe de R1. B3 deja a R3 para ayudar.', acciones: [['m', 'R2', 244, 78, 220, 72], ['p', 'R1', 'R2'], ['m', 'B3', 246, 94]] },
      { texto: 'Lectura: R3 ha quedado libre. R2 le pasa.', acciones: [['p', 'R2', 'R3'], ['m', 'R3', 238, 126], ['m', 'B2', 238, 72]] },
      { texto: 'R3 lanza sin oposición.', acciones: [['t', 'R3', 'dcha'], ['m', 'B3', 240, 112]] }
    ] }
},
{
  codigo: 'BA-07', nombre: 'Defensa de los cortes', deporte: 'baloncesto',
  categoria: 'Táctica', nivel: 3, edad: '15-16 años', min: 3, max: 3,
  material: '1 balón por trío', duracion: '10 min',
  objetivos: ['Colocarse entre el atacante y la canasta cuando corta.', 'Negar la línea de pase sin perder de vista el balón.', 'Pasar de defender a atacar tras recuperar.'],
  organizacion: 'Tríos en medio campo: un pasador fijo (comodín amarillo), un atacante en el ala y su defensor.',
  desarrollo: ['El atacante amaga hacia fuera para despegarse.', 'Corta hacia la canasta por detrás del defensor («puerta atrás»).', 'El defensor gira y cierra el camino del corte con brazo en la línea de pase.', 'Si recupera el balón, sale botando hasta medio campo. Cambio de rol cada 4 intentos.'],
  seguridad: ['No girar de espaldas al balón con los brazos extendidos (riesgo de golpe).', 'Pasador con pase picado o de pecho, nunca con fuerza a la cara.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'media', balon: 'C1',
    actores: [{ id: 'C1', equipo: 'com', num: 'P', x: 178, y: 75 }, { id: 'R2', equipo: 'atq', num: 2, x: 222, y: 30 }, { id: 'B2', equipo: 'def', num: 2, x: 222, y: 44 }],
    pasos: [
      { texto: 'R2 amaga hacia fuera. B2 niega el pase colocándose en la línea entre balón y atacante.', acciones: [['m', 'R2', 206, 20], ['m', 'B2', 204, 33]] },
      { texto: 'R2 corta por la puerta atrás hacia la canasta. B2 abre, gira y cierra el camino.', acciones: [['m', 'R2', 250, 68, 236, 26], ['m', 'B2', 242, 62, 225, 52]] },
      { texto: 'El pasador intenta el pase al corte y B2, bien colocado, lo intercepta.', acciones: [['p', 'C1', 'B2'], ['m', 'R2', 256, 78]] },
      { texto: 'B2 sale botando hacia medio campo: de defender a atacar.', acciones: [['m', 'B2', 165, 60], ['m', 'R2', 190, 70]] }
    ] }
},
{
  codigo: 'BA-08', nombre: 'Posesión cinco contra dos', deporte: 'baloncesto',
  categoria: 'Cooperación y toma de decisiones', nivel: 1, edad: '15-16 años', min: 7, max: 7,
  material: '1 balón, 4 conos para el cuadrado', duracion: '8-10 min',
  objetivos: ['Pasar rápido y con la mano adecuada.', 'Ofrecerse como opción de pase.', 'Defender en pareja cerrando líneas de pase.'],
  organizacion: 'Cuadrado de unos 8 × 8 m. Cinco atacantes: cuatro en los lados y uno en el centro. Dos defensores dentro.',
  desarrollo: ['Los atacantes se pasan el balón sin botar.', 'Cada 10 pases seguidos el equipo suma un punto.', 'Si un defensor toca el balón, el atacante que perdió y el que dio el último pase entran a defender.', 'Variante para incluir: el jugador del centro puede botar dos veces.'],
  seguridad: ['Pases a la altura del pecho; prohibidos los pases por encima de 2 m.'],
  fuente: 'Elaboración propia a partir de los juegos de «rondo».',
  animacion: { vista: 'media', balon: 'R1', zonas: [{ x: 170, y: 35, w: 82, h: 80, texto: 'Cuadrado 8 × 8 m' }], conos: [[170, 35], [252, 35], [252, 115], [170, 115]],
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 175, y: 42 }, { id: 'R2', equipo: 'atq', num: 2, x: 246, y: 42 }, { id: 'R3', equipo: 'atq', num: 3, x: 246, y: 108 }, { id: 'R4', equipo: 'atq', num: 4, x: 175, y: 108 }, { id: 'R5', equipo: 'atq', num: 5, x: 211, y: 75 }, { id: 'B1', equipo: 'def', num: 1, x: 195, y: 58 }, { id: 'B2', equipo: 'def', num: 2, x: 228, y: 92 }],
    pasos: [
      { texto: 'R1 pasa a R2. B1 sale a presionar el balón y B2 cierra el centro.', acciones: [['p', 'R1', 'R2'], ['m', 'B1', 230, 52], ['m', 'B2', 216, 86]] },
      { texto: 'R5 se ofrece y recibe de R2 entre los dos defensores.', acciones: [['m', 'R5', 205, 70], ['p', 'R2', 'R5'], ['m', 'B1', 214, 58], ['m', 'B2', 206, 88]] },
      { texto: 'R5 abre a R4. Los defensores basculan.', acciones: [['p', 'R5', 'R4'], ['m', 'B1', 196, 90], ['m', 'B2', 190, 100], ['m', 'R5', 214, 72]] },
      { texto: 'Cambio de orientación: R4 pasa a R3, en el lado contrario.', acciones: [['p', 'R4', 'R3'], ['m', 'B1', 232, 98], ['m', 'B2', 224, 84]] },
      { texto: 'R3 fuerza un pase hacia R5 y B2 lo intercepta: R3 y R4 entran a defender.', acciones: [['p', 'R3', 'B2'], ['m', 'B2', 226, 78]] }
    ] }
},
{
  codigo: 'BA-09', nombre: 'Tiro con bloqueo directo y continuación', deporte: 'baloncesto',
  categoria: 'Técnica', nivel: 3, edad: '15-16 años', min: 3, max: 4,
  material: '2 balones por grupo', duracion: '10 min',
  objetivos: ['Lanzar tras bote saliendo de un bloqueo.', 'Continuar hacia la canasta tras bloquear y atacar el rebote.', 'Sincronizar el momento de bloquear y de salir.'],
  organizacion: 'Medio campo. Un base con balón en la parte alta, un bloqueador en el lateral y un defensor semiactivo.',
  desarrollo: ['El bloqueador se coloca junto al defensor del base.', 'El base sale por el lado del bloqueo y lanza a media distancia.', 'El bloqueador continúa hacia la canasta para el rebote y, si lo coge, lanza.', 'Se rota: base → bloqueador → defensor → base.'],
  seguridad: ['Defensor semiactivo al principio (solo levanta los brazos).', 'Recoger los balones sueltos antes de la siguiente repetición.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'media', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 190, y: 75 }, { id: 'R2', equipo: 'atq', num: 2, x: 232, y: 46 }, { id: 'B1', equipo: 'def', num: 1, x: 204, y: 75 }],
    pasos: [
      { texto: 'R2 sube a bloquear al defensor B1.', acciones: [['b', 'R2', 208, 66]] },
      { texto: 'R1 sale botando por el lado del bloqueo. B1 queda frenado.', acciones: [['m', 'R1', 222, 96, 208, 98], ['m', 'B1', 212, 80]] },
      { texto: 'R1 lanza tras bote. R2 continúa hacia la canasta.', acciones: [['t', 'R1', 'dcha'], ['m', 'R2', 248, 66, 230, 60]] },
      { texto: 'R2 gana el rebote ofensivo.', acciones: [['r', 'R2'], ['m', 'R2', 254, 70]] },
      { texto: 'R2 finaliza la continuación.', acciones: [['t', 'R2', 'dcha']] }
    ] }
},
{
  codigo: 'BA-10', nombre: 'Conservación de la posesión', deporte: 'baloncesto',
  categoria: 'Cooperación y toma de decisiones', nivel: 2, edad: '15-16 años', min: 6, max: 8,
  material: '1 balón, petos', duracion: '10 min',
  objetivos: ['Desmarcarse para ofrecer una línea de pase.', 'Aplicar «paso y me muevo».', 'Defender al jugador asignado sin perder la referencia del balón.'],
  organizacion: 'Medio campo. Tres contra tres (o cuatro contra cuatro) sin canasta.',
  desarrollo: ['El equipo con balón suma un punto cada 5 pases seguidos.', 'Máximo 2 botes por jugador.', 'Si la defensa roba o el balón sale, cambia la posesión.', 'Regla de inclusión: el punto solo vale si han tocado el balón todos los del equipo.'],
  seguridad: ['Defensa sin contacto: la distancia mínima es un brazo.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'media', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 172, y: 40 }, { id: 'R2', equipo: 'atq', num: 2, x: 248, y: 40 }, { id: 'R3', equipo: 'atq', num: 3, x: 210, y: 122 }, { id: 'B1', equipo: 'def', num: 1, x: 182, y: 50 }, { id: 'B2', equipo: 'def', num: 2, x: 238, y: 50 }, { id: 'B3', equipo: 'def', num: 3, x: 210, y: 110 }],
    pasos: [
      { texto: 'R2 se desmarca con un cambio de ritmo y recibe de R1 (pase 1).', acciones: [['m', 'R2', 226, 72, 252, 62], ['m', 'B2', 238, 70], ['p', 'R1', 'R2']] },
      { texto: 'R1 «pasa y se mueve» a un espacio libre. R3 se abre y recibe (pase 2).', acciones: [['m', 'R1', 190, 96, 172, 80], ['m', 'B1', 196, 84], ['m', 'R3', 250, 118], ['m', 'B3', 242, 108], ['p', 'R2', 'R3']] },
      { texto: 'R2 se desplaza a la parte alta y recibe de nuevo (pase 3).', acciones: [['m', 'R2', 186, 40], ['m', 'B2', 196, 48], ['p', 'R3', 'R2']] },
      { texto: 'R1 se ha quedado libre y recibe (pase 4).', acciones: [['m', 'R1', 212, 92], ['m', 'B1', 204, 82], ['p', 'R2', 'R1']] },
      { texto: 'Pase 5 a R3: punto para el equipo rojo.', acciones: [['m', 'R3', 240, 98], ['p', 'R1', 'R3'], ['m', 'B3', 236, 112]] }
    ] }
},
{
  codigo: 'BA-11', nombre: 'Posesión en tres zonas', deporte: 'baloncesto',
  categoria: 'Juegos globalizados', nivel: 2, edad: '15-16 años', min: 9, max: 12,
  material: '1 balón, petos, conos para dividir la pista en tres zonas', duracion: '12 min',
  objetivos: ['Hacer avanzar el balón de zona en zona con pases.', 'Superar a un defensor en cada zona colaborando con un compañero.', 'Valorar que todos participan en el avance.'],
  organizacion: 'Pista dividida en tres zonas. En cada zona, dos atacantes contra un defensor. Los jugadores no salen de su zona.',
  desarrollo: ['El balón empieza en la zona 1 y debe llegar a la zona 3 solo con pases.', 'En cada zona hay que dar al menos un pase antes de pasar a la zona siguiente.', 'En la zona 3 se puede lanzar a canasta.', 'Rotación de zonas y de roles cada 3 minutos.'],
  seguridad: ['Respetar las líneas de zona para evitar choques.', 'Máximo 2 botes por jugador.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'completa', balon: 'R1', zonas: [{ x: 0, y: 0, w: 93, h: 150, texto: 'Zona 1' }, { x: 93, y: 0, w: 94, h: 150, texto: 'Zona 2' }, { x: 187, y: 0, w: 93, h: 150, texto: 'Zona 3' }],
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 40, y: 50 }, { id: 'R2', equipo: 'atq', num: 2, x: 55, y: 110 }, { id: 'B1', equipo: 'def', num: 1, x: 55, y: 75 }, { id: 'R3', equipo: 'atq', num: 3, x: 125, y: 40 }, { id: 'R4', equipo: 'atq', num: 4, x: 158, y: 110 }, { id: 'B2', equipo: 'def', num: 2, x: 140, y: 75 }, { id: 'R5', equipo: 'atq', num: 5, x: 210, y: 40 }, { id: 'R6', equipo: 'atq', num: 6, x: 240, y: 110 }, { id: 'B3', equipo: 'def', num: 3, x: 228, y: 75 }],
    pasos: [
      { texto: 'Zona 1: R1 pasa a R2, que se desmarca hacia delante.', acciones: [['m', 'R2', 72, 114], ['p', 'R1', 'R2'], ['m', 'B1', 66, 98]] },
      { texto: 'R2 pasa a la zona 2: R3 recibe.', acciones: [['m', 'R3', 110, 34], ['m', 'B2', 120, 52], ['p', 'R2', 'R3']] },
      { texto: 'Pase obligatorio en la zona 2: R3 pasa a R4.', acciones: [['m', 'R4', 168, 116], ['p', 'R3', 'R4'], ['m', 'B2', 156, 98]] },
      { texto: 'R4 pasa a la zona 3: R5 recibe.', acciones: [['m', 'R5', 200, 36], ['m', 'B3', 214, 52], ['p', 'R4', 'R5']] },
      { texto: 'R6 se libera hacia la canasta y recibe de R5.', acciones: [['m', 'R6', 248, 98], ['p', 'R5', 'R6'], ['m', 'B3', 236, 84]] },
      { texto: 'R6 lanza.', acciones: [['t', 'R6', 'dcha']] }
    ] }
},
{
  codigo: 'BA-12', nombre: 'Rueda continua de juego interior y exterior', deporte: 'baloncesto',
  categoria: 'Ejercicios específicos', nivel: 3, edad: '15-16 años', min: 4, max: 6,
  material: '2 balones', duracion: '10 min',
  objetivos: ['Pasar al poste bajo con el pase adecuado (picado o de pecho).', 'Recibir de espaldas, girar y leer: lanzar o devolver fuera.', 'Recolocarse en el exterior para recibir el pase de vuelta.'],
  organizacion: 'Medio campo. Un jugador exterior con balón en el ala, otro exterior en el lado contrario y un jugador interior cerca de la zona.',
  desarrollo: ['El interior se desmarca hacia el poste bajo pidiendo el balón.', 'El exterior le pasa y se mueve.', 'El interior devuelve fuera al exterior del otro lado, que lanza.', 'Rotación en rueda: exterior → interior → rebote → exterior del otro lado.'],
  seguridad: ['Solo un balón vivo en el aire a la vez.', 'El reboteador no pisa la zona hasta que el balón toca el aro.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'media', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 214, y: 28 }, { id: 'R2', equipo: 'atq', num: 2, x: 228, y: 66 }, { id: 'R3', equipo: 'atq', num: 3, x: 190, y: 116 }],
    pasos: [
      { texto: 'R2 se desmarca al poste bajo y recibe de R1 con pase picado.', acciones: [['m', 'R2', 248, 98, 236, 88], ['p', 'R1', 'R2']] },
      { texto: 'R1 se recoloca. R3 se abre a una posición de tiro.', acciones: [['m', 'R1', 232, 22], ['m', 'R3', 220, 126]] },
      { texto: 'R2 lee la situación y devuelve fuera a R3.', acciones: [['p', 'R2', 'R3']] },
      { texto: 'R3 lanza. R2 se gira para el rebote.', acciones: [['t', 'R3', 'dcha'], ['m', 'R2', 252, 88]] },
      { texto: 'Rueda: R2 recoge el rebote. R1 pasa a ser el interior y R3 va al ala.', acciones: [['r', 'R2'], ['m', 'R1', 228, 66], ['m', 'R3', 214, 28], ['m', 'R2', 190, 116]] }
    ] }
},
{
  codigo: 'BA-13', nombre: 'Cuatro contra cuatro con ayuda y recuperación', deporte: 'baloncesto',
  categoria: 'Táctica', nivel: 4, edad: '15-16 años', min: 8, max: 8,
  material: '1 balón, petos', duracion: '12-15 min',
  objetivos: ['Ayudar al compañero superado y volver a la propia marca.', 'Colocarse en función del balón (lado fuerte y lado débil).', 'En ataque, castigar la ayuda pasando al jugador libre.'],
  organizacion: 'Medio campo. Cuatro atacantes (base, dos aleros y una esquina) contra cuatro defensores.',
  desarrollo: ['El ataque mueve el balón y busca penetrar.', 'Cuando un atacante supera a su defensor, el defensor más cercano ayuda.', 'Tras el pase, quien ayudó recupera rápido a su marca.', 'Puntúan las recuperaciones correctas (lo anota un observador del grupo).'],
  seguridad: ['Llegar a la recuperación con pasos cortos y brazos arriba, sin chocar.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'media', balon: 'R1',
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 180, y: 75 }, { id: 'R2', equipo: 'atq', num: 2, x: 214, y: 24 }, { id: 'R3', equipo: 'atq', num: 3, x: 214, y: 126 }, { id: 'R4', equipo: 'atq', num: 4, x: 266, y: 136 }, { id: 'B1', equipo: 'def', num: 1, x: 192, y: 75 }, { id: 'B2', equipo: 'def', num: 2, x: 222, y: 38 }, { id: 'B3', equipo: 'def', num: 3, x: 226, y: 104 }, { id: 'B4', equipo: 'def', num: 4, x: 252, y: 118 }],
    pasos: [
      { texto: 'R1 pasa a R2. La defensa se coloca respecto al balón: B3 y B4 se cierran (lado débil).', acciones: [['p', 'R1', 'R2'], ['m', 'B1', 198, 62], ['m', 'B2', 224, 32], ['m', 'B3', 234, 92], ['m', 'B4', 252, 108]] },
      { texto: 'R2 supera a B2 botando hacia la línea de fondo.', acciones: [['m', 'R2', 254, 42, 240, 22], ['m', 'B2', 246, 34]] },
      { texto: 'Ayuda: B3 sale a frenar a R2. R3 queda libre.', acciones: [['m', 'B3', 252, 58], ['m', 'R2', 258, 50], ['m', 'R3', 226, 118]] },
      { texto: 'R2 castiga la ayuda pasando a R3. Recuperación: B3 vuelve a su marca.', acciones: [['p', 'R2', 'R3'], ['m', 'B3', 232, 110], ['m', 'B2', 252, 44]] },
      { texto: 'La defensa está otra vez en su sitio: R3 tiene que buscar otra opción.', acciones: [['m', 'R1', 192, 92], ['m', 'B1', 202, 90]] }
    ] }
},
{
  codigo: 'BA-14', nombre: 'Posesión de tres equipos en dos zonas', deporte: 'baloncesto',
  categoria: 'Juegos globalizados', nivel: 2, edad: '15-16 años', min: 8, max: 12,
  material: '1 balón, petos de tres colores, conos', duracion: '12 min',
  objetivos: ['Conservar el balón ante la presión y encontrar el pase largo.', 'Cooperar entre equipos para cambiar de zona.', 'Reaccionar rápido al cambio de rol (atacar → defender).'],
  organizacion: 'Pista dividida en dos mitades. Rojos (3) con balón en la mitad izquierda; verdes (3) esperan en la derecha. Dos azules presionan en la mitad del balón.',
  desarrollo: ['Los rojos dan 3 pases seguidos y después buscan un pase largo a los verdes.', 'Cuando el balón cambia de mitad, los azules cruzan a presionar a los verdes.', 'Si un azul roba, el equipo que perdió el balón pasa a defender.', 'Gana el equipo que menos veces defiende.'],
  seguridad: ['El pase largo se hace con dos manos y a la altura del pecho, nunca a ciegas.', 'Cruce de mitad por el centro, sin atravesar a los compañeros.'],
  fuente: 'Elaboración propia.',
  animacion: { vista: 'completa', balon: 'R1', zonas: [{ x: 0, y: 0, w: 140, h: 150, texto: 'Mitad A' }, { x: 140, y: 0, w: 140, h: 150, texto: 'Mitad B' }],
    actores: [{ id: 'R1', equipo: 'atq', num: 1, x: 40, y: 40 }, { id: 'R2', equipo: 'atq', num: 2, x: 100, y: 40 }, { id: 'R3', equipo: 'atq', num: 3, x: 70, y: 115 }, { id: 'B1', equipo: 'def', num: 1, x: 58, y: 60 }, { id: 'B2', equipo: 'def', num: 2, x: 85, y: 88 }, { id: 'V1', equipo: 'ver', num: 1, x: 180, y: 40 }, { id: 'V2', equipo: 'ver', num: 2, x: 250, y: 62 }, { id: 'V3', equipo: 'ver', num: 3, x: 210, y: 120 }],
    pasos: [
      { texto: 'Pase 1: R1 pasa a R3. Los azules presionan.', acciones: [['m', 'R3', 58, 120], ['p', 'R1', 'R3'], ['m', 'B1', 52, 96], ['m', 'B2', 78, 100]] },
      { texto: 'Pase 2: R3 pasa a R2, que se ha abierto.', acciones: [['m', 'R2', 112, 34], ['p', 'R3', 'R2'], ['m', 'B2', 100, 56]] },
      { texto: 'Pase 3: R2 devuelve a R1.', acciones: [['m', 'R1', 50, 30], ['p', 'R2', 'R1'], ['m', 'B1', 60, 44]] },
      { texto: 'Pase largo de R1 a los verdes: V1 recibe. Los azules cruzan a la mitad B.', acciones: [['m', 'V1', 172, 46], ['p', 'R1', 'V1'], ['m', 'B1', 168, 70], ['m', 'B2', 200, 98]] },
      { texto: 'Los verdes juegan: V1 pasa a V2 mientras los azules presionan.', acciones: [['m', 'V2', 256, 54], ['p', 'V1', 'V2'], ['m', 'B1', 236, 64], ['m', 'B2', 222, 104]] }
    ] }
}
];
