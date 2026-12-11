// Production : adapter apiUrl à l'adresse de l'API déployée.
export const environment = {
  production: true,
  demo: false,
  apiUrl: 'http://localhost:8080',
};

// Comptes de démonstration : réservés au build « demo » (voir environment.demo.ts), vides ici.
export const demoPassword = '';
export const demoAccounts: { label: string; email: string }[] = [];
