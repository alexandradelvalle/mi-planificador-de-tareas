
// ---------- SELECCIONAR ELEMENTOS DEL HTML ----------

const formTarea = document.querySelector('#formTarea');
const tituloInput = document.querySelector('#tituloTarea');
const notasInput = document.querySelector('#notasTarea');
const fechaInput = document.querySelector('#fechaTarea');
const horaInput = document.querySelector('#horaTarea');
const categoriaSelect = document.querySelector('#categoriaTarea');
const prioridadSelect = document.querySelector('#prioridadTarea');

const listaTareas = document.querySelector('#listaTareas');
const listaTareasDia = document.querySelector('#listaTareasDia');

const contadorTareasDia = document.querySelector('#contadorTareasDia');
const contadorTitulo = document.querySelector('#contadorTitulo');
const contadorNotas = document.querySelector('#contadorNotas');

const mensajeSinTareas = document.querySelector('#mensajeSinTareas');

const btnTodas = document.querySelector('#btnTodas');
const btnPendientes = document.querySelector('#btnPendientes');
const btnCompletadas = document.querySelector('#btnCompletadas');

// Colores de la paleta del planificador.
const COLOR_PRINCIPAL = '#946580';
const COLOR_TEXTO = '#57354D';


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
taskManager.load();


// ---------- OBTENER LAS TAREAS ----------

function obtenerTareas() {

    return taskManager.tasks.map(function (tarea) {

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
    });
}


// ---------- LEER LOS DATOS DEL FORMULARIO ----------

function getFormData() {

    return {
        titulo: tituloInput.value,
        notas: notasInput.value,
        fecha: fechaInput.value,
        hora: horaInput.value,
        categoria: categoriaSelect.value,
        prioridad: prioridadSelect.value
    };
}


// ---------- CONTADOR DE CARACTERES ----------

function actualizarContador(input, contador, maximo) {

    contador.textContent = `${input.value.length}/${maximo}`;
}

tituloInput.addEventListener('input', function () {
    actualizarContador(tituloInput, contadorTitulo, 100);
});

