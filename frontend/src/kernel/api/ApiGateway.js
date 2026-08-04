const API_URL = import.meta.env.VITE_API_URL;

/** AuthContext guarda el token en localStorage cuando el usuario marca
 *  "Recordarme" al iniciar sesión, y en sessionStorage si no — leer solo de
 *  sessionStorage aquí significaba que cualquier sesión "recordada" mandaba
 *  Authorization: Bearer null en todas las peticiones. */
function getToken() {
  return sessionStorage.getItem('token') || localStorage.getItem('token');
}

function buildHeaders() {
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

async function handleMethod(endpoint, method, body) {
  const config = { method, headers: buildHeaders() };
  if (method !== 'GET') config.body = JSON.stringify(body);

  const response = await fetch(`${API_URL}${endpoint}`, config);
  return response.json();
}

/** Sube un archivo (multipart/form-data) — sin Content-Type manual, el
 *  navegador arma el boundary solo. Usado por adjuntos de Pedidos/Ordenes. */
async function doUpload(endpoint, formData) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData,
  });
  return response.json();
}

/** Arma un query string para los listados paginados (page/size/q), omitiendo
 *  valores vacíos — usado por getPage() en Users/Areas/Clientes/Activities. */
function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    searchParams.set(key, value);
  });
  return searchParams.toString();
}

const ApiGateway = {
  doGet: (endpoint) => handleMethod(endpoint, 'GET'),
  doPost: (endpoint, body) => handleMethod(endpoint, 'POST', body),
  doPut: (endpoint, body) => handleMethod(endpoint, 'PUT', body),
  doPatch: (endpoint, body) => handleMethod(endpoint, 'PATCH', body),
  doDelete: (endpoint, body) => handleMethod(endpoint, 'DELETE', body),
  doUpload,
  buildQuery,
};

export default ApiGateway;
