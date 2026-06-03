# Totarikus — Resumen de traspaso a Claude Code

## 1. Objetivo actual del proyecto

Totarikus es una experiencia web de entrenamiento ajedrecístico basada en posiciones críticas seleccionadas por Tobi. El objetivo inmediato no es lanzar un producto completo, sino construir una demo/MVP visual y funcional de alta calidad para presentársela a Tobi y que él entienda rápidamente el potencial del formato.

El objetivo de la demo es que Tobi pueda decir: “mis posiciones, mis variantes y mis comentarios pueden vivir aquí de forma valiosa, atractiva y pedagógicamente potente”.

La web debe ser suficientemente editable para que Tobi pueda aportar o modificar posiciones, PGN, variantes, comentarios, solución y concepto del ejercicio sin tocar la estructura visual ni el código profundo.

## 2. Gran visión de Totarikus

Totarikus no debe sentirse como una web genérica de ajedrez ni como un visor de PGN maquillado. Debe sentirse como un santuario/laboratorio de momentos críticos de ajedrez: sobrio, exigente, inmersivo, monástico, premium y memorable.

La experiencia debe transmitir que el usuario no está “leyendo una explicación”, sino entrando a una cámara de estudio donde se comprende una idea profunda “a fuego”.

Palabras clave de la identidad:
- ajedrez real;
- cálculo;
- momento crítico;
- revelación;
- campaña;
- colección;
- santuario;
- pergamino;
- vela;
- oscuridad sobria;
- oro envejecido;
- tablero protagonista;
- profundidad conceptual;
- Tobi como fuente medular de posiciones.

## 3. Estado general del prototipo

El prototipo ha pasado por muchas iteraciones en Claude Chat. Se logró avanzar mucho en la dirección estética y en el flujo, pero el proceso se volvió ineficiente porque Claude Chat/artefactos no controla bien archivos, assets, CSS complejo, persistencia real y validación visual.

Conclusión operativa:
- Claude Chat sirvió para descubrir la identidad visual y experiencial.
- Claude Code debe tomar el relevo para implementar sobre un codebase real, con archivos, assets, control de cambios, pruebas visuales y estructura más limpia.
- No conviene seguir haciendo microcorrecciones largas en Claude Chat.

## 4. Lo que sí funciona y debe preservarse

### 4.1. Estructura de dos lugares

Totarikus debe sentirse como dos espacios principales:

1. La colección de campañas.
2. La sala del tablero.

Esto fue un aprendizaje clave. Las transiciones no deben generar la sensación de múltiples páginas, resets, flashes o pantallas nuevas. La experiencia debe ser espacialmente continua.

### 4.2. Colección de campañas

La colección debe verse como un relicario/álbum de campañas. Las campañas no deben sentirse como “armas desbloqueables”, edificios genéricos ni iconos básicos. La dirección que finalmente funcionó mejor fue:

- carta/escudo vertical;
- imagen realista de vela + pergamino;
- atmósfera oscura y dorada;
- numeral romano de campaña;
- sensación de manuscrito/cámara ceremonial.

La idea de usar assets visuales realistas fue correcta. Intentar dibujar velas y pergaminos con CSS/SVG produjo resultados planos, infantiles o tipo Paint.

### 4.3. Imagen base de campaña

La imagen de referencia que mejor encaminó la estética contiene:
- vela realista;
- candelero dorado;
- pergamino enrollado;
- fondo oscuro ornamentado;
- marco heráldico dorado;
- numeral romano “I” integrado en la composición;
- iluminación cálida.

Esa imagen debe ser tratada como asset visual base, no redibujada con CSS.

### 4.4. Transición de apertura del pergamino

La transición del pergamino es una de las mejores ideas del prototipo. Al seleccionar una campaña, el pergamino debe abrirse de forma fluida y ceremonial, como si el usuario entrara en el pasaje de la campaña.

Lo importante:
- no zoom agresivo;
- no expansión descontrolada;
- no corte brusco;
- sensación de abrir un documento/pasaje;
- mantener continuidad hacia la sala del tablero.

### 4.5. Sala del tablero

La sala del tablero debe preservar la continuidad espacial:
- el tablero no debe desaparecer;
- no debe haber refresh visual;
- no debe haber corte a negro;
- la jugada rival debe aparecer en el mismo tablero;
- la solución debe revelarse dentro del mismo lugar.

El tablero debe mantenerse estable. Cualquier panel de explicación no debe empujarlo ni desplazarlo.

