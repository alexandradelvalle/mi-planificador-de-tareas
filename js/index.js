
// ---------- SELECCIONAR ELEMENTOS DEL HTML ----------

const formTarea = document.querySelector('#formTarea');
const tituloInput = document.querySelector('#tituloTarea');
const notasInput = document.querySelector('#notasTarea');
const fechaInput = document.querySelector('#fechaTarea');
const horaInput = document.querySelector('#horaTarea');
const grupoCategoriaTarea = document.querySelector('#categoriaTarea');
const grupoPrioridadTarea = document.querySelector('#prioridadTarea');
const camposFormularioTarea = {
    titulo: tituloInput,
    notas: notasInput,
    fecha: fechaInput,
    hora: horaInput,
    categoria: grupoCategoriaTarea,
    prioridad: grupoPrioridadTarea
};
const alertaFormulario = document.querySelector('#alertaFormulario');
const listaErrores = document.querySelector('#listaErrores');

const plantillaListaTareas = document.querySelector('#plantillaListaTareas');

// Usar la misma estructura de tabla en las vistas de tareas.
document.querySelectorAll('[data-tabla-tareas]').forEach(function (contenedor) {
    const tabla = plantillaListaTareas.content.cloneNode(true);
    tabla.querySelector('tbody').id = contenedor.dataset.tablaTareas;
    contenedor.append(tabla);
});

const listaTareas = document.querySelector('#listaTareas');
const listaTodasTareas = document.querySelector('#listaTodasTareas');
const listaMiDia = document.querySelector('#listaMiDia');
const listaTareasCalendario = document.querySelector('#listaTareasCalendario');

listaTareas.closest('table').querySelector('[data-columna-fecha]').setAttribute('aria-sort', 'descending');
[listaMiDia, listaTareasCalendario].forEach(function (lista) {
    lista.closest('table').querySelector('[data-columna-hora]').setAttribute('aria-sort', 'descending');
});

const contadorTitulo = document.querySelector('#contadorTitulo');
const contadorNotas = document.querySelector('#contadorNotas');

const navegacionPestanas = document.querySelector('#vistas-tab');
const menuLateral = document.querySelector('#menuLateral');
const vistaMovil = window.matchMedia('(max-width: 767.98px)');
const btnMenuInterior = document.querySelector('#btnMenuInterior');
const btnAbrirMenuLateral = document.querySelector('#btnMenuLateral');
const fondoMenuLateral = document.querySelector('#fondoMenuLateral');
const areaPlanificador = document.querySelector('#areaPlanificador');
const barraOrganizacion = document.querySelector('#barraModoOrganizacion');
const tituloVista = document.querySelector('#tituloVista');
let enfocarVistaAlCerrarMenu = false;
const avisoTareasGuardadas = document.querySelector('#avisoTareasGuardadas');
const botonesFiltroPlanificador = new Map([
    ['todas', document.querySelector('#btnTodas')],
    ['PORHACER', document.querySelector('#btnPendientes')],
    ['COMPLETADA', document.querySelector('#btnCompletadas')]
]);

// Los avisos usan la misma paleta que la interfaz.
const COLOR_PRINCIPAL = 'var(--color-boton, #70526b)';
const COLOR_TEXTO = 'var(--color-texto, #2f2a38)';


// ---------- TAREAS DE EJEMPLO ----------

const tareasIniciales = [
    {
        id: 1,
        titulo: 'Estudiar JavaScript',
        notas: 'Revisar conceptos de arrays y objetos',
        fecha: '2026-11-25',
        hora: '15:00',
        categoria: 'estudio',
        prioridad: 'alta',
        status: 'PORHACER'
    },
    {
        id: 2,
        titulo: 'Comprar ingredientes',
        notas: 'Comprar frutas y verduras para la semana: manzana, pera, brocoli, lechuga, tomate',
        fecha: '2026-11-07',
        hora: '19:00',
        categoria: 'salud',
        prioridad: 'media',
        status: 'PORHACER'
    },
    {
        id: 3,
        titulo: 'Leer un libro',
        notas: 'Continuar con el capítulo 4',
        fecha: '2026-11-08',
        hora: '20:00',
        categoria: 'ocio',
        prioridad: 'baja',
        status: 'PORHACER'
    },
    {
        id: 4,
        titulo: 'Llamar a mamá',
        notas: 'Preguntar cómo estuvo su semana',
        fecha: '2026-11-09',
        hora: '17:00',
        categoria: 'personal',
        prioridad: 'media',
        status: 'PORHACER'
    },
    {
        id: 5,
        titulo: 'Preparar presentación',
        notas: 'Organizar las diapositivas del proyecto',
        fecha: '2026-11-10',
        hora: '08:00',
        categoria: 'trabajo',
        prioridad: 'alta',
        status: 'PORHACER'
    }
];


// ---------- INSTANCIA DE TASKMANAGER ----------

const taskManager = new TaskManager(5, tareasIniciales);


// ---------- OBTENER LAS TAREAS ----------

function datosDeTarea(tarea) {
    return {
        id: tarea.id,
        titulo: tarea.name,
        notas: tarea.description,
        fecha: tarea.dueDate,
        hora: tarea.hora,
        categoria: tarea.categoria,
        prioridad: tarea.prioridad,
        status: tarea.status
    };
}

function obtenerTareas() {
    return taskManager.tasks.map(datosDeTarea);
}


// ---------- LEER LOS DATOS DEL FORMULARIO ----------

function obtenerDatosFormularioTarea() {
    return Object.fromEntries(Object.entries(camposFormularioTarea).map(function ([nombre, campo]) {
        const valor = campo.matches('fieldset') ? (campo.querySelector('input:checked')?.value ?? '') : campo.value;
        return [nombre, valor];
    }));
}

function cargarDatosFormularioTarea(datos) {
    Object.entries(camposFormularioTarea).forEach(function ([nombre, campo]) {
        if (campo.matches('fieldset')) {
            campo.querySelectorAll('input[type="radio"]').forEach(function (opcion) {
                opcion.checked = opcion.value === datos[nombre];
            });
        } else {
            campo.value = datos[nombre];
        }
    });
    actualizarContadoresTarea();
}


// ---------- CONTADOR DE CARACTERES ----------

function actualizarContadoresTarea() {
    contadorTitulo.textContent = `${tituloInput.value.length}/${tituloInput.maxLength}`;
    contadorNotas.textContent = `${notasInput.value.length}/${notasInput.maxLength}`;
}

