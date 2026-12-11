// Genera las composiciones de Automatización, Analítica e ITSM (heroes, cierres y slides animados).
// Uso: node gen-soluciones.js   →  escribe los .html en esta carpeta.
const fs = require('fs');
const path = require('path');

const head = (title, css, extra = '') => `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
<link rel="stylesheet" href="base.css" />
${extra}<style>
${css}
</style>
</head>`;

const fa = n => `<i class="fa-solid fa-${n}"></i>`;
const COL = { blue: '', green: 'background:#22a35a', yellow: 'background:#f0ad0f', red: 'background:#ed3d2e' };
const ico = (i, c = 'blue', cls = 'md') => `<div class="ico ${cls}" style="${COL[c]}">${fa(i)}</div>`;
const pill = (t, c = '', i) => `<span class="pill ${c}" data-pop>${i ? fa(i) + ' ' : ''}${t}</span>`;

/* ================= Slides animados (1400x1100) ================= */
const SLIDE_CSS = `  .win { left:50px; top:170px; width:940px; }
  .it { display:grid; grid-template-columns:64px 1fr auto; align-items:center; gap:20px; padding:13px 0; border-bottom:2px solid #f1f5f9; }
  .it:last-child { border-bottom:0; }
  .it .n { width:64px; height:64px; border-radius:50%; background:var(--blue-light); color:var(--blue); border:2px solid #cfe0fb; display:flex; align-items:center; justify-content:center; font-size:25px; font-weight:800; }
  .it b { display:block; font-size:26px; font-weight:700; }
  .it small { display:block; font-size:20px; font-weight:500; color:var(--muted); margin-top:3px; }
  .it .pill { font-size:19px; padding:9px 18px; }
  .pill.red { background:#fdecea; color:#c22f22; border-color:#f6c6c1; }
  .br { display:grid; grid-template-columns:300px 1fr 120px; align-items:center; gap:20px; padding:16px 0; border-bottom:2px solid #f1f5f9; font-size:23px; font-weight:600; }
  .br:last-child { border-bottom:0; }
  .br b { text-align:right; font-weight:800; }
  .tiles { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; margin-bottom:24px; }
  .tile { border:2px solid #e3e9f2; border-radius:24px; padding:20px 24px; }
  .tile span { display:block; font-size:19px; font-weight:600; color:var(--muted); }
  .tile strong { display:block; font-size:44px; font-weight:800; letter-spacing:-.03em; margin:4px 0; }
  .tile em { font-style:normal; font-size:19px; font-weight:700; color:#1f7a45; }
  .fl .it { grid-template-columns:52px 1fr; padding:11px 0; gap:16px; }
  .fl .it .n { width:52px; height:52px; font-size:21px; }
  .fl .it b { font-size:21px; }`;

const item = (seq, n, title, sub, right = '') =>
  `<div class="it" data-seq="${seq}"><div class="n">${n}</div><div><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div><div>${right}</div></div>`;
const items = list => list.map((a, i) => item(i, a[0].length > 2 ? fa(a[0]) : a[0], a[1], a[2], a[3])).join('\n    ');
const bars = list => list.map(([t, w, v]) => `<div class="br">${t}<div class="bar-track"><div class="bar-fill" style="width:${w}%"></div></div><b>${v}</b></div>`).join('\n    ');
const tiles = list => `<div class="tiles">${list.map(([l, v, d]) => `<div class="tile kt"><span>${l}</span><strong>${v}</strong><em>${d}</em></div>`).join('')}</div>`;

const flKpi = (pos, i, label, value, tag, c = 'blue') => `<div class="card fl" style="${pos}">
    <div style="display:flex;align-items:center;gap:20px">${ico(i, c)}<div class="t-title">${label}</div></div>
    <div class="t-kpi" style="margin-top:16px">${value}</div>
    <div style="margin-top:14px">${pill(tag, 'green', 'check')}</div>
  </div>`;
const flNote = (pos, i, over, title, sub, c = 'yellow') => `<div class="card fl" style="${pos};display:flex;gap:22px;align-items:flex-start">
    ${ico(i, c)}
    <div><div class="t-sub">${over}</div><div class="t-title" style="margin-top:4px">${title}</div><div class="t-sub" style="font-size:19px;margin-top:6px">${sub}</div></div>
  </div>`;
const flBar = (pos, i, title, sub, c = 'blue') => `<div class="card fl" style="${pos};display:flex;align-items:center;gap:22px;padding:24px 30px">
    ${ico(i, c)}<div><div class="t-title">${title}</div><div class="t-sub">${sub}</div></div>
  </div>`;
