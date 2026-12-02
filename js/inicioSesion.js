document.addEventListener('DOMContentLoaded', () => {
  // Usuarios de ejemplo (solo en memoria, como al inicio)
  const usuariosRegistrados = [
    { nombres: 'Angelo', correo: 'angelo@fisuraguard.pe', clave: 'Admin123', rol: 'supervisor', cip: '210455', verificado: true },
    { nombres: 'Manuel', correo: 'manuel@fisuraguard.pe', clave: 'Campo123', rol: 'inspector', cip: '248910', verificado: true },
    { nombres: 'Jorge', correo: 'jorge@fisuraguard.pe', clave: 'Rescate123', rol: 'brigadista', cip: '198342', verificado: true }
  ];

  const formularioAcceso = document.getElementById('formulario-acceso');
  const campoCorreo = document.getElementById('correo');
  const campoContrasena = document.getElementById('contrasena');
  const checkRecordar = document.getElementById('recordar-dispositivo');
  const botonIngresar = document.getElementById('boton-ingresar');
  const alertaAcceso = document.getElementById('alerta-acceso');

  const politicaClave = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

  const correoGuardado = localStorage.getItem('correoRecordado');
  if (correoGuardado) {
    campoCorreo.value = correoGuardado;
    checkRecordar.checked = true;
  }

  let intentosFallidos = 0;
  let cuentaBloqueada = false;

  function mostrarAlerta(elemento, mensaje, esExito = false) {
    elemento.textContent = mensaje;
    elemento.classList.remove('oculto');
    elemento.classList.toggle('alerta-exito', esExito);
  }

  function bloquearTemporalmente() {
    cuentaBloqueada = true;
    let segundosRestantes = 30;
    campoCorreo.disabled = true;
    campoContrasena.disabled = true;
    botonIngresar.disabled = true;

    const intervalo = setInterval(() => {
      mostrarAlerta(
        alertaAcceso,
        `Cuenta bloqueada temporalmente por 5 intentos fallidos. Intenta nuevamente en ${segundosRestantes}s.`
      );
      segundosRestantes--;

      if (segundosRestantes < 0) {
        clearInterval(intervalo);
        cuentaBloqueada = false;
        intentosFallidos = 0;
        campoCorreo.disabled = false;
        campoContrasena.disabled = false;
        botonIngresar.disabled = false;
        alertaAcceso.classList.add('oculto');
      }
    }, 1000);
  }

  // HU-02: Inicio de sesión
  formularioAcceso.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (cuentaBloqueada) return;

    const correo = campoCorreo.value.trim().toLowerCase();
    const clave = campoContrasena.value;

    if (!correo || !clave) {
      mostrarAlerta(alertaAcceso, 'Por favor, ingresa tu correo electrónico y contraseña.');
      return;
    }

    const usuarioEncontrado = usuariosRegistrados.find(
      (u) => u.correo === correo && u.clave === clave
    );

    if (!usuarioEncontrado) {
      intentosFallidos++;
      if (intentosFallidos >= 5) {
        bloquearTemporalmente();
      } else {
        mostrarAlerta(
          alertaAcceso,
          `Correo o contraseña incorrectos (Intento ${intentosFallidos} de 5).`
        );
      }
      return;
    }

    if (usuarioEncontrado.verificado === false) {
      mostrarAlerta(alertaAcceso, 'Tu cuenta aún no está validada. Actívala primero.');
      return;
    }

    if (checkRecordar.checked) {
      localStorage.setItem('correoRecordado', correo);
    } else {
      localStorage.removeItem('correoRecordado');
    }

    intentosFallidos = 0;
    alertaAcceso.classList.add('oculto');
    sessionStorage.setItem('usuarioActivo', JSON.stringify(usuarioEncontrado));
    window.location.href = '../pages/dashboard.html';
  });

  // HU-01 & HU-04: Registro y validación de correo
  const modalRegistro = document.getElementById('registro');
  const formularioRegistro = document.getElementById('formulario-registro');
  const alertaRegistro = document.getElementById('alerta-registro');
  const pasoValidacionCorreo = document.getElementById('paso-validacion-correo');
  let ultimoCorreoRegistrado = '';

  document.getElementById('enlace-registro').addEventListener('click', (evento) => {
    evento.preventDefault();
    alertaRegistro.classList.add('oculto');
    formularioRegistro.reset();
    formularioRegistro.classList.remove('oculto');
    pasoValidacionCorreo.classList.add('oculto');
    modalRegistro.classList.remove('oculto');
  });

  document.getElementById('cerrar-registro').addEventListener('click', () => {
    modalRegistro.classList.add('oculto');
  });

  modalRegistro.addEventListener('click', (evento) => {
    if (evento.target === modalRegistro) modalRegistro.classList.add('oculto');
  });

  formularioRegistro.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const nombres = document.getElementById('reg-nombres').value.trim();
    const correo = document.getElementById('reg-correo').value.trim().toLowerCase();
    const rol = document.getElementById('reg-rol').value;
    const cip = document.getElementById('reg-cip').value.trim();
    const clave = document.getElementById('reg-contrasena').value;

    if (!nombres || !correo || !cip || !clave) {
      mostrarAlerta(alertaRegistro, 'Completa todos los campos obligatorios, incluyendo tu colegiatura CIP.');
      return;
    }

    if (usuariosRegistrados.some((u) => u.correo === correo)) {
      mostrarAlerta(alertaRegistro, 'Este correo institucional ya está registrado en la plataforma.');
      return;
    }

    if (!politicaClave.test(clave)) {
      mostrarAlerta(
        alertaRegistro,
        'La contraseña debe tener mínimo 8 caracteres, al menos una letra mayúscula y un número.'
      );
      return;
    }

    usuariosRegistrados.push({ nombres, correo, clave, rol, cip, verificado: false });
    ultimoCorreoRegistrado = correo;
    alertaRegistro.classList.add('oculto');
    formularioRegistro.classList.add('oculto');
    document.getElementById('texto-validacion-enviada').textContent =
      `Hemos enviado un enlace de activación con vigencia limitada a ${correo}.`;
    pasoValidacionCorreo.classList.remove('oculto');
  });

  document.getElementById('boton-simular-activacion').addEventListener('click', () => {
    const user = usuariosRegistrados.find((u) => u.correo === ultimoCorreoRegistrado);
    if (user) user.verificado = true;
    modalRegistro.classList.add('oculto');
    campoCorreo.value = ultimoCorreoRegistrado;
    mostrarAlerta(alertaAcceso, 'Cuenta validada correctamente. Ya puedes iniciar sesión.', true);
  });

  document.getElementById('boton-simular-expirado').addEventListener('click', () => {
    mostrarAlerta(
      alertaRegistro,
      'El enlace de validación expiró. Presiona "Reenviar correo de validación".',
      false
    );
  });

  document.getElementById('boton-reenviar-validacion').addEventListener('click', () => {
    mostrarAlerta(alertaRegistro, `Correo de validación reenviado a ${ultimoCorreoRegistrado}.`, true);
  });

  // HU-03: Recuperar cuenta
  const modalRecuperar = document.getElementById('recuperar');
  const formularioRecuperar = document.getElementById('formulario-recuperar');
  const formularioNuevaClave = document.getElementById('formulario-nueva-clave');
  const alertaRecuperar = document.getElementById('alerta-recuperar');
  let correoRecuperacion = '';

  document.getElementById('enlace-recuperar').addEventListener('click', (evento) => {
    evento.preventDefault();
    alertaRecuperar.classList.add('oculto');
    formularioRecuperar.reset();
    formularioNuevaClave.reset();
    formularioNuevaClave.classList.add('oculto');
    modalRecuperar.classList.remove('oculto');
  });

  document.getElementById('cerrar-recuperar').addEventListener('click', () => {
    modalRecuperar.classList.add('oculto');
  });

  modalRecuperar.addEventListener('click', (evento) => {
    if (evento.target === modalRecuperar) modalRecuperar.classList.add('oculto');
  });

  formularioRecuperar.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const correo = document.getElementById('rec-correo').value.trim().toLowerCase();

    if (!correo) {
      mostrarAlerta(alertaRecuperar, 'Por favor, ingresa tu correo electrónico.', false);
      return;
    }

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formatoCorreo.test(correo)) {
      mostrarAlerta(alertaRecuperar, 'Ingresa un correo electrónico válido.', false);
      return;
    }

    mostrarAlerta(
      alertaRecuperar,
      'Si el correo existe, recibirá un enlace de recuperación válido por 24 horas.',
      true
    );

    if (usuariosRegistrados.some((u) => u.correo === correo)) {
      correoRecuperacion = correo;
      formularioNuevaClave.classList.remove('oculto');
    } else {
      correoRecuperacion = '';
      formularioNuevaClave.classList.add('oculto');
    }
  });

  formularioNuevaClave.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nuevaClave = document.getElementById('rec-nueva-clave').value;
    if (!politicaClave.test(nuevaClave)) {
      mostrarAlerta(alertaRecuperar, 'Debe tener mínimo 8 caracteres, una mayúscula y un número.', false);
      return;
    }

    const usuario = usuariosRegistrados.find((u) => u.correo === correoRecuperacion);
    if (!usuario) return;

    if (usuario.clave === nuevaClave) {
      mostrarAlerta(alertaRecuperar, 'La nueva contraseña no puede ser igual a la anterior.', false);
      return;
    }

    usuario.clave = nuevaClave;
    modalRecuperar.classList.add('oculto');
    mostrarAlerta(alertaAcceso, 'Contraseña restablecida correctamente.', true);
  });
});
