# DOCUMENTATION TECHNIQUE - PARTIE 3
## Référentiel Réseau Fibre Optique FTTH

---

========================================================================
17. INITIALISATION DES DONNÉES
========================================================================

### 17.1 DataInitializer.java

**Rôle :** CommandLineRunner exécuté au démarrage de l'application

**Logique :**
1. Vérifie si les données existent déjà (userRepository.count() > 0)
2. Si oui, skip l'initialisation
3. Sinon, crée les données de démonstration

### 17.2 Données Créées

**Utilisateurs :**
- admin / admin123 (ADMIN)
- technicien1 / tech123 (TECHNICIEN)

**Datacenters (2) :**
- DC Casablanca Centre (33.5731, -7.5898)
- DC Casablanca Ain Sebaâ (33.6050, -7.5200)

**Répartiteurs OLT (3) :**
- OLT-CASA-01 (DC Centre, 64 ports, 12 utilisés)
- OLT-CASA-02 (DC Centre, 64 ports, 8 utilisés)
- OLT-AIN-01 (DC Ain Sebaâ, 32 ports, 5 utilisés, maintenance)

**Équipements (3) :**
- Huawei MA5608T (OLT-CASA-01, actif)
- Cisco Catalyst 2960 (OLT-CASA-01, actif)
- ZTE C320 (OLT-CASA-02, coupe)

**Splitters (3) :**
- 1:16 (OLT-CASA-01, 9/16 utilisés)
- 1:8 (OLT-CASA-01, 3/8 utilisés)
- 1:32 (OLT-CASA-02, 14/32 utilisés)

**Boîtes Clients (3) :**
- 16FO (Splitter 1:16, 3/16 utilisés, 3 clients)
- 24FO (Splitter 1:16, 2/24 utilisés, 2 clients)
- 16FO (Splitter 1:8, 0/16 utilisés, maintenance)

**Chemins Fibre (6) :**
- DC1 → OLT1 (1.2km, SMF G.652D, actif)
- DC1 → OLT2 (2.1km, SMF G.652D, actif)
- OLT1 → Splitter1 (0.5km, SMF G.657A, actif)
- OLT1 → Splitter2 (0.3km, SMF G.657A, actif)
- Splitter1 → Boite1 (0.15km, SMF G.657A2, actif)
- DC2 → OLT3 (0.8km, SMF G.652D, maintenance)

### 17.3 Hiérarchie Réseau Générée

```
DC Centre
├─→ OLT-CASA-01
│   ├─→ Splitter 1:16
│   │   └─→ Boîte 16FO (3 clients)
│   │   └─→ Boîte 24FO (2 clients)
│   └─→ Splitter 1:8
│       └─→ Boîte 16FO (maintenance)
└─→ OLT-CASA-02
    └─→ Splitter 1:32

DC Ain Sebaâ
└─→ OLT-AIN-01 (maintenance)
```

---

========================================================================
18. PARTIES COMPLEXES DU CODE
========================================================================

### 18.1 JwtAuthFilter.doFilterInternal()

**Problème résolu :** Validation JWT pour chaque requête API

**Algorithme :**
1. Extrait header Authorization
2. Vérifie format "Bearer <token>"
3. Extrait username du token via JwtUtils
4. Charge UserDetails depuis MongoDB
5. Valide token (signature + expiration)
6. Configure SecurityContext si valide
7. Continue la chaîne de filtres

**Code ligne par ligne :**
```java
// Ligne 31-36 : Extrait header Authorization
String authHeader = request.getHeader("Authorization");
if (authHeader == null || !authHeader.startsWith("Bearer ")) {
    filterChain.doFilter(request, response);  // Pas de token, continue
    return;
}

// Ligne 38 : Extrait token (enlève "Bearer ")
String token = authHeader.substring(7);

// Ligne 40-54 : Validation et authentification
try {
    String username = jwtUtils.getUsernameFromToken(token);
    if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);
        if (jwtUtils.validateToken(token, userDetails)) {
            UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }
    }
} catch (Exception e) {
    // Token invalide — laisse passer, Spring Security rejettera
}

// Ligne 59 : Continue la chaîne
filterChain.doFilter(request, response);
```

### 18.2 SplitterService.create()

**Problème résolu :** Calcul automatique du nombre de sorties selon le ratio

**Algorithme :**
1. Vérifie existence répartiteur (RG02)
2. Parse le ratio (1:8, 1:16, 1:32)
3. Calcule nbSorties avec switch
4. Crée le splitter avec nbSorties calculé