const P_TOP = 'left:920px;top:40px;width:450px';
const P_SIDE = 'left:900px;top:855px;width:470px';
const P_BOT = 'left:30px;top:960px;width:620px';

function slide(name, bg, { icon, title, sub, body, floats }) {
  const html = head(name, SLIDE_CSS, `<link rel="stylesheet" href="slides.css" />
<script>if (location.search.includes("white")) document.documentElement.classList.add("white"${bg === 'light' ? ', "bg-light"' : ''});</script>
`) + `
<body data-seq-start="650" data-seq-step="380">
<div class="canvas" style="width:1400px;height:1100px">
  <div class="win">
    <div class="win-h"><div class="l"><div class="ico">${fa(icon)}</div><h3>${title}<small>${sub}</small></h3></div></div>
    ${body}
  </div>
  ${floats.join('\n  ')}
</div>
<script src="anim.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, name + '.html'), html);
  return name;
}

const SLIDES = [];
const S = (n, bg, o) => SLIDES.push([slide(n, bg, o), bg]);

/* ---------- Analítica de interacciones ---------- */
S('AN_Motivos', 'light', { icon: 'arrow-trend-up', title: 'Motivos y tendencias', sub: 'Por qué contactan los clientes · últimos 30 días',
  body: bars([['Estado de pedido', 86, '26% ▲'], ['Cobros y facturación', 68, '21% ▲'], ['Cambio de plan', 55, '17% ▲'], ['Soporte técnico', 42, '13% ▼'], ['Cancelaciones', 24, '7% ▼']]),
  floats: [flKpi(P_TOP, 'comments', 'Contactos analizados', '24.580', 'Voz y digital'),
    flNote(P_SIDE, 'arrow-trend-up', 'Tendencia emergente', 'Cambio de plan', '+18% frente al mes anterior'),
    flBar(P_BOT, 'magnifying-glass-chart', 'Qué genera más demanda', 'Motivos agrupados con IA')] });

S('AN_Sentimiento', 'light', { icon: 'face-smile', title: 'Experiencia y sentimiento', sub: 'Señales detectadas en las conversaciones',
  body: items([['face-smile', 'Satisfacción', '“Quedó solucionado, muchas gracias”', pill('62%', 'green')],
    ['face-meh', 'Esfuerzo del cliente', '“Tuve que explicarlo otra vez”', pill('23%', 'yellow')],
    ['face-frown', 'Frustración', '“Es la tercera vez que llamo”', pill('15%', 'red')],
    ['comment-dots', 'Comportamiento', 'Interrupciones y silencios prolongados', pill('En revisión')]]),
  floats: [`<div class="card fl" style="${P_TOP};display:flex;align-items:center;gap:24px">
    <svg width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="60" stroke="#e8eef8" stroke-width="18" fill="none"/><circle cx="75" cy="75" r="60" stroke="#22a35a" stroke-width="18" fill="none" stroke-linecap="round" stroke-dasharray="271 377" transform="rotate(-90 75 75)"/><text x="75" y="86" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="34" fill="#0f172a">72%</text></svg>
    <div class="t-title">Sentimiento<br/>positivo</div></div>`,
    flNote(P_SIDE, 'triangle-exclamation', 'Alerta de experiencia', 'Frustración en cobros', '+9 pts esta semana'),
    flBar(P_BOT, 'headset', 'Cada interacción cuenta', 'Sentimiento evaluado con IA')] });

S('AN_Fricciones', 'light', { icon: 'route', title: 'Fricciones en el journey', sub: 'Dónde se complica la experiencia del cliente',
  body: items([['globe', 'Autoservicio web', 'Abandono antes de completar', pill('Abandono 21%', 'yellow')],
    ['robot', 'Agente virtual', 'Solicitud no reconocida', pill('Obstáculo 12%', 'yellow')],
    ['right-left', 'Transferencia entre áreas', 'El cliente repite sus datos', pill('Fricción alta', 'red')],
    ['phone', 'Nuevo contacto', 'Vuelve por el mismo motivo', pill('Repetición 18%', 'red')],
    ['circle-check', 'Resolución', 'Caso cerrado', pill('Resuelto', 'green')]]),
  floats: [flKpi(P_TOP, 'right-left', 'Transferencias', '18%', 'Punto crítico detectado'),
    flNote(P_SIDE, 'lightbulb', 'Punto de abandono', 'Validación de identidad', 'Concentra el 34% de las fricciones'),
    flBar(P_BOT, 'map-location-dot', 'Recorrido completo', 'Canales conectados en una sola vista')] });

S('AN_Resolucion', 'light', { icon: 'bullseye', title: 'Resolución y desempeño', sub: 'Patrones que afectan los resultados',
  body: tiles([['FCR', '78%', '▲ 6 pts'], ['Recurrencia', '14%', '▼ 3 pts'], ['AHT', '4:05', '▼ 12%']]) +
    '\n    ' + bars([['Facturación', 82, '82%'], ['Soporte técnico', 71, '71%'], ['Pedidos', 88, '88%'], ['Retenciones', 59, '59%']]),
  floats: [flKpi(P_TOP, 'circle-check', 'Efectividad', '84%', 'En meta', 'green'),
    flNote(P_SIDE, 'magnifying-glass', 'Patrón identificado', 'Reapertura en Retenciones', 'Requiere ajustar el proceso'),
    flBar(P_BOT, 'chart-column', 'Resolución en primer contacto', 'Resultados por tipo de gestión')] });

S('AN_Oportunidades', 'light', { icon: 'lightbulb', title: 'Oportunidades de negocio', sub: 'Señales detectadas en las interacciones',
  body: items([['user-shield', 'Retención', 'Mención de cancelar el servicio', pill('38 casos', 'red')],
    ['cart-shopping', 'Venta', 'Interés en un plan superior', pill('64 casos', 'green')],
    ['arrow-up-right-dots', 'Conversión', 'Consulta de precios sin cierre', pill('51 casos', 'yellow')],
    ['wrench', 'Mejora del servicio', 'Sugerencia repetida sobre la app', pill('29 casos')]]),
  floats: [flKpi(P_TOP, 'sack-dollar', 'Conversión potencial', '+12%', 'Oportunidad alta', 'green'),
    flNote(P_SIDE, 'bell', 'Alerta de retención', 'Cliente en riesgo', 'Contactar en las próximas 24 h'),
    flBar(P_BOT, 'bolt', 'De la señal a la acción', 'Oportunidades priorizadas')] });

/* ---------- Calidad ---------- */
S('CA_Compliance', 'light', { icon: 'shield-halved', title: 'Calidad y compliance', sub: 'Llamada #5120 · revisión automática',
  body: items([['scale-balanced', 'Aviso legal', 'Leído al inicio de la llamada', pill('Cumple', 'green')],
    ['user-check', 'Verificación de identidad', 'Datos validados', pill('Cumple', 'green')],
    ['file-signature', 'Autorización de datos', 'No se solicitó consentimiento', pill('Riesgo', 'red')],
    ['list-check', 'Guion de cierre', 'Paso omitido', pill('Desviación', 'yellow')],
    ['lock', 'Manejo de información sensible', 'Protocolo aplicado', pill('Cumple', 'green')]]),
  floats: [flKpi(P_TOP, 'shield-halved', 'Cumplimiento', '94%', 'Todas las interacciones'),
    flNote(P_SIDE, 'triangle-exclamation', 'Riesgo detectado', 'Falta consentimiento', 'Escalado al supervisor', 'red'),
    flBar(P_BOT, 'magnifying-glass', 'Protocolos monitoreados', 'Incumplimientos, errores y riesgos')] });

const agent = (seq, ini, bg, name, sub, w, v) => `<div class="it" data-seq="${seq}"><div class="av" style="background:${bg}">${ini}</div><div><b>${name}</b><small>${sub}</small><div class="bar-track" style="margin-top:10px"><div class="bar-fill" style="width:${w}%"></div></div></div><b>${v}</b></div>`;
S('CA_Desempeno', 'light', { icon: 'user-check', title: 'Desempeño de agentes', sub: 'Fortalezas y brechas · este mes',
  body: [agent(0, 'LM', '#1e2a8a', 'Laura Mejía', 'Fortaleza: empatía', 94, '94'), agent(1, 'CR', '#0263e2', 'Carlos Ruiz', 'Fortaleza: resolución', 89, '89'),
    agent(2, 'SR', '#3b8bf5', 'Sofía Rojas', 'Brecha: búsqueda de información', 76, '76'), agent(3, 'JP', '#8ab4f8', 'Juan Pardo', 'Brecha: manejo de objeciones', 71, '71')].join('\n    '),
  floats: [flKpi(P_TOP, 'ranking-star', 'Promedio del equipo', '83', '▲ 4 pts', 'green'),
    flNote(P_SIDE, 'arrows-to-circle', 'Brecha prioritaria', 'Manejo de objeciones', 'Afecta la resolución del equipo'),
    flBar(P_BOT, 'users', 'Evaluación por agente', 'Resultados comparables y objetivos')] });

/* ---------- IDP ---------- */
S('IDP_Documentos', 'white', { icon: 'file-lines', title: 'Documentos procesados', sub: 'Factura_2381.pdf · extracción con IA',
  body: items([['file-arrow-up', 'Documento recibido', 'Clasificado como factura', pill('Listo', 'green', 'check')],
    ['building', 'Proveedor', 'Dato extraído y validado', pill('99%', 'green')],
    ['hashtag', 'Número de factura', 'FAC-2381', pill('98%', 'green')],
    ['coins', 'Valor total', 'Coincide con la orden de compra', pill('97%', 'green')],
    ['database', 'Registro en ERP', 'Información enviada al sistema', pill('Completado', '', 'check')]]),
  floats: [flKpi(P_TOP, 'bullseye', 'Precisión', '98%', 'Datos validados'),
    flNote(P_SIDE, 'user-pen', 'Revisión humana', 'Solo excepciones', '3 documentos por confirmar'),
    flBar(P_BOT, 'copy', 'Menos digitación manual', 'Clasifica, extrae y registra')] });

/* ---------- ESM ---------- */
S('ESM_RRHH', 'white', { icon: 'user-plus', title: 'Onboarding de colaboradores', sub: 'Recursos Humanos · ingreso de Camila Torres',
  body: items([['file-signature', 'Contrato y documentos', 'Recursos Humanos', pill('Completado', 'green', 'check')],
    ['laptop', 'Equipo y accesos', 'Solicitud enviada a TI', pill('Completado', 'green', 'check')],
    ['id-badge', 'Carné de ingreso', 'Administración', pill('En curso', 'yellow')],
    ['graduation-cap', 'Inducción', 'Programada para el lunes', pill('Pendiente')],
    ['umbrella-beach', 'Portal de solicitudes', 'Permisos, certificados y novedades', pill('Activo', 'green')]]),
  floats: [flKpi(P_TOP, 'list-check', 'Avance del ingreso', '60%', 'En fecha'),
    flNote(P_SIDE, 'bell', 'Aviso automático', 'TI ya fue notificado', 'Sin correos de seguimiento', 'blue'),
    flBar(P_BOT, 'people-group', 'Una sola solicitud', 'Varias áreas coordinadas')] });

S('ESM_Compras', 'white', { icon: 'cart-shopping', title: 'Requerimiento de compra', sub: 'REQ-0482 · Equipos para el área comercial',
  body: items([['1', 'Solicitud registrada', 'Área comercial', pill('Hecho', 'green', 'check')],
    ['2', 'Aprobación del líder', 'Aprobado en 2 horas', pill('Aprobado', 'green', 'check')],
    ['3', 'Validación de presupuesto', 'Administración', pill('Aprobado', 'green', 'check')],
    ['4', 'Cotización y orden de compra', 'Compras', pill('En curso', 'yellow')],
    ['5', 'Entrega', 'Confirmación del solicitante', pill('Pendiente')]]),
  floats: [flKpi(P_TOP, 'stopwatch', 'Tiempo de aprobación', '2 h', 'Dentro del acuerdo'),
    flNote(P_SIDE, 'signature', 'Siguiente paso', 'Emitir orden de compra', 'Asignado a Compras'),
    flBar(P_BOT, 'route', 'Trazabilidad completa', 'Cada aprobación queda registrada')] });

S('ESM_Operaciones', 'white', { icon: 'gears', title: 'Servicios internos', sub: 'Operaciones · solicitudes de hoy',
  body: tiles([['Abiertas', '24', '▼ 8'], ['En curso', '17', 'Asignadas'], ['Cerradas', '63', '▲ 12']]) + '\n    ' +
    items([['screwdriver-wrench', 'Mantenimiento de sede', 'Responsable: L. Gómez', pill('En curso', 'yellow')],
      ['truck', 'Traslado de equipos', 'Responsable: M. Díaz', pill('Programado')],
      ['key', 'Acceso a instalaciones', 'Responsable: A. Silva', pill('Resuelto', 'green')]]),
  floats: [flKpi(P_TOP, 'gauge-high', 'Cumplimiento', '93%', 'Procesos operativos'),
    flNote(P_SIDE, 'shuffle', 'Asignación automática', 'Según tipo de servicio', 'Sin reparto manual', 'blue'),
    flBar(P_BOT, 'diagram-project', 'Procesos estandarizados', 'Mismo flujo para cada solicitud')] });

S('ESM_TI', 'white', { icon: 'laptop-code', title: 'Soporte TI', sub: 'Solicitudes e incidentes · cola actual',
  body: items([['triangle-exclamation', 'INC-1042 · Caída de VPN', 'Soporte de infraestructura', pill('Crítica', 'red')],
    ['key', 'REQ-2210 · Acceso a aplicación', 'Mesa de ayuda', pill('Media', 'yellow')],
    ['laptop', 'REQ-2214 · Equipo nuevo', 'Soporte en sitio', pill('Media', 'yellow')],
    ['envelope', 'INC-1047 · Correo sin sincronizar', 'Mesa de ayuda', pill('Resuelto', 'green')],
    ['print', 'REQ-2219 · Impresora de piso 3', 'Soporte en sitio', pill('Baja')]]),
  floats: [flKpi(P_TOP, 'stopwatch', 'SLA cumplido', '96%', 'En meta'),
    flNote(P_SIDE, 'wand-magic-sparkles', 'Solución sugerida', 'Artículo: reconectar VPN', 'Base de conocimiento'),
    flBar(P_BOT, 'ticket', 'Todo en un Service Desk', 'Prioridades y responsables claros')] });

S('ESM_Equipos', 'white', { icon: 'briefcase', title: 'Iniciativa transversal', sub: 'Apertura de nueva sede · equipos de negocio',
  body: bars([['Comercial', 82, '82%'], ['Recursos Humanos', 64, '64%'], ['Tecnología', 71, '71%'], ['Administración', 90, '90%'], ['Operaciones', 48, '48%']]),
  floats: [flKpi(P_TOP, 'flag-checkered', 'Avance general', '71%', 'Según plan'),
    flNote(P_SIDE, 'link', 'Dependencia', 'Operaciones espera a TI', 'Instalación de red'),
    flBar(P_BOT, 'people-arrows', 'Procesos compartidos', 'Todos ven el mismo estado')] });

/* ---------- Proyectos ---------- */
const gantt = rows => `<div class="gantt">${rows.map(([t, l, w, c]) => `<div class="br" style="grid-template-columns:280px 1fr">${t}<div class="tr" style="position:relative;height:30px;background:#f1f5f9;border-radius:99px"><span style="position:absolute;left:${l}%;width:${w}%;top:0;bottom:0;border-radius:99px;background:${c}"></span></div></div>`).join('')}
    <div class="axis" style="margin-left:300px"><span>Ene</span><span>Feb</span><span>Mar</span><span>Abr</span><span>May</span></div></div>`;
S('PM_Planificacion', 'light', { icon: 'calendar-check', title: 'Plan del proyecto', sub: 'Implementación de portal de servicios',
  body: gantt([['Descubrimiento', 0, 22, '#0263e2'], ['Diseño de flujos', 18, 26, '#3b8bf5'], ['Configuración', 38, 30, '#0263e2'], ['Pruebas', 64, 20, '#8ab4f8'], ['Lanzamiento', 82, 18, '#22a35a']]),
  floats: [flKpi(P_TOP, 'chart-line', 'Avance', '58%', 'Según cronograma'),
    flNote(P_SIDE, 'flag', 'Próximo hito', 'Pruebas con usuarios', 'Inicia el 8 de abril', 'blue'),
    flBar(P_BOT, 'eye', 'Seguimiento continuo', 'Fases, fechas y responsables')] });

S('PM_Backlog', 'light', { icon: 'list-ol', title: 'Backlog priorizado', sub: 'Sprint 14 · tareas ordenadas por impacto',
  body: items([['1', 'Automatizar asignación de tickets', 'Equipo Soporte', pill('Alta', 'red')],
    ['2', 'Formulario de solicitudes', 'Equipo Producto', pill('Alta', 'red')],
    ['3', 'Tablero de indicadores', 'PMO', pill('Media', 'yellow')],
    ['4', 'Base de conocimiento', 'Mesa de ayuda', pill('Media', 'yellow')],
    ['5', 'Ajustes de notificaciones', 'Equipo TI', pill('Baja')]]),
  floats: [flKpi(P_TOP, 'list-check', 'Tareas del sprint', '32', '21 completadas'),
    flNote(P_SIDE, 'arrow-up', 'Prioridad actualizada', 'Asignación de tickets', 'Sube al primer lugar'),
    flBar(P_BOT, 'sort', 'Foco en lo importante', 'Todos conocen qué sigue')] });

const kcard = (seq, t, tag, c) => `<div data-seq="${seq}" style="background:#fff;border:2px solid #e3e9f2;border-radius:20px;padding:18px;margin-top:16px;font-size:21px;font-weight:700;line-height:1.3">${t}<div style="margin-top:12px"><span class="pill ${c}" style="font-size:16px;padding:6px 14px">${tag}</span></div></div>`;
const kcol = (t, cards) => `<div style="background:#f1f5f9;border-radius:26px;padding:20px 16px 22px"><div style="font-size:21px;font-weight:800">${t}</div>${cards}</div>`;
S('PM_Kanban', 'light', { icon: 'table-columns', title: 'Tablero Scrum y Kanban', sub: 'Modelo híbrido · equipo de proyectos',
  body: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px">${kcol('Por hacer', kcard(0, 'Definir reglas de escalamiento', 'Scrum', '') + kcard(1, 'Manual de usuario', 'Kanban', 'yellow'))}${kcol('En curso', kcard(2, 'Integración con correo', 'Sprint 14', '') + kcard(3, 'Portal de solicitudes', 'En revisión', 'yellow'))}${kcol('Hecho', kcard(4, 'Catálogo de servicios', 'Listo', 'green') + kcard(5, 'Roles y permisos', 'Listo', 'green'))}</div>`,
  floats: [flKpi(P_TOP, 'rotate', 'Sprint actual', '14', 'Quedan 4 días'),
    flNote(P_SIDE, 'gauge-high', 'Límite de trabajo', '2 de 3 en curso', 'Flujo sin bloqueos', 'blue'),
    flBar(P_BOT, 'shuffle', 'Tu forma de trabajar', 'Scrum, Kanban o híbrido')] });

