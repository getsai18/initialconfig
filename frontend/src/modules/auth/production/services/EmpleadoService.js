import ApiGateway from '@/kernel/api/ApiGateway';

const EmpleadoService = {
  getPedidos: () => ApiGateway.doGet('/pedidos'),
  
  updatePedido: (id, payload) => ApiGateway.doPatch(`/pedidos/${id}`, payload),
  
  getIncidencias: () => ApiGateway.doGet('/incidencias'),
  
  getAreas: () => ApiGateway.doGet('/areas?size=100'),
  
  getEntregas: () => ApiGateway.doGet('/entregas'),
  
  getFinalizaciones: () => ApiGateway.doGet('/finalizaciones'),
  
  reportarIncidencia: (payload) => ApiGateway.doPost('/incidencias', payload),
  
  resolverIncidencia: (id) => ApiGateway.doPatch(`/incidencias/${id}/resolver`, { resuelta: true, estado: 'resuelta' }),
  
  registrarEntrega: (payload) => ApiGateway.doPost('/entregas', payload),
  
  registrarFinalizacion: (payload) => ApiGateway.doPost('/finalizaciones', payload),
};

export default EmpleadoService;
