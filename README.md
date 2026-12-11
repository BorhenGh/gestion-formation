# Gestion de formation

Application web de gestion des formations internes : un responsable publie un catalogue de formations, les collaborateurs envoient leurs demandes, le responsable les valide ou les annule, puis génère un plan de formation avec son budget.

Projet d'équipe réalisé en 2023 à l'école d'ingénieurs SESAME (module « projet de développement logiciel »), repris en 2026 pour être présenté en ligne.

**Démo en ligne : <https://portoflioborhen.vercel.app/demos/gestion-formation/>**

La démo ne contient que le front. Un faux backend, dans le navigateur, répond à chaque appel de l'API à partir de données fictives gardées dans le `localStorage` : rien n'est envoyé à un serveur, et vos modifications restent sur votre navigateur.

Comptes de démonstration (le mot de passe est affiché sur la page de connexion) :

| Rôle | Email |
|---|---|
| Responsable | `responsable@demo.tn` |
| Collaborateur | `collaborateur@demo.tn` |
| Administrateur | `admin@demo.tn` |

## Ce que fait l'application

| Rôle | Écrans |
|---|---|
| Responsable | Tableau de bord (demandes par état, formations les plus demandées), catalogue des formations (ajout, modification, suppression, recherche), demandes (validation, annulation, suppression, filtres par état), compétences (référentiel et collaborateurs qui les possèdent), plans de formation (génération du plan global, budget, impression / PDF), liste des collaborateurs |
| Collaborateur | Tableau de bord, catalogue (filtre par niveau, demande d'inscription, places restantes), mes demandes (suivi, annulation), mes compétences |
| Administrateur | Tableau de bord des comptes, gestion des utilisateurs (création, modification, suppression, filtre par rôle) |
| Tous | Connexion, création d'un compte collaborateur, profil, déconnexion |

Règles gérées : une seule demande active par collaborateur et par formation, une validation réserve une place, une formation complète ne peut plus être validée, l'annulation ou la suppression d'une demande validée libère sa place, comme la suppression du compte d'un collaborateur.

## Équipe

Projet réalisé à trois : **Amine Ben Omrane**, **Youssef Mazlout** et **Borhen Ghrairi**.

Répartition d'après l'historique git (45 commits, du 29/04/2023 au 06/06/2023) :

- **Amine Ben Omrane** — les deux commits de départ : socle du backend (entités, DAO, services, contrôleurs, DTO, validateurs) et première version du front (gabarit Material Dashboard et page de connexion).
- **Youssef Mazlout** — 19 commits, tous sur le backend : demandes de formation, utilisateurs, responsables, compétences des collaborateurs, configuration de la sécurité.
- **Borhen Ghrairi** — 24 commits, dont 6 fusions :
  - backend : formations (énumérations de niveau et de spécialité, API et service), filtre CORS, création des demandes de formation et listes par état, inscription selon le rôle (collaborateur, responsable), API du plan de formation, API des compétences ;
  - front : écrans Angular de mai 2023 (connexion, en-tête, accueil, liste des formations, formulaire d'ajout et de modification, service d'authentification, modèles) et retrait des scripts du gabarit ;
  - intégration : fusion des pull requests n° 1 à 5.

Un commit ne dit pas tout du travail d'une équipe (séances communes, relectures) : cette liste décrit ce que l'historique permet de vérifier.

### Reprise de 2026

Les commits datés de 2026 sont une reprise faite par Borhen Ghrairi avec un assistant de code (commits co-signés), sans changer les versions des technologies :

- dépôt : regroupement du back et du front dans ce dépôt. Ce commit de fusion a été créé en 2026, mais il porte la date du dernier commit de 2023 pour que les deux historiques restent dans l'ordre : il n'est pas compté dans les chiffres de 2023 ci-dessus ;
- front : pages du gabarit retirées, tous les écrans reliés à l'API, écrans ajoutés pour les demandes, les compétences, les plans, les collaborateurs, les utilisateurs et le profil, textes en français, messages de validation, états vides, menus et gardes de routes par rôle, affichage adapté au téléphone ;
- backend : identifiants de la base et clé JWT lus depuis des variables d'environnement, codes d'erreur corrigés (401, 404, 409 au lieu de 403 ou 500), mots de passe hachés à la création et jamais renvoyés en JSON, places libérées à l'annulation ou à la suppression d'une demande validée et à la suppression du compte d'un collaborateur ;
- mode démo : faux backend dans le navigateur pour la démo en ligne.

## Technologies

| Partie | Technologies |
|---|---|
| Backend | Java 17, Spring Boot 3.0.5 (Web, Data JPA, Data REST, Security), JWT avec jjwt 0.11.5, Hibernate 6.1, MySQL, springdoc-openapi 2.0.2 (Swagger UI), Lombok, Maven |
| Front | Angular 15.2, Angular Material 14.2, Angular CDK 15.2, TypeScript 4.9, RxJS 7.8, @auth0/angular-jwt 5.1, SCSS |
| Tests | Jasmine 4.5 et Karma 6.4 (front) |

## Structure du dépôt

```
backend/                      API Spring Boot
  src/main/java/com/sesame/gestionformation/
    auth/                     connexion, inscription, jeton de rafraîchissement
    config/                   sécurité, filtre JWT, CORS
    controller/ + api/        contrôleurs REST et leurs interfaces (routes)
    services/ + impl/         règles métier
    dao/                      dépôts Spring Data JPA
    model/ dto/               entités et objets d'échange
    handlers/ exception/      réponses d'erreur
  src/main/resources/application.properties
frontend/                     application Angular
  src/app/
    login/ profil/            connexion, création de compte, profil
    responsable/ collaborateur/ admin/   écrans par rôle
    layout/ header/ sidenav/  mise en page et menus
    services/ guards/         appels à l'API, session, gardes de routes
    models/ shared/           modèles, libellés, pipes, icônes, fenêtres communes
    demo/                     faux backend du mode démo
  src/environments/           adresse de l'API (dev, production, démo)
```

## Lancer le projet

### Backend

Prérequis : JDK 17 et MySQL sur `localhost:3306`. La base est créée au premier démarrage et les tables sont générées par Hibernate.

```bash
cd backend
./mvnw spring-boot:run        # sous Windows : mvnw.cmd spring-boot:run
```

L'API écoute sur <http://localhost:8080>. Documentation Swagger : <http://localhost:8080/swagger-ui/index.html>.

La configuration se règle par variables d'environnement. Sans variable, les valeurs du poste de développement s'appliquent :

| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `DB_URL` | URL JDBC de la base | `jdbc:mysql://localhost:3306/GestionFormationsss?createDatabaseIfNotExist=true` |
| `DB_USERNAME` | utilisateur MySQL | `root` |
| `DB_PASSWORD` | mot de passe MySQL | vide |
| `JWT_SECRET_KEY` | clé de signature des jetons (HS256, Base64) | clé de développement, à remplacer |
| `JWT_EXPIRATION_MS` | durée du jeton d'accès | `6000000` (1 h 40) |
| `JWT_REFRESH_EXPIRATION_MS` | durée du jeton de rafraîchissement | `604800000` (7 jours) |
| `SERVER_PORT` | port HTTP | `8080` |

En dehors d'un poste de développement, définissez au minimum `DB_PASSWORD` et `JWT_SECRET_KEY`.

Avec un JDK 21, la version de Lombok fixée par Spring Boot 3.0.5 ne compile pas. Utilisez un JDK 17, ou ajoutez `-Dlombok.version=1.18.30` à la commande Maven.

Premier compte : la page « Créer un compte » du front crée un collaborateur. Pour un responsable ou un administrateur, appelez l'inscription de l'API :

```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstname":"Prénom","lastname":"Nom","email":"responsable@exemple.tn","password":"<mot de passe>","role":"Responsable","age":35,"grade":"Responsable formation","specialite":"Génie_Logiciel"}'
```

### Front

Prérequis : Node.js 18 ou plus récent (vérifié avec Node.js 22) et npm.

```bash
cd frontend
npm ci
npm start                     # http://localhost:4200
```

L'adresse de l'API est dans `src/environments/environment.ts` (`apiUrl`, par défaut `http://localhost:8080`) et dans `environment.prod.ts` pour `npm run build`.

Tests unitaires : `npm test -- --watch=false --browsers=ChromeHeadless`.

### Mode démo (front seul)

```bash
cd frontend
npx ng build --configuration demo      # résultat dans dist/front
npx ng serve --configuration demo      # ou en local, sans backend
```

Dans ce mode, `src/app/demo/demo-backend.interceptor.ts` intercepte les appels HTTP et répond avec les mêmes routes, les mêmes champs et les mêmes règles que les contrôleurs Spring. Les données de départ sont fictives. Pour les retrouver, utilisez le lien « Réinitialiser les données de démonstration » de la page de connexion.

Deux règles n'existent que dans la démo, pour qu'un visiteur ne la bloque pas : les trois comptes de démonstration ne peuvent être ni supprimés ni changer d'email ou de mot de passe, et les dates des formations et des demandes avancent quand on revient plus d'une semaine après la première visite. Ces comptes et leur mot de passe ne sont définis que dans `src/environments/environment.demo.ts` : les autres builds ne les contiennent pas.

## API

Authentification sous `/api/v1/auth` : `authenticate`, `register`, `refresh-token`, `current-user`, `logout`.

Ressources sous `/gestionformation/v1` :

| Ressource | Routes principales |
|---|---|
| Formations | `GET /formations/All`, `POST /formations/create`, `PUT /fo/{id}`, `DELETE /formations/{id}` |
| Demandes | `POST /dmandeformation`, `PUT /valider/{id}`, `PUT /annuler/{id}`, `GET /demandeformation/All`, `GET /demandeformation/collaborateur/{id}`, `DELETE /demandeformations/delete/{id}`, compteurs `GET /nombrevalides`, `/nombreencours`, `/nombreannulees` |
| Compétences | `GET /competence/All`, `POST /competence/create`, `PUT /competence/update/{id}`, `DELETE /competence/delete/{id}`, `GET`, `POST`, `DELETE` sur `/collaborateurs/{id}/competences` |
| Plans | `POST /genererplanglobal`, `GET /plan/All`, `DELETE /planformation/{id}` |
| Utilisateurs | `/collaborateur/...`, `/responsable/...`, `/utilisateurs/...` |

Les chemins exacts sont dans les interfaces du dossier `backend/src/main/java/com/sesame/gestionformation/controller/api/` et dans Swagger.

## Limites connues

- Les routes `/gestionformation/v1/**` sont ouvertes dans la configuration de sécurité : la séparation des rôles est faite par le front (menus et gardes de routes), pas encore par l'API.
- La clé JWT par défaut est une clé de développement visible dans le dépôt : à remplacer par `JWT_SECRET_KEY`.
- Les tables sont générées par Hibernate (`ddl-auto=update`), sans scripts de migration.
- L'export PDF d'un plan passe par l'impression du navigateur.
- Peu de tests automatisés : les fonctions de libellés et de dates côté front, et le test de démarrage côté backend.

## Dépôts d'origine

- Backend : <https://github.com/Aminebenomrane/Gestion_Formation_backEnd>, et une copie de travail sur GitLab (projet privé « pdl »)
- Front : <https://github.com/Aminebenomrane/Gestion_Formation_FrontEnd>

Ce dépôt regroupe les deux en gardant l'historique et les dates des commits.

## Crédits et licence

- La première version du front partait du gabarit [Material Dashboard Angular](https://www.creative-tim.com/product/material-dashboard-angular2) de Creative Tim (licence MIT, voir `frontend/LICENSE.md`). Les pages et les styles du gabarit ont été retirés lors de la reprise.
- Les icônes viennent de [Material Icons](https://fonts.google.com/icons) de Google (licence Apache 2.0), intégrées en SVG dans `frontend/src/app/shared/icons.ts`.