S('PM_Dependencias', 'light', { icon: 'people-group', title: 'Equipos y dependencias', sub: 'Quién necesita qué para avanzar',
  body: items([['pen-ruler', 'Diseño entrega prototipo', 'Desbloquea a Desarrollo', pill('Entregado', 'green', 'check')],
    ['code', 'Desarrollo construye el portal', 'Depende de Diseño', pill('En curso', 'yellow')],
    ['server', 'TI habilita el entorno', 'Bloquea las pruebas', pill('En riesgo', 'red')],
    ['vial', 'Calidad ejecuta pruebas', 'Depende de TI y Desarrollo', pill('En espera')],
    ['bullhorn', 'Negocio comunica el lanzamiento', 'Depende de Calidad', pill('En espera')]]),
  floats: [flKpi(P_TOP, 'link', 'Dependencias', '5', '4 bajo control'),
    flNote(P_SIDE, 'triangle-exclamation', 'Bloqueo detectado', 'Entorno de pruebas', 'Responsable: Infraestructura', 'red'),
    flBar(P_BOT, 'comments', 'Coordinación visible', 'Cada equipo sabe a quién espera')] });

S('PM_Entregables', 'light', { icon: 'flag-checkered', title: 'Entregables y fechas', sub: 'Hitos del trimestre',
  body: items([['file-lines', 'Documento de alcance', '15 de enero', pill('Entregado', 'green', 'check')],
    ['diagram-project', 'Mapa de procesos', '5 de febrero', pill('Entregado', 'green', 'check')],
    ['desktop', 'Versión de pruebas', '8 de abril', pill('En curso', 'yellow')],
    ['graduation-cap', 'Capacitación', '29 de abril', pill('Programado')],
    ['rocket', 'Salida a producción', '13 de mayo', pill('Programado')]]),
  floats: [flKpi(P_TOP, 'calendar-days', 'A tiempo', '92%', 'Entregas en fecha'),
    flNote(P_SIDE, 'bell', 'Recordatorio', 'Versión de pruebas', 'Vence en 6 días'),
    flBar(P_BOT, 'chart-simple', 'Avance medible', 'Fechas y estado por entregable')] });