tituloInput.addEventListener('input', actualizarContadoresTarea);
notasInput.addEventListener('input', actualizarContadoresTarea);


// ---------- RESTRICCIONES DE FECHA Y HORA ----------

function obtenerFechaLocal(ahora = new Date()) {
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function obtenerHoraLocal(ahora) {
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    return `${horas}:${minutos}`;
}

// Aplicar las mismas restricciones al crear y editar una tarea.
function validarFechaHora(fechaCampo, horaCampo, tareaOriginal) {
    const ahora = new Date();
    const hoy = obtenerFechaLocal(ahora);

    // Actualizar la fecha mínima al guardar por si la página quedó abierta después de medianoche.
    fechaCampo.min = hoy;

    // Al editar, se puede conservar la programación original de una tarea pasada.
    if (tareaOriginal && fechaCampo.value === tareaOriginal.dueDate && horaCampo.value === tareaOriginal.hora) {
        return null;
    }

    if (fechaCampo.value === '') {
        return { idCampo: fechaCampo.id, mensaje: 'Selecciona una fecha' };
    }

    // Comprobar el mínimo del campo de fecha antes de guardar.
    if (fechaCampo.validity.rangeUnderflow) {
        return {
            idCampo: fechaCampo.id,
            mensaje: 'Selecciona una fecha de hoy o posterior'
        };
    }

    // Solo validar la hora cuando la tarea está programada para hoy.
    if (fechaCampo.value === hoy && horaCampo.value !== '' &&
        horaCampo.value < obtenerHoraLocal(ahora)) {
        return {
            idCampo: horaCampo.id,
            mensaje: 'No puedes seleccionar una hora anterior a la actual'
        };
    }

    return null;
}

// Actualizar el mínimo del calendario al cargar el formulario y al enfocar la fecha.
fechaInput.min = obtenerFechaLocal();
fechaInput.addEventListener('focus', function () {
    fechaInput.min = obtenerFechaLocal();
});


// ---------- VALIDAR DATOS DEL FORMULARIO ----------

function validarFormularioTarea(data, tareaOriginal) {

    const errores = [];

    if (data.titulo.trim() === '') {
        errores.push({
            idCampo: tituloInput.id,
            mensaje: 'Escribe un título para la tarea'
        });
    } else if (data.titulo.length > tituloInput.maxLength) {
        errores.push({ idCampo: tituloInput.id, mensaje: `El título admite hasta ${tituloInput.maxLength} caracteres` });
    }

    if (data.notas.length > notasInput.maxLength) {
        errores.push({ idCampo: notasInput.id, mensaje: `Las notas admiten hasta ${notasInput.maxLength} caracteres` });
    }

    const errorFechaHora = validarFechaHora(fechaInput, horaInput, tareaOriginal);
    if (errorFechaHora) {
        errores.push(errorFechaHora);
    }

    if (data.categoria === '') {
        errores.push({
            idCampo: grupoCategoriaTarea.id,
            mensaje: 'Elige una categoría'
        });
    }

    if (data.prioridad === '') {
        errores.push({
            idCampo: grupoPrioridadTarea.id,
            mensaje: 'Elige una prioridad'
        });
    }

    return errores;
}


// Comprobar si el formulario está completamente vacío.
function formularioVacio(data) {

    return Object.values(data).every(function (valor) {
        return valor.trim() === '';
    });
}


// ---------- ALERTAS (SWEETALERT2) ----------

// El formulario decide a qué campo vuelve el foco al cerrar el aviso.
function mostrarAlertaValidacion(contenido) {
    return Swal.fire({
        icon: 'warning',
        confirmButtonText: 'Entendido',
        confirmButtonColor: COLOR_PRINCIPAL,
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO,
        returnFocus: false,
        ...contenido
    });
}

function alertaFormularioVacio() {
    return mostrarAlertaValidacion({
        title: 'Aún no has completado nada',
        text: 'Llena los campos marcados con * para crear tu tarea.'
    });
}


function alertaCamposIncompletos(errores) {

    // Mostrar un aviso específico cuando el único error es de fecha u hora.
    const titulosFechaHora = {
        fechaTarea: 'Revisa la fecha',
        horaTarea: 'Hora no válida'
    };
    const tituloFechaHora = titulosFechaHora[errores[0].idCampo];

    if (errores.length === 1 && tituloFechaHora) {
        return mostrarAlertaValidacion({
            title: tituloFechaHora,
            text: errores[0].mensaje
        });
    }

    const items = errores.map(function (error) {
        return '<li>' + error.mensaje + '</li>';
    }).join('');

    return mostrarAlertaValidacion({
        title: 'Revisa los datos de la tarea',
        html: '<p class="mb-2">Corrige estos campos para guardar la tarea.</p>' +
            '<ul class="lista-errores-alerta mb-0">' + items + '</ul>'
    });
}


function mostrarAvisoOperacionTarea(mensaje, icono = 'success') {
    const exito = icono === 'success';
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: icono,
        titleText: mensaje,
        showConfirmButton: !exito,
        confirmButtonText: 'Entendido',
        confirmButtonColor: COLOR_PRINCIPAL,
        timer: exito ? 2500 : undefined,
        timerProgressBar: exito,
        iconColor: exito ? COLOR_PRINCIPAL : undefined,
        color: COLOR_TEXTO
    });
}



// Marcar en rojo los campos que contienen errores.
function marcarCamposInvalidos(errores) {

    errores.forEach(function (error) {
        const campo = document.getElementById(error.idCampo);
        campo.classList.add('is-invalid');
        campo.setAttribute('aria-invalid', 'true');
    });
}

function limpiarMarcaCampo(campo) {
    campo.classList.remove('is-invalid');
    campo.removeAttribute('aria-invalid');
}

function enfocarCampoInvalido(idCampo) {
    const campo = document.getElementById(idCampo);
    const destino = campo.querySelector('input[type="radio"]') || campo;
    destino.focus();
}

// Quitar las marcas de error anteriores.
function limpiarCamposInvalidos() {

    formTarea.querySelectorAll('.is-invalid').forEach(limpiarMarcaCampo);
}