### 4.6. Paneles laterales

La estructura con panel izquierdo y panel derecho es buena:
- panel izquierdo: otras líneas, errores plausibles, alternativas descartadas;
- panel derecho: idea principal, variante correcta, concepto posicional profundo;
- no usar panel inferior que desplace el tablero.

Esto preserva al tablero como centro y permite una explicación con atmósfera.

### 4.7. Flujo temporal

El flujo buscado es:
1. Entrar a campaña.
2. Ver posición inicial.
3. Countdown de 5 segundos antes de la jugada rival.
4. Mostrar jugada rival.
5. Comenzar cronómetro ascendente para medir el tiempo de cálculo del usuario.
6. Usuario juega.
7. Se valida la jugada.
8. Se revela solución, variantes y concepto.

El countdown y el cronómetro deben integrarse con elegancia, sin interrumpir la atmósfera.

## 5. Lo que no funciona y debe evitarse

### 5.1. No construir objetos realistas con CSS básico

Intentar construir vela, pergamino, sello y candelero con divs/SVG/CSS produjo estética amateur. El criterio final es:

- usar assets realistas de alta calidad como base;
- usar CSS para encuadre, overlay, hover, glow, animación y atmósfera;
- no usar CSS como reemplazo de arte visual complejo.

### 5.2. No confiar en resúmenes de Claude si el render contradice la pantalla

Claude varias veces declaró que había cambiado assets o escrito archivos, pero el resultado visual mostraba lo contrario. Pantalla manda.

Lecciones:
- exigir verificación de selectores reales;
- pedir listado de variables/imagenes activas;
- pedir que escriba archivo y valide render;
- evitar “claims” de éxito sin inspección.

### 5.3. No mezclar demasiadas tareas visuales en una sola pasada

Cuando se pidió arreglar imagen, llama, piezas, tablero, pergamino, transición, skills y paneles en una misma iteración, el resultado se volvió errático.

Mejor estrategia en Claude Code:
- issues pequeños;
- cambios atómicos;
- commit por cambio visual;
- verificar antes de avanzar;
- no tocar lógica y estética simultáneamente salvo necesidad.

### 5.4. No oscurecer piezas hasta perder legibilidad

Las piezas negras no deben desaparecer. El ejemplo crítico fue el peón de a7 y piezas negras en casillas oscuras.

Las piezas negras deben:
- mantenerse oscuras, sobrias y tipo piedra/obsidiana;
- tener borde/contorno completo visible;
- no ser blobs planos;
- conservar lectura inmediata.

Las piezas blancas no deben ser blanco puro ni glow excesivo:
- mejor marfil/hueso;
- cálidas;
- legibles;
- menos radiantes.

### 5.5. No usar highlights infantiles

No usar amarillo brillante ni cuadros demasiado alegres para indicar última jugada o selección. El highlight debe ser:
- bronce;
- dorado envejecido;
- ámbar sobrio;
- sutil;
- legible;
- sin oscurecer la pieza encima.

### 5.6. No sobreproducir las casillas

El tablero no debe robar protagonismo a la posición. Las casillas demasiado texturizadas o con efectos fuertes distraen.

El tablero debe ser:
- místico, sí;
- sobrio, sí;
- cómodo para análisis, ante todo;
- con textura sutil, no espectáculo visual.

### 5.7. No usar paneles inferiores

Un panel inferior que aparece tras jugar y desplaza el tablero hacia arriba rompe la experiencia. La revelación debe ocurrir con paneles laterales o capas que no muevan el tablero.

### 5.8. No duplicar numerales de campaña

La identidad de campaña debe ser clara, no redundante. El numeral romano debe ir en el lugar correcto de la carta/imagen, no arriba y abajo al mismo tiempo.

En la última dirección correcta:
- los números romanos deben aparecer dentro del arte de cada escudo/carta, cerca de la zona superior/medallón donde está el “I” original de la imagen;
- no deben aparecer fuera del escudo ni en el vértice inferior;
- la progresión debe ser I, II, III, IV, V, VI, VII, VIII;
- deben tener peso visual equivalente.

### 5.9. No permitir llama/glow desplazado

La llama debe estar alineada con la mecha. El glow o nube sobre la llama no puede flotar ni estar desplazado lateralmente. Debe leerse como:

mecha → llama → glow/nube superior

## 6. Dirección visual consolidada

### 6.1. Paleta