S('PM_Visibilidad', 'light', { icon: 'eye', title: 'Portafolio de proyectos', sub: 'Vista para líderes, PMO y negocio',
  body: tiles([['Activos', '12', '3 nuevos'], ['En fecha', '9', '▲ 2'], ['En riesgo', '2', '▼ 1']]) + '\n    ' +
    bars([['Portal de servicios', 58, '58%'], ['Migración de datos', 76, '76%'], ['Nueva sede', 71, '71%'], ['Automatizaciones', 34, '34%']]),
  floats: [flKpi(P_TOP, 'bullseye', 'Alineación', '88%', 'Con objetivos'),
    flNote(P_SIDE, 'lightbulb', 'Decisión sugerida', 'Reforzar Automatizaciones', 'Falta capacidad en el equipo'),
    flBar(P_BOT, 'file-export', 'Reporte siempre al día', 'Información para decidir')] });

/* ================= Heroes (1920x1070) =================
   La web desvanece la imagen desde el 35% hasta el 78% de alto: las tarjetas se quedan arriba. */
const HERO_CSS = `  .op { display:grid; grid-template-columns:48px 1fr auto; align-items:center; gap:14px; padding:11px 0; border-bottom:2px solid #f1f5f9; font-size:19px; font-weight:700; }
  .op:last-child { border-bottom:0; }
  .op i { width:48px; height:48px; border-radius:50%; background:var(--blue-light); color:var(--blue); display:flex; align-items:center; justify-content:center; font-size:20px; }
  .op b { font-weight:800; font-size:18px; color:#1f7a45; }`;