// Mantener los avisos dentro del diálogo para que el foco siga en el formulario.
function mostrarErroresEnModal(errores) {
    errores.forEach(function (error) {
        const item = document.createElement('li');
        item.dataset.campo = error.idCampo;
        item.textContent = error.mensaje;
        listaErrores.append(item);
    });
    alertaFormulario.classList.remove('d-none');
}

function ocultarErroresFormulario() {
    listaErrores.replaceChildren();
    alertaFormulario.classList.add('d-none');
}


// ---------- FORMATEAR Y PRESENTAR TAREAS ----------

const MESES = [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic'
];

function formatearFecha(fechaISO) {

    const partes = fechaISO.split('-');

    return partes[2] + ' ' +
        MESES[Number(partes[1]) - 1] + ' ' +
        partes[0];
}

const NIVELES_PRIORIDAD = ['alta', 'media', 'baja'];


// Poner la primera letra en mayúscula.
function capitalizar(texto) {

    return texto.charAt(0).toUpperCase() + texto.slice(1);
}


// Convertir caracteres especiales en texto seguro.
function escapeHTML(texto) {

    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}


// Mantener un checkbox nativo y ampliar su zona de pulsación con la etiqueta.
function crearControlEstadoTarea(tarea, idCheckbox, titulo) {
    const completada = tarea.status === 'COMPLETADA';
    return `
        <label class="control-estado-tarea">
            <input class="form-check-input" type="checkbox" id="${idCheckbox}" data-id="${tarea.id}"
                ${completada ? 'checked' : ''}
                aria-label="${completada ? 'Marcar como pendiente' : 'Completar'} ${titulo}">
        </label>`;
}

// Crear una fila de la tabla para cada tarea.
function crearFilaTarea(tarea, prefijoCheckbox) {

    const titulo = escapeHTML(tarea.titulo);
    const notas = escapeHTML(tarea.notas);
    const fecha = escapeHTML(tarea.fecha);
    const fechaVisible = escapeHTML(formatearFecha(tarea.fecha));
    const idCheckbox = `${prefijoCheckbox}-${tarea.id}`;

    const completada = tarea.status === 'COMPLETADA';

    const sinNotas = tarea.notas.trim() === '';
    const celdaNotas = sinNotas
        ? '—'
        : '<span class="d-block text-break">' + notas + '</span>';

    const celdaHora = tarea.hora === ''
        ? '<span class="text-body-secondary">—</span>'
        : '<i class="bi bi-clock me-1 text-body-secondary" aria-hidden="true"></i>' +
        '<time datetime="' + tarea.hora + '">' + tarea.hora + '</time>';

    return '' +
        '<tr role="row" data-task-id="' + tarea.id + '" data-prioridad="' + tarea.prioridad + '" class="' +
        (completada ? 'tarea-completada' : '') +
        '">' +

        // Checkbox para completar o volver a dejar pendiente.
        '<td role="cell" class="tarea-estado">' +
        crearControlEstadoTarea(tarea, idCheckbox, titulo) +
        '</td>' +

        // Nombre de la tarea.
        '<td role="cell" class="tarea-nombre">' +
        '<label for="' + idCheckbox +
        '" class="tarea-titulo mb-0" title="' + titulo + '">' +
        titulo +
        '</label>' +
        '</td>' +

        // Descripción.
        '<td role="cell" class="tarea-descripcion' + (sinNotas ? ' descripcion-vacia' : '') + '">' + celdaNotas + '</td>' +

        // Fecha.
        '<td role="cell" class="tarea-fecha">' +
        '<i class="bi bi-calendar-event me-1 text-body-secondary" aria-hidden="true"></i>' +
        '<time datetime="' + fecha + '">' + fechaVisible + '</time>' +
        '</td>' +

        // Hora.
        '<td role="cell" class="tarea-hora">' + celdaHora + '</td>' +

        // Categoría.
        '<td role="cell" class="tarea-categoria">' +
        '<span class="badge etiqueta" data-categoria="' + tarea.categoria + '">' +
        capitalizar(tarea.categoria) +
        '</span>' +
        '</td>' +

        // Prioridad.
        '<td role="cell" class="tarea-prioridad">' +
        '<span class="badge etiqueta etiqueta-prioridad">' +
        capitalizar(tarea.prioridad) +
        '</span>' +
        '</td>' +

        // Acciones: editar y eliminar.
        '<td role="cell" class="tarea-acciones">' +
        '<div class="d-flex justify-content-center gap-1">' +

        '<button type="button" class="btn btn-sm text-body-secondary px-2 py-1 edit-button" ' +
        'aria-label="Editar ' + titulo + '" title="Editar tarea">' +
        '<i class="bi bi-pencil" aria-hidden="true"></i>' +
        '</button>' +

        '<button type="button" class="btn btn-sm text-body-secondary px-2 py-1 delete-button" ' +
        'aria-label="Eliminar ' + titulo + '" title="Eliminar tarea">' +
        '<i class="bi bi-trash" aria-hidden="true"></i>' +
        '</button>' +

        '</div>' +
        '</td>' +

        '</tr>';
}


// ---------- FILTRAR Y MOSTRAR TAREAS ----------

let filtroActual = 'todas';

// Cada filtro tiene su propio mensaje cuando no hay tareas que mostrar.
const MENSAJES_ESTADO_VACIO = {
    PORHACER: '¡Nada pendiente! Todas tus tareas están completadas.',
    COMPLETADA: 'Todavía no has completado ninguna tarea.'
};

const filtrosTodasTareas = document.querySelector('#filtrosTodasTareas');
const buscarTarea = document.querySelector('#buscarTarea');
const filtrarEstadoTarea = document.querySelector('#filtrarEstadoTarea');
const filtrarCategoriaTarea = document.querySelector('#filtrarCategoriaTarea');
const filtrarPrioridadTarea = document.querySelector('#filtrarPrioridadTarea');
const ordenFechaTareas = document.querySelector('#ordenFechaTareas');
const camposFiltrosTodasTareas = {
    busqueda: buscarTarea,
    estado: filtrarEstadoTarea,
    categoria: filtrarCategoriaTarea,
    prioridad: filtrarPrioridadTarea,
    orden: ordenFechaTareas
};

// Los filtros ofrecen las mismas categorías y prioridades que el formulario.
[[grupoCategoriaTarea, filtrarCategoriaTarea], [grupoPrioridadTarea, filtrarPrioridadTarea]].forEach(function ([grupo, filtro]) {
    grupo.querySelectorAll('input[type="radio"]').forEach(function (opcion) {
        filtro.add(new Option(opcion.labels[0].textContent.trim(), opcion.value));
    });
});

