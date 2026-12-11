// Build « demo » : aucun backend, les appels à l'API sont servis par
// src/app/demo/demo-backend.interceptor.ts (données fictives dans le localStorage).
export const environment = {
  production: true,
  demo: true,
  apiUrl: 'http://localhost:8080',
};
