(function () {
  "use strict";

  const actionCatalog = {
    forward: { label: "Avanzar", icon: "\u2B06\uFE0F", color: "movement", detail: "Mover hacia adelante", tab: "movement" },
    backward: { label: "Retroceder", icon: "\u2B07\uFE0F", color: "movement", detail: "Mover hacia atrás", tab: "movement" },
    left: { label: "Girar izquierda", icon: "\u21B6", color: "movement", detail: "Girar por grados", tab: "movement", degrees: true },
    right: { label: "Girar derecha", icon: "\u21B7", color: "movement", detail: "Girar por grados", tab: "movement", degrees: true },
    stop: { label: "Detener", icon: "\u23F9\uFE0F", color: "control", detail: "Parar el personaje", tab: "control" },
    wait: { label: "Esperar", icon: "\u23F1\uFE0F", color: "control", detail: "Esperar un momento", tab: "control", duration: true },
    loop: { label: "Repetir", icon: "\uD83D\uDD01", color: "loop", detail: "Contenedor para repetir acciones", tab: "loops", container: true },
    forwardPaint: { label: "Avanzar y pintar", icon: "\uD83D\uDD8C\uFE0F", color: "paint", detail: "Avanzar dejando una línea", tab: "paint", duration: true, thickness: true },
    say: { label: "Decir", icon: "\uD83D\uDCAC", color: "programmed", detail: "Mostrar un mensaje", tab: "programmed", duration: true },
    heart: { label: "Dibujar corazón", icon: "\u2764\uFE0F", color: "programmed", detail: "Avanzar y girar dibujando", tab: "programmed", shape: "heart", thickness: true },
    star: { label: "Dibujar estrella", icon: "\u2B50", color: "programmed", detail: "Avanzar y girar dibujando", tab: "programmed", shape: "star", thickness: true }
  };
  ["forward", "backward"].forEach(function (type) { actionCatalog[type].duration = true; });
  const characterCatalog = [
    { id: "robotcito", name: "Robotcito", image: "Recursos/robotcito.png", position: { x: 22, y: 34 } },
    { id: "gatito", name: "Gatito", image: "Recursos/Gatito.png", position: { x: 62, y: 48 } },
    { id: "parachico", name: "Parachico", image: "Recursos/Parachico.png", position: { x: 42, y: 42 } },
    { id: "chiapaneca", name: "Chiapaneca", image: "Recursos/Chiapaneca.png", position: { x: 52, y: 42 } },
    { id: "jaguar", name: "Jaguar", image: "Recursos/Jaguar Der.png", position: { x: 72, y: 38 } }
  ];
  const tabs = {
    characters: [],
    movement: ["forward", "backward", "left", "right"],
    paint: ["forwardPaint"],
    loops: ["loop"],
    control: ["stop", "wait"],
    programmed: ["say", "heart", "star"]
  };
  const state = { characters: [], selectedId: null, menuVisible: false, running: false, canReset: false, run: null, activeTab: "characters", openTabs: { characters: true }, draggedSequence: null, touchTargetCollection: null, touchSelectedSequence: null };
  const $ = function (selector) { return document.querySelector(selector); };
  function initCourse() {
    const picker = $("#lesson-blocks");
    const dropZone = $("#lesson-drop-zone");
    const executeButton = document.querySelector(".execute-button");
    const stopButton = document.querySelector(".stop-lesson-button");
    const restartButton = document.querySelector(".restart-lesson-button");
    const clearProgramButton = $("#clear-course-program");
    const missionMessagesButton = document.querySelector(".mission-messages-button");
    const lessonChallenge = $("#lesson-challenge");
    const challengeCard = lessonChallenge.closest(".challenge-card");
    const challengeCardTitle = challengeCard.querySelector("strong");
    const challengeIcon = challengeCard.querySelector(".challenge-icon");
    lessonChallenge.setAttribute("role", "status");
    const previousMissionButton = document.querySelector("#previous-mission");
    const nextMissionButton = document.querySelector("#next-mission");
    const missionNavigationStatus = document.querySelector("#mission-navigation-status");
    const resetProgressButton = document.querySelector("#reset-course-progress");
    const character = $("#lesson-character");
    const stage = document.querySelector(".lesson-stage");
    const stageExpandButton = $("#lesson-stage-expand");
    const sceneArt = $("#lesson-scene-art");
    const success = $("#lesson-success");
    if (success) document.body.appendChild(success);
    const successScrim = $("#lesson-success-scrim");
    const successReplay = $("#success-replay");
    const successPrevious = $("#success-prev");
    const successNext = $("#success-next");
    const successClose = $("#success-close");
    const successScore = $("#success-score");
    const successScoreLabel = $("#success-score-label");
    const successScoreDetails = $("#success-score-details");
    const missionChecklist = document.createElement("div");
    missionChecklist.className = "mission-checklist";
    missionChecklist.innerHTML = "<strong>Para completar:</strong><ul></ul>";
    missionChecklist.hidden = true;
    lessonChallenge.after(missionChecklist);
    const missionChecklistItems = missionChecklist.querySelector("ul");
    const courseStars = $("#course-stars");
    const guide = $("#lesson-guide");
    if (guide) document.body.appendChild(guide);
    let lessonMobileCard = null;
    let lessonMobileSpotlight = null;
    let lessonMobileSpotlightRun = 0;
    function ensureLessonMobileSpotlight() {
      if (lessonMobileSpotlight) return lessonMobileSpotlight;
      lessonMobileSpotlight = document.createElement("div");
      lessonMobileSpotlight.className = "lesson-mobile-spotlight";
      lessonMobileSpotlight.setAttribute("aria-hidden", "true");
      document.body.appendChild(lessonMobileSpotlight);
      return lessonMobileSpotlight;
    }
    function ensureLessonMobileCard() {
      if (lessonMobileCard) return lessonMobileCard;
      lessonMobileCard = document.createElement("div");
      lessonMobileCard.className = "lesson-mobile-card";
      lessonMobileCard.setAttribute("aria-live", "polite");
      document.body.appendChild(lessonMobileCard);
      return lessonMobileCard;
    }
    function renderLessonMobileCard(step, title, text, nextLabel, isWelcome) {
      if (window.innerWidth > 700) {
        if (lessonMobileCard) lessonMobileCard.style.display = "none";
        return;
      }
      const card = ensureLessonMobileCard();
      card.className = "lesson-mobile-card" + (isWelcome ? " is-welcome" : "");
      card.style.display = "block";
      card.innerHTML =
        '<span class="lesson-mobile-step">' + step + "</span>" +
        "<h2>" + title + "</h2>" +
        "<p>" + text + "</p>" +
        '<button class="button button-primary" type="button">' + nextLabel + "</button>";
      card.querySelector("button").addEventListener("click", function () {
        document.querySelector("#lesson-guide-next")?.click();
      });
    }
    const dragDemo = $("#lesson-drag-demo");
    const executeDemo = $("#lesson-execute-demo");
    let guideScrollLock = false;
    let guideLockedScrollY = window.scrollY;
    let guidePositionRun = 0;
    function isGuideBlockingScroll() { return window.innerWidth <= 700 && guide.classList.contains("is-visible"); }
    function keepGuideViewport() { if (isGuideBlockingScroll() && !guideScrollLock && window.scrollY !== guideLockedScrollY) window.scrollTo(0, guideLockedScrollY); }
    function preventGuideScroll(event) { if (isGuideBlockingScroll()) event.preventDefault(); }
    function preventGuideKeys(event) { if (isGuideBlockingScroll() && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].indexOf(event.key) >= 0) event.preventDefault(); }
    function replayGuideMessage() { guide.classList.remove("message-refresh"); void guide.offsetWidth; guide.classList.add("message-refresh"); }
    new MutationObserver(function (mutations) { if (mutations.some(function (mutation) { return mutation.type === "characterData" || mutation.type === "childList"; })) replayGuideMessage(); }).observe(guide, { characterData: true, childList: true, subtree: true });
    window.addEventListener("scroll", keepGuideViewport, { passive: true });
    window.addEventListener("wheel", preventGuideScroll, { passive: false });
    window.addEventListener("touchmove", preventGuideScroll, { passive: false });
    document.addEventListener("keydown", preventGuideKeys);
    const missions = [
      { module: 1, kind: "guided", name: "El camino de la flor", title: "Llega a la flor", objective: "Mira el camino. ¿Cuántas veces debe avanzar tu personaje para llegar a la flor?", target: "Ayuda a tu personaje a llegar a la flor. Cuenta sus pasos.", blocks: ["forward"], sequence: ["forward", "forward", "forward"], targetXRatio: 0.625, targetRadiusRatio: 0.03, targetName: "la flor", hint: "Cada bloque Avanzar hace que tu personaje dé un paso. Cuenta los pasos desde el inicio hasta la flor.", guide: [{ icon: "🌼", title: "Mira el camino", text: "Observa el camino desde tu personaje hasta la flor. ¿Tiene curvas o va derecho?" }, { icon: "🧩", title: "Cuenta los pasos", text: "Cada bloque Avanzar hace que tu personaje dé un paso. ¿Cuántos pasos ves hasta la flor?" }, { icon: "🔍", title: "Prueba tu idea", text: "¿Llegó tu personaje a la flor? Si no, agrega o quita un bloque y vuelve a probar." }] },
      { module: 1, kind: "comprehension", name: "Las huellas misteriosas", title: "Sigue el rastro", objective: "Recorre el rastro hasta la última huella y cambia de rumbo cuando el sendero dobla.", target: "Llega a la última huella sin saltarte ninguna curva.", blocks: ["forward", "left", "right"], sequence: ["forward", "left", "forward", "right", "forward", "forward"], sceneStart: { x: 170, y: 190 }, targetPoint: { x: 578, y: 140 }, targetName: "la última huella", targetRadius: 28, hint: "Fíjate en la primera curva y prueba qué giro deja a tu personaje mirando hacia el siguiente tramo.", guide: [{ icon: "🐾", title: "Observa las pisadas", text: "No todas las huellas están en línea recta. Localiza las curvas antes de elegir tus bloques." }, { icon: "🧠", title: "Predice el siguiente tramo", text: "Después de un giro, ¿hacia dónde apunta el sendero? Usa esa dirección para decidir el bloque que sigue." }, { icon: "🧪", title: "Revisa el final", text: "Si quedas antes de la última huella, mira el tramo final y decide si falta un avance o un giro." }] },
      { module: 1, kind: "error", name: "El puente travieso", title: "Cruza sin desviarte", objective: "Prueba el programa y descubre por qué el personaje abandona el puente.", target: "Ayúdalo a cruzar sin salirse del tablón.", blocks: ["forward", "right"], sequence: ["forward", "forward", "forward"], initialSequence: ["forward", "right", "forward", "forward"], targetXRatio: 0.82, targetRadiusRatio: 0.02, diagnosticFeedback: "El giro lo desvía del puente. Compara la dirección de ese bloque con la del tablón y vuelve a probar.", hint: "El tablón no cambia de dirección. Revisa qué instrucción sí lo hace.", guide: [{ icon: "🌉", title: "Observa el puente", text: "Sigue con la vista el tablón desde el inicio hasta la otra orilla." }, { icon: "🕵️", title: "Investiga el desvío", text: "Ejecuta el programa y compara el movimiento del personaje con la forma del puente." }, { icon: "🛠️", title: "Prueba una reparación", text: "Cambia solo el bloque que no coincide con el camino y vuelve a ejecutar." }] },
      { module: 1, kind: "creative", name: "El regreso del jaguar", title: "Sigue sus huellas", objective: "Guía al jaguar de vuelta a su guarida siguiendo las curvas del rastro.", target: "Llega a la guarida con movimientos, giros, un retroceso y una pausa.", blocks: ["forward", "backward", "right", "left", "wait"], creative: true, sceneImage: "Recursos/escena-rastro-jaguar.svg", sceneStart: { x: 170, y: 190 }, targetPoint: { x: 468, y: 140 }, targetName: "la guarida", targetRadius: 36, requirements: { minLength: 8, minMoves: 5, turns: 2, required: ["wait"], minCount: { forward: 4, backward: 1 } }, hint: "Una pisada mira en sentido contrario. Piensa dónde retroceder para no perder la dirección de la curva.", guide: [{ icon: "🐆", title: "Busca el rastro", text: "Sigue cómo las huellas suben por la curva y continúan hacia la guarida." }, { icon: "🐾", title: "Planifica sin copiar", text: "Necesitarás cambiar de rumbo y usar Retroceder en algún punto. Decide dónde tendría sentido cada acción." }, { icon: "🧭", title: "Comprueba el destino", text: "Ejecuta y mira si terminas junto a la guarida. Si no, cambia una parte de la ruta y compara." }] },
      { module: 1, kind: "open", name: "El mapa escondido", title: "Encuentra el tesoro", objective: "Explora el mapa y encuentra una ruta que termine junto al cofre.", target: "Llega al tesoro usando una ruta propia.", blocks: ["forward", "backward", "right", "left"], open: true, sceneStart: { x: 170, y: 190 }, targetPoint: { x: 468, y: 140 }, targetName: "el tesoro", targetRadius: 36, requirements: { minLength: 5, minMoves: 3, turns: 2 }, hint: "El sendero tiene dos cambios de dirección. Antes de ejecutar, señala en el mapa dónde harás cada giro.", guide: [{ icon: "🗺️", title: "Lee el mapa", text: "Busca el inicio, las curvas y el cofre antes de elegir los bloques." }, { icon: "🧭", title: "Dibuja la ruta con acciones", text: "Cada tramo recto necesita movimiento y cada curva cambia el rumbo. Puedes resolverlo de más de una manera." }, { icon: "🏆", title: "Comprueba el destino", text: "Si no llegas al cofre, compara tu ruta con el sendero y cambia solo una parte." }] },
      { module: 2, kind: "guided", name: "El canto del quetzal", title: "Escucha y regresa", objective: "Acércate al quetzal, escucha su canto y encuentra el camino de vuelta.", target: "Acompaña el canto y vuelve al punto de partida.", blocks: ["forward", "wait", "backward"], sequence: ["forward", "wait", "backward"], sceneImage: "Recursos/escena-quetzal.svg", hint: "¿Qué bloque puede representar escuchar sin moverse? ¿Y cuál te permite volver por el mismo tramo?", guide: [{ icon: "🦜", title: "Encuentra al quetzal", text: "El pájaro está posado en el árbol, al final del sendero." }, { icon: "⏱️", title: "Decide cuándo escuchar", text: "Piensa qué debe hacer el personaje para oír el canto sin alejarse del árbol." }, { icon: "🎬", title: "Comprueba el regreso", text: "Cuando termine la pausa, fíjate si tu último movimiento lo acerca al inicio." }] },
      { module: 2, kind: "comprehension", name: "La receta del pozol", title: "Entrega el pozol", objective: "Lleva el pozol a la mesa, avisa que llegaste y espera a que lo reciban.", target: "Programa tres acciones en este orden: avanza hasta la mesa, di que entregaste el pozol y espera un momento.", blocks: ["forward", "say", "wait"], sequence: ["forward", "say", "wait"], sceneImage: "Recursos/escena-pozol.svg", hint: "Usa Avanzar para acercarte a la mesa, Decir para anunciar la entrega y Esperar para dar tiempo a que la reciban.", guide: [{ icon: "🥣", title: "Mira la escena", text: "Tu personaje debe llevar el pozol hasta la mesa." }, { icon: "💬", title: "Anuncia la entrega", text: "Después de avanzar, usa Decir para avisar que llegaste." }, { icon: "⏱️", title: "Espera a que lo reciban", text: "Termina con Esperar. El orden de las acciones es Avanzar, Decir y Esperar." }] },
      { module: 2, kind: "error", name: "La alarma dormilona", title: "Despierta el programa", objective: "La pausa quedó antes del recorrido y la alarma suena demasiado pronto. Reordena los bloques para colocarla entre dos avances.", target: "Haz que el personaje avance, espere y avance otra vez.", blocks: ["forward", "wait"], sequence: ["forward", "wait", "forward"], initialSequence: ["wait", "forward", "forward"], sceneImage: "Recursos/escena-alarma.svg", diagnosticFeedback: "La pausa aparece antes de que el personaje avance. Coloca Esperar después del primer Avanzar y antes del segundo.", hint: "La pausa debe quedar entre los dos bloques Avanzar.", guide: [{ icon: "⏰", title: "Observa el orden", text: "El programa hace la pausa antes de que el personaje comience a avanzar." }, { icon: "🔧", title: "Mueve la pausa", text: "Coloca Esperar después del primer Avanzar y antes del segundo." }, { icon: "🌟", title: "Comprueba el ritmo", text: "Ejecuta y confirma que el personaje avance, haga una pausa y continúe." }] },
      { module: 2, kind: "creative", name: "Baile de la marimba", title: "Crea una coreografía", objective: "Inventa una coreografía que acompañe el ritmo de la marimba.", target: "Combina movimiento, cambios de dirección y una pausa con intención.", blocks: ["forward", "right", "left", "wait"], creative: true, sceneImage: "Recursos/escena-marimba.svg", requirements: { minLength: 5, required: ["forward", "wait"], minMoves: 2, turns: 2 }, hint: "Prueba la pausa en lugares distintos y observa cómo cambia el ritmo del baile.", guide: [{ icon: "🎶", title: "Escucha el ritmo", text: "La marimba está lista. Imagina cuándo el personaje debería moverse y cuándo quedarse quieto." }, { icon: "💃", title: "Prueba una figura", text: "Combina giros de maneras distintas. No hay un único orden correcto." }, { icon: "🎉", title: "Mira tu coreografía", text: "Observa si los movimientos y la pausa parecen acompañar la música." }] },
      { module: 2, kind: "open", name: "La gran expedición", title: "Rescata la estrella", objective: "Sigue el sendero y encuentra una forma de llegar hasta la estrella.", target: "Llega a la estrella con una ruta que incluya movimientos, giros y una pausa.", blocks: ["forward", "backward", "right", "left", "wait"], open: true, sceneImage: "Recursos/escena-expedicion-estrella.svg", sceneStart: { x: 100, y: 190 }, targetPoint: { x: 508, y: 140 }, targetName: "la estrella", targetRadius: 36, requirements: { minLength: 7, minMoves: 4, turns: 2, required: ["wait"] }, hint: "Mira cada curva del sendero antes de programar. ¿Qué tramo conviene recorrer hacia delante y dónde necesitas girar?", guide: [{ icon: "⭐", title: "Localiza la estrella", text: "Sigue el sendero con la vista hasta su destino." }, { icon: "🧠", title: "Planea tu estrategia", text: "Puedes elegir el orden de tus movimientos y giros. Asegúrate de incluir una pausa." }, { icon: "🚀", title: "Prueba y ajusta", text: "Si no alcanzas la estrella, identifica el tramo donde tu recorrido se separó del sendero." }] }
    ];
    function sceneImageForMission(item) {
      if (item.sceneImage) return item.sceneImage;
      const text = [item.name, item.title, item.objective, item.target].join(" ").toLocaleLowerCase("es");
      if (/\b(mapa|tesoro)\b/.test(text)) return "Recursos/escena-mapa-tesoro.svg";
      if (/\b(puente|r[ií]o|cruce)\b/.test(text)) return "Recursos/escena-rio-puente.svg";
      if (/\bflor(?:es)?\b|\bjard[ií]n(?:es)?\b|\bceiba\b/.test(text)) return "Recursos/escena-flor.svg";
      if (/\bhuellas?\b|\brastros?\b|\bsenderos?\b|\bcaminos?\b|\brutas?\b|\blaberintos?\b/.test(text)) return "Recursos/escena-huellas.svg";
      return "Recursos/escena-selva.svg";
    }
    const moduleInfo = {
      1: { name: "Fundamentos del movimiento", level: "Introductorio", focus: "Instrucciones, orden y movimiento", welcome: "Conocerás los bloques básicos, aprenderás a ordenar instrucciones y descubrirás cómo cada acción cambia el movimiento de Robotcito." },
      2: { name: "Secuencias y control del tiempo", level: "Básico", focus: "Secuencias, pausas y ritmo", welcome: "Aprenderás a combinar varios pasos, corregir el orden de una secuencia y usar pausas para crear recorridos con ritmo." },
      3: { name: "Patrones y repeticiones", level: "Básico", focus: "Repetir acciones y reconocer patrones", icon: "🔁", welcome: "Descubrirás cuándo una acción o una pequeña secuencia se repite. Usa el bloque Repetir, agrega acciones dentro de él y elige cuántas veces debe ejecutarse." },
      4: { name: "Dibujar con código", level: "Básico", focus: "Trazos, giros y figuras", icon: "🎨", welcome: "Tu personaje puede dibujar mientras se mueve. Prueba Avanzar y pintar, cambia de dirección y usa los bloques para dibujar un corazón o una estrella." },
      5: { name: "Historias y mensajes", level: "Intermedio", focus: "Diálogos, pausas y escenas", icon: "💬", welcome: "Crea una escena combinando movimientos, pausas y mensajes. El bloque Decir muestra el texto que escribas mientras se ejecuta tu programa." },
      6: { name: "Detectives de errores", level: "Intermedio", focus: "Probar, observar y corregir", icon: "🕵️", welcome: "Equivocarse es parte de programar. Ejecuta un programa con una falla, observa qué pasó y agrega, quita o reordena bloques para repararlo." },
      7: { name: "Rutas y decisiones", level: "Intermedio", focus: "Planear y comparar caminos", icon: "🧭", welcome: "Compararás distintas rutas y elegirás una estrategia para cada reto. En estas misiones las decisiones son tuyas: el laboratorio todavía no tiene bloques Si/Entonces." },
      8: { name: "Proyecto final: una aventura propia", level: "Proyecto", focus: "Planear, crear, probar y compartir", icon: "🏆", welcome: "Llegó el momento de crear algo tuyo. Combina movimientos, repeticiones, dibujos y mensajes; después prueba tu programa, corrígelo y cuéntanos qué hace." }
    };
    function addCourseMission(module, kind, name, title, objective, target, blocks, hint) {
      const extraArguments = Array.prototype.slice.call(arguments, 8);
      const details = Array.isArray(extraArguments[extraArguments.length - 1]) ? {} : extraArguments.pop() || {};
      const guide = extraArguments.map(function (step) {
        return { icon: step[0], title: step[1], text: step[2] };
      });
      const item = Object.assign({
        module: module,
        kind: kind,
        name: name,
        title: title,
        objective: objective,
        target: target,
        blocks: blocks,
        hint: hint,
        guide: guide
      }, details || {});
      missions.push(item);
    }

    addCourseMission(3, "guided", "La vuelta de Robotcito", "Repite el recorrido", "Usa Repetir para avanzar dos veces sin añadir dos bloques Avanzar separados.", "Repite Avanzar 2 veces.", ["loop", "forward"], "Añade Repetir al programa; quedará seleccionado. Después toca Avanzar para colocarlo dentro.", ["🔁", "Encuentra lo que se repite", "El personaje necesita avanzar varias veces por el mismo sendero."], ["🧩", "Arma el bloque", "Añade Repetir y toca Avanzar para agregarlo dentro. La cantidad empieza en 2."], ["▶️", "Mira el patrón", "Ejecuta y observa cómo una sola instrucción dentro del bloque ocurre más de una vez."], { sequence: ["forward", "forward"], requirements: { hasLoop: true } });
    addCourseMission(3, "comprehension", "El paso de la marimba", "Repite el paso", "Sigue el ritmo de la marimba repitiendo dos veces el paso Avanzar. En este patrón no hace falta girar.", "Coloca Avanzar dentro de Repetir y programa dos repeticiones.", ["loop", "forward"], "Añade Repetir; quedará seleccionado. Luego agrega Avanzar dentro y deja las repeticiones en 2.", ["🎶", "Escucha el ritmo", "Piensa en un paso sencillo que pueda repetirse al compás de la marimba."], ["📦", "Arma el patrón", "Añade Repetir y después toca Avanzar para colocarlo dentro. No necesitas añadir un giro."], ["🔁", "Repite y observa", "Ejecuta el programa y observa cómo se repite el mismo paso dos veces."], { sequence: ["forward", "forward"], requirements: { hasLoop: true }, sceneImage: "Recursos/escena-marimba.svg" });
    addCourseMission(3, "error", "El eco desordenado", "Repara el paso", "El patrón de la marimba debe alternar un avance y una pausa, pero la pausa quedó primero dentro de Repetir. Reordena los bloques.", "Corrige el patrón para repetir Avanzar y luego Esperar, dos veces.", ["loop", "forward", "wait"], "Compara qué debe ocurrir primero en cada vuelta.", ["🕵️", "Observa el patrón", "La pausa aparece antes del paso y corta el ritmo esperado."], ["↕️", "Reordena el patrón", "Dentro de Repetir, coloca Avanzar antes de Esperar."], ["🧪", "Comprueba el ritmo", "Ejecuta el programa y revisa que cada pausa venga después de un paso."], { sequence: ["forward", "wait", "forward", "wait"], requirements: { hasLoop: true }, initialSequence: [{ type: "loop", repetitions: 2, children: ["wait", "forward"] }], sceneImage: "Recursos/escena-marimba.svg", diagnosticFeedback: "La pausa aparece antes del paso. Dentro de cada repetición, coloca Avanzar primero y Esperar después." });
    addCourseMission(3, "creative", "La danza repetida", "Inventa un patrón", "Crea un patrón de baile con dos movimientos y un giro, y repítelo al menos dos veces.", "Dentro de Repetir, coloca al menos dos movimientos y un giro; repite el patrón dos veces.", ["loop", "forward", "backward", "right", "left"], "Añade Repetir; quedará seleccionado. Después agrega dentro los movimientos y el giro del patrón.", ["🎶", "Imagina el baile", "Un patrón puede ser corto, pero cada vuelta debe tener un propósito."], ["🧩", "Elige tus pasos", "Pon dos movimientos y un giro dentro de Repetir."], ["✨", "Hazlo tuyo", "Repite el patrón al menos dos veces y observa el baile."], { creative: true, requirements: { minLength: 6, minMoves: 4, turns: 2, hasLoop: true }, sceneImage: "Recursos/escena-marimba.svg" });
    addCourseMission(3, "comprehension", "El camino de las huellas", "Repite el tramo final", "Sigue las huellas: avanza hasta cada cambio de rumbo y usa Repetir para dar los dos pasos del tramo recto final.", "Avanza, gira a la izquierda, avanza, gira a la derecha y repite Avanzar dos veces en el tramo final.", ["loop", "forward", "right", "left"], "Las dos últimas huellas están en línea recta. Coloca un Avanzar dentro de Repetir y programa 2 repeticiones; antes, completa los dos giros.", ["🐾", "Lee el sendero", "La ruta cambia de rumbo dos veces y termina con dos huellas en línea recta."], ["🔁", "Repite el tramo", "Usa Avanzar dentro de Repetir para recorrer las dos últimas huellas con el mismo paso."], ["🧭", "Sigue la ruta", "Antes de Repetir, avanza y gira para llegar al tramo final. Después ejecuta y revisa el orden."], { sequence: ["forward", "left", "forward", "right", "forward", "forward"], requirements: { minLength: 6, minMoves: 4, turns: 2, hasLoop: true, loopPattern: { required: ["forward"], minRepetitions: 2 } }, sceneImage: "Recursos/escena-huellas.svg" });

    addCourseMission(4, "guided", "El trazo de tinta", "Dibuja un camino", "Explora cómo tu personaje puede dejar una línea al desplazarse.", "Prueba el bloque que dibuja mientras te mueves.", ["forwardPaint"], "Observa qué cambia en el escenario cuando usas el bloque de dibujo.", ["🖍️", "Mira el lienzo", "El personaje puede dibujar mientras avanza."], ["🎨", "Elige el bloque", "Busca la acción que combina movimiento y dibujo."], ["▶️", "Sigue el trazo", "Ejecuta y observa cómo aparece una línea detrás del personaje."], { sequence: ["forwardPaint"] });
    addCourseMission(4, "comprehension", "La esquina del río", "Dibuja y cambia de rumbo", "Dibuja un camino que acompañe el curso del río y sigue su esquina.", "Cambia de rumbo entre un trazo y otro.", ["forwardPaint", "right"], "El segundo trazo debe seguir otra dirección. ¿Qué bloque cambia la orientación?", ["🌊", "Sigue el río", "El camino tiene una esquina. Piensa cómo representarla con los bloques disponibles."], ["↷", "Ordena las acciones", "Decide qué debe pasar antes y después del cambio de rumbo."], ["🧭", "Observa la esquina", "Fíjate en cómo el giro cambia la dirección del siguiente trazo."], { sequence: ["forwardPaint", "right", "forwardPaint"] });
    addCourseMission(4, "guided", "La estrella dibujada", "Traza una figura", "Usa el bloque Dibujar estrella para crear una figura en el escenario.", "Dibuja una estrella.", ["star"], "El bloque Dibujar estrella traza la figura automáticamente; puedes cambiar su tamaño.", ["⭐", "Elige una forma", "Hay bloques que dibujan figuras completas, además de los trazos que haces al moverte."], ["🧩", "Agrega la estrella", "Selecciona Dibujar estrella y ajusta el tamaño si lo deseas."], ["✨", "Mira cada línea", "Ejecuta y observa cómo se recorre el contorno de la figura."], { sequence: ["star"] });
    addCourseMission(4, "creative", "El jardín dibujado", "Combina trazos y figuras", "Crea un dibujo con al menos dos trazos y una figura.", "Combina el bloque de dibujo con una figura.", ["forwardPaint", "right", "left", "heart", "star"], "No hay un único dibujo correcto. Decide qué figura destacar y cómo conectarla con tus trazos.", ["🌷", "Planea tu dibujo", "Decide qué figura quieres destacar y dónde añadirás los trazos."], ["✏️", "Combina bloques", "Incluye dos acciones que dejen trazo y una figura."], ["🖼️", "Revisa tu creación", "Ejecuta, observa el resultado y cambia el orden si quieres contar otra historia."], { creative: true, requirements: { minLength: 3, hasShape: true, minCount: { forwardPaint: 2 } } });
    addCourseMission(4, "open", "El emblema de la aventura", "Crea un emblema propio", "Diseña una imagen con al menos una figura y dos acciones de dibujo o movimiento.", "Dibuja un emblema usando una figura y varios bloques.", ["forwardPaint", "forward", "backward", "right", "left", "heart", "star"], "Prueba el corazón y la estrella, o deja tus propios trazos con Avanzar y pintar.", ["🛡️", "Piensa en tu emblema", "Elige qué figura representará tu aventura."], ["🎨", "Construye la imagen", "Incluye un corazón o una estrella y agrega al menos dos acciones más."], ["🌟", "Ajusta los detalles", "Cambia el tamaño, el grosor o la ruta hasta que te guste."], { open: true, requirements: { minLength: 3, hasShape: true, minMoves: 2 } });

    addCourseMission(5, "guided", "El saludo del quetzal", "Escribe un diálogo", "Crea un saludo para el quetzal y haz que el personaje continúe su recorrido después.", "Haz que el mensaje aparezca antes de continuar.", ["say", "wait", "forward"], "Puedes editar el texto del bloque Decir. Piensa qué necesita ocurrir antes de que el personaje siga.", ["💬", "Un personaje puede hablar", "El bloque Decir muestra un mensaje en el escenario."], ["⌨️", "Escribe el saludo", "Agrega un mensaje breve y decide cuánto tiempo debería permanecer visible."], ["🎬", "Mira la escena", "Al pulsar Ejecutar, observa el saludo y el movimiento que viene después."], { sequence: ["say", "wait", "forward"], requirements: { required: ["say", "wait"] }, sceneImage: "Recursos/escena-quetzal.svg" });
    addCourseMission(5, "comprehension", "La receta narrada", "Entrega y cuenta", "Lleva el pozol hasta la mesa, anuncia la entrega y espera a que lo reciban.", "Coloca tres bloques en este orden: Avanzar, Decir y Esperar.", ["forward", "say", "wait"], "Cada bloque tiene una tarea: llegar a la mesa, anunciar la entrega y dar tiempo para recibirla.", ["🥣", "¿Qué ocurre primero?", "Primero el personaje lleva el pozol hasta la mesa."], ["💬", "Anuncia la entrega", "Después de avanzar, usa Decir para contar que llegó."], ["⏱️", "Termina con una pausa", "Agrega Esperar al final. El orden completo es Avanzar, Decir y Esperar."], { sequence: ["forward", "say", "wait"], enforceSequence: true, requirements: { required: ["say", "wait"] }, sceneImage: "Recursos/escena-pozol.svg" });
    addCourseMission(5, "error", "El mensaje adelantado", "Repara la escena", "Corrige el programa para que el personaje llegue antes de decir su mensaje.", "Reordena la escena para que el mensaje aparezca en el momento adecuado.", ["forward", "say", "wait"], "Compara la posición del mensaje con lo que el personaje debe hacer antes de hablar.", ["🕵️", "Detecta qué no encaja", "La escena anuncia algo antes de que ocurra la acción principal."], ["↕️", "Cambia el orden", "Piensa qué necesita ocurrir antes de que el personaje hable."], ["▶️", "Comprueba el diálogo", "Ejecuta para confirmar que el mensaje aparece en el momento correcto."], { sequence: ["forward", "wait", "say"], requirements: { required: ["say", "wait"] }, initialSequence: ["say", "forward", "wait"], diagnosticFeedback: "El personaje habla antes de completar la acción. Revisa el orden del mensaje y la pausa." });
    addCourseMission(5, "creative", "La marimba cuenta", "Crea una escena con ritmo", "Crea una escena con al menos un mensaje, una pausa y dos movimientos.", "Combina Decir, Esperar y movimiento para contar una escena.", ["say", "wait", "forward", "backward", "right", "left"], "Cambia el mensaje y decide cuándo debe aparecer la pausa.", ["🎼", "Imagina la escena", "Un mensaje puede ser una invitación, una sorpresa o parte de un baile."], ["💬", "Escribe y organiza", "Incluye un mensaje, una pausa y al menos dos movimientos."], ["🎭", "Dale ritmo", "Prueba la secuencia y ajusta el momento del diálogo."], { creative: true, requirements: { minLength: 4, minMoves: 2, required: ["say", "wait"] }, sceneImage: "Recursos/escena-marimba.svg" });
    addCourseMission(5, "open", "Una historia en la selva", "Crea un cuento programado", "Programa una historia breve con dos mensajes, una pausa y varios movimientos.", "Cuenta una historia usando mensajes y acciones.", ["say", "wait", "forward", "backward", "right", "left"], "Escribe tus propios mensajes y úsalos para separar el inicio, el problema o el final.", ["📚", "Elige qué contar", "Tu historia puede ser una visita, una búsqueda o una celebración."], ["🧩", "Programa las escenas", "Incluye dos bloques Decir, una pausa y al menos dos movimientos."], ["🎤", "Preséntala", "Ejecuta el programa y lee la historia que aparece en el escenario."], { open: true, requirements: { minLength: 5, minMoves: 2, required: ["say", "wait"], minCount: { say: 2 } } });

    addCourseMission(6, "error", "El cruce confuso", "Llega a la bandera azul", "El programa de ejemplo gira antes de cruzar. Reordena los bloques para que Robotcito avance hasta la bandera azul.", "Reordena el programa y llega a la bandera azul al final del puente.", ["forward", "right"], "El puente lleva en línea recta hasta la bandera azul. El giro sobra.", ["🏁", "Identifica el destino", "La bandera azul está al otro lado del puente, al final del camino recto."], ["🧭", "Corrige el orden", "Quita el giro que desvía al personaje y deja tres bloques Avanzar."], ["✅", "Comprueba la llegada", "La misión solo se completa cuando el personaje alcanza la bandera azul."], { sequence: ["forward", "forward", "forward"], enforceSequence: true, initialSequence: ["forward", "right", "forward", "forward"], sceneImage: "Recursos/escena-bifurcacion.svg", sceneStart: { x: 104, y: 210 }, targetPoint: { x: 562, y: 190 }, targetXRatio: 0.7025, targetRadius: 28, targetRadiusRatio: 0.012, targetName: "la bandera azul", diagnosticFeedback: "El personaje todavía no llegó a la bandera azul. Reordena los bloques y ejecuta otra vez." });
    addCourseMission(6, "error", "La ruta hacia la bandera roja", "Corrige el desvío", "El personaje empieza en el tramo superior del camino, mirando hacia la derecha. Reordena el programa para que gire hacia la bandera roja y siga el sendero.", "Gira a la izquierda 21 grados y avanza dos veces para llegar a la bandera roja.", ["forward", "left"], "El personaje ya está junto a la bifurcación superior. El camino hacia la bandera roja sube suavemente.", ["🔴", "Busca la otra meta", "La bandera roja está al final del camino que sube."], ["↶", "Repara el recorrido", "Primero gira a la izquierda 21 grados y luego avanza dos veces."], ["🏁", "Llega a la bandera", "Comprueba que el personaje siga el sendero y termine junto a la bandera roja."], { sequence: ["left", "forward", "forward"], enforceSequence: true, initialSequence: ["forward", "left", "forward"], sceneImage: "Recursos/escena-bifurcacion.svg", sceneStart: { x: 350, y: 132 }, targetPoint: { x: 556, y: 82 }, targetRadius: 28, targetName: "la bandera roja", diagnosticFeedback: "El personaje no llegó a la bandera roja. Gira primero a la izquierda y usa el ángulo indicado antes de avanzar." });
    addCourseMission(6, "error", "El dibujo interrumpido", "Reconstruye el mapa", "Reordena las acciones para dibujar tres tramos: avanza pintando, gira a la izquierda, pinta otro tramo, gira a la derecha y termina con un tercer trazo y una pausa.", "Completa el patrón Avanzar y pintar, Girar izquierda, Avanzar y pintar, Girar derecha, Avanzar y pintar, Esperar.", ["forwardPaint", "right", "left", "wait"], "Hay más de una línea y dos cambios de rumbo. Sigue el patrón completo, no solo el primer giro.", ["🖍️", "Observa el dibujo", "El ejemplo pinta los tres tramos seguidos y deja los giros para el final."], ["🧩", "Ordena seis acciones", "Alterna cada trazo con el giro que le corresponde y conserva Esperar al final."], ["🧪", "Revisa todo el patrón", "Comprueba que haya tres trazos, un giro a cada lado y una pausa al terminar."], { sequence: ["forwardPaint", "left", "forwardPaint", "right", "forwardPaint", "wait"], initialSequence: ["forwardPaint", "forwardPaint", "left", "wait", "right", "forwardPaint"], sceneImage: "Recursos/escena-rio-puente.svg", diagnosticFeedback: "El orden actual dibuja tramos antes de girar. Sigue la secuencia completa de trazos y giros." });
    addCourseMission(6, "error", "La alarma fuera de tiempo", "Ordena la señal", "La señal debe sonar después de que Robotcito avance y espere. Reordena el ejemplo para que la escena tenga sentido.", "Haz que el personaje avance, espere y diga el aviso, en ese orden.", ["forward", "wait", "say"], "Primero ocurre el movimiento, luego la pausa y al final el mensaje.", ["⏰", "Mira la alarma", "La escena necesita un aviso en el momento correcto."], ["↕️", "Reordena las acciones", "Decir debe ir después de Avanzar y Esperar."], ["📣", "Comprueba el aviso", "Ejecuta y confirma que el personaje diga el mensaje al final."], { sequence: ["forward", "wait", "say"], initialSequence: ["say", "forward", "wait"], sceneImage: "Recursos/escena-alarma.svg", diagnosticFeedback: "El aviso aparece antes de la acción. Mueve Decir al final, después de Avanzar y Esperar." });
    addCourseMission(6, "error", "El eco desordenado", "Repara el patrón del tambor", "Cada repetición debe avanzar y después hacer una pausa. El bloque Esperar quedó antes de Avanzar dentro de Repetir.", "Dentro de Repetir, coloca Avanzar antes de Esperar y deja dos repeticiones.", ["loop", "forward", "wait"], "Abre el bloque Repetir y cambia el orden de las dos acciones que contiene.", ["🥁", "Escucha el patrón", "La pausa aparece antes del golpe y rompe el ritmo."], ["🔁", "Corrige cada vuelta", "Mueve Avanzar antes de Esperar dentro del bloque Repetir."], ["🎶", "Comprueba el ritmo", "Ejecuta dos vueltas y revisa que cada avance vaya seguido de una pausa."], { sequence: ["forward", "wait", "forward", "wait"], initialSequence: [{ type: "loop", repetitions: 2, children: ["wait", "forward"] }], requirements: { hasLoop: true, loopPattern: { required: ["forward", "wait"], minRepetitions: 2 } }, sceneImage: "Recursos/escena-marimba.svg", diagnosticFeedback: "En cada vuelta, Avanzar debe ir antes de Esperar." });

    addCourseMission(7, "open", "Dos caminos", "Elige uno de los caminos", "La bifurcación ofrece dos rutas. Escoge una y prográmala con movimientos y al menos un giro.", "Elige un camino y crea una ruta con al menos 3 acciones, 2 movimientos y 1 giro. Luego puedes probar el otro ramal.", ["forward", "backward", "right", "left"], "No hay una única secuencia: escoge un ramal y usa los bloques para representar el recorrido.", ["🧭", "Observa la bifurcación", "Identifica los dos caminos antes de elegir."], ["🗺️", "Elige un ramal", "Programa al menos dos movimientos y un giro para recorrerlo."], ["🔍", "Explora otra opción", "Cuando completes el reto, puedes cambiar el giro y comparar el otro camino."], { open: true, requirements: { minLength: 3, minMoves: 2, turns: 1 }, sceneImage: "Recursos/escena-bifurcacion.svg" });
    addCourseMission(7, "open", "La señal del reloj", "Planea una rutina", "La escena muestra un reloj de alarma. Crea una rutina breve para acercarte, hacer una pausa al escuchar la señal y cambiar de rumbo.", "Programa al menos 5 acciones, con 3 movimientos, 2 giros y una pausa.", ["forward", "backward", "right", "left", "wait"], "Elige cuándo acercarte al reloj, cuándo esperar la señal y cómo continuar después.", ["⏰", "Mira la escena", "El reloj marca el momento de hacer una pausa."], ["🧭", "Planifica tu rutina", "Incluye movimientos y dos cambios de rumbo alrededor de la pausa."], ["▶️", "Prueba tu idea", "Ejecuta el programa y observa cómo cambia el recorrido cuando esperas."], { open: true, requirements: { minLength: 5, minMoves: 3, turns: 2, required: ["wait"] }, sceneImage: "Recursos/escena-alarma.svg" });
    addCourseMission(7, "error", "La ruta que vuelve", "Corrige el rumbo", "Repara el orden de los giros para que la ruta cambie de dirección en los lugares correctos.", "Encuentra el orden que mantiene el recorrido en el sendero.", ["forward", "right", "left"], "Sigue el recorrido instrucción por instrucción y localiza cuándo se separa del sendero.", ["🧩", "Sigue la ruta", "Cada giro cambia hacia dónde se moverá el siguiente avance."], ["↕️", "Reordena y predice", "¿Qué debería ocurrir antes de llegar a cada esquina?"], ["🧪", "Verifica el camino", "Prueba el programa y observa cómo cambia el rumbo."], { sequence: ["forward", "right", "forward", "left"], initialSequence: ["right", "forward", "left", "forward"], sceneImage: "Recursos/escena-bifurcacion.svg", diagnosticFeedback: "La ruta cambia de dirección demasiado pronto. Revisa qué debe ocurrir antes de cada giro." });
    addCourseMission(7, "creative", "El mensaje para el quetzal", "Lleva un mensaje al quetzal", "Acércate al árbol del quetzal, espera para escucharlo y después deja un mensaje.", "Avanza hasta la base del árbol, espera y usa Decir para completar la visita.", ["forward", "wait", "say"], "El personaje empieza junto al sendero; ajusta los segundos de Avanzar para llegar al árbol.", ["🦜", "Encuentra al quetzal", "El quetzal está posado en el árbol al final del sendero."], ["💬", "Planea la visita", "Primero acércate, después espera para escuchar y al final deja tu mensaje."], ["✅", "Comprueba la llegada", "La misión se completa solo si llegas a la base del árbol antes de hablar."], { sequence: ["forward", "wait", "say"], enforceSequence: true, sceneImage: "Recursos/escena-quetzal.svg", sceneStart: { x: 310, y: 175 }, targetPoint: { x: 506, y: 150 }, targetXRatio: 0.6325, targetRadius: 32, targetRadiusRatio: 0.01, targetName: "la base del árbol del quetzal" });
    addCourseMission(7, "open", "El laberinto abierto", "Llega a la estrella del laberinto", "Empieza en la entrada inferior izquierda, sigue los pasillos y termina junto a la estrella amarilla.", "Llega a la estrella al final del laberinto con al menos 6 acciones, 4 movimientos y 2 giros.", ["forward", "backward", "right", "left", "wait"], "El personaje empieza en la entrada inferior izquierda. Planea cada giro antes de avanzar; la estrella está al final del pasillo.", ["⭐", "Localiza la meta", "La estrella amarilla está al final del laberinto, a la derecha."], ["🧩", "Planea por pasillos", "Ajusta los grados de los giros y los segundos de movimiento para seguir las esquinas."], ["🏁", "Comprueba el destino", "No basta con usar los bloques: el personaje debe llegar junto a la estrella."], { open: true, requirements: { minLength: 6, minMoves: 4, turns: 2 }, sceneImage: "Recursos/escena-laberinto.svg", sceneStart: { x: 118, y: 201 }, targetPoint: { x: 581, y: 201 }, targetRadius: 45, targetName: "la estrella del laberinto" });

    addCourseMission(8, "creative", "Mi primera expedición", "Planea tu aventura", "Diseña una ruta con movimientos, una repetición y una pausa.", "Combina movimiento, Repetir y Esperar.", ["loop", "forward", "backward", "right", "left", "wait"], "Primero define el inicio y la meta. Luego elige qué tramo vale la pena repetir.", ["🗺️", "Imagina el destino", "Tu proyecto empieza con una idea sencilla que puedas contar."], ["🔁", "Planifica el patrón", "Usa un bloque Repetir con acciones dentro y agrega una pausa."], ["🧪", "Haz un primer ensayo", "Ejecuta una versión corta antes de agregar más detalles."], { creative: true, requirements: { minLength: 5, minMoves: 3, hasLoop: true, required: ["wait"] }, sceneImage: "Recursos/escena-selva.svg" });
    addCourseMission(8, "creative", "El sello del explorador", "Agrega un dibujo", "Incluye un corazón o una estrella y al menos dos movimientos o trazos.", "Dibuja una figura y acompáñala con movimiento.", ["forwardPaint", "forward", "backward", "right", "left", "heart", "star"], "Puedes cambiar el tamaño de la figura y el grosor del trazo.", ["🎨", "Elige un símbolo", "Una figura puede ser el sello de tu aventura."], ["🖍️", "Dale contexto", "Combina tu figura con movimientos o trazos."], ["🌟", "Ajusta el diseño", "Ejecuta y modifica los bloques para acercarte a tu idea."], { creative: true, requirements: { minLength: 3, hasShape: true, minMoves: 2 } });
    addCourseMission(8, "creative", "Voces de la aventura", "Escribe los diálogos", "Agrega al menos dos mensajes, una pausa y dos movimientos para acompañar la historia.", "Cuenta dos momentos de tu historia con dos bloques Decir, una pausa y al menos dos movimientos.", ["say", "wait", "forward", "backward", "right", "left"], "Edita el texto de cada bloque Decir para que la historia sea tuya.", ["💬", "Divide la historia", "Piensa en un inicio y un segundo momento."], ["⌨️", "Escribe y organiza", "Agrega dos bloques Decir, una pausa y dos movimientos."], ["🎭", "Ensaya la escena", "Ejecuta y revisa si los mensajes aparecen en el momento adecuado."], { creative: true, requirements: { minLength: 5, minMoves: 2, required: ["say", "wait"], minCount: { say: 2 } } });
    addCourseMission(8, "error", "La prueba final", "Llega antes de que suene la alarma", "Reordena seis acciones para que el personaje llegue al reloj, espere el momento indicado y diga el aviso.", "Ordena: Avanzar, Girar izquierda, Avanzar, Esperar, Avanzar y Decir. Debes incluir tres movimientos y un giro.", ["forward", "backward", "right", "left", "wait", "say"], "El ejemplo comienza con el mensaje antes de que el personaje llegue al reloj. Reordena todas las acciones, no solo el bloque Decir.", ["⏰", "Lee la escena", "El personaje debe llegar al reloj antes de dar el aviso."], ["↕️", "Ordena el recorrido", "Incluye tres avances y un giro antes de la pausa."], ["📣", "Revisa el final", "Después de llegar y esperar, coloca Decir al final."], { sequence: ["forward", "left", "forward", "wait", "forward", "say"], requirements: { minLength: 6, minMoves: 3, turns: 1, required: ["say", "wait"] }, initialSequence: ["say", "forward", "wait", "forward", "left", "forward"], sceneImage: "Recursos/escena-alarma.svg", diagnosticFeedback: "El aviso aparece antes de completar el recorrido. Reordena los seis bloques para avanzar, girar, avanzar, esperar, avanzar y decir." });
    addCourseMission(8, "open", "Presenta tu aventura", "Crea y comparte tu proyecto", "Crea un programa propio con repetición, dibujo, mensaje y al menos tres movimientos.", "Combina los bloques del curso en una aventura propia.", ["loop", "forwardPaint", "say", "wait", "forward", "backward", "right", "left", "heart", "star", "stop"], "No hay una secuencia única. Usa los requisitos como guía, prueba, corrige y cuéntale a alguien qué hace tu programa.", ["🏆", "Elige qué vas a crear", "Puede ser un recorrido, una historia o un dibujo con movimiento."], ["🧩", "Combina tus herramientas", "Incluye una repetición, un dibujo, un mensaje y al menos tres movimientos."], ["🎉", "Preséntalo", "Ejecuta tu proyecto y explica qué parte te gustaría mejorar después."], { open: true, requirements: { minLength: 8, minMoves: 3, hasLoop: true, hasDrawing: true, required: ["say", "wait"] } });
    const missionEnunciations = {
      "El camino de la flor": "El camino va recto. Agrega tres bloques Avanzar para llegar a la flor; cuenta los pasos y procura completar el reto en el primer intento.",
      "Las huellas misteriosas": "Sigue el rastro con Avanzar, Girar izquierda, Avanzar, Girar derecha y dos bloques Avanzar. Ajusta los segundos de Avanzar para llegar a la última huella con menos intentos y mejorar tu calificación.",
      "El puente travieso": "El tablón va recto: usa tres bloques Avanzar, sin girar, hasta cruzarlo. Ajusta sus segundos para llegar al otro lado en el primer intento y obtener una mejor calificación.",
      "El regreso del jaguar": "Llega a la guarida siguiendo las curvas. Incluye al menos 4 Avanzar, 1 Retroceder, 2 giros y 1 Esperar; ajusta los segundos de movimiento para llegar con menos intentos.",
      "El mapa escondido": "Haz al menos 5 acciones: 3 movimientos y 2 giros. Coloca cada giro donde cambia el camino y termina junto al cofre; ajusta los segundos de movimiento para afinar la llegada.",
      "El canto del quetzal": "Representa el encuentro con Avanzar, una pausa para escuchar y Retroceder por el mismo tramo: coloca esos bloques en ese orden.",
      "La receta del pozol": "Haz tres cosas en orden: Avanzar hasta la mesa, Decir que entregaste el pozol y Esperar mientras lo reciben.",
      "La alarma dormilona": "Reordena los bloques para que el personaje avance, espere y avance otra vez. La pausa debe quedar entre los dos avances.",
      "Baile de la marimba": "Crea una coreografía con al menos 5 acciones: 2 movimientos, 2 giros y 1 Esperar. Elige el orden para que la pausa marque el ritmo.",
      "La gran expedición": "Llega a la estrella con al menos 7 acciones: 4 movimientos, 2 giros y 1 Esperar. Sigue las curvas y ajusta los segundos de movimiento para afinar la llegada.",
      "La vuelta de Robotcito": "Añade Repetir, coloca Avanzar dentro y haz que se repita 2 veces.",
      "El paso de la marimba": "Coloca Avanzar dentro de Repetir y deja dos repeticiones. Sigue el ritmo con el mismo paso; no hace falta girar.",
      "El eco desordenado": "Dentro de Repetir, coloca Avanzar antes de Esperar para que cada vuelta tenga un paso seguido de una pausa.",
      "La danza repetida": "Dentro de Repetir, pon dos movimientos y un giro, y repite el patrón al menos dos veces para crear una coreografía.",
      "El camino de las huellas": "Sigue las huellas con Avanzar, Girar izquierda, Avanzar y Girar derecha. En el tramo recto final, coloca un Avanzar dentro de Repetir y programa 2 repeticiones.",
      "El trazo de tinta": "Elige Avanzar y pintar para que tu personaje se mueva y deje una línea a la vez.",
      "La esquina del río": "Para seguir la esquina, coloca Avanzar y pintar, luego Girar derecha y después Avanzar y pintar otra vez.",
      "La estrella dibujada": "Selecciona Dibujar estrella. Ese bloque traza la figura completa; puedes cambiar su tamaño.",
      "El jardín dibujado": "Incluye 2 Avanzar y pintar y una figura (corazón o estrella). Decide dónde colocar la figura para unir los trazos.",
      "El emblema de la aventura": "Crea un emblema con un corazón o una estrella y al menos 2 movimientos o trazos. Elige el orden para formar tu diseño.",
      "El saludo del quetzal": "Escribe el saludo con Decir, usa Esperar para que se lea y después coloca Avanzar para continuar el recorrido.",
      "La receta narrada": "Agrega Avanzar, Decir y Esperar en ese orden: llega a la mesa, anuncia la entrega y da tiempo para recibirla.",
      "El mensaje adelantado": "El personaje debe avanzar y esperar antes de decir el mensaje. Reordena los bloques para que el diálogo llegue después de la acción.",
      "La marimba cuenta": "Incluye Decir, Esperar y al menos 2 movimientos. Elige el orden para que el mensaje y la pausa acompañen el baile.",
      "Una historia en la selva": "Cuenta dos momentos con 2 bloques Decir, 1 Esperar y al menos 2 movimientos. Ordena las escenas para que la historia se entienda.",
      "El cruce confuso": "La meta es la bandera azul al final del camino recto. Quita el giro que desvía al personaje y deja tres bloques Avanzar; se valida solo si llega a la bandera.",
      "La ruta hacia la bandera roja": "Gira a la izquierda 21 grados y avanza dos veces para llegar a la bandera roja.",
      "El dibujo interrumpido": "Reordena seis acciones para completar tres trazos: Avanzar y pintar, Girar izquierda, Avanzar y pintar, Girar derecha, Avanzar y pintar, Esperar.",
      "La alarma fuera de tiempo": "Reordena las acciones para que el personaje avance, espere y diga el aviso al final.",
      "El eco desordenado": "Dentro de Repetir, coloca Avanzar antes de Esperar y deja dos repeticiones.",
      "Dos caminos": "Elige uno de los ramales y programa al menos 3 acciones, 2 movimientos y 1 giro. Si quieres, cambia el giro para probar el otro camino.",
      "La señal del reloj": "Diseña una rutina alrededor del reloj con al menos 5 acciones, 3 movimientos, 2 giros y una pausa.",
      "La ruta que vuelve": "Reordena los bloques para avanzar, girar a la derecha, avanzar otra vez y girar a la izquierda. Observa cómo cambia el rumbo después de cada paso.",
      "El mensaje para el quetzal": "Llega a la base del árbol, espera para escuchar al quetzal y usa Decir para dejarle un mensaje.",
      "El laberinto abierto": "Empieza en la entrada inferior izquierda y llega junto a la estrella amarilla. Ajusta los grados y segundos para recorrer los pasillos; completar los requisitos no sustituye llegar a la meta.",
      "Mi primera expedición": "Crea una aventura con al menos 5 acciones, 3 movimientos, una pausa y un bloque Repetir. Tú decides qué acciones repetir y en qué orden.",
      "El sello del explorador": "Dibuja un corazón o una estrella y acompáñalo con al menos 2 movimientos o trazos. Elige el orden para crear tu sello.",
      "Voces de la aventura": "Incluye 2 bloques Decir y 1 Esperar, además de movimientos para llegar a 5 acciones. Ordénalas para que la historia se entienda.",
      "La prueba final": "Ordena seis acciones: Avanzar, Girar izquierda, Avanzar, Esperar, Avanzar y Decir. El personaje debe llegar al reloj antes de dar el aviso.",
      "Presenta tu aventura": "Crea un proyecto con al menos 8 acciones, 3 movimientos, Repetir, un dibujo, Decir y Esperar. Elige tu propio orden, pruébalo y cuéntanos qué hace."
    };
    const COURSE_TEST_MODE = true;
    const MISSION_MESSAGES_ENABLED = true;
    if (!picker || !dropZone || !executeButton) return;
    let current = 0, currentModule = 1, actions = [], running = false, canReset = false, hasExecuted = false, frame = null, started = 0, duration = 0, guideIndex = 0, positionX = 0, positionY = 0, rotation = 0, invalidExecutions = 0, successTimer = null, selectedProgramIndex = null, selectedProgramLoop = null, coursePaintLayer = null, courseSpeechBubble = null, stageExecutionPending = false, programSaveError = null;
    const progressStorageKey = "robobloques-course-progress";
    const legacyStorageKey = "robobloques-course-completed";
    const programStoragePrefix = "robobloques-course-program-";
    const svgNamespace = "http://www.w3.org/2000/svg";
    let progress;
    try {
      progress = JSON.parse(localStorage.getItem(progressStorageKey) || "null");
      if (!progress || !Array.isArray(progress.completedMissions)) {
        const legacyCompleted = JSON.parse(localStorage.getItem(legacyStorageKey) || "[]");
        progress = { completedMissions: Array.isArray(legacyCompleted) ? legacyCompleted : [], missionStars: {}, stars: 0, achievements: [], selectedCharacter: null, lastModule: 1 };
        localStorage.setItem(progressStorageKey, JSON.stringify(progress));
      }
    } catch (error) {
      progress = { completedMissions: [], missionStars: {}, stars: 0, achievements: [], selectedCharacter: null, lastModule: 1 };
      localStorage.setItem(progressStorageKey, JSON.stringify(progress));
    }
    if (!progress.missionStars || typeof progress.missionStars !== "object") progress.missionStars = {};
    const completed = progress.completedMissions;
    const characterModal = document.querySelector("#course-character-modal");
    const characterOptions = document.querySelector("#course-character-options");
    const confirmCharacterButton = document.querySelector("#confirm-course-character");
    const changeCharacterButton = document.querySelector("#change-course-character");
    const characterPreview = document.querySelector("#course-character-preview");
    const characterName = document.querySelector("#course-character-name");
    function selectedCourseCharacter() {
      if (progress.selectedCharacter === "chiapaneco") progress.selectedCharacter = "parachico";
      return characterCatalog.find(function (item) { return item.id === progress.selectedCharacter; }) || null;
    }
    function personalizeText(text) {
      return String(text || "").replace(/Robotcito/g, "tu personaje");
    }
    function renderCourseCharacter() {
      const selected = selectedCourseCharacter();
      if (!selected) return;
      character.src = selected.image;
      character.alt = selected.name;
      characterPreview.src = selected.image;
      characterPreview.alt = selected.name;
      characterName.textContent = selected.name;
    }
    function closeCharacterModal() {
      if (!characterModal) return;
      characterModal.classList.remove("is-visible");
      characterModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("course-character-modal-open");
      document.documentElement.classList.remove("course-character-modal-open");
    }
    function openCharacterModal() {
      if (!characterModal || !characterOptions) return;
      characterOptions.innerHTML = "";
      characterCatalog.forEach(function (item) {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "course-character-option" + (item.id === progress.selectedCharacter ? " is-selected" : "");
        option.dataset.characterId = item.id;
        option.innerHTML = "<img src=\"" + item.image + "\" alt=\"\"><strong>" + item.name + "</strong><span>Elegir</span>";
        option.addEventListener("click", function () {
          progress.selectedCharacter = item.id;
          characterOptions.querySelectorAll(".course-character-option").forEach(function (entry) { entry.classList.toggle("is-selected", entry === option); });
          confirmCharacterButton.disabled = false;
        });
        characterOptions.appendChild(option);
      });
      confirmCharacterButton.disabled = !selectedCourseCharacter();
      characterModal.classList.add("is-visible");
      characterModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("course-character-modal-open");
      document.documentElement.classList.add("course-character-modal-open");
    }
    if (confirmCharacterButton) confirmCharacterButton.addEventListener("click", function () {
      if (!selectedCourseCharacter()) return;
      saveProgress();
      renderCourseCharacter();
      closeCharacterModal();
      if (!MISSION_MESSAGES_ENABLED) return;
      let startsCourseWelcome = false;
      try {
        if (localStorage.getItem("robobloques-course-welcome-seen-v1") !== "true") {
          localStorage.setItem("robobloques-course-welcome-seen-v1", "true");
          startsCourseWelcome = true;
          setTimeout(showWelcome, 80);
        }
      } catch (error) {
        startsCourseWelcome = true;
        setTimeout(showWelcome, 80);
      }
      if (!startsCourseWelcome) {
        setTimeout(function () {
          if (moduleMissions(currentModule)[0] === mission()) showModuleWelcome(currentModule);
          else showGuide();
        }, 180);
      }
    });
    if (changeCharacterButton) changeCharacterButton.addEventListener("click", openCharacterModal);
    const labels = {
      forward: ["⬆️", "Avanzar"], backward: ["⬇️", "Retroceder"], right: ["↷", "Girar derecha"], left: ["↶", "Girar izquierda"],
      wait: ["⏱️", "Esperar"], loop: ["🔁", "Repetir"], forwardPaint: ["🖌️", "Avanzar y pintar"],
      say: ["💬", "Decir"], heart: ["❤️", "Dibujar corazón"], star: ["⭐", "Dibujar estrella"], stop: ["⏹️", "Detener"]
    };
    const defaultParameters = { forward: { duration: 2 }, backward: { duration: 2 }, forwardPaint: { duration: 2 }, right: { degrees: 45 }, left: { degrees: 45 }, wait: { duration: 1 } };
    function mission() { return missions[current]; }
    function isLockedMission() { return moduleMissions(mission().module).indexOf(mission()) === 0; }
    function createAction(type) {
      const entry = Object.assign({ type: type }, defaultParameters[type] || {});
      if (type === "loop") { entry.repetitions = 2; entry.children = []; }
      if (type === "forwardPaint") entry.thickness = 4;
      if (type === "say") { entry.message = "¡Hola!"; entry.duration = 2; }
      if (type === "heart" || type === "star") { entry.size = 24; entry.thickness = 4; entry.duration = 3; }
      return entry;
    }
    function escapeAttribute(value) {
      return String(value || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function parameterMarkup(entry) {
      if (entry.type === "say") return "<label>Mensaje <input class=\"course-parameter course-message-parameter\" data-parameter=\"message\" type=\"text\" maxlength=\"120\" value=\"" + escapeAttribute(entry.message) + "\"></label>";
      if (isLockedMission()) {
        if (entry.type === "loop") return "<small class=\"course-locked-value\">· " + entry.repetitions + " veces</small>";
        return entry.duration ? "<small class=\"course-locked-value\">· " + entry.duration + " s</small>" : entry.degrees ? "<small class=\"course-locked-value\">· " + entry.degrees + "°</small>" : "";
      }
      if (entry.type === "forward" || entry.type === "backward" || entry.type === "forwardPaint" || entry.type === "wait") return "<label>Segundos <input class=\"course-parameter\" data-parameter=\"duration\" type=\"number\" min=\"0.1\" max=\"60\" step=\"0.1\" value=\"" + entry.duration + "\"></label>";
      if (entry.type === "right" || entry.type === "left") return "<label>Grados <input class=\"course-parameter\" data-parameter=\"degrees\" type=\"number\" min=\"1\" max=\"360\" step=\"1\" value=\"" + entry.degrees + "\"></label>";
      if (entry.type === "loop") return "<label>Veces <input class=\"course-parameter\" data-parameter=\"repetitions\" type=\"number\" min=\"1\" max=\"10\" step=\"1\" value=\"" + entry.repetitions + "\"></label>";
      if (entry.type === "forwardPaint" || entry.type === "heart" || entry.type === "star") return (entry.type === "forwardPaint" ? "<label>Segundos <input class=\"course-parameter\" data-parameter=\"duration\" type=\"number\" min=\"0.1\" max=\"60\" step=\"0.1\" value=\"" + entry.duration + "\"></label>" : "") + "<label>Grosor <input class=\"course-parameter\" data-parameter=\"thickness\" type=\"number\" min=\"1\" max=\"30\" step=\"1\" value=\"" + entry.thickness + "\"></label>" + (entry.type === "heart" || entry.type === "star" ? "<label>Tamaño <input class=\"course-parameter\" data-parameter=\"size\" type=\"number\" min=\"6\" max=\"35\" step=\"1\" value=\"" + entry.size + "\"></label>" : "");
      return "";
    }
    function ensureCoursePaintLayer() {
      if (coursePaintLayer || !stage) return coursePaintLayer;
      coursePaintLayer = document.createElementNS(svgNamespace, "svg");
      coursePaintLayer.setAttribute("class", "lesson-paint-layer");
      coursePaintLayer.setAttribute("viewBox", "0 0 100 100");
      coursePaintLayer.setAttribute("preserveAspectRatio", "none");
      coursePaintLayer.setAttribute("aria-hidden", "true");
      stage.insertBefore(coursePaintLayer, stage.firstChild);
      return coursePaintLayer;
    }
    function clearCourseEffects() {
      if (coursePaintLayer) coursePaintLayer.innerHTML = "";
      if (courseSpeechBubble) courseSpeechBubble.remove();
      courseSpeechBubble = null;
    }
    function moduleMissions(module) { return missions.filter(function (item) { return item.module === module; }); }
    function actionFromSpec(spec) {
      if (typeof spec === "string") return createAction(spec);
      const entry = createAction(spec.type);
      Object.keys(spec).forEach(function (key) {
        if (key === "children") entry.children = spec.children.map(actionFromSpec);
        else if (key !== "type") entry[key] = spec[key];
      });
      return entry;
    }
    function isValidSavedAction(spec, item) {
      if (typeof spec === "string") return item.blocks.indexOf(spec) >= 0;
      if (!spec || typeof spec !== "object" || Array.isArray(spec) || item.blocks.indexOf(spec.type) < 0) return false;
      return spec.type !== "loop" || (Array.isArray(spec.children) && spec.children.every(function (child) { return isValidSavedAction(child, item); }));
    }
    function loadMissionProgram(index, item) {
      const initialActions = function () { return (item.initialSequence || []).map(actionFromSpec); };
      let serialized;
      try {
        serialized = localStorage.getItem(programStoragePrefix + index);
      } catch (error) {
        console.error("No se pudo leer el programa guardado de la misión.", error);
        return { actions: initialActions(), error: error };
      }
      if (serialized === null) return { actions: initialActions(), error: null };
      try {
        const saved = JSON.parse(serialized);
        if (!Array.isArray(saved) || !saved.every(function (entry) { return isValidSavedAction(entry, item); })) {
          throw new Error("El programa guardado no es válido para esta misión.");
        }
        return { actions: saved.map(actionFromSpec), error: null };
      } catch (error) {
        console.error("No se pudo restaurar el programa guardado de la misión.", error);
        return { actions: initialActions(), error: error };
      }
    }
    function saveMissionProgram() {
      try {
        localStorage.setItem(programStoragePrefix + current, JSON.stringify(actions));
        programSaveError = null;
      } catch (error) {
        programSaveError = error;
        console.error("No se pudo guardar el programa de la misión.", error);
        setChallengeMessage("No se pudo guardar tu programa en este navegador. Revisa el almacenamiento disponible.", "failed");
      }
    }
    function flattenActions(entries, flattened) {
      flattened = flattened || [];
      entries.forEach(function (entry) {
        if (entry.type === "loop") {
          const repetitions = Math.max(1, Math.min(10, Number(entry.repetitions) || 2));
          for (let count = 0; count < repetitions; count += 1) flattenActions(entry.children || [], flattened);
        } else flattened.push(entry);
      });
      return flattened;
    }
    function containsNonemptyLoop(entries) {
      return entries.some(function (entry) {
        return entry.type === "loop" && ((entry.children || []).length > 0 || containsNonemptyLoop(entry.children || []));
      });
    }
    function containsLoopPattern(entries, pattern) {
      return entries.some(function (entry) {
        if (entry.type !== "loop") return false;
        const hasRequiredActions = pattern.required.every(function (type) {
          return (entry.children || []).some(function (child) { return child.type === type; });
        });
        const meetsRepetitions = (Number(entry.repetitions) || 2) >= pattern.minRepetitions;
        return (hasRequiredActions && meetsRepetitions) || containsLoopPattern(entry.children || [], pattern);
      });
    }
    function countActionType(entries, types) {
      return flattenActions(entries).filter(function (entry) { return types.indexOf(entry.type) >= 0; }).length;
    }
    function countProgramBlocks(entries) {
      return entries.reduce(function (total, entry) {
        return total + 1 + (entry.type === "loop" ? countProgramBlocks(entry.children || []) : 0);
      }, 0);
    }
    function renderMissionChecklist(item) {
      const requirements = item.requirements || {};
      const criteria = [];
      if (requirements.minLength) criteria.push("Haz que tu programa realice al menos " + requirements.minLength + " acciones. Cuenta también las repeticiones.");
      if (requirements.minMoves) criteria.push("Incluye al menos " + requirements.minMoves + " movimientos (Avanzar, Retroceder o Avanzar y pintar).");
      if (requirements.turns) criteria.push("Incluye al menos " + requirements.turns + " giros (Girar izquierda o Girar derecha).");
      if (requirements.required) {
        requirements.required.forEach(function (type) {
          if (!requirements.minCount || !requirements.minCount[type]) criteria.push("Usa el bloque " + labels[type][1] + ".");
        });
      }
      if (requirements.hasLoop && !requirements.loopPattern) criteria.push("Usa Repetir y coloca al menos un bloque dentro.");
      if (requirements.loopPattern) {
        const requiredActions = requirements.loopPattern.required.map(function (type) { return labels[type][1]; }).join(", ");
        criteria.push("Dentro de Repetir, incluye " + requiredActions + " y programa al menos " + requirements.loopPattern.minRepetitions + " repeticiones.");
      }
      if (requirements.hasShape) criteria.push("Incluye Dibujar corazón o Dibujar estrella.");
      else if (requirements.hasDrawing) criteria.push("Incluye un bloque para dibujar.");
      Object.keys(requirements.minCount || {}).forEach(function (type) {
        const count = requirements.minCount[type];
        criteria.push(type === "say"
          ? "Escribe al menos " + count + " mensajes con el bloque Decir."
          : "Usa el bloque " + labels[type][1] + " al menos " + count + " " + (count === 1 ? "vez." : "veces."));
      });
      missionChecklistItems.innerHTML = "";
      criteria.forEach(function (criterion) {
        const itemElement = document.createElement("li");
        itemElement.textContent = criterion;
        missionChecklistItems.appendChild(itemElement);
      });
      missionChecklist.hidden = criteria.length === 0;
    }
    function setChallengeMessage(message, status) {
      const failed = status === "failed";
      const succeeded = status === "success";
      const inProgress = status === "running";
      challengeCard.classList.toggle("is-failed", failed);
      challengeCard.classList.toggle("is-success", succeeded);
      challengeCardTitle.textContent = failed ? "Ejecución fallida" : succeeded ? "¡Ejecución correcta!" : inProgress ? "Ejecución en curso" : "Tu reto";
      challengeIcon.textContent = failed ? "⚠️" : succeeded ? "✅" : inProgress ? "▶️" : "🎯";
      lessonChallenge.textContent = message;
    }
    function moduleComplete(module) { return moduleMissions(module).every(function (item) { return completed.indexOf(missions.indexOf(item)) >= 0; }); }
    function saveProgress() { progress.completedMissions = completed; progress.lastModule = currentModule; localStorage.setItem(progressStorageKey, JSON.stringify(progress)); }
    function totalStars() { return Object.keys(progress.missionStars).reduce(function (total, key) { return total + Math.max(0, Math.min(5, Number(progress.missionStars[key]) || 0)); }, 0); }
    function updateProgressDisplay() { const percentage = Math.round(completed.length * 100 / missions.length); document.querySelector("#course-percent").textContent = percentage + "%"; document.querySelector("#course-progress-bar").style.width = percentage + "%"; if (courseStars) courseStars.textContent = "⭐ " + totalStars() + "/" + (missions.length * 5); }
    function setMessage() {}
    function updateMissionMessagesButton() {
      if (!missionMessagesButton) return;
      missionMessagesButton.hidden = !MISSION_MESSAGES_ENABLED;
      const guideVisible = guide.classList.contains("is-visible");
      missionMessagesButton.disabled = running;
      missionMessagesButton.setAttribute("aria-expanded", String(guideVisible));
      missionMessagesButton.setAttribute("aria-label", guideVisible ? "Ocultar mensajes de la misión" : "Mostrar mensajes de la misión");
    }
    new MutationObserver(updateMissionMessagesButton).observe(guide, { attributes: true, attributeFilter: ["class"] });
    function controls() { executeButton.disabled = running; if (stopButton) stopButton.disabled = !running; if (restartButton) restartButton.disabled = running || !canReset; if (clearProgramButton) clearProgramButton.disabled = running || actions.length === 0; updateMissionMessagesButton(); }
    function focusExecutionStage() {
      if (stage && !document.documentElement.classList.contains("lesson-stage-expanded")) stage.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    function setStageExpanded(expanded) {
      if (!stageExpandButton) return;
      document.documentElement.classList.toggle("lesson-stage-expanded", expanded);
      document.body.classList.toggle("lesson-stage-expanded", expanded);
      stageExpandButton.setAttribute("aria-expanded", String(expanded));
      stageExpandButton.setAttribute("aria-label", expanded ? "Cerrar escenario ampliado" : "Ampliar escenario");
      stageExpandButton.querySelector("span").textContent = expanded ? "×" : "⛶";
      window.requestAnimationFrame(function () {
        if (hasExecuted) {
          positionCharacterAtStart(mission());
          clearCourseEffects();
          hasExecuted = false;
          canReset = false;
          controls();
        } else {
          positionCharacterAtStart(mission());
        }
      });
    }
    function positionCharacterAtStart(item) {
      positionX = 0;
      positionY = 0;
      rotation = 0;
      character.style.transform = "translate(0, 0) rotate(0deg)";
      if (!item.sceneStart || !sceneArt) return;
      const sceneBounds = sceneArt.getBoundingClientRect();
      if (!sceneBounds.width || !sceneBounds.height) return;
      const sceneScale = Math.min(sceneBounds.width / 800, sceneBounds.height / 220);
      const sceneLeft = sceneBounds.left + (sceneBounds.width - 800 * sceneScale) / 2;
      const sceneTop = sceneBounds.top + (sceneBounds.height - 220 * sceneScale) / 2;
      const actorBounds = character.getBoundingClientRect();
      positionX = sceneLeft + item.sceneStart.x * sceneScale - (actorBounds.left + actorBounds.width / 2);
      positionY = sceneTop + item.sceneStart.y * sceneScale - actorBounds.bottom;
      character.style.transform = "translate(" + positionX + "px, " + positionY + "px) rotate(0deg)";
    }
    function hideSuccess() {
      if (successTimer !== null) {
        window.clearTimeout(successTimer);
        successTimer = null;
      }
      if (success) { success.classList.remove("is-visible"); success.setAttribute("aria-hidden", "true"); }
      if (successScrim) { successScrim.classList.remove("is-visible"); successScrim.setAttribute("aria-hidden", "true"); }
      document.body.classList.remove("lesson-success-active");
    }
    function dismissSuccess() {
      hideSuccess();
      if (document.documentElement.classList.contains("lesson-stage-expanded")) setStageExpanded(false);
    }
    function showSuccess() { updateSuccessNavigation(); if (successScrim) { successScrim.classList.remove("is-visible"); void successScrim.offsetWidth; successScrim.classList.add("is-visible"); successScrim.setAttribute("aria-hidden", "false"); } if (success) { success.classList.remove("is-visible"); void success.offsetWidth; success.classList.add("is-visible"); success.setAttribute("aria-hidden", "false"); } document.body.classList.add("lesson-success-active"); }
    function updateSuccessNavigation() {
      const items = moduleMissions(currentModule);
      const position = items.indexOf(mission());
      const previous = position > 0;
      const lastMission = position >= 0 && position === items.length - 1;
      const nextModule = lastMission && moduleInfo[currentModule + 1] ? currentModule + 1 : 0;
      const next = nextModule ? moduleMissions(nextModule)[0] : position >= 0 && position < items.length - 1 && isMissionUnlocked(missions.indexOf(items[position + 1]));
      if (successPrevious) successPrevious.hidden = !previous;
      if (successNext) successNext.hidden = !next;
      if (successNext) successNext.textContent = nextModule ? "Pasar al siguiente módulo →" : "Siguiente misión →";
      if (successNext) successNext.dataset.destination = nextModule ? "module" : "mission";
    }
    function calculateStars() { const item = mission(); const blockCount = countProgramBlocks(actions); const idealLength = item.sequence ? item.sequence.length : item.requirements && item.requirements.minLength ? item.requirements.minLength : blockCount; let stars = 5; if (invalidExecutions >= 1) stars--; if (invalidExecutions >= 3) stars--; if (blockCount > idealLength) stars--; if (blockCount > idealLength + 2) stars--; return Math.max(1, stars); }
    function renderScore(stars) {
      const item = mission();
      const blockCount = countProgramBlocks(actions);
      const attempts = invalidExecutions + 1;
      const blocksSaved = item.sequence ? item.sequence.length - blockCount : 0;
      const ending = blocksSaved > 0
        ? "¡Solución ingeniosa! Usaste " + blocksSaved + " bloque" + (blocksSaved === 1 ? "" : "s") + " menos que la ruta de referencia."
        : stars === 5 ? "¡Solución precisa y optimizada!" : "Puedes repetirla para mejorar tu puntuación.";
      if (successScore) successScore.textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
      if (successScoreLabel) successScoreLabel.textContent = "Alcanzaste " + stars + " " + (stars === 1 ? "estrella" : "estrellas");
      if (successScoreDetails) successScoreDetails.textContent = "Usaste " + blockCount + " bloque" + (blockCount === 1 ? "" : "s") + " y realizaste " + attempts + " intento" + (attempts === 1 ? "" : "s") + ". " + ending;
    }
    function completeMission(stars) { if (completed.indexOf(current) < 0) completed.push(current); const previousStars = Number(progress.missionStars[current]) || 0; progress.missionStars[current] = Math.max(previousStars, stars); progress.stars = totalStars(); renderScore(progress.missionStars[current]); saveProgress(); closeGuide(); renderMissionList(); renderModules(); updateMissionNavigation(); updateProgressDisplay(); }
    function isMissionUnlocked(index) { if (COURSE_TEST_MODE) return true; const item = missions[index]; const moduleIndex = moduleMissions(item.module).indexOf(item); return moduleIndex === 0 || completed.indexOf(missions.indexOf(moduleMissions(item.module)[moduleIndex - 1])) >= 0; }
    function updateMissionNavigation() { if (!previousMissionButton || !nextMissionButton || !missionNavigationStatus) return; const moduleItems = moduleMissions(currentModule); const modulePosition = moduleItems.indexOf(mission()); const previous = modulePosition > 0 ? missions.indexOf(moduleItems[modulePosition - 1]) : -1; const next = modulePosition < moduleItems.length - 1 ? missions.indexOf(moduleItems[modulePosition + 1]) : -1; previousMissionButton.disabled = previous < 0; nextMissionButton.disabled = next < 0 || !isMissionUnlocked(next); missionNavigationStatus.textContent = "Misión " + (modulePosition + 1) + " de " + moduleItems.length; previousMissionButton.setAttribute("aria-label", previous >= 0 ? "Ir a " + moduleItems[modulePosition - 1].name : "No hay misión anterior"); nextMissionButton.setAttribute("aria-label", next >= 0 ? "Ir a " + moduleItems[modulePosition + 1].name : "No hay misión siguiente"); }
    function renderModules() {
      const list = document.querySelector("#module-list");
      if (!list) return;
      list.innerHTML = "";
      Object.keys(moduleInfo).map(Number).forEach(function (module) {
        const info = moduleInfo[module];
        const unlocked = COURSE_TEST_MODE || module === 1 || moduleComplete(module - 1);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "module-item " + (module === currentModule ? "is-current " : "") + (!unlocked ? "is-locked" : "");
        button.disabled = !unlocked;
        button.innerHTML = "<span>" + module + "</span><div><strong>" + info.name + "</strong><small class=\"module-level\">" + info.level + "</small><small>" + info.focus + "</small><small>" + (moduleComplete(module) ? "Completado" : unlocked ? "Disponible" : "Bloqueado") + "</small></div><b>" + (unlocked ? "›" : "🔒") + "</b>";
        button.addEventListener("click", function () { if (unlocked) loadModule(module); });
        list.appendChild(button);
      });
    }
    function renderMissionList() { const list = document.querySelector("#mission-list"); list.innerHTML = ""; missions.forEach(function (item, index) { if (item.module !== currentModule) return; const moduleIndex = moduleMissions(currentModule).indexOf(item); const unlocked = COURSE_TEST_MODE || moduleIndex === 0 || completed.indexOf(missions.indexOf(moduleMissions(currentModule)[moduleIndex - 1])) >= 0; const earnedStars = Number(progress.missionStars[index]) || 0; const status = completed.indexOf(index) >= 0 ? "Completada · " + "★".repeat(earnedStars) + "☆".repeat(5 - earnedStars) : unlocked ? "Disponible · hasta 5 estrellas" : "Bloqueada"; const el = document.createElement("button"); el.type = "button"; el.className = "lesson-item " + (index === current ? "is-current " : "") + (!unlocked ? "is-locked" : ""); el.disabled = !unlocked; el.innerHTML = "<span>" + (moduleIndex + 1) + "</span><div><strong>" + item.name + "</strong><small>" + status + "</small></div><b>" + (unlocked ? "›" : "🔒") + "</b>"; el.addEventListener("click", function () { if (unlocked) loadMission(index); }); list.appendChild(el); }); }
    function loadModule(module) {
      currentModule = module;
      progress.lastModule = module;
      saveProgress();
      const first = moduleMissions(module).find(function (item) { return completed.indexOf(missions.indexOf(item)) < 0; }) || moduleMissions(module)[0];
      const firstIndex = missions.indexOf(first);
      loadMission(firstIndex, true);
      if (!MISSION_MESSAGES_ENABLED || !selectedCourseCharacter() || completed.indexOf(firstIndex) >= 0) return;
      setTimeout(function () { showModuleWelcome(module); }, 120);
    }
    function updateActionParameter(entry, input) {
      const parameter = input.dataset.parameter;
      if (parameter === "message") {
        entry.message = input.value.slice(0, 120);
        saveMissionProgram();
        return;
      }
      const raw = Number(input.value);
      const limits = {
        duration: [.1, 60, raw || 1],
        degrees: [1, 360, Math.round(raw || 45)],
        repetitions: [1, 10, Math.round(raw || 2)],
        thickness: [1, 30, Math.round(raw || 4)],
        size: [6, 35, Math.round(raw || 24)]
      }[parameter];
      if (!limits) return;
      entry[parameter] = Math.max(limits[0], Math.min(limits[1], limits[2]));
      input.value = entry[parameter];
      saveMissionProgram();
    }
    function bindActionParameters(container, entry) {
      container.querySelectorAll(".course-parameter").forEach(function (input) {
        if (input.closest(".program-block, .course-loop-child") !== container) return;
        input.addEventListener("input", function () {
          if (input.dataset.parameter === "message") updateActionParameter(entry, input);
        });
        input.addEventListener("change", function () {
          updateActionParameter(entry, input);
        });
      });
    }
    function containsLoopEntry(entries, target) {
      return entries.some(function (entry) {
        return entry === target || (entry.type === "loop" && containsLoopEntry(entry.children || [], target));
      });
    }
    function loopAtPath(path) {
      let entries = actions;
      let loop = null;
      for (let index = 0; index < path.length; index += 1) {
        loop = entries[path[index]];
        if (!loop || loop.type !== "loop") return null;
        entries = loop.children || [];
      }
      return loop;
    }
    function renderLoopChildren(loop, container, path) {
      container.dataset.loopPath = JSON.stringify(path);
      if (!loop.children.length) {
        container.innerHTML = "<small>Toca los bloques disponibles para agregarlos dentro de Repetir.</small>";
        return;
      }
      loop.children.forEach(function (child, childIndex) {
        const childBlock = document.createElement("div");
        childBlock.className = "course-loop-child block-" + actionCatalog[child.type].color + (selectedProgramLoop === child ? " is-selected" : "");
        childBlock.draggable = !running && window.innerWidth > 700;
        childBlock.dataset.childIndex = String(childIndex);
        childBlock.innerHTML = "<span>" + labels[child.type][0] + "</span><strong>" + labels[child.type][1] + "</strong>" + parameterMarkup(child) + "<button type=\"button\" data-move=\"up\" aria-label=\"Mover arriba\">↑</button><button type=\"button\" data-move=\"down\" aria-label=\"Mover abajo\">↓</button><button type=\"button\" data-remove=\"true\" aria-label=\"Quitar bloque\">×</button>";
        childBlock.addEventListener("dragstart", function (event) {
          event.stopPropagation();
          event.dataTransfer.setData("text/course-loop-child", JSON.stringify({ loopPath: path, childIndex: childIndex }));
          childBlock.classList.add("is-dragging");
        });
        childBlock.addEventListener("dragend", function (event) {
          event.stopPropagation();
          childBlock.classList.remove("is-dragging");
        });
        childBlock.addEventListener("click", function (event) {
          if (running || event.target.closest("button, input")) return;
          event.stopPropagation();
          if (child.type !== "loop") return;
          selectedProgramLoop = selectedProgramLoop === child ? null : child;
          selectedProgramIndex = null;
          document.querySelector("#block-note").textContent = selectedProgramLoop
            ? "Repetir está seleccionado: toca los bloques que quieras incluir."
            : "Repetir no está seleccionado. Toca un bloque para agregarlo al programa.";
          renderProgram();
        });
        bindActionParameters(childBlock, child);
        childBlock.querySelector("[data-move=\"up\"]").disabled = childIndex === 0;
        childBlock.querySelector("[data-move=\"down\"]").disabled = childIndex === loop.children.length - 1;
        childBlock.querySelector("[data-move=\"up\"]").addEventListener("click", function (event) {
          event.stopPropagation();
          if (childIndex > 0) { const moved = loop.children.splice(childIndex, 1)[0]; loop.children.splice(childIndex - 1, 0, moved); renderProgram(); }
        });
        childBlock.querySelector("[data-move=\"down\"]").addEventListener("click", function (event) {
          event.stopPropagation();
          if (childIndex < loop.children.length - 1) { const moved = loop.children.splice(childIndex, 1)[0]; loop.children.splice(childIndex + 1, 0, moved); renderProgram(); }
        });
        childBlock.querySelector("[data-remove]").addEventListener("click", function (event) {
          event.stopPropagation();
          loop.children.splice(childIndex, 1);
          renderProgram();
        });
        if (child.type === "loop") {
          const nestedChildren = document.createElement("div");
          nestedChildren.className = "course-loop-children";
          nestedChildren.setAttribute("aria-label", "Acciones dentro de Repetir");
          renderLoopChildren(child, nestedChildren, path.concat(childIndex));
          childBlock.appendChild(nestedChildren);
        }
        container.appendChild(childBlock);
      });
    }
    function renderProgram() {
      dropZone.innerHTML = "";
      if (clearProgramButton) clearProgramButton.disabled = running || actions.length === 0;
      if (!actions.length) {
        selectedProgramIndex = null;
        selectedProgramLoop = null;
        dropZone.innerHTML = "<div class=\"empty-program\"><span class=\"plus-icon\">＋</span><p>Suelta aquí tu bloque<br><small>o tócalo para añadirlo</small></p></div>";
        saveMissionProgram();
        return;
      }
      if (selectedProgramIndex !== null && selectedProgramIndex >= actions.length) selectedProgramIndex = null;
      if (selectedProgramLoop && !containsLoopEntry(actions, selectedProgramLoop)) selectedProgramLoop = null;
      actions.forEach(function (entry, index) {
        const block = document.createElement("div");
        const color = actionCatalog[entry.type].color;
        block.className = "program-block block-" + color + (selectedProgramLoop === entry || (!selectedProgramLoop && selectedProgramIndex === index) ? " is-selected" : "");
        block.draggable = !running && window.innerWidth > 700;
        block.dataset.index = index;
        block.innerHTML = "<span>" + labels[entry.type][0] + "</span><strong>" + labels[entry.type][1] + "</strong>" + parameterMarkup(entry) + "<button type=\"button\" aria-label=\"Quitar bloque\">×</button>";
        if (entry.type === "loop") {
          const children = document.createElement("div");
          children.className = "course-loop-children";
          children.setAttribute("aria-label", "Acciones dentro de Repetir");
          renderLoopChildren(entry, children, [index]);
          block.appendChild(children);
        }
        bindActionParameters(block, entry);
        block.addEventListener("click", function (event) {
          if (running || event.target.closest("button, input")) return;
          if (entry.type === "loop") {
            selectedProgramLoop = selectedProgramLoop === entry ? null : entry;
            selectedProgramIndex = selectedProgramLoop ? index : null;
            document.querySelector("#block-note").textContent = selectedProgramLoop
              ? "Repetir está seleccionado: toca los bloques que quieras incluir."
              : "Repetir no está seleccionado. Tócalo de nuevo para agregar bloques dentro.";
            renderProgram();
            return;
          }
          if (window.innerWidth > 700) return;
          selectedProgramLoop = null;
          if (selectedProgramIndex !== null && actions[selectedProgramIndex] && actions[selectedProgramIndex].type === "loop" && selectedProgramIndex !== index) selectedProgramIndex = null;
          if (selectedProgramIndex === null) { selectedProgramIndex = index; renderProgram(); return; }
          if (selectedProgramIndex === index) { selectedProgramIndex = null; renderProgram(); return; }
          const from = selectedProgramIndex;
          const targetRect = block.getBoundingClientRect();
          let to = index + (event.clientY > targetRect.top + targetRect.height / 2 ? 1 : 0);
          const moved = actions.splice(from, 1)[0];
          if (from < to) to--;
          actions.splice(Math.max(0, Math.min(actions.length, to)), 0, moved);
          selectedProgramIndex = null;
          renderProgram();
        });
        block.addEventListener("dragstart", function (event) {
          event.dataTransfer.setData("text/course-index", String(index));
          block.classList.add("is-dragging");
        });
        block.addEventListener("dragend", function () { block.classList.remove("is-dragging"); });
        block.querySelector("button[aria-label=\"Quitar bloque\"]").addEventListener("click", function (event) {
          event.stopPropagation();
          if (!running) {
            actions.splice(index, 1);
            selectedProgramIndex = null;
            renderProgram();
          }
        });
        dropZone.appendChild(block);
      });
      saveMissionProgram();
    }
    function clearMissionProgram() { actions = []; selectedProgramIndex = null; selectedProgramLoop = null; renderProgram(); }
    function addAction(type) {
      if (running || mission().blocks.indexOf(type) < 0) return;
      if (selectedProgramLoop) {
        const addedAction = createAction(type);
        selectedProgramLoop.children.push(addedAction);
        if (type === "loop") selectedProgramLoop = addedAction;
        selectedProgramIndex = null;
      } else {
        actions.push(createAction(type));
        if (type === "loop") {
          selectedProgramLoop = actions[actions.length - 1];
          selectedProgramIndex = actions.length - 1;
          const blockNote = document.querySelector("#block-note");
          if (blockNote) blockNote.textContent = "Repetir está seleccionado: toca los bloques que quieras incluir.";
        }
      }
      renderProgram();
    }
    function renderPicker() {
      picker.innerHTML = "";
      mission().blocks.forEach(function (type) {
        const button = document.createElement("button");
        button.type = "button";
        button.draggable = true;
        button.className = "visual-block block-" + actionCatalog[type].color;
        button.innerHTML = "<span class=\"block-icon\">" + labels[type][0] + "</span><strong>" + labels[type][1] + "</strong>";
        button.addEventListener("click", function () { addAction(type); });
        button.addEventListener("dragstart", function (event) { event.dataTransfer.setData("text/course-action", type); });
        picker.appendChild(button);
      });
    }
    function loadMission(index, fromModule) {
      current = index;
      const item = mission();
      const savedProgram = loadMissionProgram(index, item);
      currentModule = item.module;
      if (sceneArt) sceneArt.src = sceneImageForMission(item);
      running = false;
      renderCourseCharacter();
      if (frame) cancelAnimationFrame(frame);
      frame = null;
      hasExecuted = false;
      positionCharacterAtStart(item);
      clearCourseEffects();
      actions = savedProgram.actions;
      selectedProgramIndex = null;
      selectedProgramLoop = null;
      renderProgram();
      canReset = false;
      invalidExecutions = 0;
      hideSuccess();
      renderPicker();
      renderMissionList();
      renderModules();
      updateMissionNavigation();
      const kindNames = { guided: "guiada", comprehension: "comprensión", error: "corrección de errores", creative: "creativa", open: "reto abierto" };
      const info = moduleInfo[item.module];
      document.querySelector("#mission-eyebrow").textContent = "Módulo " + item.module + " · Misión " + (moduleMissions(item.module).indexOf(item) + 1);
      document.querySelector("#curso-title").textContent = item.name;
      document.querySelector("#lesson-number").textContent = String(moduleMissions(item.module).indexOf(item) + 1).padStart(2, "0");
      document.querySelector("#module-kicker").textContent = info.level + " · " + info.name + " · " + kindNames[item.kind];
      document.querySelector("#lesson-title").textContent = item.title;
      document.querySelector("#lesson-objective").textContent = personalizeText(missionEnunciations[item.name] || item.objective);
      document.querySelector("#lesson-target").textContent = personalizeText(item.target);
      setChallengeMessage(personalizeText(item.target), "ready");
      if (savedProgram.error) setChallengeMessage("No se pudo restaurar el programa anterior de esta misión; se cargó el programa inicial.", "failed");
      else if (programSaveError) setChallengeMessage("No se pudo guardar tu programa en este navegador. Revisa el almacenamiento disponible.", "failed");
      renderMissionChecklist(item);
      const hasLoopBlock = item.blocks.indexOf("loop") >= 0;
      document.querySelector("#block-note").textContent = selectedProgramLoop
        ? "Elegiste Repetir. Ahora toca un bloque para ponerlo dentro."
        : isLockedMission() ? "En esta misión, los valores de los bloques ya están elegidos."
          : hasLoopBlock ? "Al añadir Repetir, queda seleccionado. Luego toca los bloques que quieres incluir."
            : "Toca un bloque para añadirlo. Después puedes cambiar el orden.";
      document.querySelector("#mission-progress").textContent = "⭐ Módulo " + item.module + " · " + (moduleMissions(item.module).indexOf(item) + 1) + " de " + moduleMissions(item.module).length;
      document.querySelector("#course-percent").textContent = Math.round(completed.length * 100 / missions.length) + "%";
      document.querySelector("#course-progress-bar").style.width = (completed.length * 100 / missions.length) + "%";
      controls();
      guideIndex = 0;
      closeGuide();
      if (MISSION_MESSAGES_ENABLED && selectedCourseCharacter() && !fromModule && completed.indexOf(current) < 0) {
        const firstMissionOfModule = moduleMissions(currentModule)[0] === mission();
        setTimeout(function () {
          if (firstMissionOfModule) showModuleWelcome(currentModule);
          else showGuide();
        }, 160);
      }
    }
    function positionGuide() {
      if (!guide || !guide.classList.contains("is-visible")) return;
      const spot = document.querySelector("#lesson-guide-spotlight");
      const card = guide.querySelector(".lesson-guide-card");
      const target = document.querySelector(guide.dataset.target || ".lesson-stage");
      const highlight = guide.dataset.highlight === "true";
      const isWelcomeIntro = (guide.dataset.mode === "welcome" || guide.dataset.mode === "module-welcome") && !guide.dataset.target;
      if (!spot || !card) return;
      spot.style.display = "none";
      if (lessonMobileSpotlight) lessonMobileSpotlight.style.display = "none";
      if (isWelcomeIntro) {
        card.style.left = "50%";
        card.style.top = "50%";
        card.style.right = "auto";
        card.style.bottom = "auto";
        card.style.transform = "translate(-50%, -50%)";
        guide.dataset.placement = "welcome";
        return;
      }
      if (!target) return;
      const mobile = window.innerWidth <= 700;
      const run = ++guidePositionRun;
      if (mobile) {
        spot.style.display = "none";
        const current = target.getBoundingClientRect();
        guideScrollLock = true;
        const targetDocumentTop = window.scrollY + current.top;
        const desiredTop = current.height > window.innerHeight - 300 ? 12 : 70;
        const scrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = "auto";
        window.scrollTo({ top: Math.max(0, targetDocumentTop - desiredTop), left: 0, behavior: "auto" });
        document.documentElement.style.scrollBehavior = scrollBehavior;
        guideLockedScrollY = window.scrollY;

        function paintMobileHalo() {
          if (!highlight || run !== guidePositionRun || !guide.classList.contains("is-visible")) return;
          const b = target.getBoundingClientRect();
          const padding = 8;
          const cardRect = lessonMobileCard ? lessonMobileCard.getBoundingClientRect() : null;
          const bottomLimit = cardRect ? cardRect.top - 12 : window.innerHeight - 214;
          if (b.bottom < 0 || b.top > window.innerHeight) return;
          const top = Math.max(8, b.top - padding);
          const bottom = Math.max(top + 8, Math.min(bottomLimit, b.bottom + padding));
          const left = Math.max(8, b.left - padding);
          const right = Math.min(window.innerWidth - 8, b.right + padding);
          const halo = ensureLessonMobileSpotlight();
          halo.setAttribute("style",
            "position:fixed!important;z-index:1001!important;display:block!important;" +
            "left:" + left + "px!important;top:" + top + "px!important;" +
            "width:" + Math.max(8, right - left) + "px!important;" +
            "height:" + Math.max(8, bottom - top) + "px!important;" +
            "border:4px solid #ffd166!important;border-radius:17px!important;" +
            "box-shadow:0 0 0 100vmax rgba(18,24,58,.68),0 0 0 7px rgba(255,200,87,.25)!important;");
          guideLockedScrollY = window.scrollY;
        }

        paintMobileHalo();
        [100, 300, 600].forEach(function (delay) {
          window.setTimeout(paintMobileHalo, delay);
        });
        window.setTimeout(function () { guideScrollLock = false; }, 700);
        guide.dataset.placement = "mobile-bottom";
        return;
      }

      const targetBounds = target.getBoundingClientRect();
      const maxScrollTop = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const targetScrollTop = window.scrollY + targetBounds.top - (window.innerHeight - targetBounds.height) / 2;
      const scrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo({ top: Math.max(0, Math.min(maxScrollTop, targetScrollTop)), left: window.scrollX, behavior: "auto" });
      document.documentElement.style.scrollBehavior = scrollBehavior;
      spot.style.display = highlight ? "block" : "none";
      window.setTimeout(function () {
        if (run !== guidePositionRun || !guide.classList.contains("is-visible")) return;
        const b = target.getBoundingClientRect();
        const p = guide.getBoundingClientRect();
        const viewportWidth = document.documentElement.clientWidth;
        const viewportHeight = window.innerHeight;
        const padding = 8;
        const mobileCardRect = lessonMobileCard ? lessonMobileCard.getBoundingClientRect() : null;
        const safeBottom = mobile
          ? (mobileCardRect && mobileCardRect.height ? mobileCardRect.top - 12 : window.innerHeight - 214)
          : viewportHeight - 8;
        const top = Math.max(mobile ? 6 : 8, b.top - padding);
        const bottom = Math.min(safeBottom, b.bottom + padding);
        spot.style.display = highlight ? "block" : "none";
        spot.style.left = Math.max(8, b.left - p.left - padding) + "px";
        spot.style.top = top - p.top + "px";
        spot.style.width = Math.min(window.innerWidth - 16, b.width + padding * 2) + "px";
        spot.style.height = Math.max(0, bottom - top) + "px";
        const gap = mobile ? 18 : 22;
        const margin = 14;
        const cardWidth = card.offsetWidth;
        const cardHeight = card.offsetHeight;
        const targetLeft = b.left - p.left;
        const targetTop = top - p.top;
        const targetRight = targetLeft + b.width;
        const targetBottom = bottom - p.top;
        if (mobile) {
          card.style.left = margin + "px";
          card.style.top = Math.max(margin, p.height - cardHeight - margin) + "px";
          card.style.right = "auto";
          card.style.bottom = "auto";
          card.style.transform = "none";
          guide.dataset.placement = "mobile-bottom";
        } else {
          const candidates = [
            { side: "right", left: targetRight + gap, top: targetTop + (targetBottom - targetTop - cardHeight) / 2 },
            { side: "left", left: targetLeft - cardWidth - gap, top: targetTop + (targetBottom - targetTop - cardHeight) / 2 },
            { side: "bottom", left: targetLeft + (b.width - cardWidth) / 2, top: targetBottom + gap },
            { side: "top", left: targetLeft + (b.width - cardWidth) / 2, top: targetTop - cardHeight - gap }
          ];
          const sidebar = document.querySelector(".lesson-sidebar");
          const sidebarBounds = sidebar ? sidebar.getBoundingClientRect() : null;
          const fits = function (candidate) {
            const mentorClearance = candidate.side === "left" ? 208 : 0;
            const candidateLeft = candidate.left + p.left;
            const candidateTop = candidate.top + p.top;
            const avoidsSidebar = !sidebarBounds || guide.dataset.target === ".lesson-sidebar" ||
              candidateLeft + cardWidth <= sidebarBounds.left ||
              candidateLeft >= sidebarBounds.right ||
              candidateTop + cardHeight <= sidebarBounds.top ||
              candidateTop >= sidebarBounds.bottom;
            return candidate.left - mentorClearance >= margin &&
              candidate.top >= margin &&
              candidateLeft + cardWidth <= viewportWidth - margin &&
              candidateTop + cardHeight <= viewportHeight - margin &&
              avoidsSidebar;
          };
          const orderedCandidates = !highlight
            ? [candidates[0], candidates[2], candidates[3], candidates[1]]
            : guide.dataset.target === ".lesson-stage"
              ? [candidates[2], candidates[3], candidates[0], candidates[1]]
              : candidates;
          const applyPlacement = function (candidate) {
            card.style.left = Math.max(margin, Math.min(viewportWidth - p.left - cardWidth - margin, candidate.left)) + "px";
            card.style.top = Math.max(margin, Math.min(viewportHeight - p.top - cardHeight - margin, candidate.top)) + "px";
            card.style.right = "auto";
            card.style.bottom = "auto";
            card.style.transform = "none";
          };
          const overlaps = function (candidate) {
            return candidate.left < targetRight && candidate.left + cardWidth > targetLeft &&
              candidate.top < targetBottom && candidate.top + cardHeight > targetTop;
          };
          const placement = orderedCandidates.find(function (candidate) {
            return fits(candidate) && !overlaps(candidate);
          }) || orderedCandidates.find(fits) || candidates[2];
          applyPlacement(placement);
          guide.dataset.placement = placement.side;
        }
        guideScrollLock = false;
      }, 50);
    }
    if (typeof ResizeObserver === "function") {
      const guideCard = guide.querySelector(".lesson-guide-card");
      if (guideCard) new ResizeObserver(function () {
        if (guide.classList.contains("is-visible")) positionGuide();
      }).observe(guideCard);
    }
    function showContextHelp(type) { if (!MISSION_MESSAGES_ENABLED) return; const item = { forward: ["⬆️", "Bloque Avanzar", "Mueve a tu personaje hacia adelante."], backward: ["⬇️", "Bloque Retroceder", "Haz que tu personaje vuelva sobre su camino."], right: ["↷", "Bloque Girar derecha", "Cambia el rumbo 45 grados."], left: ["↶", "Bloque Girar izquierda", "Cambia el rumbo hacia el otro lado."], wait: ["⏱️", "Bloque Esperar", "Haz que tu personaje haga una pausa antes de continuar."] }[type]; if (!item) return; guide.dataset.mode = "context-help"; guide.dataset.target = "#lesson-blocks"; guide.dataset.highlight = "false"; guide.dataset.demo = ""; const helpTitle = item[1]; const helpText = isLockedMission() ? item[2] + " En esta misión el valor está fijado." : item[2] + " Después puedes cambiar sus segundos o grados y arrastrarlo para ordenar tu programa."; document.querySelector("#lesson-guide-step").textContent = "Nuevo bloque"; document.querySelector("#lesson-guide-icon").textContent = item[0]; document.querySelector("#lesson-guide-title").textContent = helpTitle; document.querySelector("#lesson-guide-text").textContent = helpText; document.querySelector("#lesson-guide-next").textContent = "¡Entendido! ✓"; guide.classList.remove("is-welcome"); guide.classList.add("is-visible"); guide.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("lesson-tour-active"); document.body.classList.add("lesson-tour-active"); document.querySelector("#lesson-guide-spotlight").style.display = "none"; renderLessonMobileCard("Nuevo bloque", helpTitle, helpText, "¡Entendido! ✓", false); replayGuideMessage(); setTimeout(positionGuide, 0); }
    function showModuleHelp() { if (!MISSION_MESSAGES_ENABLED) return; guide.dataset.mode = "module-help"; guide.dataset.target = ".lesson-intro"; guide.dataset.highlight = "false"; guide.dataset.demo = ""; const helpTitle = "Así funciona este módulo"; const helpText = "Aprenderás con misiones distintas: algunas te guían, otras te piden pensar, corregir errores y crear tus propias soluciones."; document.querySelector("#lesson-guide-step").textContent = "Comienza el módulo"; document.querySelector("#lesson-guide-icon").textContent = "🗺️"; document.querySelector("#lesson-guide-title").textContent = helpTitle; document.querySelector("#lesson-guide-text").textContent = helpText; document.querySelector("#lesson-guide-next").textContent = "¡Vamos! ➜"; guide.classList.remove("is-welcome"); guide.classList.add("is-visible"); guide.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("lesson-tour-active"); document.body.classList.add("lesson-tour-active"); document.querySelector("#lesson-guide-spotlight").style.display = "none"; renderLessonMobileCard("Comienza el módulo", helpTitle, helpText, "¡Vamos! ➜", false); replayGuideMessage(); setTimeout(positionGuide, 0); }
    function showModuleWelcome(module) { if (!MISSION_MESSAGES_ENABLED || !selectedCourseCharacter()) return; const info = moduleInfo[module]; guide.dataset.mode = "module-welcome"; guide.dataset.target = ".lesson-intro"; guide.dataset.highlight = "false"; guide.dataset.demo = ""; document.querySelector("#lesson-guide-step").textContent = "Módulo " + module + " · Bienvenida"; document.querySelector("#lesson-guide-icon").textContent = info.icon || (module === 1 ? "🧭" : "⏱️"); document.querySelector("#lesson-guide-title").textContent = "¡Comienza " + info.name + "!"; document.querySelector("#lesson-guide-text").textContent = personalizeText(info.welcome); document.querySelector("#lesson-guide-next").textContent = "Comenzar misión ➜"; guide.classList.remove("is-welcome"); guide.classList.add("is-visible"); guide.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("lesson-tour-active"); document.body.classList.add("lesson-tour-active"); renderLessonMobileCard("Módulo " + module + " · Bienvenida", "¡Comienza " + info.name + "!", personalizeText(info.welcome), "Comenzar misión ➜", false); replayGuideMessage(); setTimeout(positionGuide, 0); }
    function showWelcome() { if (!MISSION_MESSAGES_ENABLED) return; guide.dataset.mode = "welcome"; guide.dataset.welcomeIndex = "0"; guide.dataset.target = ""; guide.dataset.highlight = "false"; guide.dataset.demo = ""; document.querySelector("#lesson-guide-step").textContent = "Tu aventura comienza"; document.querySelector("#lesson-guide-icon").textContent = "🌿"; document.querySelector("#lesson-guide-title").textContent = "¡Hola, explorador!"; document.querySelector("#lesson-guide-text").textContent = "Soy Parachico y te acompañaré a aprender programación. En este curso conocerás las misiones, armarás programas con bloques y verás a tu personaje poner tus ideas en movimiento."; document.querySelector("#lesson-guide-next").textContent = "Conocer el curso ➜"; guide.classList.add("is-visible", "is-welcome"); guide.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("lesson-tour-active"); document.body.classList.add("lesson-tour-active"); renderLessonMobileCard("Tu aventura comienza", "¡Hola, explorador!", "Soy Parachico y te acompañaré a aprender programación. En este curso conocerás las misiones, armarás programas con bloques y verás a tu personaje poner tus ideas en movimiento.", "Conocer el curso ➜", true); replayGuideMessage(); setTimeout(positionGuide, 0); }
    function getGuideContext(step) {
      const copy = (step.title + " " + step.text).toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const sequenceAction = /\b(reordena|ordena|mueve|coloca|organiza|programa|cambia (?:solo )?(?:el )?bloque|cambia una cosa|quita un bloque)\b/.test(copy);
      const sequenceReference = /\b(secuencia|patron|dentro de repetir|acciones en este orden|orden completo|orden de las acciones|cambia el orden|elegir el orden)\b/.test(copy);
      const blockInstruction = /\b(agrega|anade|elige|selecciona|toca|busca|incluye|combina|usa|programa)\b/.test(copy);
      const executionInstruction = /\b(ejecuta|ejecutar|pulsa ejecutar|al ejecutar|prueba el programa|ensaya la escena|ensaya la secuencia)\b/.test(copy);
      if (/\bbloque (?:avanzar|retroceder|girar|decir|esperar|repetir)\b.*\b(muestra|permite|representa|combina)\b/.test(copy)) {
        return { target: "#lesson-blocks", highlight: false };
      }
      if (sequenceAction) {
        return { target: "#lesson-drop-zone", highlight: true };
      }
      if (executionInstruction) {
        return { target: ".execute-button", highlight: /\b(ejecuta|pulsa ejecutar|prueba el programa|ensaya la escena|ensaya la secuencia)\b/.test(copy) };
      }
      const sceneContext = /\b(escena|camino|sendero|rastro|huellas|puente|flor|estrella|quetzal|mesa|reloj|alarma|marimba|laberinto|bandera|tesoro|mapa|lienzo|trazo|dibujo|coreografia|baile|personaje|destino|resultado|regreso|inicio|ritmo|sello)\b/.test(copy);
      const blockContext = /\b(bloque|bloques|repetir|movimiento|movimientos|giro|giros|accion|acciones|trazo|trazos|figura|figuras|esperar|decir|pausa|mensaje|avanzar|retroceder)\b/.test(copy);
      if (blockInstruction && blockContext) {
        return { target: "#lesson-blocks", highlight: /\b(agrega|anade|elige|selecciona|toca|busca|incluye|combina|usa)\b/.test(copy) };
      }
      if (sequenceReference) return { target: "#lesson-drop-zone", highlight: false };
      if (sceneContext) {
        return { target: ".lesson-stage", highlight: false };
      }
      if (blockContext) return { target: "#lesson-blocks", highlight: false };
      return { target: ".lesson-intro", highlight: false };
    }
    function guideSteps() { const steps = mission().guide ? mission().guide.slice() : []; if (!isLockedMission()) steps.push({ icon: "🛠️", title: "Prueba y mejora", text: "Antes de ejecutar, imagina qué hará cada bloque. Si no sale, cambia una cosa y prueba otra vez. Así aprendes y puedes ganar hasta 5 estrellas." }); return steps; }
    function showGuide() {
      if (!MISSION_MESSAGES_ENABLED || !selectedCourseCharacter()) return;
      const steps = guideSteps();
      if (!steps.length) return;
      const step = steps[guideIndex];
      const context = getGuideContext(step);
      const guideCopy = (step.title + " " + step.text).toLowerCase();
      guide.dataset.target = context.target;
      guide.dataset.highlight = String(context.highlight);
      guide.dataset.demo = /arrastr|reordena|coloca/.test(guideCopy) ? "drag" : /ejecuta|cinco estrellas/.test(guideCopy) ? "execute" : "";
      document.querySelector("#lesson-guide-step").textContent = guideIndex + 1 + " de " + steps.length;
      document.querySelector("#lesson-guide-icon").textContent = step.icon;
      document.querySelector("#lesson-guide-title").textContent = step.title;
      document.querySelector("#lesson-guide-text").textContent = personalizeText(step.text);
      document.querySelector("#lesson-guide-next").textContent = guideIndex === steps.length - 1 ? "¡Entendido! ✓" : "Siguiente ➜";
      guide.classList.remove("is-welcome");
      guide.classList.add("is-visible");
      guide.setAttribute("aria-hidden", "false");
      document.documentElement.classList.add("lesson-tour-active");
      document.body.classList.add("lesson-tour-active");
      document.querySelector("#lesson-guide-spotlight").style.display = "none";
      renderLessonMobileCard((guideIndex + 1) + " de " + steps.length, step.title, personalizeText(step.text), document.querySelector("#lesson-guide-next").textContent, false);
      replayGuideMessage();
      setTimeout(positionGuide, 0);
    }
    function closeGuide() { guide.classList.remove("is-visible", "is-welcome"); guide.setAttribute("aria-hidden", "true"); guide.dataset.demo = ""; guide.dataset.mode = ""; guide.dataset.highlight = "false"; document.querySelector("#lesson-guide-spotlight").style.display = "none"; if (lessonMobileCard) lessonMobileCard.style.display = "none"; if (lessonMobileSpotlight) lessonMobileSpotlight.style.display = "none"; document.documentElement.classList.remove("lesson-tour-active"); document.body.classList.remove("lesson-tour-active"); guideScrollLock = false; guideLockedScrollY = window.scrollY; }
    document.querySelector("#lesson-guide-next").addEventListener("click", function () {
      if (guide.dataset.mode === "module-welcome") {
        closeGuide();
        showGuide();
        return;
      }
      if (guide.dataset.mode === "welcome") {
        const welcomeSteps = [
          { target: "#mission-list", highlight: true, icon: "🗺️", title: "Elige una misión", text: "En esta lista puedes revisar las misiones del módulo y escoger cuál quieres practicar." },
          { target: "#lesson-blocks", highlight: true, icon: "🧩", title: "Arma tu programa", text: "Aquí encontrarás los bloques disponibles. Tócalos para agregarlos y ordénalos en el espacio de trabajo." },
          { target: ".execute-button", highlight: true, icon: "🤖", title: "Observa el resultado", text: "Robotcito ejecutará tus instrucciones en este escenario. Cuando estés listo, pulsa Ejecutar simulación." }
        ];
        const welcomeIndex = Number(guide.dataset.welcomeIndex || 0) + 1;
        if (welcomeIndex < welcomeSteps.length) {
          guide.dataset.welcomeIndex = String(welcomeIndex);
          const step = welcomeSteps[welcomeIndex];
          guide.classList.remove("is-welcome");
          guide.dataset.target = step.target;
          guide.dataset.highlight = String(step.highlight);
          document.querySelector("#lesson-guide-spotlight").style.display = "none";
          document.querySelector("#lesson-guide-step").textContent = (welcomeIndex + 1) + " de " + welcomeSteps.length;
          document.querySelector("#lesson-guide-icon").textContent = step.icon;
          document.querySelector("#lesson-guide-title").textContent = step.title;
          document.querySelector("#lesson-guide-text").textContent = step.text;
          document.querySelector("#lesson-guide-next").textContent = welcomeIndex === welcomeSteps.length - 1 ? "Comenzar misión 🚀" : "Siguiente ➜";
          renderLessonMobileCard((welcomeIndex + 1) + " de " + welcomeSteps.length, step.title, step.text, document.querySelector("#lesson-guide-next").textContent, false);
          setTimeout(positionGuide, 0);
        } else {
          closeGuide();
          setTimeout(function () {
            if (moduleMissions(currentModule)[0] === mission()) showModuleWelcome(currentModule);
            else showGuide();
          }, 180);
        }
        return;
      }
      if (guideIndex < guideSteps().length - 1) {
        guideIndex++;
        showGuide();
      } else {
        closeGuide();
      }
    });
    missionMessagesButton.addEventListener("click", function () {
      if (!MISSION_MESSAGES_ENABLED || running) return;
      if (guide.classList.contains("is-visible")) {
        closeGuide();
        return;
      }
      guideIndex = 0;
      showGuide();
    });
    if (clearProgramButton) clearProgramButton.addEventListener("click", clearMissionProgram);
    window.addEventListener("resize", positionGuide);
    dropZone.addEventListener("dragover", function (event) { if (event.dataTransfer.types.indexOf("text/course-action") >= 0 || event.dataTransfer.types.indexOf("text/course-index") >= 0 || event.dataTransfer.types.indexOf("text/course-loop-child") >= 0) { event.preventDefault(); dropZone.classList.add("is-over"); } });
    dropZone.addEventListener("dragleave", function () { dropZone.classList.remove("is-over"); });
    dropZone.addEventListener("drop", function (event) {
      event.preventDefault();
      dropZone.classList.remove("is-over");
      const draggedLoopChild = event.dataTransfer.getData("text/course-loop-child");
      if (draggedLoopChild) {
        const source = JSON.parse(draggedLoopChild);
        const loop = loopAtPath(source.loopPath);
        const targetContainer = event.target.closest(".course-loop-children");
        const targetPath = targetContainer ? JSON.parse(targetContainer.dataset.loopPath || "[]") : [];
        const targetLoop = loopAtPath(targetPath);
        const from = source.childIndex;
        if (!loop || loop !== targetLoop || !Number.isInteger(from) || from < 0 || from >= loop.children.length) return;
        const targetChild = event.target.closest(".course-loop-child");
        let to = targetChild ? Number(targetChild.dataset.childIndex) : loop.children.length;
        if (targetChild) {
          const targetBounds = targetChild.getBoundingClientRect();
          if (event.clientY > targetBounds.top + targetBounds.height / 2) to += 1;
        }
        if (from < to) to -= 1;
        if (from !== to) {
          const moved = loop.children.splice(from, 1)[0];
          loop.children.splice(Math.max(0, Math.min(loop.children.length, to)), 0, moved);
          renderProgram();
        }
        return;
      }
      const draggedIndex = event.dataTransfer.getData("text/course-index");
      if (draggedIndex !== "") {
        const from = Number(draggedIndex);
        const target = event.target.closest(".program-block");
        let to = target ? Number(target.dataset.index) : actions.length;
        if (target) {
          const targetBounds = target.getBoundingClientRect();
          if (event.clientY >= targetBounds.top + targetBounds.height / 2) to += 1;
        }
        if (from !== to) { const moved = actions.splice(from, 1)[0]; if (from < to) to--; actions.splice(Math.max(0, to), 0, moved); renderProgram(); }
        return;
      }
      const draggedAction = event.dataTransfer.getData("text/course-action");
      const targetContainer = event.target.closest(".course-loop-children");
      if (draggedAction && targetContainer) {
        const targetPath = JSON.parse(targetContainer.dataset.loopPath || "[]");
        const targetLoop = loopAtPath(targetPath);
        if (!targetLoop || mission().blocks.indexOf(draggedAction) < 0) return;
        const addedAction = createAction(draggedAction);
        targetLoop.children.push(addedAction);
        selectedProgramLoop = draggedAction === "loop" ? addedAction : targetLoop;
        selectedProgramIndex = null;
        renderProgram();
        return;
      }
      addAction(draggedAction);
    });
    executeButton.addEventListener("click", function () {
      focusExecutionStage();
      if (running) return;
      const item = mission();
      const requirements = item.requirements || {};
      const program = flattenActions(actions);
      const actual = program.map(function (entry) { return entry.type; });
      const count = function (types) { return countActionType(actions, types); };
      if (!program.length) {
        setChallengeMessage("Aún no agregas ningún bloque. Elige uno para empezar y luego ejecuta.", "ready");
        return;
      }
      let meetsRequirements = true;
      if (item.creative || item.open) {
        meetsRequirements = actual.length >= (requirements.minLength || 3) &&
          count(["forward", "backward", "forwardPaint"]) >= (requirements.minMoves || 0) &&
          count(["right", "left"]) >= (requirements.turns || 0);
      }
      if (requirements.required) {
        meetsRequirements = meetsRequirements && requirements.required.every(function (type) { return actual.indexOf(type) >= 0; });
      }
      if (requirements.hasLoop) meetsRequirements = meetsRequirements && containsNonemptyLoop(actions);
      if (requirements.loopPattern) meetsRequirements = meetsRequirements && containsLoopPattern(actions, requirements.loopPattern);
      if (requirements.hasShape) meetsRequirements = meetsRequirements && (actual.indexOf("heart") >= 0 || actual.indexOf("star") >= 0);
      if (requirements.hasDrawing) meetsRequirements = meetsRequirements && (actual.indexOf("forwardPaint") >= 0 || actual.indexOf("heart") >= 0 || actual.indexOf("star") >= 0);
      if (requirements.minCount) {
        meetsRequirements = meetsRequirements && Object.keys(requirements.minCount).every(function (type) {
          return count([type]) >= requirements.minCount[type];
        });
      }
      const hasPositionGoal = Boolean(item.targetPoint || item.targetXRatio);
      const matchesSequence = !item.sequence || actual.join(",") === item.sequence.join(",");
      const sequenceMustMatch = Boolean(item.sequence) && (!hasPositionGoal || item.enforceSequence);

      if (stageExpandButton && !document.documentElement.classList.contains("lesson-stage-expanded") &&
        window.matchMedia("(max-width: 700px), (orientation: landscape) and (max-height: 600px)").matches) {
        if (stageExecutionPending) return;
        stageExecutionPending = true;
        setStageExpanded(true);
        window.requestAnimationFrame(function () {
          stageExecutionPending = false;
          executeButton.click();
        });
        return;
      }

      if (hasExecuted) positionCharacterAtStart(item);
      const expected = program;
      const sceneBounds = sceneArt && sceneArt.getBoundingClientRect();
      const sceneScale = sceneBounds ? Math.min(sceneBounds.width / 800, sceneBounds.height / 220) : 1;
      const sceneLeft = sceneBounds ? sceneBounds.left + (sceneBounds.width - 800 * sceneScale) / 2 : 0;
      const sceneTop = sceneBounds ? sceneBounds.top + (sceneBounds.height - 220 * sceneScale) / 2 : 0;
      let forwardDistance = 110 * sceneScale;
      let horizontalTravelUnits = 0;
      let plannedRotation = rotation;
      program.forEach(function (entry) {
        if (entry.type === "forward" || entry.type === "backward" || entry.type === "forwardPaint") {
          const direction = entry.type === "backward" ? -1 : 1;
          horizontalTravelUnits += Math.cos(plannedRotation * Math.PI / 180) * (entry.duration || defaultParameters.forward.duration) / defaultParameters.forward.duration * direction;
        } else if (entry.type === "right") plannedRotation += entry.degrees || 45;
        else if (entry.type === "left") plannedRotation -= entry.degrees || 45;
      });
      if (item.targetXRatio && Math.abs(horizontalTravelUnits) > .001 && sceneBounds) {
        const actorBounds = character.getBoundingClientRect();
        const targetCenterX = sceneLeft + 800 * sceneScale * item.targetXRatio;
        const actorCenterX = actorBounds.left + actorBounds.width / 2;
        forwardDistance = Math.max(1, (targetCenterX - actorCenterX) / horizontalTravelUnits);
      }
      clearCourseEffects();
      ensureCoursePaintLayer();
      hideSuccess();
      setChallengeMessage("El personaje está ejecutando tus bloques.", "running");
      running = true;
      hasExecuted = true;
      canReset = false;
      controls();
      let step = 0, preparedStep = -1, stepStart = 0, stepX = positionX, stepY = positionY, stepRotation = rotation;
      let activeLine = null, activeShape = null;
      function characterCenterPercent(container) {
        const actorBounds = character.getBoundingClientRect();
        const area = container || stage;
        const areaBounds = area.getBoundingClientRect();
        return {
          x: ((actorBounds.left + actorBounds.width / 2 - areaBounds.left) / areaBounds.width) * 100,
          y: ((actorBounds.top + actorBounds.height / 2 - areaBounds.top) / areaBounds.height) * 100
        };
      }
      function addDrawingShape(entry) {
        const layer = ensureCoursePaintLayer();
        const layerBounds = layer.getBoundingClientRect();
        const center = characterCenterPercent(layer);
        const size = Math.max(6, Math.min(35, Number(entry.size) || 24));
        const radiusY = size / 2;
        const radiusX = radiusY * layerBounds.height / layerBounds.width;
        let pathData;
        if (entry.type === "star") {
          const points = [];
          for (let point = 0; point < 10; point += 1) {
            const angle = -Math.PI / 2 + Math.PI * point / 5;
            const radiusScale = point % 2 === 0 ? 1 : .48;
            points.push({
              x: center.x + Math.cos(angle) * radiusX * radiusScale,
              y: center.y + Math.sin(angle) * radiusY * radiusScale
            });
          }
          const offsetX = center.x - points[0].x;
          const offsetY = center.y - points[0].y;
          pathData = "M" + points.map(function (point) {
            return (point.x + offsetX) + "," + (point.y + offsetY);
          }).join(" L") + " Z";
        } else {
          pathData = "M " + center.x + " " + center.y +
            " C " + (center.x - radiusX) + " " + (center.y - radiusY) + ", " + (center.x - radiusX) + " " + (center.y + radiusY * .7) + ", " + center.x + " " + (center.y + radiusY) +
            " C " + (center.x + radiusX) + " " + (center.y + radiusY * .7) + ", " + (center.x + radiusX) + " " + (center.y - radiusY) + ", " + center.x + " " + center.y + " Z";
        }
        const path = document.createElementNS(svgNamespace, "path");
        path.setAttribute("d", pathData);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "none");
        layer.appendChild(path);
        const length = path.getTotalLength();
        const trail = document.createElementNS(svgNamespace, "path");
        trail.setAttribute("d", "M " + center.x + " " + center.y);
        trail.setAttribute("fill", "none");
        trail.setAttribute("stroke", entry.type === "heart" ? "#d94369" : "#b87900");
        trail.setAttribute("stroke-width", String(entry.thickness || 4));
        trail.setAttribute("stroke-linecap", "round");
        trail.setAttribute("stroke-linejoin", "round");
        trail.setAttribute("vector-effect", "non-scaling-stroke");
        layer.appendChild(trail);
        return {
          element: path,
          trail: trail,
          trailData: "M " + center.x + " " + center.y,
          length: length,
          start: { x: center.x, y: center.y },
          layerWidth: layerBounds.width,
          layerHeight: layerBounds.height
        };
      }
      function prepareStep(entry, now) {
        const type = entry.type;
        stepStart = now;
        stepX = positionX;
        stepY = positionY;
        stepRotation = rotation;
        activeLine = null;
        activeShape = null;
        if (courseSpeechBubble) courseSpeechBubble.remove();
        courseSpeechBubble = null;
        if (type === "say") {
          const center = characterCenterPercent();
          courseSpeechBubble = document.createElement("span");
          courseSpeechBubble.className = "course-speech-bubble";
          courseSpeechBubble.setAttribute("aria-live", "polite");
          courseSpeechBubble.textContent = String(entry.message || "¡Hola!").slice(0, 120);
          courseSpeechBubble.style.left = center.x + "%";
          courseSpeechBubble.style.top = center.y + "%";
          stage.appendChild(courseSpeechBubble);
        }
        if (type === "heart" || type === "star") activeShape = addDrawingShape(entry);
        if (type === "forwardPaint") {
          const layer = ensureCoursePaintLayer();
          const layerBounds = layer.getBoundingClientRect();
          const center = characterCenterPercent(layer);
          const line = document.createElementNS(svgNamespace, "line");
          line.setAttribute("x1", String(center.x));
          line.setAttribute("y1", String(center.y));
          line.setAttribute("x2", String(center.x));
          line.setAttribute("y2", String(center.y));
          line.setAttribute("stroke", "#5b5ce2");
          line.setAttribute("stroke-width", String(entry.thickness || 4));
          line.setAttribute("stroke-linecap", "round");
          line.setAttribute("vector-effect", "non-scaling-stroke");
          layer.appendChild(line);
          activeLine = { element: line, start: center, layerWidth: layerBounds.width, layerHeight: layerBounds.height };
        }
        preparedStep = step;
      }
      function finish() {
        running = false;
        canReset = true;
        if (courseSpeechBubble) courseSpeechBubble.remove();
        courseSpeechBubble = null;
        controls();
        if (!meetsRequirements) {
          invalidExecutions++;
          setChallengeMessage("El programa no cumple todos los requisitos. Revisa la lista: ¿qué te falta? Ajusta los bloques y vuelve a ejecutar.", "failed");
          return;
        }
        if (sequenceMustMatch && !matchesSequence) {
          invalidExecutions++;
          const feedback = item.kind === "error"
            ? item.diagnosticFeedback || "Observa qué ocurrió y prueba a cambiar el orden de un bloque."
            : "Tu personaje hizo algo distinto al reto. Mira lo que pasó y piensa qué bloque podrías cambiar.";
          setChallengeMessage("La ejecución no fue la esperada. " + feedback, "failed");
          return;
        }
        const destinationFailure = item.kind === "error" && !matchesSequence && item.diagnosticFeedback
          ? "La ejecución no fue la esperada. " + item.diagnosticFeedback
          : "Tu personaje no llegó a " + (item.targetName || "la meta") + ". Mira dónde terminó y piensa qué movimiento o giro lo acercaría.";
        if (item.targetPoint && sceneBounds) {
          const actorBounds = character.getBoundingClientRect();
          const actorX = actorBounds.left + actorBounds.width / 2;
          const actorY = actorBounds.bottom;
          const targetX = sceneLeft + item.targetPoint.x * sceneScale;
          const targetY = sceneTop + item.targetPoint.y * sceneScale;
          const distance = Math.hypot(actorX - targetX, actorY - targetY) / sceneScale;
          if (distance > (item.targetRadius || 30)) {
            invalidExecutions++;
            setChallengeMessage(destinationFailure, "failed");
            return;
          }
        }
        if (item.targetXRatio && sceneBounds) {
          const actorBounds = character.getBoundingClientRect();
          const actorX = actorBounds.left + actorBounds.width / 2;
          const targetX = sceneLeft + 800 * sceneScale * item.targetXRatio;
          const tolerance = 800 * sceneScale * (item.targetRadiusRatio || 0) + actorBounds.width / 2;
          if (Math.abs(actorX - targetX) > tolerance) {
            invalidExecutions++;
            setChallengeMessage(destinationFailure, "failed");
            return;
          }
        }
        setChallengeMessage("Tu personaje cumplió el reto. ¡Buen trabajo!", "success");
        completeMission(calculateStars());
        successTimer = window.setTimeout(function () {
          successTimer = null;
          showSuccess();
        }, 800);
      }
      function animate(now) {
        if (!running) return;
        if (step >= expected.length || expected[step].type === "stop") {
          finish();
          return;
        }
        const entry = expected[step];
        const type = entry.type;
        if (preparedStep !== step) prepareStep(entry, now);
        const stepDuration = type === "heart" || type === "star"
          ? Math.max(Number(entry.duration) || 0, 3) * 1000
          : entry.duration ? entry.duration * 1000 : 500;
        const movementDurationScale = stepDuration / (defaultParameters.forward.duration * 1000);
        const progress = Math.min(1, (now - stepStart) / stepDuration);
        const stageStyles = getComputedStyle(stage);
        const paddingLeft = parseFloat(stageStyles.paddingLeft) || 0;
        const paddingRight = parseFloat(stageStyles.paddingRight) || 0;
        const paddingTop = parseFloat(stageStyles.paddingTop) || 0;
        const paddingBottom = parseFloat(stageStyles.paddingBottom) || 0;
        const characterWidth = character.offsetWidth;
        const characterHeight = character.offsetHeight;
        const baseY = Math.max(0, (stage.clientHeight - characterHeight) / 2);
        const minX = -paddingLeft;
        const maxX = Math.max(minX, stage.clientWidth - paddingRight - characterWidth - paddingLeft);
        const minY = -baseY;
        const maxY = Math.max(minY, stage.clientHeight - paddingBottom - characterHeight - baseY);
        const radians = stepRotation * Math.PI / 180;
        const direction = type === "backward" ? -1 : 1;
        let targetX = stepX, targetY = stepY, targetRotation = stepRotation;
        if (type === "forward" || type === "backward" || type === "forwardPaint") {
          targetX = Math.max(minX, Math.min(maxX, stepX + Math.cos(radians) * forwardDistance * movementDurationScale * direction));
          targetY = Math.max(minY, Math.min(maxY, stepY + Math.sin(radians) * 70 * sceneScale * movementDurationScale * direction));
        }
        if (type === "right") targetRotation = stepRotation + (entry.degrees || 45);
        if (type === "left") targetRotation = stepRotation - (entry.degrees || 45);
        if (activeShape) {
          const shapeDistance = activeShape.length * progress;
          const shapePoint = activeShape.element.getPointAtLength(shapeDistance);
          const beforePoint = activeShape.element.getPointAtLength(Math.max(0, shapeDistance - .5));
          const afterPoint = activeShape.element.getPointAtLength(Math.min(activeShape.length, shapeDistance + .5));
          const deltaX = (shapePoint.x - activeShape.start.x) / 100 * activeShape.layerWidth;
          const deltaY = (shapePoint.y - activeShape.start.y) / 100 * activeShape.layerHeight;
          positionX = stepX + deltaX;
          positionY = stepY + deltaY;
          rotation = Math.atan2(
            (afterPoint.y - beforePoint.y) * stage.clientHeight,
            (afterPoint.x - beforePoint.x) * stage.clientWidth
          ) * 180 / Math.PI;
          activeShape.trailData += " L " + shapePoint.x + " " + shapePoint.y;
          activeShape.trail.setAttribute("d", activeShape.trailData);
          targetX = stepX;
          targetY = stepY;
          targetRotation = rotation;
        } else {
          positionX = stepX + (targetX - stepX) * progress;
          positionY = stepY + (targetY - stepY) * progress;
          rotation = stepRotation + (targetRotation - stepRotation) * progress;
        }
        character.style.transform = "translate(" + positionX + "px, " + positionY + "px) rotate(" + rotation + "deg)";
        if (activeLine) {
          const xDelta = (targetX - stepX) / activeLine.layerWidth * 100;
          const yDelta = (targetY - stepY) / activeLine.layerHeight * 100;
          activeLine.element.setAttribute("x2", String(activeLine.start.x + xDelta * progress));
          activeLine.element.setAttribute("y2", String(activeLine.start.y + yDelta * progress));
        }
        if (activeShape) activeShape.element.style.strokeDashoffset = String(activeShape.length * (1 - progress));
        if (progress < 1) {
          frame = requestAnimationFrame(animate);
          return;
        }
        positionX = targetX;
        positionY = targetY;
        rotation = targetRotation;
        step++;
        preparedStep = -1;
        if (step >= expected.length) {
          finish();
          return;
        }
        frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    });
    stopButton.addEventListener("click", function () {
      focusExecutionStage();
      if (!running) return;
      running = false;
      if (frame) cancelAnimationFrame(frame);
      if (courseSpeechBubble) courseSpeechBubble.remove();
      courseSpeechBubble = null;
      canReset = true;
      controls();
    });
    restartButton.addEventListener("click", function () {
      focusExecutionStage();
      if (running || !canReset) return;
      if (frame) cancelAnimationFrame(frame);
      positionCharacterAtStart(mission());
      clearCourseEffects();
      hideSuccess();
      running = false;
      hasExecuted = false;
      canReset = false;
      controls();
    });
    successReplay.addEventListener("click", function () { dismissSuccess(); loadMission(current); });
    successPrevious.addEventListener("click", function () { const items = moduleMissions(currentModule), position = items.indexOf(mission()); if (position > 0) { dismissSuccess(); loadMission(missions.indexOf(items[position - 1])); } });
    successClose.addEventListener("click", dismissSuccess);
    successScrim.addEventListener("click", dismissSuccess);
    if (stageExpandButton) {
      stageExpandButton.addEventListener("click", function () {
        if (running && stopButton) stopButton.click();
        setStageExpanded(!document.documentElement.classList.contains("lesson-stage-expanded"));
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && document.documentElement.classList.contains("lesson-stage-expanded")) {
          if (running && stopButton) stopButton.click();
          setStageExpanded(false);
        }
      });
    }
    successNext.addEventListener("click", function () { const items = moduleMissions(currentModule), position = items.indexOf(mission()); if (successNext.dataset.destination === "module") { dismissSuccess(); loadModule(currentModule + 1); return; } const next = position + 1 < items.length ? missions.indexOf(items[position + 1]) : -1; if (next >= 0 && isMissionUnlocked(next)) { dismissSuccess(); loadMission(next); } });
    previousMissionButton.addEventListener("click", function () { const items = moduleMissions(currentModule), position = items.indexOf(mission()); if (position > 0) loadMission(missions.indexOf(items[position - 1])); });
    nextMissionButton.addEventListener("click", function () { const items = moduleMissions(currentModule), position = items.indexOf(mission()), next = position + 1 < items.length ? missions.indexOf(items[position + 1]) : -1; if (next >= 0 && isMissionUnlocked(next)) loadMission(next); });
    resetProgressButton.addEventListener("click", function () {
      if (!window.confirm("¿Quieres borrar tu progreso del curso?")) return;
      if (frame) cancelAnimationFrame(frame);
      frame = null;
      running = false;
      canReset = false;
      completed.splice(0, completed.length);
      progress.missionStars = {};
      progress.stars = 0;
      progress.achievements = [];
      progress.lastModule = 1;
      saveProgress();
      hideSuccess();
      closeGuide();
      loadMission(0);
    });
    renderMissionList(); updateProgressDisplay(); loadMission(0); if (!selectedCourseCharacter()) openCharacterModal();
  }  const stage = document.getElementById("escenario");
  if (!stage) { initCourse(); return; }
  const selectedCharacter = function () { return state.characters.find(function (character) { return character.id === state.selectedId; }); };
  function hideCharacterMenu() {
    state.menuVisible = false;
    const menu = stage.querySelector(".stage-action-menu");
    if (menu) menu.remove();
    document.documentElement.classList.remove("mobile-program-open");
  }
  function setExecutionControls(running) {
    $("#execute-program").disabled = running;
    $("#stop-program").disabled = !running;
    $("#restart-program").disabled = running || !state.canReset;
  }
  function resetExecution(character) {
    state.running = false;
    if (state.run) {
      state.run.cancelled = true;
      Object.keys(state.run.frames).forEach(function (id) {
        if (state.run.frames[id]) cancelAnimationFrame(state.run.frames[id]);
      });
      Object.keys(state.run.speechTimers || {}).forEach(function (id) {
        clearTimeout(state.run.speechTimers[id]);
      });
      state.run = null;
    }
    stage.querySelectorAll(".speech-bubble").forEach(function (bubble) { bubble.remove(); });
    state.characters.forEach(function (item) {
      item.position = Object.assign({}, item.initialPosition);
      item.direction = item.initialDirection;
    });
    document.getElementById("paint-layer").innerHTML = "";
    setExecutionControls(false);
    renderCharacters();
  }

  function renderCharacters() {
    stage.querySelectorAll(".stage-character").forEach(function (element) { element.remove(); });
    state.characters.forEach(function (character) {
      const actor = document.createElement("button");
      actor.className = "stage-character" + (character.id === state.selectedId ? " is-selected" : "");
      actor.type = "button";
      actor.setAttribute("aria-label", character.name);
      actor.dataset.characterId = character.id;
      actor.style.left = character.position.x + "%";
      actor.style.top = character.position.y + "%";
      actor.classList.toggle("is-running", state.running);
      actor.innerHTML = "<img style=\"transform: rotate(" + character.direction + "deg)\" src=\"" + character.image + "\" alt=\"" + character.name + "\">";
      actor.addEventListener("click", function () { selectCharacter(character.id, true); });
      addDragBehavior(actor, character);
      stage.appendChild(actor);
    });
    $("#stage-counter").textContent = state.characters.length + (state.characters.length === 1 ? " personaje" : " personajes");
    const sequenceCharacter = $("#sequence-character");
    if (sequenceCharacter) sequenceCharacter.textContent = selectedCharacter() ? "Programando a " + selectedCharacter().name : "Selecciona un personaje";
    const deleteCharacterButton = $("#delete-character");
    if (deleteCharacterButton) deleteCharacterButton.disabled = !selectedCharacter() || state.running;
  }

  function addDragBehavior(actor, character) {
    let dragging = false;
    let grabOffsetX = 0;
    let grabOffsetY = 0;
    actor.addEventListener("pointerdown", function (event) {
      if (state.running) return;
      dragging = true;
      const actorBounds = actor.getBoundingClientRect();
      grabOffsetX = event.clientX - actorBounds.left;
      grabOffsetY = event.clientY - actorBounds.top;
      actor.setPointerCapture(event.pointerId);
      actor.classList.add("is-dragging");
      event.preventDefault();
    });
    actor.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      const bounds = stage.getBoundingClientRect();
      const stageWidth = stage.clientWidth;
      const stageHeight = stage.clientHeight;
      const left = event.clientX - bounds.left - stage.clientLeft - grabOffsetX;
      const top = event.clientY - bounds.top - stage.clientTop - grabOffsetY;
      const maxLeft = Math.max(0, stageWidth - actor.offsetWidth);
      const maxTop = Math.max(0, stageHeight - actor.offsetHeight);
      character.position.x = Math.max(0, Math.min(maxLeft, left)) / stageWidth * 100;
      character.position.y = Math.max(0, Math.min(maxTop, top)) / stageHeight * 100;
      character.initialPosition = { x: character.position.x, y: character.position.y };
      actor.style.left = character.position.x + "%";
      actor.style.top = character.position.y + "%";
      if (character.id === state.selectedId && state.menuVisible) updateStageMenuPosition(character);
    });
    actor.addEventListener("pointerup", function (event) {
      dragging = false;
      actor.classList.remove("is-dragging");
      actor.releasePointerCapture(event.pointerId);
    });
  }

  function selectCharacter(id, showMenu) {
    state.selectedId = id;
    renderCharacters();
    renderSequence();
    if (showMenu) {
      state.menuVisible = true;
      document.documentElement.classList.add("mobile-program-open");
      if (mobileSequenceMenuToggle) mobileSequenceMenuToggle.setAttribute("aria-expanded", "true");
      renderStageMenu();
    }
    $("#stage-status").textContent = "Programando a " + selectedCharacter().name;
  }

  function addCharacter(templateId, x, y) {
    const template = characterCatalog.find(function (item) { return item.id === templateId; });
    if (!template) return;
    const sameCharacters = state.characters.filter(function (item) { return item.templateId === template.id; });
    const character = Object.assign({}, template, { id: template.id + "-" + Date.now(), templateId: template.id, name: template.name + " " + (sameCharacters.length + 1), position: { x: x, y: y }, initialPosition: { x: x, y: y }, direction: 0, initialDirection: 0, actions: [] });
    state.characters.push(character);
    state.selectedId = character.id;
    renderCharacters();
    renderSequence();
    $("#stage-status").textContent = "Haz clic sobre " + character.name + " para agregar acciones";
  }

  function deleteSelectedCharacter() {
    const character = selectedCharacter();
    if (!character || state.running) return;
    state.characters = state.characters.filter(function (item) { return item.id !== character.id; });
    state.selectedId = state.characters.length ? state.characters[state.characters.length - 1].id : null;
    renderCharacters();
    renderSequence();
    $("#stage-status").textContent = state.selectedId
      ? "Programando a " + selectedCharacter().name
      : "Escenario vacío: arrastra un personaje para comenzar";
    $("#simulation-message").textContent = "Personaje eliminado.";
  }

  function renderStageMenu() {
    const character = selectedCharacter();
    if (!character) return;
    const currentMenu = stage.querySelector(".stage-action-menu");
    if (currentMenu) currentMenu.remove();
    const menu = document.createElement("div");
    menu.className = "stage-action-menu";
    menu.style.left = Math.min(73, Math.max(7, character.position.x + 7)) + "%";
    menu.style.top = Math.min(70, Math.max(7, character.position.y - 10)) + "%";
    menu.innerHTML = "<div class=\"stage-menu-header\"><strong>Acciones de " + character.name + "</strong><button class=\"delete-character-button\" type=\"button\" aria-label=\"Eliminar " + character.name + "\">\uD83D\uDDD1\uFE0F</button></div><div class=\"stage-menu-drop\" id=\"stage-menu-drop\">＋</div><div class=\"stage-menu-actions\"></div>";
    stage.appendChild(menu);
    menu.querySelector(".delete-character-button").addEventListener("click", function () {
      resetExecution(character);
      state.characters = state.characters.filter(function (item) { return item.id !== character.id; });
      state.selectedId = null;
      state.menuVisible = false;
      menu.remove();
      renderCharacters();
      renderSequence();
      $("#stage-status").textContent = "Personaje eliminado: arrastra otro para comenzar";
    });
    const drop = menu.querySelector(".stage-menu-drop");
    drop.addEventListener("dragover", function (event) { event.preventDefault(); drop.classList.add("is-over"); });
    drop.addEventListener("dragleave", function () { drop.classList.remove("is-over"); });
    drop.addEventListener("drop", function (event) {
      event.preventDefault();
      drop.classList.remove("is-over");
      const type = event.dataTransfer.getData("text/action");
      if (type) addAction(type);
    });
    renderStageMenuActions();
    updateStageMenuPosition(character);
  }

  function updateStageMenuPosition(character) {
    const menu = stage.querySelector(".stage-action-menu");
    if (!menu) return;
    menu.style.left = Math.min(73, Math.max(7, character.position.x + 7)) + "%";
    menu.style.top = Math.min(70, Math.max(7, character.position.y - 10)) + "%";
  }

  function renderStageMenuActions() {
    const character = selectedCharacter();
    const container = stage.querySelector(".stage-menu-actions");
    if (!character || !container) return;
    container.innerHTML = "";
    character.actions.forEach(function (entry, index) {
      const action = actionCatalog[entry.type];
      const item = document.createElement("div");
      item.className = "stage-menu-action";
      const parameters = [];
      if (action.duration) parameters.push("<label>Segundos <input class=\"action-parameter\" data-parameter=\"duration\" type=\"number\" min=\"0.1\" max=\"60\" step=\"0.1\" value=\"" + (entry.duration || 1) + "\"></label>");
      if (action.degrees) parameters.push("<label>Grados <input class=\"action-parameter\" data-parameter=\"degrees\" type=\"number\" min=\"1\" max=\"360\" step=\"1\" value=\"" + (entry.degrees || 90) + "\"></label>");
      if (action.thickness) parameters.push("<label>Grosor <input class=\"action-parameter\" data-parameter=\"thickness\" type=\"number\" min=\"1\" max=\"30\" step=\"1\" value=\"" + (entry.thickness || 4) + "\"></label>");
      if (entry.type === "loop") parameters.push("<label>Veces <input class=\"action-parameter\" data-parameter=\"repetitions\" type=\"number\" min=\"1\" max=\"99\" step=\"1\" value=\"" + (entry.repetitions || 2) + "\"></label>");
      const parameter = parameters.join("");
      item.innerHTML = "<span class=\"stage-menu-action-number\">" + (index + 1) + "</span><span class=\"stage-menu-action-icon block-" + action.color + "\">" + action.icon + "</span><span class=\"stage-menu-action-copy\"><strong>" + action.label + "</strong><small>" + action.detail + "</small>" + parameter + "</span><button type=\"button\" aria-label=\"Quitar " + action.label + "\">×</button>";
      item.querySelectorAll(".action-parameter").forEach(function (input) {
        input.addEventListener("change", function () {
          const value = input.dataset.parameter === "duration"
            ? Math.max(.1, Math.min(60, Number(input.value) || 1))
            : input.dataset.parameter === "degrees"
              ? Math.max(1, Math.min(360, Math.round(Number(input.value) || 90)))
            : input.dataset.parameter === "thickness"
              ? Math.max(1, Math.min(30, Math.round(Number(input.value) || 4)))
              : Math.max(1, Math.min(99, Math.round(Number(input.value) || 2)));
          entry[input.dataset.parameter] = value;
          input.value = value;
        });
      });
      item.querySelector("button").addEventListener("click", function () {
        character.actions.splice(index, 1);
        renderCharacters();
        renderSequence();
      });
      container.appendChild(item);
    });
  }

  function renderLibrary() {
    const container = $("#action-buttons");
    container.innerHTML = "";
    const categories = ["characters", "movement", "paint", "loops", "control", "programmed"];
    function completedCourseModule(module) {
      if (module === 0) return true;
      try {
        const progress = JSON.parse(localStorage.getItem("robobloques-course-progress") || "null") || {};
        const completed = Array.isArray(progress.completedMissions) ? progress.completedMissions : [];
        const start = module === 1 ? 0 : 5;
        return completed.filter(function (index) {
          return Number.isInteger(index) && index >= start && index < start + 5;
        }).length >= 5;
      } catch (error) {
        return false;
      }
    }
    const requiredModule = { characters: 0, movement: 1, paint: 2, loops: 2, control: 2, programmed: 2 };
    categories.forEach(function (tabName) {
      const unlocked = completedCourseModule(requiredModule[tabName]);
      const section = document.createElement("section");
      section.className = "library-section" + (unlocked && state.openTabs[tabName] ? " is-open" : "") + (unlocked ? "" : " is-locked");
      section.dataset.tab = tabName;
      const toggle = document.createElement("button");
      toggle.className = "library-section-toggle";
      toggle.type = "button";
      toggle.disabled = !unlocked;
      toggle.setAttribute("aria-expanded", unlocked && state.openTabs[tabName] ? "true" : "false");
      toggle.setAttribute("aria-disabled", String(!unlocked));
      toggle.innerHTML = "<span>" + ({ characters: "\uD83D\uDC65", movement: "\u2195\uFE0F", paint: "\uD83D\uDD8C\uFE0F", loops: "\uD83D\uDD01", control: "\u2699\uFE0F", programmed: "\uD83D\uDCAC" }[tabName]) + "</span><strong>" + ({ characters: "Personajes", movement: "Movimiento", paint: "Pintar", loops: "Bucles", control: "Control", programmed: "Programadas" }[tabName]) + "</strong>" + (unlocked ? "<b>\u2304</b>" : "<span class=\"library-lock-icon\" aria-hidden=\"true\">\uD83D\uDD12</span>");
      toggle.addEventListener("click", function (event) {
        event.stopPropagation();
        if (!unlocked) return;
        state.openTabs[tabName] = !state.openTabs[tabName];
        state.activeTab = tabName;
        renderLibrary();
      });
      section.appendChild(toggle);
      const content = document.createElement("div");
      content.className = "library-section-content";
      if (tabName === "characters") {
      characterCatalog.forEach(function (template) {
        const item = document.createElement("button");
        item.className = "character-item character-template";
        item.type = "button";
        item.draggable = true;
        let touchMoved = false;
        item.innerHTML = "<img src=\"" + template.image + "\" alt=\"\"><span><strong>" + template.name + "</strong><small>Arrastra o toca para agregar</small></span><b>＋</b>";
        item.addEventListener("dragstart", function (event) {
          event.dataTransfer.setData("text/character", template.id);
          event.dataTransfer.effectAllowed = "copy";
        });
        item.addEventListener("click", function () {
          if (item.dataset.touchHandled === "true") {
            delete item.dataset.touchHandled;
            return;
          }
          addCharacter(template.id, 22 + (state.characters.length % 3) * 25, 34 + (state.characters.length % 2) * 25);
        });
        item.addEventListener("pointerdown", function (event) {
          if (event.pointerType !== "mouse") touchMoved = false;
        });
        item.addEventListener("pointermove", function (event) {
          if (event.pointerType !== "mouse") touchMoved = true;
        });
        item.addEventListener("pointerup", function (event) {
          if (event.pointerType !== "mouse" && !touchMoved) {
            item.dataset.touchHandled = "true";
            addCharacter(template.id, 22 + (state.characters.length % 3) * 25, 34 + (state.characters.length % 2) * 25);
          }
        });
        addTouchDrag(item, function (event) {
          const target = document.elementFromPoint(event.clientX, event.clientY);
          if (!target || !target.closest("#escenario")) return;
          const bounds = stage.getBoundingClientRect();
          addCharacter(template.id, Math.max(7, Math.min(93, ((event.clientX - bounds.left) / bounds.width) * 100)), Math.max(12, Math.min(86, ((event.clientY - bounds.top) / bounds.height) * 100)));
        });
        content.appendChild(item);
      });
      } else tabs[tabName].forEach(function (type) {
      const action = actionCatalog[type];
      const button = document.createElement("button");
      button.className = "action-button block-" + action.color + (action.container ? " is-container" : "");
      button.type = "button";
      button.draggable = true;
      button.innerHTML = "<span>" + action.icon + "</span><strong>" + action.label + "</strong>";
      button.addEventListener("dragstart", function (event) { event.dataTransfer.setData("text/action", type); event.dataTransfer.effectAllowed = "copy"; });
      button.addEventListener("click", function (event) {
        event.stopPropagation();
        if (button.dataset.touchDragged === "true") {
          delete button.dataset.touchDragged;
          return;
        }
        if (state.touchTargetCollection) {
          addActionToCollection(type, state.touchTargetCollection);
          state.touchTargetCollection = null;
        } else {
          addAction(type);
        }
        $("#simulation-message").textContent = "Bloque " + action.label + " agregado a " + (selectedCharacter() ? selectedCharacter().name : "la secuencia") + ".";
      });
      content.appendChild(button);
    });
      section.appendChild(content);
      container.appendChild(section);
    });
  }

  function addTouchDrag(element, onDrop) {
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let pointerId = null;
    function moveDrag(event) {
      if (event.pointerId !== pointerId) return;
      if (Math.hypot(event.clientX - startX, event.clientY - startY) > 8) {
        dragging = true;
        event.preventDefault();
      }
    }
    function finishDrag(event) {
      if (event.pointerId !== pointerId) return;
      document.removeEventListener("pointermove", moveDrag);
      document.removeEventListener("pointerup", finishDrag);
      document.removeEventListener("pointercancel", finishDrag);
      if (dragging) {
        element.dataset.touchDragged = "true";
        onDrop(event);
        event.preventDefault();
      }
      dragging = false;
      pointerId = null;
    }
    element.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse") return;
      if (event.target.closest("button, input")) return;
      startX = event.clientX;
      startY = event.clientY;
      dragging = false;
      pointerId = event.pointerId;
      document.addEventListener("pointermove", moveDrag, { passive: false });
      document.addEventListener("pointerup", finishDrag, { passive: false });
      document.addEventListener("pointercancel", finishDrag, { passive: false });
    });
  }

  function addActionToCollection(type, collection) {
    const character = selectedCharacter();
    if (!character || state.running || !actionCatalog[type] || !collection) return;
    const entry = { type: type, children: [] };
    if (actionCatalog[type].duration) entry.duration = 1;
    if (actionCatalog[type].degrees) entry.degrees = 90;
    if (type === "forwardPaint") entry.thickness = 4;
    if (type === "loop") entry.repetitions = 2;
    if (type === "say") entry.message = "";
    if (type === "say") entry.duration = 2;
    if (type === "heart") { entry.size = 18; entry.thickness = 4; }
    if (type === "star") { entry.size = 18; entry.thickness = 4; }
    collection.push(entry);
    renderCharacters();
    renderSequence();
    $("#simulation-message").textContent = "Bloque " + actionCatalog[type].label + " agregado dentro del bloque.";
  }

  function addAction(type, parent) {
    const character = selectedCharacter();
    if (!character || state.running || !actionCatalog[type]) return;
    const entry = { type: type, children: [] };
    if (actionCatalog[type].duration) entry.duration = 1;
    if (actionCatalog[type].degrees) entry.degrees = 90;
    if (type === "forwardPaint") entry.thickness = 4;
    if (type === "loop") entry.repetitions = 2;
    if (type === "say") entry.message = "";
    if (type === "say") entry.duration = 2;
    if (type === "heart") { entry.size = 18; entry.thickness = 4; }
    if (type === "star") { entry.size = 18; entry.thickness = 4; }
    (parent ? parent.children : character.actions).push(entry);
    renderCharacters();
    renderSequence();
  }

  function containsCollection(entry, collection) {
    if (entry.children === collection) return true;
    return entry.children.some(function (child) { return containsCollection(child, collection); });
  }

  function moveSequenceEntry(entry, sourceCollection, targetCollection, targetIndex) {
    if (!entry || !sourceCollection || !targetCollection || containsCollection(entry, targetCollection)) return;
    const sourceIndex = sourceCollection.indexOf(entry);
    if (sourceIndex === -1) return;
    sourceCollection.splice(sourceIndex, 1);
    if (sourceCollection === targetCollection && sourceIndex < targetIndex) targetIndex -= 1;
    targetCollection.splice(Math.max(0, Math.min(targetIndex, targetCollection.length)), 0, entry);
    state.touchSelectedSequence = null;
    renderCharacters();
    renderSequence();
  }

  function prepareSequenceDrop(targetCollection, targetIndex, event) {
    const sequenceType = event.dataTransfer.getData("text/sequence");
    if (sequenceType === "move" && state.draggedSequence) {
      event.preventDefault();
      event.stopPropagation();
      moveSequenceEntry(state.draggedSequence.entry, state.draggedSequence.collection, targetCollection, targetIndex);
      state.draggedSequence = null;
      return true;
    }
    const type = event.dataTransfer.getData("text/action");
    if (type && actionCatalog[type]) {
      event.preventDefault();
      event.stopPropagation();
      const entry = { type: type, children: [] };
      if (actionCatalog[type].duration) entry.duration = 1;
      if (actionCatalog[type].degrees) entry.degrees = 90;
      if (type === "forwardPaint") entry.thickness = 4;
      if (type === "loop") entry.repetitions = 2;
      if (type === "say") entry.message = "";
      if (type === "say") entry.duration = 2;
      if (type === "heart") { entry.size = 18; entry.thickness = 4; }
      if (type === "star") { entry.size = 18; entry.thickness = 4; }
      targetCollection.splice(Math.max(0, Math.min(targetIndex, targetCollection.length)), 0, entry);
      renderCharacters();
      renderSequence();
      return true;
    }
    return false;
  }

  function renderSequence() {
    const character = selectedCharacter();
    const sequence = $("#sequence");
    const mobileSequenceInteraction = window.matchMedia("(max-width: 700px), (orientation: landscape) and (max-height: 700px)").matches;
    renderStageMenuActions();
    if (!sequence) return;
    sequence.innerHTML = "";
    sequence.classList.remove("is-empty");
    if (!character) {
      sequence.classList.add("is-empty");
      sequence.innerHTML = "<div class=\"sequence-empty\"><span>\uD83E\uDDE9</span><strong>Arrastra un personaje al escenario</strong><small>" + (mobileSequenceInteraction ? "Después toca los bloques y las posiciones para ordenarlos." : "Después podrás arrastrar bloques a esta secuencia.") + "</small></div>";
      return;
    }
    if (!character.actions.length) {
      sequence.classList.add("is-empty");
      sequence.innerHTML = "<div class=\"sequence-empty\"><span>🎯</span><strong>La secuencia de " + character.name + " está vacía</strong><small>" + (mobileSequenceInteraction ? "Toca un bloque en la biblioteca para agregarlo." : "Arrastra un bloque desde la biblioteca hacia esta zona.") + "</small></div>";
      return;
    }
    character.actions.forEach(function (entry, index) {
      sequence.appendChild(createSequenceInsertZone(character.actions, index));
      sequence.appendChild(createSequenceItem(entry, character.actions, index));
    });
    sequence.appendChild(createSequenceInsertZone(character.actions, character.actions.length));
  }

  function createSequenceInsertZone(collection, index) {
    const zone = document.createElement("div");
    zone.className = "sequence-insert-zone";
    zone.sequenceCollection = collection;
    zone.sequenceIndex = index;
    zone.setAttribute("aria-label", "Soltar acción aquí");
    zone.addEventListener("dragover", function (event) {
      if (event.dataTransfer.types.indexOf("text/sequence") !== -1 || event.dataTransfer.types.indexOf("text/action") !== -1) {
        event.preventDefault();
        event.stopPropagation();
        zone.classList.add("is-over");
      }
    });
    zone.addEventListener("dragleave", function () { zone.classList.remove("is-over"); });
    zone.addEventListener("drop", function (event) {
      zone.classList.remove("is-over");
      prepareSequenceDrop(collection, index, event);
    });
    zone.addEventListener("click", function (event) {
      if (!state.touchSelectedSequence) return;
      event.stopPropagation();
      moveSequenceEntry(state.touchSelectedSequence.entry, state.touchSelectedSequence.collection, collection, index);
    });
    return zone;
  }

  function createSequenceItem(entry, collection, index) {
    const action = actionCatalog[entry.type];
    const row = document.createElement("div");
    const mobileSequenceInteraction = window.matchMedia("(max-width: 700px), (orientation: landscape) and (max-height: 700px)").matches;
    row.className = "sequence-item" + (action.container ? " sequence-container" : "");
    row.draggable = !mobileSequenceInteraction;
    row.addEventListener("dragstart", function (event) {
      event.stopPropagation();
      state.draggedSequence = { entry: entry, collection: collection };
      event.dataTransfer.setData("text/sequence", "move");
      event.dataTransfer.effectAllowed = "move";
      row.classList.add("is-dragging");
    });
    row.addEventListener("dragend", function (event) {
      event.stopPropagation();
      state.draggedSequence = null;
      row.classList.remove("is-dragging");
    });
    row.addEventListener("dragover", function (event) {
      if (event.dataTransfer.types.indexOf("text/sequence") !== -1 || event.dataTransfer.types.indexOf("text/action") !== -1) {
        event.preventDefault();
        event.stopPropagation();
        row.classList.add("is-drop-target");
      }
    });
    row.addEventListener("dragleave", function (event) {
      if (!row.contains(event.relatedTarget)) row.classList.remove("is-drop-target");
    });
    row.addEventListener("drop", function (event) {
      row.classList.remove("is-drop-target");
      const bounds = row.getBoundingClientRect();
      const targetIndex = collection.indexOf(entry) + (event.clientY >= bounds.top + bounds.height / 2 ? 1 : 0);
      prepareSequenceDrop(collection, targetIndex, event);
    });
    row.addEventListener("pointerup", function (event) {
      if (event.pointerType !== "mouse" && !event.target.closest("button, input, .nested-drop-zone")) {
        if (event.target.closest(".sequence-item") !== row) return;
        if (state.touchSelectedSequence && state.touchSelectedSequence.entry !== entry) {
          const bounds = row.getBoundingClientRect();
          const targetIndex = collection.indexOf(entry) + (event.clientY >= bounds.top + bounds.height / 2 ? 1 : 0);
          event.stopPropagation();
          moveSequenceEntry(state.touchSelectedSequence.entry, state.touchSelectedSequence.collection, collection, targetIndex);
          return;
        }
        state.touchSelectedSequence = { entry: entry, collection: collection };
        document.querySelectorAll(".sequence-item.is-touch-selected").forEach(function (item) {
          item.classList.remove("is-touch-selected");
        });
        row.classList.add("is-touch-selected");
        $("#simulation-message").textContent = "Bloque seleccionado. Toca una posición o un bloque contenedor para moverlo.";
      }
    });
    row.innerHTML = "<span class=\"sequence-number\">" + (index + 1) + "</span><span class=\"sequence-icon block-" + action.color + "\">" + action.icon + "</span><div class=\"sequence-item-copy\"><strong>" + action.label + "</strong><small>" + action.detail + "</small></div><button type=\"button\" aria-label=\"Quitar " + action.label + "\">×</button>";
    const copy = row.querySelector(".sequence-item-copy");
    const parameters = [];
    if (action.duration) parameters.push(["Segundos", "duration", "number", ".1", "60", ".1", entry.duration || 1]);
    if (action.degrees) parameters.push(["Grados", "degrees", "number", "1", "360", "1", entry.degrees || 90]);
    if (action.thickness) parameters.push(["Grosor", "thickness", "number", "1", "30", "1", entry.thickness || 4]);
    if (entry.type === "loop") parameters.push(["Veces", "repetitions", "number", "1", "99", "1", entry.repetitions || 2]);
    if (entry.type === "heart" || entry.type === "star") parameters.push(["Tamaño", "size", "number", "6", "35", "1", entry.size || 18]);
    if (parameters.length) {
      const controls = document.createElement("div");
      controls.className = "sequence-parameters";
      parameters.forEach(function (parameter) {
        const label = document.createElement("label");
        label.textContent = parameter[0];
        const input = document.createElement("input");
        input.className = "sequence-parameter";
        input.type = parameter[2];
        input.min = parameter[3];
        input.max = parameter[4];
        input.step = parameter[5];
        input.value = parameter[6];
        input.setAttribute("aria-label", parameter[0]);
        input.addEventListener("change", function () {
          const raw = Number(input.value);
          const value = parameter[1] === "duration"
            ? Math.max(.1, Math.min(60, raw || 1))
            : parameter[1] === "degrees"
              ? Math.max(1, Math.min(360, Math.round(raw || 90)))
              : parameter[1] === "thickness"
                ? Math.max(1, Math.min(30, Math.round(raw || 4)))
                : parameter[1] === "size"
                  ? Math.max(6, Math.min(35, Math.round(raw || 18)))
                : Math.max(1, Math.min(99, Math.round(raw || 2)));
          entry[parameter[1]] = value;
          input.value = value;
        });
        label.appendChild(input);
        controls.appendChild(label);
      });
      copy.appendChild(controls);
    }
    if (entry.type === "say") {
      const controls = document.createElement("div");
      controls.className = "sequence-parameters";
      const label = document.createElement("label");
      label.textContent = "Texto";
      const input = document.createElement("input");
      input.className = "sequence-parameter sequence-text-parameter";
      input.type = "text";
      input.maxLength = 120;
      input.value = String(entry.message || "").slice(0, 120);
      input.placeholder = "Escribe un mensaje";
      input.setAttribute("aria-label", "Texto");
      input.addEventListener("input", function () {
        entry.message = input.value.slice(0, 120);
        input.value = entry.message;
      });
      label.appendChild(input);
      controls.appendChild(label);
      copy.appendChild(controls);
    }
    row.querySelector("button").addEventListener("click", function () { collection.splice(index, 1); renderCharacters(); renderSequence(); });
    if (action.container) {
      const inner = document.createElement("div");
      inner.className = "nested-drop-zone";
      inner.sequenceCollection = entry.children;
      inner.innerHTML = "<span>" + (mobileSequenceInteraction ? "Toca aquí para mover bloques dentro" : "Arrastra acciones dentro de este bloque") + "</span>";
      inner.addEventListener("click", function (event) {
        if (event.target.closest(".sequence-insert-zone, .sequence-item")) return;
        if (state.touchSelectedSequence) {
          const selected = state.touchSelectedSequence;
          moveSequenceEntry(selected.entry, selected.collection, entry.children, entry.children.length);
          return;
        }
        state.touchTargetCollection = entry.children;
        inner.classList.add("is-selected");
        $("#simulation-message").textContent = "Zona interna seleccionada. Toca un bloque para agregarlo aquí.";
      });
      inner.addEventListener("dragover", function (event) {
        if (event.dataTransfer.types.indexOf("text/sequence") !== -1 || event.dataTransfer.types.indexOf("text/action") !== -1) {
          event.preventDefault();
          event.stopPropagation();
          inner.classList.add("is-over");
        }
      });
      inner.addEventListener("dragleave", function () { inner.classList.remove("is-over"); });
      inner.addEventListener("drop", function (event) {
        inner.classList.remove("is-over");
        prepareSequenceDrop(entry.children, entry.children.length, event);
      });
      entry.children.forEach(function (child, childIndex) {
        inner.appendChild(createSequenceInsertZone(entry.children, childIndex));
        inner.appendChild(createSequenceItem(child, entry.children, childIndex));
      });
      inner.appendChild(createSequenceInsertZone(entry.children, entry.children.length));
      row.appendChild(inner);
    }
    return row;
  }

  stage.addEventListener("dragover", function (event) { if (event.dataTransfer.types.indexOf("text/character") !== -1) { event.preventDefault(); stage.classList.add("is-over"); } });
  stage.addEventListener("dragleave", function () { stage.classList.remove("is-over"); });
  stage.addEventListener("drop", function (event) {
    event.preventDefault();
    stage.classList.remove("is-over");
    const templateId = event.dataTransfer.getData("text/character");
    if (!templateId) return;
    const bounds = stage.getBoundingClientRect();
    addCharacter(templateId, Math.max(7, Math.min(93, ((event.clientX - bounds.left) / bounds.width) * 100)), Math.max(12, Math.min(86, ((event.clientY - bounds.top) / bounds.height) * 100)));
  });
  $("#sequence").addEventListener("dragover", function (event) {
    if (event.dataTransfer.types.indexOf("text/action") !== -1 || event.dataTransfer.types.indexOf("text/sequence") !== -1) event.preventDefault();
  });
  $("#sequence").addEventListener("drop", function (event) {
    prepareSequenceDrop(selectedCharacter() ? selectedCharacter().actions : [], selectedCharacter() ? selectedCharacter().actions.length : 0, event);
  });
  document.addEventListener("click", function (event) {
    if (window.innerWidth > 700 && window.innerHeight > 700 &&
        !event.target.closest("#escenario") &&
        !event.target.closest(".stage-action-menu") &&
        !event.target.closest(".stage-character")) hideCharacterMenu();
  });
  $("#execute-program").addEventListener("click", function () {
    hideCharacterMenu();
    const programmedCharacters = state.characters.filter(function (character) { return character.actions.length; });
    if (!programmedCharacters.length) { $("#simulation-message").textContent = "Agrega acciones antes de ejecutar."; return; }
    if (state.running) resetExecution();
    state.canReset = false;
    document.getElementById("paint-layer").innerHTML = "";
    state.characters.forEach(function (character) {
      character.position = Object.assign({}, character.initialPosition);
      character.direction = character.initialDirection;
    });
    state.running = true;
    state.run = { cancelled: false, remaining: programmedCharacters.length, frames: {}, speechTimers: {}, finished: {} };
    setExecutionControls(true);
    renderCharacters();
    function flatten(entries, actions) {
      entries.forEach(function (entry) {
        if (entry.type === "loop") {
          for (let count = 0; count < (entry.repetitions || 2); count += 1) flatten(entry.children, actions);
        } else actions.push(entry);
      });
    }
    function finishCharacter(character, stoppedByBlock) {
      if (!state.run || state.run.finished[character.id]) return;
      state.run.finished[character.id] = true;
      state.run.remaining -= 1;
      if (state.run.remaining === 0) {
        state.running = false;
        state.run = null;
        state.canReset = true;
        setExecutionControls(false);
        renderCharacters();
        $("#simulation-message").textContent = stoppedByBlock
          ? "\u23F9\uFE0F Un programa terminó con el bloque Detener."
          : "\u2705 Todos los programas terminaron.";
      }
    }
    function startCharacter(character) {
      const actions = [];
      flatten(character.actions, actions);
      let index = 0;
      function step() {
        if (!state.running || !state.run || state.run.cancelled) return;
        const entry = actions[index];
        if (!entry) {
          finishCharacter(character, false);
          return;
        }
        if (entry.type === "stop") {
          finishCharacter(character, true);
          return;
        }
        if (entry.type === "say") {
          animateSpeech(character, entry, state.run);
          index += 1;
          step();
          return;
        }
        if (entry.type === "heart" || entry.type === "star") {
          animateShape(character, entry, function () {
            index += 1;
            step();
          }, state.run);
          return;
        }
        animateAction(entry, character, function () {
          index += 1;
          step();
        }, state.run);
      }
      step();
    }
    $("#simulation-message").textContent = "\u2728 Ejecutando todos los personajes...";
    programmedCharacters.forEach(startCharacter);
  });
  $("#stop-program").addEventListener("click", function () {
    hideCharacterMenu();
    state.running = false;
    if (state.run) {
      state.run.cancelled = true;
      Object.keys(state.run.frames).forEach(function (id) {
        if (state.run.frames[id]) cancelAnimationFrame(state.run.frames[id]);
      });
      Object.keys(state.run.speechTimers || {}).forEach(function (id) {
        clearTimeout(state.run.speechTimers[id]);
      });
      state.run = null;
    }
    state.canReset = true;
    setExecutionControls(false);
    renderCharacters();
    $("#simulation-message").textContent = "\u23F9\uFE0F Simulación detenida.";
  });
  $("#restart-program").addEventListener("click", function () {
    if (state.running || !state.canReset) return;
    resetExecution();
    state.canReset = false;
    setExecutionControls(false);
    $("#simulation-message").textContent = "\u21BB Personajes reiniciados.";
  });
  function updateCharacterVisual(character) {
    const actor = stage.querySelector("[data-character-id=\"" + character.id + "\"]");
    if (!actor) return;
    actor.style.left = character.position.x + "%";
    actor.style.top = character.position.y + "%";
    const image = actor.querySelector("img");
    if (image) image.style.transform = "rotate(" + character.direction + "deg)";
    updateSpeechBubblePosition(character);
    if (state.menuVisible && character.id === state.selectedId) updateStageMenuPosition(character);
  }

  function updateSpeechBubblePosition(character) {
    const bubble = stage.querySelector(".speech-bubble[data-character-id=\"" + character.id + "\"]");
    const actor = stage.querySelector("[data-character-id=\"" + character.id + "\"]");
    if (!bubble || !actor) return;
    const anchorX = (character.position.x + 5) / 100 * stage.clientWidth;
    const anchorY = (character.position.y - 4) / 100 * stage.clientHeight;
    const horizontalInset = 12;
    const left = Math.max(horizontalInset, Math.min(
      stage.clientWidth - bubble.offsetWidth - horizontalInset,
      anchorX - bubble.offsetWidth * .1
    ));
    bubble.style.left = Math.max(0, left) + "px";
    if (anchorY < bubble.offsetHeight + 8) {
      bubble.style.top = Math.min(stage.clientHeight - 8, anchorY + 8) + "px";
      bubble.style.transform = "translate(0, 0)";
    } else {
      bubble.style.top = anchorY + "px";
      bubble.style.transform = "translate(0, -100%)";
    }
  }

  function animateSpeech(character, entry, run) {
    if (run.speechTimers[character.id]) {
      clearTimeout(run.speechTimers[character.id]);
      delete run.speechTimers[character.id];
    }
    const previousBubble = stage.querySelector(".speech-bubble[data-character-id=\"" + character.id + "\"]");
    if (previousBubble) previousBubble.remove();
    const bubble = document.createElement("div");
    bubble.className = "speech-bubble";
    bubble.dataset.characterId = character.id;
    bubble.textContent = String(entry.message || "¡Hola!").slice(0, 120);
    stage.appendChild(bubble);
    updateSpeechBubblePosition(character);
    const duration = Math.max(.5, Math.min(60, Number(entry.duration) || 2)) * 1000;
    const timerId = setTimeout(function () {
      bubble.remove();
      delete run.speechTimers[character.id];
    }, duration);
    run.speechTimers[character.id] = timerId;
  }

  function normalizeDirection(direction) {
    return ((direction % 360) + 360) % 360;
  }

  function animateAction(entry, character, done, run) {
    const isTurn = entry.type === "left" || entry.type === "right";
    const isMovement = entry.type === "forward" || entry.type === "backward" || entry.type === "forwardPaint";
    const turnDegrees = Math.max(1, Math.min(360, Number(entry.degrees) || 90));
    const movementDuration = Math.max(0.08, Number(entry.duration) || 0.5) * 1000;
    const duration = isTurn
      ? Math.max(180, Math.min(700, turnDegrees * 2.5))
      : movementDuration;
    const start = performance.now();
    const startX = character.position.x;
    const startY = character.position.y;
    const startDirection = character.direction || 0;
    const radians = startDirection * Math.PI / 180;
    const configuredSeconds = Math.max(0.08, Number(entry.duration) || 0.5);
    const distancePerSecond = 5;
    const distance = (entry.type === "backward" ? -1 : 1) * distancePerSecond * configuredSeconds;
    const actor = stage.querySelector("[data-character-id=\"" + character.id + "\"]");
    const limits = actor
      ? { maxX: Math.max(0, stage.clientWidth - actor.offsetWidth) / stage.clientWidth * 100, maxY: Math.max(0, stage.clientHeight - actor.offsetHeight) / stage.clientHeight * 100 }
      : { maxX: 100, maxY: 100 };
    const targetX = isMovement ? Math.max(0, Math.min(limits.maxX, startX + Math.cos(radians) * distance)) : startX;
    const targetY = isMovement ? Math.max(0, Math.min(limits.maxY, startY + Math.sin(radians) * distance)) : startY;
    const rotation = entry.type === "left" ? -turnDegrees : entry.type === "right" ? turnDegrees : 0;
    const paintCenter = entry.type === "forwardPaint" ? getCharacterCenter(character) : null;
    const paintLine = entry.type === "forwardPaint" ? createPaintLine(paintCenter, entry.thickness || 4) : null;
    const paintStartX = paintCenter ? paintCenter.x : character.position.x;
    const paintStartY = paintCenter ? paintCenter.y : character.position.y;
    const movementDeltaX = targetX - startX;
    const movementDeltaY = targetY - startY;
    const paintEndX = paintCenter ? paintStartX + movementDeltaX : paintStartX;
    const paintEndY = paintCenter ? paintStartY + movementDeltaY : paintStartY;
    function frame(now) {
      if (!state.running || !run || run.cancelled) return;
      const progress = Math.min(1, (now - start) / duration);
      character.position.x = startX + (targetX - startX) * progress;
      character.position.y = startY + (targetY - startY) * progress;
      character.direction = normalizeDirection(startDirection + rotation * progress);
      if (paintLine && isMovement) {
        // El trazo acompaña al desplazamiento; no tiene una duración propia.
        paintLine.setAttribute("x2", String(paintStartX + (paintEndX - paintStartX) * progress));
        paintLine.setAttribute("y2", String(paintStartY + (paintEndY - paintStartY) * progress));
      }
      updateCharacterVisual(character);
      if (progress < 1) {
        run.frames[character.id] = requestAnimationFrame(frame);
      }
      else done();
    }
    run.frames[character.id] = requestAnimationFrame(frame);
  }

  function animateShape(character, entry, done, run) {
    const size = Math.max(6, Math.min(35, Number(entry.size) || 18));
    const thickness = Math.max(1, Math.min(30, Number(entry.thickness) || 4));
    const center = getCharacterCenter(character);
    const points = [];
    if (entry.type === "heart") {
      const pointCount = 24;
      for (let index = 0; index <= pointCount; index += 1) {
        const angle = Math.PI * 2 - (Math.PI * 2 * index / pointCount);
        const x = 16 * Math.pow(Math.sin(angle), 3);
        const y = -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
        points.push({ x: center.x + x * size / 32, y: center.y + y * size / 32 });
      }
    } else {
      const pointCount = 10;
      for (let index = 0; index < pointCount; index += 1) {
        const angle = -Math.PI / 2 + Math.PI * index / 5;
        const radius = index % 2 === 0 ? size / 2 : size * .225;
        points.push({ x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius });
      }
      points.push({ x: points[0].x, y: points[0].y });
    }
    const origin = points[0];
    const offsetX = center.x - origin.x;
    const offsetY = center.y - origin.y;
    points.forEach(function (point) {
      point.x += offsetX;
      point.y += offsetY;
    });
    let segmentIndex = 0;
    function drawSegment() {
      if (!state.running || !run || run.cancelled) return;
      if (segmentIndex >= points.length - 1) {
        done();
        return;
      }
      const start = points[segmentIndex];
      const end = points[segmentIndex + 1];
      const deltaX = end.x - start.x;
      const deltaY = end.y - start.y;
      const distance = Math.hypot(deltaX, deltaY);
      const targetDirection = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
      const startDirection = character.direction || 0;
      const line = createPaintLine(start, thickness);
      const startTime = performance.now();
      const duration = Math.max(90, distance * 35);
      function frame(now) {
        if (!state.running || !run || run.cancelled) return;
        const progress = Math.min(1, (now - startTime) / duration);
        character.position.x = start.x + deltaX * progress;
        character.position.y = start.y + deltaY * progress;
        character.direction = normalizeDirection(startDirection + (targetDirection - startDirection) * progress);
        line.setAttribute("x2", String(character.position.x));
        line.setAttribute("y2", String(character.position.y));
        updateCharacterVisual(character);
        if (progress < 1) {
          run.frames[character.id] = requestAnimationFrame(frame);
        } else {
          character.position.x = end.x;
          character.position.y = end.y;
          line.setAttribute("x2", String(end.x));
          line.setAttribute("y2", String(end.y));
          segmentIndex += 1;
          drawSegment();
        }
      }
      run.frames[character.id] = requestAnimationFrame(frame);
    }
    drawSegment();
  }

  function getCharacterCenter(character) {
    const actor = stage.querySelector("[data-character-id=\"" + character.id + "\"]");
    const bounds = stage.getBoundingClientRect();
    if (!actor) return { x: character.position.x, y: character.position.y };
    const actorBounds = actor.getBoundingClientRect();
    return {
      x: ((actorBounds.left + actorBounds.width / 2 - bounds.left - stage.clientLeft) / stage.clientWidth) * 100,
      y: ((actorBounds.top + actorBounds.height / 2 - bounds.top - stage.clientTop) / stage.clientHeight) * 100
    };
  }

  function createPaintLine(center, thickness) {
    const layer = document.getElementById("paint-layer");
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(center.x));
    line.setAttribute("y1", String(center.y));
    line.setAttribute("x2", String(center.x));
    line.setAttribute("y2", String(center.y));
    line.setAttribute("stroke", "#5b5ce2");
    line.setAttribute("stroke-width", String(thickness));
    line.setAttribute("vector-effect", "non-scaling-stroke");
    line.setAttribute("class", "paint-stroke");
    line.setAttribute("stroke-linecap", "round");
    layer.appendChild(line);
    return line;
  }
  $("#delete-character").addEventListener("click", deleteSelectedCharacter);
  const mobileBlockMenuToggle = $("#mobile-block-menu-toggle");
  const mobileSequenceMenuToggle = $("#mobile-sequence-menu-toggle");
  const mobileNavigationToggle = $("#mobile-navigation-toggle");
  const mobileNavigationClose = $("#mobile-navigation-close");
  const mobileLibraryClose = $("#mobile-library-close");
  const mobileExecutionToggle = $("#mobile-execution-toggle");
  const mobileSequenceClose = $("#mobile-sequence-close");
  function updateExecutionToggle(isOpen) {
    if (!mobileExecutionToggle) return;
    mobileExecutionToggle.setAttribute("aria-expanded", String(isOpen));
    mobileExecutionToggle.setAttribute("aria-label", isOpen ? "Cerrar controles de ejecución" : "Abrir controles de ejecución");
  }
  if (mobileNavigationToggle) {
    mobileNavigationToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      const isOpen = document.documentElement.classList.toggle("mobile-navigation-open");
      mobileNavigationToggle.querySelector("[aria-hidden='true']").textContent = isOpen ? "×" : "⌂";
      mobileNavigationToggle.setAttribute("aria-expanded", String(isOpen));
      mobileNavigationToggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
      if (isOpen) {
        document.documentElement.classList.remove("mobile-blocks-open", "mobile-program-open");
        if (mobileBlockMenuToggle) mobileBlockMenuToggle.setAttribute("aria-expanded", "false");
        if (mobileSequenceMenuToggle) mobileSequenceMenuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }
  if (mobileNavigationClose) {
    mobileNavigationClose.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      document.documentElement.classList.remove("mobile-navigation-open");
      mobileNavigationClose.blur();
      if (mobileNavigationToggle) {
        mobileNavigationToggle.querySelector("[aria-hidden='true']").textContent = "⌂";
        mobileNavigationToggle.setAttribute("aria-expanded", "false");
        mobileNavigationToggle.setAttribute("aria-label", "Abrir menú de navegación");
      }
    });
  }
  if (mobileBlockMenuToggle) {
    mobileBlockMenuToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      const isOpen = document.documentElement.classList.toggle("mobile-blocks-open");
      if (isOpen) {
        document.documentElement.classList.remove("mobile-execution-open");
        updateExecutionToggle(false);
      }
      mobileBlockMenuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }
  if (mobileSequenceMenuToggle) {
    mobileSequenceMenuToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      const isOpen = document.documentElement.classList.toggle("mobile-program-open");
      if (isOpen) {
        document.documentElement.classList.remove("mobile-execution-open");
        updateExecutionToggle(false);
      }
      mobileSequenceMenuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }
  if (mobileExecutionToggle) {
    mobileExecutionToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      if (document.documentElement.classList.contains("mobile-blocks-open") || document.documentElement.classList.contains("mobile-program-open")) return;
      const isOpen = document.documentElement.classList.toggle("mobile-execution-open");
      updateExecutionToggle(isOpen);
    });
  }
  if (mobileSequenceClose) {
    mobileSequenceClose.addEventListener("click", function (event) {
      event.stopPropagation();
      document.documentElement.classList.remove("mobile-program-open");
      if (mobileSequenceMenuToggle) mobileSequenceMenuToggle.setAttribute("aria-expanded", "false");
    });
  }
  if (mobileLibraryClose) {
    mobileLibraryClose.addEventListener("click", function (event) {
      event.stopPropagation();
      document.documentElement.classList.remove("mobile-blocks-open");
      if (mobileBlockMenuToggle) mobileBlockMenuToggle.setAttribute("aria-expanded", "false");
    });
  }
  document.addEventListener("click", function (event) {
    if (event.target.closest("#mobile-library-close")) {
      event.preventDefault();
      event.stopPropagation();
      document.documentElement.classList.remove("mobile-blocks-open");
      if (mobileBlockMenuToggle) mobileBlockMenuToggle.setAttribute("aria-expanded", "false");
      return;
    }
    if (!event.target.closest("#workspace-execution-menu") && !event.target.closest("#mobile-execution-toggle")) {
      document.documentElement.classList.remove("mobile-execution-open");
      updateExecutionToggle(false);
    }
    if (!event.target.closest("#laboratory-navigation") && !event.target.closest("#mobile-navigation-toggle")) {
      document.documentElement.classList.remove("mobile-navigation-open");
      if (mobileNavigationToggle) {
        mobileNavigationToggle.querySelector("[aria-hidden='true']").textContent = "⌂";
        mobileNavigationToggle.setAttribute("aria-expanded", "false");
        mobileNavigationToggle.setAttribute("aria-label", "Abrir menú de navegación");
      }
    }
    if (!event.target.closest("#biblioteca") &&
        !event.target.closest(".mobile-panel-toggle")) {
      document.documentElement.classList.remove("mobile-blocks-open");
      if (mobileBlockMenuToggle) mobileBlockMenuToggle.setAttribute("aria-expanded", "false");
    }
    if (!event.target.closest("#programa") &&
        !event.target.closest(".stage-character") &&
        !event.target.closest("#mobile-sequence-menu-toggle") &&
        !event.target.closest(".mobile-sequence-close")) {
      document.documentElement.classList.remove("mobile-program-open");
      if (mobileSequenceMenuToggle) mobileSequenceMenuToggle.setAttribute("aria-expanded", "false");
    }
  });
  setExecutionControls(false);
  renderLibrary();
  renderCharacters();
  renderSequence();
}());