function mostrarListaTareas(lista, tareas, prefijoCheckbox, textoVacio) {
    const tabla = lista.closest('.table-responsive');
    const mensaje = tabla.parentElement.querySelector('[data-mensaje-lista]');
    const listaVacia = tareas.length === 0;

    tabla.classList.toggle('d-none', listaVacia);
    mensaje.classList.toggle('d-none', !listaVacia);
    mensaje.querySelector('[data-texto-mensaje-lista]').textContent = listaVacia ? textoVacio : '';
    lista.innerHTML = tareas.map(function (tarea) {
        return crearFilaTarea(tarea, prefijoCheckbox);
    }).join('');
}

// Ordenar primero por fecha y después por hora. Las tareas sin hora quedan al final de su día.
function compararTareasPorFechaYHora(primera, segunda, direccion = -1) {
    const ordenFecha = primera.fecha.localeCompare(segunda.fecha, 'es', { numeric: true });
    if (ordenFecha !== 0) {
        return direccion * ordenFecha;
    }
    if (!primera.hora || !segunda.hora) {
        return Number(!primera.hora) - Number(!segunda.hora);
    }

    return direccion * primera.hora.localeCompare(segunda.hora);
}

function renderTareas(todasLasTareas = obtenerTareas()) {
    const tareasFiltradas = todasLasTareas.filter(function (tarea) {
        return filtroActual === 'todas' || tarea.status === filtroActual;
    });
    tareasFiltradas.sort(compararTareasPorFechaYHora);
    const mensaje = todasLasTareas.length === 0
        ? 'Aún no tienes tareas. Agrega la primera con el formulario de arriba.'
        : MENSAJES_ESTADO_VACIO[filtroActual];
    mostrarListaTareas(listaTareas, tareasFiltradas, 'tarea', mensaje);
}

