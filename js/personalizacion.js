const DURACION_ESTADO_AJUSTE = 5000;
const temporizadoresEstadoAjuste = new WeakMap();

// Retirar las confirmaciones sin borrar un aviso más reciente del mismo ajuste.
function mostrarEstadoAjuste(elemento, mensaje = '', color = 'text-body-secondary', temporal = color === 'text-success') {
    window.clearTimeout(temporizadoresEstadoAjuste.get(elemento));
    temporizadoresEstadoAjuste.delete(elemento);
    elemento.classList.remove('text-body-secondary', 'text-success', 'text-danger');
    elemento.classList.add(color);
    elemento.classList.toggle('visually-hidden', mensaje === '');
    elemento.textContent = mensaje;

    if (mensaje && temporal) {
        temporizadoresEstadoAjuste.set(elemento, window.setTimeout(function () {
            mostrarEstadoAjuste(elemento);
        }, DURACION_ESTADO_AJUSTE));
    }
}

(function () {
    // ---------- TEMA Y APARIENCIA ----------

    const CLAVE_TEMA = 'planificador-tema';
    const CLAVE_MODO = 'planificador-modo';
    const NOMBRES_TEMA = new Map([
        ['predeterminado', 'Predeterminado'],
        ['lavanda', 'Lavanda'],
        ['pastel', 'Pastel'],
        ['bosque', 'Bosque'],
        ['cielo', 'Cielo']
    ]);
    const MODOS = new Set(['automatico', 'claro', 'oscuro']);
    const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');
    const pagina = document.documentElement;

    const temaGuardado = leerPreferencia(CLAVE_TEMA);
    const modoGuardado = leerPreferencia(CLAVE_MODO);
    let temaElegido = NOMBRES_TEMA.has(temaGuardado) ? temaGuardado : 'predeterminado';
    let modoElegido = MODOS.has(modoGuardado) ? modoGuardado : 'automatico';

    function leerPreferencia(clave) {
        try {
            return localStorage.getItem(clave);
        } catch (error) {
            return null;
        }
    }

    function guardarPreferencia(clave, valor) {
        try {
            localStorage.setItem(clave, valor);
            return true;
        } catch (error) {
            console.warn('No fue posible guardar la personalización:', error);
            return false;
        }
    }

    function aplicarApariencia() {
        const oscuro = modoElegido === 'oscuro' || (modoElegido === 'automatico' && sistemaOscuro.matches);
        pagina.dataset.bsTheme = oscuro ? 'dark' : 'light';

        // Conservar el atributo que usan las paletas del archivo de referencia.
        if (oscuro) {
            pagina.dataset.modo = 'oscuro';
        } else {
            delete pagina.dataset.modo;
        }
    }

    pagina.dataset.theme = temaElegido;
    aplicarApariencia();

    sistemaOscuro.addEventListener('change', function () {
        if (modoElegido === 'automatico') {
            aplicarApariencia();
        }
    });

    document.addEventListener('DOMContentLoaded', function () {
        const selectorTema = document.querySelector('#selectorTema');
        const selectorModo = document.querySelector('#selectorModo');
        const nombreTemaActual = document.querySelector('#nombreTemaActual');
        const estadoApariencia = document.querySelector('#estadoApariencia');

        selectorTema.querySelector(`#tema-${temaElegido}`).checked = true;
        selectorModo.querySelector(`#modo-${modoElegido}`).checked = true;
        nombreTemaActual.textContent = NOMBRES_TEMA.get(temaElegido);

        selectorTema.addEventListener('change', function (event) {
            const tema = event.target.value;
            if (!NOMBRES_TEMA.has(tema) || tema === temaElegido) {
                return;
            }
            if (!guardarPreferencia(CLAVE_TEMA, tema)) {
                selectorTema.querySelector(`#tema-${temaElegido}`).checked = true;
                mostrarEstadoAjuste(estadoApariencia, 'No se pudo guardar el tema en este navegador.', 'text-danger');
                return;
            }

            temaElegido = tema;
            pagina.dataset.theme = tema;
            nombreTemaActual.textContent = NOMBRES_TEMA.get(tema);
            mostrarEstadoAjuste(estadoApariencia, 'Tema guardado.', 'text-success');
        });

        selectorModo.addEventListener('change', function (event) {
            const modo = event.target.value;
            if (!MODOS.has(modo) || modo === modoElegido) {
                return;
            }
            if (!guardarPreferencia(CLAVE_MODO, modo)) {
                selectorModo.querySelector(`#modo-${modoElegido}`).checked = true;
                mostrarEstadoAjuste(estadoApariencia, 'No se pudo guardar la apariencia en este navegador.', 'text-danger');
                return;
            }

            modoElegido = modo;
            aplicarApariencia();
            mostrarEstadoAjuste(estadoApariencia, 'Apariencia guardada.', 'text-success');
        });
    }, { once: true });
})();
