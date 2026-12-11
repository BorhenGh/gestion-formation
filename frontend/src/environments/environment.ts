// Développement : le front parle à l'API Spring Boot locale.
export const environment = {
  production: false,
  demo: false,
  apiUrl: 'http://localhost:8080',
};

// Comptes de démonstration : réservés au build « demo » (voir environment.demo.ts), vides ici.
export const demoPassword = '';
export const demoAccounts: { label: string; email: string }[] = [];
