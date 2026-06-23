# DOCUMENTATION TECHNIQUE - PARTIE 1
## Référentiel Réseau Fibre Optique FTTH

**Version :** 1.0.0  
**Date :** 18 Juin 2026  
**Technologies :** Spring Boot 3.2.5 + MongoDB + React 19 + Leaflet

---

========================================================================
1. VUE D'ENSEMBLE DU PROJET
========================================================================

### 1.1 Présentation du Projet

Application web de gestion de réseau FTTH (Fiber To The Home) permettant aux opérateurs télécom de gérer l'infrastructure fibre optique : datacenters, répartiteurs OLT, splitters, boîtes clients et chemins fibre.

### 1.2 Contexte Métier

Gestion centralisée d'infrastructures complexes FTTH avec visualisation cartographique interactive.

### 1.3 Objectifs Fonctionnels

- Gestion centralisée de tous les éléments du réseau
- Visualisation cartographique (Leaflet)
- Suivi des capacités (occupation ports)
- Gestion des incidents (statuts)
- Contrôle d'accès par rôles (ADMIN/TECHNICIEN)

### 1.4 Fonctionnalités Principales

1. Authentification JWT sécurisée
2. Tableau de bord avec statistiques temps réel
3. Carte interactive réseau
4. CRUD complet sur toutes entités
5. Gestion statuts (actif/coupe/maintenance)
6. Suivi capacités ports
7. Gestion clients sur boîtes

---

========================================================================
2. ARCHITECTURE GLOBALE
========================================================================

### 2.1 Architecture en Couches

```
Frontend (React 19)
    ↓ HTTP/REST + JWT
Backend (Spring Boot 3.2.5)
    ↓ MongoDB Driver
MongoDB (fibre_db)
```

### 2.2 Flux Authentification

```
User → LoginPage → AuthController → AuthService 
→ AuthenticationManager → UserDetailsServiceImpl 
→ JwtUtils → JWT Token → localStorage → AuthContext
```

### 2.3 Flux Données

```
Frontend (Axios) → JwtAuthFilter → Controller → Service 
→ Repository → MongoDB → Repository → Service → Controller → Frontend
```

---

========================================================================
3. ARBORESCENCE DU PROJET
========================================================================

### 3.1 Structure Backend

```
fibre-backend/
├── src/main/java/ma/telecom/fibre/
│   ├── FibreBackendApplication.java
│   ├── config/
│   │   ├── DataInitializer.java
│   │   └── SecurityConfig.java
│   ├── controllers/ (8 controllers)
│   ├── dtos/ (10 DTOs)
│   ├── exceptions/ (3 exceptions)
│   ├── models/ (8 models)
│   ├── repositories/ (7 repositories)
│   ├── security/ (3 security classes)
│   └── services/ (7 services)
└── pom.xml
```

### 3.2 Structure Frontend

```
fibre-frontend/
├── src/
│   ├── components/
│   │   ├── common/ (6 components)
│   │   ├── forms/ (6 forms)
│   │   └── map/ (ReseauMap.jsx)
│   ├── context/AuthContext.jsx
│   ├── pages/ (8 pages)
│   ├── services/ (api.js, authService.js)
│   ├── utils/apiError.js
│   ├── App.jsx, main.jsx
│   └── index.css
└── package.json
```

---

========================================================================
4. ANALYSE MÉTIER
========================================================================

### 4.1 Hiérarchie Réseau FTTH

```
Internet → Datacenter (POP) → Répartiteur OLT 
→ Splitter (1:8/1:16/1:32) → Boîte Client (16FO/24FO) → Abonné
```

### 4.2 Rôle des Équipements

- **Datacenter** : Point de présence central, héberge OLT
- **Répartiteur OLT** : Conversion optique/électrique, 64 ports PON
- **Splitter** : Division passive signal optique (1:N)
- **Boîte Client** : Raccordement final abonné (16/24 fibres)
- **Chemin Fibre** : Câble physique connectant les éléments

---

========================================================================
5. MODÈLE DE DONNÉES
========================================================================

### 5.1 User

| Attribut | Type | Description |
|----------|------|-------------|
| id | String | ID MongoDB |
| username | String | Unique, @Indexed |
| password | String | BCrypt hash |
| email | String | Unique, @Indexed |
| role | Role enum | ADMIN/TECHNICIEN |
| actif | boolean | true par défaut |
| createdAt | LocalDateTime | Date création |

### 5.2 Datacenter

| Attribut | Type | Validation |
|----------|------|------------|
| id | String | @Id |
| nom | String | @NotBlank |
| localisation | String | @NotBlank |
| capacite | int | - |
| latitude | Double | @NotNull |
| longitude | Double | @NotNull |
| statut | String | actif/coupe/maintenance |

### 5.3 Repartiteur

| Attribut | Type | Validation |
|----------|------|------------|
| id | String | @Id |
| nom | String | @NotBlank |
| datacenterId | String | @NotBlank, @Indexed (RG01) |
| nbPorts | int | - |
| portsUtilises | int | 0 par défaut |
| latitude | Double | @NotNull |
| longitude | Double | @NotNull |
| statut | String | actif/coupe/maintenance |

### 5.4 Splitter

| Attribut | Type | Validation |
|----------|------|------------|
| id | String | @Id |
| ratio | String | @Pattern "1:(8|16|32)" (RG02) |
| repartiteurId | String | @NotBlank, @Indexed |
| nbSorties | int | Calculé selon ratio |
| sortiesUtilisees | int | 0 par défaut |
| latitude | Double | @NotNull |
| longitude | Double | @NotNull |
| statut | String | actif/coupe/maintenance |

