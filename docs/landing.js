/**
 * Comportamiento de la página de Termita. Todo el contenido está en el HTML: aquí solo se mueve.
 *
 * Partes: 1) almacenamiento; 2) sonidos; 3) vistas (habitación, arranque, terminal); 4) secciones y menú;
 * 5) temas; 6) comandos; 7) teclado y eventos.
 */
(() => {
    const raiz = document.documentElement;
    const $ = (id) => document.getElementById(id);
    const [escena, terminal, lectura, entrada, respuesta] = [
        "escena",
        "terminal",
        "lectura",
        "comando",
        "respuesta",
    ].map($);
    const enlaces = [...document.querySelectorAll("#menu a")];
    const quieto = matchMedia("(prefers-reduced-motion: reduce)");
    const tactil = matchMedia("(hover: none)");
    const TITULO = document.title;

    // 1. Almacenamiento ---------------------------------------------------------------------------------------

    /** Guarda un valor, o lo borra si es null; sin permiso para guardar, sigue sin recordar. */
    function guardar(almacen, clave, valor) {
        try {
            if (valor === null) window[almacen].removeItem(`termita:${clave}`);
            else window[almacen].setItem(`termita:${clave}`, valor);
        } catch {
            // Modo privado estricto.
        }
    }

    /** Lee una preferencia guardada, o null. */
    function recordar(clave) {
        try {
            return localStorage.getItem(`termita:${clave}`);
        } catch {
            return null;
        }
    }

    // 2. Sonidos: cortos y hechos al momento; no hay música ni archivos de audio ------------------------------

    let audio = null;
    let conSonido = recordar("sonido") !== "no";

    /** Un pitido de onda cuadrada, de `desde` a `hasta` hercios. */
    function pitido(desde, hasta, duracion, retraso = 0, volumen = 0.035) {
        const inicio = audio.currentTime + retraso;
        const oscilador = audio.createOscillator();
        const ganancia = audio.createGain();
        oscilador.type = "square";
        oscilador.frequency.setValueAtTime(desde, inicio);
        oscilador.frequency.linearRampToValueAtTime(hasta, inicio + duracion);
        ganancia.gain.setValueAtTime(volumen, inicio);
        ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        oscilador.connect(ganancia).connect(audio.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracion);
    }

    const SONIDOS = {
        tecla: () => pitido(170 + Math.random() * 60, 90, 0.025, 0, 0.05),
        mover: () => pitido(520, 520, 0.03),
        abrir: () => (pitido(520, 520, 0.05), pitido(780, 780, 0.08, 0.055)),
        error: () => pitido(160, 110, 0.18),
        encender: () => pitido(60, 420, 0.7, 0, 0.025),
        apagar: () => pitido(420, 60, 0.4, 0, 0.025),
        listo: () => (pitido(660, 660, 0.07), pitido(990, 990, 0.14, 0.08)),
    };

    /** Reproduce un sonido. El audio se crea aquí porque el navegador lo exige después de un gesto. */
    function sonar(nombre) {
        if (!conSonido || !navigator.userActivation?.hasBeenActive) return;
        try {
            audio ??= new AudioContext();
            if (audio.state === "suspended") audio.resume();
            SONIDOS[nombre]();
        } catch {
            // Sin audio disponible: la página funciona igual.
        }
    }

    /** Activa o silencia los sonidos y lo recuerda. */
    function alternarSonido() {
        conSonido = !conSonido;
        guardar("localStorage", "sonido", conSonido ? null : "no");
        pintarSonido();
        sonar("listo");
        return conSonido ? "Sonido activado." : "Sonido silenciado.";
    }

    /** Refleja el estado del sonido en su botón. */
    function pintarSonido() {
        $("sonido").textContent = `Sonido: ${conSonido ? "sí" : "no"}`;
        $("sonido").setAttribute("aria-pressed", String(conSonido));
    }

    // 3. Vistas -----------------------------------------------------------------------------------------------

    let reloj = 0;

    /** Cambia de vista y deja fuera del teclado lo que no se ve. */
    function vista(nombre) {
        clearTimeout(reloj);
        raiz.dataset.vista = nombre;
        terminal.inert = nombre !== "terminal";
        $("sala").inert = nombre !== "sala";
    }

    /** Transformación que hace que la pantalla del monitor cubra toda la ventana. */
    function acercamiento() {
        escena.style.transform = "none";
        const m = escena.querySelector(".monitor").getBoundingClientRect();
        const escala = Math.max(innerWidth / m.width, innerHeight / m.height) * 1.03;
        const x = innerWidth / 2 - (m.left + m.width / 2);
        const y = innerHeight / 2 - (m.top + m.height / 2);
        return `translate(${x}px, ${y}px) scale(${escala})`;
    }

    /** Sentarse: 1) la cámara se acerca al monitor; 2) arranca; 3) queda lista la terminal. */
    function sentarse() {
        if (raiz.dataset.vista !== "sala") return;
        sonar("encender");
        if (quieto.matches) return empezar();

        const destino = acercamiento();
        vista("entrando");
        void escena.offsetWidth; // Fija el punto de partida antes de animar.
        escena.style.transform = destino;
        reloj = setTimeout(() => {
            vista("arranque");
            reloj = setTimeout(empezar, 1900);
        }, 900);
    }

    /** Muestra la terminal lista para usar. En un celular no abre el teclado sin que lo pidan. */
    function empezar() {
        vista("terminal");
        guardar("sessionStorage", "sentado", "si");
        mostrar(seccionActual());
        sonar("listo");
        if (tactil.matches) lectura.focus({ preventScroll: true });
        else entrada.focus();
    }

    /** Levantarse: la cámara vuelve a la habitación. */
    function levantarse() {
        guardar("sessionStorage", "sentado", null);
        sonar("apagar");
        scrollTo(0, 0);
        history.replaceState(null, "", location.pathname + location.search);
        document.title = TITULO;

        const alFinal = () => {
            escena.style.transform = "";
            vista("sala");
            $("usar").focus({ preventScroll: true });
        };
        if (quieto.matches) return alFinal();

        // Parte desde la pantalla llena, también si se entró directo a la terminal.
        vista("sala");
        const desde = acercamiento();
        escena.style.transform = desde;
        void escena.offsetWidth;
        vista("saliendo");
        escena.style.transform = "none";
        reloj = setTimeout(alFinal, 900);
    }

    // 4. Secciones y menú -------------------------------------------------------------------------------------

    let elegida = 0;

    /** Sección que pide la dirección; si no existe, el inicio. */
    function seccionActual() {
        const id = location.hash.slice(1);
        return document.querySelector(`#lectura > section[id="${CSS.escape(id)}"]`) ? id : "inicio";
    }

    /** Muestra una sección, la marca en el menú y vuelve arriba. */
    function mostrar(id) {
        for (const seccion of lectura.children) {
            const es = seccion.id === id;
            seccion.classList.toggle("actual", es);
            seccion.classList.remove("escribiendo");
            if (!es) continue;
            [...seccion.children].forEach((bloque, i) => bloque.style.setProperty("--i", Math.min(i, 12)));
            void seccion.offsetWidth;
            seccion.classList.add("escribiendo");
            const titulo = seccion.querySelector("h1, h2").textContent;
            document.title = id === "inicio" ? TITULO : `${titulo} · Termita`;
        }
        enlaces.forEach((enlace, i) => {
            const es = enlace.hash === `#${id}`;
            if (es) enlace.setAttribute("aria-current", "page");
            else enlace.removeAttribute("aria-current");
            if (es) elegir(i, false);
        });
        lectura.scrollTop = 0;
        scrollTo(0, 0);
    }

    /** Mueve la marca del menú, dando la vuelta al llegar a una punta. */
    function elegir(indice, suena = true) {
        elegida = (indice + enlaces.length) % enlaces.length;
        enlaces.forEach((enlace, i) => enlace.classList.toggle("elegida", i === elegida));
        if (suena) sonar("mover");
    }

    /** Va a una sección; pasa por la dirección para que funcione el botón «atrás». */
    function abrir(id) {
        sonar("abrir");
        if (location.hash === `#${id}`) mostrar(id);
        else location.hash = id;
        responder("");
    }

    // 5. Temas ------------------------------------------------------------------------------------------------

    const muestras = [...document.querySelectorAll(".muestra")];

    /** Aplica un tema de Termita, o los colores de la página si es null. */
    function aplicarTema(id) {
        if (id) raiz.dataset.tema = id;
        else delete raiz.dataset.tema;
        guardar("localStorage", "tema", id);
        for (const m of muestras) m.setAttribute("aria-pressed", String(m.dataset.tema === id));
    }

    /** Cambia el tema por su nombre, completo o el comienzo («tema nord»). */
    function temaPorNombre(nombre) {
        if (/^(original|pagina)$/.test(nombre)) return (aplicarTema(null), "Colores de la página.");
        const limpio = (m) => sinTildes(m.textContent.trim());
        const m = muestras.find((x) => limpio(x) === nombre) ?? muestras.find((x) => limpio(x).startsWith(nombre));
        if (!m) return fallar(`No hay un tema «${nombre}». Escribe temas para ver la lista.`);
        aplicarTema(m.dataset.tema);
        return `Tema ${m.textContent.trim()}. Para volver: tema original`;
    }

    // 6. Comandos ---------------------------------------------------------------------------------------------

    /** Minúsculas y sin tildes, para aceptar «créditos» y «creditos». */
    const sinTildes = (texto) =>
        texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    /** Escribe la respuesta de la terminal encima de la línea de comandos. */
    const responder = (texto) => (respuesta.textContent = texto);

    /** Responde con el sonido de error. */
    const fallar = (texto) => (sonar("error"), texto);

    /** Abre la sección y descarga el programa: es el mismo enlace del botón. */
    function descargar() {
        abrir("descargar");
        document.querySelector("#descargar [data-descarga]").click();
    }

    /** Abre el portafolio en otra pestaña con el enlace de los créditos. */
    function portafolio() {
        document.querySelector("#creditos .boton").click();
        return "Abriendo el portafolio en otra pestaña.";
    }

    const COMANDOS = {
        descargar,
        portafolio,
        sonido: alternarSonido,
        salir: levantarse,
        ayuda: () => abrir("ayuda"),
        tema: (nombre) => (nombre ? temaPorNombre(nombre) : abrir("temas")),
        limpiar: () => abrir("inicio"),
    };
    const ALIAS = { help: "ayuda", "?": "ayuda", exit: "salir", cls: "limpiar", clear: "limpiar", termita: "inicio" };
    ALIAS["termita.exe"] = "descargar";

    /** Interpreta lo escrito: un comando, una sección o algo desconocido. */
    function ejecutar(texto) {
        const [primera, ...resto] = sinTildes(texto).trim().split(/\s+/);
        const nombre = ALIAS[primera] ?? primera;
        if (Object.hasOwn(COMANDOS, nombre)) {
            const salida = COMANDOS[nombre](resto.join(" "));
            if (typeof salida === "string") responder(salida);
        } else if (enlaces.some((e) => e.hash === `#${nombre}`)) abrir(nombre);
        else responder(fallar(`«${texto.trim()}» no es un comando. Escribe ayuda para ver la lista.`));
    }

    // 7. Teclado y eventos ------------------------------------------------------------------------------------

    /** Teclas en la terminal: flechas para el menú, páginas para leer y Esc para levantarse. */
    function teclaEnTerminal(evento) {
        const foco = document.activeElement;
        const enMenu = foco === entrada || foco === document.body || enlaces.includes(foco);

        if (evento.key === "Escape") {
            evento.preventDefault();
            if (foco === entrada && entrada.value) entrada.value = "";
            else levantarse();
        } else if (enMenu && (evento.key === "ArrowDown" || evento.key === "ArrowUp")) {
            evento.preventDefault();
            elegir(elegida + (evento.key === "ArrowDown" ? 1 : -1));
            if (foco !== entrada) enlaces[elegida].focus();
        } else if (foco === entrada && (evento.key === "PageDown" || evento.key === "PageUp")) {
            evento.preventDefault();
            lectura.scrollBy({ top: lectura.clientHeight * (evento.key === "PageDown" ? 0.85 : -0.85) });
        } else if (foco === document.body && evento.key.length === 1) entrada.focus();
    }

    document.addEventListener("keydown", (evento) => {
        if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
        const donde = raiz.dataset.vista;
        if (donde === "sala" && evento.key.toLowerCase() === "e") {
            evento.preventDefault();
            sentarse();
        } else if (donde === "arranque") {
            evento.preventDefault();
            empezar();
        } else if (donde === "terminal") teclaEnTerminal(evento);
    });

    $("consola").addEventListener("submit", (evento) => {
        evento.preventDefault();
        const texto = entrada.value;
        entrada.value = "";
        if (texto.trim()) ejecutar(texto);
        else abrir(enlaces[elegida].hash.slice(1));
    });

    $("menu").addEventListener("click", (evento) => {
        const enlace = evento.target.closest("a");
        if (!enlace || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
        evento.preventDefault();
        abrir(enlace.hash.slice(1));
    });

    $("lectura").addEventListener("click", (evento) => {
        const boton = evento.target.closest(".muestra, [data-tema-original]");
        if (!boton) return;
        aplicarTema(boton.dataset.tema ?? null);
        sonar("abrir");
    });

    document.addEventListener("click", (evento) => {
        if (!evento.target.closest("[data-descarga]")) return;
        sonar("listo");
        responder("Descargando termita.exe. Si Windows avisa, los pasos están en Descargar.");
    });

    // La habitación se mueve apenas con el mouse, como al girar la cabeza.
    $("sala").addEventListener("pointermove", (evento) => {
        if (evento.pointerType !== "mouse" || quieto.matches || raiz.dataset.vista !== "sala") return;
        escena.style.setProperty("--mira-x", `${Math.round((0.5 - evento.clientX / innerWidth) * 18)}px`);
        escena.style.setProperty("--mira-y", `${Math.round((0.5 - evento.clientY / innerHeight) * 10)}px`);
    });

    entrada.addEventListener("input", () => sonar("tecla"));
    escena.addEventListener("click", sentarse);
    $("usar").addEventListener("click", sentarse);
    $("arranque").addEventListener("click", empezar);
    $("salir").addEventListener("click", levantarse);
    $("sonido").addEventListener("click", () => responder(alternarSonido()));
    addEventListener("hashchange", () => {
        if (raiz.dataset.vista === "terminal") mostrar(seccionActual());
        else if (location.hash) empezar();
    });

    // Estado inicial.
    pintarSonido();
    aplicarTema(muestras.some((m) => m.dataset.tema === raiz.dataset.tema) ? raiz.dataset.tema : null);
    vista(raiz.dataset.vista);
    mostrar(seccionActual());
    if (raiz.dataset.vista === "terminal" && !tactil.matches) entrada.focus();
})();