// Permitir que una búsqueda coincida aunque se escriba sin tildes o mayúsculas.
function normalizarBusqueda(texto) {
    return texto.trim().toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function renderTodasTareas(tareas = obtenerTareas()) {
    if (buscarTarea.value.length > buscarTarea.maxLength) {
        buscarTarea.value = buscarTarea.value.slice(0, buscarTarea.maxLength);
    }
    const tituloBuscado = normalizarBusqueda(buscarTarea.value);
    const estado = filtrarEstadoTarea.value;
    const categoria = filtrarCategoriaTarea.value;
    const prioridad = filtrarPrioridadTarea.value;
    const direccion = ordenFechaTareas.value === 'asc' ? 1 : -1;

    const tareasFiltradas = tareas.filter(function (tarea) {
        return normalizarBusqueda(tarea.titulo).includes(tituloBuscado) &&
            (estado === 'todas' || tarea.status === estado) &&
            (categoria === '' || tarea.categoria === categoria) &&
            (prioridad === '' || tarea.prioridad === prioridad);
    });

    tareasFiltradas.sort(function (primera, segunda) {
        return compararTareasPorFechaYHora(primera, segunda, direccion);
    });
    listaTodasTareas.closest('table').querySelector('[data-columna-fecha]')
        .setAttribute('aria-sort', direccion === 1 ? 'ascending' : 'descending');

    const hayBusquedaOFiltrosAdicionales = tituloBuscado !== '' || categoria !== '' || prioridad !== '';
    let mensaje = 'Ninguna tarea coincide con la búsqueda o los filtros.';
    if (tareas.length === 0) {
        mensaje = 'Aún no tienes tareas. Agrega la primera con el botón Agregar nueva tarea.';
    } else if (!hayBusquedaOFiltrosAdicionales) {
        mensaje = MENSAJES_ESTADO_VACIO[estado] ?? mensaje;
    }
    mostrarListaTareas(listaTodasTareas, tareasFiltradas, 'todas-tarea', mensaje);
}


// ---------- TO-DO-LIST DEL DÍA ----------

const resumenesDia = document.querySelectorAll('[data-resumen-dia]');
const plantillaProgresoDia = document.querySelector('#plantillaProgresoDia');
const tablaCompactaDia = document.querySelector('[data-tabla-dia]');
const listaCompactaDia = document.querySelector('[data-lista-dia]');
const mensajeDia = document.querySelector('[data-mensaje-dia]');

resumenesDia.forEach(function (resumen) {
    resumen.querySelector('[data-contenido-dia]').before(plantillaProgresoDia.content.cloneNode(true));
});

listaCompactaDia.addEventListener('change', gestionarCheckboxTarea);

function crearItemTareaDia(tarea) {
    const titulo = escapeHTML(tarea.titulo);
    const hora = escapeHTML(tarea.hora || '');
    const completada = tarea.status === 'COMPLETADA';
    const idCheckbox = `dia-planificador-${tarea.id}`;

    return `
        <tr role="row" class="${completada ? 'tarea-completada' : ''}">
            <td role="cell" class="tarea-estado">${crearControlEstadoTarea(tarea, idCheckbox, titulo)}</td>
            <td role="cell" class="tarea-hora px-2">
                ${hora ? `<time datetime="${hora}">${hora}</time>` : '—'}
            </td>
            <td role="cell">
                <div class="d-flex align-items-center gap-2">
                    <span class="punto-prioridad" data-prioridad="${tarea.prioridad}">
                        <span class="visually-hidden">Prioridad ${capitalizar(tarea.prioridad)}</span>
                    </span>
                    <label class="tarea-titulo mb-0" for="${idCheckbox}">
                        ${titulo}
                    </label>
                </div>
            </td>
            <td role="cell" class="text-end pe-3">
                <span class="badge etiqueta" data-categoria="${tarea.categoria}">
                    ${capitalizar(tarea.categoria)}
                </span>
            </td>
        </tr>
    `;
}

// Mostrar las tareas de hoy y calcular el mismo progreso para las dos vistas.
function renderTodoDia(tareas = obtenerTareas()) {
    const hoy = obtenerFechaLocal();
    const tareasDelDia = tareas.filter(function (tarea) {
        return tarea.fecha === hoy;
    });

    tareasDelDia.sort(compararTareasPorFechaYHora);

    const total = tareasDelDia.length;
    const completadas = tareasDelDia.filter(function (tarea) {
        return tarea.status === 'COMPLETADA';
    }).length;
    const porcentaje = total === 0 ? 0 : Math.round(completadas / total * 100);

    resumenesDia.forEach(function (resumen) {
        resumen.querySelector('[data-contador-dia]').textContent = `${completadas}/${total}`;

        const progreso = resumen.querySelector('[data-progreso-dia]');
        progreso.classList.toggle('d-none', total === 0);
        progreso.setAttribute('aria-valuenow', porcentaje);
        progreso.setAttribute('aria-valuetext', `${completadas} de ${total} tareas completadas`);
        progreso.querySelector('.progress-bar').style.width = `${porcentaje}%`;

    });

    // Conservar el resumen compacto en el planificador y mostrar la tabla en Mi día.
    mensajeDia.classList.toggle('d-none', total > 0);
    tablaCompactaDia.classList.toggle('d-none', total === 0);
    listaCompactaDia.innerHTML = tareasDelDia.map(crearItemTareaDia).join('');
    mostrarListaTareas(listaMiDia, tareasDelDia, 'mi-dia-tarea', 'No hay tareas programadas para hoy.');
}

// ---------- MENÚ LATERAL Y PREFERENCIAS DE VISTA ----------

const CLAVE_PREFERENCIAS_VISTA = 'planificador-preferencias-vista';

// Guardar la pestaña y los dos grupos de filtros en el navegador.
function guardarPreferenciasVista() {
    const pestana = navegacionPestanas.querySelector('[role="tab"].active')?.id;
    const filtros = Object.fromEntries(Object.entries(camposFiltrosTodasTareas).map(function ([nombre, campo]) {
        return [nombre, campo.value];
    }));

    try {
        localStorage.setItem(CLAVE_PREFERENCIAS_VISTA, JSON.stringify({
            pestana: pestana,
            filtroPlanificador: filtroActual,
            filtrosTodasTareas: filtros
        }));
    } catch (error) {
        console.warn('No fue posible guardar las preferencias de vista:', error);
    }
}

function restaurarPreferenciasVista() {
    let preferencias;
    try {
        preferencias = JSON.parse(localStorage.getItem(CLAVE_PREFERENCIAS_VISTA));
    } catch (error) {
        return;
    }
    if (!preferencias) {
        return;
    }

    aplicarFiltroPlanificador(preferencias.filtroPlanificador);
    Object.entries(camposFiltrosTodasTareas).forEach(function ([nombre, campo]) {
        const valor = preferencias.filtrosTodasTareas?.[nombre];
        if (typeof valor !== 'string') {
            return;
        }

        if (campo === buscarTarea) {
            campo.value = valor.slice(0, campo.maxLength);
        } else if (Array.from(campo.options).some(function (opcion) { return opcion.value === valor; })) {
            campo.value = valor;
        }
    });

    const pestana = Array.from(navegacionPestanas.querySelectorAll('[role="tab"]')).find(function (boton) {
        return boton.id === preferencias.pestana;
    });
    if (pestana) {
        window.bootstrap?.Tab.getOrCreateInstance(pestana).show();
    }
}

function actualizarEncabezadoVista(pestana = navegacionPestanas.querySelector('[aria-selected="true"]')) {
    tituloVista.textContent = pestana.textContent.trim();
}

// Al alternar el menú, Bootstrap también recoge la hamburguesa y el espaciador.
function actualizarEstadoMenuLateral() {
    const abierto = menuLateral.classList.contains('show');
    const superpuesto = abierto && vistaMovil.matches;
    document.body.classList.toggle('menu-movil-abierto', superpuesto);
    areaPlanificador.inert = superpuesto;
    barraOrganizacion.inert = superpuesto;
    const etiqueta = abierto ? 'Cerrar menú' : 'Abrir menú';
    btnMenuInterior.setAttribute('aria-label', etiqueta);
    btnMenuInterior.title = etiqueta;
    [btnMenuInterior, btnAbrirMenuLateral].forEach(function (boton) {
        boton.setAttribute('aria-expanded', abierto);
    });
}

// Marcar el destino desde el inicio de la transición para animar la barra móvil.
menuLateral.addEventListener('show.bs.collapse', function () {
    menuLateral.classList.add('menu-desplegado');
});

menuLateral.addEventListener('hide.bs.collapse', function () {
    menuLateral.classList.remove('menu-desplegado');
});

menuLateral.addEventListener('shown.bs.collapse', function () {
    actualizarEstadoMenuLateral();
    const destino = vistaMovil.matches ? navegacionPestanas.querySelector('[aria-selected="true"]') : btnMenuInterior;
    destino?.focus({ preventScroll: true });
});

menuLateral.addEventListener('hidden.bs.collapse', function () {
    actualizarEstadoMenuLateral();
    const control = vistaMovil.matches ? btnMenuInterior : btnAbrirMenuLateral;
    const foco = enfocarVistaAlCerrarMenu ? document.querySelector('#vistas-contenido .tab-pane.active') : control;
    foco?.focus({ preventScroll: true });
    enfocarVistaAlCerrarMenu = false;
});

fondoMenuLateral.addEventListener('click', function () {
    if (menuLateral.classList.contains('show')) {
        btnMenuInterior.click();
    }
});

menuLateral.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && vistaMovil.matches && menuLateral.classList.contains('show')) {
        event.preventDefault();
        btnMenuInterior.click();
    }
});

vistaMovil.addEventListener('change', function () {
    actualizarEstadoMenuLateral();
    if (vistaMovil.matches && menuLateral.classList.contains('show') && !menuLateral.contains(document.activeElement)) {
        btnMenuInterior.focus({ preventScroll: true });
    }
});

function cerrarMenuAlCambiarVista() {
    if (!vistaMovil.matches || !menuLateral.classList.contains('show')) {
        return;
    }

    enfocarVistaAlCerrarMenu = true;
    btnMenuInterior.click();
}

// Un toque en la pestaña actual también cierra el menú en pantallas estrechas.
navegacionPestanas.addEventListener('click', function (event) {
    if (event.target.closest('[role="tab"]')) {
        cerrarMenuAlCambiarVista();
    }
});

navegacionPestanas.addEventListener('shown.bs.tab', function (event) {
    guardarPreferenciasVista();
    actualizarEncabezadoVista(event.target);
    cerrarMenuAlCambiarVista();
    // Actualizar el resumen al volver a una de las vistas, incluso si cambió el día.
    if (event.target.matches('#tab-planificador, #tab-midia')) {
        renderTodoDia();
    }
});


