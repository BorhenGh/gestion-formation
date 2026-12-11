# Gestion de formation : front Angular

Application Angular 15.2 (Angular Material 14) du projet. La présentation complète est dans le [README à la racine](../README.md).

```bash
npm ci
npm start                                   # http://localhost:4200, API attendue sur http://localhost:8080
npm run build                               # build de production (API de environment.prod.ts)
npx ng build --configuration demo           # démo sans backend, données fictives
npm test -- --watch=false --browsers=ChromeHeadless
```

Le fichier `.npmrc` active `legacy-peer-deps` : Angular Material 14 est utilisé avec Angular 15, comme dans le projet d'origine.