**Code ligne par ligne :**
```java
// Ligne 36-37 : Vérifie répartiteur existe
if (!repartiteurRepository.existsById(req.getRepartiteurId()))
    throw new BusinessRuleException("Répartiteur introuvable : " + req.getRepartiteurId());

// Ligne 40-45 : Calcule nbSorties selon ratio
int sorties = switch (req.getRatio()) {
    case "1:8"  -> 8;
    case "1:16" -> 16;
    case "1:32" -> 32;
    default -> throw new BusinessRuleException("Ratio invalide");
};

// Ligne 47-54 : Crée splitter avec nbSorties
Splitter splitter = Splitter.builder()
    .ratio(req.getRatio())
    .repartiteurId(req.getRepartiteurId())
    .nbSorties(sorties)
    .latitude(req.getLatitude())
    .longitude(req.getLongitude())
    .statut(req.getStatut() != null ? req.getStatut() : "actif")
    .build();

return repository.save(splitter);
```

### 18.3 BoiteClientService.ajouterClient()

**Problème résolu :** Vérification capacité avant ajout client

**Algorithme :**
1. Charge la boîte par ID
2. Vérifie portsUtilises < capacite (RG04)
3. Ajoute le client à la liste
4. Incrémente portsUtilises
5. Sauvegarde

**Code ligne par ligne :**
```java
// Ligne 41 : Charge la boîte
BoiteClient boite = findById(id);

// Ligne 44-46 : Vérifie capacité (RG04)
if (boite.getPortsUtilises() >= boite.getCapacite())
    throw new BusinessRuleException(
        "Capacité maximale atteinte (" + boite.getCapacite() + " ports)");

// Ligne 48-50 : Ajoute client et incrémente
boite.getClients().add(client);
boite.setPortsUtilises(boite.getPortsUtilises() + 1);

// Ligne 50 : Sauvegarde
return repository.save(boite);
```

### 18.4 ReseauController.getCarte()

**Problème résolu :** Agrégation des données pour optimiser les appels frontend

**Algorithme :**
1. Récupère tous les datacenters
2. Mappe en format simplifié (id, type, nom, statut, coords)
3. Répète pour répartiteurs, splitters, boîtes
4. Récupère tous les chemins
5. Retourne {noeuds: [...], chemins: [...]}

**Code ligne par ligne :**
```java
// Ligne 27-34 : Datacenters
datacenterRepo.findAll().forEach(dc -> noeuds.add(Map.of(
    "id", dc.getId(), "type", "datacenter",
    "nom", dc.getNom(), "statut", dc.getStatut(),
    "latitude", dc.getLatitude(), "longitude", dc.getLongitude()
)));

// Ligne 36-41 : Répartiteurs
repartiteurRepo.findAll().forEach(r -> noeuds.add(Map.of(
    "id", r.getId(), "type", "repartiteur",
    "nom", r.getNom(), "statut", r.getStatut(),
    "latitude", r.getLatitude(), "longitude", r.getLongitude()
)));

// Ligne 43-48 : Splitters
splitterRepo.findAll().forEach(s -> noeuds.add(Map.of(
    "id", s.getId(), "type", "splitter",
    "nom", "Splitter " + s.getRatio(), "statut", s.getStatut(),
    "latitude", s.getLatitude(), "longitude", s.getLongitude()
)));

// Ligne 50-55 : Boîtes
boiteRepo.findAll().forEach(b -> noeuds.add(Map.of(
    "id", b.getId(), "type", "boite",
    "nom", "Boîte " + b.getType(), "statut", b.getStatut(),
    "latitude", b.getLatitude(), "longitude", b.getLongitude()
)));

// Ligne 57-60 : Retour agrégation
return ResponseEntity.ok(Map.of(
    "noeuds", noeuds,
    "chemins", cheminRepo.findAll()
));
```

### 18.5 DashboardPage.jsx - Calcul Capacités

**Problème résolu :** Calcul côté client des taux d'occupation

**Algorithme :**
1. Appelle /reseau/stats pour compteurs globaux
2. Appelle toutes les entités pour détails
3. Réduit (reduce) pour calculer totaux
4. Calcule pourcentages

