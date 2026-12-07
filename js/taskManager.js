// ---------- CLASE PARA GESTIONAR LAS TAREAS ----------

class TaskManager {

    static clave = 'planificador-tareas-v2';

    constructor(currentId = 0, initialTasks = []) {
        this.tasks = [];
        this.currentIdInicial = currentId;
        this.initialTasks = initialTasks;
    }

    // Leer ambas estructuras anteriores sin modificar las claves de origen.
    leerEstado() {
        let datos;
        let currentId;
        let primerUso = false;
        try {
            const versionActual = localStorage.getItem(TaskManager.clave);
            if (versionActual !== null) {
                const guardado = JSON.parse(versionActual);
                if (guardado?.version !== 1 || !Array.isArray(guardado.tasks)) {
                    throw new Error('Formato de tareas desconocido');
                }
                datos = guardado.tasks;
                currentId = guardado.currentId;
            } else {
                const anterior = localStorage.getItem('tasks');
                const legado = anterior === null ? localStorage.getItem('planificadorTareas') : null;
                primerUso = anterior === null && legado === null;
                datos = primerUso ? this.initialTasks : JSON.parse(anterior ?? legado);
                currentId = localStorage.getItem(anterior !== null ? 'currentId' : 'planificadorTareas_currentId');
                if (!Array.isArray(datos)) {
                    throw new Error('La colección de tareas no es una lista');
                }
            }
        } catch (error) {
            console.warn('No fue posible leer las tareas guardadas:', error);
            return {
                tasks: [],
                aviso: 'No se pudieron leer las tareas guardadas. Revisa el almacenamiento del navegador antes de volver a intentarlo.'
            };
        }

        const tasks = [];
        const ids = new Set();
        let ultimoId = Number(currentId);
        ultimoId = Number.isSafeInteger(ultimoId) ? Math.max(ultimoId, this.currentIdInicial) : this.currentIdInicial;
        datos.forEach((registro) => {
            const tarea = this.normalizarTarea(registro);
            if (tarea && !ids.has(tarea.id)) {
                ids.add(tarea.id);
                tasks.push(tarea);
                ultimoId = Math.max(ultimoId, tarea.id);
            }
        });

        const aviso = tasks.length === datos.length
            ? ''
            : 'Hay tareas guardadas que no se pudieron leer. Se muestran las válidas. El guardado queda en pausa para proteger los datos originales.';
        return { tasks, currentId: ultimoId, primerUso, aviso };
    }

    normalizarTarea(datos) {
        if (!datos || typeof datos !== 'object') {
            return null;
        }

        const id = typeof datos.id === 'number' || (typeof datos.id === 'string' && /^\d+$/.test(datos.id))
            ? Number(datos.id)
            : NaN;
        const name = datos.name ?? datos.titulo;
        const description = datos.description ?? datos.notas ?? '';
        const dueDate = datos.dueDate ?? datos.fecha;
        const hora = datos.hora ?? '';
        const { status, categoria, prioridad } = datos;
        if (!Number.isSafeInteger(id) || id <= 0 || typeof name !== 'string' || !name.trim() ||
            typeof description !== 'string' || typeof dueDate !== 'string' ||
            !/^\d{4,6}-\d{2}-\d{2}$/.test(dueDate) ||
            typeof hora !== 'string' || (hora && !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?$/.test(hora)) ||
            !['PORHACER', 'COMPLETADA'].includes(status) ||
            !['trabajo', 'personal', 'estudio', 'salud', 'ocio'].includes(categoria) ||
            !['alta', 'media', 'baja'].includes(prioridad)) {
            return null;
        }

        const [anio, mes, dia] = dueDate.split('-').map(Number);
        const fecha = new Date(0);
        fecha.setUTCFullYear(anio, mes - 1, dia);
        if (anio === 0 || fecha.getUTCFullYear() !== anio || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== dia) {
            return null;
        }
        return { id, name, description, dueDate, status, hora, categoria, prioridad };
    }

    load() {
        const estado = this.leerEstado();
        this.tasks = estado.tasks;
        return estado;
    }

    inicializarEjemplos() {
        return this.guardarCambio(function (estado) {
            return estado.primerUso;
        });
    }

    // Aplicar cada operación al estado más reciente y guardar las tareas y su contador juntos.
    async guardarCambio(cambiar) {
        const guardar = () => {
            const estado = this.leerEstado();
            if (estado.aviso) {
                throw new Error('Las tareas guardadas tienen datos ilegibles o el almacenamiento no está disponible. Se conservó la información original.');
            }

            if (cambiar(estado) !== false) {
                try {
                    localStorage.setItem(TaskManager.clave, JSON.stringify({
                        version: 1,
                        tasks: estado.tasks,
                        currentId: estado.currentId
                    }));
                } catch (error) {
                    throw new Error('No se guardó el cambio. Comprueba que el navegador permita guardar datos y que haya espacio disponible.');
                }
            }
            this.tasks = estado.tasks;
        };

        // Serializar escrituras entre pestañas cuando el navegador ofrece Web Locks.
        if (navigator.locks) {
            await navigator.locks.request(TaskManager.clave, guardar);
        } else {
            guardar();
        }
    }

    addTask(name, description, dueDate, status, details) {
        return this.guardarCambio((estado) => {
            const task = this.normalizarTarea({ ...details, id: estado.currentId + 1, name, description, dueDate, status });
            if (!task) {
                throw new Error('No se pudieron guardar los datos de la nueva tarea.');
            }
            estado.currentId = task.id;
            estado.tasks.push(task);
        });
    }

    getTaskById(taskId, tasks = this.tasks) {
        return tasks.find(function (task) {
            return task.id === Number(taskId);
        });
    }

    updateTask(taskId, data, original) {
        return this.guardarCambio((estado) => {
            const task = this.getTaskById(taskId, estado.tasks);
            if (!task) {
                throw new Error('La tarea ya no está disponible.');
            }
            const cambios = Object.entries(data).filter(function ([campo, valor]) {
                return valor !== original[campo];
            });
            // Una edición puede coincidir con un cambio de estado en otra pestaña.
            if (cambios.some(function ([campo, valor]) {
                return task[campo] !== original[campo] && task[campo] !== valor;
            })) {
                throw new Error('Esta tarea se modificó en otra pestaña. Vuelve a abrirla para revisar los cambios.');
            }
            if (cambios.length === 0) {
                return false;
            }

            const actualizada = this.normalizarTarea({ ...task, ...Object.fromEntries(cambios) });
            if (!actualizada) {
                throw new Error('No se pudieron guardar los cambios de la tarea.');
            }
            Object.assign(task, actualizada);
        });
    }

    setTaskStatus(taskId, status) {
        return this.guardarCambio((estado) => {
            const task = this.getTaskById(taskId, estado.tasks);
            if (!task) {
                throw new Error('La tarea ya no está disponible.');
            }
            if (task.status === status) {
                return false;
            }
            task.status = status;
        });
    }

    deleteTask(taskId) {
        return this.guardarCambio((estado) => {
            estado.tasks = estado.tasks.filter(function (task) {
                return task.id !== Number(taskId);
            });
        });
    }
}
