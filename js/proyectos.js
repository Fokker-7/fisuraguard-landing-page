document.addEventListener('DOMContentLoaded', () => {
  // Datos de ejemplo simples (solo en memoria, se reinician al recargar)
  const usuariosVerificados = [
    { nombres: 'Manuel Mendoza', correo: 'manuel@fisuraguard.pe', rol: 'Ing. inspector', cip: '248910' },
    { nombres: 'Jorge Quispe', correo: 'jorge@fisuraguard.pe', rol: 'Brigadista', cip: '198342' },
    { nombres: 'Angelo Paredes', correo: 'angelo@fisuraguard.pe', rol: 'Ing. supervisor', cip: '210455' }
  ];

  const proyectos = [
    {
      id: 'PRJ-01',
      nombre: 'Residencial Torre Norte',
      entidad: 'Constructora Andina SAC',
      tipo: 'Edificación',
      ubicacion: 'Los Olivos, Lima',
      estado: 'Activo',
      fechaCreacion: '2026-01-12',
      inspectores: ['manuel@fisuraguard.pe'],
      estructuras: [
        { id: 'E1', codigo: 'ED-01', nombre: 'Torre Norte - Bloque A', tipo: 'Edificación', ubicacion: 'Bloque A', archivada: false },
        { id: 'E2', codigo: 'LS-02', nombre: 'Sótano 1', tipo: 'Losa', ubicacion: 'Nivel -1', archivada: false }
      ]
    },
    {
      id: 'PRJ-02',
      nombre: 'Mantenimiento Puente Este',
      entidad: 'Municipalidad de Lima',
      tipo: 'Puente',
      ubicacion: 'San Juan de Lurigancho',
      estado: 'Activo',
      fechaCreacion: '2026-02-05',
      inspectores: ['jorge@fisuraguard.pe'],
      estructuras: [
        { id: 'E3', codigo: 'PT-04', nombre: 'Puente Peatonal Este', tipo: 'Puente', ubicacion: 'Acceso Este', archivada: false }
      ]
    }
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

  let proyectoActivoId = proyectos[0].id;
  const listaProyectos = document.getElementById('lista-proyectos');
  const listaEstructuras = document.getElementById('lista-estructuras');
  const listaInspectores = document.getElementById('lista-inspectores-proyecto');
  const alertaAsignacion = document.getElementById('alerta-asignacion');

  function proyectoActual() {
    return proyectos.find((p) => p.id === proyectoActivoId) || proyectos[0];
  }

  function renderizar() {
    const actual = proyectoActual();

    listaProyectos.innerHTML = proyectos
      .map(
        (p) => `
        <div class="tarjeta-proyecto-item ${p.id === actual.id ? 'seleccionado' : ''}" data-prj="${p.id}">
          <strong>${p.nombre}</strong>
          <small>${p.entidad} · ${p.tipo}</small>
          <small>${p.ubicacion}</small>
          <div class="fila-meta-proyecto">
            <span class="chip-sev chip-leve">${p.estado}</span>
            <small>${p.fechaCreacion}</small>
          </div>
        </div>
      `
      )
      .join('');

    listaProyectos.querySelectorAll('[data-prj]').forEach((el) => {
      el.addEventListener('click', () => {
        proyectoActivoId = el.dataset.prj;
        alertaAsignacion.classList.add('oculto');
        renderizar();
      });
    });

    document.getElementById('det-prj-entidad').textContent = actual.entidad.toUpperCase();
    document.getElementById('det-prj-nombre').textContent = actual.nombre;
    document.getElementById('det-prj-meta').textContent = `${actual.tipo} · ${actual.ubicacion} · Creado: ${actual.fechaCreacion}`;

    // Estructuras (HU-08)
    listaEstructuras.innerHTML =
      actual.estructuras.length === 0
        ? '<p class="estado-vacio-texto">Aún no hay estructuras registradas.</p>'
        : actual.estructuras
            .map(
              (e) => `
              <div class="fila-item-simple">
                <div>
                  <strong>${e.codigo} · ${e.nombre}</strong>
                  <small>${e.tipo} · ${e.ubicacion}</small>
                </div>
                <div style="display:flex; gap:8px; align-items:center;">
                  <span class="chip-sev ${e.archivada ? 'chip-neutro' : 'chip-leve'}">${e.archivada ? 'Archivada' : 'Activa'}</span>
                  <button type="button" class="boton-secundario-sm" data-edit="${e.id}">Editar</button>
                  <button type="button" class="boton-secundario-sm" data-arch="${e.id}">${e.archivada ? 'Reactivar' : 'Archivar'}</button>
                </div>
              </div>
            `
            )
            .join('');

    listaEstructuras.querySelectorAll('[data-edit]').forEach((b) => {
      b.addEventListener('click', () => abrirModalEstructura(b.dataset.edit));
    });
    listaEstructuras.querySelectorAll('[data-arch]').forEach((b) => {
      b.addEventListener('click', () => {
        const est = actual.estructuras.find((x) => x.id === b.dataset.arch);
        if (est) est.archivada = !est.archivada;
        renderizar();
      });
    });

    // Inspectores (HU-09)
    listaInspectores.innerHTML =
      actual.inspectores.length === 0
        ? '<p class="estado-vacio-texto">Sin inspectores asignados.</p>'
        : actual.inspectores
            .map((correo) => {
              const u = usuariosVerificados.find((x) => x.correo === correo) || { nombres: correo, rol: 'Inspector', cip: '-' };
              return `
                <div class="fila-item-simple">
                  <div>
                    <strong>${u.nombres}</strong>
                    <small>${correo} · ${u.rol} · CIP ${u.cip}</small>
                  </div>
                  <button type="button" class="boton-peligro-suave" data-ret="${correo}">Retirar</button>
                </div>
              `;
            })
            .join('');

    listaInspectores.querySelectorAll('[data-ret]').forEach((b) => {
      b.addEventListener('click', () => {
        actual.inspectores = actual.inspectores.filter((c) => c !== b.dataset.ret);
        renderizar();
      });
    });
  }

  // Modal crear proyecto (HU-07)
  const modalProyecto = document.getElementById('modal-proyecto');
  const formProyecto = document.getElementById('form-nuevo-proyecto');
  const alertaProyecto = document.getElementById('alerta-proyecto');

  document.getElementById('btn-abrir-nuevo-proyecto').addEventListener('click', () => {
    formProyecto.reset();
    alertaProyecto.classList.add('oculto');
    modalProyecto.classList.remove('oculto');
  });
  const cerrarPrj = () => modalProyecto.classList.add('oculto');
  document.getElementById('cerrar-modal-proyecto').addEventListener('click', cerrarPrj);
  document.getElementById('cancelar-modal-proyecto').addEventListener('click', cerrarPrj);

  formProyecto.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('prj-nombre').value.trim();
    const entidad = document.getElementById('prj-entidad').value.trim();
    const tipo = document.getElementById('prj-tipo').value;
    const ubicacion = document.getElementById('prj-ubicacion').value.trim();

    if (!nombre || !entidad || !ubicacion) {
      alertaProyecto.textContent = 'Completa todos los campos obligatorios.';
      alertaProyecto.className = 'alerta-inline error';
      return;
    }
    if (proyectos.some((p) => p.nombre.toLowerCase() === nombre.toLowerCase() && p.entidad.toLowerCase() === entidad.toLowerCase())) {
      alertaProyecto.textContent = 'Ya existe un proyecto con ese nombre en la misma entidad.';
      alertaProyecto.className = 'alerta-inline error';
      return;
    }

    const nuevoId = `PRJ-0${proyectos.length + 1}`;
    proyectos.unshift({
      id: nuevoId,
      nombre,
      entidad,
      tipo,
      ubicacion,
      estado: 'Activo',
      fechaCreacion: '2026-03-25',
      inspectores: [],
      estructuras: []
    });
    proyectoActivoId = nuevoId;
    cerrarPrj();
    renderizar();
  });

  // Modal estructura (HU-08)
  const modalEstructura = document.getElementById('modal-estructura');
  const formEstructura = document.getElementById('form-estructura');
  const alertaEstructura = document.getElementById('alerta-estructura');

  function abrirModalEstructura(idEditar = null) {
    alertaEstructura.classList.add('oculto');
    formEstructura.reset();
    document.getElementById('est-id-editar').value = idEditar || '';
    if (idEditar) {
      const est = proyectoActual().estructuras.find((x) => x.id === idEditar);
      if (est) {
        document.getElementById('titulo-modal-estructura').textContent = 'Editar estructura';
        document.getElementById('est-codigo').value = est.codigo;
        document.getElementById('est-tipo').value = est.tipo;
        document.getElementById('est-nombre').value = est.nombre;
        document.getElementById('est-ubicacion').value = est.ubicacion;
      }
    } else {
      document.getElementById('titulo-modal-estructura').textContent = 'Registrar estructura';
    }
    modalEstructura.classList.remove('oculto');
  }

  document.getElementById('btn-nueva-estructura').addEventListener('click', () => abrirModalEstructura());
  const cerrarEst = () => modalEstructura.classList.add('oculto');
  document.getElementById('cerrar-modal-estructura').addEventListener('click', cerrarEst);
  document.getElementById('cancelar-modal-estructura').addEventListener('click', cerrarEst);

  formEstructura.addEventListener('submit', (e) => {
    e.preventDefault();
    const idEditar = document.getElementById('est-id-editar').value;
    const codigo = document.getElementById('est-codigo').value.trim();
    const tipo = document.getElementById('est-tipo').value;
    const nombre = document.getElementById('est-nombre').value.trim();
    const ubicacion = document.getElementById('est-ubicacion').value.trim();

    if (!codigo || !nombre || !ubicacion) {
      alertaEstructura.textContent = 'Completa código, nombre y ubicación.';
      alertaEstructura.className = 'alerta-inline error';
      return;
    }

    const actual = proyectoActual();
    if (idEditar) {
      const est = actual.estructuras.find((x) => x.id === idEditar);
      if (est) Object.assign(est, { codigo, tipo, nombre, ubicacion });
    } else {
      actual.estructuras.push({ id: `E${Date.now()}`, codigo, nombre, tipo, ubicacion, archivada: false });
    }
    cerrarEst();
    renderizar();
  });

  // Asignar inspector (HU-09)
  document.getElementById('btn-asignar-inspector').addEventListener('click', () => {
    const q = document.getElementById('input-buscar-inspector').value.trim().toLowerCase();
    const encontrado = usuariosVerificados.find((u) => u.correo === q || u.nombres.toLowerCase().includes(q));
    if (!encontrado) {
      alertaAsignacion.textContent = 'Usuario no registrado o no verificado.';
      alertaAsignacion.className = 'alerta-inline error';
      return;
    }
    const actual = proyectoActual();
    if (!actual.inspectores.includes(encontrado.correo)) {
      actual.inspectores.push(encontrado.correo);
    }
    document.getElementById('input-buscar-inspector').value = '';
    alertaAsignacion.textContent = `${encontrado.nombres} asignado al proyecto.`;
    alertaAsignacion.className = 'alerta-inline exito';
    renderizar();
  });

  renderizar();
});