const op = (i, t, v) => `<div class="op">${fa(i)}${t}<b>${v}</b></div>`;
const cardHead = (i, t, s) => `<div style="display:flex;align-items:center;gap:16px;margin-bottom:12px">${ico(i)}<div><div class="t-title" style="font-size:24px">${t}</div><div class="t-sub" style="font-size:17px">${s}</div></div></div>`;
const kpiCard = (title, tag, value, note, w) => `<div style="display:flex;align-items:center;justify-content:space-between"><div class="t-title" style="font-size:23px">${title}</div><span class="tag green">${fa('arrow-trend-up')} ${tag}</span></div>
    <div style="display:flex;align-items:baseline;gap:12px;margin:12px 0 14px"><div class="t-kpi" style="font-size:52px">${value}</div><span class="t-sub" style="font-size:17px">${note}</span></div>
    <div class="bar-track"><div class="bar-fill" style="width:${w}%"></div></div>`;
// Personas generadas con Magnific (logo ICQ24 aplicado con bordado/bordar.js)
const person = (key, left, top, w, edge) => `<img class="person${edge ? ' edges' : ''}" src="../fotos/recortes/${key}.png" style="left:${left}px;top:${top}px;width:${w}px;--fade-start:66%;--fade-end:92%${edge ? ';--edge-l:0%;--edge-r:6%' : ''}" alt="" />`;
function hero(name, who, nodeIcon, left1, left2, right1, right2) {
  const html = head(name, HERO_CSS, '<script>if (location.search.includes("white")) document.documentElement.classList.add("white");</script>\n') + `
<body>
<div class="canvas" style="width:1920px;height:1070px">
  <svg class="abs" style="left:0;top:0;z-index:1" width="1920" height="1070" fill="none" stroke="#0263e2" stroke-width="3"><path d="M1725 228 V300" /><path d="M330 360 V420" /></svg>
  ${person(who, 500, -80, 920, who === 'hero_auto')}
  <div class="node" style="left:1630px;top:38px;width:190px;height:190px;font-size:76px">${fa(nodeIcon)}</div>
  <div class="card" style="left:60px;top:50px;width:540px;padding:26px 30px">${left1}</div>
  <div class="card" style="left:90px;top:420px;width:490px;padding:24px 30px">${left2}</div>
  <div class="card" style="left:1390px;top:300px;width:490px;padding:24px 30px">${right1}</div>
  <div class="card" style="left:1360px;top:610px;width:500px;padding:24px 30px">${right2}</div>
</div>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, name + '.html'), html);
}
hero('Hero_Automatizacion', 'hero_auto', 'robot',
  cardHead('gears', 'Flujo automatizado', 'De la solicitud al resultado') + op('user-check', 'Identidad validada', '✓') + op('database', 'Sistema consultado', '✓') + op('paper-plane', 'Respuesta enviada', '✓'),
  cardHead('comments', 'Agente virtual con IA', 'Atiende en voz y digital') + `<div style="display:flex;gap:10px"><span class="tag green">${fa('circle')} En línea</span><span class="tag">${fa('clock')} 24/7</span></div>`,
  cardHead('wand-magic-sparkles', 'Copiloto para el equipo', 'Resumen y siguiente acción') + '<div class="skeleton" style="width:92%"></div><div class="skeleton" style="width:64%;margin-top:10px"></div>',
  kpiCard('Tareas automatizadas', 'En aumento', '68%', 'Último mes', 68));
hero('Hero_Analitica', 'hero_analitica', 'chart-line',
  cardHead('magnifying-glass-chart', 'Motivos de contacto', 'Detectados con IA') + op('box', 'Estado de pedido', '26%') + op('file-invoice', 'Facturación', '21%') + op('wrench', 'Soporte técnico', '13%'),
  cardHead('face-smile', 'Sentimiento del cliente', 'Voz y canales digitales') + '<div style="display:flex;align-items:center;gap:16px"><div class="bar-track" style="flex:1"><div class="bar-fill" style="width:72%"></div></div><b style="font-size:24px">72%</b></div>',
  cardHead('calendar-days', 'Pronóstico de demanda', 'Turnos según la necesidad') + '<div style="display:flex;align-items:flex-end;gap:14px;height:90px">' + [38, 55, 72, 90, 78, 60, 44].map(h => `<div style="flex:1;height:${h}%;border-radius:10px;background:${h > 70 ? '#0263e2' : '#8ab4f8'}"></div>`).join('') + '</div>',
  kpiCard('Resolución al primer contacto', 'Mejorando', '78%', 'FCR', 78));
hero('Hero_ITSM', 'hero_itsm', 'headset',
  cardHead('ticket', 'Mesa de ayuda', 'Solicitudes en un solo lugar') + op('triangle-exclamation', 'Incidente de VPN', '<span style="color:#c22f22">Alta</span>') + op('key', 'Acceso a aplicación', '<span style="color:#b27c06">Media</span>') + op('laptop', 'Equipo nuevo', 'Listo'),
  cardHead('diagram-project', 'Proyecto en curso', 'Portal de servicios') + '<div style="display:flex;align-items:center;gap:16px"><div class="bar-track" style="flex:1"><div class="bar-fill" style="width:58%"></div></div><b style="font-size:24px">58%</b></div>',
  cardHead('book-open', 'Conocimiento sugerido', 'Artículo para resolver el caso') + `<div style="display:flex;gap:10px"><span class="tag green">${fa('check')} Resuelto</span><span class="tag">${fa('bolt')} Automatizado</span></div>`,
  kpiCard('SLA cumplido', 'En meta', '96%', 'Este mes', 96));

/* ================= Cierres (1400x1110, sobre fondo oscuro) ================= */
const CIERRE_CSS = HERO_CSS + `
  .chip2 { display:flex; align-items:center; gap:18px; padding:16px 20px 16px 16px; font-weight:700; font-size:25px; border-radius:999px; white-space:nowrap; }
  .chip2 .check { margin-left:auto; }`;
function cierre(name, who, nodeIcon, chips, demoTag, listTitle, list) {
  const html = head(name, CIERRE_CSS) + `
<body>
<div class="canvas" style="width:1400px;height:1110px">
  <svg class="abs" style="left:0;top:0;z-index:1" width="1400" height="1110" fill="none" stroke="#3b8bf5" stroke-width="3"><path d="M1205 285 V380" /><path d="M1205 640 V700" /></svg>
  ${person(who, 250, -60, 900, who === 'cierre_itsm')}
  <div class="node" style="left:1110px;top:95px;width:190px;height:190px;font-size:76px">${fa(nodeIcon)}</div>
  ${chips.map(([i, t], k) => `<div class="card chip2" style="left:20px;top:${380 + k * 125}px;width:465px">${ico(i)}${t}<div class="check">${fa('check')}</div></div>`).join('\n  ')}
  <div class="card" style="left:960px;top:380px;width:420px;padding:28px 30px 30px;border-radius:32px">${cardHead('headset', 'Demo personalizada', 'Con un especialista ICQ24')}<span class="tag">${fa('calendar')} ${demoTag}</span></div>
  <div class="card" style="left:960px;top:700px;width:420px;padding:26px 30px;border-radius:32px"><div class="t-title" style="font-size:24px;margin-bottom:6px">${listTitle}</div>${list.map(a => op(...a)).join('')}</div>
</div>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, name + '.html'), html);
}
cierre('Cierre_Automatizacion', 'cierre_auto', 'robot',
  [['comments', 'IA conversacional'], ['gears', 'Automatización'], ['wand-magic-sparkles', 'Copilotos y agentes'], ['chart-line', 'Analítica con IA']],
  'Agenda tu sesión', 'Resultados buscados', [['user-clock', 'Productividad', '▲'], ['arrows-up-down-left-right', 'Escalabilidad', '▲'], ['coins', 'Esfuerzo operativo', '▼']]);
cierre('Cierre_ITSM', 'cierre_itsm', 'diagram-project',
  [['ticket', 'ITSM'], ['headset', 'Mesa de ayuda'], ['list-check', 'Proyectos'], ['gears', 'Automatización']],
  'Agenda tu sesión', 'Oportunidades de mejora', [['stopwatch', 'Tiempos de respuesta', '▼'], ['eye', 'Visibilidad', '▲'], ['people-group', 'Colaboración', '▲']]);
cierre('Cierre_Analitica', 'cierre_analitica', 'chart-line',
  [['face-smile', 'Sentimiento'], ['magnifying-glass-chart', 'Motivos de contacto'], ['calendar-days', 'Fuerza laboral'], ['award', 'Calidad']],
  'Agenda tu sesión', 'Oportunidades de mejora', [['user-clock', 'Productividad', '▲'], ['face-smile', 'Experiencia', '▲'], ['coins', 'Costos', '▼']]);

fs.writeFileSync(path.join(__dirname, 'slides-soluciones.json'), JSON.stringify(SLIDES.map(s => s[0])));
console.log(SLIDES.length, 'slides + 3 heroes + 3 cierres');
