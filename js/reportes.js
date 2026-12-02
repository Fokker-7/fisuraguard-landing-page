document.addEventListener('DOMContentLoaded', () => {
  // Datos simples de ejemplo para reportes (solo en memoria, se reinician al recargar)
  const inspecciones = [
    { id: 104, proyecto: 'Residencial Torre Norte', estructura: 'Torre Norte - Bloque A', titulo: 'Fisura crítica en departamento', tipoDano: 'Fisura', severidad: 'critico', anchoMm: 2.8, longitudCm: 48, fecha: '2026-03-22', ubicacion: 'Los Olivos', inspector: 'Jorge Quispe', estado: 'Pendiente', nuevo: true, recomendacion: 'Intervención inmediata y restricción de acceso.' },
    { id: 103, proyecto: 'Mantenimiento Puente Este', estructura: 'Puente Peatonal Este', titulo: 'Fisura moderada en estribo', tipoDano: 'Fisura', severidad: 'moderado', anchoMm: 1.1, longitudCm: 29, fecha: '2026-03-18', ubicacion: 'SJL', inspector: 'Manuel Mendoza', estado: 'En reparación', nuevo: true, recomendacion: 'Reparación programada con sellado.' },
    { id: 102, proyecto: 'Residencial Torre Norte', estructura: 'Sótano 1', titulo: 'Filtración leve en techo', tipoDano: 'Filtración', severidad: 'leve', anchoMm: 0.3, longitudCm: 14, fecha: '2026-02-24', ubicacion: 'Los Olivos', inspector: 'Manuel Mendoza', estado: 'Resuelto', nuevo: false, recomendacion: 'Monitoreo preventivo.' },
    { id: 101, proyecto: 'Mantenimiento Puente Este', estructura: 'Muro Contención Norte', titulo: 'Desprendimiento en muro', tipoDano: 'Desprendimiento', severidad: 'critico', anchoMm: 2.2, longitudCm: 37, fecha: '2026-02-14', ubicacion: 'SJL', inspector: 'Jorge Quispe', estado: 'Pendiente', nuevo: true, recomendacion: 'Intervención inmediata.' },
    { id: 100, proyecto: 'Vía Expresa Sur', estructura: 'Tramo Km 12', titulo: 'Desgaste en pavimento', tipoDano: 'Desgaste', severidad: 'moderado', anchoMm: 0.9, longitudCm: 62, fecha: '2026-01-20', ubicacion: 'Surco', inspector: 'Jorge Quispe', estado: 'Pendiente', nuevo: false, recomendacion: 'Bacheo y sellado programado.' }
  ];

  const historialInformes = [
    { id: 'INF-001', tipo: 'Informe Técnico PDF (#104)', fecha: '2026-03-22', autor: 'Angelo' }
  ];

  // Barra lateral común
  const barraLateral = document.getElementById('barra-lateral');
  const botonMenuMovil = document.getElementById('boton-menu-movil');
  const botonCerrarSesion = document.getElementById('boton-cerrar-sesion');
  const usuario = JSON.parse(sessionStorage.getItem('usuarioActivo') || 'null') || { nombres: 'Angelo', rol: 'supervisor' };

  if (botonCerrarSesion) {
    botonCerrarSesion.querySelector('strong').textContent = usuario.nombres;
    botonCerrarSesion.addEventListener('click', () => {
      sessionStorage.removeItem('usuarioActivo');
      window.location.href = 'inicioSesion.html';
    });
  }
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
            <img src="../assets/images/grieta.png" alt="Inspección #${h.id}" class="tarjeta-hallazgo-img">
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

  renderizar();
});
