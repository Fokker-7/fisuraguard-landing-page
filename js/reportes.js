document.addEventListener('DOMContentLoaded', () => {
  // Datos simples de ejemplo para reportes (solo en memoria, se reinician al recargar)
  const inspecciones = [
    { id: 104, proyecto: 'Edificio - Los Olivos', estructura: 'Departamento Familiar', titulo: 'Fisura diagonal crítica en muro portante', tipoDano: 'Fisura', severidad: 'critico', anchoMm: 2.8, longitudCm: 48, fecha: '2026-10-10', ubicacion: 'Av. Alfredo Mendiola · Los Olivos', inspector: 'Jorge Quispe', estado: 'Pendiente', nuevo: true, imagen: '../assets/images/grieta104.png', recomendacion: 'Intervención inmediata y restricción de acceso.' },
    { id: 103, proyecto: 'Puente Primavera', estructura: 'Estribo Norte', titulo: 'Grieta longitudinal con desprendimiento superficial', tipoDano: 'Desprendimiento', severidad: 'critico', anchoMm: 2.2, longitudCm: 37, fecha: '2026-10-08', ubicacion: 'Santiago de Surco', inspector: 'Manuel Mendoza', estado: 'En reparación', nuevo: true, imagen: '../assets/images/grieta103.png', recomendacion: 'Intervención urgente en viga de apoyo.' },
    { id: 102, proyecto: 'Pista Nueva - Tramo B', estructura: 'Muro de Contención', titulo: 'Fisuración leve por retracción térmica', tipoDano: 'Fisura', severidad: 'moderado', anchoMm: 1.1, longitudCm: 29, fecha: '2026-10-05', ubicacion: 'Av. Salvador Allende', inspector: 'Manuel Mendoza', estado: 'En reparación', nuevo: false, imagen: '../assets/images/grieta102.png', recomendacion: 'Programar monitoreo quincenal.' },
    { id: 101, proyecto: 'Puente Santa Anita', estructura: 'Pilar Central', titulo: 'Estructura estable tras refuerzo estructural', tipoDano: 'Filtración', severidad: 'leve', anchoMm: 0.3, longitudCm: 14, fecha: '2026-10-01', ubicacion: 'Av. Nicolás Ayllón · Santa Anita', inspector: 'Jorge Quispe', estado: 'Resuelto', nuevo: false, imagen: '../assets/images/grieta101.png', recomendacion: 'Sin patologías activas; mantener monitoreo.' },
    { id: 100, proyecto: 'Vía Expresa Sur', estructura: 'Tramo Km 12', titulo: 'Desgaste en pavimento', tipoDano: 'Desgaste', severidad: 'moderado', anchoMm: 0.9, longitudCm: 62, fecha: '2026-09-20', ubicacion: 'Surco', inspector: 'Jorge Quispe', estado: 'Pendiente', nuevo: false, imagen: '../assets/images/grieta100.png', recomendacion: 'Bacheo y sellado programado.' }
  ];

  const historialInformes = [
    { id: 'INF-001', tipo: 'Informe Técnico PDF (#104)', fecha: '2026-03-22', autor: 'Angelo' }
  ];

  // HU-27: Estado de sincronización por evidencia (solo en memoria, se reinicia al recargar)
  const estadosSync = [
    { id: 104, nombre: '#104 · Edificio - Los Olivos', estado: 'sincronizada', motivo: '' },
    { id: 103, nombre: '#103 · Puente Primavera', estado: 'error', motivo: 'Conexión interrumpida al subir la imagen.' },
    { id: 102, nombre: '#102 · Pista Nueva - Tramo B', estado: 'pendiente', motivo: 'En espera de sincronización manual o red estable.' },
    { id: 101, nombre: '#101 · Puente Santa Anita', estado: 'sincronizada', motivo: '' },
    { id: 100, nombre: '#100 · Vía Expresa Sur', estado: 'sincronizada', motivo: '' }
  ];

  // Menú móvil
  const barraLateral = document.getElementById('barra-lateral');
  const botonMenuMovil = document.getElementById('boton-menu-movil');
  const usuario = JSON.parse(sessionStorage.getItem('usuarioActivo') || 'null') || { nombres: 'Angelo', rol: 'supervisor' };
  if (botonMenuMovil && barraLateral) {
    botonMenuMovil.addEventListener('click', (e) => {
      e.stopPropagation();
      barraLateral.classList.toggle('abierto');
    });
    document.addEventListener('click', (e) => {
      if (!barraLateral.contains(e.target)) barraLateral.classList.remove('abierto');
    });
  }

  //Mostrar reporte
  window.alSubirInspeccion = ({ proyecto, nombre }) => {
    const nuevoId = Math.max(...inspecciones.map((i) => i.id)) + 1;
    inspecciones.unshift({
      id: nuevoId,
      proyecto,
      estructura: proyecto,
      titulo: `Nueva evidencia subida (${nombre})`,
      tipoDano: 'Fisura',
      severidad: 'moderado',
      anchoMm: 1.0,
      longitudCm: 25,
      fecha: '2026-03-25',
      ubicacion: 'Lima',
      inspector: usuario.nombres,
      estado: 'Pendiente',
      nuevo: true,
      imagen: '../assets/images/grieta104.png',
      recomendacion: 'Reparación programada.'
    });
    renderizar();
  };

  const fProyecto = document.getElementById('f-proyecto');
  const fSeveridad = document.getElementById('f-severidad');
  const fTipo = document.getElementById('f-tipo');
  const fFecha = document.getElementById('f-fecha');
  const fInspector = document.getElementById('f-inspector');
  const fUbicacion = document.getElementById('f-ubicacion');
  const contenedorRepo = document.getElementById('contenedor-repo');
  const contadorRepo = document.getElementById('contador-repo');
  const btnToggleVista = document.getElementById('btn-toggle-vista');

  let esVistaLista = false;

  fProyecto.innerHTML =
    '<option value="todos">Todos los proyectos</option>' +
    [...new Set(inspecciones.map((i) => i.proyecto))].map((p) => `<option value="${p}">${p}</option>`).join('');

  fInspector.innerHTML =
    '<option value="todos">Todos</option>' +
    [...new Set(inspecciones.map((i) => i.inspector))].map((n) => `<option value="${n}">${n}</option>`).join('');

  function obtenerFiltrados() {
    const ubic = fUbicacion.value.trim().toLowerCase();
    return inspecciones.filter((i) => {
      if (fProyecto.value !== 'todos' && i.proyecto !== fProyecto.value) return false;
      if (fSeveridad.value !== 'todos' && i.severidad !== fSeveridad.value) return false;
      if (fTipo.value !== 'todos' && i.tipoDano !== fTipo.value) return false;
      if (fFecha.value && i.fecha < fFecha.value) return false;
      if (fInspector.value !== 'todos' && i.inspector !== fInspector.value) return false;
      if (ubic && !i.ubicacion.toLowerCase().includes(ubic)) return false;
      return true;
    });
  }

  function renderizar() {
    const lista = obtenerFiltrados();
    contadorRepo.textContent = `${lista.length} evidencia(s)`;
    contenedorRepo.classList.toggle('vista-lista', esVistaLista);
    btnToggleVista.textContent = esVistaLista ? 'Vista: Lista' : 'Vista: Cuadrícula';

    if (lista.length === 0) {
      contenedorRepo.innerHTML = `
        <div class="tarjeta-simple" style="grid-column:1/-1; text-align:center;">
          <h3>No se encontraron evidencias</h3>
          <button type="button" class="boton-primario-sm" id="btn-limpiar-vacio">Limpiar filtros</button>
        </div>
      `;
      contenedorRepo.querySelector('#btn-limpiar-vacio').addEventListener('click', limpiarFiltros);
    } else {
      contenedorRepo.innerHTML = lista
        .map(
          (h) => `
          <article class="tarjeta-hallazgo">
            <img src="${h.imagen}" alt="Inspección #${h.id}" class="tarjeta-hallazgo-img">
            <div class="tarjeta-hallazgo-cuerpo">
              <div class="fila-chips-hallazgo">
                <span class="chip-sev chip-${h.severidad}">${h.severidad}</span>
                <span class="chip-sev chip-neutro">${h.tipoDano}</span>
                ${h.nuevo ? '<span class="chip-sev chip-nuevo">Nuevo</span>' : ''}
              </div>
              <h4>#${h.id} · ${h.titulo}</h4>
              <p>${h.proyecto} · ${h.estructura}</p>
              <p>${h.ubicacion} · ${h.fecha} · ${h.inspector}</p>
              <div class="pie-tarjeta-hallazgo">
                <span class="chip-sev chip-neutro">${h.estado}</span>
                <a href="inspeccion.html" class="boton-primario-sm">Ver detalle</a>
              </div>
            </div>
          </article>
        `
        )
        .join('');
    }

    document.getElementById('lista-historial-informes').innerHTML = historialInformes
      .map(
        (inf) => `
        <div class="fila-item-simple">
          <div>
            <strong>${inf.id} · ${inf.tipo}</strong>
            <small>Autor: ${inf.autor} · Fecha: ${inf.fecha}</small>
          </div>
          <span class="chip-sev chip-leve">Generado</span>
        </div>
      `
      )
      .join('');
  }

  function limpiarFiltros() {
    fProyecto.value = 'todos';
    fSeveridad.value = 'todos';
    fTipo.value = 'todos';
    fFecha.value = '';
    fInspector.value = 'todos';
    fUbicacion.value = '';
    renderizar();
  }

  btnToggleVista.addEventListener('click', () => {
    esVistaLista = !esVistaLista;
    renderizar();
  });
  document.getElementById('btn-limpiar-filtros').addEventListener('click', limpiarFiltros);
  [fProyecto, fSeveridad, fTipo, fFecha, fInspector].forEach((el) => el.addEventListener('change', renderizar));
  fUbicacion.addEventListener('input', renderizar);

  // HU-27: Lógica del modal de estado de sincronización
  const modalSync = document.getElementById('modal-sync-evidencias');
  const btnEstadoSync = document.getElementById('btn-estado-sync');
  const textoEstadoSync = document.getElementById('texto-estado-sync');
  const resumenSync = document.getElementById('resumen-sync-evidencias');
  const listaSync = document.getElementById('lista-sync-evidencias');
  const btnSyncPendientes = document.getElementById('btn-sync-pendientes');

  function pintarSync(notificarSiCompleto = false) {
    const total = estadosSync.length;
    const sincronizadas = estadosSync.filter((e) => e.estado === 'sincronizada').length;
    const conError = estadosSync.filter((e) => e.estado === 'error').length;
    const pendientes = estadosSync.filter((e) => e.estado === 'pendiente').length;

    textoEstadoSync.textContent = `Sincronización (${sincronizadas}/${total})`;

    if (sincronizadas === total) {
      resumenSync.textContent = `✔ ${sincronizadas} de ${total} evidencias sincronizadas.`;
      resumenSync.className = 'alerta-inline exito';
      btnSyncPendientes.classList.add('oculto');
      if (notificarSiCompleto) {
        alert(`${sincronizadas} de ${total} evidencias sincronizadas correctamente.`);
      }
    } else if (conError > 0) {
      resumenSync.textContent = `⚠ ${sincronizadas} de ${total} evidencias sincronizadas · ${conError} con error y ${pendientes} pendiente(s).`;
      resumenSync.className = 'alerta-inline error';
      btnSyncPendientes.classList.toggle('oculto', pendientes === 0);
    } else {
      resumenSync.textContent = `⏳ ${sincronizadas} de ${total} evidencias sincronizadas · ${pendientes} pendiente(s).`;
      resumenSync.className = 'alerta-inline exito';
      btnSyncPendientes.classList.toggle('oculto', pendientes === 0);
    }

    const estilos = {
      sincronizada: { icono: '✔', texto: 'Sincronizada', clase: 'chip-leve' },
      pendiente: { icono: '⏳', texto: 'Pendiente', clase: 'chip-neutro' },
      subiendo: { icono: '↻', texto: 'Subiendo...', clase: 'chip-moderado' },
      error: { icono: '⚠', texto: 'Con error', clase: 'chip-critico' }
    };

    listaSync.innerHTML = estadosSync
      .map((item) => {
        const st = estilos[item.estado];
        return `
          <div class="item-alerta-modal">
            <div>
              <span class="chip-sev ${st.clase}">${st.icono} ${st.texto}</span>
              <strong>${item.nombre}</strong>
              ${item.motivo ? `<p>${item.motivo}</p>` : '<p>Respaldado correctamente en la nube.</p>'}
            </div>
            <div class="acciones-item-modal">
              ${item.estado === 'error' ? `<button type="button" class="boton-primario-sm" data-reintentar-sync="${item.id}">Reintentar</button>` : ''}
            </div>
          </div>
        `;
      })
      .join('');

    listaSync.querySelectorAll('[data-reintentar-sync]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = estadosSync.find((x) => x.id === Number(btn.dataset.reintentarSync));
        if (!item) return;
        item.estado = 'subiendo';
        item.motivo = 'Reintentando envío a la nube...';
        pintarSync();

        setTimeout(() => {
          item.estado = 'sincronizada';
          item.motivo = '';
          pintarSync(true);
        }, 700);
      });
    });
  }

  btnEstadoSync.addEventListener('click', () => {
    pintarSync();
    modalSync.classList.remove('oculto');
  });

  document.getElementById('cerrar-modal-sync').addEventListener('click', () => {
    modalSync.classList.add('oculto');
  });

  modalSync.addEventListener('click', (e) => {
    if (e.target === modalSync) modalSync.classList.add('oculto');
  });

  btnSyncPendientes.addEventListener('click', () => {
    const pendientes = estadosSync.filter((e) => e.estado === 'pendiente');
    if (pendientes.length === 0) return;
    pendientes.forEach((p) => {
      p.estado = 'subiendo';
      p.motivo = 'Subiendo evidencia a la nube...';
    });
    pintarSync();

    setTimeout(() => {
      pendientes.forEach((p) => {
        p.estado = 'sincronizada';
        p.motivo = '';
      });
      pintarSync(true);
    }, 800);
  });

  pintarSync();
  renderizar();
});