// ---------- CALENDARIO ----------

const plantillaCalendario = document.querySelector('#plantillaCalendario');
const calendarios = document.querySelectorAll('[data-calendario]');
const panelTareasCalendario = document.querySelector('#panelTareasCalendario');
const formatoMesCalendario = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' });
const formatoDiaCalendario = new Intl.DateTimeFormat('es-CO', { dateStyle: 'full' });

// Ambas vistas comparten el día seleccionado y el mes visible.
const diaCalendario = new Date();
const mesCalendario = new Date(diaCalendario);
mesCalendario.setDate(1);

function seleccionarDiaCalendario(anio, mes, dia) {
    diaCalendario.setFullYear(anio, mes, dia);
    mesCalendario.setFullYear(anio, mes, 1);
}

function sePuedeProgramarDiaCalendario(ahora = new Date()) {
    const inicioHoy = new Date(ahora);
    inicioHoy.setHours(0, 0, 0, 0);
    return diaCalendario >= inicioHoy;
}

function crearCeldaCalendario(fecha, hoy, fechaSeleccionada, tareas) {
    const fechaISO = obtenerFechaLocal(fecha);
    const esHoy = fechaISO === obtenerFechaLocal(hoy);
    const seleccionada = fechaISO === fechaSeleccionada;
    const fueraDelMes = fecha.getMonth() !== mesCalendario.getMonth();

    // Mostrar un punto por cada prioridad distinta y anunciar las prioridades junto con la fecha.
    const niveles = NIVELES_PRIORIDAD.filter(function (prioridad) {
        return tareas.some(function (tarea) { return tarea.prioridad === prioridad; });
    });
    const puntos = niveles.map(function (nivel) {
        return `<span class="punto-prioridad" data-prioridad="${nivel}"></span>`;
    }).join('');

    let etiqueta = formatoDiaCalendario.format(fecha);
    if (tareas.length > 0) {
        etiqueta += `, ${tareas.length} ${tareas.length === 1 ? 'tarea' : 'tareas'}`;
    }
    if (niveles.length > 0) {
        etiqueta += `, ${niveles.length === 1 ? 'prioridad' : 'prioridades'} ${niveles.join(', ')}`;
    }

    return `
        <td class="p-0">
            <button type="button" class="btn dia-calendario" data-fecha="${fechaISO}"
                data-fuera-mes="${fueraDelMes}"
                aria-label="${etiqueta}" aria-pressed="${seleccionada}"
                ${esHoy ? 'aria-current="date"' : ''}>
                <span class="numero-calendario" aria-hidden="true">${fecha.getDate()}</span>
                <span class="puntos-calendario" aria-hidden="true">${puntos}</span>
            </button>
        </td>`;
}

function renderCalendarios(tareas = obtenerTareas()) {
    const hoy = new Date();
    const nombreMes = capitalizar(formatoMesCalendario.format(mesCalendario));
    const fechaSeleccionada = obtenerFechaLocal(diaCalendario);
    const nombreDia = capitalizar(formatoDiaCalendario.format(diaCalendario));
    const sePuedeProgramar = sePuedeProgramarDiaCalendario(hoy);
    const tareasPorFecha = new Map();

    tareas.forEach(function (tarea) {
        const tareasDeLaFecha = tareasPorFecha.get(tarea.fecha) || [];
        tareasDeLaFecha.push(tarea);
        tareasPorFecha.set(tarea.fecha, tareasDeLaFecha);
    });

    const tareasDelDia = tareasPorFecha.get(fechaSeleccionada) || [];
    tareasDelDia.sort(compararTareasPorFechaYHora);

    // Empezar el lunes y dibujar seis semanas para mantener la altura al cambiar de mes.
    const fecha = new Date(mesCalendario);
    const desfase = (fecha.getDay() + 6) % 7;
    fecha.setDate(1 - desfase);
    let filas = '';

    for (let semana = 0; semana < 6; semana++) {
        filas += '<tr>';
        for (let dia = 0; dia < 7; dia++) {
            const tareasDeLaFecha = tareasPorFecha.get(obtenerFechaLocal(fecha)) || [];
            filas += crearCeldaCalendario(fecha, hoy, fechaSeleccionada, tareasDeLaFecha);
            fecha.setDate(fecha.getDate() + 1);
        }
        filas += '</tr>';
    }

    calendarios.forEach(function (calendario) {
        const mes = calendario.querySelector('[data-mes-calendario]');
        if (mes.textContent !== nombreMes) {
            mes.textContent = nombreMes;
        }
        calendario.querySelector('[data-dias-calendario]').innerHTML = filas;
    });

    // Solo la pestaña Calendario muestra las tareas y permite agregar desde la fecha seleccionada.
    const fechaPanel = panelTareasCalendario.querySelector('[data-fecha-seleccionada]');
    if (fechaPanel.dateTime !== fechaSeleccionada) {
        fechaPanel.dateTime = fechaSeleccionada;
        fechaPanel.textContent = nombreDia;
    }

    panelTareasCalendario.querySelector('[data-agregar-calendario]').disabled = !sePuedeProgramar;
    panelTareasCalendario.querySelector('[data-aviso-fecha-pasada]').classList.toggle('d-none', sePuedeProgramar);
    mostrarListaTareas(listaTareasCalendario, tareasDelDia, 'calendario-tarea', 'No hay tareas programadas para esta fecha.');
}

calendarios.forEach(function (calendario) {
    calendario.append(plantillaCalendario.content.cloneNode(true));

    calendario.addEventListener('click', function (event) {
        const controlMes = event.target.closest('[data-cambiar-mes]');
        if (controlMes) {
            mesCalendario.setMonth(mesCalendario.getMonth() + Number(controlMes.dataset.cambiarMes));
            renderCalendarios();
            return;
        }

        const botonDia = event.target.closest('[data-fecha]');
        if (!botonDia) {
            return;
        }

        const fechaElegida = botonDia.dataset.fecha;
        const [anio, mes, dia] = fechaElegida.split('-').map(Number);
        seleccionarDiaCalendario(anio, mes - 1, dia);

        renderCalendarios();
        calendario.querySelector(`[data-fecha="${fechaElegida}"]`)?.focus();
    });
});