notasInput.addEventListener('input', function () {
    actualizarContador(notasInput, contadorNotas, 250);
});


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
function validarFechaHora(fechaCampo, horaCampo) {
    const ahora = new Date();
    const hoy = obtenerFechaLocal(ahora);

    // Actualizar la fecha mínima al guardar por si la página quedó abierta después de medianoche.
    fechaCampo.min = hoy;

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

function validFormFieldInput(data) {

    const errores = [];

    if (data.titulo.trim() === '') {
        errores.push({
            idCampo: 'tituloTarea',
            mensaje: 'Escribe un título para la tarea'
        });
    }

    const errorFechaHora = validarFechaHora(fechaInput, horaInput);
    if (errorFechaHora) {
        errores.push(errorFechaHora);
    }

    if (data.categoria === '') {
        errores.push({
            idCampo: 'categoriaTarea',
            mensaje: 'Elige una categoría'
        });
    }

    if (data.prioridad === '') {
        errores.push({
            idCampo: 'prioridadTarea',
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

function alertaFormularioVacio() {

    return Swal.fire({
        icon: 'warning',
        title: 'Aún no has completado nada',
        text: 'Llena los campos marcados con * para crear tu tarea.',
        confirmButtonText: 'Entendido',
        confirmButtonColor: COLOR_PRINCIPAL,
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO,
        returnFocus: false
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
        return Swal.fire({
            icon: 'warning',
            title: tituloFechaHora,
            text: errores[0].mensaje,
            confirmButtonText: 'Entendido',
            confirmButtonColor: COLOR_PRINCIPAL,
            iconColor: COLOR_PRINCIPAL,
            color: COLOR_TEXTO,
            returnFocus: false
        });
    }

    const items = errores.map(function (error) {
        return '<li>' + error.mensaje + '</li>';
    }).join('');

    return Swal.fire({
        icon: 'warning',
        title: 'Revisa los datos de la tarea',
        html: '<p class="mb-2">Corrige estos campos para guardar la tarea.</p>' +
            '<ul style="text-align:left; display:inline-block; margin:0;">' +
            items +
            '</ul>',
        confirmButtonText: 'Entendido',
        confirmButtonColor: COLOR_PRINCIPAL,
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO,
        returnFocus: false
    });
}


function alertaTareaGuardada() {

    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Tarea agregada',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO
    });
}


function alertaTareaEliminada() {

    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Tarea eliminada',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO
    });
}



// Marcar en rojo los campos que contienen errores.
function marcarCamposInvalidos(errores) {

    errores.forEach(function (error) {
        document.getElementById(error.idCampo).classList.add('is-invalid');
    });
}


// Quitar las marcas de error anteriores.
function limpiarCamposInvalidos() {

    formTarea.querySelectorAll('.is-invalid').forEach(function (campo) {
        campo.classList.remove('is-invalid');
    });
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


// Colores de las etiquetas según la opción seleccionada.
const COLOR_CATEGORIA = {
    trabajo: 'bg-primary-subtle text-primary-emphasis',
    personal: 'bg-secondary-subtle text-secondary-emphasis',
    estudio: 'bg-info-subtle text-info-emphasis',
    salud: 'bg-success-subtle text-success-emphasis',
    ocio: 'bg-warning-subtle text-warning-emphasis'
};

const COLOR_PRIORIDAD = {
    alta: 'bg-danger-subtle text-danger-emphasis',
    media: 'bg-warning-subtle text-warning-emphasis',
    baja: 'bg-success-subtle text-success-emphasis'
};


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


// Crear una fila de la tabla para cada tarea.
function crearFilaTarea(tarea) {

    const titulo = escapeHTML(tarea.titulo);
    const notas = escapeHTML(tarea.notas);

    const completada = tarea.status === 'COMPLETADA';

    const celdaNotas = tarea.notas.trim() === ''
        ? '<span class="text-secondary">—</span>'
        : '<span class="d-block text-truncate" title="' +
        notas + '">' + notas + '</span>';

    const celdaHora = tarea.hora === ''
        ? '<span class="text-secondary">—</span>'
        : '<i class="bi bi-clock me-1 text-secondary" aria-hidden="true"></i>' +
        '<time datetime="' + tarea.hora + '">' + tarea.hora + '</time>';

    return '' +
        '<tr data-task-id="' + tarea.id + '" class="' +
        (completada ? 'table-secondary text-secondary opacity-50' : '') +
        '">' +

        // Checkbox original para completar o descompletar.
        '<td class="text-center">' +
        '<input class="form-check-input" type="checkbox" ' +
        (completada ? 'checked ' : '') +
        'id="tarea-' + tarea.id + '" ' +
        'data-id="' + tarea.id + '" ' +
        'aria-label="Completar ' + titulo + '">' +
        '</td>' +

        // Nombre de la tarea.
        '<td class="text-start">' +
        '<label for="tarea-' + tarea.id +
        '" class="d-block text-truncate mb-0 fw-normal ' +
        (completada ? 'text-decoration-line-through' : '') +
        '" title="' + titulo + '">' +
        titulo +
        '</label>' +
        '</td>' +

        // Descripción.
        '<td class="text-start">' + celdaNotas + '</td>' +

        // Fecha.
        '<td class="text-start text-nowrap">' +
        '<i class="bi bi-calendar-event me-1 text-secondary" aria-hidden="true"></i>' +
        '<time datetime="' + tarea.fecha + '">' +
        formatearFecha(tarea.fecha) +
        '</time>' +
        '</td>' +

        // Hora.
        '<td class="text-start text-nowrap">' + celdaHora + '</td>' +

        // Categoría.
        '<td class="text-start">' +
        '<span class="badge rounded-pill fw-normal ' +
        COLOR_CATEGORIA[tarea.categoria] + '">' +
        capitalizar(tarea.categoria) +
        '</span>' +
        '</td>' +

        // Prioridad.
        '<td class="text-start">' +
        '<span class="badge rounded-pill fw-normal ' +
        COLOR_PRIORIDAD[tarea.prioridad] + '">' +
        capitalizar(tarea.prioridad) +
        '</span>' +
        '</td>' +

        // Acciones: editar y eliminar.
        '<td>' +
        '<div class="d-flex justify-content-center gap-3">' +

        '<button type="button" class="btn btn-sm text-secondary p-0 edit-button" ' +
        'aria-label="Editar tarea">' +
        '<i class="bi bi-pencil"></i>' +
        '</button>' +

        '<button type="button" class="btn btn-sm text-secondary p-0 delete-button" ' +
        'aria-label="Eliminar tarea">' +
        '<i class="bi bi-trash"></i>' +
        '</button>' +

        '</div>' +
        '</td>' +

        '</tr>';
}


// ---------- FILTRAR Y MOSTRAR TAREAS ----------

let filtroActual = 'todas';

function renderTareas() {

    const todasLasTareas = obtenerTareas();

    const tareasFiltradas = todasLasTareas.filter(function (tarea) {

        if (filtroActual === 'pendientes') {
            return tarea.status === 'PORHACER';
        }

        if (filtroActual === 'completadas') {
            return tarea.status === 'COMPLETADA';
        }

        return true;
    });

    listaTareas.innerHTML = tareasFiltradas.map(crearFilaTarea).join('');
}


// ---------- TO-DO-LIST DEL DÍA ----------

function obtenerFechaHoy() {

    const hoy = new Date();

    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    return anio + '-' + mes + '-' + dia;
}


// Dibujar las tareas que tienen fecha de hoy.
function renderTodoDia() {

    const hoy = obtenerFechaHoy();

    const tareasDelDia = obtenerTareas().filter(function (tarea) {
        return tarea.fecha === hoy;
    });

    mensajeSinTareas.classList.toggle('d-none', tareasDelDia.length > 0);

    const completadas = tareasDelDia.filter(function (tarea) {
        return tarea.status === 'COMPLETADA';
    }).length;

    contadorTareasDia.innerHTML =
        completadas + '/' + tareasDelDia.length +
        '<span class="visually-hidden"> tareas completadas</span>';

    const colorCirculo = {
        alta: 'bg-danger',
        media: 'bg-warning',
        baja: 'bg-success'
    };

    listaTareasDia.innerHTML = tareasDelDia.map(function (tarea) {

        const titulo = escapeHTML(tarea.titulo);
        const hora = tarea.hora === '' ? '—' : tarea.hora;
        const completada = tarea.status === 'COMPLETADA';

        return `
            <li class="list-group-item d-flex align-items-center flex-nowrap gap-3
                ${completada ? 'bg-body-secondary text-secondary opacity-50' : ''}">

                <input
                    class="form-check-input mt-0"
                    type="checkbox"
                    id="dia-${tarea.id}"
                    data-id="${tarea.id}"
                    ${completada ? 'checked' : ''}
                    aria-label="Completar ${titulo}"
                >

                <span class="small text-secondary flex-shrink-0 text-start"
                    style="width: 3.5rem;">
                    ${hora}
                </span>

                <span class="d-inline-block p-2 rounded-circle ${colorCirculo[tarea.prioridad]}">
                    <span class="visually-hidden">
                        Prioridad ${capitalizar(tarea.prioridad)}
                    </span>
                </span>

                <label class="flex-grow-1 text-truncate mb-0"
                    style="min-width: 0;"
                    for="dia-${tarea.id}">
                    <span class="${completada ? 'text-decoration-line-through' : ''}">
                        ${titulo}
                    </span>
                </label>

                <span class="badge rounded-pill fw-normal ${COLOR_CATEGORIA[tarea.categoria]}">
                    ${capitalizar(tarea.categoria)}
                </span>
            </li>
        `;

    }).join('');
}


// ---------- ACTUALIZAR LAS VISTAS ----------

function renderAplicacion() {
    renderTareas();
    renderTodoDia();
}


// ---------- ACTUALIZAR EL ESTADO DE UNA TAREA ----------

function cambiarEstadoTarea(taskId) {

    // Recuperar la tarea seleccionada desde TaskManager.
    const task = taskManager.getTaskById(Number(taskId));

    if (!task) {
        return;
    }

    // Alternar entre pendiente y completada.
    task.status = task.status === 'PORHACER'
        ? 'COMPLETADA'
        : 'PORHACER';

    // Guardar los cambios y actualizar ambas vistas.
    taskManager.save();
    renderAplicacion();
}


// ---------- EVENTOS DE LOS CHECKBOXES ----------

// Detectar cambios en la lista general.
listaTareas.addEventListener('change', function (event) {

    if (event.target.matches('input[type="checkbox"]')) {
        cambiarEstadoTarea(event.target.dataset.id);
    }
});


// Detectar cambios en el To-do-list del día.
listaTareasDia.addEventListener('change', function (event) {

    if (event.target.matches('input[type="checkbox"]')) {
        cambiarEstadoTarea(event.target.dataset.id);
    }
});


// ---------- EDITAR UNA TAREA ----------

async function editarTarea(taskId) {

    const task = taskManager.getTaskById(taskId);

    if (!task) {
        return;
    }

    const resultado = await Swal.fire({
        title: 'Editar tarea',
        confirmButtonText: 'Guardar cambios',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: COLOR_PRINCIPAL,
        cancelButtonColor: '#8a8a8a',
        color: COLOR_TEXTO,
        showCancelButton: true,
        focusConfirm: false,
        returnFocus: false,

        html: `
            <div class="text-start">

                <label for="editarTitulo" class="form-label mt-2">
                    Título <span class="text-danger">*</span>
                </label>
                <input
                    id="editarTitulo"
                    class="form-control"
                    maxlength="100"
                    value="${escapeHTML(task.name)}"
                >

                <label for="editarNotas" class="form-label mt-3">
                    Notas
                </label>
                <textarea
                    id="editarNotas"
                    class="form-control"
                    maxlength="250"
                    rows="3"
                >${escapeHTML(task.description)}</textarea>

                <label for="editarFecha" class="form-label mt-3">
                    Fecha <span class="text-danger">*</span>
                </label>
                <input
                    id="editarFecha"
                    type="date"
                    class="form-control"
                    value="${escapeHTML(task.dueDate)}"
                    min="${obtenerFechaLocal()}"
                >

                <label for="editarHora" class="form-label mt-3">
                    Hora
                </label>
                <input
                    id="editarHora"
                    type="time"
                    class="form-control"
                    value="${escapeHTML(task.hora)}"
                >

                <label for="editarCategoria" class="form-label mt-3">
                    Categoría <span class="text-danger">*</span>
                </label>
                <select id="editarCategoria" class="form-select">
                    <option value="">Selecciona una categoría</option>
                    <option value="trabajo">Trabajo</option>
                    <option value="personal">Personal</option>
                    <option value="estudio">Estudio</option>
                    <option value="salud">Salud</option>
                    <option value="ocio">Ocio</option>
                </select>

                <label for="editarPrioridad" class="form-label mt-3">
                    Prioridad <span class="text-danger">*</span>
                </label>
                <select id="editarPrioridad" class="form-select">
                    <option value="">Selecciona una prioridad</option>
                    <option value="alta">Alta</option>
                    <option value="media">Media</option>
                    <option value="baja">Baja</option>
                </select>

            </div>
        `,

        didOpen: function () {
            document.querySelector('#editarCategoria').value = task.categoria;
            document.querySelector('#editarPrioridad').value = task.prioridad;
        },

        preConfirm: function () {
            const fechaEditar = document.querySelector('#editarFecha');
            const horaEditar = document.querySelector('#editarHora');

            const data = {
                titulo: document.querySelector('#editarTitulo').value.trim(),
                notas: document.querySelector('#editarNotas').value.trim(),
                fecha: fechaEditar.value,
                hora: horaEditar.value,
                categoria: document.querySelector('#editarCategoria').value,
                prioridad: document.querySelector('#editarPrioridad').value
            };

            const errores = [];

            if (data.titulo === '') {
                errores.push('Escribe un título para la tarea.');
            }

            const errorFechaHora = validarFechaHora(fechaEditar, horaEditar);
            if (errorFechaHora) {
                errores.push(errorFechaHora.mensaje);
            }

            if (data.categoria === '') {
                errores.push('Selecciona una categoría.');
            }

            if (data.prioridad === '') {
                errores.push('Selecciona una prioridad.');
            }

            if (errores.length > 0) {
                Swal.showValidationMessage(errores.join('<br>'));
                return false;
            }

            return data;
        }
    });

    if (!resultado.isConfirmed) {
        return;
    }

    // Actualizar los datos de la misma tarea.
    const actualizada = taskManager.updateTask(taskId, {
        name: resultado.value.titulo,
        description: resultado.value.notas,
        dueDate: resultado.value.fecha,
        hora: resultado.value.hora,
        categoria: resultado.value.categoria,
        prioridad: resultado.value.prioridad
    });

    if (!actualizada) {
        return;
    }

    taskManager.save();
    renderAplicacion();

    alertaTareaActualizada();
}


// Confirmar que la tarea se actualizó correctamente.
function alertaTareaActualizada() {

    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Tarea actualizada',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO
    });
}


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
        cancelButtonColor: '#8a8a8a',
        iconColor: COLOR_PRINCIPAL,
        color: COLOR_TEXTO,
        reverseButtons: true
    });

    if (!resultado.isConfirmed) {
        return;
    }

    taskManager.deleteTask(taskId);
    taskManager.save();
    renderAplicacion();
    alertaTareaEliminada();
}


