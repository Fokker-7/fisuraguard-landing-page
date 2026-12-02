document.addEventListener('DOMContentLoaded', () => {
  const barraLateral = document.getElementById('barra-lateral');
  const botonMenuMovil = document.getElementById('boton-menu-movil');
  const VistaPrevia = document.getElementById('modal-vista-previa');
  const objetivoDesenfoque = document.getElementById('objetivo-desenfoque');
  const botonvistaprevia = document.getElementById('boton-abrir-modal');
  const botonConfirmarPdf = document.getElementById('boton-confirmar-pdf');
  const botonCancelarPdf = document.getElementById('boton-cancelar-pdf');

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

  // HU-17: Medición automática de dimensiones de la fisura y calibración por referencia
  const medLongitud = document.getElementById('med-longitud');
  const medAncho = document.getElementById('med-ancho');
  const medMargen = document.getElementById('med-margen');
  const estadoEscala = document.getElementById('estado-escala');
  const boxRefEscala = document.getElementById('box-ref-escala');
  const selTipoRef = document.getElementById('sel-tipo-ref');
  const inpValorRef = document.getElementById('inp-valor-ref');
  const pdfMedidas = document.getElementById('pdf-medidas');

  document.getElementById('btn-simular-sin-escala').addEventListener('click', () => {
    medLongitud.textContent = '425 px (rel.)';
    medAncho.textContent = '18 px (rel.)';
    medMargen.textContent = 'Sin escala';
    estadoEscala.textContent = 'Escala no detectada · Se requiere referencia para convertir a cm/mm.';
    boxRefEscala.classList.remove('oculto');
    inpValorRef.value = '';
    inpValorRef.focus();
  });

  document.getElementById('btn-aplicar-escala').addEventListener('click', () => {
    const val = parseFloat(inpValorRef.value);
    if (!val || val <= 0) {
      alert('Ingresa un valor numérico válido en centímetros.');
      return;
    }

    const tipo = selTipoRef.value;
    // Cálculo proporcional simulado según referencia ingresada
    const factor = tipo === 'distancia' ? val / 50 : val / 10;
    const longitudCm = Math.max(5, Math.min(250, 42.5 * factor)).toFixed(1);
    const anchoMm = Math.max(0.3, Math.min(25, 2.8 * factor)).toFixed(1);
    const margen = '±0.3 mm';

    medLongitud.textContent = `${longitudCm} cm`;
    medAncho.textContent = `${anchoMm} mm`;
    medMargen.textContent = margen;
    estadoEscala.textContent = `Calibrado con ${tipo === 'distancia' ? 'distancia' : 'objeto'} (${val} cm) · Guardado en ficha.`;
    pdfMedidas.textContent = `Longitud: ${longitudCm} cm · Ancho máx.: ${anchoMm} mm · Error: ${margen}`;
    boxRefEscala.classList.add('oculto');
    alert(`Medidas recalculadas y guardadas en la ficha: ${longitudCm} cm de largo y ${anchoMm} mm de ancho (${margen}).`);
  });

  // HU-32: Confirmación de recepción de la alerta por la central
  const modalAlertaCentral = document.getElementById('modal-alerta-central');
  const pasoEnviada = document.getElementById('paso-enviada');
  const pasoRecibida = document.getElementById('paso-recibida');
  const pasoAtendida = document.getElementById('paso-atendida');
  const avisoAlerta = document.getElementById('aviso-alerta-central');
  const cajaComprobante = document.getElementById('caja-comprobante');
  const compCodigo = document.getElementById('comp-codigo');
  const compHora = document.getElementById('comp-hora');
  const compEstado = document.getElementById('comp-estado');
  const btnConfirmarCentral = document.getElementById('btn-confirmar-central');
  const btnMarcarAtendida = document.getElementById('btn-marcar-atendida');
  const btnSinRespuesta = document.getElementById('btn-sin-respuesta');
  const btnReenviarAlerta = document.getElementById('btn-reenviar-alerta');

  let estadoAlerta = 'enviada';
  let timerReenvio = null;

  function generarMarcaTiempo() {
    const ahora = new Date();
    return ahora.toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  function generarCodigoComprobante() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `CMP-104-${num}`;
  }

  function pintarEstadoAlerta() {
    pasoEnviada.className = 'paso-alerta';
    pasoRecibida.className = 'paso-alerta';
    pasoAtendida.className = 'paso-alerta';
    avisoAlerta.classList.remove('alerta-demora');

    if (estadoAlerta === 'enviada') {
      pasoEnviada.classList.add('activo');
      avisoAlerta.innerHTML = 'Estado actual: <strong>Enviada</strong>. Esperando confirmación de recepción de la central...';
      cajaComprobante.classList.add('oculto');
      btnConfirmarCentral.classList.remove('oculto');
      btnMarcarAtendida.classList.add('oculto');
      btnSinRespuesta.classList.remove('oculto');
      btnReenviarAlerta.classList.add('oculto');
    } else if (estadoAlerta === 'sin_respuesta') {
      pasoEnviada.classList.add('activo');
      avisoAlerta.classList.add('alerta-demora');
      avisoAlerta.innerHTML = '<strong>Sin confirmación:</strong> La central no respondió en el tiempo definido. Puedes reenviar la alerta para asegurar el respaldo.';
      cajaComprobante.classList.add('oculto');
      btnConfirmarCentral.classList.add('oculto');
      btnMarcarAtendida.classList.add('oculto');
      btnSinRespuesta.classList.add('oculto');
      btnReenviarAlerta.classList.remove('oculto');
    } else if (estadoAlerta === 'recibida') {
      pasoEnviada.classList.add('completado');
      pasoRecibida.classList.add('completado');
      avisoAlerta.innerHTML = 'Estado actual: <strong>Recibida</strong>. La central confirmó la alerta y generó tu comprobante.';
      cajaComprobante.classList.remove('oculto');
      compEstado.textContent = 'Recibida';
      btnConfirmarCentral.classList.add('oculto');
      btnMarcarAtendida.classList.remove('oculto');
      btnSinRespuesta.classList.add('oculto');
      btnReenviarAlerta.classList.add('oculto');
    } else if (estadoAlerta === 'atendida') {
      pasoEnviada.classList.add('completado');
      pasoRecibida.classList.add('completado');
      pasoAtendida.classList.add('completado');
      avisoAlerta.innerHTML = 'Estado actual: <strong>Atendida</strong>. La central registró la atención de la emergencia.';
      cajaComprobante.classList.remove('oculto');
      compEstado.textContent = 'Atendida';
      btnConfirmarCentral.classList.add('oculto');
      btnMarcarAtendida.classList.add('oculto');
      btnSinRespuesta.classList.add('oculto');
      btnReenviarAlerta.classList.add('oculto');
    }
  }

  document.getElementById('btn-alerta-central').addEventListener('click', () => {
    pintarEstadoAlerta();
    modalAlertaCentral.classList.remove('oculto');
  });

  document.getElementById('cerrar-alerta-central').addEventListener('click', () => {
    modalAlertaCentral.classList.add('oculto');
  });

  modalAlertaCentral.addEventListener('click', (e) => {
    if (e.target === modalAlertaCentral) modalAlertaCentral.classList.add('oculto');
  });

  btnConfirmarCentral.addEventListener('click', () => {
    estadoAlerta = 'recibida';
    compCodigo.textContent = generarCodigoComprobante();
    compHora.textContent = generarMarcaTiempo();
    pintarEstadoAlerta();
  });

  btnMarcarAtendida.addEventListener('click', () => {
    estadoAlerta = 'atendida';
    pintarEstadoAlerta();
  });

  btnSinRespuesta.addEventListener('click', () => {
    if (timerReenvio) clearTimeout(timerReenvio);
    estadoAlerta = 'sin_respuesta';
    pintarEstadoAlerta();
  });

  btnReenviarAlerta.addEventListener('click', () => {
    estadoAlerta = 'enviada';
    pintarEstadoAlerta();
    avisoAlerta.innerHTML = 'Reenviando alerta a la central... esperando confirmación.';
    btnConfirmarCentral.classList.add('oculto');
    btnSinRespuesta.classList.add('oculto');

    timerReenvio = setTimeout(() => {
      estadoAlerta = 'recibida';
      compCodigo.textContent = generarCodigoComprobante();
      compHora.textContent = generarMarcaTiempo();
      pintarEstadoAlerta();
    }, 1000);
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

  //  PDF  (HU-41)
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

  actualizarVisor();
});