// ---------- ACTUALIZAR LAS VISTAS ----------

function renderAplicacion() {
    // Preparar los datos una vez para actualizar todas las vistas con las mismas tareas.
    const tareas = obtenerTareas();
    renderTareas(tareas);
    renderTodasTareas(tareas);
    renderTodoDia(tareas);
    renderCalendarios(tareas);
}

function mostrarAvisoTareas(mensaje = '') {
    avisoTareasGuardadas.textContent = mensaje;
    avisoTareasGuardadas.classList.toggle('d-none', mensaje === '');
}

function recargarTareasGuardadas() {
    const estado = taskManager.load();
    mostrarAvisoTareas(estado.aviso);
    renderAplicacion();
    return estado;
}

function avisarErrorTarea(error) {
    recargarTareasGuardadas();
    mostrarAvisoOperacionTarea(error.message, 'error');
}

// Reflejar las operaciones realizadas desde otras pestañas del navegador.
window.addEventListener('storage', function (event) {
    if (event.storageArea === localStorage && [TaskManager.clave, 'tasks', 'planificadorTareas', null].includes(event.key)) {
        recargarTareasGuardadas();
    }
});


// ---------- CONFIRMAR ELIMINACIÓN DE UNA TAREA ----------

async function confirmarEliminacionTarea(taskId) {
    const resultado = await Swal.fire({
        icon: 'warning',
        title: '¿Eliminar esta tarea?',
        text: 'Esta acción no se puede deshacer.',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: COLOR_PRINCIPAL,
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO,
        reverseButtons: true
    });

    if (!resultado.isConfirmed) {
        return;
    }

    try {
        await taskManager.deleteTask(taskId);
        mostrarAvisoTareas();
        renderAplicacion();
        mostrarAvisoOperacionTarea('Tarea eliminada');
    } catch (error) {
        avisarErrorTarea(error);
    }
}


// ---------- EVENTOS DE LA LISTA DE TAREAS ----------

async function gestionarCheckboxTarea(event) {
    const checkbox = event.target;
    if (!checkbox.matches('input[type="checkbox"]')) {
        return;
    }

    const estado = checkbox.checked ? 'COMPLETADA' : 'PORHACER';
    try {
        await taskManager.setTaskStatus(checkbox.dataset.id, estado);
        const teniaFoco = document.activeElement === checkbox;
        mostrarAvisoTareas();
        renderAplicacion();
        if (teniaFoco) {
            document.getElementById(checkbox.id)?.focus({ preventScroll: true });
        }
    } catch (error) {
        avisarErrorTarea(error);
    }
}

// Las tablas comparten las acciones de editar y eliminar.
function gestionarAccionesTarea(event) {

    const botonEditar = event.target.closest('.edit-button');
    const botonEliminar = event.target.closest('.delete-button');

    if (!botonEditar && !botonEliminar) {
        return;
    }

    // Identificar la fila de la tarea seleccionada.
    const botonAccionado = botonEditar || botonEliminar;
    const parentTask = botonAccionado.closest('tr');

    if (!parentTask) {
        return;
    }

    // Obtener el identificador de la tarea.
    const taskId = Number(parentTask.dataset.taskId);

    if (!Number.isInteger(taskId)) {
        return;
    }

    // Comprobar que la tarea exista.
    const task = taskManager.getTaskById(taskId);

    if (!task) {
        return;
    }

    // Abrir el formulario de edición.
    if (botonEditar) {
        bootstrap.Modal.getOrCreateInstance(modalTarea).show(botonEditar);
        return;
    }

    // Eliminar la tarea seleccionada.
    if (botonEliminar) {
        confirmarEliminacionTarea(taskId);
    }
}

[listaTareas, listaTodasTareas, listaMiDia, listaTareasCalendario].forEach(function (lista) {
    lista.addEventListener('click', gestionarAccionesTarea);
    lista.addEventListener('change', gestionarCheckboxTarea);
});


// ---------- FILTROS DE LA LISTA ----------

function aplicarFiltroPlanificador(filtro) {
    filtroActual = botonesFiltroPlanificador.has(filtro) ? filtro : 'todas';
    botonesFiltroPlanificador.forEach(function (boton, estado) {
        const activo = estado === filtroActual;
        boton.classList.toggle('active', activo);
        boton.setAttribute('aria-pressed', activo);
    });
}

botonesFiltroPlanificador.forEach(function (boton, filtro) {
    boton.addEventListener('click', function () {
        aplicarFiltroPlanificador(filtro);
        renderTareas();
        guardarPreferenciasVista();
    });
});

function actualizarFiltrosTodasTareas() {
    renderTodasTareas();
    guardarPreferenciasVista();
}

Object.values(camposFiltrosTodasTareas).forEach(function (campo) {
    campo.addEventListener(campo === buscarTarea ? 'input' : 'change', actualizarFiltrosTodasTareas);
});

filtrosTodasTareas.addEventListener('submit', function (event) {
    // Los filtros se aplican al cambiar. Enter solo debe impedir el envío del formulario.
    event.preventDefault();
});

document.querySelector('#btnRestablecerFiltros').addEventListener('click', function () {
    filtrosTodasTareas.reset();
    actualizarFiltrosTodasTareas();
});


// ---------- MODAL PARA AGREGAR Y EDITAR TAREAS ----------

const modalTarea = document.querySelector('#modalNuevaTarea');
const cuerpoModalNuevaTarea = document.querySelector('#cuerpoModalNuevaTarea');
const tituloModalTarea = document.querySelector('#tituloModalNuevaTarea');
const ubicacionFormularioTarea = document.querySelector('#ubicacionFormularioTarea');
const btnGuardarTareaEnLinea = document.querySelector('#btnGuardarTareaEnLinea');
const btnGuardarTareaEnModal = modalTarea.querySelector('[form="formTarea"]');
const avisoGuardadoTarea = document.querySelector('#avisoGuardadoTarea');
let edicionTarea = null;
let fechaAntesDeSugerir = null;
let guardandoTarea = false;

