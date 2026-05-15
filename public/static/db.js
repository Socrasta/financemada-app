/* ===== MADA FINANCE — Couche stockage local ===== */
(function (global) {
  'use strict';

  const DB_KEY = 'mada_finance_db_v2';

  // Palettes de couleurs disponibles pour les budgets (pastilles rondes — ordre identique à la maquette)
  const BUDGET_PALETTES = {
    amber:    { name: 'Ambre',     colors: ['#fbbf24', '#f59e0b', '#d97706', '#b45309'] },
    teal:     { name: 'Turquoise', colors: ['#2dd4bf', '#14b8a6', '#0d9488', '#0f766e'] },
    coral:    { name: 'Corail',    colors: ['#fb7185', '#f43f5e', '#e11d48', '#be123c'] },
    blue:     { name: 'Bleu',      colors: ['#3b82f6', '#2563eb', '#1d4ed8', '#1e40af'] },
    violet:   { name: 'Violet',    colors: ['#a78bfa', '#8b5cf6', '#7c3aed', '#6d28d9'] },
    fuchsia:  { name: 'Fuchsia',   colors: ['#f472b6', '#ec4899', '#db2777', '#be185d'] },
    cyan:     { name: 'Cyan',      colors: ['#22d3ee', '#06b6d4', '#0891b2', '#0e7490'] },
    orange:   { name: 'Orange',    colors: ['#fb923c', '#f97316', '#ea580c', '#c2410c'] },
    emerald:  { name: 'Émeraude',  colors: ['#34d399', '#10b981', '#059669', '#047857'] },
    lime:     { name: 'Lime',      colors: ['#a3e635', '#84cc16', '#65a30d', '#4d7c0f'] },
    madagascar:{ name: 'Madagascar',colors: ['#fc3d32', '#007e3a', '#ffffff', '#0a1429'] }
  };

  // Hash simple (non-cryptographique, suffisant pour stockage local)
  function simpleHash(str) {
    if (!str) return '';
    let h = 0;
    const s = 'mada_finance_salt_' + str;
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return 'h_' + Math.abs(h).toString(36) + '_' + s.length.toString(36);
  }

  const DEFAULT_DB = {
    version: 2,
    activeUserId: null,
    sessionUserId: null, // utilisateur connecté
    users: [],
    settings: {
      currency: 'MGA',
      language: 'fr',
      theme: 'light',
      accent: 'default',
      appLogo: null,
      aiEnabled: true,
      taxRate: 20,
      companyName: '',
      companyAddress: '',
      companyPhone: '',
      companyEmail: '',
      companyNIF: '',
      companyStat: '',
      authEnabled: true // l'authentification est activée par défaut
    },
    data: {} // data[userId] = { transactions, budgets, invoices, goals, journal, alerts, categories }
  };

  function ensureUserData(db, userId) {
    if (!db.data[userId]) {
      db.data[userId] = {
        transactions: [],
        budgets: [],
        invoices: [],
        goals: [],
        journal: [],
        alerts: [],
        categories: [
          { id: uid(), name: 'Ventes', type: 'income', color: '#16a34a', icon: 'fa-cash-register' },
          { id: uid(), name: 'Services', type: 'income', color: '#0d9488', icon: 'fa-briefcase' },
          { id: uid(), name: 'Alimentation', type: 'expense', color: '#f59e0b', icon: 'fa-utensils' },
          { id: uid(), name: 'Salaires', type: 'expense', color: '#dc2626', icon: 'fa-users' },
          { id: uid(), name: 'Achats', type: 'expense', color: '#ea580c', icon: 'fa-shopping-cart' },
          { id: uid(), name: 'Loyer', type: 'expense', color: '#9333ea', icon: 'fa-building' },
          { id: uid(), name: 'Transport', type: 'expense', color: '#0ea5e9', icon: 'fa-car' },
          { id: uid(), name: 'Utilités', type: 'expense', color: '#f59e0b', icon: 'fa-bolt' },
          { id: uid(), name: 'Marketing', type: 'expense', color: '#db2777', icon: 'fa-bullhorn' },
          { id: uid(), name: 'Divers', type: 'expense', color: '#64748b', icon: 'fa-ellipsis' }
        ]
      };
    }
    return db.data[userId];
  }

  function uid() {
    return 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_DB));
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, DEFAULT_DB, parsed);
      merged.settings = Object.assign({}, DEFAULT_DB.settings, parsed.settings || {});
      merged.data = parsed.data || {};
      merged.users = parsed.users || [];
      return merged;
    } catch (e) {
      console.error('DB load error', e);
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
  }

  function save(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      console.error('DB save error', e);
      return false;
    }
  }

  const DB = {
    state: null,
    BUDGET_PALETTES,

    init() {
      this.state = load();
      // Sécurité : toujours forcer la déconnexion au démarrage de l'app.
      // Si l'utilisateur ou l'administrateur a oublié de se déconnecter avant
      // de fermer l'application, la page de connexion s'affiche à la réouverture.
      this.state.sessionUserId = null;
      // Si aucun utilisateur, créer l'administrateur par défaut
      if (!this.state.users.length) {
        const admin = {
          id: uid(),
          name: 'Administrateur',
          role: 'Administrateur',
          isAdmin: true,
          email: '',
          avatar: null,
          pin: '1234',
          passwordHash: simpleHash('admin'),
          createdAt: new Date().toISOString()
        };
        this.state.users.push(admin);
        this.state.activeUserId = admin.id;
        ensureUserData(this.state, admin.id);
        save(this.state);
      } else {
        // Migration : assurer qu'au moins un admin existe
        const hasAdmin = this.state.users.some(u => u.isAdmin);
        if (!hasAdmin) {
          this.state.users[0].isAdmin = true;
          this.state.users[0].role = 'Administrateur';
        }
        // Migration : ajouter PIN/passwordHash par défaut si manquant
        this.state.users.forEach(u => {
          if (!u.pin) u.pin = '1234';
          if (!u.passwordHash) u.passwordHash = simpleHash(u.isAdmin ? 'admin' : 'user');
        });
        if (!this.state.activeUserId || !this.state.users.find(u => u.id === this.state.activeUserId)) {
          this.state.activeUserId = this.state.users[0].id;
        }
        save(this.state);
      }
      ensureUserData(this.state, this.state.activeUserId);
      // Migration : ajouter la catégorie "Alimentation" si elle n'existe pas
      Object.keys(this.state.data || {}).forEach(uid2 => {
        const ud = this.state.data[uid2];
        if (ud && Array.isArray(ud.categories)) {
          const has = ud.categories.some(c => (c.name || '').toLowerCase() === 'alimentation');
          if (!has) {
            ud.categories.unshift({ id: uid(), name: 'Alimentation', type: 'expense', color: '#f59e0b', icon: 'fa-utensils' });
          }
        }
      });
      save(this.state);
      return this.state;
    },
    persist() { save(this.state); },
    currentUser() { return this.state.users.find(u => u.id === this.state.activeUserId); },
    currentData() { return ensureUserData(this.state, this.state.activeUserId); },
    isAdmin() { const u = this.currentUser(); return u && u.isAdmin === true; },

    // ===== AUTHENTIFICATION =====
    hashPassword(pwd) { return simpleHash(pwd); },
    verifyCredentials(pin, password) {
      const user = this.state.users.find(u => u.pin === String(pin) && u.passwordHash === simpleHash(password));
      return user || null;
    },
    login(userId) {
      this.state.sessionUserId = userId;
      this.state.activeUserId = userId;
      ensureUserData(this.state, userId);
      this.persist();
    },
    logout() {
      this.state.sessionUserId = null;
      this.persist();
    },
    isLoggedIn() {
      if (!this.state.settings.authEnabled) return true;
      if (!this.state.sessionUserId) return false;
      return !!this.state.users.find(u => u.id === this.state.sessionUserId);
    },

    // Users
    addUser(u) {
      const user = Object.assign({
        id: uid(),
        createdAt: new Date().toISOString(),
        role: 'Utilisateur',
        isAdmin: false,
        avatar: null,
        pin: '0000',
        passwordHash: simpleHash('user')
      }, u);
      // Si pin et password sont passés en clair
      if (u.password) {
        user.passwordHash = simpleHash(u.password);
        delete user.password;
      }
      this.state.users.push(user);
      ensureUserData(this.state, user.id);
      this.persist();
      return user;
    },
    updateUser(id, patch) {
      const u = this.state.users.find(x => x.id === id);
      if (u) {
        if (patch.password) {
          patch.passwordHash = simpleHash(patch.password);
          delete patch.password;
        }
        Object.assign(u, patch);
        this.persist();
      }
      return u;
    },
    deleteUser(id) {
      const u = this.state.users.find(x => x.id === id);
      if (!u) return false;
      // Ne pas supprimer le dernier admin
      const admins = this.state.users.filter(x => x.isAdmin);
      if (u.isAdmin && admins.length <= 1) return false;
      if (this.state.users.length <= 1) return false;
      this.state.users = this.state.users.filter(x => x.id !== id);
      delete this.state.data[id];
      if (this.state.activeUserId === id) {
        this.state.activeUserId = this.state.users[0].id;
      }
      if (this.state.sessionUserId === id) {
        this.state.sessionUserId = null;
      }
      this.persist();
      return true;
    },
    switchUser(id) {
      if (this.state.users.find(u => u.id === id)) {
        this.state.activeUserId = id;
        ensureUserData(this.state, id);
        this.persist();
        return true;
      }
      return false;
    },

    // Generic CRUD
    list(entity) {
      const d = this.currentData();
      return d[entity] || [];
    },
    add(entity, item) {
      const d = this.currentData();
      const obj = Object.assign({ id: uid(), createdAt: new Date().toISOString() }, item);
      d[entity].push(obj);
      this._journal('create', entity, obj);
      this.persist();
      return obj;
    },
    update(entity, id, patch) {
      const d = this.currentData();
      const it = d[entity].find(x => x.id === id);
      if (it) {
        Object.assign(it, patch, { updatedAt: new Date().toISOString() });
        this._journal('update', entity, it);
        this.persist();
      }
      return it;
    },
    remove(entity, id) {
      const d = this.currentData();
      const it = d[entity].find(x => x.id === id);
      d[entity] = d[entity].filter(x => x.id !== id);
      if (it) this._journal('delete', entity, it);
      this.persist();
      return true;
    },
    get(entity, id) {
      return (this.currentData()[entity] || []).find(x => x.id === id);
    },

    _journal(action, entity, item) {
      const d = this.currentData();
      if (!d.journal) d.journal = [];
      if (entity === 'journal') return;
      d.journal.unshift({
        id: uid(),
        action,
        entity,
        itemId: item.id,
        summary: this._summary(entity, item),
        date: new Date().toISOString()
      });
      if (d.journal.length > 500) d.journal.length = 500;
    },
    _summary(entity, item) {
      if (entity === 'transactions') return `${item.type === 'income' ? 'Recette' : 'Dépense'} — ${item.description || ''} (${item.amount || 0})`;
      if (entity === 'invoices') return `Facture ${item.number || ''} — ${item.clientName || ''}`;
      if (entity === 'budgets') return `Budget ${item.category || ''} — ${item.limit || 0}`;
      if (entity === 'goals') return `Objectif ${item.name || ''} — ${item.target || 0}`;
      if (entity === 'alerts') return `Alerte: ${item.title || ''}`;
      if (entity === 'categories') return `Catégorie ${item.name || ''}`;
      return entity;
    },

    resetAll() {
      const fresh = JSON.parse(JSON.stringify(DEFAULT_DB));
      localStorage.setItem(DB_KEY, JSON.stringify(fresh));
      this.state = load();
      this.init();
    },
    resetCurrentUserData() {
      const id = this.state.activeUserId;
      delete this.state.data[id];
      ensureUserData(this.state, id);
      this.persist();
    },

    setSetting(key, value) {
      this.state.settings[key] = value;
      this.persist();
    },

    exportJSON() {
      return JSON.stringify(this.state, null, 2);
    },
    importJSON(jsonStr) {
      const obj = JSON.parse(jsonStr);
      if (!obj || !obj.users) throw new Error('Format invalide');
      this.state = Object.assign({}, DEFAULT_DB, obj);
      this.state.settings = Object.assign({}, DEFAULT_DB.settings, obj.settings || {});
      this.state.data = obj.data || {};
      this.state.users = obj.users || [];
      if (!this.state.users.find(u => u.id === this.state.activeUserId)) {
        this.state.activeUserId = this.state.users[0]?.id || null;
      }
      this.persist();
    },

    uid
  };

  global.DB = DB;
})(window);
