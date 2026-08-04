export function esOrdenConfirmada(orden, entregas = [], finalizaciones = []) {
  if (!orden) return false;
  const porEntrega = (entregas || []).some((e) => e.ordenId === orden.id);
  const porFin = (finalizaciones || []).some((f) => f.ordenId === orden.id);
  return porEntrega || porFin || orden.estado === 'Completado' || orden.status === 'Completado';
}

export function calcularPctMostrado(done, total, confirmada) {
  if (total <= 0) return 0;
  if (confirmada) return 100;
  const pct = Math.floor((done / total) * 100);
  return pct >= 100 ? 99 : pct;
}

export function getAreaSequence(orden) {
  if (!orden) return [];
  const config = orden.config || orden;
  if (Array.isArray(config.secuencia) && config.secuencia.length > 0) {
    return config.secuencia;
  }
  if (Array.isArray(config.areas)) {
    return config.areas.filter((a) => a.activa).map((a) => a.nombre);
  }
  return [];
}

export function contarActividadesConfirmadas(ordenes = []) {
  let done = 0;
  let total = 0;
  (ordenes || []).forEach((o) => {
    const acts = o.actividades || [];
    done += acts.filter((a) => a.completada).length;
    total += acts.length;
  });
  return { done, total };
}
