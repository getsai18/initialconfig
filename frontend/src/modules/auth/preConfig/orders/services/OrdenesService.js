import ApiGateway from '@/kernel/api/ApiGateway';

const ENDPOINT = '/ordenes';

/** Endpoints reales de OrdenController — sin update()/avanzarArea() genéricos,
 *  esos no existen en el backend: solo se puede reemplazar prendas, reutilizar
 *  o eliminar una orden ya creada. */
const OrdenesService = {
  getById: (id) => ApiGateway.doGet(`${ENDPOINT}/${id}`),
  create: (payload) => ApiGateway.doPost(ENDPOINT, payload),
  actualizarPrendas: (id, clothes) => ApiGateway.doPut(`${ENDPOINT}/${id}/prendas`, clothes),
  reutilizar: (id, kitId) => ApiGateway.doPost(`${ENDPOINT}/${id}/reutilizar`, kitId ? { kitId } : null),
  remove: (id) => ApiGateway.doDelete(`${ENDPOINT}/${id}`),

  getAdjuntos: (id) => ApiGateway.doGet(`${ENDPOINT}/${id}/adjuntos`),
  addAdjunto: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return ApiGateway.doUpload(`${ENDPOINT}/${id}/adjuntos`, formData);
  },
  removeAdjunto: (id, adjuntoId) => ApiGateway.doDelete(`${ENDPOINT}/${id}/adjuntos/${adjuntoId}`),
};

export default OrdenesService;
