/* =========================================================
   Acciones comunes de la barra superior en todas las páginas:
   - Campanita: modal de alertas críticas pendientes
   - + Nueva inspeccion: modal que simula subida de archivo
   (Todo solo en memoria: se reinicia al recargar la página)
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const alertas = [
    { id: 104, proyecto: 'Torre Norte', estructura: 'Torre Norte - Bloque A', titulo: 'Fisura crítica detectada en la torre norte', ubicacion: 'Los Olivos', revisado: false },
    { id: 101, proyecto: 'Puente Este', estructura: 'Muro Contención Norte', titulo: 'Fisura crítica en muro de contención', ubicacion: 'SJL', revisado: false }
  ];

  // Inyectar los 2 modales (campanita y subir inspección) una sola vez
  const contenedor = document.createElement('div');
  contenedor.innerHTML = `
    <div id="modal-campana-comun" class="fondo-modal-global oculto">
      <div class="caja-modal-global caja-modal-ancha">
        <div class="cabecera-modal-global">
          <div>
            <span class="etiqueta-seccion">NOTIFICACIONES</span>
            <h3 id="titulo-campana-comun">Alertas críticas pendientes</h3>
          </div>
          <button type="button" class="boton-cerrar-global" id="cerrar-campana-comun">✕</button>
        </div>
        <div id="contenido-campana-comun" class="lista-modal-items"></div>
      </div>
    </div>

    <div id="modal-subir-comun" class="fondo-modal-global oculto">
      <div class="caja-modal-global">
        <div class="cabecera-modal-global">
          <div>
            <span class="etiqueta-seccion">NUEVA INSPECCIÓN</span>
            <h3>Subir evidencia para análisis</h3>
          </div>
          <button type="button" class="boton-cerrar-global" id="cerrar-subir-comun">✕</button>
        </div>

        <form id="form-subir-comun" novalidate>
          <div class="campo-modal">
            <label for="subir-proyecto-comun">Proyecto</label>
            <select id="subir-proyecto-comun">
              <option value="Torre Norte">Torre Norte</option>
              <option value="Puente Este">Puente Este</option>
              <option value="Vía Sur">Vía Sur</option>
            </select>
          </div>

          <div class="campo-modal">
            <label for="subir-archivo-comun">Seleccionar imagen o video (JPG, PNG, MP4)</label>
            <input type="file" id="subir-archivo-comun" multiple accept=".jpg,.jpeg,.png,.mp4">
          </div>

          <div id="box-progreso-comun" class="oculto" style="margin-bottom:12px;">
            <div class="barra-progreso-sim"><div id="imp-progreso-relleno"></div></div>
            <small id="texto-progreso-comun" class="nota-pequena">Subiendo archivo...</small>
          </div>

          <div id="resultado-subida-comun" class="alerta-inline oculto"></div>

          <div class="acciones-modal-global">
            <button type="button" class="boton-secundario-sm" id="btn-demo-subida-comun">Simular con archivo de prueba</button>
            <button type="submit" class="boton-primario">Subir y analizar</button>
          </div>
        </form>
      </div>
    </div>

    <!--  HU-05: Gestión del perfil profesional -->
    <div id="modal-perfil-comun" class="fondo-modal-global oculto">
      <div class="caja-modal-global">
        <div class="cabecera-modal-global">
          <div>
            <span class="etiqueta-seccion">PERFIL PROFESIONAL</span>
            <h3>Mis datos oficiales</h3>
          </div>
          <button type="button" class="boton-cerrar-global" id="cerrar-perfil-comun">✕</button>
        </div>

        <div id="alerta-perfil-comun" class="alerta-inline oculto"></div>

        <form id="form-perfil-comun" novalidate>
          <div class="campo-modal">
            <label for="perf-nombres-comun">Nombres y apellidos *</label>
            <input type="text" id="perf-nombres-comun" required>
          </div>

          <div class="fila-dos-cols">
            <div class="campo-modal">
              <label for="perf-correo-comun">Correo (no editable)</label>
              <input type="email" id="perf-correo-comun" disabled>
            </div>
            <div class="campo-modal">
              <label for="perf-rol-comun">Rol (no editable)</label>
              <input type="text" id="perf-rol-comun" disabled>
            </div>
          </div>

          <div class="fila-dos-cols">
            <div class="campo-modal">
              <label for="perf-cip-comun">Colegiatura (CIP) *</label>
              <input type="text" id="perf-cip-comun" required>
            </div>
            <div class="campo-modal">
              <label for="perf-entidad-comun">Entidad u organización *</label>
              <input type="text" id="perf-entidad-comun" required>
            </div>
          </div>

          <p class="nota-pequena">Los cambios se aplicarán a los informes técnicos que generes a partir de ahora.</p>

          <div class="acciones-modal-global">
            <button type="button" class="boton-peligro-suave" id="btn-cerrar-sesion-perfil">Cerrar sesión</button>
            <button type="submit" class="boton-primario">Guardar cambios</button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.appendChild(contenedor);

  // --- CAMPANITA ---
  const btnCampana = document.getElementById('boton-campana');
  const modalCampana = document.getElementById('modal-campana-comun');
  const contenidoCampana = document.getElementById('contenido-campana-comun');
  const tituloCampana = document.getElementById('titulo-campana-comun');

  function actualizarBadge() {
    if (!btnCampana) return;
    const pendientes = alertas.filter((a) => !a.revisado).length;
    let badge = btnCampana.querySelector('.badge-campana');
    if (pendientes > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'badge-campana';
        btnCampana.appendChild(badge);
      }
      badge.textContent = pendientes;
      badge.classList.remove('oculto');
    } else if (badge) {
      badge.classList.add('oculto');
    }
  }

  function pintarCampana() {
    const pendientes = alertas.filter((a) => !a.revisado);
    tituloCampana.textContent = `Alertas críticas pendientes (${pendientes.length})`;

    if (pendientes.length === 0) {
      contenidoCampana.innerHTML = '<p class="estado-vacio-texto">No tienes alertas críticas pendientes de revisión.</p>';
      return;
    }

    contenidoCampana.innerHTML = pendientes
      .map(
        (a) => `
        <div class="item-alerta-modal">
          <div>
            <span class="chip-sev chip-critico">Crítico</span>
            <strong>#${a.id} · ${a.titulo}</strong>
            <p>${a.proyecto} · ${a.estructura} · ${a.ubicacion}</p>
          </div>
          <div class="acciones-item-modal">
            <a href="inspeccion.html" class="boton-secundario-sm">Ver ficha</a>
            <button type="button" class="boton-primario-sm" data-rev-comun="${a.id}">Marcar revisado</button>
          </div>
        </div>
      `
      )
      .join('');

    contenidoCampana.querySelectorAll('[data-rev-comun]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = alertas.find((x) => x.id === Number(btn.dataset.revComun));
        if (item) item.revisado = true;
        actualizarBadge();
        pintarCampana();
      });
    });
  }

  if (btnCampana) {
    actualizarBadge();
    btnCampana.addEventListener('click', () => {
      pintarCampana();
      modalCampana.classList.remove('oculto');
    });
  }

  document.getElementById('cerrar-campana-comun').addEventListener('click', () => {
    modalCampana.classList.add('oculto');
  });
  modalCampana.addEventListener('click', (e) => {
    if (e.target === modalCampana) modalCampana.classList.add('oculto');
  });

  // --- + NUEVA INSPECCIÓN (SIMULAR SUBIDA) ---
  const btnNueva = document.getElementById('boton-nueva-inspeccion');
  const modalSubir = document.getElementById('modal-subir-comun');
  const formSubir = document.getElementById('form-subir-comun');
  const inputArchivo = document.getElementById('subir-archivo-comun');
  const boxProgreso = document.getElementById('box-progreso-comun');
  const barraProgreso = document.getElementById('imp-progreso-relleno');
  const textoProgreso = document.getElementById('texto-progreso-comun');
  const resultadoSubida = document.getElementById('resultado-subida-comun');

  if (btnNueva) {
    btnNueva.addEventListener('click', () => {
      formSubir.reset();
      boxProgreso.classList.add('oculto');
      resultadoSubida.classList.add('oculto');
      barraProgreso.style.width = '0%';
      modalSubir.classList.remove('oculto');
    });
  }

  document.getElementById('cerrar-subir-comun').addEventListener('click', () => {
    modalSubir.classList.add('oculto');
  });
  modalSubir.addEventListener('click', (e) => {
    if (e.target === modalSubir) modalSubir.classList.add('oculto');
  });

  function simularSubida(nombresArchivo) {
    const proyecto = document.getElementById('subir-proyecto-comun').value;
    const permitidos = ['jpg', 'jpeg', 'png', 'mp4'];
    const aceptados = nombresArchivo.filter((n) => permitidos.includes((n.split('.').pop() || '').toLowerCase()));
    const rechazados = nombresArchivo.filter((n) => !aceptados.includes(n));

    boxProgreso.classList.remove('oculto');
    resultadoSubida.classList.add('oculto');
    barraProgreso.style.width = '25%';
    textoProgreso.textContent = 'Subiendo evidencia...';

    setTimeout(() => {
      barraProgreso.style.width = '75%';
      textoProgreso.textContent = 'Analizando imagen...';
    }, 350);

    setTimeout(() => {
      barraProgreso.style.width = '100%';
      textoProgreso.textContent = '¡Carga completada!';

      if (aceptados.length > 0 && typeof window.alSubirInspeccion === 'function') {
        aceptados.forEach((nombre) => window.alSubirInspeccion({ proyecto, nombre }));
      }

      const msgRech = rechazados.length > 0 ? ` Rechazados: ${rechazados.join(', ')} (solo JPG, PNG o MP4).` : '';
      resultadoSubida.textContent = `Se subieron ${aceptados.length} archivo(s) correctamente a ${proyecto}.${msgRech}`;
      resultadoSubida.className = `alerta-inline ${aceptados.length > 0 ? 'exito' : 'error'}`;
    }, 800);
  }

  document.getElementById('btn-demo-subida-comun').addEventListener('click', () => {
    simularSubida(['captura_fisura_01.jpg']);
  });

  formSubir.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!inputArchivo.files || inputArchivo.files.length === 0) {
      resultadoSubida.textContent = 'Selecciona un archivo o presiona "Simular con archivo de prueba".';
      resultadoSubida.className = 'alerta-inline error';
      return;
    }
    simularSubida(Array.from(inputArchivo.files).map((f) => f.name));
  });

  // --- PERFIL PROFESIONAL (HU-05) Y CERRAR SESIÓN ---
  const usuarioBase = JSON.parse(sessionStorage.getItem('usuarioActivo') || 'null') || {
    nombres: 'Angelo Paredes',
    correo: 'angelo@fisuraguard.pe',
    rol: 'supervisor',
    cip: '210455',
    entidad: 'Constructora Andina SAC'
  };

  // Perfil en memoria 
  const perfilActual = {
    nombres: usuarioBase.nombres || 'Angelo Paredes',
    correo: usuarioBase.correo || 'angelo@fisuraguard.pe',
    rol: usuarioBase.rol || 'supervisor',
    cip: usuarioBase.cip || '210455',
    entidad: usuarioBase.entidad || 'Constructora Andina SAC'
  };

  function textoRol(rol) {
    if (rol === 'supervisor') return 'Ing. supervisor';
    if (rol === 'inspector') return 'Ing. inspector';
    if (rol === 'brigadista') return 'Brigadista';
    return rol;
  }

  const bloqueUsuario = document.getElementById('boton-cerrar-sesion');
  const modalPerfil = document.getElementById('modal-perfil-comun');
  const formPerfil = document.getElementById('form-perfil-comun');
  const alertaPerfil = document.getElementById('alerta-perfil-comun');
  const inpNombres = document.getElementById('perf-nombres-comun');
  const inpCorreo = document.getElementById('perf-correo-comun');
  const inpRol = document.getElementById('perf-rol-comun');
  const inpCip = document.getElementById('perf-cip-comun');
  const inpEntidad = document.getElementById('perf-entidad-comun');

  function actualizarSidebarUsuario() {
    if (!bloqueUsuario) return;
    const strong = bloqueUsuario.querySelector('strong');
    const span = bloqueUsuario.querySelector('span');
    if (strong) strong.textContent = perfilActual.nombres.split(' ')[0];
    if (span) span.textContent = textoRol(perfilActual.rol);
    bloqueUsuario.title = 'Ver perfil profesional o cerrar sesión';
  }

  function limpiarBordesPerfil() {
    [inpNombres, inpCip, inpEntidad].forEach((el) => {
      el.style.borderColor = '';
    });
  }

  if (bloqueUsuario) {
    actualizarSidebarUsuario();
    bloqueUsuario.addEventListener('click', () => {
      alertaPerfil.className = 'alerta-inline oculto';
      limpiarBordesPerfil();
      inpNombres.value = perfilActual.nombres;
      inpCorreo.value = perfilActual.correo;
      inpRol.value = textoRol(perfilActual.rol);
      inpCip.value = perfilActual.cip;
      inpEntidad.value = perfilActual.entidad;
      modalPerfil.classList.remove('oculto');
    });
  }

  document.getElementById('cerrar-perfil-comun').addEventListener('click', () => {
    modalPerfil.classList.add('oculto');
  });
  modalPerfil.addEventListener('click', (e) => {
    if (e.target === modalPerfil) modalPerfil.classList.add('oculto');
  });

  document.getElementById('btn-cerrar-sesion-perfil').addEventListener('click', () => {
    sessionStorage.removeItem('usuarioActivo');
    window.location.href = 'inicioSesion.html';
  });

  formPerfil.addEventListener('submit', (e) => {
    e.preventDefault();
    limpiarBordesPerfil();

    const nombres = inpNombres.value.trim();
    const cip = inpCip.value.trim();
    const entidad = inpEntidad.value.trim();

    let faltante = null;
    if (!nombres) { inpNombres.style.borderColor = '#D32F2F'; faltante = 'nombres'; }
    if (!cip) { inpCip.style.borderColor = '#D32F2F'; faltante = faltante || 'número de CIP'; }
    if (!entidad) { inpEntidad.style.borderColor = '#D32F2F'; faltante = faltante || 'entidad u organización'; }

    if (faltante) {
      alertaPerfil.textContent = `Completa el campo obligatorio faltante (${faltante}).`;
      alertaPerfil.className = 'alerta-inline error';
      return;
    }

    perfilActual.nombres = nombres;
    perfilActual.cip = cip;
    perfilActual.entidad = entidad;
    actualizarSidebarUsuario();

    alertaPerfil.textContent = 'Perfil actualizado correctamente.';
    alertaPerfil.className = 'alerta-inline exito';
  });
});
