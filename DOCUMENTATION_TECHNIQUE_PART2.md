# DOCUMENTATION TECHNIQUE - PARTIE 2
## Référentiel Réseau Fibre Optique FTTH

---

========================================================================
9. DIAGRAMMES UML (PlantUML)
========================================================================

### 9.1 Diagramme de Classes

```plantuml
@startuml
skinparam classAttributeIconSize 0
skinparam class {
    BackgroundColor #161c2d
    BorderColor #0284c7
}

package "Models" {
    class User {
        - id: String
        - username: String
        - password: String
        - email: String
        - role: Role
        - actif: boolean
        - createdAt: LocalDateTime
    }

    enum Role {
        ADMIN
        TECHNICIEN
    }

    class Datacenter {
        - id: String
        - nom: String
        - localisation: String
        - capacite: int
        - latitude: Double
        - longitude: Double
        - statut: String
        - createdAt: LocalDateTime
    }

    class Repartiteur {
        - id: String
        - nom: String
        - datacenterId: String
        - nbPorts: int
        - portsUtilises: int
        - latitude: Double
        - longitude: Double
        - statut: String
    }

    class Splitter {
        - id: String
        - ratio: String
        - repartiteurId: String
        - nbSorties: int
        - sortiesUtilisees: int
        - latitude: Double
        - longitude: Double
        - statut: String
    }

    class BoiteClient {
        - id: String
        - type: String
        - splitterId: String
        - capacite: int
        - portsUtilises: int
        - latitude: Double
        - longitude: Double
        - statut: String
        - clients: List<ClientPort>
    }
}

Datacenter "1" --> "N" Repartiteur
Repartiteur "1" --> "N" Splitter
Splitter "1" --> "N" BoiteClient
@enduml
```

### 9.2 Diagramme de Cas d'Utilisation

```plantuml
@startuml
left to right direction
skinparam actorStyle awesome

actor Administrateur
actor Technicien

rectangle "Système FTTH" {
    usecase "Se connecter" as UC1
    usecase "Gérer datacenters" as UC2
    usecase "Gérer répartiteurs" as UC3
    usecase "Modifier statuts" as UC8
    usecase "Voir carte réseau" as UC10
}

Administrateur --> UC1
Administrateur --> UC2
Administrateur --> UC3
Administrateur --> UC8
Administrateur --> UC10

Technicien --> UC1
Technicien --> UC8
Technicien --> UC10
@enduml
```

### 9.3 Diagramme de Séquence - Authentification

```plantuml
@startuml
actor User
participant "LoginPage" as Front
participant "AuthController" as Controller
participant "AuthService" as Service
participant "JwtUtils" as Jwt

User -> Front: Saisit credentials
Front -> Controller: POST /auth/login
Controller -> Service: login()
Service -> Jwt: generateToken()
Jwt --> Service: JWT Token
Service --> Controller: JwtResponse
Controller --> Front: 200 OK + token
Front -> User: Redirection Dashboard
@enduml
```

---

========================================================================
10. ANALYSE BACKEND DÉTAILLÉE
========================================================================

### 10.1 Controllers

**AuthController**
- login() : Authentification + génération JWT
- register() : Création utilisateur (ADMIN uniquement)

**DatacenterController**
- getAll() : Liste avec filtre statut optionnel
- getById() : Détail par ID
- create() : Création (ADMIN)
- update() : Modification (ADMIN)
- delete() : Suppression (ADMIN)

**RepartiteurController**
- getAll() : Liste avec filtre datacenterId
- create() : Création avec vérification RG01
- updateStatut() : Modification statut (ADMIN/TECH)

**SplitterController**
- create() : Création avec calcul nbSorties selon RG02
- updateStatut() : Modification statut (ADMIN/TECH)

**BoiteClientController**
- create() : Création avec vérification RG03
- ajouterClient() : Ajout client avec vérification RG04
- updateStatut() : Modification statut (ADMIN/TECH)

**ReseauController**
- getCarte() : Agrégation données pour carte Leaflet
- getStats() : Statistiques globales dashboard