### 5.5 BoiteClient

| Attribut | Type | Validation |
|----------|------|------------|
| id | String | @Id |
| type | String | @Pattern "16FO|24FO" |
| splitterId | String | @NotBlank, @Indexed (RG03) |
| capacite | int | 16 ou 24 selon type |
| portsUtilises | int | 0 par défaut |
| latitude | Double | @NotNull |
| longitude | Double | @NotNull |
| statut | String | actif/coupe/maintenance |
| clients | List<ClientPort> | Liste clients connectés |

**ClientPort :** port, nom, contrat

### 5.6 CheminFibre

| Attribut | Type | Validation |
|----------|------|------------|
| id | String | @Id |
| source | NoeudRef | @NotNull (RG05) |
| destination | NoeudRef | @NotNull (RG05) |
| longueur | String | ex: "2.5km" |
| typeFibre | String | ex: "SMF G.652D" |
| statut | String | actif/coupe/maintenance |
| coordonnees | List<Coordonnee> | Points GPS tracé |

**NoeudRef :** type (datacenter/repartiteur/splitter/boite), id

---

========================================================================
6. RÈGLES MÉTIER
========================================================================

**RG01** : Répartiteur doit appartenir à un Datacenter existant  
**RG02** : Splitter ratio doit être 1:8, 1:16 ou 1:32  
**RG03** : Boîte Client doit être liée à un Splitter existant  
**RG04** : Capacité boîte ne peut être dépassée (portsUtilises ≤ capacite)  
**RG05** : Chemin Fibre doit avoir source et destination  
**RG06** : Type boîte doit être 16FO ou 24FO  
**RG07** : Statut doit être actif, coupe ou maintenance  
**RG08** : Technicien peut modifier statuts mais pas créer/supprimer  
**RG09** : Username et email doivent être uniques  

---

========================================================================
7. API REST - ENDPOINTS
========================================================================

### 7.1 Authentification

| Méthode | URL | Rôle | Body | Rôles |
|---------|-----|-----|------|-------|
| POST | /api/auth/login | Connexion | {username, password} | Public |
| POST | /api/auth/register | Inscription | {username, password, email, role} | ADMIN |

### 7.2 Datacenters

| Méthode | URL | Rôle | Rôles |
|---------|-----|-----|-------|
| GET | /api/datacenters | Liste | Authentifié |
| GET | /api/datacenters/{id} | Détail | Authentifié |
| POST | /api/datacenters | Création | ADMIN |
| PUT | /api/datacenters/{id} | Modification | ADMIN |
| DELETE | /api/datacenters/{id} | Suppression | ADMIN |

### 7.3 Répartiteurs

| Méthode | URL | Rôle | Rôles |
|---------|-----|-----|-------|
| GET | /api/repartiteurs | Liste | Authentifié |
| POST | /api/repartiteurs | Création | ADMIN |
| PATCH | /api/repartiteurs/{id}/statut | Statut | ADMIN/TECH |
| DELETE | /api/repartiteurs/{id} | Suppression | ADMIN |

### 7.4 Splitters

| Méthode | URL | Rôle | Rôles |
|---------|-----|-----|-------|
| GET | /api/splitters | Liste | Authentifié |
| POST | /api/splitters | Création | ADMIN |
| PATCH | /api/splitters/{id}/statut | Statut | ADMIN/TECH |
| DELETE | /api/splitters/{id} | Suppression | ADMIN |

### 7.5 Boîtes Clients

| Méthode | URL | Rôle | Rôles |
|---------|-----|-----|-------|
| GET | /api/boites-clients | Liste | Authentifié |
| POST | /api/boites-clients | Création | ADMIN |
| POST | /api/boites-clients/{id}/clients | Ajout client | ADMIN |
| PATCH | /api/boites-clients/{id}/statut | Statut | ADMIN/TECH |
| DELETE | /api/boites-clients/{id} | Suppression | ADMIN |

### 7.6 Chemins Fibre

| Méthode | URL | Rôle | Rôles |
|---------|-----|-----|-------|
| GET | /api/chemins | Liste | Authentifié |
| POST | /api/chemins | Création | ADMIN |
| PATCH | /api/chemins/{id}/statut | Statut | ADMIN/TECH |
| DELETE | /api/chemins/{id} | Suppression | ADMIN |

### 7.7 Réseau (Agrégation)

| Méthode | URL | Rôle | Rôles |
|---------|-----|-----|-------|
| GET | /api/reseau/carte | Données carte | Authentifié |
| GET | /api/reseau/stats | Statistiques | Authentifié |

---

========================================================================
8. AUTHENTIFICATION JWT
========================================================================

### 8.1 Configuration

- **Algorithme** : HS512
- **Secret** : Configuré dans application.properties
- **Expiration** : 24 heures (86400000 ms)
- **Stockage** : localStorage frontend

### 8.2 Flux

1. Login → AuthenticationManager → UserDetailsServiceImpl
2. Génération token (JwtUtils.generateToken)
3. Stockage localStorage
4. Requêtes → JwtAuthFilter → Validation token
5. SecurityContext configuration

### 8.3 Rôles

- **ADMIN** : CRUD complet
- **TECHNICIEN** : Lecture + modification statut

---

FIN PARTIE 1
