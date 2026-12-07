(function () {
    // ---------- FRASE DEL PLANIFICADOR ----------

    const CLAVE_FRASE = 'planificador-frase';
    const URL_FRASE_ALEATORIA = 'https://www.positive-api.online/phrase/esp';
    const TIMEOUT_API = 10000;

    const plantillaFrase = document.querySelector('#plantillaFrasePlanificador');
    const formFrase = document.querySelector('#formFrasePlanificador');
    const origenManual = document.querySelector('#origenFraseManual');
    const origenAleatorio = document.querySelector('#origenFraseAleatoria');
    const grupoManual = document.querySelector('#grupoFraseManual');
    const campoFrase = document.querySelector('#fraseManual');
    const errorManual = document.querySelector('#errorFraseManual');
    const vistaAleatoria = document.querySelector('#vistaFraseAleatoria');
    const estadoFrase = document.querySelector('#estadoFrasePlanificador');
    const btnFraseAleatoria = document.querySelector('#btnFraseAleatoria');
    const btnGuardarFrase = document.querySelector('#btnGuardarFrase');
    const FRASE_PREDETERMINADA = campoFrase.defaultValue.trim();

    let fraseGuardada = leerFrase();
    let fraseAleatoria = '';
    let solicitudActiva = null;

    // Reutilizar la misma tarjeta en todas las vistas del planificador.
    document.querySelectorAll('[data-frase-planificador]').forEach(function (contenedor) {
        contenedor.append(plantillaFrase.content.cloneNode(true));
    });
    const textosFrase = document.querySelectorAll('[data-texto-frase]');

    function leerFrase() {
        try {
            const datos = JSON.parse(localStorage.getItem(CLAVE_FRASE));
            const texto = typeof datos?.texto === 'string' ? datos.texto.trim() : '';
            if (datos?.origen === 'aleatoria' && texto) {
                return { origen: 'aleatoria', texto: texto };
            }
            if (datos?.origen === 'manual' && texto && texto.length <= campoFrase.maxLength) {
                return { origen: 'manual', texto: texto };
            }
        } catch (error) {
            console.warn('No fue posible recuperar la frase guardada:', error);
        }

        return { origen: 'manual', texto: FRASE_PREDETERMINADA };
    }

    function mostrarFraseGuardada() {
        textosFrase.forEach(function (elemento) {
            elemento.textContent = fraseGuardada.texto;
        });
    }

    function mostrarErrorManual(mensaje = '') {
        errorManual.textContent = mensaje;
        campoFrase.classList.toggle('is-invalid', Boolean(mensaje));
        if (mensaje) {
            campoFrase.setAttribute('aria-invalid', 'true');
        } else {
            campoFrase.removeAttribute('aria-invalid');
        }
    }

    function actualizarEditor() {
        const usaApi = origenAleatorio.checked;
        grupoManual.classList.toggle('d-none', usaApi);
        btnFraseAleatoria.disabled = !usaApi || solicitudActiva !== null;
        btnGuardarFrase.disabled = usaApi && (!fraseAleatoria || solicitudActiva !== null);
        vistaAleatoria.classList.toggle('d-none', !usaApi || !fraseAleatoria);
        if (vistaAleatoria.textContent !== fraseAleatoria) {
            vistaAleatoria.textContent = fraseAleatoria;
        }
    }

    function cancelarSolicitud() {
        const solicitudAnterior = solicitudActiva;
        solicitudActiva = null;
        solicitudAnterior?.abort();
    }

    // Al cancelar, recuperar la frase guardada y descartar cualquier respuesta que aún esté en camino.
    function restaurarEditor() {
        cancelarSolicitud();
        origenAleatorio.checked = fraseGuardada.origen === 'aleatoria';
        origenManual.checked = !origenAleatorio.checked;
        campoFrase.value = origenManual.checked ? fraseGuardada.texto : FRASE_PREDETERMINADA;
        fraseAleatoria = origenAleatorio.checked ? fraseGuardada.texto : '';
        mostrarErrorManual();
        mostrarEstadoAjuste(estadoFrase);
        actualizarEditor();
    }

    async function obtenerFraseAleatoria() {
        cancelarSolicitud();
        const solicitud = new AbortController();
        solicitudActiva = solicitud;
        const limite = window.setTimeout(function () { solicitud.abort(); }, TIMEOUT_API);
        mostrarEstadoAjuste(estadoFrase, 'Buscando una frase…');
        actualizarEditor();

        try {
            const respuesta = await fetch(URL_FRASE_ALEATORIA, {
                signal: solicitud.signal,
                cache: 'no-store',
                credentials: 'omit'
            });
            if (!respuesta.ok) {
                throw new Error(`La API respondió con el estado ${respuesta.status}.`);
            }

            const datos = await respuesta.json();
            const texto = typeof datos?.text === 'string' ? datos.text.trim() : '';
            if (!texto) {
                throw new Error('La API devolvió una frase vacía.');
            }

            if (solicitudActiva === solicitud) {
                fraseAleatoria = texto;
                mostrarEstadoAjuste(estadoFrase);
            }
        } catch (error) {
            if (solicitudActiva === solicitud) {
                mostrarEstadoAjuste(estadoFrase, 'No pudimos obtener una frase. Pulsa Obtener otra frase para intentar de nuevo.', 'text-danger');
            }
        } finally {
            window.clearTimeout(limite);
            if (solicitudActiva === solicitud) {
                solicitudActiva = null;
                actualizarEditor();
            }
        }
    }

    origenManual.addEventListener('change', function () {
        cancelarSolicitud();
        mostrarEstadoAjuste(estadoFrase);
        actualizarEditor();
    });

    origenAleatorio.addEventListener('change', function () {
        mostrarErrorManual();
        mostrarEstadoAjuste(estadoFrase);
        actualizarEditor();
        if (!fraseAleatoria) {
            obtenerFraseAleatoria();
        }
    });

    campoFrase.addEventListener('input', function () {
        mostrarErrorManual();
        mostrarEstadoAjuste(estadoFrase);
    });

    btnFraseAleatoria.addEventListener('click', obtenerFraseAleatoria);

    function leerBorradorFrase() {
        return origenManual.checked
            ? { origen: 'manual', texto: campoFrase.value }
            : { origen: 'aleatoria', texto: fraseAleatoria };
    }

    function coincideConFraseGuardada(frase) {
        return frase.origen === fraseGuardada.origen && frase.texto === fraseGuardada.texto;
    }

    document.querySelector('#btnCancelarFrase').addEventListener('click', function () {
        const hayBorrador = !coincideConFraseGuardada(leerBorradorFrase()) || solicitudActiva !== null;
        restaurarEditor();
        if (hayBorrador) {
            mostrarEstadoAjuste(estadoFrase, 'Cambios descartados.', 'text-body-secondary', true);
        }
    });

    formFrase.addEventListener('submit', function (event) {
        event.preventDefault();
        const frase = leerBorradorFrase();
        const texto = frase.texto.trim();
        if (origenManual.checked && (!texto || texto.length > campoFrase.maxLength)) {
            mostrarEstadoAjuste(estadoFrase);
            mostrarErrorManual(!texto ? 'Escribe una frase para guardar.' : `Usa hasta ${campoFrase.maxLength} caracteres.`);
            campoFrase.focus();
            return;
        }
        if (!texto || solicitudActiva !== null) {
            return;
        }

        frase.texto = texto;
        if (coincideConFraseGuardada(frase)) {
            mostrarEstadoAjuste(estadoFrase, 'No hay cambios para guardar.', 'text-body-secondary', true);
            return;
        }

        try {
            localStorage.setItem(CLAVE_FRASE, JSON.stringify(frase));
        } catch (error) {
            mostrarEstadoAjuste(estadoFrase, 'No se pudo guardar la frase en este navegador.', 'text-danger');
            return;
        }

        fraseGuardada = frase;
        mostrarFraseGuardada();
        mostrarEstadoAjuste(estadoFrase, 'Frase guardada.', 'text-success');
    });

    mostrarFraseGuardada();
    restaurarEditor();
})();