**Code ligne par ligne :**
```javascript
// Ligne 66-67 : Calcul OLT ports
const oltTotal = repartiteurs.reduce((sum, r) => sum + (r.nbPorts || 0), 0);
const oltUsed = repartiteurs.reduce((sum, r) => sum + (r.portsUtilises || 0), 0);

// Ligne 70-71 : Calcul Splitter outputs
const splitterTotal = splitters.reduce((sum, s) => sum + (s.nbSorties || 0), 0);
const splitterUsed = splitters.reduce((sum, s) => sum + (s.sortiesUtilisees || 0), 0);

// Ligne 74-75 : Calcul Client Box ports
const boxTotal = boites.reduce((sum, b) => sum + (b.capacite || 0), 0);
const boxUsed = boites.reduce((sum, b) => sum + (b.portsUtilises || 0), 0);

// Ligne 126-129 : Fonction pourcentage
const calculatePercent = (used, total) => {
    if (!total) return 0;
    return Math.round((used / total) * 100);
};
```

---

========================================================================
19. CHOIX TECHNIQUES
========================================================================

### 19.1 Pourquoi React ?

**Avantages :**
- Composants réutilisables
- Virtual DOM pour performance
- Écosystème vaste (React Router, Axios, Leaflet)
- Développement rapide avec hooks
- Excellent support TypeScript (non utilisé ici)

**Inconvénients :**
- Courbe d'apprentissage hooks
- Bundle size (mitigé par Vite)
- State management complexe (Context API suffisant ici)

**Justification :** Frontend moderne, réactif, excellent pour applications SPA

### 19.2 Pourquoi Spring Boot ?

**Avantages :**
- Configuration automatique (auto-configuration)
- Écosystème riche (Security, Data, Validation)
- Déploiement simple (JAR exécutable)
- Excellent pour APIs REST
- Intégration MongoDB native

**Inconvénients :**
- Démarrage lent (cold start)
- Consommation mémoire élevée
- Verbosité Java

**Justification :** Backend robuste, sécurisé, standard entreprise

### 19.3 Pourquoi MongoDB ?

**Avantages :**
- Schéma flexible (documents JSON)
- Scalabilité horizontale facile
- Performance pour lectures/écritures
- Pas de migrations SQL complexes
- Idéal pour données hiérarchiques (réseau FTTH)

**Inconvénients :**
- Pas de transactions ACID classiques
- Consistance éventuelle (mitigée par design)
- Taille documents limitée (16 MB)

**Justification :** Flexibilité pour données réseau, pas de schéma rigide requis

### 19.4 Pourquoi JWT ?

**Avantages :**
- Stateless (pas de session serveur)
- Scalabilité horizontale
- Compatible avec microservices
- Standard industrie
- Payload personnalisable

**Inconvénients :**
- Révocation difficile (sans blacklist)
- Taille token (header)
- Gestion refresh token complexe

**Justification :** API REST stateless, pas de session HTTP

### 19.5 Pourquoi Leaflet ?

**Avantages :**
- Léger (~40 KB)
- Open source gratuit
- Mobile-friendly
- Plugins riches
- Compatible React (react-leaflet)

**Inconvénients :**
- Performance avec milliers de marqueurs
- Pas de clustering natif (nécessite plugin)

**Justification :** Carte interactive simple, open source, React compatible

---

========================================================================
20. PRINCIPES DE CONCEPTION
========================================================================

### 20.1 SOLID

**S - Single Responsibility :**
- Chaque classe a une responsabilité unique
- Controllers : Gestion requêtes HTTP
- Services : Logique métier
- Repositories : Accès données
- DTOs : Transfert données

**O - Open/Closed :**
- Ouvert à l'extension (nouveaux entités)
- Fermé à la modification (interfaces repositories)

**L - Liskov Substitution :**
- MongoRepository substituable
- UserDetailsServiceImpl implémente UserDetailsService

**I - Interface Segregation :**
- Interfaces MongoDB ciblées (méthodes spécifiques par repository)

**D - Dependency Inversion :**
- Dépendances injectées via @RequiredArgsConstructor (Lombok)
- Dépendances sur interfaces (MongoRepository)

### 20.2 Séparation des Responsabilités

**Architecture en couches :**
```
Controller (API) → Service (Métier) → Repository (Données) → MongoDB
```

**Frontend :**
```
Pages (UI) → Services (API) → Context (État) → LocalStorage
```

### 20.3 Architecture en Couches

**Backend :**
- Layer 1 : Controllers (REST API)
- Layer 2 : Services (Business Logic)
- Layer 3 : Repositories (Data Access)
- Layer 4 : MongoDB (Persistence)

**Frontend :**
- Layer 1 : Pages (Components)
- Layer 2 : Services (API calls)
- Layer 3 : Context (State Management)
- Layer 4 : LocalStorage (Persistence)

### 20.4 Bonnes Pratiques

