export function generarCodigo(disciplina = '', tipoSolicitud = '', pedidoId = '') {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const disc = disciplina && disciplina.trim() ? disciplina.trim().substring(0, 3).toUpperCase() : '???';
  const sol = tipoSolicitud && tipoSolicitud.trim() ? tipoSolicitud.trim().replace(/\s+/g, '').substring(0, 4).toUpperCase() : '--';
  return `ORD-${dd}${mm}${yyyy}-${disc}-${sol}`;
}

export function tipoSolicitudLimpio(tipo) {
  return tipo ? tipo.replace(/\s+/g, '') : '';
}

export function pedidoVencido(fecha) {
  if (!fecha) return false;
  return new Date(fecha) < new Date();
}

export function generarOrdenDisplayId(code) {
  return code || 'ORD-0000';
}

export function generarOrdenInternalCode(code) {
  return code || 'INT-0000';
}

export function disciplinaAbrev(disciplina) {
  if (!disciplina) return 'NA';
  return disciplina.substring(0, 3).toUpperCase();
}

export function displayStatus(s) { return s || 'Borrador'; }

/** Clases por estado real de Pedido/Orden/Kit (ver Pedido.EN_PROGRESO /
 *  EN_PRODUCCION / TERMINADO en el backend). Cualquier otro valor (incluido
 *  null, que Kit.status puede tener antes de confirmarse) cae a gris. */
const STATUS_CLS = {
  'En progreso': 'bg-gray-100 text-gray-600',
  'En producción': 'bg-amber-100 text-amber-800',
  'Terminado': 'bg-green-100 text-green-800',
};
export function statusBadgeCls(s) { return STATUS_CLS[s] || 'bg-gray-100 text-gray-600'; }

/** Ícono/color/etiqueta por extensión real del adjunto — coincide con
 *  AdjuntoValidator.ALLOWED_EXT del backend. AdjuntoItem solo distingue
 *  'file-text' de cualquier otro iconName (no hay ícono de imagen dedicado). */
const EXT_INFO = {
  pdf: { iconName: 'file-text', colorCls: 'bg-red-100 text-red-600', extLabel: 'PDF' },
  doc: { iconName: 'file-text', colorCls: 'bg-blue-100 text-blue-600', extLabel: 'DOC' },
  docx: { iconName: 'file-text', colorCls: 'bg-blue-100 text-blue-600', extLabel: 'DOCX' },
  txt: { iconName: 'file-text', colorCls: 'bg-gray-100 text-gray-600', extLabel: 'TXT' },
  jpg: { iconName: 'file', colorCls: 'bg-emerald-100 text-emerald-600', extLabel: 'JPG' },
  jpeg: { iconName: 'file', colorCls: 'bg-emerald-100 text-emerald-600', extLabel: 'JPG' },
  png: { iconName: 'file', colorCls: 'bg-emerald-100 text-emerald-600', extLabel: 'PNG' },
  webp: { iconName: 'file', colorCls: 'bg-emerald-100 text-emerald-600', extLabel: 'WEBP' },
  gif: { iconName: 'file', colorCls: 'bg-emerald-100 text-emerald-600', extLabel: 'GIF' },
  svg: { iconName: 'file', colorCls: 'bg-emerald-100 text-emerald-600', extLabel: 'SVG' },
};
const DEFAULT_EXT_INFO = { iconName: 'file', colorCls: 'bg-blue-100 text-blue-600', extLabel: 'DOC' };

export function adjuntoExtInfo(type, name) {
  const ext = name && name.includes('.') ? name.split('.').pop().toLowerCase() : '';
  if (EXT_INFO[ext]) return EXT_INFO[ext];
  if (type === 'application/pdf') return EXT_INFO.pdf;
  if (type && type.startsWith('image/')) return { iconName: 'file', colorCls: 'bg-emerald-100 text-emerald-600', extLabel: 'IMG' };
  return DEFAULT_EXT_INFO;
}
