(function () {
    // ---------- ORGANIZAR MI PLANIFICADOR ----------

    const CLAVE_ORGANIZACION = 'planificador-organizacion';
    const fila = document.querySelector('#seccionesPlanificador');
    const contenidoVistas = document.querySelector('#vistas-contenido');
    const pestanaPlanificador = document.querySelector('#tab-planificador');
    const vistaPlanificador = document.querySelector('#vistaPlanificador');
    const btnModoOrganizacion = document.querySelector('#modoOrganizacion');
    const accionOrganizacion = btnModoOrganizacion.querySelector('[data-accion-organizacion]');
    const interruptoresFrase = document.querySelectorAll('[data-visibilidad-frase]');
    const btnRestablecer = document.querySelector('#btnRestablecerOrden');
    const btnDesactivar = document.querySelector('#btnDesactivarOrganizacion');
    const botonesGuardar = document.querySelectorAll('[data-guardar-organizacion]');
    const barraModo = document.querySelector('#barraModoOrganizacion');
    const estadoAjustes = document.querySelector('#estadoOrganizacion');
    const estadoVisibilidad = document.querySelector('#estadoVisibilidadFrase');
    const estadoBarra = document.querySelector('#estadoBarraOrganizacion');
    const plantillaControles = document.querySelector('#plantillaControlesOrganizacion');
    const contenedoresFrase = document.querySelectorAll('[data-frase-planificador]');
    const secciones = new Map(Array.from(fila.children, function (seccion) {
        return [seccion.dataset.seccionPlanificador, seccion];
    }));
    const ordenInicial = Array.from(secciones.keys());

    let guardado = leerOrganizacion();
    let modoActivo = false;
    let seccionArrastrada = null;
    let destinoArrastre = null;
    let puntoTactil = null;
    let animacionTactil = 0;

    function leerOrganizacion() {
        let datos;
        try {
            datos = JSON.parse(localStorage.getItem(CLAVE_ORGANIZACION));
        } catch (error) {
            console.warn('No fue posible recuperar la organización guardada:', error);
        }

        const orden = Array.isArray(datos?.orden)
            ? datos.orden.filter(function (id) { return secciones.has(id); })
            : [];
        const visibilidadFrase = {};
        interruptoresFrase.forEach(function (interruptor) {
            const vista = interruptor.dataset.visibilidadFrase;
            const visible = datos?.visibilidadFrase?.[vista];
            // Conservar la preferencia anterior de Mi planificador al cargar los ajustes existentes.
            visibilidadFrase[vista] = typeof visible === 'boolean'
                ? visible
                : vista !== 'planificador' || datos?.mostrarFrase !== false;
        });
        return { orden: Array.from(new Set([...orden, ...ordenInicial])), visibilidadFrase: visibilidadFrase };
    }

    function ordenActual() {
        return Array.from(fila.children, function (seccion) {
            return seccion.dataset.seccionPlanificador;
        });
    }

    function aplicarOrden(orden) {
        orden.forEach(function (id) { fila.append(secciones.get(id)); });
    }

    function hayCambiosDeOrden(orden = ordenActual()) {
        return orden.some(function (id, posicion) { return id !== guardado.orden[posicion]; });
    }

    function obtenerSeccionesVisibles() {
        return Array.from(fila.children).filter(function (seccion) {
            return !seccion.classList.contains('d-none');
        });
    }

    function actualizarControles(mensaje = '', color = 'text-body-secondary') {
        accionOrganizacion.textContent = modoActivo ? 'Desactivar modo de organización' : 'Activar modo de organización';
        btnModoOrganizacion.classList.toggle('btn-primary', !modoActivo);
        btnModoOrganizacion.classList.toggle('btn-outline-secondary', modoActivo);
        fila.classList.toggle('pt-3', modoActivo);
        barraModo.classList.toggle('d-none', !modoActivo);
        document.body.classList.toggle('pb-5', modoActivo);
        contenidoVistas.classList.toggle('mb-4', modoActivo);

        const orden = ordenActual();
        const hayCambios = hayCambiosDeOrden(orden);
        botonesGuardar.forEach(function (boton) { boton.disabled = !hayCambios; });
        btnRestablecer.disabled = orden.join(',') === ordenInicial.join(',');

        const texto = mensaje || (hayCambios ? 'Orden sin guardar.' : '');
        const temporal = mensaje !== '' && color !== 'text-danger';
        mostrarEstadoAjuste(estadoAjustes, texto, color, temporal);
        mostrarEstadoAjuste(estadoBarra, texto, color, temporal);

        const visibles = obtenerSeccionesVisibles();
        secciones.forEach(function (seccion) {
            const controles = seccion.querySelector('[data-controles-organizacion]');
            const posicion = visibles.indexOf(seccion);
            controles.classList.toggle('d-none', !modoActivo);
            controles.querySelector('[data-mover-seccion="-1"]').disabled = posicion <= 0;
            controles.querySelector('[data-mover-seccion="1"]').disabled = posicion < 0 || posicion >= visibles.length - 1;
        });
    }

    // ---------- VISIBILIDAD DE LA FRASE POR VISTA ----------

    function actualizarVisibilidadFrase() {
        interruptoresFrase.forEach(function (interruptor) {
            const vista = interruptor.dataset.visibilidadFrase;
            interruptor.checked = guardado.visibilidadFrase[vista];
        });
        contenedoresFrase.forEach(function (contenedor) {
            const vista = contenedor.dataset.frasePlanificador;
            contenedor.classList.toggle('d-none', !guardado.visibilidadFrase[vista]);
        });
    }

    function cambiarVisibilidadFrase(vista, visible) {
        // Guardar la visibilidad sin aplicar los cambios de orden que sigan pendientes.
        const organizacion = {
            orden: guardado.orden,
            visibilidadFrase: { ...guardado.visibilidadFrase, [vista]: visible }
        };
        try {
            localStorage.setItem(CLAVE_ORGANIZACION, JSON.stringify(organizacion));
        } catch (error) {
            actualizarVisibilidadFrase();
            mostrarEstadoAjuste(estadoVisibilidad, 'No se pudo guardar la visibilidad de la frase.', 'text-danger');
            return;
        }

        guardado = organizacion;
        actualizarVisibilidadFrase();
        mostrarEstadoAjuste(estadoVisibilidad, 'Visibilidad de la frase guardada.', 'text-success');
        actualizarControles();
    }

    interruptoresFrase.forEach(function (interruptor) {
        interruptor.addEventListener('change', function () {
            cambiarVisibilidadFrase(interruptor.dataset.visibilidadFrase, interruptor.checked);
        });
    });

    // ---------- MOVIMIENTO DE LAS SECCIONES ----------

    function cambiarModo(activo, mensaje, color) {
        modoActivo = activo;
        if (!activo) {
            limpiarArrastre();
        }
        actualizarControles(mensaje, color);
    }

    function enfocarControlesOrganizacion() {
        const primeraSeccion = obtenerSeccionesVisibles()[0];
        const primerControl = primeraSeccion?.querySelector('[data-mover-seccion]:not(:disabled)');
        window.scrollTo(0, 0);
        (primerControl ?? vistaPlanificador).focus({ preventScroll: true });
    }

    function moverSeccion(seccion, destino) {
        const posiciones = Array.from(fila.children);
        const moverAntes = posiciones.indexOf(seccion) > posiciones.indexOf(destino);
        fila.insertBefore(seccion, moverAntes ? destino : destino.nextElementSibling);
        actualizarControles();
    }

    function obtenerSeccion(elemento) {
        const seccion = elemento?.closest('[data-seccion-planificador]');
        return seccion?.parentElement === fila ? seccion : null;
    }

    function marcarDestino(destino) {
        if (destino === seccionArrastrada) {
            destino = null;
        }
        if (destino !== destinoArrastre) {
            destinoArrastre?.classList.remove('shadow');
            destinoArrastre = destino;
            destinoArrastre?.classList.add('shadow');
        }
    }

    function iniciarArrastre(seccion) {
        limpiarArrastre();
        seccionArrastrada = seccion;
        seccion.classList.add('opacity-50');
    }

    function limpiarArrastre() {
        seccionArrastrada?.classList.remove('opacity-50');
        seccionArrastrada = null;
        marcarDestino(null);
        window.cancelAnimationFrame(animacionTactil);
        animacionTactil = 0;
        puntoTactil = null;
    }

    function soltarSeccion(destino) {
        if (seccionArrastrada && destino && destino !== seccionArrastrada) {
            moverSeccion(seccionArrastrada, destino);
        }
        limpiarArrastre();
    }

    // En pantallas táctiles, desplazar la página si el dedo se acerca a los bordes.
    function seguirArrastreTactil() {
        const limiteInferior = window.innerHeight - barraModo.offsetHeight;
        if (puntoTactil.clientY < 48) {
            window.scrollBy(0, -12);
        } else if (puntoTactil.clientY > limiteInferior - 48) {
            window.scrollBy(0, 12);
        }
        marcarDestino(obtenerSeccion(document.elementFromPoint(puntoTactil.clientX, puntoTactil.clientY)));
        animacionTactil = window.requestAnimationFrame(seguirArrastreTactil);
    }

    secciones.forEach(function (seccion) {
        const controles = plantillaControles.content.cloneNode(true);
        const nombre = seccion.dataset.nombreSeccion;
        controles.querySelector('[data-controles-organizacion]').setAttribute('aria-label', `Organizar ${nombre}`);
        controles.querySelector('[data-arrastrar-seccion]').setAttribute('aria-label', `Arrastrar ${nombre}`);
        controles.querySelector('[data-mover-seccion="-1"]').setAttribute('aria-label', `Subir ${nombre}`);
        controles.querySelector('[data-mover-seccion="1"]').setAttribute('aria-label', `Bajar ${nombre}`);
        seccion.prepend(controles);
    });

    fila.addEventListener('click', function (event) {
        const boton = event.target.closest('[data-mover-seccion]');
        if (!modoActivo || !boton) {
            return;
        }

        const seccion = obtenerSeccion(boton);
        const visibles = obtenerSeccionesVisibles();
        const destino = visibles[visibles.indexOf(seccion) + Number(boton.dataset.moverSeccion)];
        if (destino) {
            moverSeccion(seccion, destino);
            const siguienteControl = boton.disabled ? seccion.querySelector('[data-mover-seccion]:not(:disabled)') : boton;
            siguienteControl?.focus({ preventScroll: true });
        }
    });

    fila.addEventListener('dragstart', function (event) {
        const control = event.target.closest('[data-arrastrar-seccion]');
        if (!modoActivo || !control) {
            return;
        }

        const seccion = obtenerSeccion(control);
        iniciarArrastre(seccion);
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', seccion.dataset.seccionPlanificador);
    });

    fila.addEventListener('dragover', function (event) {
        if (!seccionArrastrada) {
            return;
        }

        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        marcarDestino(obtenerSeccion(event.target));
    });

    fila.addEventListener('drop', function (event) {
        if (seccionArrastrada) {
            event.preventDefault();
            soltarSeccion(obtenerSeccion(event.target));
        }
    });
    fila.addEventListener('dragend', limpiarArrastre);

    fila.addEventListener('touchstart', function (event) {
        const control = event.target.closest('[data-arrastrar-seccion]');
        if (modoActivo && control && event.touches.length === 1) {
            event.preventDefault();
            iniciarArrastre(obtenerSeccion(control));
        }
    }, { passive: false });

    fila.addEventListener('touchmove', function (event) {
        if (seccionArrastrada && event.touches.length === 1) {
            event.preventDefault();
            puntoTactil = event.touches[0];
            if (!animacionTactil) {
                animacionTactil = window.requestAnimationFrame(seguirArrastreTactil);
            }
        }
    }, { passive: false });

    fila.addEventListener('touchend', function (event) {
        if (seccionArrastrada) {
            const punto = event.changedTouches[0];
            soltarSeccion(obtenerSeccion(document.elementFromPoint(punto.clientX, punto.clientY)));
        }
    });
    fila.addEventListener('touchcancel', limpiarArrastre);

    // ---------- GUARDAR O SALIR DEL MODO DE ORGANIZACIÓN ----------

    function guardarOrden() {
        const organizacion = { orden: ordenActual(), visibilidadFrase: guardado.visibilidadFrase };
        try {
            localStorage.setItem(CLAVE_ORGANIZACION, JSON.stringify(organizacion));
        } catch (error) {
            actualizarControles('No se pudo guardar el orden. Los cambios siguen disponibles para reintentar.', 'text-danger');
            return false;
        }

        guardado = organizacion;
        return true;
    }

    async function desactivarModo(origen) {
        let mensaje = '';
        let color = 'text-body-secondary';
        if (hayCambiosDeOrden()) {
            const decision = await Swal.fire({
                icon: 'question',
                title: 'Tienes cambios de orden sin guardar',
                text: 'Elige qué hacer antes de salir del modo de organización.',
                showDenyButton: true,
                showCancelButton: true,
                confirmButtonText: 'Guardar y salir',
                denyButtonText: 'Descartar y salir',
                cancelButtonText: 'Seguir organizando',
                confirmButtonColor: COLOR_PRINCIPAL,
                color: COLOR_TEXTO,
                focusCancel: true,
                returnFocus: false
            });

            if (decision.isDismissed || (decision.isConfirmed && !guardarOrden())) {
                origen.focus({ preventScroll: true });
                return;
            }
            if (decision.isDenied) {
                aplicarOrden(guardado.orden);
                mensaje = 'Cambios de orden descartados.';
            } else {
                mensaje = 'Orden guardado.';
                color = 'text-success';
            }
        }

        cambiarModo(false, mensaje, color);
        const destino = origen === btnDesactivar ? contenidoVistas.querySelector('.tab-pane.active') : origen;
        destino?.focus({ preventScroll: true });
    }

    btnModoOrganizacion.addEventListener('click', function () {
        if (modoActivo) {
            desactivarModo(btnModoOrganizacion);
            return;
        }

        cambiarModo(true);
        // Abrir la pestaña por el flujo habitual para conservar la vista seleccionada.
        pestanaPlanificador.addEventListener('shown.bs.tab', enfocarControlesOrganizacion, { once: true });
        bootstrap.Tab.getOrCreateInstance(pestanaPlanificador).show();
    });

    btnDesactivar.addEventListener('click', function () {
        desactivarModo(btnDesactivar);
    });

    btnRestablecer.addEventListener('click', function () {
        aplicarOrden(ordenInicial);
        actualizarControles();
    });

    botonesGuardar.forEach(function (boton) {
        boton.addEventListener('click', function () {
            if (guardarOrden()) {
                actualizarControles('Orden guardado.', 'text-success');
            }
        });
    });

    aplicarOrden(guardado.orden);
    actualizarVisibilidadFrase();
    actualizarControles();
})();