**Backend :**
- Validation via annotations (@NotBlank, @Pattern, @NotNull)
- Exceptions personnalisées (BusinessRuleException, ResourceNotFoundException)
- Gestion centralisée (GlobalExceptionHandler)
- DTOs pour séparation API/Models
- @PreAuthorize pour sécurité déclarative

**Frontend :**
- Composants réutilisables (Modal, StatusBadge, StatutSelect)
- Custom hooks (useAuth via Context)
- Interceptors Axios (JWT + erreurs)
- Props drilling minimisé (Context API)
- Code splitting implicite (React Router)

### 20.5 Patterns Utilisés

**Backend :**
- Repository Pattern (MongoRepository)
- DTO Pattern (Data Transfer Objects)
- Service Layer Pattern
- Filter Chain Pattern (JwtAuthFilter)
- Builder Pattern (Lombok @Builder)

**Frontend :**
- Context Pattern (AuthContext)
- Container/Presentational Pattern
- Higher-Order Component (PrivateRoute)
- Custom Hook Pattern (useAuth)

---

========================================================================
21. GUIDE D'INSTALLATION
========================================================================

### 21.1 Prérequis

**Backend :**
- Java 17+
- Maven 3.6+
- MongoDB 4.4+

**Frontend :**
- Node.js 18+
- npm 9+

### 21.2 Installation MongoDB

**Windows :**
1. Télécharger MongoDB Community Server
2. Installer avec default options
3. Démarrer le service MongoDB
4. Vérifier : `mongosh --version`

**Linux/Mac :**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**Docker (optionnel) :**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 21.3 Installation Backend

```bash
cd fibre-backend

# Compilation
./mvnw clean install

# Exécution
./mvnw spring-boot:run

# Ou avec Maven installé
mvn clean install
mvn spring-boot:run
```

**Vérification :**
- Ouvrir http://localhost:8080
- API accessible sur http://localhost:8080/api

### 21.4 Installation Frontend

```bash
cd fibre-frontend

# Installation dépendances
npm install

# Développement
npm run dev

# Build production
npm run build

# Preview production
npm run preview
```

**Vérification :**
- Ouvrir http://localhost:5173
- Page de connexion accessible

### 21.5 Configuration

**Backend (application.properties) :**
```properties
spring.application.name=fibre-backend
spring.data.mongodb.uri=mongodb://localhost:27017/fibre_db
app.jwt.secret=fibreOptiqueSecretKey2024...
app.jwt.expiration=86400000
server.port=8080
```

**Frontend (vite.config.js) :**
```javascript
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080/api'
    }
  }
})
```

---

========================================================================
22. GUIDE D'UTILISATION
========================================================================

### 22.1 Connexion Admin

1. Ouvrir http://localhost:5173
2. Saisir : admin
3. Mot de passe : admin123
4. Cliquer "Se connecter"
5. Redirection vers Dashboard

**Droits Admin :**
- CRUD complet sur toutes entités
- Création utilisateurs
- Accès toutes les fonctionnalités

### 22.2 Connexion Technicien

1. Ouvrir http://localhost:5173
2. Saisir : technicien1
3. Mot de passe : tech123
4. Cliquer "Se connecter"
5. Redirection vers Dashboard

**Droits Technicien :**
- Lecture seule sur toutes les entités
- Modification statut (actif/coupe/maintenance)
- Pas de création/suppression

### 22.3 Navigation

**Menu Sidebar :**
- Tableau de bord : Vue d'ensemble
- Carte Réseau : Visualisation géographique
- Datacenters : Gestion POP
- Répartiteurs OLT : Gestion OLT
- Équipements : Gestion matériel actif
- Splitters : Gestion coupleurs
- Boîtes Clients : Gestion raccordement abonnés
- Chemins Fibre : Gestion câbles

### 22.4 CRUD Datacenters

**Création :**
1. Cliquer "Datacenters" dans sidebar
2. Cliquer "Ajouter"
3. Remplir formulaire (nom, localisation, capacité, coords)
4. Cliquer "Enregistrer"

**Modification :**
1. Cliquer icône crayon sur une ligne
2. Modifier les champs
3. Cliquer "Enregistrer"

**Suppression :**
1. Cliquer icône poubelle
2. Confirmer la suppression

### 22.5 Carte Interactive

**Filtrage :**
- Recherche textuelle sur nom d'équipement
- Filtre type (datacenter, répartiteur, splitter, boîte)
- Filtre statut liaison (actif, coupé, maintenance)

**Navigation :**
- Zoom : Molette souris
- Pan : Clic glisser
- Popup : Cliquer sur marqueur
- Légende : En bas de la carte

