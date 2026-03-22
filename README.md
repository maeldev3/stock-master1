# StockMaster — Nuxt 3 + Base de données

Application complète de gestion de stock construite avec **Nuxt 3**, avec une **base de données persistante** côté serveur (fichier JSON via Nitro Storage).

## 🚀 Démarrage rapide

```bash
# 1. Décompresser et entrer dans le dossier
cd stockmaster

# 2. Installer les dépendances
npm install

# 3. Lancer en développement
npm run dev
# → http://localhost:3000
```

## 🗄️ Base de données

La base de données utilise **Nitro Storage** avec driver filesystem :
- Données stockées dans `.data/db/`  
- Initialisée automatiquement au premier démarrage avec des données de démonstration
- **Persistante** entre les redémarrages

### Structure des données
```
.data/db/
├── products.json      # Produits
├── suppliers.json     # Fournisseurs
├── movements.json     # Mouvements de stock
└── nextProductId.json # Auto-increment
```

## 📡 API REST complète

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/products` | Liste tous les produits |
| POST | `/api/products` | Crée un produit |
| PUT | `/api/products/:id` | Modifie un produit |
| DELETE | `/api/products/:id` | Supprime un produit |
| GET | `/api/suppliers` | Liste les fournisseurs |
| POST | `/api/suppliers` | Crée un fournisseur |
| GET | `/api/movements` | Liste les mouvements |
| POST | `/api/movements` | Crée un mouvement (met à jour le stock) |
| GET | `/api/stats` | Statistiques calculées en temps réel |

## 🧩 Structure du projet

```
stockmaster/
├── nuxt.config.ts              # Config Nuxt + Nitro Storage
├── app.vue                     # Layout principal
├── assets/css/main.css         # Styles globaux
├── composables/
│   ├── useStock.ts             # État central + appels API
│   └── useToast.ts             # Notifications toast
├── components/
│   ├── AppSidebar.vue          # Navigation latérale
│   ├── AppTopbar.vue           # Barre du haut (recherche, export CSV)
│   ├── ToastContainer.vue      # Notifications
│   ├── ProductEditModal.vue    # Modal édition produit
│   └── MovementModal.vue       # Modal nouveau mouvement
├── pages/
│   ├── index.vue               # Dashboard
│   ├── products/
│   │   ├── index.vue           # Liste produits avec filtres
│   │   └── new.vue             # Ajouter un produit
│   ├── suppliers.vue           # Fournisseurs
│   ├── movements.vue           # Mouvements de stock
│   └── stats.vue               # Statistiques
└── server/
    ├── plugins/db.ts           # Initialisation BDD + seed
    └── api/
        ├── products/           # CRUD produits
        ├── suppliers/          # CRUD fournisseurs
        ├── movements/          # CRUD mouvements
        └── stats/              # Statistiques agrégées
```

## ✅ Fonctionnalités implémentées

- ✅ **CRUD complet** — Créer, lire, modifier, supprimer des produits
- ✅ **Base de données persistante** — Les données survivent aux redémarrages
- ✅ **Mouvements de stock** — Entrée/Sortie/Retour mettent à jour le stock automatiquement
- ✅ **Alertes stock bas** — Détection automatique des ruptures imminentes
- ✅ **Recherche** — Par nom, SKU, fournisseur
- ✅ **Export CSV** — Bouton dans la topbar
- ✅ **Toasts** — Notifications de succès/erreur
- ✅ **Statistiques live** — Calculées en temps réel depuis la BDD
- ✅ **Fournisseurs** — Ajout de nouveaux fournisseurs
- ✅ **Brouillons** — Sauvegarde locale du formulaire produit

## 🔧 Pour aller plus loin (production)

Remplacer le driver `fs` par une vraie base SQL :
```ts
// nuxt.config.ts — utiliser sqlite ou postgres
nitro: {
  storage: {
    db: { driver: 'sqlite', filename: '.data/stockmaster.db' }
  }
}
```

Ou connecter **Laravel** comme backend API :
```ts
// composables/useStock.ts — remplacer $fetch('/api/products') par
$fetch('https://your-laravel-api.com/api/products')
```
