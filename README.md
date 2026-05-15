# MADA FINANCE

## Aperçu du projet
- **Nom** : MADA FINANCE
- **Objectif** : Application web de gestion financière personnelle et professionnelle adaptée au contexte malgache (devise MGA, multilingue fr/en/mg).
- **Fonctionnalités principales** :
  - Tableau de bord avec indicateurs clés (revenus, dépenses, solde, épargne)
  - Gestion des transactions (revenus / dépenses) avec filtres et export CSV/PDF
  - Budgets par catégorie avec **choix de palettes de couleurs** (12 palettes prédéfinies)
  - Factures (clients, échéances, paiements)
  - Objectifs d'épargne avec progression
  - Analytics (Chart.js : courbes, anneaux, barres)
  - Journal de bord (notes datées)
  - Alertes et notifications
  - Paramètres complets (apparence, accent, langue, devise, utilisateurs, sécurité)
  - **Assistant IA local MADA AI** — moteur 100% hors-ligne haute performance
  - **Authentification PIN (4 chiffres) + mot de passe** pour comptes créés par l'administrateur

## URLs
- **Sandbox (développement)** : https://3000-ifdrwdfmmk6tdaje695u2-82b888ba.sandbox.novita.ai
- **Local** : http://localhost:3000
- **Package Vercel prêt à déployer** : https://www.genspark.ai/api/files/s/6uT0V6wK (zip)

## Identifiants par défaut
- **PIN** : `1234`
- **Mot de passe** : `admin`
- **Rôle** : Administrateur (accès complet)

## Architecture des données
- **Stockage** : `localStorage` (clé `mada_finance_db_v2`) — application 100% client, offline-first
- **Modèles principaux** :
  - `users` : `{id, name, email, pin, passwordHash, isAdmin, createdAt}`
  - `transactions` : `{id, userId, type, amount, category, date, note}`
  - `budgets` : `{id, userId, category, amount, period, palette}`
  - `invoices` : `{id, userId, client, amount, dueDate, status, items[]}`
  - `goals` : `{id, userId, title, target, current, deadline}`
  - `journal` : `{id, userId, date, content}`
  - `alerts` : `{id, userId, type, message, read}`
  - `settings` : `{theme, accent, lang, currency, authEnabled, aiEnabled, ...}`

## Corrections apportées dans cette version

### 1. Bug d'affichage PC corrigé
- Layout refait en `display: flex` au lieu de `display: grid` pour une compatibilité maximale grand écran
- `min-height: 100vh` ajouté sur `body` et `#app-root` pour garantir le rendu
- `width: 100%` explicite sur `.main` et `.content` pour éviter les contenus invisibles
- Règles `!important` de sécurité ajoutées pour forcer `visibility: visible` sur les enfants du layout
- Media queries ajustées pour transition mobile/desktop fluide

