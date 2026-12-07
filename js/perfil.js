(function () {
    // ---------- CONFIGURAR PERFIL ----------

    const CLAVE_PERFIL = 'planificador-perfil';
    const NOMBRE_PREDETERMINADO = 'Usuario';
    const LIMITE_ARCHIVO = 5_000_000;
    const LIMITE_PIXELES = 24_000_000;
    const LIMITE_DIMENSION = 8192;
    const TAMANO_AVATAR = 256;
    const REQUISITOS_FOTO = 'Elige una imagen PNG o JPG de hasta 5 MB.';
    const AVISO_FOTO_INVALIDA = `La foto no pasó la validación de seguridad. ${REQUISITOS_FOTO}`;
    const TIPOS_FOTO = new Map([
        ['jpg', 'image/jpeg'],
        ['jpeg', 'image/jpeg'],
        ['png', 'image/png']
    ]);

    const formPerfil = document.querySelector('#formPerfil');
    const nombrePerfil = document.querySelector('#nombreUsuarioPerfil');
    const contadorNombre = document.querySelector('#contadorNombrePerfil');
    const archivoFoto = document.querySelector('#archivoFotoPerfil');
    const btnElegir = document.querySelector('#btnElegirFotoPerfil');
    const btnGuardar = document.querySelector('#btnGuardarPerfil');
    const errorNombre = document.querySelector('#errorNombrePerfil');
    const estadoPerfil = document.querySelector('#estadoPerfil');
    const imagenHeader = document.querySelector('#fotoPerfilHeader');
    const iconoHeader = document.querySelector('#iconoPerfilHeader');
    const nombreHeader = document.querySelector('#nombrePerfilHeader');
    const imagenVistaPrevia = document.querySelector('#fotoVistaPreviaPerfil');
    const iconoVistaPrevia = document.querySelector('#iconoVistaPreviaPerfil');

    let perfilGuardado = leerPerfil();
    let fotoBorrador = '';
    let versionFoto = 0;

    function leerPerfil() {
        try {
            const datos = JSON.parse(localStorage.getItem(CLAVE_PERFIL));
            const nombre = typeof datos?.nombre === 'string'
                ? datos.nombre.trim().slice(0, nombrePerfil.maxLength).trim()
                : '';
            const foto = typeof datos?.foto === 'string' && datos.foto.length <= 400_000 &&
                /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(datos.foto) ? datos.foto : '';
            return { nombre: nombre || NOMBRE_PREDETERMINADO, foto: foto };
        } catch (error) {
            return { nombre: NOMBRE_PREDETERMINADO, foto: '' };
        }
    }

    function mostrarFoto(imagen, icono, foto) {
        if (foto) {
            imagen.src = foto;
        } else {
            imagen.removeAttribute('src');
        }
        imagen.classList.toggle('invisible', !foto);
        icono.classList.toggle('d-none', Boolean(foto));
    }

    function mostrarPerfilGuardado() {
        nombreHeader.textContent = perfilGuardado.nombre;
        mostrarFoto(imagenHeader, iconoHeader, perfilGuardado.foto);
    }

    function mostrarErrorNombre(mensaje = '') {
        errorNombre.textContent = mensaje;
        nombrePerfil.classList.toggle('is-invalid', Boolean(mensaje));
        if (mensaje) {
            nombrePerfil.setAttribute('aria-invalid', 'true');
        } else {
            nombrePerfil.removeAttribute('aria-invalid');
        }
    }

    function actualizarContadorNombre() {
        contadorNombre.textContent = `${nombrePerfil.value.length}/${nombrePerfil.maxLength}`;
    }

    function mostrarAlertaFoto(mensaje) {
        if (window.Swal) {
            Swal.fire({
                icon: 'warning',
                title: 'Revisa la foto de perfil',
                text: mensaje,
                confirmButtonText: 'Entendido',
                confirmButtonColor: COLOR_PRINCIPAL,
                color: COLOR_TEXTO
            });
        } else {
            window.alert(mensaje);
        }
    }

    // Validar las dimensiones declaradas antes de decodificar la imagen.
    function obtenerDimensionesPng(datos) {
        if (datos.byteLength < 24 || datos.getUint32(0) !== 0x89504e47 || datos.getUint32(4) !== 0x0d0a1a0a ||
            datos.getUint32(8) !== 13 || datos.getUint32(12) !== 0x49484452) {
            return null;
        }
        return { ancho: datos.getUint32(16), alto: datos.getUint32(20) };
    }

    function obtenerDimensionesJpeg(datos) {
        if (datos.byteLength < 4 || datos.getUint16(0) !== 0xffd8) {
            return null;
        }

        // Recorrer los segmentos hasta encontrar las dimensiones del cuadro JPEG.
        let posicion = 2;
        while (posicion < datos.byteLength && datos.getUint8(posicion) === 0xff) {
            while (posicion < datos.byteLength && datos.getUint8(posicion) === 0xff) {
                posicion++;
            }
            if (posicion + 3 > datos.byteLength) {
                break;
            }

            const marcador = datos.getUint8(posicion++);
            if (marcador === 0xda || marcador === 0xd9) {
                break;
            }

            const longitud = datos.getUint16(posicion);
            if (longitud < 2 || posicion + longitud > datos.byteLength) {
                break;
            }
            if ([0xc0, 0xc1, 0xc2].includes(marcador) && longitud >= 8) {
                return { ancho: datos.getUint16(posicion + 5), alto: datos.getUint16(posicion + 3) };
            }
            posicion += longitud;
        }

        return null;
    }

    function validarDimensiones(ancho, alto) {
        if (!ancho || !alto || ancho > LIMITE_DIMENSION || alto > LIMITE_DIMENSION || ancho * alto > LIMITE_PIXELES) {
            throw new Error(`La foto no pasó la validación de seguridad por sus dimensiones. ${REQUISITOS_FOTO} Prueba con una de menor resolución.`);
        }
    }

    async function prepararFoto(archivo) {
        const extension = archivo.name.split('.').pop().toLowerCase();
        const tipo = TIPOS_FOTO.get(extension);
        if (!tipo || !archivo.name.includes('.')) {
            throw new Error(REQUISITOS_FOTO);
        }
        if (archivo.size > LIMITE_ARCHIVO) {
            throw new Error(`El archivo supera el tamaño permitido. ${REQUISITOS_FOTO}`);
        }

        const bytes = await archivo.arrayBuffer().catch(function () {
            throw new Error(AVISO_FOTO_INVALIDA);
        });
        const datos = new DataView(bytes);
        const dimensiones = tipo === 'image/png' ? obtenerDimensionesPng(datos) : obtenerDimensionesJpeg(datos);
        if (!dimensiones) {
            throw new Error(AVISO_FOTO_INVALIDA);
        }
        validarDimensiones(dimensiones.ancho, dimensiones.alto);

        let imagen;
        try {
            imagen = await createImageBitmap(new Blob([bytes], { type: tipo }));
        } catch (error) {
            throw new Error(AVISO_FOTO_INVALIDA);
        }

        try {
            validarDimensiones(imagen.width, imagen.height);
            const lienzo = document.createElement('canvas');
            lienzo.width = TAMANO_AVATAR;
            lienzo.height = TAMANO_AVATAR;
            const contexto = lienzo.getContext('2d');
            if (!contexto) {
                throw new Error('No fue posible preparar la foto en este navegador.');
            }

            // Recortar al centro y guardar solo una copia PNG de los píxeles de la foto.
            const lado = Math.min(imagen.width, imagen.height);
            contexto.drawImage(imagen, (imagen.width - lado) / 2, (imagen.height - lado) / 2, lado, lado,
                0, 0, TAMANO_AVATAR, TAMANO_AVATAR);
            return lienzo.toDataURL('image/png');
        } finally {
            imagen.close();
        }
    }

    // Recuperar el perfil guardado sin aplicar el borrador al encabezado.
    function restaurarFormulario() {
        versionFoto++;
        nombrePerfil.value = perfilGuardado.nombre;
        fotoBorrador = perfilGuardado.foto;
        archivoFoto.value = '';
        btnGuardar.disabled = false;
        mostrarFoto(imagenVistaPrevia, iconoVistaPrevia, fotoBorrador);
        mostrarErrorNombre();
        actualizarContadorNombre();
        mostrarEstadoAjuste(estadoPerfil);
    }

    btnElegir.addEventListener('click', function () {
        archivoFoto.click();
    });

    archivoFoto.addEventListener('change', async function () {
        const archivo = archivoFoto.files[0];
        archivoFoto.value = '';
        if (!archivo) {
            return;
        }

        // Ignorar una lectura anterior si se eligió otro archivo o se canceló el borrador.
        const version = ++versionFoto;
        btnGuardar.disabled = true;
        mostrarEstadoAjuste(estadoPerfil, 'Preparando la foto…');

        try {
            const foto = await prepararFoto(archivo);
            if (version === versionFoto) {
                fotoBorrador = foto;
                mostrarFoto(imagenVistaPrevia, iconoVistaPrevia, fotoBorrador);
                const mensaje = foto === perfilGuardado.foto ? 'La foto ya está guardada.' : 'Foto lista para guardar.';
                mostrarEstadoAjuste(estadoPerfil, mensaje, 'text-body-secondary', true);
            }
        } catch (error) {
            if (version === versionFoto) {
                mostrarEstadoAjuste(estadoPerfil);
                mostrarAlertaFoto(error.message);
            }
        } finally {
            if (version === versionFoto) {
                btnGuardar.disabled = false;
            }
        }
    });

    nombrePerfil.addEventListener('input', function () {
        actualizarContadorNombre();
        mostrarErrorNombre();
        if (!btnGuardar.disabled) {
            mostrarEstadoAjuste(estadoPerfil);
        }
    });

    document.querySelector('#btnCancelarPerfil').addEventListener('click', function () {
        const hayBorrador = nombrePerfil.value !== perfilGuardado.nombre || fotoBorrador !== perfilGuardado.foto || btnGuardar.disabled;
        restaurarFormulario();
        if (hayBorrador) {
            mostrarEstadoAjuste(estadoPerfil, 'Cambios descartados.', 'text-body-secondary', true);
        }
    });

    formPerfil.addEventListener('submit', function (event) {
        event.preventDefault();
        if (btnGuardar.disabled) {
            return;
        }

        const nombre = nombrePerfil.value.trim();
        if (nombre === '' || nombre.length > nombrePerfil.maxLength) {
            mostrarEstadoAjuste(estadoPerfil);
            mostrarErrorNombre(nombre === '' ? 'Escribe un nombre de usuario.' : `Usa hasta ${nombrePerfil.maxLength} caracteres.`);
            nombrePerfil.focus();
            return;
        }

        if (nombre === perfilGuardado.nombre && fotoBorrador === perfilGuardado.foto) {
            mostrarErrorNombre();
            mostrarEstadoAjuste(estadoPerfil, 'No hay cambios para guardar.', 'text-body-secondary', true);
            return;
        }

        const perfil = { nombre: nombre, foto: fotoBorrador };
        try {
            localStorage.setItem(CLAVE_PERFIL, JSON.stringify(perfil));
        } catch (error) {
            mostrarEstadoAjuste(estadoPerfil, 'No se pudo guardar el perfil en este navegador.', 'text-danger');
            return;
        }

        perfilGuardado = perfil;
        nombrePerfil.value = nombre;
        actualizarContadorNombre();
        mostrarErrorNombre();
        mostrarPerfilGuardado();
        mostrarEstadoAjuste(estadoPerfil, 'Perfil guardado.', 'text-success');
    });

    mostrarPerfilGuardado();
    restaurarFormulario();
})();