// Crear y editar comparten el formulario. Al editar, el borrador se recupera al cerrar.
modalTarea.addEventListener('show.bs.modal', function (event) {
    if (guardandoTarea) {
        event.preventDefault();
        return;
    }
    const boton = event.relatedTarget;
    const fechaInicial = boton?.dataset.fechaInicial;
    if (fechaInicial === 'calendario' && !sePuedeProgramarDiaCalendario()) {
        event.preventDefault();
        renderCalendarios();
        return;
    }

    if (boton?.matches('.edit-button')) {
        const tarea = taskManager.getTaskById(boton.closest('tr').dataset.taskId);
        if (!tarea) {
            event.preventDefault();
            return;
        }
        edicionTarea = { tarea, borrador: obtenerDatosFormularioTarea(), lista: boton.closest('tbody') };
        cargarDatosFormularioTarea(datosDeTarea(tarea));
    }

    tituloModalTarea.textContent = edicionTarea ? 'Editar tarea' : 'Agregar nueva tarea';
    btnGuardarTareaEnModal.textContent = edicionTarea ? 'Guardar cambios' : 'Guardar';
    cuerpoModalNuevaTarea.append(formTarea);
    btnGuardarTareaEnLinea.classList.add('d-none');
    limpiarCamposInvalidos();
    ocultarErroresFormulario();
    avisoGuardadoTarea.classList.add('d-none');
    fechaInput.min = obtenerFechaLocal();

    if (fechaInicial === 'calendario') {
        fechaAntesDeSugerir = fechaInput.value;
        fechaInput.value = obtenerFechaLocal(diaCalendario);
    } else if (fechaInicial === 'hoy' && fechaInput.value === '') {
        fechaAntesDeSugerir = '';
        fechaInput.value = fechaInput.min;
    }
});

// Solo una fecha elegida en el formulario pasa a ser parte del borrador compartido.
fechaInput.addEventListener('input', function () {
    fechaAntesDeSugerir = null;
});

modalTarea.addEventListener('shown.bs.modal', function () {
    tituloInput.focus();
});

modalTarea.addEventListener('hide.bs.modal', function (event) {
    if (guardandoTarea) {
        event.preventDefault();
    }
});

modalTarea.addEventListener('hidden.bs.modal', function () {
    if (fechaAntesDeSugerir !== null) {
        fechaInput.value = fechaAntesDeSugerir;
        fechaAntesDeSugerir = null;
    }
    ubicacionFormularioTarea.append(formTarea);
    btnGuardarTareaEnLinea.classList.remove('d-none');
    limpiarCamposInvalidos();
    ocultarErroresFormulario();
    avisoGuardadoTarea.classList.add('d-none');

    if (edicionTarea) {
        const { tarea, borrador, lista } = edicionTarea;
        cargarDatosFormularioTarea(borrador);
        edicionTarea = null;
        const accion = lista.querySelector(`[data-task-id="${tarea.id}"] .edit-button`) || lista.closest('.tab-pane');
        accion?.focus({ preventScroll: true });
    }
});


// ---------- EVENTO DEL FORMULARIO ----------

formTarea.addEventListener('submit', async function (event) {

    event.preventDefault();
    if (guardandoTarea) {
        return;
    }

    const data = obtenerDatosFormularioTarea();
    const tareaOriginal = edicionTarea?.tarea;
    const errores = validarFormularioTarea(data, tareaOriginal);
    const enModal = modalTarea.contains(formTarea);

    limpiarCamposInvalidos();
    ocultarErroresFormulario();
    avisoGuardadoTarea.classList.add('d-none');

    if (errores.length > 0) {

        marcarCamposInvalidos(errores);

        if (enModal) {
            mostrarErroresEnModal(errores);
            enfocarCampoInvalido(errores[0].idCampo);
            return;
        }

        const alerta = formularioVacio(data)
            ? alertaFormularioVacio()
            : alertaCamposIncompletos(errores);

        alerta.then(function () {
            enfocarCampoInvalido(errores[0].idCampo);
        });

        return;
    }

    guardandoTarea = true;
    btnGuardarTareaEnLinea.disabled = true;
    btnGuardarTareaEnModal.disabled = true;
    const detalles = { hora: data.hora, categoria: data.categoria, prioridad: data.prioridad };
    try {
        if (tareaOriginal) {
            await taskManager.updateTask(tareaOriginal.id, {
                name: data.titulo.trim(),
                description: data.notas.trim(),
                dueDate: data.fecha,
                ...detalles
            }, tareaOriginal);
        } else {
            await taskManager.addTask(data.titulo.trim(), data.notas.trim(), data.fecha, 'PORHACER', detalles);
        }
    } catch (error) {
        recargarTareasGuardadas();
        avisoGuardadoTarea.textContent = error.message;
        avisoGuardadoTarea.classList.remove('d-none');
        avisoGuardadoTarea.focus();
        return;
    } finally {
        guardandoTarea = false;
        btnGuardarTareaEnLinea.disabled = false;
        btnGuardarTareaEnModal.disabled = false;
    }

    if (!tareaOriginal) {
        fechaAntesDeSugerir = null;
        formTarea.reset();
        actualizarContadoresTarea();
    }
    mostrarAvisoTareas();
    renderAplicacion();

    const mensaje = tareaOriginal ? 'Tarea actualizada' : 'Tarea agregada';
    if (enModal) {
        modalTarea.addEventListener('hidden.bs.modal', function () {
            mostrarAvisoOperacionTarea(mensaje);
        }, { once: true });
        bootstrap.Modal.getInstance(modalTarea).hide();
    } else {
        mostrarAvisoOperacionTarea(mensaje);
    }
});


// ---------- LIMPIAR ERRORES DEL FORMULARIO ----------

function quitarErrorDelCampo(event) {
    const campo = event.target.closest('.grupo-opciones-tarea') || event.target;
    limpiarMarcaCampo(campo);
    listaErrores.querySelector(`[data-campo="${campo.id}"]`)?.remove();
    if (listaErrores.childElementCount === 0) {
        alertaFormulario.classList.add('d-none');
    }
}

// Los campos de texto, fecha y opciones notifican sus cambios con el mismo evento.
formTarea.addEventListener('input', quitarErrorDelCampo);


// ---------- AL CARGAR LA PÁGINA ----------

actualizarEstadoMenuLateral();
restaurarPreferenciasVista();
actualizarEncabezadoVista();
const estadoTareas = recargarTareasGuardadas();
if (estadoTareas.primerUso) {
    taskManager.inicializarEjemplos().then(renderAplicacion).catch(function (error) {
        mostrarAvisoTareas(error.message);
    });
}

actualizarContadoresTarea();