### 2. Assistant IA refondu — MADA AI Local
- ❌ **Gemini supprimé** : plus aucune dépendance à une API externe
- ❌ **Endpoint `/api/ai/chat` retiré** : plus d'appel réseau
- ❌ **Clé API Gemini retirée** des paramètres
- ✅ **Moteur IA local 100% offline** : aucune donnée envoyée à l'extérieur
- ✅ **Réponses instantanées** (80-280ms) avec indicateur de saisie animé
- ✅ **NLU intelligent** : reconnaît plus de 30 intents en français/anglais/malgache
- ✅ **Capacités** :
  - Analyse financière complète (solde, ratios, taux d'épargne, score 0-100)
  - Top dépenses avec barres ASCII
  - Conseils d'épargne personnalisés (règle 50/30/20)
  - Analyse de tendance sur 6 mois
  - Projection fin de mois
  - Comparaison mois actuel vs précédent
  - État des budgets avec alertes de dépassement
  - Suivi des objectifs avec barres de progression
  - Statut des factures (payées/en attente)
  - Détection automatique d'anomalies
  - Recherche par catégorie spécifique

### 3. Nouvelles fonctionnalités
- **Authentification PIN + mot de passe** : écran de login avec champ PIN unique (comme le mot de passe), onglets Connexion/Comptes, verrouillage 30s après 5 échecs, changement de PIN par utilisateur
- **Palettes de couleurs pour le budget** : 11 palettes (amber, teal, coral, blue, violet, fuchsia, cyan, orange, emerald, lime, madagascar) sélectionnables via pastilles rondes colorées (style minimal moderne)

### 4. Améliorations v1.1 (Ramaharo Corporation)
- ✅ **PIN unifié** : champ PIN unique avec bouton œil au lieu de 4 cellules séparées (UX identique au mot de passe)
- ✅ **Bouton de déconnexion** : remplacement de "Supprimer" par "Oui" dans le dialogue de confirmation
- ✅ **Copyright Ramaharo Corporation** : ajouté dans la sidebar et sur l'écran de connexion
- ✅ **Sidebar redessinée** : palette bleu marine très foncé (#0a1429), logo MF avec M rouge et F vert, texte "MADA" rouge et "FINANCE" vert
- ✅ **Message de bienvenue aux couleurs du drapeau malgache** : bandeau tricolore (blanc / rouge / vert) avec barre drapeau décorative
- ✅ **Comptes verrouillés après création** : l'administrateur peut créer ou supprimer un compte mais ne peut plus modifier les données après création (chaque utilisateur peut uniquement modifier son propre profil)
- ✅ **Journal en lecture seule** : suppression individuelle d'entrées retirée (seul "Vider" reste pour purger l'ensemble)
- ✅ **Nouveau sélecteur de couleur budget** : pastilles rondes uniformes (style minimal moderne) au lieu des bandes multicolores
- ✅ **Catégorie "Alimentation"** ajoutée par défaut dans Transactions et Budget (migration automatique pour les bases existantes)

## Sections et modules
Dashboard · Transactions · Budget · Factures · Objectifs · Analytics · Journal · Alertes · Paramètres

## Guide utilisateur rapide
1. À l'ouverture, entrer le PIN `1234` puis le mot de passe `admin`
2. Naviguer dans la sidebar pour accéder aux différentes sections
3. **Créer un utilisateur** : Paramètres → Utilisateurs → Ajouter (saisir nom, PIN unique 4 chiffres, mot de passe, rôle)
4. **Créer un budget** : Budget → Ajouter → Choisir catégorie, montant **et palette de couleurs**
5. **Changer mon PIN/mot de passe** : Paramètres → Sécurité → Changer mon PIN / mot de passe
6. **Utiliser MADA AI** : Cliquer sur le bouton flottant 🤖 en bas à droite. Exemples de questions : *"Analyse mes finances"*, *"Top dépenses"*, *"Projection fin de mois"*, *"Conseils pour économiser"*

## Stack technique
- **Backend (sandbox)** : Hono 4.12 sur Cloudflare Pages (edge runtime)
- **Déploiement cible** : **Vercel** (statique pur, pas de runtime serveur requis)
- **Frontend** : JavaScript vanilla (pattern IIFE), pas de framework
- **UI** : CSS custom + Font Awesome 6.5.1 + Google Fonts (Inter)
- **Charts** : Chart.js 4.4.1
- **Export** : jsPDF 2.5.1 + jspdf-autotable 3.8.0
- **i18n** : 3 langues (fr / en / mg)
- **IA** : Moteur NLU local (pas d'API externe)

## Déploiement Vercel — 3 options

### Option A : Interface web Vercel (le plus simple)
1. Télécharger le zip : https://www.genspark.ai/api/files/s/6uT0V6wK
2. Décompresser
3. Aller sur https://vercel.com/new
4. Glisser-déposer le dossier `public_vercel/`
5. **Framework Preset** : Other
6. **Output Directory** : `.`
7. **Build Command** : (laisser vide)
8. Cliquer "Deploy"

### Option B : CLI Vercel
```bash
npm install -g vercel
vercel login
cd /chemin/vers/webapp
vercel deploy public_vercel --prod --yes
```

### Option C : Via GitHub
1. Pousser le repo sur GitHub
2. Aller sur https://vercel.com/new
3. Importer le repo
4. Vercel détectera automatiquement `vercel.json` à la racine

Voir `VERCEL_DEPLOY.md` pour les instructions détaillées.

## Structure de déploiement Vercel
```
public_vercel/
├── index.html              # Page principale (autonome)
└── static/
    ├── style.css           # Styles + fix display PC
    ├── i18n.js             # Traductions fr/en/mg
    ├── db.js               # localStorage + auth
    ├── utils.js            # Utilitaires
    ├── auth.js             # Auth PIN + mot de passe
    ├── views.js            # Vues / sections
    ├── ai.js               # Assistant IA local (MADA AI)
    └── app.js              # Application principale
vercel.json                 # Configuration de déploiement
```

## Commandes utiles
```bash
npm run build                          # Build pour Cloudflare Pages (dev sandbox)
pm2 start ecosystem.config.cjs         # Démarrer le serveur en sandbox
pm2 logs webapp --nostream             # Voir les logs
pm2 restart webapp                     # Redémarrer après modifs
fuser -k 3000/tcp                      # Libérer le port 3000
```

## Plateforme de déploiement
- **Vercel** (cible production) : ✅ Configuration prête (`vercel.json` + `public_vercel/`)
- **Cloudflare Pages** (dev sandbox) : ✅ Actif
- **Dernière mise à jour** : 2026-05-14
