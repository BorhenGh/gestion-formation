// Build « demo » : aucun backend, les appels à l'API sont servis par
// src/app/demo/demo-backend.interceptor.ts (données fictives dans le localStorage).
export const environment = {
  production: true,
  demo: true,
  apiUrl: 'http://localhost:8080',
};

// Comptes fictifs proposés sur la page de connexion de la démo, un par rôle. Le faux backend les crée
// avec ce mot de passe et refuse qu'on les supprime ou qu'on change leur email ou leur mot de passe.
export const demoPassword = 'demo1234';
export const demoAccounts: { label: string; email: string }[] = [
  { label: 'Responsable', email: 'responsable@demo.tn' },
  { label: 'Collaborateur', email: 'collaborateur@demo.tn' },
  { label: 'Administrateur', email: 'admin@demo.tn' },
];