### 10.2 Services

**AuthService**
- login() : Authentification via AuthenticationManager
- register() : Validation unicité + encodage BCrypt

**DatacenterService**
- CRUD standard avec ResourceNotFoundException

**RepartiteurService**
- create() : Vérifie existence datacenter (RG01)

**SplitterService**
- create() : Calcule nbSorties selon ratio (RG02)

**BoiteClientService**
- create() : Vérifie splitter (RG03) + calcule capacité (RG06)
- ajouterClient() : Vérifie capacité (RG04)

### 10.3 Repositories

Tous étendent MongoRepository<Entity, String>

**UserRepository**
- findByUsername()
- existsByUsername()
- existsByEmail()

**DatacenterRepository**
- findByStatut()
- findByNomContainingIgnoreCase()

**RepartiteurRepository**
- findByDatacenterId()
- findByStatut()

**SplitterRepository**
- findByRepartiteurId()
- findByStatut()

**BoiteClientRepository**
- findBySplitterId()
- findByStatut()

---

========================================================================
11. ANALYSE FRONTEND DÉTAILLÉE
========================================================================

### 11.1 Pages

**LoginPage.jsx**
- État : username, password, error, submitting
- Flux : Soumission → authContext.login() → redirection
- Identifiants test : admin/admin123, technicien1/tech123

**DashboardPage.jsx**
- Appels API : /reseau/stats + toutes les entités
- Calculs côté client : taux occupation ports
- Affichage : 6 cartes statistiques + 3 barres progression + liste incidents

**CartePage.jsx**
- Appel API : /reseau/carte
- Filtres : recherche texte, type nœud, statut chemin
- Composant : ReseauMap (Leaflet)

**DatacenterPage.jsx**
- CRUD complet avec Modal
- Autorisation : isAdmin pour actions

**RepartiteurPage.jsx**
- CRUD + modification statut
- Mapping datacenterId → nom

**BoiteClientPage.jsx**
- CRUD + ajout client (modal secondaire)
- Formulaire client : port, nom, contrat

### 11.2 Components Common

**Navbar.jsx**
- Affiche titre page + indicateur serveur + mode utilisateur

**Sidebar.jsx**
- Navigation 8 items avec NavLink
- Info utilisateur + bouton déconnexion

**Modal.jsx**
- Overlay avec backdrop-blur
- Props : isOpen, onClose, title, children, wide

**StatusBadge.jsx**
- Mapping statut → couleur (vert/rouge/orange)

**StatutSelect.jsx**
- Select modification statut rapide

**PrivateRoute.jsx**
- Vérifie isAuthenticated + isAdmin (optionnel)
- Redirection /login si non authentifié

### 11.3 Components Forms

**DatacenterForm.jsx**
- Champs : nom, localisation, capacite, latitude, longitude, statut

**RepartiteurForm.jsx**
- Champs : nom, datacenterId (select), nbPorts, coords, statut

**SplitterForm.jsx**
- Champs : ratio (1:8/1:16/1:32), repartiteurId, coords, statut

**BoiteClientForm.jsx**
- Champs : type (16FO/24FO), splitterId, coords, statut

**CheminForm.jsx**
- Champs : sourceType/sourceId, destType/destId, longueur, typeFibre, statut, coordonnees GPS

### 11.4 Components Map