// ---------- EVENTOS DE LA LISTA DE TAREAS ----------

// Un único EventListener gestiona las acciones de edición y eliminación.
listaTareas.addEventListener('click', function (event) {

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
        editarTarea(taskId);
        return;
    }

    // Eliminar la tarea seleccionada.
    if (botonEliminar) {
        confirmarEliminacionTarea(taskId);
    }
});


// ---------- FILTROS DE LA LISTA ----------

function cambiarFiltro(filtro, botonActivo) {

    filtroActual = filtro;

    [btnTodas, btnPendientes, btnCompletadas].forEach(function (boton) {
        boton.classList.remove('active');
    });

    botonActivo.classList.add('active');

    renderTareas();
}

btnTodas.addEventListener('click', function () {
    cambiarFiltro('todas', btnTodas);
});

btnPendientes.addEventListener('click', function () {
    cambiarFiltro('pendientes', btnPendientes);
});

btnCompletadas.addEventListener('click', function () {
    cambiarFiltro('completadas', btnCompletadas);
});


// ---------- EVENTO DEL FORMULARIO ----------

formTarea.addEventListener('submit', function (event) {

    event.preventDefault();

    const data = getFormData();
    const errores = validFormFieldInput(data);

    limpiarCamposInvalidos();

    if (errores.length > 0) {

        marcarCamposInvalidos(errores);

        const alerta = formularioVacio(data)
            ? alertaFormularioVacio()
            : alertaCamposIncompletos(errores);

        alerta.then(function () {
            document.getElementById(errores[0].idCampo).focus();
        });

        return;
    }

    // Registrar la nueva tarea.
    taskManager.addTask(
        data.titulo.trim(),
        data.notas.trim(),
        data.fecha,
        'PORHACER',
        {
            hora: data.hora,
            categoria: data.categoria,
            prioridad: data.prioridad
        }
    );

    taskManager.save();

    // Mostrar todas las tareas para visualizar el nuevo registro.
    if (filtroActual !== 'todas') {
        cambiarFiltro('todas', btnTodas);
    }

    renderAplicacion();

    // Limpiar el formulario.
    formTarea.reset();

    actualizarContador(tituloInput, contadorTitulo, 100);
    actualizarContador(notasInput, contadorNotas, 250);

    alertaTareaGuardada();
});


// ---------- LIMPIAR ERRORES DEL FORMULARIO ----------

formTarea.addEventListener('input', function (event) {
    event.target.classList.remove('is-invalid');
});

formTarea.addEventListener('change', function (event) {
    event.target.classList.remove('is-invalid');
});


// ---------- AL CARGAR LA PÁGINA ----------

renderAplicacion();

actualizarContador(tituloInput, contadorTitulo, 100);
actualizarContador(notasInput, contadorNotas, 250);
