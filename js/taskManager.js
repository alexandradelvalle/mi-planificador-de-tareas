// ---------- CLASE PARA GESTIONAR LAS TAREAS ----------

class TaskManager {

    constructor(currentId = 0, initialTasks = []) {
        // Colección de tareas y último identificador utilizado.
        this.tasks = [];
        this.currentId = currentId;
        this.initialTasks = initialTasks;
    }

    // Guardar las tareas y el identificador en Local Storage.
    save() {
        const tasksJson = JSON.stringify(this.tasks);
        localStorage.setItem('tasks', tasksJson);

        const currentId = String(this.currentId);
        localStorage.setItem('currentId', currentId);
    }

    // Recuperar las tareas guardadas o iniciar con los ejemplos.
    load() {

        // Leer las claves actuales de la Tarea 8.
        let tasksJson = localStorage.getItem('tasks');
        let currentId = localStorage.getItem('currentId');

        // Migrar los datos guardados con las claves anteriores del proyecto.
        if (tasksJson === null) {
            const oldTasks = localStorage.getItem('planificadorTareas');
            const oldCurrentId = localStorage.getItem('planificadorTareas_currentId');

            if (oldTasks !== null) {
                tasksJson = oldTasks;
                currentId = oldCurrentId;
            }
        }

        if (tasksJson !== null) {
            try {
                const savedTasks = JSON.parse(tasksJson);
                this.tasks = Array.isArray(savedTasks) ? savedTasks : [];
            } catch (error) {
                console.error('No fue posible recuperar las tareas guardadas:', error);
                this.tasks = this.initialTasks.map(function (task) {
                    return {
                        id: task.id,
                        name: task.titulo,
                        description: task.notas,
                        dueDate: task.fecha,
                        status: task.status,
                        hora: task.hora,
                        categoria: task.categoria,
                        prioridad: task.prioridad
                    };
                });
            }
        } else {
            this.tasks = this.initialTasks.map(function (task) {
                return {
                    id: task.id,
                    name: task.titulo,
                    description: task.notas,
                    dueDate: task.fecha,
                    status: task.status,
                    hora: task.hora,
                    categoria: task.categoria,
                    prioridad: task.prioridad
                };
            });
        }

        // Recuperar el ID y asegurar que sea mayor o igual al último ID existente.
        this.currentId = currentId !== null
            ? Math.max(this.currentId, Number(currentId) || 0)
            : this.currentId;

        if (this.tasks.length > 0) {
            const ultimoId = Math.max(...this.tasks.map(function (task) {
                return Number(task.id) || 0;
            }));
            this.currentId = Math.max(this.currentId, ultimoId);
        }

        // Guardar en el formato actual, incluida la migración si existían claves antiguas.
        this.save();
    }

    // Crear y registrar una nueva tarea.
    addTask(name, description, dueDate, status, details = {}) {
        this.currentId++;

        const newTask = {
            id: this.currentId,
            name: name,
            description: description,
            dueDate: dueDate,
            status: status,
            hora: details.hora || '',
            categoria: details.categoria,
            prioridad: details.prioridad
        };

        this.tasks.push(newTask);
        return newTask;
    }

    // Buscar una tarea mediante su identificador.
    getTaskById(taskId) {
        return this.tasks.find(function (task) {
            return Number(task.id) === Number(taskId);
        });
    }

    // Actualizar los datos de una tarea existente.
    updateTask(taskId, data) {
        const task = this.getTaskById(taskId);

        if (!task) {
            return false;
        }

        task.name = data.name;
        task.description = data.description;
        task.dueDate = data.dueDate;
        task.hora = data.hora;
        task.categoria = data.categoria;
        task.prioridad = data.prioridad;

        return true;
    }

    // Eliminar una tarea según su identificador.
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(function (task) {
            return Number(task.id) !== Number(taskId);
        });
    }
}