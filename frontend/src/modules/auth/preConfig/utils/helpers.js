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
export function statusBadgeCls(s) { return 'bg-blue-100 text-blue-800'; }
export function adjuntoExtInfo(type, name) { 
  return { iconName: 'file', colorCls: 'text-blue-500 bg-blue-100' };
}