- negro cálido;
- marrón oscuro;
- café madera/cuero;
- oro envejecido;
- bronce;
- ámbar de vela;
- pergamino envejecido;
- marfil/hueso para piezas blancas;
- obsidiana/piedra oscura con borde para piezas negras.

Evitar:
- amarillo chillón;
- naranjo barato;
- blanco puro;
- negro puro sin forma;
- colores planos estilo Paint;
- saturación arcade.

### 6.2. Colección

Debe sentirse como:
- relicario;
- colección ceremonial;
- álbum de campañas;
- pasajes sellados;
- cámara medieval sobria.

Cada campaña:
- carta/escudo vertical;
- asset realista;
- numeral romano interno;
- inactiva pero visible;
- activa iluminada con vela.

### 6.3. Tablero

Debe sentirse:
- serio;
- cómodo;
- sobrio;
- levemente místico;
- no infantil;
- no sobreproducido;
- apto para analizar ajedrez durante largo rato.

### 6.4. Tipografía

La estética actual de Totarikus funciona mejor con tipografías tipo:
- serif capital;
- romana/caligráfica sobria;
- títulos espaciados;
- pequeñas etiquetas editoriales.

Evitar exceso de texto visible en la fase de cálculo.

## 7. Funcionalidad ajedrecística esperada

Totarikus debe ser un programa de ajedrez real, no una imagen con piezas.

Requisitos de base:
- cargar posición desde FEN;
- cargar ejercicios desde configuración;
- preparar carga desde PGN;
- permitir click+click y drag & drop;
- validar legalidad;
- registrar jugada;
- detectar respuesta correcta;
- mostrar variantes;
- preservar estado del tablero;
- no mover piezas ilegales;
- no permitir mover piezas del rival en fase incorrecta;
- cronómetro y tiempo de cálculo;
- solución y explicación.

La posición utilizada como demo surgió de una partida Siciliana B40 y la idea crítica era 14.Dg3. Pero para producto final no debe mostrarse el concepto antes de que el usuario calcule, porque eso sesga el análisis.

## 8. Arquitectura de datos deseada

El proyecto debe evolucionar hacia una estructura de datos editable por humano.

Ejemplo conceptual:

```js
const exercise = {
  id: "campaign-1-exercise-1",
  campaignId: "I",
  title: "",
  rawPGN: "...",
  initialFen: "...",
  opponentMove: "....",
  criticalFen: "...",
  sideToMove: "w",
  solutionMove: "Dg3",
  solutionSan: "14.Dg3",
  mainLine: [
    { san: "14.Dg3", comment: "..." },
    { san: "14...Ce4", comment: "..." }
  ],
  alternativeLines: [
    {
      move: "14.Aa4",
      label: "Natural but inaccurate",
      comment: "..."
    },
    {
      move: "14.Cd6+",
      label: "Forcing but insufficient",
      comment: "..."
    }
  ],
  concept: {
    hiddenBeforeSolution: true,
    title: "La jugada profiláctica",
    explanation: "..."
  },
  metadata: {
    source: "Tobi",
    event: "",
    players: "",
    opening: "",
    tags: []
  }
};
```

Principio:
- la vista principal antes de calcular no debe revelar “profilaxis” ni el tema;
- los conceptos se revelan después;
- Tobi debe poder editar PGN, variante principal, variantes secundarias y explicación sin tocar la UI.

## 9. Estructura recomendada para Claude Code

Pasar a carpeta real de proyecto.

Estructura sugerida:

```txt
totarikus/
  index.html
  README.md
  /assets
    /img
      campaign-1.webp
      campaign-1-reference.png
    /pieces
      ...
  /lib
    chess.js
    chessground.js
    gsap.min.js
    ScrollTrigger.min.js
  /src
    config.js
    exercises.js
    board.js
    campaign.js
    timing.js
    reveal.js
    ui.js
    main.js
  /styles
    base.css
    collection.css
    board.css
    panels.css
    animations.css
```

Para MVP simple también puede mantenerse plano, pero con separación lógica clara.

## 10. Skill “Hostinger premium website”

Se revisó una skill orientada a construir webs premium estáticas para Hostinger, con HTML/CSS/JS plano, sin build, animaciones, narrativa visual, assets, robustez y despliegue fácil.

No sirve como núcleo de ajedrez, pero sí como skill auxiliar visual/técnica.