**ReseauMap.jsx**
- Framework : react-leaflet
- Tiles : CartoDB Dark (dark_all)
- Marqueurs personnalisés : SVG icons par type
  - Datacenter : Bleu (#0284c7)
  - Répartiteur : Violet (#8b5cf6)
  - Splitter : Orange (#f59e0b)
  - Boîte : Vert (#10b981)
- Polylignes : Couleur selon statut, maintenance = dashed

---

========================================================================
12. ROUTING FRONTEND
========================================================================

### 12.1 Configuration Routes (App.jsx)

```javascript
<Routes>
  <Route path="/login" element={<LoginPage />} />
  
  <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
  <Route path="/carte" element={<PrivateRoute><CartePage /></PrivateRoute>} />
  <Route path="/datacenters" element={<PrivateRoute><DatacenterPage /></PrivateRoute>} />
  <Route path="/repartiteurs" element={<PrivateRoute><RepartiteurPage /></PrivateRoute>} />
  <Route path="/equipements" element={<PrivateRoute><EquipementPage /></PrivateRoute>} />
  <Route path="/splitters" element={<PrivateRoute><SplitterPage /></PrivateRoute>} />
  <Route path="/boites" element={<PrivateRoute><BoiteClientPage /></PrivateRoute>} />
  <Route path="/chemins" element={<PrivateRoute><CheminPage /></PrivateRoute>} />
  
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
```

### 12.2 Schéma Navigation

```
/login (publique)
    ↓ [authentifié]
/
├─→ /carte
├─→ /datacenters
├─→ /repartiteurs
├─→ /equipements
├─→ /splitters
├─→ /boites
└─→ /chemins

[non authentifié] → /login
[non admin sur route admin] → /
```

### 12.3 Protection JWT

**PrivateRoute.jsx**
1. Vérifie loading → spinner si true
2. Vérifie !isAuthenticated → redirect /login
3. Vérifie requireAdmin && !isAdmin → redirect /
4. Sinon → render children

---

========================================================================
13. SERVICES FRONTEND
========================================================================

### 13.1 api.js (Axios Configuration)

```javascript
const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Request Interceptor
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers['Authorization'] = `Bearer ${user.token}`;
  }
  return config;
});

// Response Interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### 13.2 authService.js

```javascript
const login = async (username, password) => {
  const response = await API.post('/auth/login', { username, password });
  if (response.data && response.data.token) {
    localStorage.setItem('user', JSON.stringify(response.data));
  }
  return response.data;
};

const logout = () => {
  localStorage.removeItem('user');
};

const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem('user'));
};
```

### 13.3 Gestion JWT

- **Stockage** : localStorage sous clé 'user'
- **Transmission** : Header Authorization: Bearer <token>
- **Expiration** : 24 heures
- **Refresh** : Non implémenté (reconnexion requise)

---

========================================================================
14. INTERFACE UTILISATEUR
========================================================================

### 14.1 Dashboard

**Affichage :**
- 6 cartes statistiques : datacenters, répartiteurs, équipements, splitters, boîtes, chemins
- 3 barres progression : occupation OLT ports, splitter outputs, client box ports
- Liste incidents : équipements/éléments avec statut ≠ actif

**Calculs côté client :**
- Taux occupation = (utilisé / total) × 100

### 14.2 Carte Réseau

**Fonctionnalités :**
- Affichage marqueurs par type avec icônes SVG personnalisées
- Affichage polylignes pour chemins fibre
- Couleur selon statut (vert/rouge/orange)
- Maintenance = ligne pointillée
- Popups avec détails (type, statut, coordonnées)
- Filtres : recherche texte, type nœud, statut chemin

### 14.3 Pages de Gestion

**Structure commune :**
- Toolbar avec compteur + bouton Ajouter (si admin)
- Table avec colonnes spécifiques par entité
- Actions : Modifier statut (admin/tech), Supprimer (admin)
- Modal formulaire pour création/modification

**Colonnes par page :**
- Datacenters : nom, localisation, capacité, coordonnées, statut
- Répartiteurs : nom, datacenter, ports (utilisé/total), coordonnées, statut
- Équipements : type, marque/modèle, IP, répartiteur, emplacement, statut
- Splitters : ratio, répartiteur, sorties (utilisé/total), coordonnées, statut
- Boîtes : type, splitter, ports (utilisé/total), clients, coordonnées, statut
- Chemins : source, destination, longueur, type fibre, points GPS, statut

---

========================================================================
15. CARTE INTERACTIVE (Leaflet)
========================================================================

### 15.1 Configuration ReseauMap.jsx

```javascript
<MapContainer 
  center={[33.5800, -7.6000]}  // Casablanca
  zoom={14}
  scrollWheelZoom={true}
>
  <TileLayer
    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    attribution="CARTO"
  />
  {/* Markers */}
  {/* Polylines */}
</MapContainer>
```

### 15.2 Marqueurs Personnalisés

**Création icônes SVG :**
```javascript
const createCustomIcon = (color, svgHtml) => {
  return L.divIcon({
    html: `<div style="background-color: ${color}; border: 2px solid #fff; 
                  border-radius: 50%; width: 34px; height: 34px;">${svgHtml}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });
};
```

**Couleurs :**
- Datacenter : #0284c7 (bleu)
- Répartiteur : #8b5cf6 (violet)
- Splitter : #f59e0b (orange)
- Boîte : #10b981 (vert)

### 15.3 Polylignes Chemins

**Configuration :**
```javascript
<Polyline
  positions={positions}  // [[lat, lng], ...]
  pathOptions={{
    color: pathColors[path.statut],
    weight: 4,
    opacity: 0.85,
    dashArray: path.statut === 'maintenance' ? '8, 8' : undefined
  }}
/>
```

**Couleurs :**
- actif : #10b981 (vert)
- coupe : #ef4444 (rouge)
- maintenance : #f59e0b (orange) + dashed

---

========================================================================
16. BASE DE DONNÉES MONGODB
========================================================================

### 16.1 Collections

**users**
```json
{
  "_id": ObjectId("..."),
  "username": "admin",
  "password": "$2a$10$...",
  "email": "admin@telecom.ma",
  "role": "ADMIN",
  "actif": true,
  "createdAt": ISODate("2024-06-18T10:30:00Z")
}
```

**datacenters**
```json
{
  "_id": ObjectId("..."),
  "nom": "DC Casablanca Centre",
  "localisation": "Bd Mohammed V, Casablanca",
  "capacite": 1000,
  "latitude": 33.5731,
  "longitude": -7.5898,
  "statut": "actif",
  "createdAt": ISODate("2024-06-18T10:30:00Z")
}
```

**repartiteurs**
```json
{
  "_id": ObjectId("..."),
  "nom": "OLT-CASA-01",
  "datacenterId": ObjectId("..."),
  "nbPorts": 64,
  "portsUtilises": 12,
  "latitude": 33.5800,
  "longitude": -7.6050,
  "statut": "actif",
  "createdAt": ISODate("2024-06-18T10:30:00Z")
}
```

**splitters**
```json
{
  "_id": ObjectId("..."),
  "ratio": "1:16",
  "repartiteurId": ObjectId("..."),
  "nbSorties": 16,
  "sortiesUtilisees": 9,
  "latitude": 33.5850,
  "longitude": -7.6100,
  "statut": "actif",
  "createdAt": ISODate("2024-06-18T10:30:00Z")
}
```

**boites_clients**
```json
{
  "_id": ObjectId("..."),
  "type": "16FO",
  "splitterId": ObjectId("..."),
  "capacite": 16,
  "portsUtilises": 3,
  "latitude": 33.5870,
  "longitude": -7.6150,
  "statut": "actif",
  "clients": [
    {"port": 1, "nom": "Ahmed Benali", "contrat": "FTH-2024-001"}
  ],
  "createdAt": ISODate("2024-06-18T10:30:00Z")
}
```

**chemins**
```json
{
  "_id": ObjectId("..."),
  "source": {"type": "datacenter", "id": ObjectId("...")},
  "destination": {"type": "repartiteur", "id": ObjectId("...")},
  "longueur": "1.2km",
  "typeFibre": "SMF G.652D",
  "statut": "actif",
  "coordonnees": [
    {"numPoint": 1, "lat": 33.5731, "lng": -7.5898},
    {"numPoint": 2, "lat": 33.5800, "lng": -7.6050}
  ],
  "createdAt": ISODate("2024-06-18T10:30:00Z")
}
```

### 16.2 Index

**Index uniques :**
- users.username
- users.email

**Index simples :**
- repartiteurs.datacenterId
- equipements.repartiteurId
- splitters.repartiteurId
- boites_clients.splitterId

---

FIN PARTIE 2