---

========================================================================
23. AMÉLIORATIONS FUTURES
========================================================================

### 23.1 Notifications

**Objectif :** Alertes en temps réel sur les incidents

**Implémentation :**
- WebSocket pour notifications push
- Notifications navigateur
- Historique des notifications
- Filtres par sévérité

### 23.2 Monitoring Temps Réel

**Objectif :** Supervision continue du réseau

**Implémentation :**
- Intégration Prometheus + Grafana
- Métriques : occupation ports, latence, erreurs
- Alertes automatiques
- Dashboard monitoring

### 23.3 WebSocket

**Objectif :** Mises à jour temps réel sans refresh

**Implémentation :**
- WebSocket Spring Boot
- React WebSocket client
- Mises à jour automatiques carte/dashboard
- Notifications temps réel

### 23.4 Export PDF

**Objectif :** Génération de rapports PDF

**Implémentation :**
- jsPDF ou react-pdf
- Templates rapports
- Export état réseau
- Export incidents

### 23.5 Statistiques Avancées

**Objectif :** Analytics détaillés

**Implémentation :**
- Graphiques historiques
- Tendance occupation
- Prédictions capacité
- Rapports périodiques

### 23.6 Gestion d'Incidents

**Objectif :** Système de ticketing

**Implémentation :**
- Création tickets incidents
- Workflow (nouveau → en cours → résolu)
- Historique par équipement
- SLA tracking

### 23.7 Supervision Réseau

**Objectif :** Monitoring SNMP des équipements

**Implémentation :**
- Intégration SNMP
- Surveillance OLT/Switch
- Alertes automatiques
- État ports en temps réel

### 23.8 Mobile App

**Objectif :** Application mobile terrain

**Implémentation :**
- React Native ou Flutter
- Mode offline
- GPS localisation
- Scan QR codes équipements

### 23.9 Multi-tenancy

**Objectif :** Support plusieurs opérateurs

**Implémentation :**
- Tenant ID dans chaque document
- Filtrage automatique par tenant
- Isolation données
- Admin par tenant

### 23.10 Audit Trail

**Objectif :** Traçabilité des modifications

**Implémentation :**
- Log toutes les modifications
- Qui a modifié quoi et quand
- Rollback possible
- Export logs

---

========================================================================
24. CONCLUSION
========================================================================

### 24.1 Synthèse du Projet

Ce projet de gestion de réseau FTTH est une application web complète permettant la gestion centralisée d'infrastructures fibre optique. Il combine une architecture moderne Spring Boot + MongoDB avec un frontend React interactif.

### 24.2 Points Forts

**Architecture :**
- Séparation claire frontend/backend
- Architecture RESTful standard
- Sécurité JWT robuste
- Base de données NoSQL flexible

**Fonctionnalités :**
- Carte interactive Leaflet
- Tableau de bord avec statistiques
- CRUD complet sur toutes entités
- Gestion des rôles (ADMIN/TECHNICIEN)
- Règles métier implémentées

**Technique :**
- Code propre et maintenable
- Patterns SOLID respectés
- Validation robuste
- Gestion d'erreurs centralisée

### 24.3 Points d'Amélioration

**Sécurité :**
- Ajouter refresh token JWT
- Implémenter rate limiting
- Ajouter CORS plus strict

**Performance :**
- Pagination sur les listes
- Caching des données statiques
- Index MongoDB optimisés

**Fonctionnalités :**
- Export PDF/Excel
- Notifications temps réel
- Historique des modifications
- Recherche avancée

**Tests :**
- Tests unitaires backend
- Tests E2E frontend
- Tests d'intégration API

### 24.4 Apprentissages

Ce projet illustre :
- Architecture full-stack moderne
- Intégration Spring Boot + MongoDB
- Développement React avec hooks et context
- Sécurité JWT stateless
- Visualisation géographique avec Leaflet
- Gestion des règles métier

### 24.5 Perspectives

Le projet constitue une base solide pour :
- Un système de production FTTH
- Une extension vers d'autres fonctionnalités
- Un modèle architectural réutilisable
- Un portfolio technique complet

---

**FIN DE LA DOCUMENTATION TECHNIQUE COMPLÈTE**

**Documents générés :**
- Partie 1 : Sections 1-8 (Vue d'ensemble à API REST)
- Partie 2 : Sections 9-16 (UML à Base de données)
- Partie 3 : Sections 17-24 (Initialisation à Conclusion)

**Pour une vue consolidée, fusionner les trois parties.**