Útil para Totarikus:
- diseño editorial premium;
- atmósfera dark/warm;
- animaciones sobrias;
- robustez en HTML/CSS/JS;
- splash con red de seguridad;
- cache-buster;
- safe init;
- README para cliente no técnico;
- estructura editable desde manifest/config;
- cuidado de assets;
- despliegue por carpeta.

No debe reemplazar:
- modelo de ejercicios ajedrecísticos;
- PGN/FEN;
- validación de jugadas;
- tablero real;
- variantes y solución.

Uso recomendado:
- inspiración de robustez y polish visual;
- no como arquitectura completa.

## 11. Aprendizajes de proceso

### 11.1. Chat sirve para visión, Code para ejecución

Claude Chat/Cowork fue útil para:
- iterar identidad;
- detectar gusto visual;
- redactar prompts;
- discutir dirección;
- evaluar screenshots.

Claude Code debe usarse para:
- editar archivos reales;
- controlar assets;
- buscar selectores;
- evitar cambios “en memoria”;
- verificar visualmente;
- hacer commits;
- corregir bugs.

### 11.2. El asset manda

Para objetos complejos como vela, pergamino, candelero, marco heráldico:
- usar imagen generada/asset realista;
- no redibujar con CSS;
- CSS solo para integración.

### 11.3. Verificación visual obligatoria

Cada cambio visual debe cerrarse con:
- screenshot;
- comparación contra criterio;
- verificación de que el archivo correcto se modificó;
- rollback si empeora.

### 11.4. Separar estética de lógica

No tocar al mismo tiempo:
- lógica del tablero;
- estilo de piezas;
- transiciones;
- importación PGN.

Cada cosa debe tener su propio cambio.

## 12. Backlog inmediato sugerido para Claude Code

Orden recomendado:

1. Congelar el último HTML funcional como `legacy/totarikus_chat_prototype.html`.
2. Extraer assets reales usados.
3. Crear estructura de proyecto.
4. Separar CSS por áreas.
5. Separar JS por módulos/IIFEs o funciones claras.
6. Reparar campaña visual:
   - numerales I–VIII dentro del arte;
   - llama alineada con mecha;
   - no numerales duplicados.
7. Reparar tablero:
   - casillas menos sobreproducidas;
   - piezas negras legibles con contorno completo;
   - piezas blancas marfil no brillantes;
   - highlight bronce sobrio.
8. Consolidar flujo:
   - countdown;
   - jugada rival;
   - cronómetro;
   - jugada usuario;
   - revelación.
9. Crear `exercises.js` editable.
10. Preparar `loadExerciseFromConfig`.
11. Preparar stub `loadExerciseFromPGN(rawPGN)`.
12. README para Tobi: cómo editar posiciones, variantes y comentarios.

## 13. Criterios de éxito para demo a Tobi

La demo está lista para Tobi cuando:

1. La colección se ve premium en 3 segundos.
2. Al entrar a campaña, la transición del pergamino se siente ceremonial.
3. La sala del tablero se siente seria, sobria y funcional.
4. El tablero es cómodo para analizar.
5. Las piezas son legibles en todas las casillas.
6. El usuario entiende que debe calcular sin que el tema esté revelado.
7. Se muestra jugada rival y cronómetro.
8. El usuario puede jugar legalmente.
9. La solución aparece sin mover el tablero.
10. Las variantes y explicación se sienten como revelación, no texto genérico.
11. Tobi puede imaginar sus posiciones dentro del sistema.
12. El contenido ajedrecístico está separado y editable.

## 14. Criterio personal del usuario para respuestas/prompts

El usuario quiere una única respuesta final, pensada y depurada. No quiere que después de entregar una respuesta se ofrezcan variantes, alternativas ni “si quieres puedo darte otra versión”. El estándar esperado es: pensar más, entregar una versión definitiva, sin cierre dispersivo.

## 15. Prompting recomendado para Claude Code

Los prompts deben ser más cortos, verificables y por tareas. Ejemplo de formato:

```txt
Task: Fix black piece readability only.

Scope:
- Edit only board/piece rendering CSS/JS.
- Do not touch campaign cards, timing, panels, transitions or exercise data.

Problem:
- Black pieces disappear on dark squares.
- Pawn on a7 must be readable.

Acceptance:
- Full silhouette contour visible on all black pieces.
- Works on light and dark squares.
- No cartoon outline.
- White pieces unchanged.
- File written and screenshot verified.

After:
- List selectors changed.
- Confirm file written.
```

Esta metodología debe reemplazar los megaprompts largos para cada microdetalle.
