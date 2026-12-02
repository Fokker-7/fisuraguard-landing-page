document.addEventListener('DOMContentLoaded', () => {
  const barraLateral = document.getElementById('barra-lateral');
  const botonMenuMovil = document.getElementById('boton-menu-movil');
  const VistaPrevia = document.getElementById('modal-vista-previa');
  const objetivoDesenfoque = document.getElementById('objetivo-desenfoque');
  const botonvistaprevia = document.getElementById('boton-abrir-modal');
  const botonConfirmarPdf = document.getElementById('boton-confirmar-pdf');
  const botonCancelarPdf = document.getElementById('boton-cancelar-pdf');
  const botonCerrarSesion = document.getElementById('boton-cerrar-sesion');

  // Estado simple solo en memoria (se reinicia al recargar)
  let severidad = 'critico';
  let zoom = 1;

  // Menú móvil
  if (botonMenuMovil && barraLateral) {
    botonMenuMovil.addEventListener('click', (e) => {
      e.stopPropagation();
      barraLateral.classList.toggle('abierto');
    });
    document.addEventListener('click', (e) => {
      if (!barraLateral.contains(e.target) && barraLateral.classList.contains('abierto')) {
        barraLateral.classList.remove('abierto');
      }
    });
  }

  // HU-16 & HU-20: Mapa de calor, opacidad, comparador y zoom
  const foto = document.getElementById('foto-fisura');
  const capaCalor = document.getElementById('capa-calor');
  const svgCalor = document.getElementById('svg-calor');
  const chkMascara = document.getElementById('chk-mascara');
  const rngOpacidad = document.getElementById('rng-opacidad');
  const rngComparar = document.getElementById('rng-comparar');

  function actualizarVisor() {
    capaCalor.style.display = chkMascara.checked ? 'block' : 'none';
    svgCalor.style.opacity = rngOpacidad.value / 100;
    capaCalor.style.clipPath = `inset(0 ${100 - rngComparar.value}% 0 0)`;
    foto.style.transform = `scale(${zoom})`;
    svgCalor.style.transform = `scale(${zoom})`;
    document.getElementById('txt-zoom').textContent = `${Math.round(zoom * 100)}%`;
  }

  chkMascara.addEventListener('change', actualizarVisor);
  rngOpacidad.addEventListener('input', actualizarVisor);
  rngComparar.addEventListener('input', actualizarVisor);
  document.getElementById('btn-z-mas').addEventListener('click', () => {
    zoom = Math.min(2.2, Number((zoom + 0.2).toFixed(1)));
    actualizarVisor();
  });
  document.getElementById('btn-z-menos').addEventListener('click', () => {
    zoom = Math.max(1, Number((zoom - 0.2).toFixed(1)));
    actualizarVisor();
  });

  // HU-21 & HU-38: Confirmar, descartar y ajustar severidad/afectación
  const chipValidacion = document.getElementById('chip-validacion');
  const chipAfectacion = document.getElementById('chip-afectacion');
  const etiquetaRiesgo = document.getElementById('etiqueta-riesgo');
  const textoPuntaje = document.getElementById('texto-puntaje');

  document.getElementById('btn-confirmar-ia').addEventListener('click', () => {
    chipValidacion.textContent = 'Confirmado por ingeniero';
    chipValidacion.className = 'chip-sev chip-leve';
    alert('Detección confirmada correctamente.');
  });

  document.getElementById('btn-descartar-ia').addEventListener('click', () => {
    chipValidacion.textContent = 'Descartado (falso positivo)';
    chipValidacion.className = 'chip-sev chip-neutro';
    alert('Detección descartada. Se conserva el registro del descarte.');
  });

  document.getElementById('btn-aplicar-ajuste').addEventListener('click', () => {
    const motivo = document.getElementById('inp-motivo').value.trim();
    if (!motivo) {
      alert('Ingresa una justificación para cambiar el diagnóstico.');
      return;
    }

    severidad = document.getElementById('sel-severidad').value;
    const afec = document.getElementById('sel-afectacion').value;

    const mapa = {
      critico: { texto: 'Riesgo Crítico', nivel: 'CRITICO', puntaje: '92/100', color: '#D32F2F', rec: 'Intervención inmediata y restricción de acceso en la zona afectada.' },
      moderado: { texto: 'Riesgo Moderado', nivel: 'MODERADO', puntaje: '60/100', color: '#B45309', rec: 'Reparación programada y seguimiento mensual.' },
      leve: { texto: 'Riesgo Leve', nivel: 'LEVE', puntaje: '25/100', color: '#2E7D32', rec: 'Mantener monitoreo en próximas inspecciones.' }
    }[severidad];

    etiquetaRiesgo.textContent = mapa.texto;
    etiquetaRiesgo.style.color = mapa.color;
    textoPuntaje.textContent = mapa.puntaje;
    textoPuntaje.style.color = mapa.color;

    chipAfectacion.textContent = afec;
    chipAfectacion.className = `chip-sev ${afec === 'Superficial' ? 'chip-leve' : 'chip-critico'}`;

    document.getElementById('txt-recomendacion').value = mapa.rec;
    document.getElementById('pdf-nivel').textContent = mapa.nivel;
    document.getElementById('pdf-indice').textContent = mapa.puntaje;
    document.getElementById('pdf-afectacion').textContent = afec;
    document.getElementById('pdf-recomendacion').textContent = mapa.rec;
    document.getElementById('inp-motivo').value = '';

    alert(`Diagnóstico actualizado (${mapa.texto}). Motivo registrado: "${motivo}".`);
  });

  // HU-44: Guardar recomendación
  document.getElementById('btn-guardar-rec').addEventListener('click', () => {
    const rec = document.getElementById('txt-recomendacion').value.trim();
    if (!rec) {
      alert('Escribe una recomendación antes de guardar.');
      return;
    }
    document.getElementById('pdf-recomendacion').textContent = rec;
    alert('Recomendación actualizada y reflejada en el informe.');
  });

  // HU-45: Seguimiento de estado y orden de trabajo simulada
  document.getElementById('btn-cambiar-estado').addEventListener('click', () => {
    const estado = document.getElementById('sel-estado').value;
    const fotoPost = document.getElementById('inp-foto-post');
    if (estado === 'Resuelto' && (!fotoPost.files || fotoPost.files.length === 0)) {
      alert('Para marcar como "Resuelto" debes adjuntar una fotografía posterior a la reparación.');
      return;
    }
    alert(`Estado de atención actualizado a: ${estado}.`);
  });

  document.getElementById('btn-orden-trabajo').addEventListener('click', () => {
    document.getElementById('sel-estado').value = 'En reparación';
    alert('Orden de trabajo #OT-104 emitida correctamente. Estado cambiado a "En reparación".');
  });

  // HU-37: Modal escala de gravedad
  const modalEscala = document.getElementById('modal-escala');
  document.getElementById('btn-escala').addEventListener('click', () => {
    ['esc-leve', 'esc-moderado', 'esc-critico'].forEach((id) =>
      document.getElementById(id).classList.remove('activo')
    );
    document.getElementById(`esc-${severidad}`).classList.add('activo');
    modalEscala.classList.remove('oculto');
  });
  document.getElementById('cerrar-escala').addEventListener('click', () => modalEscala.classList.add('oculto'));
  modalEscala.addEventListener('click', (e) => {
    if (e.target === modalEscala) modalEscala.classList.add('oculto');
  });

  // HU-30: Pantalla comunidad
  const modalComunidad = document.getElementById('modal-comunidad');
  document.getElementById('btn-comunidad').addEventListener('click', () => {
    const msg = document.getElementById('msg-comunidad');
    if (severidad === 'critico') {
      msg.textContent = 'Peligro alto: se recomienda evacuar';
    } else if (severidad === 'moderado') {
      msg.textContent = 'Precaución: restringir el acceso a esta zona';
    } else {
      msg.textContent = 'Sin peligro inmediato: mantener monitoreo';
    }
    modalComunidad.classList.remove('oculto');
  });
  document.getElementById('cerrar-comunidad').addEventListener('click', () => modalComunidad.classList.add('oculto'));

  // Modal PDF original (HU-41)
  botonvistaprevia.addEventListener('click', () => {
    VistaPrevia.classList.remove('oculto');
    objetivoDesenfoque.classList.add('desenfocado');
  });

  function cerrarModal() {
    VistaPrevia.classList.add('oculto');
    objetivoDesenfoque.classList.remove('desenfocado');
  }

  botonCancelarPdf.addEventListener('click', cerrarModal);
  VistaPrevia.addEventListener('click', (e) => {
    if (e.target === VistaPrevia) cerrarModal();
  });

  botonConfirmarPdf.addEventListener('click', () => {
    cerrarModal();
    alert('Informe técnico #104 descargado correctamente en formato PDF.');
  });

  // Cerrar sesión
  botonCerrarSesion.addEventListener('click', () => {
    sessionStorage.removeItem('usuarioActivo');
    window.location.href = 'inicioSesion.html';
  });

  actualizarVisor();
});
