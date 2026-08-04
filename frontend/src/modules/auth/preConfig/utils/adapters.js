/**
 * Puente entre las formas de datos del backend real (OrdenResponse, PedidoResponse,
 * KitResponse, ClienteResumenResponse) y las formas que ya esperan las pantallas
 * del Gestor (pensadas originalmente para un mock local: o.clothes[].conf.tot,
 * o.config.areas[].area, p.ordenes/p.kits anidados, etc.). Concentrar la
 * conversión aquí evita reescribir los componentes de presentación.
 */

/** JacksonConfig serializa TODO LocalDate/LocalDateTime como dd/MM/yyyy — pero
 *  <input type="date"> y la comparación de vencimiento (pedidoVencido) requieren
 *  YYYY-MM-DD. Solo fechaLimite necesita esta conversión: fecha/fechaCreacion se
 *  muestran siempre como texto plano, dd/MM/yyyy es válido para eso. */
export function dmyToIso(dmy) {
  if (!dmy || typeof dmy !== 'string' || !dmy.includes('/')) return dmy || '';
  const [d, m, y] = dmy.split('/');
  if (!d || !m || !y) return dmy;
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

export function adaptCliente(c) {
  return {
    id: c.id,
    nombre: c.nombre,
    vendor: c.vendor || '',
    informacion: c.informacion || '',
    ultimoPedido: c.ultimoPedido || 'Sin pedidos',
    totalPedidos: c.totalPedidos ?? 0,
    pedidos: [],
    pedidosLoaded: false,
  };
}

export function adaptPedido(p) {
  return {
    id: p.id,
    fecha: p.fecha,
    fechaLimite: dmyToIso(p.fechaLimite),
    status: p.status,
    confirmado: p.confirmado,
    vencido: p.vencido,
    totalOrdenes: p.totalOrdenes ?? 0,
    totalKits: p.totalKits ?? 0,
    ordenes: [],
    kits: [],
    adjuntos: [],
    detalleLoaded: false,
  };
}

export function adaptAdjunto(a) {
  return {
    id: a.id,
    nombre: a.nombre,
    type: a.contentType,
    size: a.tamano,
  };
}

export function adaptOrden(o) {
  const clothes = (o.clothes || []).map((c, i) => ({
    id: `${o.id}-c${i}`,
    name: c.nombre || c.name,
    conf: {
      type: (c.genero || c.conf?.type || 'hombre').toLowerCase(),
      size: c.talla || c.conf?.size || 'Única',
      tot: c.cantidad ?? c.conf?.tot ?? 0,
    },
  }));

  const areas = (o.areas || o.config?.areas || []).map((a) => ({
    areaNombre: a.areaNombre || a.nombre || a.area,
    areaColor: a.areaColor || a.color,
    actividades: (a.actividades || []).map((act) => ({
      nombre: act.actividadNombre || act.nombre,
      tipo: act.tipo,
      completada: !!(act.completada || act.completado),
      selectedOptions: act.selectedOptions || [],
    })),
  }));

  const prendas = [...new Set(clothes.map((c) => `${c.name} x${c.conf.tot}`))];

  const actividades = areas.flatMap((a) =>
    (a.actividades || []).map((act) => ({
      area: a.areaNombre,
      nombre: act.nombre,
      completada: act.completada,
    }))
  );

  return {
    id: o.id,
    code: o.code,
    kitId: o.kitId,
    status: o.status,
    disciplina: o.disciplina,
    categoria: o.categoria,
    tipoSolicitud: o.tipoSolicitud,
    tipoDiseno: o.tipoDiseno,
    observaciones: o.observaciones,
    totalPiezas: o.totalPiezas,
    prendas,
    clothes,
    actividades,
    config: {
      areas,
      secuencia: areas.map((a) => a.areaNombre),
    },
  };
}

export function adaptKit(k) {
  return {
    id: k.id,
    nombre: k.nombre,
    fecha: k.fecha,
    status: k.status,
    ordenIds: k.ordenIds || [],
  };
}

/** Prendas del wizard (PrendasEditor) -> OrdenPrendaRequest[] del backend. */
export function buildPrendasPayload(clothesData) {
  return (clothesData || []).map((c) => ({
    nombre: c.name,
    genero: c.conf?.type,
    talla: c.conf?.size,
    cantidad: c.conf?.tot,
  }));
}

/** Áreas activas del wizard -> OrdenAreaRequest[]. La posición la define el
 *  orden del arreglo (igual que ya asume ResumenView cuando areasSecuencia
 *  viene vacío, que es siempre — el paso "Secuencia" del wizard nunca llegó
 *  a implementar el reordenamiento por drag&drop). */
export function buildAreasPayload(areasActivas) {
  return (areasActivas || [])
    .filter((a) => a.activa)
    .map((a) => ({
      areaNombre: a.nombre,
      areaColor: a.color,
      actividades: (a.actividades || []).map((act) => ({
        actividadNombre: act.nombre,
        tipo: act.tipo,
        selectedOptions: act.selectedOptions || [],
      })),
    }));
}

export function buildOrdenPayload({
  pedidoId, kitId, disciplina, categoria, tipoSolicitud, tipoDiseno, observaciones,
  areasActivas, clothesData,
}) {
  return {
    pedidoId,
    kitId: kitId || null,
    disciplina,
    categoria,
    tipoSolicitud,
    tipoDiseno,
    observaciones: observaciones || null,
    areas: buildAreasPayload(areasActivas),
    clothes: buildPrendasPayload(clothesData),
  };
}
