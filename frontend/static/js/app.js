(() => {
  'use strict';

  const i18n = window.UdyamI18n;
  const t = (k, p) => i18n.t(k, p);
  const tStatus = (s) => i18n.tStatus(s);
  const tRole = (r) => i18n.tRole(r);

  // =========================================================================
  // 1. ICONS & BRAND VISUALS
  // =========================================================================
  const LOGO_SVG = `
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="8" fill="#102A43"/>
      <path d="M8 16.5L18 10L28 16.5V26.5C28 27.05 27.55 27.5 27 27.5H9C8.45 27.5 8 27.05 8 26.5V16.5Z" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M13.5 27.5V20.5H22.5V27.5" stroke="#93C5FD" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="18" cy="10" r="2.2" fill="#0F766E" stroke="#FFFFFF" stroke-width="1.2"/>
      <circle cx="8" cy="16.5" r="2" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.2"/>
      <circle cx="28" cy="16.5" r="2" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.2"/>
    </svg>`;

  const ICONS = {
    dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    inventory: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    shared: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/></svg>',
    requests: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.17-2.83L3 3"/><path d="m15 9 6-6"/></svg>',
    warehouse: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect x="6" y="10" width="12" height="12"/></svg>',
    logistics: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
    procurement: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    reports: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
    bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    profile: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M9 8h1"/><path d="M9 12h1"/><path d="M9 16h1"/><path d="M14 8h1"/><path d="M14 12h1"/><path d="M14 16h1"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/></svg>',
    settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    lock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    sun: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    moon: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    grid: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    list: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>',
    doc: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>',
    printer: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3h12v6"/><rect x="6" y="14" width="12" height="8"/></svg>',
    globe: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    scan: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8v8"/><path d="M11 8v8"/><path d="M14 8v8"/><path d="M17 8v8"/></svg>',
    refresh: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>'
  };

  // =========================================================================
  // 2. APPLICATION STATE & API LAYER
  // =========================================================================
  const savedTheme = (() => {
    try { return localStorage.getItem('udyamsetu_theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  })();

  function applyThemeToDocument(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('udyamsetu_theme', theme); } catch {}
  }

  const initialCsrfMeta = document.querySelector('meta[name="csrf-token"]');
  const state = {
    view: 'hero', // 'hero' | 'auth' | 'app' | 'verify-email' | 'reset-password'
    csrfToken: initialCsrfMeta ? initialCsrfMeta.getAttribute('content') || '' : '',
    theme: savedTheme,
    loading: true,
    currentUser: null,
    currentScreen: 'dashboard',
    directory: [],
    inventory: [],
    marketplace: [],
    stockRequests: [],
    warehouses: [],
    warehouseRequests: [],
    transportOffers: [],
    transportBookings: [],
    procurementRequirements: [],
    procurementGroups: [],
    notifications: [],
    activities: [],
    documents: [],
    managedUsers: [],
    clusters: [],
    logisticsPartners: [],
    stats: {},
    ui: {
      authTab: 'login',
      authError: '',
      showLoginPw: false,
      showRegPw: false,
      showRegConfirmPw: false,
      rememberMe: true,
      forgotOpen: false,
      forgotSentEmail: '',
      forgotError: '',
      unverifiedEmail: '',
      verifyResentEmail: '',
      regPendingEmail: '',
      verifyStatus: 'loading',
      verifyError: '',
      resetToken: '',
      resetDone: false,
      resetError: '',
      showResetPw: false,
      showResetConfirmPw: false,
      pwChangeError: '',
      pwChangeSuccess: false,
      marketView: 'cards',
      sidebarOpen: false,
      globalSearch: '',
      userMenuOpen: false,
      activeModal: null,
      activeDrawer: null,
      stockRequestsTab: 'incoming',
      warehousesTab: 'listings',
      logisticsTab: 'bookings',
      reportsBusinessFilter: 'all',
      reportsRangeFilter: '30d',
      docSearch: '',
      docTypeFilter: 'all',
      docDateFilter: '',
      invSearch: '',
      invCategory: 'all',
      invStatus: 'all',
      invShareFilter: 'all',
      invOwner: 'all',
      sharedSearch: '',
      sharedCategory: 'all',
      sharedLocation: 'all',
      sharedMinQty: '',
      sharedSort: 'default',
      whLocation: 'all',
      whType: 'all',
      whMinCap: '',
      adminRoleFilter: 'all',
      adminSearch: '',
      guidedOpen: false,
      settings: {
        transferAlerts: true,
        warehouseAlerts: true,
        compactTables: false
      }
    }
  };

  applyThemeToDocument(state.theme);

  async function apiRequest(url, options = {}) {
    if (window.location.protocol === 'file:') {
      throw { errorCode: 'NETWORK', message: t('err.NETWORK') };
    }
    const method = (options.method || 'GET').toUpperCase();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && state.csrfToken) {
      headers['X-CSRF-Token'] = state.csrfToken;
    }
    const fetchOpts = {
      method,
      credentials: 'same-origin',
      headers
    };
    if (options.body !== undefined) {
      fetchOpts.body = JSON.stringify(options.body);
    }
    let res;
    try {
      res = await fetch(url, fetchOpts);
    } catch (_) {
      throw { errorCode: 'NETWORK', message: t('err.NETWORK') };
    }
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (data && data.csrfToken) {
      state.csrfToken = data.csrfToken;
    }
    if (!res.ok) {
      const code = data.errorCode || 'SERVER_ERROR';
      const msg = (code && t('err.' + code) !== 'err.' + code) ? t('err.' + code) : (data.error || t('err.NETWORK'));
      if (res.status === 401 && state.view === 'app') {
        stopBarcodeScanner();
        state.currentUser = null;
        state.view = 'auth';
        render();
      }
      throw { errorCode: code, message: msg, status: res.status };
    }
    return data;
  }

  function getUser(id) {
    if (!id) return null;
    if (state.currentUser && (state.currentUser.id === id || state.currentUser.orgId === id)) return state.currentUser;
    return state.directory.find(u => u.id === id || u.businessId === id || u.userId === id) || null;
  }

  function getOrgLabel(id, fallback = '—') {
    const u = getUser(id);
    return u ? (u.shortName || u.businessName) : fallback;
  }

  function getOrgFullName(id, fallback = '—') {
    const u = getUser(id);
    return u ? (u.businessName || u.shortName) : fallback;
  }

  function getCurrentUser() {
    return state.currentUser;
  }

  function getAllowedScreens(role) {
    return getNavItemsForRole(role).map(n => n.id);
  }

  function applyHashScreenGuard() {
    if (!state.currentUser) return;
    const hash = window.location.hash.replace(/^#/, '');
    const m = hash.match(/^screen=([a-z0-9-]+)$/i);
    const allowed = getAllowedScreens(state.currentUser.role);
    if (m) {
      const target = m[1];
      if (allowed.includes(target)) {
        state.currentScreen = target;
      } else {
        state.currentScreen = 'dashboard';
        window.history.replaceState(null, '', '#screen=dashboard');
        showToast(t('err.FORBIDDEN'), 'error');
      }
    } else if (!allowed.includes(state.currentScreen)) {
      state.currentScreen = 'dashboard';
    }
  }

  async function refreshBootstrap() {
    const data = await apiRequest('/api/bootstrap');
    state.currentUser = data.currentUser;
    state.directory = data.directory || [];
    state.inventory = data.inventory || [];
    state.marketplace = data.marketplace || [];
    state.stockRequests = data.stockRequests || [];
    state.warehouses = data.warehouses || [];
    state.warehouseRequests = data.warehouseRequests || [];
    state.transportOffers = data.transportOffers || [];
    state.transportBookings = data.transportBookings || [];
    state.procurementRequirements = data.procurementRequirements || [];
    state.procurementGroups = data.procurementGroups || [];
    state.notifications = data.notifications || [];
    state.activities = data.activities || [];
    state.documents = data.documents || [];
    state.managedUsers = data.managedUsers || [];
    state.clusters = data.clusters || [];
    state.logisticsPartners = data.logisticsPartners || [];
    state.stats = data.stats || {};
    hydrateCanonicalDocuments();
    applyHashScreenGuard();
  }

  async function bootApp() {
    document.title = t('page.title');
    if (window.location.protocol === 'file:') {
      state.loading = false;
      render();
      return;
    }
    try {
      const path = window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      const urlToken = params.get('token') || '';
      const me = await apiRequest('/api/auth?action=me');

      if (path === '/verify-email') {
        state.view = 'verify-email';
        state.ui.verifyStatus = 'loading';
        state.ui.verifyError = '';
        state.loading = false;
        render();
        if (!urlToken) {
          state.ui.verifyStatus = 'error';
          state.ui.verifyError = t('err.INVALID_OR_EXPIRED_TOKEN');
        } else {
          try {
            await apiRequest('/api/auth?action=verify_email', { method: 'POST', body: { token: urlToken } });
            state.ui.verifyStatus = 'success';
          } catch (err) {
            state.ui.verifyStatus = 'error';
            state.ui.verifyError = err.message || t('err.INVALID_OR_EXPIRED_TOKEN');
          }
          window.history.replaceState(null, '', '/verify-email');
        }
        render();
        return;
      }

      if (path === '/reset-password') {
        state.view = 'reset-password';
        state.ui.resetToken = urlToken;
        state.ui.resetDone = false;
        state.ui.resetError = urlToken ? '' : t('err.INVALID_OR_EXPIRED_TOKEN');
        if (urlToken) window.history.replaceState(null, '', '/reset-password');
        state.loading = false;
        render();
        return;
      }

      if (me.user) {
        if (me.user.preferredLang) {
          i18n.setLanguage(me.user.preferredLang, false);
          document.title = t('page.title');
        }
        await refreshBootstrap();
        state.view = 'app';
      } else {
        state.view = window.location.hash === '#auth' ? 'auth' : 'hero';
      }
    } catch (_) {
      state.view = 'hero';
    } finally {
      state.loading = false;
      render();
    }
  }

  // =========================================================================
  // 3. FORMATTING & PURE CLIENT-SIDE A4 PDF GENERATOR
  // =========================================================================
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatDateIN(val) {
    if (!val) return 'Not specified';
    const s = String(val).trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}${m[4] ? ' ' + m[4] : ''}`;
    return s;
  }

  function formatNumIN(num) {
    if (num === null || num === undefined || num === '' || Number.isNaN(Number(num))) return '0';
    return Number(num).toLocaleString('en-IN');
  }

  function formatINR(num, showDecimals = true) {
    if (num === null || num === undefined || num === '' || Number.isNaN(Number(num))) return 'Not specified';
    const n = Number(num);
    return '₹ ' + n.toLocaleString('en-IN', showDecimals ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
  }

  function getStockStatus(item) {
    if (item.qty <= 0) return 'Out of Stock';
    if (item.qty < item.minLevel) return 'Low Stock';
    if (item.isShared && item.sharedQty > 0) return 'Surplus';
    return 'In Stock';
  }

  function getReservedQtyForItem(itemId) {
    if (typeof itemId === 'object' && itemId && itemId.reservedQty !== undefined) {
      return Number(itemId.reservedQty || 0);
    }
    const found = state.inventory.find(i => i.id === itemId) || state.marketplace.find(i => i.id === itemId);
    if (found && found.reservedQty !== undefined) return Number(found.reservedQty || 0);
    return state.stockRequests
      .filter(r => r.itemId === itemId && ['Approved', 'Ready for Pickup', 'In Transit'].includes(r.status))
      .reduce((sum, r) => sum + Number(r.qty || 0), 0);
  }

  function getAvailableSurplus(item) {
    if (!item.isShared || item.sharedQty <= 0) return 0;
    if (item.availableSurplus !== undefined) return Number(item.availableSurplus);
    return Math.max(0, item.sharedQty - getReservedQtyForItem(item.id));
  }

  function getListingAvailability(item) {
    const reserved = getReservedQtyForItem(item.id);
    const avail = getAvailableSurplus(item);
    if (avail === 0 && reserved > 0) return 'Reserved';
    if (reserved > 0 && avail > 0) return 'Partially Reserved';
    return 'Available';
  }

  function normalizeMaterialKey(name) {
    const cleaned = String(name || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9\s]/g, ' ').trim();
    return cleaned.split(/\s+/).filter(Boolean).slice(0, 2).join(' ');
  }

  // PDF 1.4 Generator (preserved from original codebase, updated to UdyamSetu)
  function pdfSafeText(str) {
    return String(str == null ? '' : str)
      .replace(/₹\s*/g, 'INR ')
      .replace(/→|←/g, ' -> ')
      .replace(/[–—]/g, '-')
      .replace(/[·•]/g, '|')
      .replace(/…/g, '...')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function measurePdfTextWidth(raw, fontSize, isBold = false) {
    const s = String(raw || '').replace(/₹\s*/g, 'INR ').replace(/[^\x20-\x7E]/g, ' ');
    const scale = fontSize / 1000;
    let w = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c >= 48 && c <= 57) w += 556;
      else if (c === 32 || c === 44 || c === 46 || c === 58 || c === 47) w += 278;
      else if (c === 73 || c === 105 || c === 108 || c === 116) w += isBold ? 310 : 260;
      else if (c === 77 || c === 87 || c === 109 || c === 119) w += isBold ? 830 : 760;
      else if (c >= 65 && c <= 90) w += isBold ? 690 : 640;
      else w += isBold ? 560 : 510;
    }
    return w * scale;
  }

  function wrapPdfText(str, maxWidth, fontSize, isBold = false) {
    const clean = String(str == null ? '' : str)
      .replace(/₹\s*/g, 'INR ').replace(/→|←/g, ' -> ').replace(/[–—]/g, '-').replace(/[·•]/g, '|').replace(/[^\x20-\x7E]/g, ' ').trim();
    if (!clean) return [''];
    const words = clean.split(/\s+/);
    const lines = [];
    let cur = '';
    words.forEach(w => {
      const test = cur ? cur + ' ' + w : w;
      if (measurePdfTextWidth(test, fontSize, isBold) <= maxWidth) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = w;
      }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function buildPdfBlob(doc) {
    const PAGE_W = 595.28, PAGE_H = 841.89, MARGIN = 38;
    const CONTENT_W = PAGE_W - MARGIN * 2;
    const pages = [];
    let cmds = [];
    let y = PAGE_H - 40;

    function startPage(isFirst) {
      if (cmds.length) pages.push(cmds);
      cmds = [];
      if (isFirst) {
        cmds.push('0.059 0.153 0.267 rg');
        cmds.push(`0 ${PAGE_H - 72} ${PAGE_W} 72 re f`);
        cmds.push('0.059 0.463 0.431 rg');
        cmds.push(`0 ${PAGE_H - 75} ${PAGE_W} 3 re f`);
        cmds.push('1 1 1 rg');
        cmds.push(`BT /F2 14 Tf ${MARGIN} ${PAGE_H - 30} Td (${pdfSafeText(doc.issuer.name)}) Tj ET`);
        cmds.push('0.80 0.86 0.94 rg');
        cmds.push(`BT /F1 8.5 Tf ${MARGIN} ${PAGE_H - 44} Td (${pdfSafeText(doc.issuer.location + (doc.issuer.contact ? ' | ' + doc.issuer.contact : ''))}) Tj ET`);
        const titleW = measurePdfTextWidth(doc.title, 12.5, true);
        cmds.push('1 1 1 rg');
        cmds.push(`BT /F2 12.5 Tf ${PAGE_W - MARGIN - titleW} ${PAGE_H - 30} Td (${pdfSafeText(doc.title)}) Tj ET`);
        const refText = `Ref: ${doc.docNumber} | Date: ${formatDateIN(doc.issueDate)}`;
        const refW = measurePdfTextWidth(refText, 8.5, false);
        cmds.push('0.80 0.86 0.94 rg');
        cmds.push(`BT /F1 8.5 Tf ${PAGE_W - MARGIN - refW} ${PAGE_H - 44} Td (${pdfSafeText(refText)}) Tj ET`);
        cmds.push('0.945 0.961 0.976 rg');
        cmds.push(`0 ${PAGE_H - 96} ${PAGE_W} 21 re f`);
        cmds.push('0.28 0.33 0.41 rg');
        cmds.push(`BT /F2 8 Tf ${MARGIN} ${PAGE_H - 89} Td (UDYAMSETU MSME COLLABORATIVE EXCHANGE RECORD) Tj ET`);
        const stText = `Status: ${doc.status}`;
        const stW = measurePdfTextWidth(stText, 8, true);
        cmds.push(`BT /F2 8 Tf ${PAGE_W - MARGIN - stW} ${PAGE_H - 89} Td (${pdfSafeText(stText)}) Tj ET`);
        y = PAGE_H - 114;
      } else {
        cmds.push('0.059 0.153 0.267 rg');
        cmds.push(`0 ${PAGE_H - 38} ${PAGE_W} 38 re f`);
        cmds.push('1 1 1 rg');
        cmds.push(`BT /F2 10 Tf ${MARGIN} ${PAGE_H - 24} Td (${pdfSafeText(doc.issuer.name + ' - ' + doc.title + ' (' + doc.docNumber + ')')}) Tj ET`);
        y = PAGE_H - 56;
      }
    }

    function ensureSpace(h) {
      if (y - h < 58) { startPage(false); return true; }
      return false;
    }

    function drawText(text, x, yPos, size = 9.5, bold = false, rgb = '0.09 0.17 0.30') {
      cmds.push(`${rgb} rg`);
      cmds.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(2)} ${yPos.toFixed(2)} Td (${pdfSafeText(text)}) Tj ET`);
    }

    function drawSectionHeader(title) {
      ensureSpace(28);
      drawText(title, MARGIN, y, 10.5, true, '0.059 0.153 0.267');
      y -= 5;
      cmds.push('0.059 0.153 0.267 RG 1.2 w');
      cmds.push(`${MARGIN} ${y.toFixed(2)} m ${PAGE_W - MARGIN} ${y.toFixed(2)} l S`);
      y -= 13;
    }

    function drawTable(columns, rows) {
      const padX = 6, lineH = 11.5;
      const totalRatio = columns.reduce((s, c) => s + (c.w || 1), 0);
      const colWidths = columns.map(c => ((c.w || 1) / totalRatio) * CONTENT_W);

      function drawHead() {
        ensureSpace(24);
        cmds.push('0.933 0.949 0.969 rg');
        cmds.push(`${MARGIN} ${(y - 18).toFixed(2)} ${CONTENT_W} 18 re f`);
        cmds.push('0.796 0.835 0.882 RG 0.6 w');
        cmds.push(`${MARGIN} ${(y - 18).toFixed(2)} ${CONTENT_W} 18 re S`);
        let cx = MARGIN;
        columns.forEach((col, i) => {
          const cw = colWidths[i];
          if (col.align === 'right') {
            const tw = measurePdfTextWidth(col.label, 8.5, true);
            drawText(col.label, cx + cw - padX - tw, y - 12.5, 8.5, true, '0.059 0.153 0.267');
          } else {
            drawText(col.label, cx + padX, y - 12.5, 8.5, true, '0.059 0.153 0.267');
          }
          cx += cw;
        });
        y -= 18;
      }

      drawHead();
      rows.forEach(row => {
        const wrappedCells = columns.map((col, i) => wrapPdfText(row[i] != null ? String(row[i]) : '-', colWidths[i] - padX * 2, 8.5, false));
        const maxLines = Math.max(1, ...wrappedCells.map(c => c.length));
        const rowH = maxLines * lineH + 8;
        if (ensureSpace(rowH + 4)) drawHead();
        cmds.push('0.86 0.89 0.93 RG 0.5 w');
        cmds.push(`${MARGIN} ${(y - rowH).toFixed(2)} ${CONTENT_W} ${rowH.toFixed(2)} re S`);
        let cx = MARGIN;
        columns.forEach((col, i) => {
          const cw = colWidths[i];
          if (i > 0) cmds.push(`${cx.toFixed(2)} ${y.toFixed(2)} m ${cx.toFixed(2)} ${(y - rowH).toFixed(2)} l S`);
          wrappedCells[i].forEach((ln, lIdx) => {
            const ly = y - 12 - lIdx * lineH;
            if (col.align === 'right') {
              const tw = measurePdfTextWidth(ln, 8.5, false);
              drawText(ln, cx + cw - padX - tw, ly, 8.5, false);
            } else {
              drawText(ln, cx + padX, ly, 8.5, false);
            }
          });
          cx += cw;
        });
        y -= rowH;
      });
      y -= 12;
    }

    startPage(true);
    const boxW = (CONTENT_W - 14) / 2;
    const issuerLines = [doc.issuer.name, doc.issuer.location || 'Not specified', doc.issuer.contact || 'Not specified'];
    const recLines = [doc.recipient.name, doc.recipient.location || 'Not specified', doc.recipient.contact || 'Not specified'];
    const boxH = 66;
    ensureSpace(boxH + 12);
    [0, 1].forEach(idx => {
      const bx = MARGIN + idx * (boxW + 14);
      cmds.push('0.973 0.980 0.988 rg');
      cmds.push(`${bx.toFixed(2)} ${(y - boxH).toFixed(2)} ${boxW.toFixed(2)} ${boxH} re f`);
      cmds.push('0.863 0.890 0.925 RG 0.6 w');
      cmds.push(`${bx.toFixed(2)} ${(y - boxH).toFixed(2)} ${boxW.toFixed(2)} ${boxH} re S`);
      drawText(idx === 0 ? (doc.issuerLabel || 'ISSUED BY') : (doc.recipientLabel || 'ISSUED TO'), bx + 10, y - 14, 8, true, '0.059 0.463 0.431');
      const lines = idx === 0 ? issuerLines : recLines;
      drawText(lines[0], bx + 10, y - 28, 9.5, true);
      drawText(wrapPdfText(lines[1], boxW - 20, 8.5)[0], bx + 10, y - 41, 8.5, false, '0.28 0.33 0.41');
      drawText(wrapPdfText(lines[2], boxW - 20, 8)[0], bx + 10, y - 54, 8, false, '0.39 0.45 0.55');
    });
    y -= (boxH + 14);

    const metaItems = doc.meta || [];
    if (metaItems.length) {
      ensureSpace(44);
      const mw = CONTENT_W / metaItems.length;
      cmds.push('0.863 0.890 0.925 RG 0.6 w');
      cmds.push(`${MARGIN} ${(y - 34).toFixed(2)} ${CONTENT_W} 34 re S`);
      metaItems.forEach((m, idx) => {
        const mx = MARGIN + idx * mw;
        if (idx > 0) cmds.push(`${mx.toFixed(2)} ${y.toFixed(2)} m ${mx.toFixed(2)} ${(y - 34).toFixed(2)} l S`);
        drawText(m.label, mx + 8, y - 12, 7.5, false, '0.39 0.45 0.55');
        drawText(wrapPdfText(m.value, mw - 14, 9, true)[0], mx + 8, y - 25, 9, true, '0.059 0.153 0.267');
      });
      y -= 46;
    }

    (doc.sections || []).forEach(sec => {
      drawSectionHeader(sec.title);
      if (sec.type === 'table') drawTable(sec.columns, sec.rows);
      else if (sec.type === 'kv') {
        drawTable([{ label: 'Field', w: 1.3 }, { label: 'Details', w: 2.7 }], (sec.items || []).map(it => [it.label, it.value]));
      }
    });

    if (doc.totals && doc.totals.length) {
      const boxTotH = doc.totals.length * 19 + 8;
      ensureSpace(boxTotH + 10);
      const tw = 250, tx = PAGE_W - MARGIN - tw;
      doc.totals.forEach((tot, idx) => {
        const isLast = idx === doc.totals.length - 1;
        const rowTop = y - idx * 19;
        cmds.push(isLast ? '0.059 0.153 0.267 rg' : '0.973 0.980 0.988 rg');
        cmds.push(`${tx} ${(rowTop - 19).toFixed(2)} ${tw} 19 re f`);
        cmds.push('0.796 0.835 0.882 RG 0.5 w');
        cmds.push(`${tx} ${(rowTop - 19).toFixed(2)} ${tw} 19 re S`);
        const fg = isLast ? '1 1 1' : '0.09 0.17 0.30';
        drawText(tot.label, tx + 8, rowTop - 13, 8.5, isLast, fg);
        const vw = measurePdfTextWidth(tot.value, 8.5, true);
        drawText(tot.value, tx + tw - 8 - vw, rowTop - 13, 8.5, true, fg);
      });
      y -= (boxTotH + 8);
    }

    if (doc.acknowledgement) {
      ensureSpace(64);
      drawSectionHeader('Receiver Acknowledgement');
      cmds.push('0.973 0.980 0.988 rg');
      cmds.push(`${MARGIN} ${(y - 44).toFixed(2)} ${CONTENT_W} 44 re f`);
      cmds.push('0.60 0.65 0.72 RG 0.6 w [3 3] 0 d');
      cmds.push(`${MARGIN} ${(y - 44).toFixed(2)} ${CONTENT_W} 44 re S`);
      cmds.push('[] 0 d');
      wrapPdfText(doc.acknowledgement, CONTENT_W - 20, 8.5).slice(0, 3).forEach((ln, idx) => drawText(ln, MARGIN + 10, y - 14 - idx * 12, 8.5, idx === 0));
      y -= 56;
    }

    if (doc.notes) {
      const nLines = wrapPdfText(doc.notes, CONTENT_W - 12, 8.5);
      ensureSpace(nLines.length * 12 + 30);
      drawSectionHeader('Notes & Terms');
      nLines.forEach(ln => { ensureSpace(16); drawText(ln, MARGIN, y, 8.5, false, '0.28 0.33 0.41'); y -= 12; });
    }

    pages.push(cmds);
    const totalPages = pages.length;
    pages.forEach((pCmds, idx) => {
      pCmds.push('0.796 0.835 0.882 RG 0.6 w');
      pCmds.push(`${MARGIN} 42 m ${PAGE_W - MARGIN} 42 l S`);
      pCmds.push('0.39 0.45 0.55 rg');
      pCmds.push(`BT /F1 8 Tf ${MARGIN} 28 Td (UdyamSetu MSME Collaborative Record) Tj ET`);
      const pgLabel = `Page ${idx + 1} of ${totalPages}`;
      const pgW = measurePdfTextWidth(pgLabel, 8, false);
      pCmds.push(`BT /F1 8 Tf ${((PAGE_W - pgW) / 2).toFixed(2)} 28 Td (${pgLabel}) Tj ET`);
      const noteLabel = 'Generated from persistent cluster ledger.';
      const nw = measurePdfTextWidth(noteLabel, 8, false);
      pCmds.push(`BT /F1 8 Tf ${(PAGE_W - MARGIN - nw).toFixed(2)} 28 Td (${noteLabel}) Tj ET`);
    });

    const objects = [];
    const pageObjIds = [];
    const catalogId = 1, pagesId = 2, fontRegId = 3, fontBoldId = 4;
    let nextObjId = 5;
    pages.forEach(() => pageObjIds.push({ pageId: nextObjId++, contentId: nextObjId++ }));
    objects[catalogId] = `${catalogId} 0 obj\n<< /Type /Catalog /Pages ${pagesId} 0 R >>\nendobj\n`;
    objects[pagesId] = `${pagesId} 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(p => p.pageId + ' 0 R').join(' ')}] /Count ${totalPages} >>\nendobj\n`;
    objects[fontRegId] = `${fontRegId} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`;
    objects[fontBoldId] = `${fontBoldId} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`;
    pages.forEach((pCmds, idx) => {
      const { pageId, contentId } = pageObjIds[idx];
      const streamStr = pCmds.join('\n') + '\n';
      objects[pageId] = `${pageId} 0 obj\n<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontRegId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`;
      objects[contentId] = `${contentId} 0 obj\n<< /Length ${streamStr.length} >>\nstream\n${streamStr}endstream\nendobj\n`;
    });

    const encoder = new TextEncoder();
    const chunks = [];
    let byteLen = 0;
    const headerBytes = encoder.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    chunks.push(headerBytes);
    byteLen += headerBytes.length;
    const offsets = [0];
    for (let i = 1; i < objects.length; i++) {
      offsets[i] = byteLen;
      const b = encoder.encode(objects[i]);
      chunks.push(b);
      byteLen += b.length;
    }
    const xrefStart = byteLen;
    let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < objects.length; i++) {
      xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    chunks.push(encoder.encode(xref + `trailer\n<< /Size ${objects.length} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`));
    return new Blob(chunks, { type: 'application/pdf' });
  }

  function downloadDocumentPdf(doc) {
    if (!doc) return;
    const blob = buildPdfBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.docNumber}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`${doc.docNumber}.pdf`, 'success');
  }

  function printDocument(doc) {
    if (!doc) return;
    const pr = document.getElementById('print-root');
    if (!pr) return;
    pr.innerHTML = renderDocumentSheetHtml(doc);
    window.print();
  }

  // =========================================================================
  // 4. DOCUMENT GENERATION ENGINE
  // =========================================================================
  const DOC_TYPE_LABELS = {
    WH_ALLOCATION: 'Warehouse Allocation',
    STOCK_TRANSFER: 'Stock Transfer Confirmation',
    GOODS_DELIVERY: 'Goods Delivery Note',
    TRANSPORT_BOOKING: 'Transport Booking Confirmation',
    TRANSPORT_DELIVERY: 'Transport Delivery Receipt',
    PROCUREMENT_CONFIRM: 'Procurement Confirmation',
    INVENTORY_REPORT: 'Inventory Stock Report',
    BUSINESS_REPORT: 'Business Activity Report'
  };

  function partyInfo(userId, fallbackName = 'Not specified') {
    const u = getUser(userId);
    if (!u) return { name: fallbackName, location: 'Not specified', contact: 'Not specified' };
    return { name: u.businessName, location: `${u.location}${u.category ? ' · ' + u.category : ''}`, contact: u.contact || 'Not specified' };
  }

  function computeDaysBetween(fromStr, toStr) {
    if (!fromStr || !toStr) return null;
    const d1 = new Date(fromStr + 'T00:00:00'), d2 = new Date(toStr + 'T00:00:00');
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;
    const diff = Math.round((d2 - d1) / 86400000) + 1;
    return diff > 0 ? diff : null;
  }

  function parseWarehousePrice(priceStr, qty, unit) {
    if (!priceStr || /contact/i.test(priceStr)) {
      return { rateText: priceStr || 'Not specified', monthlyCharge: null, note: 'Charges are negotiated separately.' };
    }
    const m = priceStr.match(/INR\s*([\d,.]+)/i);
    if (m) {
      const rate = Number(m[1].replace(/,/g, ''));
      if (!Number.isNaN(rate) && rate > 0) {
        return { rateText: priceStr.replace(/INR\s*/i, '₹ '), monthlyCharge: rate * Number(qty || 0), note: `Calculated from listed rate (${priceStr}) × ${formatNumIN(qty)} ${unit}.` };
      }
    }
    return { rateText: priceStr, monthlyCharge: null, note: 'Standard warehouse tariff.' };
  }

  function buildDocumentFromTransaction(docType, txId) {
    const todayIso = new Date().toISOString().slice(0, 10);

    if (docType === 'WH_ALLOCATION') {
      const wr = state.warehouseRequests.find(w => w.id === txId);
      const space = wr ? state.warehouses.find(s => s.id === wr.spaceId) : null;
      if (!wr || !space || wr.status !== 'Confirmed') return null;
      const days = computeDaysBetween(wr.fromDate, wr.toDate);
      const pricing = parseWarehousePrice(space.price, wr.neededCapacity, space.unit);
      const totals = pricing.monthlyCharge !== null
        ? [{ label: 'Estimated Monthly Charge', value: formatINR(pricing.monthlyCharge) }, { label: 'Estimated Monthly Payable', value: formatINR(pricing.monthlyCharge) }]
        : [{ label: 'Storage Charges', value: 'As agreed' }];
      const parties = [space.ownerId, space.managerId, wr.requesterId].filter(Boolean);
      return {
        id: `DOC-WHA-${wr.id}`, docNumber: `US-WHA-${wr.id}`, type: 'WH_ALLOCATION',
        title: 'Warehouse Space Allocation Confirmation', txType: 'warehouseRequest', txId: wr.id,
        issueDate: todayIso, status: wr.status, issuerLabel: 'WAREHOUSE FACILITY', recipientLabel: 'ALLOCATED MSME',
        issuer: { name: space.name, location: space.location, contact: getOrgFullName(space.managerId || space.ownerId, space.name) },
        recipient: partyInfo(wr.requesterId), allowedParties: parties, scopeRole: 'bilateral',
        meta: [{ label: 'Allocation Ref', value: wr.id }, { label: 'Facility ID', value: space.id }, { label: 'Storage Type', value: space.storageType }, { label: 'Status', value: wr.status }],
        sections: [{
          title: 'Allocated Storage Facility & Capacity', type: 'table',
          columns: [{ label: 'Facility & Location', w: 2.2 }, { label: 'Storage Period', w: 1.5 }, { label: 'Rate', w: 1.3 }, { label: 'Allocated Capacity', w: 1.1, align: 'right' }],
          rows: [[`${space.name} (${space.location})`, `${formatDateIN(wr.fromDate)} to ${formatDateIN(wr.toDate)}${days ? ` (${days} days)` : ''}`, pricing.rateText, `${formatNumIN(wr.neededCapacity)} ${space.unit}`]]
        }],
        totals, notes: `${pricing.note} ${wr.notes || ''}`
      };
    }

    if (docType === 'STOCK_TRANSFER') {
      const sr = state.stockRequests.find(r => r.id === txId);
      if (!sr || ['Pending', 'Rejected', 'Cancelled'].includes(sr.status)) return null;
      const item = state.inventory.find(i => i.id === sr.itemId) || state.marketplace.find(i => i.id === sr.itemId);
      const accEntry = (sr.history || []).find(h => h.status === 'Approved' || h.status === 'Accepted');
      const accDate = accEntry ? accEntry.at.slice(0, 10) : (sr.createdAt ? sr.createdAt.slice(0, 10) : todayIso);
      const requester = getUser(sr.requesterId);
      return {
        id: `DOC-STC-${sr.id}`, docNumber: `US-STC-${sr.id}`, type: 'STOCK_TRANSFER',
        title: 'Stock Transfer Confirmation', txType: 'stockRequest', txId: sr.id,
        issueDate: accDate, status: sr.status, issuerLabel: 'SENDING MSME (PROVIDER)', recipientLabel: 'RECEIVING MSME (REQUESTER)',
        issuer: partyInfo(sr.providerId), recipient: partyInfo(sr.requesterId), allowedParties: [sr.providerId, sr.requesterId], scopeRole: 'bilateral',
        meta: [{ label: 'Transfer Ref', value: sr.id }, { label: 'Approved Date', value: formatDateIN(accDate) }, { label: 'Required Date', value: formatDateIN(sr.requiredDate) }, { label: 'Status', value: sr.status }],
        sections: [
          {
            title: 'Reserved Stock Item Details', type: 'table',
            columns: [{ label: 'SKU / Ref', w: 0.9 }, { label: 'Item & Description', w: 2.3 }, { label: 'Qty & Unit', w: 1.1, align: 'right' }],
            rows: [[sr.itemId, `${sr.product}${item ? ` (${item.category})` : ''}`, `${formatNumIN(sr.qty)} ${sr.unit}`]]
          },
          {
            title: 'Pickup & Delivery Coordination', type: 'kv',
            items: [
              { label: 'Pickup Location', value: sr.pickupLocation || 'Not specified' },
              { label: 'Delivery Destination', value: requester ? `${requester.businessName}, ${requester.location}` : 'Not specified' },
              { label: 'Linked Transport Booking', value: sr.linkedTransportId || 'Not booked yet' }
            ]
          }
        ],
        totals: [{ label: 'Total Quantity Reserved', value: `${formatNumIN(sr.qty)} ${sr.unit}` }],
        notes: `Stock reserved from provider shared inventory. ${sr.message || ''}`
      };
    }

    if (docType === 'GOODS_DELIVERY') {
      const sr = state.stockRequests.find(r => r.id === txId);
      if (!sr || !['Completed', 'Delivered'].includes(sr.status)) return null;
      const delEntry = (sr.history || []).find(h => h.status === 'Completed' || h.status === 'Delivered');
      const delDate = delEntry ? delEntry.at.slice(0, 10) : todayIso;
      const requester = getUser(sr.requesterId);
      const tb = sr.linkedTransportId ? state.transportBookings.find(t => t.id === sr.linkedTransportId) : null;
      return {
        id: `DOC-GDN-${sr.id}`, docNumber: `US-GDN-${sr.id}`, type: 'GOODS_DELIVERY',
        title: 'Goods Delivery Note & Acknowledgement', txType: 'stockRequest', txId: sr.id,
        issueDate: delDate, status: 'Completed', issuerLabel: 'DISPATCHING MSME', recipientLabel: 'RECEIVING MSME',
        issuer: partyInfo(sr.providerId), recipient: partyInfo(sr.requesterId), allowedParties: [sr.providerId, sr.requesterId], scopeRole: 'bilateral',
        meta: [{ label: 'Transfer Ref', value: sr.id }, { label: 'Completion Date', value: formatDateIN(delDate) }, { label: 'Transport Ref', value: sr.linkedTransportId || 'Direct' }, { label: 'Status', value: 'Completed' }],
        sections: [{
          title: 'Delivered Goods Schedule', type: 'table',
          columns: [{ label: 'SKU / Ref', w: 0.9 }, { label: 'Item Description', w: 2.3 }, { label: 'Origin', w: 1.5 }, { label: 'Delivered Qty', w: 1.1, align: 'right' }],
          rows: [[sr.itemId, sr.product, sr.pickupLocation || 'Not specified', `${formatNumIN(sr.qty)} ${sr.unit}`]]
        }],
        acknowledgement: `Confirmed received by ${requester ? requester.businessName : 'Receiving MSME'} on ${formatDateIN(delDate)}. ${formatNumIN(sr.qty)} ${sr.unit} of ${sr.product} transferred between ledgers${tb ? ` via ${getOrgFullName(tb.providerId)}` : ''}.`,
        notes: 'Official UdyamSetu transfer completion record.'
      };
    }

    if (docType === 'TRANSPORT_BOOKING') {
      const tb = state.transportBookings.find(t => t.id === txId);
      if (!tb || ['Requested', 'Rejected'].includes(tb.status)) return null;
      const parties = [...new Set([tb.providerId, tb.requesterId, ...(tb.participants || []).map(p => p.msmeId)])];
      return {
        id: `DOC-TBC-${tb.id}`, docNumber: `US-TBC-${tb.id}`, type: 'TRANSPORT_BOOKING',
        title: 'Transport Booking Confirmation', txType: 'transportBooking', txId: tb.id,
        issueDate: tb.date || todayIso, status: tb.status, issuerLabel: 'LOGISTICS PARTNER', recipientLabel: 'BOOKING MSME',
        issuer: partyInfo(tb.providerId), recipient: partyInfo(tb.requesterId), allowedParties: parties, scopeRole: 'transport',
        meta: [{ label: 'Booking Ref', value: tb.id }, { label: 'Scheduled Date', value: formatDateIN(tb.date) }, { label: 'Pool Mode', value: tb.isSharedPool ? 'Shared Pool' : 'Dedicated' }, { label: 'Status', value: tb.status }],
        sections: [{
          title: 'Allocated Consignment & Load Breakdown', type: 'table',
          columns: [{ label: 'Participating MSME', w: 1.8 }, { label: 'Cargo Note', w: 2.3 }, { label: 'Load Weight', w: 1.1, align: 'right' }],
          rows: (tb.participants || []).map(p => [getOrgFullName(p.msmeId), p.note || 'Cluster cargo', `${formatNumIN(p.loadQty)} ${tb.unit}`])
        }],
        totals: [{ label: 'Total Booked Load', value: `${formatNumIN(tb.usedCapacity)} ${tb.unit}` }, { label: 'Vehicle Capacity', value: `${formatNumIN(tb.totalCapacity)} ${tb.unit}` }],
        notes: tb.notes || 'Confirmed by logistics partner.'
      };
    }

    if (docType === 'TRANSPORT_DELIVERY') {
      const tb = state.transportBookings.find(t => t.id === txId);
      if (!tb || tb.status !== 'Delivered') return null;
      const parties = [...new Set([tb.providerId, tb.requesterId, ...(tb.participants || []).map(p => p.msmeId)])];
      return {
        id: `DOC-TDR-${tb.id}`, docNumber: `US-TDR-${tb.id}`, type: 'TRANSPORT_DELIVERY',
        title: 'Transport Delivery Receipt', txType: 'transportBooking', txId: tb.id,
        issueDate: tb.date || todayIso, status: 'Delivered', issuerLabel: 'LOGISTICS PARTNER', recipientLabel: 'PRIMARY CONSIGNEE',
        issuer: partyInfo(tb.providerId), recipient: partyInfo(tb.requesterId), allowedParties: parties, scopeRole: 'transport',
        meta: [{ label: 'Booking Ref', value: tb.id }, { label: 'Delivery Date', value: formatDateIN(tb.date) }, { label: 'Vehicle', value: tb.vehicleType.split('(')[0].trim() }, { label: 'Status', value: 'Delivered' }],
        sections: [{
          title: 'Delivered Consignments', type: 'table',
          columns: [{ label: 'MSME Consignee', w: 1.8 }, { label: 'Cargo Description', w: 2.3 }, { label: 'Delivered Weight', w: 1.1, align: 'right' }],
          rows: (tb.participants || []).map(p => [getOrgFullName(p.msmeId), p.note || 'Cluster cargo', `${formatNumIN(p.loadQty)} ${tb.unit}`])
        }],
        totals: [{ label: 'Total Delivered Load', value: `${formatNumIN(tb.usedCapacity)} ${tb.unit}` }],
        acknowledgement: `Carrier ${getOrgFullName(tb.providerId)} recorded delivery at ${tb.destination}.`,
        notes: 'UdyamSetu carrier delivery receipt.'
      };
    }

    if (docType === 'PROCUREMENT_CONFIRM') {
      const group = state.procurementGroups.find(g => g.id === txId);
      if (!group) return null;
      const reqs = state.procurementRequirements.filter(r => group.requirementIds.includes(r.id) || normalizeMaterialKey(r.material) === group.materialKey);
      const totalQty = reqs.reduce((s, r) => s + Number(r.qty || 0), 0);
      const unit = reqs[0] ? reqs[0].unit : 'units';
      return {
        id: `DOC-PRC-${group.id}`, docNumber: `US-PRC-${group.id}`, type: 'PROCUREMENT_CONFIRM',
        title: 'Procurement Coordination Confirmation', txType: 'procurementGroup', txId: group.id,
        issueDate: todayIso, status: 'Group Formed', issuerLabel: 'CLUSTER COORDINATION POOL', recipientLabel: 'PARTICIPATING BUYER MSMEs',
        issuer: { name: 'UdyamSetu Voluntary Procurement Pool', location: 'Telangana MSME Cluster', contact: `Pool Ref: ${group.id}` },
        recipient: partyInfo(group.memberIds[0], 'Participating MSME Group'), allowedParties: [...group.memberIds], scopeRole: 'bilateral',
        meta: [{ label: 'Pool Ref', value: group.id }, { label: 'Material', value: group.displayMaterial }, { label: 'Participants', value: String(group.memberIds.length) }, { label: 'Status', value: 'Group Formed' }],
        sections: [{
          title: 'Pooled Material Requirements', type: 'table',
          columns: [{ label: 'Req ID', w: 0.8 }, { label: 'Buyer MSME', w: 1.7 }, { label: 'Material', w: 1.8 }, { label: 'Expected', w: 1.1 }, { label: 'Qty', w: 1.0, align: 'right' }],
          rows: reqs.map(r => [r.id, getOrgFullName(r.msmeId), r.material, formatDateIN(r.expectedDate), `${formatNumIN(r.qty)} ${r.unit}`])
        }],
        totals: [{ label: 'Combined Pooled Quantity', value: `${formatNumIN(totalQty)} ${unit}` }],
        notes: 'Voluntary procurement coordination pool record.'
      };
    }
    return null;
  }

  function upsertLocalDocument(doc) {
    if (!doc) return null;
    const idx = state.documents.findIndex(d => d.id === doc.id);
    if (idx >= 0) state.documents[idx] = doc;
    else state.documents.unshift(doc);
    return doc;
  }

  function hydrateCanonicalDocuments() {
    state.warehouseRequests.filter(w => w.status === 'Confirmed').forEach(w => upsertLocalDocument(buildDocumentFromTransaction('WH_ALLOCATION', w.id)));
    state.stockRequests.filter(r => !['Pending', 'Rejected', 'Cancelled'].includes(r.status)).forEach(r => upsertLocalDocument(buildDocumentFromTransaction('STOCK_TRANSFER', r.id)));
    state.stockRequests.filter(r => ['Completed', 'Delivered'].includes(r.status)).forEach(r => upsertLocalDocument(buildDocumentFromTransaction('GOODS_DELIVERY', r.id)));
    state.transportBookings.filter(t => !['Requested', 'Rejected'].includes(t.status)).forEach(t => upsertLocalDocument(buildDocumentFromTransaction('TRANSPORT_BOOKING', t.id)));
    state.transportBookings.filter(t => t.status === 'Delivered').forEach(t => upsertLocalDocument(buildDocumentFromTransaction('TRANSPORT_DELIVERY', t.id)));
    state.procurementGroups.forEach(g => upsertLocalDocument(buildDocumentFromTransaction('PROCUREMENT_CONFIRM', g.id)));
  }

  async function saveGeneratedReportDoc(doc) {
    upsertLocalDocument(doc);
    try { await apiRequest('/api/documents?action=save', { method: 'POST', body: { document: doc } }); } catch (_) {}
    return doc;
  }

  async function generateInventoryStockReportDoc(user) {
    const todayIso = new Date().toISOString().slice(0, 10);
    const items = state.inventory;
    const counts = { 'In Stock': 0, 'Surplus': 0, 'Low Stock': 0, 'Out of Stock': 0 };
    items.forEach(i => { counts[getStockStatus(i)]++; });
    const doc = {
      id: `DOC-INV-${user.id}`, docNumber: `US-INV-${user.id.toUpperCase()}`, type: 'INVENTORY_REPORT',
      title: `${user.businessName} — Inventory Stock Report`, txType: 'inventorySnapshot', txId: user.orgId,
      issueDate: todayIso, status: 'Generated', issuerLabel: 'REPORTING ORGANIZATION', recipientLabel: 'RECORD SCOPE',
      issuer: partyInfo(user.id), recipient: { name: user.businessName, location: user.location, contact: `Generated by ${user.ownerName}` },
      allowedParties: [user.orgId], scopeRole: user.role,
      meta: [{ label: 'Report Ref', value: `US-INV-${user.id.toUpperCase()}` }, { label: 'Date', value: formatDateIN(todayIso) }, { label: 'Total SKUs', value: String(items.length) }, { label: 'Shared SKUs', value: String(items.filter(x => x.isShared).length) }],
      sections: [{
        title: 'Inventory SKU Breakdown', type: 'table',
        columns: [{ label: 'SKU Ref', w: 0.8 }, { label: 'Item Name', w: 2.0 }, { label: 'Qty', w: 1.0, align: 'right' }, { label: 'Sharing', w: 1.0 }, { label: 'Status', w: 0.9 }],
        rows: items.map(it => [it.id, it.name, `${formatNumIN(it.qty)} ${it.unit}`, it.isShared ? 'Shared with Everyone' : 'Private', getStockStatus(it)])
      }],
      totals: [{ label: 'Total Tracked SKUs', value: String(items.length) }],
      notes: 'Generated directly from persistent database state.'
    };
    return saveGeneratedReportDoc(doc);
  }

  async function generateBusinessActivityReportDoc(user, bizFilter, rangeFilter) {
    const todayIso = new Date().toISOString().slice(0, 10);
    const isAllView = user.role === 'admin' || user.role === 'cluster_manager';
    const effectiveBiz = isAllView ? bizFilter : user.orgId;
    const invScope = effectiveBiz === 'all' ? state.inventory : state.inventory.filter(i => i.ownerId === effectiveBiz);
    const reqScope = effectiveBiz === 'all' ? state.stockRequests : state.stockRequests.filter(r => r.providerId === effectiveBiz || r.requesterId === effectiveBiz);
    const tbScope = state.transportBookings;
    const docKey = `${user.id}-${effectiveBiz}`.toUpperCase();
    const doc = {
      id: `DOC-RPT-${docKey}`, docNumber: `US-RPT-${docKey}`, type: 'BUSINESS_REPORT',
      title: 'Operational Activity Report', txType: 'reportSnapshot', txId: effectiveBiz,
      issueDate: todayIso, status: 'Generated', issuerLabel: 'GENERATED BY', recipientLabel: 'REPORT SCOPE',
      issuer: partyInfo(user.id), recipient: { name: effectiveBiz === 'all' ? 'Authorized Scope Summary' : getOrgFullName(effectiveBiz), location: `Window: ${rangeFilter}`, contact: 'Role-scoped summary' },
      allowedParties: [user.orgId], scopeRole: user.role,
      meta: [{ label: 'Report Ref', value: `US-RPT-${docKey}` }, { label: 'Date', value: formatDateIN(todayIso) }, { label: 'Transfers', value: String(reqScope.length) }, { label: 'Deliveries', value: String(tbScope.length) }],
      sections: [
        {
          title: '1. Stock Transfer Activity', type: 'table',
          columns: [{ label: 'Req ID', w: 0.8 }, { label: 'Parties', w: 1.8 }, { label: 'Material & Qty', w: 1.5 }, { label: 'Status', w: 1.0 }],
          rows: reqScope.length ? reqScope.map(r => [r.id, `${getOrgLabel(r.providerId)} -> ${getOrgLabel(r.requesterId)}`, `${r.product} (${formatNumIN(r.qty)} ${r.unit})`, r.status]) : [['-', 'No transfers in scope', '-', '-']]
        },
        {
          title: '2. Logistics Activity', type: 'table',
          columns: [{ label: 'Booking ID', w: 0.8 }, { label: 'Route', w: 2.0 }, { label: 'Load & Vehicle', w: 1.6 }, { label: 'Status', w: 0.9 }],
          rows: tbScope.length ? tbScope.map(t => [t.id, `${t.pickup} -> ${t.destination}`, `${formatNumIN(t.usedCapacity)}/${formatNumIN(t.totalCapacity)} ${t.unit}`, t.status]) : [['-', 'No transport bookings in scope', '-', '-']]
        }
      ],
      totals: [{ label: 'Inventory SKUs in Scope', value: String(invScope.length) }, { label: 'Stock Transfers', value: String(reqScope.length) }],
      notes: 'Role-isolated operational activity report.'
    };
    return saveGeneratedReportDoc(doc);
  }

  function renderDocumentSheetHtml(doc) {
    if (!doc) return '';
    return `
      <div class="doc-sheet">
        <div class="doc-sheet-header">
          <div>
            <div style="font-family:var(--font-display);font-size:18px;font-weight:700;line-height:1.25;">${esc(doc.issuer.name)}</div>
            <div style="font-size:12px;color:#CBD5E1;margin-top:3px;">${esc(doc.issuer.location)}${doc.issuer.contact ? ` · ${esc(doc.issuer.contact)}` : ''}</div>
          </div>
          <div style="text-align:end;">
            <div style="font-family:var(--font-display);font-size:15px;font-weight:700;">${esc(doc.title)}</div>
            <div class="tabular" style="font-size:12px;color:#CBD5E1;margin-top:3px;">Doc No: <strong style="color:#FFFFFF;">${esc(doc.docNumber)}</strong> · ${esc(formatDateIN(doc.issueDate))}</div>
          </div>
        </div>
        <div class="doc-sheet-proto-bar">
          <span>UDYAMSETU MSME PLATFORM — OFFICIAL RECORD</span>
          <span>${esc(t('common.status'))}: ${esc(tStatus(doc.status))}</span>
        </div>
        <div class="doc-sheet-body">
          <div class="doc-parties-grid">
            <div class="doc-party-box">
              <div class="doc-party-label">${esc(doc.issuerLabel || 'ISSUED BY')}</div>
              <div style="font-weight:700;font-size:13.5px;color:#0F2744;">${esc(doc.issuer.name)}</div>
              <div style="font-size:12px;color:#475569;margin-top:2px;">${esc(doc.issuer.location)}</div>
              <div style="font-size:11.5px;color:#64748B;margin-top:2px;">${esc(doc.issuer.contact)}</div>
            </div>
            <div class="doc-party-box">
              <div class="doc-party-label">${esc(doc.recipientLabel || 'ISSUED TO')}</div>
              <div style="font-weight:700;font-size:13.5px;color:#0F2744;">${esc(doc.recipient.name)}</div>
              <div style="font-size:12px;color:#475569;margin-top:2px;">${esc(doc.recipient.location)}</div>
              <div style="font-size:11.5px;color:#64748B;margin-top:2px;">${esc(doc.recipient.contact)}</div>
            </div>
          </div>
          ${(doc.meta && doc.meta.length) ? `<div class="doc-meta-strip">${doc.meta.map(m => `<div class="doc-meta-cell"><div class="doc-meta-k">${esc(m.label)}</div><div class="doc-meta-v tabular">${esc(m.value)}</div></div>`).join('')}</div>` : ''}
          ${(doc.sections || []).map(sec => `
            <div>
              <div class="doc-section-title">${esc(sec.title)}</div>
              ${sec.type === 'table' ? `
                <table class="doc-table">
                  <thead><tr>${sec.columns.map(c => `<th class="${c.align === 'right' ? 'num' : ''}">${esc(c.label)}</th>`).join('')}</tr></thead>
                  <tbody>${sec.rows.map(r => `<tr>${r.map((cell, ci) => `<td class="${sec.columns[ci] && sec.columns[ci].align === 'right' ? 'num' : ''}">${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
                </table>
              ` : `
                <table class="doc-table"><tbody>${(sec.items || []).map(it => `<tr><td style="width:34%;font-weight:600;color:#334155;background:#F8FAFC;">${esc(it.label)}</td><td>${esc(it.value)}</td></tr>`).join('')}</tbody></table>
              `}
            </div>
          `).join('')}
          ${(doc.totals && doc.totals.length) ? `<div class="doc-totals-wrap"><div class="doc-totals-box">${doc.totals.map(tot => `<div class="doc-total-row"><span>${esc(tot.label)}</span><span class="tabular" style="font-weight:700;">${esc(tot.value)}</span></div>`).join('')}</div></div>` : ''}
          ${doc.acknowledgement ? `<div><div class="doc-section-title">Receiver Acknowledgement</div><div class="doc-ack-box">${esc(doc.acknowledgement)}</div></div>` : ''}
          ${doc.notes ? `<div><div class="doc-section-title">Notes &amp; Terms</div><div style="font-size:12px;color:#475569;">${esc(doc.notes)}</div></div>` : ''}
        </div>
        <div class="doc-sheet-footer">
          <span>UdyamSetu MSME Collaborative Platform</span>
          <span>Persistent SQL Ledger Record</span>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 5. SHARED UI COMPONENTS (PILLS, CHARTS, LANG SELECTOR, NAV)
  // =========================================================================
  function statusPill(status) {
    const map = {
      'Pending': 'pill-amber', 'Approved': 'pill-blue', 'Accepted': 'pill-blue',
      'Rejected': 'pill-red', 'Declined': 'pill-red', 'Cancelled': 'pill-red',
      'Ready for Pickup': 'pill-teal', 'Scheduled': 'pill-teal', 'Picked Up': 'pill-teal',
      'In Transit': 'pill-sky', 'Delivered': 'pill-green', 'Completed': 'pill-green', 'Confirmed': 'pill-green',
      'Requested': 'pill-amber', 'In Stock': 'pill-green', 'Low Stock': 'pill-amber',
      'Out of Stock': 'pill-red', 'Surplus': 'pill-teal', 'Available': 'pill-teal',
      'Partially Reserved': 'pill-amber', 'Reserved': 'pill-blue', 'Full': 'pill-red', 'Maintenance': 'pill-amber',
      'Open': 'pill-blue', 'Group Formed': 'pill-green', 'Generated': 'pill-teal',
      'Active Member': 'pill-green', 'Verified Carrier': 'pill-teal', 'Cluster Facilitator': 'pill-sky',
      'Paused': 'pill-slate', 'active': 'pill-green', 'inactive': 'pill-red'
    };
    return `<span class="pill ${map[status] || 'pill-slate'}"><span class="pill-dot"></span>${esc(tStatus(status))}</span>`;
  }

  function showToast(message, variant = 'info') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    while (root.children.length >= 2) root.firstChild.remove();
    const el = document.createElement('div');
    el.className = `toast toast-${variant}`;
    el.innerHTML = `<div>${esc(message)}</div><button type="button" class="btn btn-icon btn-sm" aria-label="${esc(t('common.close'))}" style="border:none;background:transparent;color:var(--text-muted);height:24px;width:24px;min-height:24px;padding:0;">${ICONS.x}</button>`;
    el.querySelector('button').addEventListener('click', () => el.remove());
    root.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 3800);
  }

  function renderLangSelector(id = 'lang-selector') {
    const cur = i18n.getLanguage();
    return `
      <div class="lang-select-wrap" title="${esc(t('common.language'))}">
        ${ICONS.globe}
        <label for="${id}" class="sr-only">${esc(t('common.language'))}</label>
        <select id="${id}" class="lang-select" data-action="change-language" aria-label="${esc(t('common.language'))}">
          ${i18n.SUPPORTED_LANGUAGES.map(l => `<option value="${l.code}" ${cur === l.code ? 'selected' : ''}>${esc(l.native)}</option>`).join('')}
        </select>
      </div>
    `;
  }

  function themeToggleButton() {
    const isDark = state.theme === 'dark';
    return `
      <button type="button" class="icon-badge-btn" data-action="toggle-theme"
        aria-label="${esc(isDark ? t('common.themeLight') : t('common.themeDark'))}"
        title="${esc(isDark ? t('common.themeLight') : t('common.themeDark'))}">
        ${isDark ? ICONS.sun : ICONS.moon}
      </button>
    `;
  }

  function renderBayGrid(total, available, warnThreshold = 85) {
    const used = Math.max(0, total - available);
    const pct = total > 0 ? Math.round((used / total) * 100) : 0;
    const filledBlocks = total > 0 ? Math.round((used / total) * 10) : 0;
    const cls = pct >= warnThreshold ? 'warn' : 'used';
    const blocks = Array.from({ length: 10 }, (_, idx) => `<span class="bay-block ${idx < filledBlocks ? cls : ''}"></span>`).join('');
    return `<div class="bay-grid" aria-label="${pct}%">${blocks}</div>`;
  }

  function renderEmptySvg(kind = 'crate') {
    if (kind === 'bell') {
      return `<svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="6" y="6" width="36" height="36" rx="8" fill="var(--bg-subtle)" stroke="var(--border)"/><path d="M18 27V21a6 6 0 0 1 12 0v6l2 3H16l2-3Z" stroke="var(--brand-soft-text)" stroke-width="1.8" stroke-linejoin="round"/><path d="M22 33a2.2 2.2 0 0 0 4 0" stroke="var(--teal-accent)" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    }
    return `<svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="6" y="6" width="36" height="36" rx="8" fill="var(--bg-subtle)" stroke="var(--border)"/><path d="M15 20l9-5 9 5v10l-9 5-9-5V20Z" stroke="var(--brand-soft-text)" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 20l9 5 9-5M24 25v10" stroke="var(--teal-accent)" stroke-width="1.6"/></svg>`;
  }

  function svgBarChart(items, color = '#1D4ED8') {
    if (!items.length) return `<div class="field-hint">${esc(t('common.none'))}</div>`;
    const maxVal = Math.max(1, ...items.map(i => i.value));
    const width = 540, barHeight = 20, gap = 14, labelWidth = 178, valuePad = 94;
    const chartW = width - labelWidth - valuePad;
    const height = items.length * (barHeight + gap) + 14;
    const gridLines = [0.25, 0.5, 0.75, 1].map(frac => {
      const gx = Math.round(labelWidth + chartW * frac);
      return `<line x1="${gx}" y1="0" x2="${gx}" y2="${height - 8}" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 3"/>`;
    }).join('');
    const rows = items.map((item, idx) => {
      const y = idx * (barHeight + gap) + 4;
      const w = Math.max(4, Math.round((item.value / maxVal) * chartW));
      const fill = item.color || color;
      return `<g><text x="0" y="${y + 14}" font-size="12" fill="var(--chart-text)">${esc(item.label.length > 24 ? item.label.slice(0, 23) + '…' : item.label)}</text><rect x="${labelWidth}" y="${y}" width="${chartW}" height="${barHeight}" rx="3" fill="var(--chart-track)"/><rect x="${labelWidth}" y="${y}" width="${w}" height="${barHeight}" rx="3" fill="${fill}"/><text x="${labelWidth + chartW + 10}" y="${y + 14}" font-size="12" font-weight="600" fill="var(--text-primary)">${esc(item.displayValue || item.value)}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img">${gridLines}${rows}</svg>`;
  }

  function svgDonutChart(segments, centerLabel, centerValue) {
    const total = segments.reduce((s, x) => s + x.value, 0);
    const radius = 56, stroke = 20, cx = 76, cy = 76, circ = 2 * Math.PI * radius;
    let offset = 0;
    const arcs = total === 0
      ? `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="var(--border)" stroke-width="${stroke}"/>`
      : segments.filter(s => s.value > 0).map(seg => {
          const len = (seg.value / total) * circ;
          const el = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="${stroke}" stroke-dasharray="${len} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"/>`;
          offset += len;
          return el;
        }).join('');
    const legend = segments.map(seg => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px;">
        <span style="display:inline-flex;align-items:center;gap:7px;color:var(--text-secondary);">
          <span style="width:10px;height:10px;border-radius:3px;background:${seg.color};display:inline-block;flex-shrink:0;"></span>
          ${esc(seg.label)}
        </span>
        <strong class="tabular" style="color:var(--text-primary);">${seg.value}</strong>
      </div>
    `).join('');
    return `
      <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
        <svg width="152" height="152" viewBox="0 0 152 152" role="img" aria-label="${esc(centerLabel)}">
          ${arcs}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="20" font-weight="700" fill="var(--chart-title)">${esc(centerValue)}</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">${esc(centerLabel)}</text>
        </svg>
        <div style="flex:1;min-width:150px;display:flex;flex-direction:column;gap:8px;">${legend}</div>
      </div>
    `;
  }

  function renderNetworkSvg() {
    return `
      <svg viewBox="0 0 640 276" width="100%" role="img" aria-label="Telangana MSME industrial cluster">
        <line x1="20" y1="138" x2="620" y2="138" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 4"/>
        <line x1="320" y1="18" x2="320" y2="258" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 4"/>
        <path d="M210 58 H 276 V 114 H 254" fill="none" stroke="#1D4ED8" stroke-width="2" class="svg-flow-line"/>
        <path d="M210 218 H 276 V 162 H 254" fill="none" stroke="#0F766E" stroke-width="2" class="svg-flow-line"/>
        <path d="M430 58 H 364 V 114 H 386" fill="none" stroke="#15803D" stroke-width="2" class="svg-flow-line"/>
        <path d="M430 218 H 364 V 162 H 386" fill="none" stroke="#0369A1" stroke-width="2" class="svg-flow-line"/>
        <circle cx="276" cy="114" r="3.5" fill="#1D4ED8"/><circle cx="276" cy="162" r="3.5" fill="#0F766E"/>
        <circle cx="364" cy="114" r="3.5" fill="#15803D"/><circle cx="364" cy="162" r="3.5" fill="#0369A1"/>
        <g transform="translate(242, 86)">
          <rect width="156" height="104" rx="8" fill="#0F2744" stroke="#1E3A5F" stroke-width="1.4"/>
          <path d="M56 30 L78 16 L100 30 V46 H56 Z" fill="none" stroke="#93C5FD" stroke-width="1.7" stroke-linejoin="round"/>
          <rect x="65" y="34" width="10" height="12" fill="#0F766E"/><rect x="81" y="34" width="10" height="12" fill="#1D4ED8"/>
          <text x="78" y="66" text-anchor="middle" fill="#FFFFFF" font-size="12.5" font-weight="700">UdyamSetu Hub</text>
          <text x="78" y="82" text-anchor="middle" fill="#93C5FD" font-size="10.5">2,520 sq ft · Exchange</text>
        </g>
        <g transform="translate(14, 18)">
          <rect width="196" height="78" rx="8" fill="var(--bg-surface)" stroke="var(--border-strong)"/><rect x="0" y="0" width="4" height="78" rx="2" fill="#1D4ED8"/>
          <g transform="translate(14, 16)"><rect width="34" height="34" rx="6" fill="var(--brand-soft)"/><path d="M8 25V15L14 19V15L20 19V14H26V25H8Z" fill="none" stroke="#1D4ED8" stroke-width="1.6" stroke-linejoin="round"/></g>
          <text x="58" y="29" fill="var(--text-primary)" font-size="12" font-weight="700">Apex Packaging</text>
          <text x="58" y="45" fill="var(--teal-accent)" font-size="10.5" font-weight="600">500 units shared</text>
          <text x="58" y="61" fill="var(--text-muted)" font-size="10">Nacharam IDA, Hyd</text>
        </g>
        <g transform="translate(14, 180)">
          <rect width="196" height="78" rx="8" fill="var(--bg-surface)" stroke="var(--border-strong)"/><rect x="0" y="0" width="4" height="78" rx="2" fill="#0F766E"/>
          <g transform="translate(14, 16)"><rect width="34" height="34" rx="6" fill="var(--pill-teal-bg)"/><rect x="9" y="10" width="7" height="15" rx="2" fill="none" stroke="#0F766E" stroke-width="1.6"/><rect x="19" y="13" width="7" height="12" rx="2" fill="none" stroke="#0F766E" stroke-width="1.6"/></g>
          <text x="58" y="29" fill="var(--text-primary)" font-size="12" font-weight="700">Greenfield Mfg</text>
          <text x="58" y="45" fill="var(--teal-accent)" font-size="10.5" font-weight="600">300 kg HDPE resin</text>
          <text x="58" y="61" fill="var(--text-muted)" font-size="10">Medchal Industrial Area</text>
        </g>
        <g transform="translate(430, 18)">
          <rect width="196" height="78" rx="8" fill="var(--bg-surface)" stroke="var(--border-strong)"/><rect x="192" y="0" width="4" height="78" rx="2" fill="#15803D"/>
          <g transform="translate(14, 16)"><rect width="34" height="34" rx="6" fill="var(--pill-green-bg)"/><circle cx="17" cy="17" r="6" fill="none" stroke="#15803D" stroke-width="1.6"/><path d="M17 8V11M17 23V26M8 17H11M23 17H26" stroke="#15803D" stroke-width="1.6" stroke-linecap="round"/></g>
          <text x="58" y="29" fill="var(--text-primary)" font-size="12" font-weight="700">Metro Components</text>
          <text x="58" y="45" fill="var(--blue-accent)" font-size="10.5" font-weight="600">200 kg CRCA steel</text>
          <text x="58" y="61" fill="var(--text-muted)" font-size="10">Moula Ali, Secunderabad</text>
        </g>
        <g transform="translate(430, 180)">
          <rect width="196" height="78" rx="8" fill="var(--bg-surface)" stroke="var(--border-strong)"/><rect x="192" y="0" width="4" height="78" rx="2" fill="#0369A1"/>
          <g transform="translate(14, 16)"><rect width="34" height="34" rx="6" fill="var(--pill-sky-bg)"/><path d="M7 13H19V22H7Z" fill="none" stroke="#0369A1" stroke-width="1.5" stroke-linejoin="round"/><path d="M19 16H24L27 19V22H19Z" fill="none" stroke="#0369A1" stroke-width="1.5" stroke-linejoin="round"/><circle cx="11" cy="23.5" r="2" fill="#0369A1"/><circle cx="23" cy="23.5" r="2" fill="#0369A1"/></g>
          <text x="58" y="29" fill="var(--text-primary)" font-size="12" font-weight="700">Prime Logistics</text>
          <text x="58" y="45" fill="var(--sky-accent)" font-size="10.5" font-weight="600">1.5T &amp; 4T Fleet</text>
          <text x="58" y="61" fill="var(--text-muted)" font-size="10">Daily Cluster Shuttle</text>
        </g>
      </svg>
    `;
  }

  function renderAuthCorridorSvg() {
    return `
      <svg viewBox="0 0 540 62" width="100%" role="img" style="margin-top:12px;">
        <line x1="36" y1="24" x2="504" y2="24" stroke="rgba(147, 197, 253, 0.35)" stroke-width="2" stroke-dasharray="5 5"/>
        <g transform="translate(22, 10)"><circle cx="14" cy="14" r="11" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.5"/><text x="14" y="18" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700">1</text><text x="14" y="42" text-anchor="middle" fill="#CBD5E1" font-size="10.5">Hyderabad</text></g>
        <g transform="translate(182, 10)"><circle cx="14" cy="14" r="11" fill="#0F766E" stroke="#FFFFFF" stroke-width="1.5"/><text x="14" y="18" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700">2</text><text x="14" y="42" text-anchor="middle" fill="#CBD5E1" font-size="10.5">Secunderabad</text></g>
        <g transform="translate(342, 10)"><circle cx="14" cy="14" r="11" fill="#0369A1" stroke="#FFFFFF" stroke-width="1.5"/><text x="14" y="18" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700">3</text><text x="14" y="42" text-anchor="middle" fill="#CBD5E1" font-size="10.5">Medchal</text></g>
        <g transform="translate(476, 10)"><rect x="0" y="3" width="46" height="22" rx="4" fill="#15803D" stroke="#FFFFFF" stroke-width="1.2"/><text x="23" y="17.5" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="700">Fleet</text><text x="23" y="42" text-anchor="middle" fill="#CBD5E1" font-size="10.5">Shared Pool</text></g>
      </svg>
    `;
  }

  function getNavItemsForRole(role) {
    if (role === 'admin') {
      return [
        { id: 'dashboard', labelKey: 'nav.dashboard', icon: 'dashboard', groupKey: 'nav.groupAdmin' },
        { id: 'admin-users', labelKey: 'nav.adminUsers', icon: 'users', groupKey: 'nav.groupAdmin' },
        { id: 'inventory', labelKey: 'nav.inventory', icon: 'inventory', groupKey: 'nav.groupOps' },
        { id: 'shared-inventory', labelKey: 'nav.sharedInventory', icon: 'shared', groupKey: 'nav.groupOps' },
        { id: 'stock-requests', labelKey: 'nav.stockRequests', icon: 'requests', groupKey: 'nav.groupOps' },
        { id: 'warehouses', labelKey: 'nav.warehouses', icon: 'warehouse', groupKey: 'nav.groupNet' },
        { id: 'logistics', labelKey: 'nav.logistics', icon: 'logistics', groupKey: 'nav.groupNet' },
        { id: 'procurement', labelKey: 'nav.procurement', icon: 'procurement', groupKey: 'nav.groupNet' },
        { id: 'reports', labelKey: 'nav.reports', icon: 'reports', groupKey: 'nav.groupInsights' },
        { id: 'documents', labelKey: 'nav.documents', icon: 'doc', groupKey: 'nav.groupInsights' },
        { id: 'notifications', labelKey: 'nav.notifications', icon: 'bell', groupKey: 'nav.groupInsights' },
        { id: 'profile', labelKey: 'nav.profile', icon: 'profile', groupKey: 'nav.groupInsights' },
        { id: 'settings', labelKey: 'nav.settings', icon: 'settings', groupKey: 'nav.groupInsights' }
      ];
    }
    if (role === 'cluster_manager') {
      return [
        { id: 'dashboard', labelKey: 'nav.dashboard', icon: 'dashboard', groupKey: 'nav.groupOps' },
        { id: 'cluster-msmes', labelKey: 'nav.clusterMsmes', icon: 'users', groupKey: 'nav.groupOps' },
        { id: 'inventory', labelKey: 'nav.inventory', icon: 'inventory', groupKey: 'nav.groupOps' },
        { id: 'shared-inventory', labelKey: 'nav.sharedInventory', icon: 'shared', groupKey: 'nav.groupOps' },
        { id: 'stock-requests', labelKey: 'nav.stockRequests', icon: 'requests', groupKey: 'nav.groupOps' },
        { id: 'warehouses', labelKey: 'nav.warehouses', icon: 'warehouse', groupKey: 'nav.groupNet' },
        { id: 'logistics', labelKey: 'nav.logistics', icon: 'logistics', groupKey: 'nav.groupNet' },
        { id: 'procurement', labelKey: 'nav.procurement', icon: 'procurement', groupKey: 'nav.groupNet' },
        { id: 'reports', labelKey: 'nav.reports', icon: 'reports', groupKey: 'nav.groupInsights' },
        { id: 'documents', labelKey: 'nav.documents', icon: 'doc', groupKey: 'nav.groupInsights' },
        { id: 'notifications', labelKey: 'nav.notifications', icon: 'bell', groupKey: 'nav.groupInsights' },
        { id: 'profile', labelKey: 'nav.profile', icon: 'profile', groupKey: 'nav.groupInsights' },
        { id: 'settings', labelKey: 'nav.settings', icon: 'settings', groupKey: 'nav.groupInsights' }
      ];
    }
    if (role === 'logistics') {
      return [
        { id: 'dashboard', labelKey: 'nav.dashboard', icon: 'dashboard', groupKey: 'nav.groupOps' },
        { id: 'logistics', labelKey: 'nav.logistics', icon: 'logistics', groupKey: 'nav.groupOps' },
        { id: 'documents', labelKey: 'nav.documents', icon: 'doc', groupKey: 'nav.groupInsights' },
        { id: 'notifications', labelKey: 'nav.notifications', icon: 'bell', groupKey: 'nav.groupInsights' },
        { id: 'profile', labelKey: 'nav.profile', icon: 'profile', groupKey: 'nav.groupInsights' },
        { id: 'settings', labelKey: 'nav.settings', icon: 'settings', groupKey: 'nav.groupInsights' }
      ];
    }
    if (role === 'warehouse_manager') {
      return [
        { id: 'dashboard', labelKey: 'nav.dashboard', icon: 'dashboard', groupKey: 'nav.groupOps' },
        { id: 'warehouses', labelKey: 'nav.warehouses', icon: 'warehouse', groupKey: 'nav.groupOps' },
        { id: 'documents', labelKey: 'nav.documents', icon: 'doc', groupKey: 'nav.groupInsights' },
        { id: 'notifications', labelKey: 'nav.notifications', icon: 'bell', groupKey: 'nav.groupInsights' },
        { id: 'profile', labelKey: 'nav.profile', icon: 'profile', groupKey: 'nav.groupInsights' },
        { id: 'settings', labelKey: 'nav.settings', icon: 'settings', groupKey: 'nav.groupInsights' }
      ];
    }
    // MSME Owner
    return [
      { id: 'dashboard', labelKey: 'nav.dashboard', icon: 'dashboard', groupKey: 'nav.groupOps' },
      { id: 'inventory', labelKey: 'nav.inventory', icon: 'inventory', groupKey: 'nav.groupOps' },
      { id: 'shared-inventory', labelKey: 'nav.sharedInventory', icon: 'shared', groupKey: 'nav.groupOps' },
      { id: 'stock-requests', labelKey: 'nav.stockRequests', icon: 'requests', groupKey: 'nav.groupOps' },
      { id: 'warehouses', labelKey: 'nav.warehouses', icon: 'warehouse', groupKey: 'nav.groupNet' },
      { id: 'logistics', labelKey: 'nav.logistics', icon: 'logistics', groupKey: 'nav.groupNet' },
      { id: 'procurement', labelKey: 'nav.procurement', icon: 'procurement', groupKey: 'nav.groupNet' },
      { id: 'reports', labelKey: 'nav.reports', icon: 'reports', groupKey: 'nav.groupInsights' },
      { id: 'documents', labelKey: 'nav.documents', icon: 'doc', groupKey: 'nav.groupInsights' },
      { id: 'notifications', labelKey: 'nav.notifications', icon: 'bell', groupKey: 'nav.groupInsights' },
      { id: 'profile', labelKey: 'nav.profile', icon: 'profile', groupKey: 'nav.groupInsights' },
      { id: 'settings', labelKey: 'nav.settings', icon: 'settings', groupKey: 'nav.groupInsights' }
    ];
  }

  function getActiveRequestBadgeCount(user) {
    if (user.role === 'logistics') return state.transportBookings.filter(tb => tb.status === 'Requested').length;
    if (user.role === 'warehouse_manager') return state.warehouseRequests.filter(w => w.status === 'Pending').length;
    return state.stockRequests.filter(r => !['Completed', 'Delivered', 'Rejected', 'Cancelled'].includes(r.status)).length;
  }

  function getUnreadNotificationCount() {
    return state.notifications.filter(n => !n.read).length;
  }

  // =========================================================================
  // 6. STAGE 1: HERO / LANDING PAGE
  // =========================================================================
  function renderHeroPage() {
    return `
      <div class="hero-page view-enter" id="top">
        <header class="hero-navbar">
          <div class="hero-navbar-inner">
            <a href="#top" class="brand-lockup">
              ${LOGO_SVG}
              <div>
                <div class="brand-name">${esc(t('brand.name'))}</div>
                <div class="brand-tag">${esc(t('brand.tagline'))}</div>
              </div>
            </a>
            <nav class="hero-nav-links" aria-label="Landing navigation">
              <a href="#top" class="hero-nav-link">${esc(t('hero.navHome'))}</a>
              <a href="#features" class="hero-nav-link">${esc(t('hero.navFeatures'))}</a>
              <a href="#how-it-works" class="hero-nav-link">${esc(t('hero.navHow'))}</a>
              <a href="#about" class="hero-nav-link">${esc(t('hero.navAbout'))}</a>
            </nav>
            <div class="hero-nav-actions">
              ${renderLangSelector('hero-lang-select')}
              ${themeToggleButton()}
              <button type="button" class="btn btn-secondary" data-action="go-auth" data-tab="login">${esc(t('hero.loginBtn'))}</button>
              <button type="button" class="btn btn-primary" data-action="go-auth" data-tab="register">${esc(t('hero.getStarted'))}</button>
            </div>
          </div>
        </header>

        <section class="hero-section">
          <div class="hero-container">
            <div>
              <h1 class="hero-headline">${esc(t('hero.headline'))}</h1>
              <p class="hero-subtitle">${esc(t('hero.subtitle'))}</p>
              <div class="hero-cta-row">
                <button type="button" class="btn btn-primary btn-lg" data-action="go-auth" data-tab="login">${esc(t('hero.loginBtn'))}</button>
                <a href="#features" class="btn btn-secondary btn-lg">${esc(t('hero.exploreBtn'))}</a>
              </div>
              <div class="hero-idea-callout">${esc(t('hero.ideaCallout'))}</div>
              <div class="hero-metrics-strip">
                <div class="hero-metric-cell">
                  <div class="hero-metric-val tabular">3 ${esc(t('hero.metricMsmes'))}</div>
                  <div class="hero-metric-lbl">${esc(t('hero.metricMsmesSub'))}</div>
                </div>
                <div class="hero-metric-cell">
                  <div class="hero-metric-val tabular">${esc(t('hero.metricStorage'))}</div>
                  <div class="hero-metric-lbl">${esc(t('hero.metricStorageSub'))}</div>
                </div>
                <div class="hero-metric-cell">
                  <div class="hero-metric-val tabular">${esc(t('hero.metricFleet'))}</div>
                  <div class="hero-metric-lbl">${esc(t('hero.metricFleetSub'))}</div>
                </div>
              </div>
            </div>
            <div class="hero-stage">
              <div class="hero-stage-bar">
                <span style="font-weight:700;font-size:13px;color:var(--heading-color);">${esc(t('hero.stageTitle'))}</span>
                <span class="pill pill-teal"><span class="pill-dot"></span>${esc(t('hero.stageBadge'))}</span>
              </div>
              <div class="hero-stage-body">${renderNetworkSvg()}</div>
              <div class="hero-ledger-strip">
                <div class="hero-ledger-cell">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span class="field-hint">${esc(t('inv.sharedBadge'))}</span>${statusPill('Surplus')}
                  </div>
                  <div style="font-weight:700;font-size:13.5px;color:var(--heading-color);">Packaging Material</div>
                  <div class="field-hint tabular">500 units · Apex Hyderabad</div>
                </div>
                <div class="hero-ledger-cell">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span class="field-hint">SR-1001</span>${statusPill('Approved')}
                  </div>
                  <div style="font-weight:700;font-size:13.5px;color:var(--heading-color);">Metro ← Apex</div>
                  <div class="field-hint tabular">100 units reserved</div>
                </div>
                <div class="hero-ledger-cell">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span class="field-hint">${esc(t('nav.warehouses'))}</span><span class="pill pill-green"><span class="pill-dot"></span>67%</span>
                  </div>
                  <div style="font-weight:700;font-size:13.5px;color:var(--heading-color);">Apex Annex Dry Storage Bay</div>
                  <div class="field-hint tabular">1,600 / 2,400 sq ft</div>
                </div>
                <div class="hero-ledger-cell">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span class="field-hint">${esc(t('nav.logistics'))}</span>${statusPill('In Transit')}
                  </div>
                  <div style="font-weight:700;font-size:13.5px;color:var(--heading-color);">Prime Logistics Services</div>
                  <div class="field-hint tabular">Hyderabad → Secunderabad → Medchal</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" class="section-band">
          <div class="section-head">
            <h2>${esc(t('hero.featuresTitle'))}</h2>
            <p>${esc(t('hero.featuresSub'))}</p>
          </div>
          <div class="feature-matrix">
            <div class="feature-cell"><div><div class="feature-icon-box">${ICONS.shared}</div><h3 class="section-title" style="margin-bottom:6px;">${esc(t('hero.f1Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.f1Desc'))}</p></div><div style="padding-top:12px;border-top:1px solid var(--border);">${statusPill('Available')}</div></div>
            <div class="feature-cell"><div><div class="feature-icon-box">${ICONS.requests}</div><h3 class="section-title" style="margin-bottom:6px;">${esc(t('hero.f2Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.f2Desc'))}</p></div><div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border);">${statusPill('Pending')} ${statusPill('Approved')} ${statusPill('Completed')}</div></div>
            <div class="feature-cell"><div><div class="feature-icon-box">${ICONS.warehouse}</div><h3 class="section-title" style="margin-bottom:6px;">${esc(t('hero.f3Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.f3Desc'))}</p></div><div style="padding-top:12px;border-top:1px solid var(--border);"><div class="capacity-bar"><div class="capacity-fill" style="width:33%;"></div></div></div></div>
            <div class="feature-cell"><div><div class="feature-icon-box">${ICONS.logistics}</div><h3 class="section-title" style="margin-bottom:6px;">${esc(t('hero.f4Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.f4Desc'))}</p></div><div class="route-strip"><span class="route-dot" style="background:#1D4ED8;"></span><span>Hyderabad</span><span style="flex:1;border-bottom:1.5px dashed var(--border-strong);"></span><span class="route-dot" style="background:#0F766E;"></span><span>Medchal</span></div></div>
            <div class="feature-cell"><div><div class="feature-icon-box">${ICONS.procurement}</div><h3 class="section-title" style="margin-bottom:6px;">${esc(t('hero.f5Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.f5Desc'))}</p></div><div style="padding-top:12px;border-top:1px solid var(--border);font-size:12.5px;color:var(--text-secondary);"><strong>HDPE Granules Pool:</strong> <span class="tabular">1,000 kg</span></div></div>
            <div class="feature-cell"><div><div class="feature-icon-box">${ICONS.reports}</div><h3 class="section-title" style="margin-bottom:6px;">${esc(t('hero.f6Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.f6Desc'))}</p></div><div style="display:flex;gap:6px;align-items:flex-end;height:26px;padding-top:12px;border-top:1px solid var(--border);"><span style="flex:1;height:14px;background:#102A43;border-radius:3px;"></span><span style="flex:1;height:22px;background:#0F766E;border-radius:3px;"></span><span style="flex:1;height:10px;background:#1D4ED8;border-radius:3px;"></span><span style="flex:1;height:18px;background:#15803D;border-radius:3px;"></span></div></div>
          </div>
        </section>

        <section id="how-it-works" class="how-band">
          <div class="section-band">
            <div class="section-head"><h2>${esc(t('hero.howTitle'))}</h2><p>${esc(t('hero.howSub'))}</p></div>
            <div class="steps-4-rail">
              <div class="how-step-col"><div class="how-step-num">1</div><h3 class="section-title" style="margin-bottom:8px;">${esc(t('hero.s1Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.s1Desc'))}</p></div>
              <div class="how-step-col"><div class="how-step-num">2</div><h3 class="section-title" style="margin-bottom:8px;">${esc(t('hero.s2Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.s2Desc'))}</p></div>
              <div class="how-step-col"><div class="how-step-num">3</div><h3 class="section-title" style="margin-bottom:8px;">${esc(t('hero.s3Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.s3Desc'))}</p></div>
              <div class="how-step-col"><div class="how-step-num">4</div><h3 class="section-title" style="margin-bottom:8px;">${esc(t('hero.s4Title'))}</h3><p style="font-size:13.5px;color:var(--text-secondary);">${esc(t('hero.s4Desc'))}</p></div>
            </div>
          </div>
        </section>

        <section id="about" class="section-band">
          <div class="section-head"><h2>${esc(t('hero.aboutTitle'))}</h2><p>${esc(t('hero.aboutSub'))}</p></div>
          <div class="compare-table-wrap">
            <div class="compare-col">
              <div class="pill pill-red">${esc(t('hero.siloBadge'))}</div>
              <ul class="compare-list">
                <li><span style="color:var(--red-accent);font-weight:700;">×</span><span>${esc(t('hero.silo1'))}</span></li>
                <li><span style="color:var(--red-accent);font-weight:700;">×</span><span>${esc(t('hero.silo2'))}</span></li>
                <li><span style="color:var(--red-accent);font-weight:700;">×</span><span>${esc(t('hero.silo3'))}</span></li>
                <li><span style="color:var(--red-accent);font-weight:700;">×</span><span>${esc(t('hero.silo4'))}</span></li>
              </ul>
            </div>
            <div class="compare-col">
              <div class="pill pill-teal">${esc(t('hero.sharedBadge'))}</div>
              <ul class="compare-list">
                <li><span style="color:var(--teal-accent);font-weight:700;">✓</span><span>${esc(t('hero.sh1'))}</span></li>
                <li><span style="color:var(--teal-accent);font-weight:700;">✓</span><span>${esc(t('hero.sh2'))}</span></li>
                <li><span style="color:var(--teal-accent);font-weight:700;">✓</span><span>${esc(t('hero.sh3'))}</span></li>
                <li><span style="color:var(--teal-accent);font-weight:700;">✓</span><span>${esc(t('hero.sh4'))}</span></li>
              </ul>
            </div>
          </div>
          <div class="final-cta-band">
            <div>
              <h2 style="font-family:var(--font-display);font-size:24px;font-weight:700;margin-bottom:6px;">${esc(t('hero.ctaTitle'))}</h2>
              <p style="opacity:0.88;max-width:56ch;font-size:14px;">${esc(t('hero.ctaSub'))}</p>
            </div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <button type="button" class="btn btn-lg" style="background:#FFFFFF;color:#102A43;" data-action="go-auth" data-tab="login">${esc(t('hero.openPortal'))}</button>
              <button type="button" class="btn btn-lg" style="background:rgba(255,255,255,0.12);color:#FFFFFF;border-color:rgba(255,255,255,0.32);" data-action="go-auth" data-tab="register">${esc(t('hero.registerMsme'))}</button>
            </div>
          </div>
        </section>

        <footer class="app-footer">
          <span>${esc(t('common.footerLeft'))}</span>
          <span>${esc(t('common.footerRight'))}</span>
        </footer>
      </div>
    `;
  }

  // =========================================================================
  // 7. STAGE 2: LOGIN & REGISTRATION PORTAL (ZERO DEMO CREDENTIALS DISPLAYED)
  // =========================================================================
  function renderAuthPage() {
    const tab = state.ui.authTab || 'login';
    return `
      <div class="auth-page view-enter">
        <header class="auth-topbar">
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="go-hero">${ICONS.back} ${esc(t('auth.backHome'))}</button>
            <div class="brand-lockup">
              ${LOGO_SVG}
              <div>
                <div class="brand-name">${esc(t('brand.name'))}</div>
                <div class="brand-tag">${esc(t('auth.portalTag'))}</div>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${renderLangSelector('auth-lang-select')}
            ${themeToggleButton()}
          </div>
        </header>

        <main class="auth-shell">
          <div class="card card-lg" style="box-shadow:var(--shadow-md);">
            <div class="card-header">
              <div class="tabs" role="tablist">
                <button type="button" role="tab" aria-selected="${tab === 'login'}" class="tab-btn ${tab === 'login' ? 'active' : ''}" data-action="set-auth-tab" data-tab="login">${esc(t('auth.loginTab'))}</button>
                <button type="button" role="tab" aria-selected="${tab === 'register'}" class="tab-btn ${tab === 'register' ? 'active' : ''}" data-action="set-auth-tab" data-tab="register">${esc(t('auth.registerTab'))}</button>
              </div>
              <span class="field-hint">${esc(t('auth.secureTag'))}</span>
            </div>

            <div class="card-body">
              ${tab === 'login' ? `
                <h1 class="page-title" style="margin-bottom:6px;">${esc(t('auth.signInTitle'))}</h1>
                <p class="field-hint" style="margin-bottom:18px;">${esc(t('auth.signInSub'))}</p>

                <form id="auth-login-form" class="form-grid" autocomplete="off" novalidate>
                  <div class="field">
                    <label for="auth-login-email">${esc(t('auth.emailLabel'))}</label>
                    <input id="auth-login-email" name="email" type="email" class="input" placeholder="${esc(t('auth.emailPlaceholder'))}" autocomplete="username" required />
                  </div>

                  <div class="field">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <label for="auth-login-pw">${esc(t('auth.passwordLabel'))}</label>
                      <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px;font-size:12px;" data-action="toggle-forgot">${esc(t('auth.forgotPw'))}</button>
                    </div>
                    <div class="input-wrap">
                      <input id="auth-login-pw" name="password" type="${state.ui.showLoginPw ? 'text' : 'password'}" class="input" placeholder="${esc(t('auth.passwordPlaceholder'))}" autocomplete="current-password" required />
                      <button type="button" class="input-eye-btn" data-action="toggle-pw" data-field="showLoginPw" aria-label="Toggle password">
                        ${state.ui.showLoginPw ? ICONS.eyeOff : ICONS.eye}
                      </button>
                    </div>
                  </div>

                  <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-secondary);cursor:pointer;">
                    <input type="checkbox" ${state.ui.rememberMe ? 'checked' : ''} data-action="toggle-remember" />
                    <span>${esc(t('auth.rememberMe'))}</span>
                  </label>

                  ${state.ui.forgotOpen ? `
                    <div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);display:flex;flex-direction:column;gap:8px;">
                      <div style="font-weight:600;font-size:13px;">${esc(t('auth.forgotTitle'))}</div>
                      <div class="field-hint">${esc(t('auth.forgotHint'))}</div>
                      <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <input id="forgot-email-input" type="email" class="input" style="flex:1;min-width:180px;" placeholder="${esc(t('auth.emailPlaceholder'))}" />
                        <button type="button" class="btn btn-soft btn-sm" data-action="send-forgot">${esc(t('auth.sendReset'))}</button>
                      </div>
                      ${state.ui.forgotSentEmail ? `<div class="field-success">${esc(t('auth.forgotSent', { email: state.ui.forgotSentEmail }))}</div>` : ''}
                      ${state.ui.forgotError ? `<div class="field-error" style="display:block;">${esc(state.ui.forgotError)}</div>` : ''}
                    </div>
                  ` : ''}

                  <div id="auth-error" class="field-error" style="${state.ui.authError ? 'display:block;' : 'display:none;'}">${esc(state.ui.authError)}</div>

                  ${state.ui.unverifiedEmail ? `
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      <button type="button" class="btn btn-soft btn-sm" data-action="resend-verify" data-email="${esc(state.ui.unverifiedEmail)}">${esc(t('auth.resendVerify'))}</button>
                      ${state.ui.verifyResentEmail ? `<div class="field-success">${esc(t('auth.verifyResent', { email: state.ui.verifyResentEmail }))}</div>` : ''}
                    </div>
                  ` : ''}

                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">${esc(t('auth.loginBtn'))}</button>
                </form>
              ` : state.ui.regPendingEmail ? `
                <div style="display:flex;flex-direction:column;gap:14px;">
                  <h1 class="page-title">${esc(t('auth.regVerifyTitle'))}</h1>
                  <div class="field-success">${esc(t('auth.regVerifyMsg', { email: state.ui.regPendingEmail }))}</div>
                  ${state.ui.verifyResentEmail ? `<div class="field-success">${esc(t('auth.verifyResent', { email: state.ui.verifyResentEmail }))}</div>` : ''}
                  ${state.ui.authError ? `<div class="field-error" style="display:block;">${esc(state.ui.authError)}</div>` : ''}
                  <div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-soft" data-action="resend-verify" data-email="${esc(state.ui.regPendingEmail)}">${esc(t('auth.resendVerify'))}</button>
                    <button type="button" class="btn btn-primary" data-action="set-auth-tab" data-tab="login">${esc(t('auth.backToLogin'))}</button>
                  </div>
                </div>
              ` : `
                <h1 class="page-title" style="margin-bottom:6px;">${esc(t('auth.regTitle'))}</h1>
                <p class="field-hint" style="margin-bottom:18px;">${esc(t('auth.regSub'))}</p>

                <form id="auth-register-form" class="form-grid" novalidate>
                  <div class="form-row-2">
                    <div class="field"><label for="reg-biz">${esc(t('auth.regBiz'))}</label><input id="reg-biz" name="businessName" class="input" required /></div>
                    <div class="field"><label for="reg-owner">${esc(t('auth.regOwner'))}</label><input id="reg-owner" name="ownerName" class="input" required /></div>
                  </div>
                  <div class="form-row-2">
                    <div class="field"><label for="reg-email">${esc(t('auth.regEmail'))}</label><input id="reg-email" name="email" type="email" class="input" required /></div>
                    <div class="field"><label for="reg-phone">${esc(t('auth.regPhone'))}</label><input id="reg-phone" name="phone" class="input" required /></div>
                  </div>
                  <div class="form-row-2">
                    <div class="field"><label for="reg-cat">${esc(t('auth.regCat'))}</label><input id="reg-cat" name="category" class="input" required /></div>
                    <div class="field"><label for="reg-loc">${esc(t('auth.regLoc'))}</label><input id="reg-loc" name="location" class="input" required /></div>
                  </div>
                  <div class="form-row-2">
                    <div class="field">
                      <label for="reg-pw">${esc(t('auth.regPw'))}</label>
                      <div class="input-wrap">
                        <input id="reg-pw" name="password" type="${state.ui.showRegPw ? 'text' : 'password'}" class="input" required />
                        <button type="button" class="input-eye-btn" data-action="toggle-pw" data-field="showRegPw" aria-label="Toggle password">${state.ui.showRegPw ? ICONS.eyeOff : ICONS.eye}</button>
                      </div>
                    </div>
                    <div class="field">
                      <label for="reg-cpw">${esc(t('auth.regConfirmPw'))}</label>
                      <div class="input-wrap">
                        <input id="reg-cpw" name="confirmPassword" type="${state.ui.showRegConfirmPw ? 'text' : 'password'}" class="input" required />
                        <button type="button" class="input-eye-btn" data-action="toggle-pw" data-field="showRegConfirmPw" aria-label="Toggle password">${state.ui.showRegConfirmPw ? ICONS.eyeOff : ICONS.eye}</button>
                      </div>
                    </div>
                  </div>
                  <div id="auth-error" class="field-error" style="${state.ui.authError ? 'display:block;' : 'display:none;'}">${esc(state.ui.authError)}</div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">${esc(t('auth.regBtn'))}</button>
                </form>
              `}
            </div>
          </div>

          <aside style="display:flex;flex-direction:column;gap:16px;">
            <div class="card card-lg" style="flex:1;display:flex;flex-direction:column;overflow:hidden;">
              <div class="auth-brand-banner">
                <div style="font-family:var(--font-display);font-weight:700;font-size:16px;">${esc(t('auth.bannerTitle'))}</div>
                <div style="font-size:12.5px;color:#CBD5E1;margin-top:4px;">${esc(t('auth.bannerSub'))}</div>
                ${renderAuthCorridorSvg()}
              </div>
              <div class="auth-pillar-list" style="flex:1;">
                <div class="auth-pillar-item">
                  <div class="command-icon">${ICONS.lock}</div>
                  <div><div style="font-weight:700;font-size:13.5px;margin-bottom:2px;">${esc(t('auth.p1Title'))}</div><div class="field-hint">${esc(t('auth.p1Desc'))}</div></div>
                </div>
                <div class="auth-pillar-item">
                  <div class="command-icon">${ICONS.dashboard}</div>
                  <div><div style="font-weight:700;font-size:13.5px;margin-bottom:2px;">${esc(t('auth.p2Title'))}</div><div class="field-hint">${esc(t('auth.p2Desc'))}</div></div>
                </div>
                <div class="auth-pillar-item">
                  <div class="command-icon">${ICONS.globe}</div>
                  <div><div style="font-weight:700;font-size:13.5px;margin-bottom:2px;">${esc(t('auth.p3Title'))}</div><div class="field-hint">${esc(t('auth.p3Desc'))}</div></div>
                </div>
              </div>
            </div>
          </aside>
        </main>

        <footer class="app-footer">
          <span>${esc(t('common.footerLeft'))}</span>
          <span>${esc(t('common.footerRight'))}</span>
        </footer>
      </div>
    `;
  }

  // =========================================================================
  // 8. DEDICATED DASHBOARDS FOR ALL 5 ROLES
  // =========================================================================
  function renderDashboard(user) {
    const role = user.role;

    if (role === 'admin') {
      const pendingAll = state.stockRequests.filter(r => r.status === 'Pending').length
        + state.warehouseRequests.filter(w => w.status === 'Pending').length
        + state.transportBookings.filter(tb => tb.status === 'Requested').length;
      return `
        <div class="page-header">
          <div class="page-header-copy">
            <h1 class="page-title">${esc(t('dash.adminTitle'))}</h1>
            <p class="page-subtitle">${esc(t('dash.adminSub'))}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-primary" data-action="navigate" data-screen="admin-users">${ICONS.users} ${esc(t('qa.manageUsers'))}</button>
            <button type="button" class="btn btn-secondary" data-action="navigate" data-screen="reports">${ICONS.reports} ${esc(t('qa.viewReports'))}</button>
          </div>
        </div>

        <div class="kpi-ledger-strip cols-6">
          <div class="kpi-cell" style="--kpi-accent:#1D4ED8;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.totalMsmes'))}</span><span class="kpi-icon-sm">${ICONS.procurement}</span></div><div class="kpi-value tabular">${state.stats.totalMsmes || 0}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0F766E;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.totalUsers'))}</span><span class="kpi-icon-sm">${ICONS.users}</span></div><div class="kpi-value tabular">${state.stats.totalUsers || 0}</div><div class="kpi-foot">${state.stats.activeUsers || 0} ${esc(tStatus('active'))}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0369A1;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.totalInventory'))}</span><span class="kpi-icon-sm">${ICONS.inventory}</span></div><div class="kpi-value tabular">${state.stats.totalInventoryItems || state.inventory.length}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#15803D;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.sharedInventory'))}</span><span class="kpi-icon-sm">${ICONS.shared}</span></div><div class="kpi-value tabular">${state.stats.totalSharedItems || state.marketplace.length}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#1D4ED8;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.totalLogistics'))}</span><span class="kpi-icon-sm">${ICONS.logistics}</span></div><div class="kpi-value tabular">${state.stats.totalLogisticsPartners || state.logisticsPartners.length}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#D97706;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.totalWarehouses'))} / ${esc(t('kpi.pendingRequests'))}</span><span class="kpi-icon-sm">${ICONS.warehouse}</span></div><div class="kpi-value tabular">${state.warehouses.length} / ${pendingAll}</div></div>
        </div>

        <div class="dash-split">
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('dash.recentActivity'))}</h2><span class="field-hint">${esc(t('dash.liveLedger'))}</span></div>
            <div class="table-wrap"><table class="data-table responsive-cards">
              <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Ref</th></tr></thead>
              <tbody>${state.activities.slice(0, 8).map(a => `<tr><td class="tabular field-hint">${esc(a.timestamp)}</td><td><strong>${esc(a.actor)}</strong></td><td>${esc(a.action)}</td><td><span class="pill pill-slate">${esc(a.reference)}</span></td></tr>`).join('')}</tbody>
            </table></div>
          </div>
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('adm.usersTitle'))}</h2><button type="button" class="btn btn-soft btn-sm" data-action="navigate" data-screen="admin-users">${esc(t('common.viewDetails'))}</button></div>
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>${esc(t('adm.colName'))}</th><th>${esc(t('adm.colRole'))}</th><th>${esc(t('adm.colStatus'))}</th></tr></thead>
              <tbody>${state.managedUsers.slice(0, 8).map(u => `<tr><td><strong>${esc(u.name)}</strong><div class="field-hint">${esc(u.organizationName)}</div></td><td>${esc(tRole(u.role))}</td><td>${statusPill(u.accountStatus)}</td></tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>
      `;
    }

    if (role === 'cluster_manager') {
      const msmes = state.directory.filter(u => u.role === 'msme' && u.clusterId === user.clusterId);
      const pendingActs = state.stockRequests.filter(r => r.status === 'Pending').length
        + state.warehouseRequests.filter(w => w.status === 'Pending').length
        + state.transportBookings.filter(tb => tb.status === 'Requested').length;
      const whTotal = state.warehouses.reduce((s, w) => s + w.totalCapacity, 0);
      const whAvail = state.warehouses.reduce((s, w) => s + w.availableCapacity, 0);
      return `
        <div class="page-header">
          <div class="page-header-copy">
            <h1 class="page-title">${esc(user.businessName)}</h1>
            <p class="page-subtitle">${esc(t('dash.clusterSub'))}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-primary" data-action="navigate" data-screen="cluster-msmes">${ICONS.users} ${esc(t('qa.clusterOverview'))}</button>
            <button type="button" class="btn btn-secondary" data-action="navigate" data-screen="reports">${ICONS.reports} ${esc(t('qa.viewReports'))}</button>
          </div>
        </div>

        <div class="kpi-ledger-strip cols-4">
          <div class="kpi-cell" style="--kpi-accent:#1D4ED8;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.clusterMsmes'))}</span><span class="kpi-icon-sm">${ICONS.users}</span></div><div class="kpi-value tabular">${msmes.length}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0369A1;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.clusterInventory'))}</span><span class="kpi-icon-sm">${ICONS.inventory}</span></div><div class="kpi-value tabular">${state.inventory.length}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0F766E;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.sharedStock'))}</span><span class="kpi-icon-sm">${ICONS.shared}</span></div><div class="kpi-value tabular">${state.marketplace.length}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#D97706;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.pendingActivities'))}</span><span class="kpi-icon-sm">${ICONS.requests}</span></div><div class="kpi-value tabular">${pendingActs}</div></div>
        </div>

        <div class="dash-split">
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('dash.participatingMsmes'))} (${msmes.length})</h2></div>
            <div class="table-wrap"><table class="data-table responsive-cards">
              <thead><tr><th>${esc(t('adm.colOrg'))}</th><th>${esc(t('prof.category'))}</th><th>${esc(t('prof.location'))}</th><th>SKUs</th><th>${esc(t('inv.sharedOnly'))}</th><th>${esc(t('common.status'))}</th></tr></thead>
              <tbody>${msmes.map(m => {
                const items = state.inventory.filter(i => i.ownerId === m.id);
                const shared = items.filter(i => i.isShared && getAvailableSurplus(i) > 0);
                return `<tr><td data-label="${esc(t('adm.colOrg'))}"><strong>${esc(m.businessName)}</strong><div class="field-hint">${esc(m.ownerName)}</div></td><td data-label="${esc(t('prof.category'))}">${esc(m.category)}</td><td data-label="${esc(t('prof.location'))}">${esc(m.location)}</td><td class="tabular">${items.length}</td><td class="tabular">${shared.length}</td><td>${statusPill(m.participatingStatus)}</td></tr>`;
              }).join('')}</tbody>
            </table></div>
          </div>
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('dash.capacityTitle'))}</h2></div>
            <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
              <div><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;"><span>${esc(t('inv.bayLabel'))}</span><span class="tabular">${whTotal - whAvail} / ${whTotal}</span></div>${renderBayGrid(whTotal, whAvail)}</div>
              <div><div class="field-hint" style="margin-bottom:6px;">${esc(t('dash.recentActivity'))}</div>
                ${state.activities.slice(0, 4).map(a => `<div style="padding:8px 0;border-bottom:1px solid var(--border);font-size:12.5px;"><strong>${esc(a.actor)}</strong>: ${esc(a.action)}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (role === 'logistics') {
      const assigned = state.transportBookings;
      const pending = assigned.filter(b => b.status === 'Requested').length;
      const active = assigned.filter(b => ['Accepted', 'Scheduled', 'Picked Up', 'In Transit'].includes(b.status)).length;
      const completed = assigned.filter(b => b.status === 'Delivered').length;
      const availVehicles = state.transportOffers.filter(o => o.availabilityStatus === 'Available').length;
      return `
        <div class="page-header">
          <div class="page-header-copy">
            <h1 class="page-title">${esc(user.businessName)}</h1>
            <p class="page-subtitle">${esc(t('dash.logisticsSub'))}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-primary" data-action="navigate" data-screen="logistics">${ICONS.logistics} ${esc(t('nav.logistics'))}</button>
            <button type="button" class="btn btn-secondary" data-action="navigate" data-screen="logistics" data-tab="offers">${ICONS.plus} ${esc(t('qa.manageFleet'))}</button>
          </div>
        </div>

        <div class="kpi-ledger-strip">
          <div class="kpi-cell" style="--kpi-accent:#1D4ED8;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.assignedDeliveries'))}</span><span class="kpi-icon-sm">${ICONS.logistics}</span></div><div class="kpi-value tabular">${assigned.length}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#D97706;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.pendingLogistics'))}</span><span class="kpi-icon-sm">${ICONS.requests}</span></div><div class="kpi-value tabular">${pending}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0369A1;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.activeTransport'))}</span><span class="kpi-icon-sm">${ICONS.logistics}</span></div><div class="kpi-value tabular">${active}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#15803D;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.completedDeliveries'))}</span><span class="kpi-icon-sm">${ICONS.check}</span></div><div class="kpi-value tabular">${completed}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0F766E;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.vehicleAvailability'))}</span><span class="kpi-icon-sm">${ICONS.logistics}</span></div><div class="kpi-value tabular">${availVehicles} / ${state.transportOffers.length}</div></div>
        </div>

        <div class="dash-split">
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('log.bookingsTab'))}</h2><button type="button" class="btn btn-soft btn-sm" data-action="navigate" data-screen="logistics">${esc(t('common.viewDetails'))}</button></div>
            <div class="table-wrap"><table class="data-table responsive-cards">
              <thead><tr><th>${esc(t('log.colBookingId'))}</th><th>${esc(t('log.colRoute'))}</th><th>${esc(t('log.colCapacity'))}</th><th>${esc(t('common.status'))}</th></tr></thead>
              <tbody>${assigned.map(tb => `<tr><td><strong>${esc(tb.id)}</strong></td><td>${esc(tb.pickup)} → ${esc(tb.destination)}</td><td class="tabular">${tb.usedCapacity}/${tb.totalCapacity} ${esc(tb.unit)}</td><td>${statusPill(tb.status)}</td></tr>`).join('')}</tbody>
            </table></div>
          </div>
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('log.offersTab'))}</h2></div>
            <div class="card-body" style="display:flex;flex-direction:column;gap:10px;">
              ${state.transportOffers.map(o => `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);"><div><div style="font-weight:600;font-size:13px;">${esc(o.vehicleType)}</div><div class="field-hint">${esc(o.route)} · ${o.capacity} ${esc(o.unit)}</div></div>${statusPill(o.availabilityStatus)}</div>`).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (role === 'warehouse_manager') {
      const myWh = state.warehouses;
      const totalCap = myWh.reduce((s, w) => s + w.totalCapacity, 0);
      const availCap = myWh.reduce((s, w) => s + w.availableCapacity, 0);
      const occCap = Math.max(0, totalCap - availCap);
      const incoming = state.warehouseRequests.filter(w => w.status === 'Pending' || w.status === 'Confirmed').length;
      const outgoing = state.stockRequests.filter(r => !['Cancelled', 'Rejected'].includes(r.status)).length;
      const pendingWhReqs = state.warehouseRequests.filter(w => w.status === 'Pending').length;
      return `
        <div class="page-header">
          <div class="page-header-copy">
            <h1 class="page-title">${esc(user.businessName)}</h1>
            <p class="page-subtitle">${esc(t('dash.warehouseSub'))}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-primary" data-action="navigate" data-screen="warehouses">${ICONS.warehouse} ${esc(t('qa.manageWarehouses'))}</button>
          </div>
        </div>

        <div class="kpi-ledger-strip cols-6">
          <div class="kpi-cell" style="--kpi-accent:#1D4ED8;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.totalCapacity'))}</span><span class="kpi-icon-sm">${ICONS.warehouse}</span></div><div class="kpi-value tabular">${totalCap.toLocaleString()}</div><div class="kpi-foot">${myWh[0] ? esc(myWh[0].unit) : ''}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0369A1;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.occupiedCapacity'))}</span><span class="kpi-icon-sm">${ICONS.warehouse}</span></div><div class="kpi-value tabular">${occCap.toLocaleString()}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#15803D;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.availableCapacity'))}</span><span class="kpi-icon-sm">${ICONS.warehouse}</span></div><div class="kpi-value tabular">${availCap.toLocaleString()}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#0F766E;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.incomingInventory'))}</span><span class="kpi-icon-sm">${ICONS.inventory}</span></div><div class="kpi-value tabular">${incoming}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#1D4ED8;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.outgoingInventory'))}</span><span class="kpi-icon-sm">${ICONS.requests}</span></div><div class="kpi-value tabular">${outgoing}</div></div>
          <div class="kpi-cell" style="--kpi-accent:#D97706;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.warehouseRequests'))}</span><span class="kpi-icon-sm">${ICONS.bell}</span></div><div class="kpi-value tabular">${pendingWhReqs}</div></div>
        </div>

        <div class="dash-split">
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('wh.listingsTab'))}</h2><button type="button" class="btn btn-soft btn-sm" data-action="navigate" data-screen="warehouses">${esc(t('wh.manageBtn'))}</button></div>
            <div class="card-body">
              ${myWh.map(w => `
                <div style="padding:12px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <div><strong>${esc(w.name)}</strong><div class="field-hint">${esc(w.location)} · ${esc(w.storageType)}</div></div>
                    ${statusPill(w.status)}
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;">
                    <span>${esc(t('wh.availCap'))}</span><span class="tabular"><strong>${w.availableCapacity}</strong> / ${w.totalCapacity} ${esc(w.unit)}</span>
                  </div>
                  ${renderBayGrid(w.totalCapacity, w.availableCapacity)}
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('wh.requestsTab'))} (${state.warehouseRequests.length})</h2></div>
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>ID</th><th>${esc(t('sr.requester'))}</th><th>${esc(t('wh.availCap'))}</th><th>${esc(t('common.status'))}</th></tr></thead>
              <tbody>${state.warehouseRequests.map(wr => `<tr><td><strong>${esc(wr.id)}</strong></td><td>${esc(getOrgLabel(wr.requesterId))}</td><td class="tabular">${wr.neededCapacity}</td><td>${statusPill(wr.status)}</td></tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>
      `;
    }

    // MSME Owner Dashboard
    const ownInv = state.inventory;
    const privateCount = ownInv.filter(i => !i.isShared).length;
    const sharedCount = ownInv.filter(i => i.isShared).length;
    const availUnits = ownInv.reduce((s, i) => s + Number(i.qty || 0), 0);
    const incomingReqs = state.stockRequests.filter(r => r.providerId === user.orgId).length;
    const outgoingReqs = state.stockRequests.filter(r => r.requesterId === user.orgId).length;
    const lowOrOutItems = ownInv.filter(i => ['Low Stock', 'Out of Stock'].includes(getStockStatus(i)));
    const healthyCount = Math.max(0, ownInv.length - lowOrOutItems.length);
    const healthyPct = ownInv.length > 0 ? Math.round((healthyCount / ownInv.length) * 100) : 100;

    const quickActions = [
      { label: t('qa.addInventory'), icon: 'plus', action: 'open-modal', modal: 'add-inventory' },
      { label: t('qa.shareSurplus'), icon: 'shared', action: 'navigate', screen: 'inventory' },
      { label: t('qa.findStock'), icon: 'search', action: 'navigate', screen: 'shared-inventory' },
      { label: t('qa.requestStock'), icon: 'requests', action: 'navigate', screen: 'stock-requests' },
      { label: t('qa.findWarehouse'), icon: 'warehouse', action: 'navigate', screen: 'warehouses' },
      { label: t('qa.bookTransport'), icon: 'logistics', action: 'open-modal', modal: 'book-transport' }
    ];

    return `
      <div class="page-header">
        <div class="page-header-copy">
          <h1 class="page-title">${esc(user.businessName)}</h1>
          <p class="page-subtitle">${esc(t('dash.msmeSub'))}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary" data-action="open-modal" data-modal="add-inventory">${ICONS.plus} ${esc(t('inv.addBtn'))}</button>
          <button type="button" class="btn btn-secondary" data-action="open-guided">${ICONS.play} ${esc(t('nav.guidedDemo'))}</button>
        </div>
      </div>

      <div class="kpi-ledger-strip cols-6">
        <div class="kpi-cell" style="--kpi-accent:#1D4ED8;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.totalInventory'))}</span><span class="kpi-icon-sm">${ICONS.inventory}</span></div><div class="kpi-value tabular">${ownInv.length}</div><div class="kpi-foot">${esc(t('inv.lowOutCount', { count: lowOrOutItems.length }))}</div></div>
        <div class="kpi-cell" style="--kpi-accent:#475569;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.privateItems'))}</span><span class="kpi-icon-sm">${ICONS.lock}</span></div><div class="kpi-value tabular">${privateCount}</div></div>
        <div class="kpi-cell" style="--kpi-accent:#0F766E;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.sharedInventory'))}</span><span class="kpi-icon-sm">${ICONS.shared}</span></div><div class="kpi-value tabular">${sharedCount}</div></div>
        <div class="kpi-cell" style="--kpi-accent:#15803D;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.availableStock'))}</span><span class="kpi-icon-sm">${ICONS.inventory}</span></div><div class="kpi-value tabular">${availUnits.toLocaleString()}</div></div>
        <div class="kpi-cell" style="--kpi-accent:#0369A1;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.incomingReq'))}</span><span class="kpi-icon-sm">${ICONS.requests}</span></div><div class="kpi-value tabular">${incomingReqs}</div></div>
        <div class="kpi-cell" style="--kpi-accent:#D97706;"><div class="kpi-top"><span class="kpi-label">${esc(t('kpi.outgoingReq'))}</span><span class="kpi-icon-sm">${ICONS.requests}</span></div><div class="kpi-value tabular">${outgoingReqs}</div></div>
      </div>

      <div class="command-grid">
        ${quickActions.map(qa => `
          <button type="button" class="command-row-btn" data-action="${qa.action}" ${qa.screen ? `data-screen="${qa.screen}"` : ''} ${qa.modal ? `data-modal="${qa.modal}"` : ''}>
            <span class="command-row-left"><span class="command-icon">${ICONS[qa.icon]}</span><span class="command-title">${esc(qa.label)}</span></span>
            <span style="color:var(--text-muted);font-size:14px;">›</span>
          </button>
        `).join('')}
      </div>

      <div class="dash-split">
        <div style="display:flex;flex-direction:column;gap:18px;min-width:0;">
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('dash.marketplacePreview'))}</h2><button type="button" class="btn btn-soft btn-sm" data-action="navigate" data-screen="shared-inventory">${esc(t('dash.sourceSurplus'))}</button></div>
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>${esc(t('inv.colProduct'))}</th><th>${esc(t('inv.colOwner'))}</th><th>${esc(t('mkt.availSurplus'))}</th><th>${esc(t('common.actions'))}</th></tr></thead>
              <tbody>
                ${state.marketplace.filter(m => m.ownerId !== user.orgId).slice(0, 4).map(m => `
                  <tr>
                    <td><strong>${esc(m.name)}</strong><div class="field-hint">${esc(m.category)}</div></td>
                    <td>${esc(getOrgLabel(m.ownerId))}</td>
                    <td class="tabular">${m.qtyHidden ? esc(t('mkt.qtyHidden')) : `${getAvailableSurplus(m)} ${esc(m.unit)}`}</td>
                    <td><button type="button" class="btn btn-primary btn-sm" ${getAvailableSurplus(m) <= 0 ? 'disabled' : ''} data-action="open-modal" data-modal="request-stock" data-id="${m.id}">${esc(t('mkt.requestBtn'))}</button></td>
                  </tr>
                `).join('') || `<tr><td colspan="4" class="field-hint">${esc(t('mkt.empty'))}</td></tr>`}
              </tbody>
            </table></div>
          </div>

          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('dash.recentActivity'))}</h2><span class="field-hint">${esc(t('dash.liveLedger'))}</span></div>
            <div class="table-wrap"><table class="data-table responsive-cards">
              <thead><tr><th>Timestamp</th><th>Actor</th><th>Activity</th><th>Ref</th></tr></thead>
              <tbody>${state.activities.slice(0, 6).map(act => `<tr><td class="tabular field-hint" style="white-space:nowrap;">${esc(act.timestamp)}</td><td style="font-weight:600;">${esc(act.actor)}</td><td>${esc(act.action)}</td><td class="tabular"><span class="pill pill-slate">${esc(act.reference)}</span></td></tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px;min-width:0;">
          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('inv.readiness'))}</h2></div>
            <div class="card-body">
              <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;">
                <span>${esc(t('inv.readiness'))}</span><span class="tabular">${esc(t('inv.healthyFoot', { healthy: healthyCount, total: ownInv.length, pct: healthyPct }))}</span>
              </div>
              <div class="capacity-bar"><div class="capacity-fill" style="width:${healthyPct}%;background:#15803D;"></div></div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h2 class="section-title">${esc(t('dash.watchlistTitle'))} (${lowOrOutItems.length})</h2><button type="button" class="btn btn-ghost btn-sm" data-action="navigate" data-screen="shared-inventory">${esc(t('dash.sourceSurplus'))}</button></div>
            <div class="card-body" style="padding:12px 18px;">
              ${lowOrOutItems.length === 0 ? `<div class="field-hint">${esc(t('dash.allHealthy'))}</div>` : lowOrOutItems.slice(0, 5).map(it => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);">
                  <div><div style="font-weight:600;font-size:13px;">${esc(it.name)}</div><div class="field-hint tabular">${it.qty} / ${it.minLevel} ${esc(it.unit)}</div></div>
                  ${statusPill(getStockStatus(it))}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 9. ADMIN & CLUSTER MANAGER USER / MSME MANAGEMENT SCREENS
  // =========================================================================
  function renderAdminUsers(user) {
    const isAdmin = user.role === 'admin';
    const roleF = state.ui.adminRoleFilter || 'all';
    const q = (state.ui.adminSearch || '').trim().toLowerCase();

    const rows = state.managedUsers.filter(u => {
      if (roleF !== 'all' && u.role !== roleF) return false;
      if (q && !`${u.name} ${u.email} ${u.organizationName} ${u.location}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return `
      <div class="page-header">
        <div class="page-header-copy">
          <h1 class="page-title">${esc(isAdmin ? t('adm.usersTitle') : t('adm.clusterMsmesTitle'))}</h1>
          <p class="page-subtitle">${esc(isAdmin ? t('adm.usersSub') : t('adm.clusterMsmesSub'))}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary" data-action="open-modal" data-modal="create-user">${ICONS.plus} ${esc(t('adm.addUserBtn'))}</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="field" style="flex:2 1 220px;">
          <label for="adm-search">${esc(t('common.search'))}</label>
          <input id="adm-search" type="search" class="input" data-filter="adminSearch" value="${esc(state.ui.adminSearch || '')}" placeholder="${esc(t('adm.colName'))}, ${esc(t('adm.colOrg'))}, ${esc(t('adm.colEmail'))}..." />
        </div>
        ${isAdmin ? `
          <div class="field">
            <label for="adm-role">${esc(t('adm.colRole'))}</label>
            <select id="adm-role" class="select" data-filter="adminRoleFilter">
              <option value="all">${esc(t('adm.allRoles'))}</option>
              ${['admin', 'msme', 'cluster_manager', 'logistics', 'warehouse_manager'].map(r => `<option value="${r}" ${roleF === r ? 'selected' : ''}>${esc(tRole(r))}</option>`).join('')}
            </select>
          </div>
        ` : ''}
      </div>

      <div class="card">
        <div class="table-wrap"><table class="data-table responsive-cards">
          <thead>
            <tr>
              <th>${esc(t('adm.colName'))}</th><th>${esc(t('adm.colRole'))}</th><th>${esc(t('adm.colOrg'))}</th>
              <th>${esc(t('adm.colEmail'))}</th><th>${esc(t('adm.colCluster'))}</th><th>${esc(t('adm.colStatus'))}</th><th>${esc(t('common.actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(u => `
              <tr>
                <td data-label="${esc(t('adm.colName'))}"><strong>${esc(u.name)}</strong><div class="field-hint tabular">${esc(u.id)}</div></td>
                <td data-label="${esc(t('adm.colRole'))}"><span class="pill pill-blue">${esc(tRole(u.role))}</span></td>
                <td data-label="${esc(t('adm.colOrg'))}">${esc(u.organizationName)}<div class="field-hint">${esc(u.location)}</div></td>
                <td data-label="${esc(t('adm.colEmail'))}">${esc(u.email)}</td>
                <td data-label="${esc(t('adm.colCluster'))}">${esc(u.assignedWarehouseId || u.clusterId || 'Platform')}</td>
                <td data-label="${esc(t('adm.colStatus'))}">${statusPill(u.accountStatus)}</td>
                <td data-label="${esc(t('common.actions'))}">
                  ${isAdmin && u.id !== user.id ? `
                    <button type="button" class="btn ${u.accountStatus === 'active' ? 'btn-danger' : 'btn-teal'} btn-sm" data-action="toggle-user-status" data-id="${u.id}">
                      ${esc(u.accountStatus === 'active' ? t('adm.deactivate') : t('adm.activate'))}
                    </button>
                  ` : !isAdmin && u.role === 'msme' ? `
                    <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-cluster-msme" data-id="${u.orgId}">
                      ${esc(t('common.edit'))}
                    </button>
                  ` : '<span class="field-hint">—</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>
      </div>
    `;
  }

  // =========================================================================
  // 10. INVENTORY MANAGEMENT (PRIVATE BY DEFAULT + "SHARE WITH EVERYONE")
  // =========================================================================
  function renderInventory(user) {
    const isOwner = user.role === 'msme';
    const isMonitor = user.role === 'admin' || user.role === 'cluster_manager';
    const searchQ = (state.ui.invSearch || '').trim().toLowerCase();
    const catF = state.ui.invCategory || 'all';
    const statusF = state.ui.invStatus || 'all';
    const shareF = state.ui.invShareFilter || 'all';
    const ownerF = state.ui.invOwner || 'all';

    const baseItems = state.inventory;
    const categories = [...new Set(baseItems.map(i => i.category))];

    const filtered = baseItems.filter(item => {
      const st = getStockStatus(item);
      if (searchQ && !`${item.name} ${item.barcode || ''} ${item.description || ''} ${item.id} ${item.warehouse}`.toLowerCase().includes(searchQ)) return false;
      if (catF !== 'all' && item.category !== catF) return false;
      if (statusF !== 'all' && st !== statusF) return false;
      if (shareF === 'private' && item.isShared) return false;
      if (shareF === 'shared' && !item.isShared) return false;
      if (isMonitor && ownerF !== 'all' && item.ownerId !== ownerF) return false;
      return true;
    });

    return `
      <div class="page-header">
        <div class="page-header-copy">
          <h1 class="page-title">${esc(t('inv.title'))}</h1>
          <p class="page-subtitle">${esc(isOwner ? t('inv.subMsme') : t('inv.subMonitor'))}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary" data-action="refresh-inventory">${ICONS.refresh} ${esc(t('inv.refreshBtn'))}</button>
          <button type="button" class="btn btn-secondary" data-action="generate-inv-report">${ICONS.doc} ${esc(t('doc.stockReportBtn'))}</button>
          ${isOwner ? `<button type="button" class="btn btn-secondary" data-action="open-modal" data-modal="scan-barcode">${ICONS.scan} ${esc(t('inv.scanBtn'))}</button>` : ''}
          ${isOwner ? `<button type="button" class="btn btn-primary" data-action="open-modal" data-modal="add-inventory">${ICONS.plus} ${esc(t('inv.addBtn'))}</button>` : ''}
        </div>
      </div>

      <div class="filter-bar">
        <div class="field" style="flex:2 1 200px;">
          <label for="inv-search">${esc(t('inv.searchLabel'))}</label>
          <input id="inv-search" class="input" type="search" placeholder="${esc(t('inv.searchPh'))}" value="${esc(state.ui.invSearch || '')}" data-filter="invSearch" />
        </div>
        ${isMonitor ? `
          <div class="field">
            <label for="inv-owner">${esc(t('inv.colOwner'))}</label>
            <select id="inv-owner" class="select" data-filter="invOwner">
              <option value="all">${esc(t('common.all'))}</option>
              ${state.directory.filter(u => u.role === 'msme').map(m => `<option value="${m.id}" ${ownerF === m.id ? 'selected' : ''}>${esc(m.businessName)}</option>`).join('')}
            </select>
          </div>
        ` : ''}
        <div class="field">
          <label for="inv-cat">${esc(t('inv.catLabel'))}</label>
          <select id="inv-cat" class="select" data-filter="invCategory">
            <option value="all">${esc(t('common.all'))}</option>
            ${categories.map(c => `<option value="${esc(c)}" ${catF === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="inv-status">${esc(t('inv.statusLabel'))}</label>
          <select id="inv-status" class="select" data-filter="invStatus">
            <option value="all">${esc(t('common.all'))}</option>
            ${['In Stock', 'Surplus', 'Low Stock', 'Out of Stock'].map(s => `<option value="${s}" ${statusF === s ? 'selected' : ''}>${esc(tStatus(s))}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="inv-share-f">${esc(t('inv.shareFilterLabel'))}</label>
          <select id="inv-share-f" class="select" data-filter="invShareFilter">
            <option value="all">${esc(t('common.all'))}</option>
            <option value="private" ${shareF === 'private' ? 'selected' : ''}>${esc(t('inv.privateOnly'))}</option>
            <option value="shared" ${shareF === 'shared' ? 'selected' : ''}>${esc(t('inv.sharedOnly'))}</option>
          </select>
        </div>
        <div class="filter-actions"><button type="button" class="btn btn-secondary" data-action="clear-inv-filters">${esc(t('common.clear'))}</button></div>
      </div>

      <div class="card">
        <div class="inv-summary-dock">
          <div class="inv-summary-item"><span class="field-hint">${esc(tStatus('In Stock'))}</span><strong class="tabular" style="color:var(--green-accent);">${baseItems.filter(i => getStockStatus(i) === 'In Stock').length}</strong></div>
          <div class="inv-summary-item"><span class="field-hint">${esc(t('inv.sharedBadge'))}</span><strong class="tabular" style="color:var(--teal-accent);">${baseItems.filter(i => i.isShared).length}</strong></div>
          <div class="inv-summary-item"><span class="field-hint">${esc(t('inv.privateBadge'))}</span><strong class="tabular">${baseItems.filter(i => !i.isShared).length}</strong></div>
          <div class="inv-summary-item"><span class="field-hint">${esc(tStatus('Low Stock'))} / ${esc(tStatus('Out of Stock'))}</span><strong class="tabular" style="color:var(--red-accent);">${baseItems.filter(i => ['Low Stock', 'Out of Stock'].includes(getStockStatus(i))).length}</strong></div>
        </div>
        <div class="card-header">
          <h2 class="section-title">${esc(t('inv.ledgerTitle'))} (${filtered.length})</h2>
          <span class="field-hint">${esc(t('inv.shareHelp'))}</span>
        </div>
        ${filtered.length === 0 ? `
          <div class="empty-state">
            <div style="margin-bottom:12px;">${renderEmptySvg('crate')}</div>
            <div style="font-weight:600;color:var(--text-primary);margin-bottom:8px;">${esc(t('inv.empty'))}</div>
            <button type="button" class="btn btn-secondary" data-action="clear-inv-filters">${esc(t('common.resetFilters'))}</button>
          </div>
        ` : `
          <div class="table-wrap">
            <table class="data-table responsive-cards">
              <thead>
                <tr>
                  <th>${esc(t('inv.colProduct'))}</th><th>${esc(t('inv.colId'))}</th>${isMonitor ? `<th>${esc(t('inv.colOwner'))}</th>` : ''}
                  <th>${esc(t('inv.colCategory'))}</th><th>${esc(t('inv.colQty'))}</th><th>${esc(t('inv.colLocation'))}</th>
                  <th>${esc(t('inv.colStatus'))}</th><th>${esc(t('inv.colSharing'))}</th>${isOwner ? `<th>${esc(t('inv.colActions'))}</th>` : ''}
                </tr>
              </thead>
              <tbody>
                ${filtered.map(item => {
                  const st = getStockStatus(item);
                  const reserved = getReservedQtyForItem(item);
                  const targetRef = Math.max(1, item.minLevel * 2);
                  const meterPct = Math.min(100, Math.round((item.qty / targetRef) * 100));
                  const meterColor = st === 'Out of Stock' ? '#DC2626' : st === 'Low Stock' ? '#D97706' : st === 'Surplus' ? '#0F766E' : '#15803D';
                  return `
                    <tr>
                      <td data-label="${esc(t('inv.colProduct'))}">
                        <strong>${esc(item.name)}</strong>
                        ${item.description ? `<div class="field-hint">${esc(item.description)}</div>` : ''}
                        ${item.isShared ? `<div style="font-size:12px;color:var(--teal-accent);margin-top:2px;">${esc(t('inv.sharedBadge'))}: ${item.sharedQty} ${esc(item.unit)}${reserved > 0 ? ` · ${reserved} reserved` : ''}</div>` : ''}
                      </td>
                      <td data-label="${esc(t('inv.colId'))}" class="tabular">
                        <div>${esc(item.id)}</div>
                        ${item.barcode ? `<div class="barcode-chip" dir="ltr">${esc(item.barcode)}</div>` : ''}
                      </td>
                      ${isMonitor ? `<td data-label="${esc(t('inv.colOwner'))}">${esc(getOrgLabel(item.ownerId))}</td>` : ''}
                      <td data-label="${esc(t('inv.colCategory'))}">${esc(item.category)}</td>
                      <td data-label="${esc(t('inv.colQty'))}" class="tabular">
                        <div class="stock-meter-wrap">
                          <div style="display:inline-flex;align-items:center;gap:6px;">
                            ${isOwner ? `<button type="button" class="btn btn-secondary btn-sm" style="min-height:24px;height:24px;padding:0 7px;" data-action="adj-qty" data-id="${item.id}" data-qty="${Math.max(0, item.qty - 10)}">-</button>` : ''}
                            <strong>${item.qty}</strong> ${esc(item.unit)}
                            ${isOwner ? `<button type="button" class="btn btn-secondary btn-sm" style="min-height:24px;height:24px;padding:0 7px;" data-action="adj-qty" data-id="${item.id}" data-qty="${item.qty + 10}">+</button>` : ''}
                          </div>
                          <div class="stock-meter"><div class="stock-meter-fill" style="width:${meterPct}%;background:${meterColor};"></div></div>
                        </div>
                      </td>
                      <td data-label="${esc(t('inv.colLocation'))}">${esc(item.warehouse)}</td>
                      <td data-label="${esc(t('inv.colStatus'))}">${statusPill(st)}</td>
                      <td data-label="${esc(t('inv.colSharing'))}">
                        ${isOwner ? `
                          <label class="share-toggle-box ${item.isShared ? 'is-shared' : ''}" style="cursor:pointer;">
                            <input type="checkbox" data-action="toggle-share-everyone" data-id="${item.id}" ${item.isShared ? 'checked' : ''} ${item.qty <= 0 && !item.isShared ? 'disabled' : ''} />
                            <span>${esc(item.isShared ? t('inv.sharedBadge') : t('inv.privateBadge'))}</span>
                          </label>
                        ` : `<span class="pill ${item.isShared ? 'pill-teal' : 'pill-slate'}">${esc(item.isShared ? t('inv.sharedBadge') : t('inv.privateBadge'))}</span>`}
                      </td>
                      ${isOwner ? `
                        <td data-label="${esc(t('inv.colActions'))}">
                          <div class="table-actions">
                            <button type="button" class="btn btn-secondary btn-sm" data-action="open-modal" data-modal="edit-inventory" data-id="${item.id}">${esc(t('common.edit'))}</button>
                            <button type="button" class="btn btn-soft btn-sm" data-action="open-modal" data-modal="share-surplus" data-id="${item.id}">${esc(t('inv.shareSurplusBtn'))}</button>
                            <button type="button" class="btn btn-danger btn-sm" data-action="open-modal" data-modal="delete-inventory" data-id="${item.id}" aria-label="${esc(t('common.delete'))}">${ICONS.trash}</button>
                          </div>
                        </td>
                      ` : ''}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  // =========================================================================
  // 11. SHARED INVENTORY MARKETPLACE (EXPLICITLY SHARED ONLY)
  // =========================================================================
  function renderSharedInventory(user) {
    const isMsme = user.role === 'msme';
    const isMonitor = !isMsme;
    const ownerObj = getUser(user.orgId) || {};
    const prefs = ownerObj.sharingPreferences || { mode: 'all', selectedItemIds: [], hideQty: false, visibility: 'all' };
    const searchQ = (state.ui.sharedSearch || '').trim().toLowerCase();
    const catFilter = state.ui.sharedCategory || 'all';
    const locFilter = state.ui.sharedLocation || 'all';
    const minQty = Number(state.ui.sharedMinQty || 0);
    const sortBy = state.ui.sharedSort || 'default';
    const viewMode = state.ui.marketView || 'cards';

    const allShared = state.marketplace;
    const categories = [...new Set(allShared.map(i => i.category))];
    const locations = [...new Set(allShared.map(i => (getUser(i.ownerId) || {}).location).filter(Boolean))];

    const filtered = allShared.filter(item => {
      const owner = getUser(item.ownerId) || {};
      const avail = getAvailableSurplus(item);
      if (searchQ && !`${item.name} ${item.description || ''} ${item.id} ${item.category} ${owner.businessName || ''} ${owner.location || ''}`.toLowerCase().includes(searchQ)) return false;
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (locFilter !== 'all' && owner.location !== locFilter) return false;
      if (minQty > 0 && !item.qtyHidden && avail < minQty) return false;
      return true;
    });

    if (sortBy === 'qty_desc') {
      filtered.sort((a, b) => (b.qtyHidden ? -1 : getAvailableSurplus(b)) - (a.qtyHidden ? -1 : getAvailableSurplus(a)));
    } else if (sortBy === 'qty_asc') {
      filtered.sort((a, b) => (a.qtyHidden ? 1e9 : getAvailableSurplus(a)) - (b.qtyHidden ? 1e9 : getAvailableSurplus(b)));
    } else if (sortBy === 'name_asc') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    return `
      <div class="page-header">
        <div class="page-header-copy">
          <h1 class="page-title">${esc(t('mkt.title'))}</h1>
          <p class="page-subtitle">${esc(t('mkt.sub'))}</p>
        </div>
        <div class="page-actions">
          <div class="tabs">
            <button type="button" class="tab-btn ${viewMode === 'cards' ? 'active' : ''}" data-action="set-market-view" data-mode="cards">${ICONS.grid} ${esc(t('mkt.cardsBtn'))}</button>
            <button type="button" class="tab-btn ${viewMode === 'table' ? 'active' : ''}" data-action="set-market-view" data-mode="table">${ICONS.list} ${esc(t('mkt.tableBtn'))}</button>
          </div>
          ${isMsme ? `<button type="button" class="btn btn-secondary" data-action="open-drawer" data-drawer="privacy">${ICONS.lock} ${esc(t('mkt.privacyBtn'))}</button>` : ''}
        </div>
      </div>

      <div class="filter-bar">
        <div class="field" style="flex:2 1 220px;">
          <label for="shared-search">${esc(t('mkt.searchLabel'))}</label>
          <input id="shared-search" class="input" type="search" placeholder="${esc(t('mkt.searchPh'))}" value="${esc(state.ui.sharedSearch || '')}" data-filter="sharedSearch" />
        </div>
        <div class="field">
          <label for="shared-cat">${esc(t('inv.catLabel'))}</label>
          <select id="shared-cat" class="select" data-filter="sharedCategory">
            <option value="all">${esc(t('common.all'))}</option>
            ${categories.map(c => `<option value="${esc(c)}" ${catFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="shared-loc">${esc(t('mkt.locLabel'))}</label>
          <select id="shared-loc" class="select" data-filter="sharedLocation">
            <option value="all">${esc(t('common.all'))}</option>
            ${locations.map(l => `<option value="${esc(l)}" ${locFilter === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="shared-min">${esc(t('mkt.minQtyLabel'))}</label>
          <input id="shared-min" class="input" type="number" min="0" placeholder="0" value="${minQty || ''}" data-filter="sharedMinQty" />
        </div>
        <div class="field">
          <label for="shared-sort">${esc(t('mkt.sortLabel'))}</label>
          <select id="shared-sort" class="select" data-filter="sharedSort">
            <option value="default" ${sortBy === 'default' ? 'selected' : ''}>${esc(t('mkt.sortDefault'))}</option>
            <option value="qty_desc" ${sortBy === 'qty_desc' ? 'selected' : ''}>${esc(t('mkt.sortQtyDesc'))}</option>
            <option value="qty_asc" ${sortBy === 'qty_asc' ? 'selected' : ''}>${esc(t('mkt.sortQtyAsc'))}</option>
            <option value="name_asc" ${sortBy === 'name_asc' ? 'selected' : ''}>${esc(t('mkt.sortNameAsc'))}</option>
          </select>
        </div>
        <div class="filter-actions"><button type="button" class="btn btn-secondary" data-action="clear-shared-filters">${esc(t('common.clear'))}</button></div>
      </div>

      ${isMsme ? `
        <div class="card" style="margin-bottom:16px;">
          <div class="card-body" style="padding:12px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div style="font-size:13px;color:var(--text-secondary);">
              <strong>${esc(t('prof.sharingScope'))}:</strong> ${esc(prefs.mode === 'all' ? t('prof.shareAll') : t('prof.shareSelected'))}
              · <strong>${esc(t('prof.marketVis'))}:</strong> ${esc(prefs.visibility === 'cluster' ? t('prof.clusterOnly') : t('prof.allMsmes'))}
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-action="open-drawer" data-drawer="privacy">${esc(t('mkt.privacyBtn'))}</button>
          </div>
        </div>
      ` : ''}

      ${filtered.length === 0 ? `
        <div class="card"><div class="empty-state">
          <div style="margin-bottom:12px;">${renderEmptySvg('crate')}</div>
          <div style="font-weight:600;color:var(--text-primary);margin-bottom:8px;">${esc(t('mkt.empty'))}</div>
          <button type="button" class="btn btn-secondary" data-action="clear-shared-filters">${esc(t('common.resetFilters'))}</button>
        </div></div>
      ` : viewMode === 'cards' ? `
        <div class="grid-3">
          ${filtered.map(item => {
            const owner = getUser(item.ownerId) || {};
            const avail = getAvailableSurplus(item);
            const status = getListingAvailability(item);
            const isOwn = item.ownerId === user.orgId;
            const hideQty = Boolean(item.qtyHidden);
            const availPct = item.sharedQty > 0 ? Math.round((avail / item.sharedQty) * 100) : 0;
            return `
              <div class="market-card">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                    <span class="pill pill-slate">${esc(item.category)}</span>
                    ${statusPill(status)}
                  </div>
                  <h3 style="font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--heading-color);margin-bottom:3px;">${esc(item.name)}</h3>
                  <div style="font-size:12px;color:var(--text-muted);" class="tabular">${esc(item.id)} · ${esc(owner.businessName || item.ownerId)}</div>
                  ${item.description ? `<p style="font-size:12.5px;color:var(--text-secondary);margin-top:8px;">${esc(item.description)}</p>` : ''}
                </div>

                <div class="market-metrics-band" style="flex-direction:column;align-items:stretch;gap:8px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
                    <div>
                      <div class="field-hint">${esc(t('mkt.availSurplus'))}</div>
                      <div style="font-weight:700;font-size:15.5px;color:var(--heading-color);margin-top:2px;" class="tabular">
                        ${hideQty ? `<span style="color:var(--teal-accent);">${esc(t('mkt.qtyHidden'))}</span>` : `${avail.toLocaleString()} ${esc(item.unit)}`}
                      </div>
                    </div>
                    <div style="text-align:end;">
                      <div class="field-hint">${esc(t('mkt.locLabel'))}</div>
                      <div style="font-weight:600;font-size:13px;color:var(--text-primary);margin-top:2px;">${esc(owner.location || '—')}</div>
                    </div>
                  </div>
                  ${!hideQty ? `<div class="capacity-bar" style="height:5px;"><div class="capacity-fill" style="width:${availPct}%;background:${availPct < 50 ? '#D97706' : '#0F766E'};"></div></div>` : ''}
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="pill pill-teal">${esc(t('inv.sharedBadge'))}</span>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-secondary btn-sm" data-action="open-modal" data-modal="shared-detail" data-id="${item.id}">${esc(t('mkt.viewDetails'))}</button>
                    ${isOwn ? `<span class="pill pill-slate">${esc(t('mkt.yourListing'))}</span>`
                      : isMonitor ? `<span class="field-hint">${esc(t('common.viewOnly'))}</span>`
                      : `<button type="button" class="btn btn-primary btn-sm" ${avail <= 0 ? 'disabled' : ''} data-action="open-modal" data-modal="request-stock" data-id="${item.id}">${esc(avail <= 0 ? t('mkt.fullyReserved') : t('mkt.requestBtn'))}</button>`}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table responsive-cards">
              <thead>
                <tr>
                  <th>${esc(t('inv.colOwner'))}</th><th>${esc(t('inv.colProduct'))}</th><th>${esc(t('inv.colCategory'))}</th>
                  <th>${esc(t('mkt.availSurplus'))}</th><th>${esc(t('mkt.locLabel'))}</th><th>${esc(t('inv.colStatus'))}</th><th>${esc(t('mkt.shareStatus'))}</th><th>${esc(t('common.actions'))}</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(item => {
                  const owner = getUser(item.ownerId) || {};
                  const avail = getAvailableSurplus(item);
                  const status = getListingAvailability(item);
                  const isOwn = item.ownerId === user.orgId;
                  const hideQty = Boolean(item.qtyHidden);
                  return `
                    <tr>
                      <td data-label="${esc(t('inv.colOwner'))}"><strong>${esc(owner.businessName || item.ownerId)}</strong></td>
                      <td data-label="${esc(t('inv.colProduct'))}"><strong>${esc(item.name)}</strong><div class="field-hint">${esc(item.description || item.id)}</div></td>
                      <td data-label="${esc(t('inv.colCategory'))}">${esc(item.category)}</td>
                      <td data-label="${esc(t('mkt.availSurplus'))}" class="tabular">${hideQty ? esc(t('mkt.qtyHidden')) : `<strong>${avail}</strong> ${esc(item.unit)}`}</td>
                      <td data-label="${esc(t('mkt.locLabel'))}">${esc(owner.location || '—')}</td>
                      <td data-label="${esc(t('inv.colStatus'))}">${statusPill(status)}</td>
                      <td data-label="${esc(t('mkt.shareStatus'))}"><span class="pill pill-teal">${esc(t('inv.sharedBadge'))}</span></td>
                      <td data-label="${esc(t('common.actions'))}">
                        ${isOwn ? `<span class="pill pill-slate">${esc(t('mkt.yourListing'))}</span>`
                          : isMonitor ? `<span class="field-hint">${esc(t('common.viewOnly'))}</span>`
                          : `<button type="button" class="btn btn-primary btn-sm" ${avail <= 0 ? 'disabled' : ''} data-action="open-modal" data-modal="request-stock" data-id="${item.id}">${esc(avail <= 0 ? t('mkt.fullyReserved') : t('mkt.requestBtn'))}</button>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;
  }

  // =========================================================================
  // 12. STOCK REQUESTS WORKFLOW
  // =========================================================================
  function renderStockRequests(user) {
    const isMsme = user.role === 'msme';
    const tab = !isMsme ? 'all' : (state.ui.stockRequestsTab || 'incoming');
    const incoming = state.stockRequests.filter(r => r.providerId === user.orgId);
    const outgoing = state.stockRequests.filter(r => r.requesterId === user.orgId);
    const list = tab === 'all' ? state.stockRequests : tab === 'incoming' ? incoming : outgoing;

    function renderProgressTrack(status) {
      const steps = ['Pending', 'Approved', 'Ready for Pickup', 'In Transit', 'Completed'];
      if (status === 'Rejected' || status === 'Cancelled') {
        return `<div class="stepper"><div class="step-node done"><div class="step-dot">${ICONS.check}</div><div class="step-label">${esc(tStatus('Pending'))}</div></div><div class="step-node ${status.toLowerCase()}"><div class="step-dot">${ICONS.x}</div><div class="step-label">${esc(tStatus(status))}</div></div></div>`;
      }
      const norm = status === 'Accepted' ? 'Approved' : status === 'Delivered' ? 'Completed' : status;
      const currentIdx = steps.indexOf(norm);
      return `<div class="stepper">${steps.map((st, idx) => {
        const cls = idx < currentIdx ? 'done' : idx === currentIdx ? (st === 'Completed' ? 'done' : 'current') : '';
        const dot = idx < currentIdx || (st === 'Completed' && idx === currentIdx) ? ICONS.check : (idx + 1);
        return `<div class="step-node ${cls}"><div class="step-dot">${dot}</div><div class="step-label">${esc(tStatus(st))}</div></div>`;
      }).join('')}</div>`;
    }

    function nextManualStep(status) {
      if (status === 'Approved' || status === 'Accepted') return 'Ready for Pickup';
      if (status === 'Ready for Pickup') return 'In Transit';
      if (status === 'In Transit') return 'Completed';
      return null;
    }

    return `
      <div class="page-header">
        <div class="page-header-copy">
          <h1 class="page-title">${esc(t('sr.title'))}</h1>
          <p class="page-subtitle">${esc(t('sr.sub'))}</p>
        </div>
        <div class="page-actions">
          ${isMsme ? `<button type="button" class="btn btn-primary" data-action="navigate" data-screen="shared-inventory">${esc(t('sr.findStockBtn'))}</button>` : ''}
        </div>
      </div>

      <div style="margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div class="tabs">
          ${isMsme ? `
            <button type="button" class="tab-btn ${tab === 'incoming' ? 'active' : ''}" data-action="set-tab" data-screen="stock-requests" data-tab="incoming">${esc(t('sr.incomingTab'))} <span class="tab-count">${incoming.length}</span></button>
            <button type="button" class="tab-btn ${tab === 'outgoing' ? 'active' : ''}" data-action="set-tab" data-screen="stock-requests" data-tab="outgoing">${esc(t('sr.outgoingTab'))} <span class="tab-count">${outgoing.length}</span></button>
          ` : `<button type="button" class="tab-btn active">${esc(t('sr.allTab'))} <span class="tab-count">${state.stockRequests.length}</span></button>`}
        </div>
      </div>

      <div class="card">
        <div class="inv-summary-dock">
          <div class="inv-summary-item"><span class="field-hint">${esc(tStatus('Pending'))}</span><strong class="tabular" style="color:var(--amber-accent);">${list.filter(r => r.status === 'Pending').length}</strong></div>
          <div class="inv-summary-item"><span class="field-hint">${esc(tStatus('Approved'))}</span><strong class="tabular" style="color:var(--blue-accent);">${list.filter(r => r.status === 'Approved').length}</strong></div>
          <div class="inv-summary-item"><span class="field-hint">${esc(tStatus('In Transit'))}</span><strong class="tabular" style="color:var(--sky-accent);">${list.filter(r => ['Ready for Pickup', 'In Transit'].includes(r.status)).length}</strong></div>
          <div class="inv-summary-item"><span class="field-hint">${esc(tStatus('Completed'))}</span><strong class="tabular" style="color:var(--green-accent);">${list.filter(r => r.status === 'Completed').length}</strong></div>
        </div>
        ${list.length === 0 ? `
          <div class="empty-state">
            <div style="margin-bottom:12px;">${renderEmptySvg('crate')}</div>
            <div style="font-weight:600;color:var(--text-primary);margin-bottom:8px;">${esc(t('sr.empty'))}</div>
            ${isMsme ? `<button type="button" class="btn btn-primary" data-action="navigate" data-screen="shared-inventory">${esc(t('sr.findStockBtn'))}</button>` : ''}
          </div>
        ` : `
          <div class="table-wrap">
            <table class="data-table responsive-cards">
              <thead>
                <tr>
                  <th>${esc(t('sr.colReqId'))}</th><th>${esc(t('sr.colRequester'))}</th><th>${esc(t('sr.colProvider'))}</th>
                  <th>${esc(t('sr.colProductQty'))}</th><th>${esc(t('sr.colDate'))}</th><th>${esc(t('sr.colStatus'))}</th><th>${esc(t('common.actions'))}</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(req => {
                  const isProvider = isMsme && req.providerId === user.orgId;
                  const isRequester = isMsme && req.requesterId === user.orgId;
                  const nextStep = nextManualStep(req.status);
                  return `
                    <tr>
                      <td data-label="${esc(t('sr.colReqId'))}" class="tabular"><strong>${esc(req.id)}</strong><div class="field-hint">${esc(req.createdAt.slice(0, 10))}</div></td>
                      <td data-label="${esc(t('sr.colRequester'))}">${esc(getOrgLabel(req.requesterId))}</td>
                      <td data-label="${esc(t('sr.colProvider'))}">${esc(getOrgLabel(req.providerId))}</td>
                      <td data-label="${esc(t('sr.colProductQty'))}"><strong>${esc(req.product)}</strong><div class="tabular field-hint">${req.qty} ${esc(req.unit)}</div></td>
                      <td data-label="${esc(t('sr.colDate'))}" class="tabular" style="white-space:nowrap;">${esc(req.requiredDate)}</td>
                      <td data-label="${esc(t('sr.colStatus'))}" style="min-width:255px;"><div style="margin-bottom:4px;">${statusPill(req.status)}</div>${renderProgressTrack(req.status)}</td>
                      <td data-label="${esc(t('common.actions'))}">
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                          <button type="button" class="btn btn-secondary btn-sm" data-action="open-drawer" data-drawer="request-detail" data-id="${req.id}">${esc(t('common.viewDetails'))}</button>
                          ${isProvider && req.status === 'Pending' ? `
                            <button type="button" class="btn btn-primary btn-sm" data-action="accept-request" data-id="${req.id}">${esc(t('sr.approveBtn'))}</button>
                            <button type="button" class="btn btn-danger btn-sm" data-action="open-modal" data-modal="reject-request" data-id="${req.id}">${esc(t('sr.rejectBtn'))}</button>
                          ` : ''}
                          ${isRequester && ['Pending', 'Approved'].includes(req.status) ? `
                            <button type="button" class="btn btn-danger btn-sm" data-action="cancel-request" data-id="${req.id}">${esc(t('sr.cancelBtn'))}</button>
                          ` : ''}
                          ${isProvider && nextStep ? `<button type="button" class="btn btn-teal btn-sm" data-action="advance-request" data-id="${req.id}">${esc(t('sr.markNext', { status: tStatus(nextStep) }))}</button>` : ''}
                          ${isRequester && req.status === 'Approved' && !req.linkedTransportId ? `<button type="button" class="btn btn-soft btn-sm" data-action="open-modal" data-modal="book-transport" data-req-id="${req.id}">${esc(t('sr.bookTransportBtn'))}</button>` : ''}
                          ${!['Pending', 'Rejected', 'Cancelled'].includes(req.status) && isMsme ? `<button type="button" class="btn btn-soft btn-sm" data-action="preview-tx-doc" data-doc-type="STOCK_TRANSFER" data-tx-id="${req.id}">${ICONS.doc} ${esc(t('sr.transferDoc'))}</button>` : ''}
                          ${req.status === 'Completed' && isMsme ? `<button type="button" class="btn btn-secondary btn-sm" data-action="preview-tx-doc" data-doc-type="GOODS_DELIVERY" data-tx-id="${req.id}">${ICONS.download} ${esc(t('sr.deliveryNote'))}</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  // =========================================================================
  // 13. WAREHOUSES (WITH DEDICATED WAREHOUSE MANAGER WORKFLOWS)
  // =========================================================================
  function renderWarehouses(user) {
    const isWhMgr = user.role === 'warehouse_manager';
    const isMsme = user.role === 'msme';
    const tab = state.ui.warehousesTab || 'listings';
    const locF = state.ui.whLocation || 'all';
    const typeF = state.ui.whType || 'all';
    const minCap = Number(state.ui.whMinCap || 0);
    const locations = [...new Set(state.warehouses.map(w => w.location))];
    const types = ['Dry', 'Cold', 'Hazardous-safe', 'Open yard'];

    const filteredSpaces = state.warehouses.filter(w => {
      if (locF !== 'all' && w.location !== locF) return false;
      if (typeF !== 'all' && w.storageType !== typeF) return false;
      if (minCap > 0 && w.availableCapacity < minCap) return false;
      return true;
    });

    return `
      <div class="page-header">
        <div class="page-header-copy">
          <h1 class="page-title">${esc(t('wh.title'))}</h1>
          <p class="page-subtitle">${esc(isWhMgr ? t('wh.subManager') : t('wh.sub'))}</p>
        </div>
        <div class="page-actions">
          ${isMsme || isWhMgr ? `<button type="button" class="btn btn-primary" data-action="open-modal" data-modal="list-warehouse">${ICONS.plus} ${esc(t('wh.listBtn'))}</button>` : ''}
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <div class="tabs">
          <button type="button" class="tab-btn ${tab === 'listings' ? 'active' : ''}" data-action="set-tab" data-screen="warehouses" data-tab="listings">${esc(t('wh.listingsTab'))} <span class="tab-count">${state.warehouses.length}</span></button>
          <button type="button" class="tab-btn ${tab === 'requests' ? 'active' : ''}" data-action="set-tab" data-screen="warehouses" data-tab="requests">${esc(t('wh.requestsTab'))} <span class="tab-count">${state.warehouseRequests.length}</span></button>
          ${isWhMgr ? `
            <button type="button" class="tab-btn ${tab === 'stock' ? 'active' : ''}" data-action="set-tab" data-screen="warehouses" data-tab="stock">${esc(t('wh.stockTab'))} <span class="tab-count">${state.inventory.length}</span></button>
            <button type="button" class="tab-btn ${tab === 'movements' ? 'active' : ''}" data-action="set-tab" data-screen="warehouses" data-tab="movements">${esc(t('wh.movementsTab'))} <span class="tab-count">${state.stockRequests.length}</span></button>
          ` : ''}
        </div>
      </div>

      ${tab === 'listings' ? `
        <div class="filter-bar">
          <div class="field">
            <label for="wh-loc">${esc(t('wh.locLabel'))}</label>
            <select id="wh-loc" class="select" data-filter="whLocation">
              <option value="all">${esc(t('common.all'))}</option>
              ${locations.map(l => `<option value="${esc(l)}" ${locF === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="wh-type">${esc(t('wh.typeLabel'))}</label>
            <select id="wh-type" class="select" data-filter="whType">
              <option value="all">${esc(t('common.all'))}</option>
              ${types.map(tp => `<option value="${esc(tp)}" ${typeF === tp ? 'selected' : ''}>${esc(tp)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="wh-cap">${esc(t('wh.minCapLabel'))}</label>
            <input id="wh-cap" class="input" type="number" min="0" placeholder="0" value="${minCap || ''}" data-filter="whMinCap" />
          </div>
          <div class="filter-actions"><button type="button" class="btn btn-secondary" data-action="clear-wh-filters">${esc(t('common.clear'))}</button></div>
        </div>

        <div class="grid-2">
          ${filteredSpaces.map(w => {
            const pctUsed = w.totalCapacity > 0 ? Math.round(((w.totalCapacity - w.availableCapacity) / w.totalCapacity) * 100) : 0;
            const isOwn = isMsme && w.ownerId === user.orgId;
            const canManage = (isWhMgr && (w.managerId === user.id || w.id === user.assignedWarehouseId)) || (isOwn && !w.managerId) || user.role === 'admin';
            return `
              <div class="card card-lg">
                <div class="card-body">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:14px;">
                    <div>
                      <div style="font-family:var(--font-display);font-weight:700;font-size:16.5px;color:var(--heading-color);">${esc(w.name)}</div>
                      <div style="font-size:13px;color:var(--text-secondary);">${esc(w.location)}</div>
                    </div>
                    ${statusPill(w.status)}
                  </div>
                  <div class="form-row-2" style="gap:10px;margin-bottom:14px;font-size:13px;padding:12px;background:var(--bg-muted);border-radius:8px;border:1px solid var(--border);">
                    <div><span style="color:var(--text-muted);">${esc(t('wh.storageType'))}:</span> <strong>${esc(w.storageType)}</strong></div>
                    <div><span style="color:var(--text-muted);">${esc(t('wh.rate'))}:</span> <strong>${esc(w.price)}</strong></div>
                    <div><span style="color:var(--text-muted);">${esc(t('wh.availCap'))}:</span> <strong class="tabular">${w.availableCapacity.toLocaleString()} / ${w.totalCapacity.toLocaleString()} ${esc(w.unit)}</strong></div>
                    <div><span style="color:var(--text-muted);">${esc(t('wh.period'))}:</span> <strong class="tabular">${esc(w.availableFrom)} - ${esc(w.availableTo)}</strong></div>
                  </div>
                  <div style="margin-bottom:14px;">
                    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:6px;">
                      <span>${esc(t('inv.bayLabel'))}</span><span class="tabular">${pctUsed}%</span>
                    </div>
                    ${renderBayGrid(w.totalCapacity, w.availableCapacity)}
                  </div>
                  <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                    ${canManage ? `<button type="button" class="btn btn-soft btn-sm" data-action="open-modal" data-modal="manage-warehouse" data-id="${w.id}">${esc(t('wh.manageBtn'))}</button>` : ''}
                    ${isOwn ? `<span class="pill pill-slate">${esc(t('wh.yourSpace'))}</span>`
                      : isMsme ? `<button type="button" class="btn btn-primary btn-sm" ${w.availableCapacity <= 0 || w.status !== 'Available' ? 'disabled' : ''} data-action="open-modal" data-modal="request-warehouse" data-id="${w.id}">${esc(t('wh.requestSpace'))}</button>`
                      : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : tab === 'requests' ? `
        <div class="card">
          <div class="card-header"><h2 class="section-title">${esc(t('wh.requestsTab'))} (${state.warehouseRequests.length})</h2></div>
          ${state.warehouseRequests.length === 0 ? `<div class="empty-state">${esc(t('common.none'))}</div>` : `
            <div class="table-wrap"><table class="data-table responsive-cards">
              <thead><tr><th>ID</th><th>${esc(t('wh.facility'))}</th><th>${esc(t('sr.requester'))}</th><th>${esc(t('wh.requestedCap'))}</th><th>${esc(t('wh.storagePeriod'))}</th><th>${esc(t('common.status'))}</th><th>${esc(t('common.actions'))}</th></tr></thead>
              <tbody>
                ${state.warehouseRequests.map(wr => {
                  const sp = state.warehouses.find(w => w.id === wr.spaceId);
                  const canDecide = sp && ((isWhMgr && (sp.managerId === user.id || sp.id === user.assignedWarehouseId)) || (isMsme && sp.ownerId === user.orgId && !sp.managerId));
                  return `
                    <tr>
                      <td class="tabular"><strong>${esc(wr.id)}</strong></td>
                      <td><strong>${esc(sp ? sp.name : wr.spaceId)}</strong></td>
                      <td>${esc(getOrgFullName(wr.requesterId))}</td>
                      <td class="tabular">${wr.neededCapacity} ${esc(sp ? sp.unit : '')}</td>
                      <td class="tabular">${esc(wr.fromDate)} - ${esc(wr.toDate)}</td>
                      <td>${statusPill(wr.status)}</td>
                      <td>
                        ${canDecide && wr.status === 'Pending' ? `
                          <div style="display:flex;gap:6px;">
                            <button type="button" class="btn btn-primary btn-sm" data-action="decide-warehouse" data-id="${wr.id}" data-decision="Confirmed">${esc(t('wh.confirmBtn'))}</button>
                            <button type="button" class="btn btn-danger btn-sm" data-action="decide-warehouse" data-id="${wr.id}" data-decision="Declined">${esc(t('wh.declineBtn'))}</button>
                          </div>
                        ` : wr.status === 'Confirmed' ? `
                          <button type="button" class="btn btn-soft btn-sm" data-action="preview-tx-doc" data-doc-type="WH_ALLOCATION" data-tx-id="${wr.id}">${ICONS.doc} ${esc(t('wh.allocationDoc'))}</button>
                        ` : `<span class="field-hint">${esc(wr.notes || '—')}</span>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table></div>
          `}
        </div>
      ` : tab === 'stock' ? `
        <div class="card">
          <div class="card-header"><h2 class="section-title">${esc(t('wh.stockTab'))} (${state.inventory.length})</h2></div>
          <div class="table-wrap"><table class="data-table responsive-cards">
            <thead><tr><th>${esc(t('inv.colId'))}</th><th>${esc(t('inv.colProduct'))}</th><th>${esc(t('inv.colOwner'))}</th><th>${esc(t('inv.colQty'))}</th><th>${esc(t('inv.colLocation'))}</th><th>${esc(t('inv.colStatus'))}</th></tr></thead>
            <tbody>${state.inventory.map(it => `<tr><td class="tabular">${esc(it.id)}</td><td><strong>${esc(it.name)}</strong></td><td>${esc(getOrgLabel(it.ownerId))}</td><td class="tabular">${it.qty} ${esc(it.unit)}</td><td>${esc(it.warehouse)}</td><td>${statusPill(getStockStatus(it))}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
      ` : `
        <div class="card">
          <div class="card-header"><h2 class="section-title">${esc(t('wh.movementsTab'))}</h2></div>
          <div class="table-wrap"><table class="data-table responsive-cards">
            <thead><tr><th>${esc(t('sr.colReqId'))}</th><th>${esc(t('sr.product'))}</th><th>${esc(t('sr.provider'))}</th><th>${esc(t('sr.requester'))}</th><th>${esc(t('inv.colQty'))}</th><th>${esc(t('common.status'))}</th></tr></thead>
            <tbody>${state.stockRequests.map(r => `<tr><td class="tabular"><strong>${esc(r.id)}</strong></td><td>${esc(r.product)}</td><td>${esc(getOrgLabel(r.providerId))}</td><td>${esc(getOrgLabel(r.requesterId))}</td><td class="tabular">${r.qty} ${esc(r.unit)}</td><td>${statusPill(r.status)}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
      `}
    `;
  }

  // =========================================================================
  // 14. LOGISTICS & FLEET MANAGEMENT
  // =========================================================================
  function renderLogistics(user) {
    const isCarrier = user.role === 'logistics';
    const isMsme = user.role === 'msme';
    const tab = state.ui.logisticsTab || 'bookings';
    const bookings = state.transportBookings;
    const carrierNextStep = { Accepted: 'Scheduled', Scheduled: 'Picked Up', 'Picked Up': 'In Transit', 'In Transit': 'Delivered' };

    return `
      <div class="page-header">
        <div class="page-header-copy">
          <h1 class="page-title">${esc(t('log.title'))}</h1>
          <p class="page-subtitle">${esc(isCarrier ? t('log.subCarrier') : t('log.sub'))}</p>
        </div>
        <div class="page-actions">
          ${isMsme ? `
            <button type="button" class="btn btn-secondary" data-action="open-modal" data-modal="book-transport" data-shared="true">${ICONS.procurement} ${esc(t('log.createPoolBtn'))}</button>
            <button type="button" class="btn btn-primary" data-action="open-modal" data-modal="book-transport">${ICONS.plus} ${esc(t('log.createReqBtn'))}</button>
          ` : ''}
          ${isCarrier ? `<button type="button" class="btn btn-primary" data-action="open-modal" data-modal="add-vehicle">${ICONS.plus} ${esc(t('log.addVehicleBtn'))}</button>` : ''}
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <div class="tabs">
          <button type="button" class="tab-btn ${tab === 'bookings' ? 'active' : ''}" data-action="set-tab" data-screen="logistics" data-tab="bookings">${esc(t('log.bookingsTab'))} <span class="tab-count">${bookings.length}</span></button>
          <button type="button" class="tab-btn ${tab === 'offers' ? 'active' : ''}" data-action="set-tab" data-screen="logistics" data-tab="offers">${esc(t('log.offersTab'))} <span class="tab-count">${state.transportOffers.length}</span></button>
        </div>
      </div>

      ${tab === 'bookings' ? `
        <div class="card">
          <div class="table-wrap"><table class="data-table responsive-cards">
            <thead><tr><th>${esc(t('log.colBookingId'))}</th><th>${esc(t('log.colVehicle'))}</th><th>${esc(t('log.colRoute'))}</th><th>${esc(t('log.colCapacity'))}</th><th>${esc(t('log.colDate'))}</th><th>${esc(t('common.status'))}</th><th>${esc(t('common.actions'))}</th></tr></thead>
            <tbody>
              ${bookings.map(tb => {
                const pct = Math.min(100, Math.round((tb.usedCapacity / tb.totalCapacity) * 100));
                const remaining = Math.max(0, tb.totalCapacity - tb.usedCapacity);
                const alreadyJoined = (tb.participants || []).some(p => p.msmeId === user.orgId);
                const canJoin = isMsme && tb.isSharedPool && !alreadyJoined && remaining > 0 && ['Requested', 'Accepted', 'Scheduled'].includes(tb.status);
                const nextSt = carrierNextStep[tb.status];
                return `
                  <tr>
                    <td class="tabular"><strong>${esc(tb.id)}</strong>${tb.linkedRequestId ? `<div class="field-hint">${esc(tb.linkedRequestId)}</div>` : ''}${tb.isSharedPool ? `<div style="font-size:11.5px;color:var(--teal-accent);font-weight:600;">${esc(t('log.sharedPoolTag'))}</div>` : ''}</td>
                    <td><strong>${esc(getOrgFullName(tb.providerId))}</strong><div class="field-hint">${esc(tb.vehicleType)}</div></td>
                    <td style="min-width:210px;"><div class="route-strip"><span class="route-dot" style="background:#2563EB;"></span><span>${esc(tb.pickup)}</span><span style="flex:1;border-bottom:1.5px dashed var(--border-strong);min-width:12px;"></span><span class="route-dot" style="background:#16A34A;"></span><span>${esc(tb.destination)}</span></div></td>
                    <td style="min-width:165px;"><div class="tabular" style="font-size:12.5px;margin-bottom:4px;"><strong>${tb.usedCapacity}</strong> / ${tb.totalCapacity} ${esc(tb.unit)}</div><div class="capacity-bar"><div class="capacity-fill" style="width:${pct}%;"></div></div></td>
                    <td class="tabular">${esc(tb.date)}</td>
                    <td>${statusPill(tb.status)}</td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-secondary btn-sm" data-action="open-drawer" data-drawer="transport-detail" data-id="${tb.id}">${esc(t('log.timelineBtn'))}</button>
                        ${isCarrier && tb.status === 'Requested' ? `
                          <button type="button" class="btn btn-primary btn-sm" data-action="update-transport" data-id="${tb.id}" data-status="Accepted">${esc(t('log.acceptBtn'))}</button>
                          <button type="button" class="btn btn-danger btn-sm" data-action="update-transport" data-id="${tb.id}" data-status="Rejected">${esc(t('log.rejectBtn'))}</button>
                        ` : ''}
                        ${isCarrier && nextSt ? `<button type="button" class="btn btn-teal btn-sm" data-action="update-transport" data-id="${tb.id}" data-status="${nextSt}">${esc(t('sr.markNext', { status: tStatus(nextSt) }))}</button>` : ''}
                        ${canJoin ? `<button type="button" class="btn btn-soft btn-sm" data-action="open-modal" data-modal="join-transport" data-id="${tb.id}">${esc(t('log.joinBtn'))}</button>` : ''}
                        ${!['Requested', 'Rejected'].includes(tb.status) ? `<button type="button" class="btn btn-soft btn-sm" data-action="preview-tx-doc" data-doc-type="TRANSPORT_BOOKING" data-tx-id="${tb.id}">${ICONS.doc}</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table></div>
        </div>
      ` : `
        <div class="grid-3">
          ${state.transportOffers.map(off => `
            <div class="card card-lg">
              <div class="card-body" style="display:flex;flex-direction:column;justify-content:space-between;height:100%;gap:12px;">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:10px;">
                    <div style="font-family:var(--font-display);font-weight:700;color:var(--heading-color);">${esc(off.vehicleType)}</div>
                    ${statusPill(off.availabilityStatus || 'Available')}
                  </div>
                  <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>${esc(t('log.carrier'))}:</strong> ${esc(getOrgFullName(off.providerId))}</div>
                  ${off.vehicleNumber ? `<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">${esc(off.vehicleNumber)}</div>` : ''}
                  <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>${esc(t('log.colRoute'))}:</strong> ${esc(off.route)}</div>
                  <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>${esc(t('log.capacityLabel'))}:</strong> <span class="tabular">${off.capacity} ${esc(off.unit)}</span></div>
                  <div class="field-hint">${esc(off.scheduleNote)}</div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${isMsme ? `<button type="button" class="btn btn-primary btn-sm" ${off.availabilityStatus !== 'Available' ? 'disabled' : ''} data-action="open-modal" data-modal="book-transport" data-offer-id="${off.id}">${esc(t('log.bookVehicleBtn'))}</button>` : ''}
                  ${isCarrier ? `
                    <button type="button" class="btn btn-secondary btn-sm" data-action="open-modal" data-modal="edit-vehicle" data-id="${off.id}">${esc(t('common.edit'))}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-action="delete-vehicle" data-id="${off.id}">${ICONS.trash}</button>
                  ` : ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  // =========================================================================
  // 15. PROCUREMENT, REPORTS, DOCUMENTS, NOTIFICATIONS, PROFILE, SETTINGS
  // =========================================================================
  function renderProcurement(user) {
    const isMsme = user.role === 'msme';
    const buckets = {};
    state.procurementRequirements.forEach(pr => {
      const key = normalizeMaterialKey(pr.material);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(pr);
    });
    const similarGroups = Object.entries(buckets).filter(([, arr]) => arr.length >= 2);
    return `
      <div class="page-header">
        <div class="page-header-copy"><h1 class="page-title">${esc(t('proc.title'))}</h1><p class="page-subtitle">${esc(t('proc.sub'))}</p></div>
        <div class="page-actions">${isMsme ? `<button type="button" class="btn btn-primary" data-action="open-modal" data-modal="add-procurement">${ICONS.plus} ${esc(t('proc.publishBtn'))}</button>` : ''}</div>
      </div>
      <div class="card" style="margin-bottom:18px;"><div class="card-body" style="padding:14px 18px;font-size:13.5px;color:var(--text-secondary);">${esc(t('proc.voluntaryNote'))}</div></div>
      <div class="card" style="margin-bottom:18px;">
        <div class="card-header"><h2 class="section-title">${esc(t('proc.similarTitle'))} (${similarGroups.length})</h2></div>
        <div class="card-body">
          ${similarGroups.length === 0 ? `<div class="field-hint">${esc(t('common.none'))}</div>` : `
            <div class="grid-2">${similarGroups.map(([key, reqs]) => {
              const existingGroup = state.procurementGroups.find(g => g.materialKey === key);
              const totalQty = reqs.reduce((s, r) => s + r.qty, 0);
              const unit = reqs[0].unit;
              const userInGroup = existingGroup && existingGroup.memberIds.includes(user.orgId);
              return `
                <div class="card" style="border-color:var(--border-strong);"><div class="card-body">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
                    <div><div style="font-weight:700;font-size:15.5px;">${esc(reqs[0].material.split('(')[0].trim())}</div><div class="field-hint">${reqs.length} requirements</div></div>
                    ${statusPill(existingGroup ? 'Group Formed' : 'Open')}
                  </div>
                  <div style="font-size:13px;margin-bottom:8px;">${esc(t('proc.combinedQty'))}: <strong class="tabular">${totalQty.toLocaleString()} ${esc(unit)}</strong></div>
                  <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;">${reqs.map(r => `${esc(getOrgLabel(r.msmeId))} (${r.qty} ${esc(unit)})`).join(' · ')}</div>
                  ${isMsme ? `<button type="button" class="btn ${userInGroup ? 'btn-secondary' : 'btn-primary'} btn-sm" ${userInGroup ? 'disabled' : ''} data-action="join-procurement" data-group-key="${esc(key)}">${esc(userInGroup ? t('proc.joinedGroup') : t('proc.joinGroup'))}</button>` : ''}
                </div></div>
              `;
            }).join('')}</div>
          `}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h2 class="section-title">${esc(t('proc.allTitle'))} (${state.procurementRequirements.length})</h2></div>
        <div class="table-wrap"><table class="data-table responsive-cards">
          <thead><tr><th>ID</th><th>${esc(t('proc.materialLabel'))}</th><th>${esc(t('inv.colQty'))}</th><th>MSME</th><th>${esc(t('proc.expectedDate'))}</th><th>${esc(t('common.status'))}</th></tr></thead>
          <tbody>${state.procurementRequirements.map(pr => `<tr><td class="tabular"><strong>${esc(pr.id)}</strong></td><td>${esc(pr.material)}</td><td class="tabular">${pr.qty} ${esc(pr.unit)}</td><td>${esc(getOrgFullName(pr.msmeId))}</td><td class="tabular">${esc(pr.expectedDate)}</td><td>${statusPill(pr.status)}</td></tr>`).join('')}</tbody>
        </table></div>
      </div>
    `;
  }

  function renderReports(user) {
    const canFilterAll = user.role === 'admin' || user.role === 'cluster_manager';
    let bizFilter = state.ui.reportsBusinessFilter || 'all';
    if (!canFilterAll) bizFilter = user.orgId;
    const rangeFilter = state.ui.reportsRangeFilter || '30d';
    const msmes = state.directory.filter(u => u.role === 'msme');
    const invScope = bizFilter === 'all' ? state.inventory : state.inventory.filter(i => i.ownerId === bizFilter);
    const reqScope = bizFilter === 'all' ? state.stockRequests : state.stockRequests.filter(r => r.requesterId === bizFilter || r.providerId === bizFilter);
    const whScope = bizFilter === 'all' ? state.warehouses : state.warehouses.filter(w => w.ownerId === bizFilter);
    const tbScope = bizFilter === 'all' ? state.transportBookings : state.transportBookings.filter(tb => (tb.participants || []).some(p => p.msmeId === bizFilter));

    const invCounts = { 'In Stock': 0, 'Surplus': 0, 'Low Stock': 0, 'Out of Stock': 0 };
    invScope.forEach(i => { invCounts[getStockStatus(i)]++; });
    const shortages = invScope.filter(i => ['Low Stock', 'Out of Stock'].includes(getStockStatus(i)));
    const surplusItems = state.marketplace.filter(i => !i.qtyHidden && (bizFilter === 'all' || i.ownerId === bizFilter)).map(i => ({
      label: i.name, value: getAvailableSurplus(i), displayValue: `${getAvailableSurplus(i)} ${i.unit}`, color: '#0D9488'
    }));
    const whTotal = whScope.reduce((s, w) => s + w.totalCapacity, 0);
    const whAvail = whScope.reduce((s, w) => s + w.availableCapacity, 0);
    const whUsed = Math.max(0, whTotal - whAvail);

    const tbCounts = ['Requested', 'Accepted', 'Scheduled', 'Picked Up', 'In Transit', 'Delivered'].map(st => ({
      label: tStatus(st), value: tbScope.filter(tb => tb.status === st).length, color: st === 'Delivered' ? '#15803D' : st === 'In Transit' ? '#0369A1' : '#1D4ED8'
    })).filter(x => x.value > 0);

    return `
      <div class="page-header">
        <div class="page-header-copy"><h1 class="page-title">${esc(t('rep.title'))}</h1><p class="page-subtitle">${esc(t('rep.sub'))}</p></div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary" data-action="generate-business-report">${ICONS.doc} ${esc(t('rep.exportPdf'))}</button>
          <button type="button" class="btn btn-primary" data-action="export-report">${ICONS.download} ${esc(t('rep.exportCsv'))}</button>
        </div>
      </div>

      <div class="filter-bar">
        ${canFilterAll ? `
          <div class="field">
            <label for="rep-biz">${esc(t('rep.filterBiz'))}</label>
            <select id="rep-biz" class="select" data-filter="reportsBusinessFilter">
              <option value="all" ${bizFilter === 'all' ? 'selected' : ''}>${esc(t('common.all'))}</option>
              ${msmes.map(m => `<option value="${m.id}" ${bizFilter === m.id ? 'selected' : ''}>${esc(m.businessName)}</option>`).join('')}
            </select>
          </div>
        ` : ''}
        <div class="field">
          <label for="rep-range">${esc(t('rep.filterRange'))}</label>
          <select id="rep-range" class="select" data-filter="reportsRangeFilter">
            <option value="7d" ${rangeFilter === '7d' ? 'selected' : ''}>7d</option>
            <option value="30d" ${rangeFilter === '30d' ? 'selected' : ''}>30d</option>
            <option value="all" ${rangeFilter === 'all' ? 'selected' : ''}>${esc(t('common.all'))}</option>
          </select>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:18px;">
        <div class="card"><div class="card-header"><h2 class="section-title">${esc(t('rep.invSummary'))}</h2></div><div class="card-body">
          ${svgBarChart([
            { label: tStatus('In Stock'), value: invCounts['In Stock'], color: '#15803D' },
            { label: tStatus('Surplus'), value: invCounts['Surplus'], color: '#0F766E' },
            { label: tStatus('Low Stock'), value: invCounts['Low Stock'], color: '#D97706' },
            { label: tStatus('Out of Stock'), value: invCounts['Out of Stock'], color: '#DC2626' }
          ])}
        </div></div>
        <div class="card"><div class="card-header"><h2 class="section-title">${esc(t('rep.transferStatus'))}</h2></div><div class="card-body">
          ${svgDonutChart([
            { label: tStatus('Pending'), value: reqScope.filter(r => r.status === 'Pending').length, color: '#D97706' },
            { label: tStatus('Approved'), value: reqScope.filter(r => ['Approved', 'Ready for Pickup'].includes(r.status)).length, color: '#1D4ED8' },
            { label: tStatus('In Transit'), value: reqScope.filter(r => r.status === 'In Transit').length, color: '#0369A1' },
            { label: tStatus('Completed'), value: reqScope.filter(r => r.status === 'Completed').length, color: '#15803D' },
            { label: tStatus('Rejected'), value: reqScope.filter(r => ['Rejected', 'Cancelled'].includes(r.status)).length, color: '#DC2626' }
          ], t('sr.title'), reqScope.length)}
        </div></div>
        <div class="card"><div class="card-header"><h2 class="section-title">${esc(t('rep.availSurplus'))}</h2></div><div class="card-body">${surplusItems.length ? svgBarChart(surplusItems, '#0F766E') : `<div class="field-hint">${esc(t('common.none'))}</div>`}</div></div>
        <div class="card"><div class="card-header"><h2 class="section-title">${esc(t('rep.whUtil'))}</h2></div><div class="card-body">${svgDonutChart([{ label: t('kpi.occupiedCapacity'), value: whUsed, color: '#1D4ED8' }, { label: t('kpi.availableCapacity'), value: whAvail, color: '#0F766E' }], t('kpi.totalCapacity'), whTotal.toLocaleString())}</div></div>
        <div class="card"><div class="card-header"><h2 class="section-title">${esc(t('rep.shortages'))} (${shortages.length})</h2></div><div class="card-body">
          ${shortages.length === 0 ? `<div class="field-hint">${esc(t('dash.allHealthy'))}</div>` : shortages.map(s => `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);"><div><strong>${esc(s.name)}</strong><div class="field-hint">${esc(getOrgLabel(s.ownerId))}</div></div>${statusPill(getStockStatus(s))}</div>`).join('')}
        </div></div>
        <div class="card"><div class="card-header"><h2 class="section-title">${esc(t('rep.logisticsActivity'))}</h2></div><div class="card-body">${tbCounts.length ? svgBarChart(tbCounts, '#2563EB') : `<div class="field-hint">${esc(t('common.none'))}</div>`}</div></div>
      </div>
    `;
  }

  function renderDocuments(user) {
    const q = (state.ui.docSearch || '').trim().toLowerCase();
    const typeFilter = state.ui.docTypeFilter || 'all';
    const dateFilter = (state.ui.docDateFilter || '').trim();
    const filtered = state.documents.filter(d => {
      const hay = `${d.docNumber} ${d.title} ${d.txId} ${d.issuer.name} ${d.recipient.name}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (typeFilter !== 'all' && d.type !== typeFilter) return false;
      if (dateFilter && d.issueDate !== dateFilter) return false;
      return true;
    });
    return `
      <div class="page-header">
        <div class="page-header-copy"><h1 class="page-title">${esc(t('doc.title'))}</h1><p class="page-subtitle">${esc(t('doc.sub'))}</p></div>
        <div class="page-actions">
          ${user.role !== 'logistics' ? `<button type="button" class="btn btn-secondary" data-action="generate-inv-report">${ICONS.doc} ${esc(t('doc.stockReportBtn'))}</button>` : ''}
          <button type="button" class="btn btn-primary" data-action="generate-business-report">${ICONS.printer} ${esc(t('doc.activityReportBtn'))}</button>
        </div>
      </div>
      <div class="filter-bar">
        <div class="field" style="flex:1.6 1 240px;"><label for="doc-search">${esc(t('doc.searchLabel'))}</label><input id="doc-search" type="search" class="input" data-filter="docSearch" value="${esc(state.ui.docSearch || '')}" /></div>
        <div class="field"><label for="doc-type-filter">${esc(t('doc.typeLabel'))}</label><select id="doc-type-filter" class="select" data-filter="docTypeFilter"><option value="all">${esc(t('common.all'))}</option>${Object.entries(DOC_TYPE_LABELS).map(([k, lbl]) => `<option value="${k}" ${typeFilter === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select></div>
        <div class="field"><label for="doc-date-filter">${esc(t('doc.dateLabel'))}</label><input id="doc-date-filter" type="date" class="input" data-filter="docDateFilter" value="${esc(dateFilter)}" /></div>
        <div class="filter-actions"><button type="button" class="btn btn-secondary" data-action="clear-doc-filters">${esc(t('common.clear'))}</button></div>
      </div>
      <div class="card">
        ${filtered.length === 0 ? `<div class="empty-state"><div style="margin-bottom:12px;">${renderEmptySvg('crate')}</div><div>${esc(t('doc.empty'))}</div></div>` : `
          <div class="table-wrap"><table class="data-table responsive-cards">
            <thead><tr><th>No.</th><th>${esc(t('doc.typeLabel'))}</th><th>Issuer / Recipient</th><th>Ref</th><th>${esc(t('doc.dateLabel'))}</th><th>${esc(t('common.status'))}</th><th>${esc(t('common.actions'))}</th></tr></thead>
            <tbody>${filtered.map(d => `
              <tr>
                <td class="tabular"><strong style="color:var(--blue-accent);">${esc(d.docNumber)}</strong></td>
                <td><strong>${esc(d.title)}</strong></td>
                <td><div>${esc(d.issuer.name)}</div><div class="field-hint">${esc(d.recipient.name)}</div></td>
                <td><span class="badge-chip tabular">${esc(d.txId)}</span></td>
                <td class="tabular">${esc(formatDateIN(d.issueDate))}</td>
                <td>${statusPill(d.status)}</td>
                <td><div class="table-actions">
                  <button type="button" class="btn btn-soft btn-sm" data-action="preview-doc" data-id="${d.id}">${ICONS.eye} ${esc(t('doc.preview'))}</button>
                  <button type="button" class="btn btn-primary btn-sm" data-action="download-doc-pdf" data-id="${d.id}">${ICONS.download} ${esc(t('doc.pdf'))}</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="print-doc" data-id="${d.id}">${ICONS.printer} ${esc(t('doc.print'))}</button>
                </div></td>
              </tr>
            `).join('')}</tbody>
          </table></div>
        `}
      </div>
    `;
  }

  function renderNotifications() {
    const myNotifs = state.notifications;
    const groups = [
      { key: 'inventory_request', title: t('notif.grpInvReq') },
      { key: 'request_accepted', title: t('notif.grpReqAcc') },
      { key: 'warehouse', title: t('notif.grpWh') },
      { key: 'transport', title: t('notif.grpTrans') },
      { key: 'delivery', title: t('notif.grpDel') },
      { key: 'system', title: t('notif.grpSys') }
    ];
    const unreadCount = myNotifs.filter(n => !n.read).length;
    return `
      <div class="page-header">
        <div class="page-header-copy"><h1 class="page-title">${esc(t('notif.title'))}</h1><p class="page-subtitle">${esc(t('notif.sub'))}</p></div>
        <div class="page-actions"><button type="button" class="btn btn-secondary" ${unreadCount === 0 ? 'disabled' : ''} data-action="mark-all-read">${esc(t('notif.markAllRead'))} (${unreadCount})</button></div>
      </div>
      ${myNotifs.length === 0 ? `<div class="card"><div class="empty-state"><div style="margin-bottom:12px;">${renderEmptySvg('bell')}</div><div>${esc(t('notif.empty'))}</div></div></div>` : `
        <div style="display:flex;flex-direction:column;gap:16px;">
          ${groups.map(g => {
            const items = myNotifs.filter(n => n.type === g.key);
            if (!items.length) return '';
            return `<div class="card"><div class="card-header"><h2 class="section-title">${esc(g.title)} (${items.length})</h2></div><div>
              ${items.map(n => `
                <div style="padding:13px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:12px;background:${n.read ? 'transparent' : 'var(--notif-unread-bg)'};">
                  <div><div style="font-weight:${n.read ? '500' : '600'};">${esc(n.text)}</div><div class="field-hint tabular">${esc(n.timestamp)}</div></div>
                  <div style="display:flex;gap:8px;flex-shrink:0;">
                    ${!n.read ? `<button type="button" class="btn btn-secondary btn-sm" data-action="mark-read" data-id="${n.id}">${esc(t('notif.markRead'))}</button>` : ''}
                    <button type="button" class="btn btn-soft btn-sm" data-action="open-notif-link" data-id="${n.id}" data-screen="${n.linkScreen}">${esc(t('notif.open'))}</button>
                  </div>
                </div>
              `).join('')}
            </div></div>`;
          }).join('')}
        </div>
      `}
    `;
  }

  function renderPrivacyControlsBody(user, ownSharedItems) {
    const dirEntry = getUser(user.orgId) || {};
    const prefs = dirEntry.sharingPreferences || { mode: 'all', selectedItemIds: [], hideQty: false, visibility: 'all' };
    return `
      <div class="toggle-row">
        <div><div style="font-weight:600;">${esc(t('prof.sharingScope'))}</div><div class="field-hint">${esc(t('prof.sharingScopeHint'))}</div></div>
        <select class="select" style="width:185px;" data-privacy-select="mode">
          <option value="all" ${prefs.mode === 'all' ? 'selected' : ''}>${esc(t('prof.shareAll'))}</option>
          <option value="selected" ${prefs.mode === 'selected' ? 'selected' : ''}>${esc(t('prof.shareSelected'))}</option>
        </select>
      </div>
      ${prefs.mode === 'selected' ? `
        <div style="padding:10px 12px;background:var(--bg-page);border-radius:8px;margin:8px 0;border:1px solid var(--border);">
          <div style="font-size:12.5px;font-weight:600;margin-bottom:8px;">${esc(t('prof.selectItemsHint'))}</div>
          ${ownSharedItems.length === 0 ? `<div class="field-hint">${esc(t('prof.noSurplusYet'))}</div>` : ownSharedItems.map(item => `
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;padding:4px 0;cursor:pointer;">
              <input type="checkbox" data-privacy-item="${item.id}" ${prefs.selectedItemIds.includes(item.id) ? 'checked' : ''} />
              <span>${esc(item.name)} (${item.sharedQty} ${esc(item.unit)})</span>
            </label>
          `).join('')}
        </div>
      ` : ''}
      <div class="toggle-row">
        <div><div style="font-weight:600;">${esc(t('prof.hideQty'))}</div><div class="field-hint">${esc(t('prof.hideQtyHint'))}</div></div>
        <label class="switch"><input type="checkbox" data-privacy-toggle="hideQty" ${prefs.hideQty ? 'checked' : ''} /><span class="switch-track"></span></label>
      </div>
      <div class="toggle-row">
        <div><div style="font-weight:600;">${esc(t('prof.marketVis'))}</div><div class="field-hint">${esc(t('prof.marketVisHint'))}</div></div>
        <select class="select" style="width:185px;" data-privacy-select="visibility">
          <option value="all" ${prefs.visibility === 'all' ? 'selected' : ''}>${esc(t('prof.allMsmes'))}</option>
          <option value="cluster" ${prefs.visibility === 'cluster' ? 'selected' : ''}>${esc(t('prof.clusterOnly'))}</option>
        </select>
      </div>
    `;
  }

  function renderProfile(user) {
    const isMsme = user.role === 'msme';
    const ownSharedItems = state.inventory.filter(i => i.ownerId === user.orgId && i.isShared);
    const dirEntry = getUser(user.orgId) || {};
    const pStatus = dirEntry.participatingStatus || 'Active Member';
    return `
      <div class="page-header">
        <div class="page-header-copy"><h1 class="page-title">${esc(t('prof.title'))}</h1><p class="page-subtitle">${esc(t('prof.sub'))}</p></div>
        <div class="page-actions">${statusPill(pStatus)}</div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="section-title">${esc(t('prof.detailsTitle'))}</h2></div>
          <div class="card-body">
            <form id="profile-form" class="form-grid" novalidate>
              <div class="field"><label for="prof-name">${esc(t('prof.bizName'))}</label><input id="prof-name" name="businessName" class="input" value="${esc(user.businessName)}" required /></div>
              <div class="form-row-2">
                <div class="field"><label for="prof-cat">${esc(t('prof.category'))}</label><input id="prof-cat" name="category" class="input" value="${esc(user.category)}" required /></div>
                <div class="field"><label for="prof-loc">${esc(t('prof.location'))}</label><input id="prof-loc" name="location" class="input" value="${esc(user.location)}" required /></div>
              </div>
              <div class="field"><label for="prof-contact">${esc(t('prof.contact'))}</label><input id="prof-contact" name="contact" class="input" value="${esc(user.contact)}" required /></div>
              <div class="field">
                <label for="prof-status">${esc(t('prof.partStatus'))}</label>
                <select id="prof-status" name="participatingStatus" class="select">
                  ${['Active Member', 'Verified Carrier', 'Cluster Facilitator', 'Paused'].map(st => `<option value="${st}" ${pStatus === st ? 'selected' : ''}>${esc(tStatus(st))}</option>`).join('')}
                </select>
              </div>
              <div id="profile-error" class="field-error" style="display:none;"></div>
              <div><button type="submit" class="btn btn-primary">${esc(t('prof.saveBtn'))}</button></div>
            </form>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h2 class="section-title">${esc(t('prof.sharingTitle'))}</h2></div>
          <div class="card-body">
            ${!isMsme ? `<div class="field-hint">${esc(tRole(user.role))}</div>` : renderPrivacyControlsBody(user, ownSharedItems)}
          </div>
        </div>
      </div>
    `;
  }

  function renderSettings(user) {
    const s = state.ui.settings;
    return `
      <div class="page-header">
        <div class="page-header-copy"><h1 class="page-title">${esc(t('set.title'))}</h1><p class="page-subtitle">${esc(t('set.sub'))}</p></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="section-title">${esc(t('set.appearanceTitle'))}</h2></div>
          <div class="card-body">
            <div style="padding-bottom:14px;border-bottom:1px solid var(--border);margin-bottom:12px;">
              <div style="font-weight:600;">${esc(t('set.themeLabel'))}</div>
              <div class="theme-picker-grid">
                <button type="button" class="theme-option-card ${state.theme === 'light' ? 'active' : ''}" data-action="set-theme" data-theme="light">
                  <div class="theme-swatch-mini" style="background:#F4F6F9;"><span style="background:#0F2744;"></span><span style="padding:6px;display:flex;flex-direction:column;gap:4px;"><span style="height:6px;width:70%;background:#CBD5E1;border-radius:2px;"></span><span style="height:14px;background:#FFFFFF;border:1px solid #DCE3EC;border-radius:3px;"></span></span></div>
                  <div style="font-weight:600;font-size:13px;">${esc(t('common.themeLight'))}</div>
                </button>
                <button type="button" class="theme-option-card ${state.theme === 'dark' ? 'active' : ''}" data-action="set-theme" data-theme="dark">
                  <div class="theme-swatch-mini" style="background:#0A121E;"><span style="background:#08101B;"></span><span style="padding:6px;display:flex;flex-direction:column;gap:4px;"><span style="height:6px;width:70%;background:#2E4468;border-radius:2px;"></span><span style="height:14px;background:#111C2D;border:1px solid #21324D;border-radius:3px;"></span></span></div>
                  <div style="font-weight:600;font-size:13px;">${esc(t('common.themeDark'))}</div>
                </button>
              </div>
            </div>
            <div class="toggle-row"><div><div style="font-weight:600;">${esc(t('set.transferAlerts'))}</div></div><label class="switch"><input type="checkbox" data-setting="transferAlerts" ${s.transferAlerts ? 'checked' : ''} /><span class="switch-track"></span></label></div>
            <div class="toggle-row"><div><div style="font-weight:600;">${esc(t('set.whAlerts'))}</div></div><label class="switch"><input type="checkbox" data-setting="warehouseAlerts" ${s.warehouseAlerts ? 'checked' : ''} /><span class="switch-track"></span></label></div>
            <div class="toggle-row"><div><div style="font-weight:600;">${esc(t('set.compactTables'))}</div></div><label class="switch"><input type="checkbox" data-setting="compactTables" ${s.compactTables ? 'checked' : ''} /><span class="switch-track"></span></label></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="section-title">${esc(t('set.languageTitle'))}</h2></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <p class="field-hint">${esc(t('set.languageHint'))}</p>
            <div>${renderLangSelector('settings-lang-select')}</div>
            ${user.role === 'admin' ? `
              <div style="padding-top:14px;border-top:1px solid var(--border);margin-top:8px;">
                <div style="font-weight:600;margin-bottom:8px;">${esc(t('set.adminResetTitle'))}</div>
                <button type="button" class="btn btn-danger" data-action="reset-seed">${esc(t('set.resetBtn'))}</button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:16px;max-width:560px;">
        <div class="card-header"><h2 class="section-title">${esc(t('set.securityTitle'))}</h2></div>
        <div class="card-body">
          <form id="change-password-form" class="form-grid" novalidate>
            <div class="field">
              <label for="cp-current">${esc(t('set.currentPw'))}</label>
              <input id="cp-current" name="currentPassword" type="password" class="input" autocomplete="current-password" required />
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="cp-new">${esc(t('set.newPw'))}</label>
                <input id="cp-new" name="newPassword" type="password" class="input" autocomplete="new-password" required />
              </div>
              <div class="field">
                <label for="cp-confirm">${esc(t('set.confirmNewPw'))}</label>
                <input id="cp-confirm" name="confirmPassword" type="password" class="input" autocomplete="new-password" required />
              </div>
            </div>
            <div id="pw-error" class="field-error" style="${state.ui.pwChangeError ? 'display:block;' : 'display:none;'}">${esc(state.ui.pwChangeError)}</div>
            ${state.ui.pwChangeSuccess ? `<div class="field-success">${esc(t('toast.pwChanged'))}</div>` : ''}
            <div><button type="submit" class="btn btn-primary">${esc(t('set.changePwBtn'))}</button></div>
          </form>
        </div>
      </div>
    `;
  }

  function renderTokenPage(kind) {
    const isVerify = kind === 'verify-email';
    return `
      <div class="auth-page view-enter">
        <header class="auth-topbar">
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <div class="brand-lockup">
              ${LOGO_SVG}
              <div>
                <div class="brand-name">${esc(t('brand.name'))}</div>
                <div class="brand-tag">${esc(t('auth.portalTag'))}</div>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${renderLangSelector('token-lang-select')}
            ${themeToggleButton()}
          </div>
        </header>
        <main style="max-width:520px;margin:48px auto;padding:0 16px;width:100%;">
          <div class="card card-lg" style="box-shadow:var(--shadow-md);">
            <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
              ${isVerify ? `
                ${state.ui.verifyStatus === 'loading' ? `
                  <h1 class="page-title">${esc(t('auth.verifyChecking'))}</h1>
                ` : state.ui.verifyStatus === 'success' ? `
                  <h1 class="page-title">${esc(t('auth.verifySuccessTitle'))}</h1>
                  <div class="field-success">${esc(t('auth.verifySuccessMsg'))}</div>
                ` : `
                  <h1 class="page-title">${esc(t('auth.verifyFailTitle'))}</h1>
                  <div class="field-error" style="display:block;">${esc(state.ui.verifyError || t('err.INVALID_OR_EXPIRED_TOKEN'))}</div>
                `}
                <div><button type="button" class="btn btn-primary" data-action="go-login-root">${esc(t('auth.backToLogin'))}</button></div>
              ` : state.ui.resetDone ? `
                <h1 class="page-title">${esc(t('auth.resetSuccessTitle'))}</h1>
                <div class="field-success">${esc(t('auth.resetSuccessMsg'))}</div>
                <div><button type="button" class="btn btn-primary" data-action="go-login-root">${esc(t('auth.backToLogin'))}</button></div>
              ` : `
                <h1 class="page-title">${esc(t('auth.resetTitle'))}</h1>
                <p class="field-hint">${esc(t('auth.resetSub'))}</p>
                ${state.ui.resetToken ? `
                  <form id="reset-password-form" class="form-grid" novalidate>
                    <div class="field">
                      <label for="rp-new">${esc(t('auth.resetNewPw'))}</label>
                      <div class="input-wrap">
                        <input id="rp-new" name="newPassword" type="${state.ui.showResetPw ? 'text' : 'password'}" class="input" autocomplete="new-password" required />
                        <button type="button" class="input-eye-btn" data-action="toggle-pw" data-field="showResetPw" aria-label="Toggle password">${state.ui.showResetPw ? ICONS.eyeOff : ICONS.eye}</button>
                      </div>
                    </div>
                    <div class="field">
                      <label for="rp-confirm">${esc(t('auth.resetConfirmPw'))}</label>
                      <div class="input-wrap">
                        <input id="rp-confirm" name="confirmPassword" type="${state.ui.showResetConfirmPw ? 'text' : 'password'}" class="input" autocomplete="new-password" required />
                        <button type="button" class="input-eye-btn" data-action="toggle-pw" data-field="showResetConfirmPw" aria-label="Toggle password">${state.ui.showResetConfirmPw ? ICONS.eyeOff : ICONS.eye}</button>
                      </div>
                    </div>
                    <div id="reset-error" class="field-error" style="${state.ui.resetError ? 'display:block;' : 'display:none;'}">${esc(state.ui.resetError)}</div>
                    <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">${esc(t('auth.resetBtn'))}</button>
                  </form>
                ` : `
                  <div class="field-error" style="display:block;">${esc(t('err.INVALID_OR_EXPIRED_TOKEN'))}</div>
                `}
                <div><button type="button" class="btn btn-secondary" data-action="go-login-root">${esc(t('auth.backToLogin'))}</button></div>
              `}
            </div>
          </div>
        </main>
      </div>
    `;
  }

  // =========================================================================
  // 16. MODALS, DRAWERS & ROLE-SCOPED WORKFLOW GUIDE (NO USER SWITCHING!)
  // =========================================================================
  function renderModal(user) {
    const modal = state.ui.activeModal;
    if (!modal) return '';
    const { type, payload } = modal;

    if (type === 'add-inventory' || type === 'edit-inventory') {
      const editing = type === 'edit-inventory' ? state.inventory.find(i => i.id === payload.id) : null;
      const prefillBarcode = editing ? (editing.barcode || '') : ((payload && payload.barcode) || '');
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(editing ? t('inv.editTitle') : t('inv.addTitle'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="${type}" ${editing ? `data-id="${editing.id}"` : ''} novalidate>
            <div class="modal-body form-grid">
              <div class="field"><label for="inv-f-name">${esc(t('inv.fieldName'))}</label><input id="inv-f-name" name="name" class="input" value="${editing ? esc(editing.name) : ''}" required /></div>
              <div class="field">
                <label for="inv-f-barcode">${esc(t('inv.fieldBarcode'))}</label>
                <input id="inv-f-barcode" name="barcode" class="input" dir="ltr" maxlength="64" autocomplete="off" placeholder="${esc(t('inv.fieldBarcodePh'))}" value="${esc(prefillBarcode)}" />
                <span class="field-hint">${esc(t('inv.fieldBarcodeHint'))}</span>
              </div>
              <div class="field"><label for="inv-f-desc">${esc(t('inv.fieldDesc'))}</label><textarea id="inv-f-desc" name="description" rows="2" class="textarea" placeholder="${esc(t('inv.fieldDescPh'))}">${editing ? esc(editing.description || '') : ''}</textarea></div>
              <div class="form-row-2">
                <div class="field"><label for="inv-f-cat">${esc(t('inv.fieldCat'))}</label><select id="inv-f-cat" name="category" class="select">${['Packaging', 'Raw Material', 'Metal Parts', 'Polymers', 'Fasteners', 'Chemicals', 'Consumables', 'Tooling', 'Logistics Gear'].map(c => `<option value="${c}" ${editing && editing.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
                <div class="field"><label for="inv-f-unit">${esc(t('inv.fieldUnit'))}</label><select id="inv-f-unit" name="unit" class="select">${['units', 'kg', 'rolls', 'liters', 'boxes', 'packs', 'cans'].map(u => `<option value="${u}" ${editing && editing.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="inv-f-qty">${esc(t('inv.fieldQty'))}</label><input id="inv-f-qty" name="qty" type="number" min="0" class="input" value="${editing ? editing.qty : ''}" required /></div>
                <div class="field"><label for="inv-f-min">${esc(t('inv.fieldMin'))}</label><input id="inv-f-min" name="minLevel" type="number" min="0" class="input" value="${editing ? editing.minLevel : ''}" required /></div>
              </div>
              <div class="field"><label for="inv-f-wh">${esc(t('inv.fieldWh'))}</label><input id="inv-f-wh" name="warehouse" class="input" value="${editing ? esc(editing.warehouse) : `${user.shortName} Store, ${user.location}`}" required /></div>
              ${!editing ? `
                <label style="display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer;">
                  <input type="checkbox" name="isShared" />
                  <span>${esc(t('inv.fieldShareCheck'))}</span>
                </label>
              ` : ''}
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('common.save'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'scan-barcode') {
      if (user.role !== 'msme') return '';
      const step = (payload && payload.step) || 'camera';
      const scanned = (payload && payload.barcode) || '';
      const item = payload && payload.item ? payload.item : null;
      const errMsg = (payload && payload.error) || '';
      const okMsg = (payload && payload.success) || '';
      const camErr = (payload && payload.camError) || '';
      const direction = (payload && payload.direction) || 'in';

      if (step === 'found' && item) {
        const reserved = Number(item.reservedQty || 0);
        return `
          <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel scan-modal-panel" role="dialog" aria-modal="true">
            <div class="modal-header">
              <h2 class="modal-title">${esc(t('scan.title'))}</h2>
              <button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button>
            </div>
            <form id="modal-form" data-form="scan-adjust" data-id="${esc(item.id)}" novalidate>
              <div class="modal-body form-grid">
                <div class="scan-item-summary">
                  <div class="scan-item-head">
                    <strong>${esc(item.name)}</strong>
                    <span class="pill pill-slate tabular" dir="ltr">${esc(item.id)}</span>
                  </div>
                  <div class="field-hint">${esc(item.warehouse)}${item.barcode ? ` · <span class="barcode-chip" dir="ltr">${esc(item.barcode)}</span>` : ''}</div>
                  <div class="scan-stats-row">
                    <div><span class="field-hint">${esc(t('scan.currentQty'))}</span><strong class="tabular">${item.qty} ${esc(item.unit)}</strong></div>
                    <div><span class="field-hint">${esc(t('inv.reservedStock'))}</span><strong class="tabular">${reserved} ${esc(item.unit)}</strong></div>
                    <div><span class="field-hint">${esc(t('inv.sharedBadge'))}</span><strong class="tabular">${item.isShared ? `${item.sharedQty} ${esc(item.unit)}` : esc(t('inv.privateBadge'))}</strong></div>
                  </div>
                </div>
                <div class="scan-direction-group" role="radiogroup" aria-label="${esc(t('scan.directionLabel'))}">
                  <label class="scan-dir-option">
                    <input type="radio" name="direction" value="in" ${direction === 'in' ? 'checked' : ''} />
                    <span>+ ${esc(t('scan.stockIn'))}</span>
                  </label>
                  <label class="scan-dir-option">
                    <input type="radio" name="direction" value="out" ${direction === 'out' ? 'checked' : ''} />
                    <span>- ${esc(t('scan.stockOut'))}</span>
                  </label>
                </div>
                <div class="field">
                  <label for="scan-adj-qty">${esc(t('scan.qtyLabel', { unit: item.unit }))}</label>
                  <input id="scan-adj-qty" name="qty" type="number" min="1" step="1" class="input tabular" value="1" required />
                  ${reserved > 0 ? `<span class="field-hint">${esc(t('scan.reservedHint', { qty: reserved, unit: item.unit }))}</span>` : ''}
                </div>
                ${okMsg ? `<div class="field-success">${esc(okMsg)}</div>` : ''}
                <div id="modal-error" class="field-error" style="${errMsg ? 'display:block;' : 'display:none;'}">${esc(errMsg)}</div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-action="scan-reset">${ICONS.scan} ${esc(t('scan.scanAnother'))}</button>
                <button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.close'))}</button>
                <button type="submit" class="btn btn-primary">${esc(t('scan.applyBtn'))}</button>
              </div>
            </form>
          </div></div>
        `;
      }

      if (step === 'unknown') {
        return `
          <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel scan-modal-panel" role="dialog" aria-modal="true">
            <div class="modal-header">
              <h2 class="modal-title">${esc(t('scan.unknownTitle'))}</h2>
              <button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button>
            </div>
            <div class="modal-body form-grid">
              <div class="scan-unknown-banner">
                <div class="field-hint">${esc(t('scan.scannedCode'))}</div>
                <div class="scan-code-readout" dir="ltr">${esc(scanned)}</div>
                <p class="field-hint" style="margin-top:6px;">${esc(t('scan.unknownDesc'))}</p>
              </div>
              ${state.inventory.length > 0 ? `
                <form id="modal-form" data-form="scan-link" class="form-grid" novalidate>
                  <div class="field">
                    <label for="scan-link-item">${esc(t('scan.linkExistingLabel'))}</label>
                    <select id="scan-link-item" name="itemId" class="select" required>
                      ${state.inventory.map(it => `<option value="${esc(it.id)}">${esc(it.name)} (${esc(it.id)})${it.barcode ? ` [${esc(it.barcode)}]` : ''}</option>`).join('')}
                    </select>
                  </div>
                  <div id="modal-error" class="field-error" style="${errMsg ? 'display:block;' : 'display:none;'}">${esc(errMsg)}</div>
                  <button type="submit" class="btn btn-soft">${esc(t('scan.linkBtn'))}</button>
                </form>
              ` : ''}
              <div class="scan-divider"><span>${esc(t('scan.orLabel'))}</span></div>
              <button type="button" class="btn btn-primary" data-action="scan-create-new" data-barcode="${esc(scanned)}">${ICONS.plus} ${esc(t('scan.createNewBtn'))}</button>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-action="scan-reset">${ICONS.scan} ${esc(t('scan.scanAnother'))}</button>
              <button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.close'))}</button>
            </div>
          </div></div>
        `;
      }

      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel scan-modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h2 class="modal-title">${esc(t('scan.title'))}</h2>
            <button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button>
          </div>
          <div class="modal-body form-grid">
            <div id="scan-reader" class="scan-reader" dir="ltr"></div>
            <div id="scan-camera-status" class="field-hint scan-camera-status">${esc(camErr || t('scan.cameraHint'))}</div>
            ${camErr ? `<div><button type="button" class="btn btn-secondary btn-sm" data-action="scan-retry-camera">${esc(t('scan.retryCamera'))}</button></div>` : ''}
            <form id="modal-form" data-form="scan-lookup" class="scan-manual-form" novalidate>
              <div class="field" style="flex:1;">
                <label for="scan-barcode-input">${esc(t('scan.manualLabel'))}</label>
                <div class="scan-input-row">
                  <input id="scan-barcode-input" name="barcode" class="input" dir="ltr" maxlength="64" autocomplete="off" placeholder="${esc(t('scan.manualPh'))}" value="${esc(scanned)}" />
                  <button type="submit" class="btn btn-primary">${esc(t('scan.lookupBtn'))}</button>
                </div>
                <span class="field-hint">${esc(t('scan.usbHint'))}</span>
              </div>
              <div id="modal-error" class="field-error" style="${errMsg ? 'display:block;' : 'display:none;'}">${esc(errMsg)}</div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.close'))}</button>
          </div>
        </div></div>
      `;
    }

    if (type === 'delete-inventory') {
      const item = state.inventory.find(i => i.id === payload.id);
      if (!item) return '';
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('inv.deleteConfirmTitle'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="delete-inventory" data-id="${item.id}">
            <div class="modal-body"><p>${esc(t('inv.deleteConfirmMsg', { name: item.name }))}</p><div id="modal-error" class="field-error" style="display:none;margin-top:10px;"></div></div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-danger">${esc(t('common.delete'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'share-surplus') {
      const item = state.inventory.find(i => i.id === payload.id);
      if (!item) return '';
      const reserved = getReservedQtyForItem(item);
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('inv.surplusModalTitle'))} — ${esc(item.name)}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="share-surplus" data-id="${item.id}" novalidate>
            <div class="modal-body form-grid">
              <div style="padding:12px;background:var(--bg-page);border:1px solid var(--border);border-radius:8px;font-size:13px;">
                ${esc(t('inv.totalStock'))}: <strong class="tabular">${item.qty} ${esc(item.unit)}</strong>
                ${reserved > 0 ? ` · ${esc(t('inv.reservedStock'))}: <strong>${reserved} ${esc(item.unit)}</strong>` : ''}
              </div>
              <div class="field">
                <label for="surplus-qty">${esc(t('inv.shareQtyLabel', { unit: item.unit }))}</label>
                <input id="surplus-qty" name="sharedQty" type="number" min="${reserved}" max="${item.qty}" class="input" value="${item.sharedQty || Math.max(0, item.qty - item.minLevel)}" required />
                <span class="field-hint">${esc(t('inv.shareQtyHint', { qty: item.qty, unit: item.unit }))}</span>
              </div>
              <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:13.5px;">
                <input type="checkbox" name="publish" ${item.isShared || item.sharedQty === 0 ? 'checked' : ''} />
                <span>${esc(t('inv.shareWithEveryone'))}</span>
              </label>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('inv.saveSurplus'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'shared-detail') {
      const item = state.marketplace.find(i => i.id === payload.id);
      if (!item) return '';
      const owner = getUser(item.ownerId) || {};
      const avail = getAvailableSurplus(item);
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(item.name)}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <div class="modal-body form-grid">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">${statusPill(getListingAvailability(item))}<span class="pill pill-teal">${esc(t('inv.sharedBadge'))}</span></div>
            <div style="padding:12px;background:var(--bg-muted);border:1px solid var(--border);border-radius:8px;font-size:13.5px;display:flex;flex-direction:column;gap:6px;">
              <div><strong>${esc(t('inv.colOwner'))}:</strong> ${esc(owner.businessName || item.ownerId)}</div>
              <div><strong>${esc(t('inv.colCategory'))}:</strong> ${esc(item.category)}</div>
              <div><strong>${esc(t('mkt.availSurplus'))}:</strong> ${item.qtyHidden ? esc(t('mkt.qtyHidden')) : `${avail} ${esc(item.unit)}`}</div>
              <div><strong>${esc(t('mkt.locLabel'))}:</strong> ${esc(owner.location || '—')}</div>
              <div><strong>${esc(t('mkt.description'))}:</strong> ${esc(item.description || '—')}</div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.close'))}</button>
            ${user.role === 'msme' && item.ownerId !== user.orgId && avail > 0 ? `<button type="button" class="btn btn-primary" data-action="open-modal" data-modal="request-stock" data-id="${item.id}">${esc(t('mkt.requestBtn'))}</button>` : ''}
          </div>
        </div></div>
      `;
    }

    if (type === 'request-stock') {
      const item = state.marketplace.find(i => i.id === payload.id);
      if (!item) return '';
      const owner = getUser(item.ownerId) || {};
      const avail = getAvailableSurplus(item);
      const hideQty = Boolean(item.qtyHidden);
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('mkt.reqModalTitle'))} — ${esc(item.name)}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="request-stock" data-id="${item.id}" novalidate>
            <div class="modal-body form-grid">
              <div style="padding:12px;background:var(--bg-page);border:1px solid var(--border);border-radius:8px;font-size:13px;">
                <div><strong>${esc(t('sr.provider'))}:</strong> ${esc(owner.businessName || item.ownerId)} (${esc(owner.location || '')})</div>
                <div><strong>${esc(t('mkt.availSurplus'))}:</strong> ${hideQty ? esc(t('mkt.qtyHidden')) : `<span class="tabular">${avail} ${esc(item.unit)}</span>`}</div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="req-qty">${esc(t('mkt.reqQtyLabel', { unit: item.unit }))}</label><input id="req-qty" name="qty" type="number" min="1" ${hideQty ? '' : `max="${avail}"`} class="input" required /></div>
                <div class="field"><label for="req-date">${esc(t('mkt.reqDateLabel'))}</label><input id="req-date" name="requiredDate" type="date" class="input" value="2026-12-20" required /></div>
              </div>
              <div class="field"><label for="req-pickup">${esc(t('mkt.pickupLabel'))}</label><input id="req-pickup" name="pickupLocation" class="input" value="${esc(item.warehouse)}" required /></div>
              <div class="field"><label for="req-msg">${esc(t('mkt.msgLabel'))}</label><textarea id="req-msg" name="message" rows="2" class="textarea"></textarea></div>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('mkt.submitReq'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'reject-request') {
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('sr.rejectTitle'))} ${esc(payload.id)}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="reject-request" data-id="${payload.id}">
            <div class="modal-body form-grid"><div class="field"><label for="rej-reason">${esc(t('sr.rejectReason'))}</label><textarea id="rej-reason" name="reason" rows="3" class="textarea"></textarea></div></div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-danger">${esc(t('sr.confirmReject'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'list-warehouse') {
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('wh.listBtn'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="list-warehouse" novalidate>
            <div class="modal-body form-grid">
              <div class="field"><label for="wh-f-name">${esc(t('wh.facility'))}</label><input id="wh-f-name" name="name" class="input" required /></div>
              <div class="form-row-2">
                <div class="field"><label for="wh-f-loc">${esc(t('wh.locLabel'))}</label><input id="wh-f-loc" name="location" class="input" value="${esc(user.location)}" required /></div>
                <div class="field"><label for="wh-f-type">${esc(t('wh.storageType'))}</label><select id="wh-f-type" name="storageType" class="select"><option value="Dry">Dry</option><option value="Cold">Cold</option><option value="Hazardous-safe">Hazardous-safe</option><option value="Open yard">Open yard</option></select></div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="wh-f-cap">${esc(t('wh.totalCapLabel'))}</label><input id="wh-f-cap" name="totalCapacity" type="number" min="1" class="input" required /></div>
                <div class="field"><label for="wh-f-unit">${esc(t('inv.fieldUnit'))}</label><select id="wh-f-unit" name="unit" class="select"><option value="sq ft">sq ft</option><option value="pallets">pallets</option></select></div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="wh-f-from">${esc(t('wh.fromDate'))}</label><input id="wh-f-from" name="availableFrom" type="date" class="input" value="2026-12-18" required /></div>
                <div class="field"><label for="wh-f-to">${esc(t('wh.toDate'))}</label><input id="wh-f-to" name="availableTo" type="date" class="input" value="2027-03-31" required /></div>
              </div>
              <div class="field"><label for="wh-f-price">${esc(t('wh.rate'))}</label><input id="wh-f-price" name="price" class="input" placeholder="INR 16 / sq ft / month" /></div>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('common.save'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'manage-warehouse') {
      const wh = state.warehouses.find(w => w.id === payload.id);
      if (!wh) return '';
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('wh.manageTitle'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="manage-warehouse" data-id="${wh.id}" novalidate>
            <div class="modal-body form-grid">
              <div class="form-row-2">
                <div class="field"><label for="mwh-tot">${esc(t('wh.totalCapLabel'))} (${esc(wh.unit)})</label><input id="mwh-tot" name="totalCapacity" type="number" min="1" class="input" value="${wh.totalCapacity}" required /></div>
                <div class="field"><label for="mwh-avail">${esc(t('wh.availCapLabel'))} (${esc(wh.unit)})</label><input id="mwh-avail" name="availableCapacity" type="number" min="0" class="input" value="${wh.availableCapacity}" required /></div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="mwh-st">${esc(t('wh.statusLabel'))}</label><select id="mwh-st" name="status" class="select">${['Available', 'Full', 'Maintenance'].map(s => `<option value="${s}" ${wh.status === s ? 'selected' : ''}>${esc(tStatus(s))}</option>`).join('')}</select></div>
                <div class="field"><label for="mwh-price">${esc(t('wh.rate'))}</label><input id="mwh-price" name="price" class="input" value="${esc(wh.price)}" /></div>
              </div>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('common.save'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'request-warehouse') {
      const space = state.warehouses.find(w => w.id === payload.id);
      if (!space) return '';
      const step = payload.step || 1;
      const draft = payload.draft || { neededCapacity: '', fromDate: space.availableFrom, toDate: space.availableTo, notes: '' };
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('wh.reqModalTitle'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          ${step === 1 ? `
            <form id="modal-form" data-form="wh-req-step1" data-id="${space.id}" novalidate>
              <div class="modal-body form-grid">
                <div style="padding:12px;background:var(--bg-page);border:1px solid var(--border);border-radius:8px;font-size:13px;">
                  <div><strong>${esc(space.name)}</strong> (${esc(space.location)})</div>
                  <div>${esc(t('wh.availCap'))}: <strong class="tabular">${space.availableCapacity} ${esc(space.unit)}</strong></div>
                </div>
                <div class="field"><label for="wr-cap">${esc(t('wh.neededCap', { unit: space.unit }))}</label><input id="wr-cap" name="neededCapacity" type="number" min="1" max="${space.availableCapacity}" class="input" value="${esc(draft.neededCapacity)}" required /></div>
                <div class="form-row-2">
                  <div class="field"><label for="wr-from">${esc(t('wh.fromDate'))}</label><input id="wr-from" name="fromDate" type="date" class="input" value="${esc(draft.fromDate)}" required /></div>
                  <div class="field"><label for="wr-to">${esc(t('wh.toDate'))}</label><input id="wr-to" name="toDate" type="date" class="input" value="${esc(draft.toDate)}" required /></div>
                </div>
                <div class="field"><label for="wr-notes">${esc(t('wh.notes'))}</label><textarea id="wr-notes" name="notes" rows="2" class="textarea">${esc(draft.notes)}</textarea></div>
                <div id="modal-error" class="field-error" style="display:none;"></div>
              </div>
              <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('wh.reviewBtn'))}</button></div>
            </form>
          ` : `
            <div class="modal-body form-grid"><div style="padding:14px;background:var(--bg-subtle);border:1px solid var(--border);border-radius:10px;font-size:13.5px;display:flex;flex-direction:column;gap:8px;">
              <div><strong>${esc(t('wh.facility'))}:</strong> ${esc(space.name)}</div>
              <div><strong>${esc(t('wh.requestedCap'))}:</strong> <span class="tabular">${draft.neededCapacity} ${esc(space.unit)}</span></div>
              <div><strong>${esc(t('wh.storagePeriod'))}:</strong> <span class="tabular">${esc(draft.fromDate)} - ${esc(draft.toDate)}</span></div>
              <div><strong>${esc(t('wh.notes'))}:</strong> ${esc(draft.notes || '—')}</div>
            </div></div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="wh-back-step1">${esc(t('wh.backToEdit'))}</button><button type="button" class="btn btn-primary" data-action="wh-confirm-submit">${esc(t('wh.submitSpaceReq'))}</button></div>
          `}
        </div></div>
      `;
    }

    if (type === 'book-transport') {
      const acceptedReqs = state.stockRequests.filter(r => r.requesterId === user.orgId && r.status === 'Approved' && !r.linkedTransportId);
      const preReqId = payload.reqId || '';
      const preReq = state.stockRequests.find(r => r.id === preReqId);
      const preOffer = state.transportOffers.find(o => o.id === payload.offerId) || state.transportOffers[0];
      const isSharedPool = Boolean(payload.shared);
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('log.bookTitle'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="book-transport" novalidate>
            <div class="modal-body form-grid">
              <div class="field"><label for="tb-offer">${esc(t('log.vehicle'))}</label><select id="tb-offer" name="offerId" class="select">${state.transportOffers.filter(o => o.availabilityStatus === 'Available').map(o => `<option value="${o.id}" ${preOffer && preOffer.id === o.id ? 'selected' : ''}>${esc(o.vehicleType)} (${o.capacity} ${o.unit})</option>`).join('')}</select></div>
              ${acceptedReqs.length > 0 || preReq ? `<div class="field"><label for="tb-link">${esc(t('sr.linkedTransport'))}</label><select id="tb-link" name="linkedRequestId" class="select"><option value="">${esc(t('common.none'))}</option>${acceptedReqs.map(r => `<option value="${r.id}" ${preReqId === r.id ? 'selected' : ''}>${r.id}: ${esc(r.product)} (${r.qty} ${r.unit})</option>`).join('')}</select></div>` : `<input type="hidden" name="linkedRequestId" value="${esc(preReqId)}" />`}
              <div class="form-row-2">
                <div class="field"><label for="tb-pickup">${esc(t('log.pickupLoc'))}</label><input id="tb-pickup" name="pickup" class="input" value="${preReq ? esc(preReq.pickupLocation) : 'Apex Bay A1, Hyderabad'}" required /></div>
                <div class="field"><label for="tb-dest">${esc(t('log.destLoc'))}</label><input id="tb-dest" name="destination" class="input" value="${esc(`${user.shortName} Store, ${user.location}`)}" required /></div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="tb-load">${esc(t('log.loadWeight'))}</label><input id="tb-load" name="loadQty" type="number" min="10" class="input" value="${preReq ? Math.max(50, preReq.qty * 2) : 350}" required /></div>
                <div class="field"><label for="tb-date">${esc(t('log.schedDate'))}</label><input id="tb-date" name="date" type="date" class="input" value="2026-12-20" required /></div>
              </div>
              <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:13.5px;"><input type="checkbox" name="isSharedPool" ${isSharedPool ? 'checked' : ''} /><span>${esc(t('log.sharePoolCheck'))}</span></label>
              <div class="field"><label for="tb-notes">${esc(t('log.delivInstr'))}</label><input id="tb-notes" name="notes" class="input" value="${preReq ? esc(`${preReq.id} (${preReq.product})`) : ''}" /></div>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('log.submitBooking'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'join-transport') {
      const tb = state.transportBookings.find(tItem => tItem.id === payload.id);
      if (!tb) return '';
      const remaining = tb.totalCapacity - tb.usedCapacity;
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('log.joinTitle'))} ${esc(tb.id)}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="join-transport" data-id="${tb.id}" novalidate>
            <div class="modal-body form-grid">
              <div style="padding:12px;background:var(--bg-page);border:1px solid var(--border);border-radius:8px;font-size:13px;">
                <div><strong>${esc(t('log.colRoute'))}:</strong> ${esc(tb.pickup)} → ${esc(tb.destination)}</div>
                <div><strong>${esc(t('log.remainingCap'))}:</strong> <span class="tabular">${remaining} ${esc(tb.unit)}</span></div>
              </div>
              <div class="field"><label for="jt-load">${esc(t('log.yourLoad', { unit: tb.unit }))}</label><input id="jt-load" name="loadQty" type="number" min="1" max="${remaining}" class="input" required /></div>
              <div class="field"><label for="jt-note">${esc(t('log.cargoDesc'))}</label><input id="jt-note" name="note" class="input" required /></div>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('log.joinLoadBtn'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'add-vehicle' || type === 'edit-vehicle') {
      const off = type === 'edit-vehicle' ? state.transportOffers.find(o => o.id === payload.id) : null;
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(off ? t('common.edit') : t('log.addVehicleBtn'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="${type}" ${off ? `data-id="${off.id}"` : ''} novalidate>
            <div class="modal-body form-grid">
              <div class="form-row-2">
                <div class="field"><label for="vh-type">${esc(t('log.vehicleType'))}</label><input id="vh-type" name="vehicleType" class="input" value="${off ? esc(off.vehicleType) : ''}" required /></div>
                <div class="field"><label for="vh-num">${esc(t('log.vehicleNumber'))}</label><input id="vh-num" name="vehicleNumber" class="input" value="${off ? esc(off.vehicleNumber || '') : ''}" /></div>
              </div>
              <div class="field"><label for="vh-route">${esc(t('log.routeLabel'))}</label><input id="vh-route" name="route" class="input" value="${off ? esc(off.route) : ''}" required /></div>
              <div class="form-row-2">
                <div class="field"><label for="vh-cap">${esc(t('log.capacityLabel'))} (kg)</label><input id="vh-cap" name="capacity" type="number" min="100" class="input" value="${off ? off.capacity : 1500}" required /></div>
                ${off ? `<div class="field"><label for="vh-avail">${esc(t('log.availStatus'))}</label><select id="vh-avail" name="availabilityStatus" class="select">${['Available', 'In Transit', 'Maintenance'].map(s => `<option value="${s}" ${off.availabilityStatus === s ? 'selected' : ''}>${esc(tStatus(s))}</option>`).join('')}</select></div>` : ''}
              </div>
              <div class="field"><label for="vh-note">${esc(t('log.scheduleNote'))}</label><input id="vh-note" name="scheduleNote" class="input" value="${off ? esc(off.scheduleNote || '') : ''}" /></div>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('common.save'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'add-procurement') {
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('proc.publishBtn'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="add-procurement" novalidate>
            <div class="modal-body form-grid">
              <div class="field"><label for="pr-mat">${esc(t('proc.materialLabel'))}</label><input id="pr-mat" name="material" class="input" required /></div>
              <div class="form-row-2">
                <div class="field"><label for="pr-qty">${esc(t('inv.colQty'))}</label><input id="pr-qty" name="qty" type="number" min="1" class="input" required /></div>
                <div class="field"><label for="pr-unit">${esc(t('inv.fieldUnit'))}</label><select id="pr-unit" name="unit" class="select"><option value="kg">kg</option><option value="units">units</option><option value="liters">liters</option><option value="rolls">rolls</option></select></div>
              </div>
              <div class="field"><label for="pr-date">${esc(t('proc.expectedDate'))}</label><input id="pr-date" name="expectedDate" type="date" class="input" value="2026-12-26" required /></div>
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('common.submit'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'create-user') {
      const isAdmin = user.role === 'admin';
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('adm.createUserTitle'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button></div>
          <form id="modal-form" data-form="create-user" novalidate>
            <div class="modal-body form-grid">
              <div class="form-row-2">
                <div class="field"><label for="cu-name">${esc(t('adm.colName'))}</label><input id="cu-name" name="name" class="input" required /></div>
                <div class="field"><label for="cu-email">${esc(t('adm.colEmail'))}</label><input id="cu-email" name="email" type="email" class="input" required /></div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="cu-pw">${esc(t('adm.passwordLabel'))}</label><input id="cu-pw" name="password" type="password" class="input" required /></div>
                <div class="field"><label for="cu-role">${esc(t('adm.colRole'))}</label><select id="cu-role" name="role" class="select">${(isAdmin ? ['msme', 'cluster_manager', 'logistics', 'warehouse_manager', 'admin'] : ['msme']).map(r => `<option value="${r}">${esc(tRole(r))}</option>`).join('')}</select></div>
              </div>
              <div class="form-row-2">
                <div class="field"><label for="cu-org">${esc(t('adm.colOrg'))}</label><input id="cu-org" name="organizationName" class="input" required /></div>
                <div class="field"><label for="cu-loc">${esc(t('prof.location'))}</label><input id="cu-loc" name="location" class="input" value="Hyderabad" required /></div>
              </div>
              ${isAdmin && state.warehouses.length ? `<div class="field"><label for="cu-wh">${esc(t('adm.assignWh'))}</label><select id="cu-wh" name="assignedWarehouseId" class="select"><option value="">${esc(t('common.none'))}</option>${state.warehouses.map(w => `<option value="${w.id}">${esc(w.name)} (${esc(w.id)})</option>`).join('')}</select></div>` : ''}
              <div id="modal-error" class="field-error" style="display:none;"></div>
            </div>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.cancel'))}</button><button type="submit" class="btn btn-primary">${esc(t('common.save'))}</button></div>
          </form>
        </div></div>
      `;
    }

    if (type === 'view-document') {
      const doc = state.documents.find(d => d.id === payload.id);
      if (!doc) return '';
      return `
        <div class="modal-backdrop" data-backdrop="modal"><div class="modal-panel doc-modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><h2 class="modal-title">${esc(doc.title)}</h2><span class="badge-chip tabular">${esc(doc.docNumber)}</span></div>
            <button type="button" class="btn btn-icon btn-secondary" data-action="close-modal">${ICONS.x}</button>
          </div>
          <div class="doc-preview-scroll">${renderDocumentSheetHtml(doc)}</div>
          <div class="modal-footer" style="justify-content:flex-end;">
            <button type="button" class="btn btn-secondary" data-action="print-doc" data-id="${doc.id}">${ICONS.printer} ${esc(t('doc.print'))}</button>
            <button type="button" class="btn btn-primary" data-action="download-doc-pdf" data-id="${doc.id}">${ICONS.download} ${esc(t('doc.pdf'))}</button>
            <button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('common.close'))}</button>
          </div>
        </div></div>
      `;
    }

    return '';
  }

  function renderDrawer(user) {
    const drawer = state.ui.activeDrawer;
    if (!drawer) return '';
    const { type, payload } = drawer;

    if (type === 'privacy') {
      const ownSharedItems = state.inventory.filter(i => i.ownerId === user.orgId && i.isShared);
      return `
        <div class="drawer-backdrop" data-backdrop="drawer"><div class="drawer-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('prof.sharingTitle'))}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-drawer">${ICONS.x}</button></div>
          <div class="modal-body">${renderPrivacyControlsBody(user, ownSharedItems)}</div>
          <div class="modal-footer"><button type="button" class="btn btn-primary" data-action="close-drawer">${esc(t('prof.privacyDone'))}</button></div>
        </div></div>
      `;
    }

    if (type === 'request-detail') {
      const req = state.stockRequests.find(r => r.id === payload.id);
      if (!req) return '';
      return `
        <div class="drawer-backdrop" data-backdrop="drawer"><div class="drawer-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(t('sr.drawerTitle'))} ${esc(req.id)}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-drawer">${ICONS.x}</button></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:16px;">
            <div>${statusPill(req.status)}</div>
            <div style="padding:14px;background:var(--bg-page);border:1px solid var(--border);border-radius:10px;font-size:13.5px;display:flex;flex-direction:column;gap:6px;">
              <div><strong>${esc(t('sr.product'))}:</strong> ${esc(req.product)} (<span class="tabular">${req.qty} ${esc(req.unit)}</span>)</div>
              <div><strong>${esc(t('sr.requester'))}:</strong> ${esc(getOrgFullName(req.requesterId))}</div>
              <div><strong>${esc(t('sr.provider'))}:</strong> ${esc(getOrgFullName(req.providerId))}</div>
              <div><strong>${esc(t('sr.reqDate'))}:</strong> <span class="tabular">${esc(req.requiredDate)}</span></div>
              <div><strong>${esc(t('sr.pickupLoc'))}:</strong> ${esc(req.pickupLocation)}</div>
              <div><strong>${esc(t('sr.linkedTransport'))}:</strong> ${esc(req.linkedTransportId || t('sr.notBooked'))}</div>
              ${req.message ? `<div><strong>${esc(t('sr.message'))}:</strong> ${esc(req.message)}</div>` : ''}
              ${req.rejectReason ? `<div style="color:var(--red-accent);"><strong>${esc(t('sr.rejReasonLbl'))}:</strong> ${esc(req.rejectReason)}</div>` : ''}
            </div>
            <div>
              <div class="section-title" style="margin-bottom:12px;">${esc(t('sr.timelineTitle'))}</div>
              <div class="timeline">${(req.history || []).map(h => `<div class="timeline-item"><div style="font-weight:600;font-size:13px;">${esc(tStatus(h.status))} <span class="field-hint">— ${esc(h.by)}</span></div><div class="field-hint tabular">${esc(h.at)}</div>${h.note ? `<div style="font-size:12.5px;color:var(--text-secondary);">${esc(h.note)}</div>` : ''}</div>`).join('')}</div>
            </div>
          </div>
          <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-drawer">${esc(t('common.close'))}</button></div>
        </div></div>
      `;
    }

    if (type === 'transport-detail') {
      const tb = state.transportBookings.find(tItem => tItem.id === payload.id);
      if (!tb) return '';
      return `
        <div class="drawer-backdrop" data-backdrop="drawer"><div class="drawer-panel" role="dialog" aria-modal="true">
          <div class="modal-header"><h2 class="modal-title">${esc(tb.id)}</h2><button type="button" class="btn btn-icon btn-secondary" data-action="close-drawer">${ICONS.x}</button></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:16px;">
            <div>${statusPill(tb.status)}</div>
            <div style="padding:14px;background:var(--bg-page);border:1px solid var(--border);border-radius:10px;font-size:13.5px;display:flex;flex-direction:column;gap:6px;">
              <div><strong>${esc(t('log.carrier'))}:</strong> ${esc(getOrgFullName(tb.providerId))}</div>
              <div><strong>${esc(t('log.vehicle'))}:</strong> ${esc(tb.vehicleType)}</div>
              <div><strong>${esc(t('log.pickupLoc'))}:</strong> ${esc(tb.pickup)}</div>
              <div><strong>${esc(t('log.destLoc'))}:</strong> ${esc(tb.destination)}</div>
              <div><strong>${esc(t('log.schedDate'))}:</strong> <span class="tabular">${esc(tb.date)}</span></div>
              <div><strong>${esc(t('log.colCapacity'))}:</strong> <span class="tabular">${tb.usedCapacity} / ${tb.totalCapacity} ${esc(tb.unit)}</span></div>
            </div>
            <div><div class="section-title" style="margin-bottom:8px;">${esc(t('log.participatingMsmes'))}</div>
              ${(tb.participants || []).map(p => `<div style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:6px;font-size:13px;"><strong>${esc(getOrgFullName(p.msmeId))}</strong> — ${p.loadQty} ${esc(tb.unit)}<div class="field-hint">${esc(p.note)}</div></div>`).join('')}
            </div>
            <div><div class="section-title" style="margin-bottom:12px;">${esc(t('log.shipmentHistory'))}</div>
              <div class="timeline">${(tb.history || []).map(h => `<div class="timeline-item"><div style="font-weight:600;font-size:13px;">${esc(tStatus(h.status))} <span class="field-hint">— ${esc(h.by)}</span></div><div class="field-hint tabular">${esc(h.at)}</div></div>`).join('')}</div>
            </div>
          </div>
          <div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="close-drawer">${esc(t('common.close'))}</button></div>
        </div></div>
      `;
    }
    return '';
  }

  function renderGuidedDemoPanel(user) {
    if (!state.ui.guidedOpen) return '';
    // Role-specific steps — strictly within current user's screens; NEVER switches users or bypasses auth!
    const roleSteps = {
      admin: [
        { num: 1, text: t('adm.usersTitle'), screen: 'admin-users' },
        { num: 2, text: t('inv.title'), screen: 'inventory' },
        { num: 3, text: t('rep.title'), screen: 'reports' }
      ],
      msme: [
        { num: 1, text: t('inv.addTitle'), screen: 'inventory' },
        { num: 2, text: t('inv.shareWithEveryone'), screen: 'inventory' },
        { num: 3, text: t('mkt.title'), screen: 'shared-inventory' },
        { num: 4, text: t('sr.title'), screen: 'stock-requests' },
        { num: 5, text: t('log.title'), screen: 'logistics' }
      ],
      cluster_manager: [
        { num: 1, text: t('adm.clusterMsmesTitle'), screen: 'cluster-msmes' },
        { num: 2, text: t('inv.title'), screen: 'inventory' },
        { num: 3, text: t('rep.title'), screen: 'reports' }
      ],
      logistics: [
        { num: 1, text: t('log.bookingsTab'), screen: 'logistics' },
        { num: 2, text: t('log.offersTab'), screen: 'logistics', tab: 'offers' },
        { num: 3, text: t('doc.title'), screen: 'documents' }
      ],
      warehouse_manager: [
        { num: 1, text: t('wh.listingsTab'), screen: 'warehouses' },
        { num: 2, text: t('wh.requestsTab'), screen: 'warehouses', tab: 'requests' },
        { num: 3, text: t('wh.stockTab'), screen: 'warehouses', tab: 'stock' }
      ]
    }[user.role] || [];

    return `
      <aside class="guided-panel" aria-label="${esc(t('guided.title'))}">
        <div class="guided-header">
          <div><div style="font-weight:700;font-size:14px;">${esc(t('guided.title'))}</div><div style="font-size:11.5px;opacity:0.85;">${esc(tRole(user.role))}</div></div>
          <button type="button" class="btn btn-icon btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;border:none;" data-action="close-guided">${ICONS.x}</button>
        </div>
        <div class="guided-list">
          ${roleSteps.map(st => `
            <div class="guided-step">
              <div style="font-size:12.5px;font-weight:600;">${st.num}. ${esc(st.text)}</div>
              <div><button type="button" class="btn btn-soft btn-sm" data-action="navigate" data-screen="${st.screen}" ${st.tab ? `data-tab="${st.tab}"` : ''}>${esc(t('guided.goScreen'))}</button></div>
            </div>
          `).join('')}
          <div class="field-hint" style="padding:6px 4px;">${esc(t('guided.otherUserNote'))}</div>
        </div>
      </aside>
    `;
  }

  // =========================================================================
  // 17. APP SHELL & GLOBAL SEARCH
  // =========================================================================
  function renderGlobalSearchDropdown(user) {
    const q = (state.ui.globalSearch || '').trim().toLowerCase();
    if (!q) return '';

    const allowed = getAllowedScreens(user.role);
    // Backend already enforces strict RBAC on state.inventory and state.marketplace!
    const invMatches = allowed.includes('inventory')
      ? state.inventory.filter(i => `${i.name} ${i.id} ${i.category}`.toLowerCase().includes(q)).slice(0, 4)
      : [];
    const sharedMatches = allowed.includes('shared-inventory')
      ? state.marketplace.filter(i => `${i.name} ${getOrgLabel(i.ownerId)}`.toLowerCase().includes(q)).slice(0, 3)
      : [];
    const reqMatches = allowed.includes('stock-requests')
      ? state.stockRequests.filter(r => `${r.id} ${r.product} ${r.status}`.toLowerCase().includes(q)).slice(0, 3)
      : [];
    const docMatches = state.documents.filter(d => `${d.docNumber} ${d.title} ${d.txId}`.toLowerCase().includes(q)).slice(0, 3);

    if (!invMatches.length && !sharedMatches.length && !reqMatches.length && !docMatches.length) {
      return `<div class="search-dropdown"><div class="field-hint" style="padding:10px;">${esc(t('common.none'))}</div></div>`;
    }

    return `
      <div class="search-dropdown">
        ${invMatches.length ? `<div class="search-group-title">${esc(t('nav.inventory'))}</div>${invMatches.map(i => `<button type="button" class="search-result-item" data-action="navigate" data-screen="inventory"><span><strong>${esc(i.name)}</strong> (${esc(i.id)})</span><span class="field-hint tabular">${i.qty} ${esc(i.unit)}</span></button>`).join('')}` : ''}
        ${sharedMatches.length ? `<div class="search-group-title">${esc(t('nav.sharedInventory'))}</div>${sharedMatches.map(i => `<button type="button" class="search-result-item" data-action="navigate" data-screen="shared-inventory"><span><strong>${esc(i.name)}</strong> — ${esc(getOrgLabel(i.ownerId))}</span><span class="field-hint tabular">${i.qtyHidden ? 'Available' : `${getAvailableSurplus(i)} ${i.unit}`}</span></button>`).join('')}` : ''}
        ${reqMatches.length ? `<div class="search-group-title">${esc(t('nav.stockRequests'))}</div>${reqMatches.map(r => `<button type="button" class="search-result-item" data-action="navigate" data-screen="stock-requests"><span><strong>${esc(r.id)}</strong> — ${esc(r.product)}</span>${statusPill(r.status)}</button>`).join('')}` : ''}
        ${docMatches.length ? `<div class="search-group-title">${esc(t('nav.documents'))}</div>${docMatches.map(d => `<button type="button" class="search-result-item" data-action="preview-doc" data-id="${d.id}"><span><strong>${esc(d.docNumber)}</strong> — ${esc(d.title)}</span></button>`).join('')}` : ''}
      </div>
    `;
  }

  function renderAppShell(user) {
    const navItems = getNavItemsForRole(user.role);
    const reqBadge = getActiveRequestBadgeCount(user);
    const notifBadge = getUnreadNotificationCount();
    const docBadge = state.documents.length;

    let screenHtml = '';
    switch (state.currentScreen) {
      case 'dashboard': screenHtml = renderDashboard(user); break;
      case 'admin-users':
      case 'cluster-msmes':
        screenHtml = (user.role === 'admin' || user.role === 'cluster_manager') ? renderAdminUsers(user) : renderDashboard(user);
        break;
      case 'inventory': screenHtml = renderInventory(user); break;
      case 'shared-inventory': screenHtml = renderSharedInventory(user); break;
      case 'stock-requests': screenHtml = renderStockRequests(user); break;
      case 'warehouses': screenHtml = renderWarehouses(user); break;
      case 'logistics': screenHtml = renderLogistics(user); break;
      case 'procurement': screenHtml = renderProcurement(user); break;
      case 'reports': screenHtml = renderReports(user); break;
      case 'documents': screenHtml = renderDocuments(user); break;
      case 'notifications': screenHtml = renderNotifications(); break;
      case 'profile': screenHtml = renderProfile(user); break;
      case 'settings': screenHtml = renderSettings(user); break;
      default: screenHtml = renderDashboard(user);
    }

    let lastGroup = '';
    const navMarkup = navItems.map(item => {
      let groupHdr = '';
      if (item.groupKey !== lastGroup) {
        lastGroup = item.groupKey;
        groupHdr = `<div class="nav-group-label">${esc(t(item.groupKey))}</div>`;
      }
      const badge = (item.id === 'stock-requests' || (user.role === 'logistics' && item.id === 'logistics') || (user.role === 'warehouse_manager' && item.id === 'warehouses'))
        ? reqBadge : item.id === 'notifications' ? notifBadge : item.id === 'documents' ? docBadge : 0;
      const lbl = t(item.labelKey);
      return `
        ${groupHdr}
        <button type="button" class="nav-item ${state.currentScreen === item.id ? 'active' : ''}" data-action="navigate" data-screen="${item.id}" title="${esc(lbl)}">
          ${ICONS[item.icon]}
          <span class="nav-label">${esc(lbl)}</span>
          ${badge > 0 ? `<span class="nav-badge tabular">${badge}</span>` : ''}
        </button>
      `;
    }).join('');

    return `
      <div class="app-shell ${state.ui.settings.compactTables ? 'compact-tables' : ''}">
        <div class="sidebar-backdrop ${state.ui.sidebarOpen ? 'open' : ''}" data-action="toggle-sidebar"></div>

        <aside class="sidebar ${state.ui.sidebarOpen ? 'open' : ''}" aria-label="Primary navigation">
          <div class="sidebar-brand">
            <div class="brand-lockup">
              ${LOGO_SVG}
              <div class="sidebar-brand-text">
                <div class="brand-name">${esc(t('brand.short'))}</div>
                <div class="brand-tag">${esc(t('brand.network'))}</div>
              </div>
            </div>
          </div>
          <nav class="sidebar-nav">${navMarkup}</nav>
          <div class="sidebar-footer">
            <div style="font-weight:600;color:#E2E8F0;">${esc(t('common.clusterFooterTitle'))}</div>
            <div>${esc(t('common.clusterFooterSub'))}</div>
          </div>
        </aside>

        <div class="main-column">
          <header class="topbar">
            <div class="topbar-left">
              <button type="button" class="btn btn-icon btn-secondary mobile-menu-btn" data-action="toggle-sidebar" aria-label="Menu">${ICONS.menu}</button>
              <div class="global-search-wrap">
                <span class="global-search-icon">${ICONS.search}</span>
                <input id="global-search-input" type="search" class="global-search-input" placeholder="${esc(t('common.searchGlobalPh'))}" value="${esc(state.ui.globalSearch || '')}" aria-label="${esc(t('common.search'))}" />
                ${renderGlobalSearchDropdown(user)}
              </div>
            </div>

            <div class="topbar-right">
              ${renderLangSelector('app-lang-select')}
              ${themeToggleButton()}
              <button type="button" class="btn btn-soft btn-sm" data-action="open-guided">${ICONS.play} ${esc(t('nav.guidedDemo'))}</button>
              <button type="button" class="icon-badge-btn" data-action="navigate" data-screen="notifications" aria-label="${esc(t('nav.notifications'))}">
                ${ICONS.bell}
                ${notifBadge > 0 ? `<span class="notif-count-dot tabular">${notifBadge}</span>` : ''}
              </button>

              <div class="user-menu-wrap">
                <button type="button" class="user-menu-trigger" data-action="toggle-user-menu" aria-expanded="${state.ui.userMenuOpen}">
                  <span class="avatar-circle ${user.avatarClass || ''}" style="width:30px;height:30px;font-size:11.5px;">${esc(user.initials)}</span>
                  <span class="user-menu-name" style="line-height:1.2;">
                    <span style="display:block;font-size:12.5px;font-weight:600;">${esc(user.ownerName)}</span>
                    <span style="display:block;font-size:11px;color:var(--text-muted);">${esc(tRole(user.role))} · ${esc(user.shortName)}</span>
                  </span>
                </button>
                ${state.ui.userMenuOpen ? `
                  <div class="user-dropdown">
                    <div style="padding:8px 10px;border-bottom:1px solid var(--border);margin-bottom:4px;">
                      <div style="font-weight:600;font-size:13px;">${esc(user.ownerName)}</div>
                      <div class="field-hint">${esc(user.businessName)}</div>
                    </div>
                    <button type="button" class="search-result-item" data-action="navigate" data-screen="profile">${esc(t('nav.profile'))}</button>
                    <button type="button" class="search-result-item" data-action="navigate" data-screen="settings">${esc(t('nav.settings'))}</button>
                    <button type="button" class="search-result-item" data-action="logout" style="color:var(--red-accent);">${esc(t('nav.logout'))}</button>
                  </div>
                ` : ''}
              </div>
            </div>
          </header>

          <main class="content-area view-enter">${screenHtml}</main>

          <footer class="app-footer">
            <span>${esc(t('common.footerLeft'))}</span>
            <span>${esc(t('common.footerRight'))}</span>
          </footer>
        </div>
      </div>

      ${renderModal(user)}
      ${renderDrawer(user)}
      ${renderGuidedDemoPanel(user)}
    `;
  }

  // =========================================================================
  // 18. BARCODE SCANNER LIFECYCLE, RENDER & ASYNC ACTION HANDLERS
  // =========================================================================
  let barcodeScanner = null;
  let scannerGen = 0;
  let scanLookupBusy = false;
  let lastScanCode = '';
  let lastScanAt = 0;

  function stopBarcodeScanner() {
    scannerGen += 1;
    const inst = barcodeScanner;
    barcodeScanner = null;
    if (!inst) return;
    try {
      Promise.resolve(inst.stop())
        .catch(() => {})
        .finally(() => {
          try { inst.clear(); } catch (_) {}
        });
    } catch (_) {
      try { inst.clear(); } catch (__) {}
    }
  }

  async function lookupBarcodeCode(rawCode) {
    const code = String(rawCode || '').trim();
    if (!code) {
      if (state.ui.activeModal && state.ui.activeModal.type === 'scan-barcode') {
        state.ui.activeModal.payload = { ...(state.ui.activeModal.payload || {}), error: t('err.INVALID_BARCODE') };
        render();
      }
      return;
    }
    if (scanLookupBusy) return;
    scanLookupBusy = true;
    try {
      const res = await apiRequest(`/api/inventory?action=lookup_barcode&barcode=${encodeURIComponent(code)}`);
      stopBarcodeScanner();
      if (!state.ui.activeModal || state.ui.activeModal.type !== 'scan-barcode') return;
      if (res.found && res.item) {
        state.ui.activeModal = {
          type: 'scan-barcode',
          payload: { step: 'found', barcode: code, item: res.item, direction: 'in', error: '', success: '' }
        };
      } else {
        state.ui.activeModal = {
          type: 'scan-barcode',
          payload: { step: 'unknown', barcode: res.barcode || code, error: '' }
        };
      }
      render();
    } catch (err) {
      if (state.ui.activeModal && state.ui.activeModal.type === 'scan-barcode') {
        state.ui.activeModal.payload = {
          ...(state.ui.activeModal.payload || {}),
          barcode: code,
          error: err.message || t('err.INVALID_BARCODE')
        };
        const errEl = document.getElementById('modal-error');
        if (errEl) {
          errEl.textContent = state.ui.activeModal.payload.error;
          errEl.style.display = 'block';
        }
      }
    } finally {
      scanLookupBusy = false;
    }
  }

  function syncBarcodeScanner() {
    const modal = state.ui.activeModal;
    const isCameraStep = Boolean(
      state.view === 'app'
      && modal
      && modal.type === 'scan-barcode'
      && (((modal.payload || {}).step || 'camera') === 'camera')
    );
    if (!isCameraStep) {
      stopBarcodeScanner();
      return;
    }
    const readerEl = document.getElementById('scan-reader');
    if (!readerEl) return;
    const inputEl = document.getElementById('scan-barcode-input');
    if (inputEl && document.activeElement !== inputEl && !((modal.payload || {}).camError)) {
      try { inputEl.focus({ preventScroll: true }); } catch (_) {}
    }
    if ((modal.payload || {}).camError) return;
    if (barcodeScanner) return;
    if (typeof window.Html5Qrcode !== 'function') {
      const statusEl = document.getElementById('scan-camera-status');
      if (statusEl) statusEl.textContent = t('scan.cameraUnavailable');
      return;
    }
    const myGen = ++scannerGen;
    const inst = new window.Html5Qrcode('scan-reader');
    barcodeScanner = inst;
    const cfg = {
      fps: 10,
      qrbox: (vw, vh) => {
        const w = Math.max(80, Math.min(vw - 24, 280));
        const h = Math.max(80, Math.min(vh - 24, Math.round(Math.min(vw, vh) * 0.6)));
        return { width: w, height: h };
      }
    };
    inst.start(
      { facingMode: 'environment' },
      cfg,
      (decodedText) => {
        if (myGen !== scannerGen) return;
        const now = Date.now();
        if (decodedText === lastScanCode && now - lastScanAt < 2000) return;
        lastScanCode = decodedText;
        lastScanAt = now;
        lookupBarcodeCode(decodedText);
      },
      () => {}
    ).then(() => {
      if (myGen !== scannerGen) {
        Promise.resolve(inst.stop()).catch(() => {}).finally(() => {
          try { inst.clear(); } catch (_) {}
        });
      }
    }).catch(() => {
      if (myGen !== scannerGen) return;
      barcodeScanner = null;
      try { inst.clear(); } catch (_) {}
      if (state.ui.activeModal && state.ui.activeModal.type === 'scan-barcode') {
        const hintKey = !window.isSecureContext ? 'scan.httpsRequired' : 'scan.cameraDenied';
        state.ui.activeModal.payload = { ...(state.ui.activeModal.payload || {}), camError: t(hintKey) };
        render();
      }
    });
  }

  function render() {
    document.title = t('page.title');
    if (barcodeScanner) stopBarcodeScanner();
    const app = document.getElementById('app');
    if (state.loading) {
      app.innerHTML = `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;color:var(--text-secondary);font-weight:600;">${esc(t('common.loading'))}</div>`;
      return;
    }

    const activeId = document.activeElement ? document.activeElement.id : null;
    const activeSelStart = document.activeElement && typeof document.activeElement.selectionStart === 'number'
      ? document.activeElement.selectionStart : null;

    const user = getCurrentUser();
    if (state.view === 'verify-email' || state.view === 'reset-password') {
      app.innerHTML = renderTokenPage(state.view);
    } else if (state.view === 'app' && user) {
      app.innerHTML = renderAppShell(user);
    } else if (state.view === 'auth') {
      app.innerHTML = renderAuthPage();
    } else {
      app.innerHTML = renderHeroPage();
    }

    if (activeId) {
      const el = document.getElementById(activeId);
      if (el) {
        el.focus();
        if (activeSelStart !== null && typeof el.setSelectionRange === 'function' && !['number', 'date', 'checkbox', 'select-one'].includes(el.type)) {
          try { el.setSelectionRange(activeSelStart, activeSelStart); } catch (_) {}
        }
      }
    }
    syncBarcodeScanner();
  }

  async function runAndRefresh(fn, successToastKey) {
    try {
      await fn();
      await refreshBootstrap();
      if (successToastKey) showToast(t(successToastKey), 'success');
      render();
    } catch (err) {
      showToast(err.message || t('err.NETWORK'), 'error');
    }
  }

  window.addEventListener('hashchange', () => {
    if (state.view === 'app' && state.currentUser) {
      applyHashScreenGuard();
      render();
    }
  });

  document.addEventListener('click', async (e) => {
    const backdrop = e.target.closest('[data-backdrop]');
    if (backdrop && e.target === backdrop) {
      if (backdrop.dataset.backdrop === 'modal') state.ui.activeModal = null;
      if (backdrop.dataset.backdrop === 'drawer') state.ui.activeDrawer = null;
      render();
      return;
    }

    const btn = e.target.closest('[data-action]');
    if (!btn) {
      if (state.ui.userMenuOpen && !e.target.closest('.user-menu-wrap')) {
        state.ui.userMenuOpen = false;
        render();
      }
      return;
    }

    const act = btn.dataset.action;
    const user = getCurrentUser();

    switch (act) {
      case 'toggle-theme':
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        applyThemeToDocument(state.theme);
        showToast(t('toast.themeChanged'), 'info');
        render();
        break;
      case 'set-theme':
        if (btn.dataset.theme && state.theme !== btn.dataset.theme) {
          state.theme = btn.dataset.theme;
          applyThemeToDocument(state.theme);
          showToast(t('toast.themeChanged'), 'info');
          render();
        }
        break;
      case 'go-hero':
        state.view = 'hero';
        state.ui.authError = '';
        window.history.replaceState(null, '', '#top');
        render();
        break;
      case 'go-auth':
        state.view = 'auth';
        state.ui.authTab = btn.dataset.tab || 'login';
        state.ui.authError = '';
        state.ui.forgotOpen = false;
        window.history.replaceState(null, '', '#auth');
        render();
        break;
      case 'go-login-root':
        state.view = 'auth';
        state.ui.authTab = 'login';
        state.ui.authError = '';
        state.ui.regPendingEmail = '';
        state.ui.unverifiedEmail = '';
        window.history.replaceState(null, '', '/#auth');
        render();
        break;
      case 'set-auth-tab':
        state.ui.authTab = btn.dataset.tab;
        state.ui.authError = '';
        state.ui.forgotOpen = false;
        state.ui.forgotError = '';
        state.ui.forgotSentEmail = '';
        state.ui.regPendingEmail = '';
        state.ui.unverifiedEmail = '';
        state.ui.verifyResentEmail = '';
        render();
        break;
      case 'toggle-pw':
        state.ui[btn.dataset.field] = !state.ui[btn.dataset.field];
        render();
        break;
      case 'toggle-remember':
        state.ui.rememberMe = !state.ui.rememberMe;
        break;
      case 'toggle-forgot':
        state.ui.forgotOpen = !state.ui.forgotOpen;
        state.ui.forgotSentEmail = '';
        state.ui.forgotError = '';
        render();
        break;
      case 'send-forgot': {
        const inp = document.getElementById('forgot-email-input');
        const em = inp ? inp.value.trim() : '';
        if (!em || !em.includes('@')) {
          state.ui.forgotError = t('err.VALIDATION_FIELDS');
          state.ui.forgotSentEmail = '';
          render();
          break;
        }
        try {
          await apiRequest('/api/auth?action=forgot_password', { method: 'POST', body: { email: em } });
          state.ui.forgotSentEmail = em;
          state.ui.forgotError = '';
          showToast(t('toast.resetEmailSent'), 'success');
        } catch (err) {
          state.ui.forgotSentEmail = '';
          state.ui.forgotError = err.message || t('err.EMAIL_SEND_FAILED');
          showToast(state.ui.forgotError, 'error');
        }
        render();
        break;
      }
      case 'resend-verify': {
        const em = (btn.dataset.email || state.ui.unverifiedEmail || state.ui.regPendingEmail || '').trim();
        if (!em) break;
        try {
          await apiRequest('/api/auth?action=resend_verification', { method: 'POST', body: { email: em } });
          state.ui.verifyResentEmail = em;
          state.ui.authError = '';
          showToast(t('toast.verifyEmailSent'), 'success');
        } catch (err) {
          state.ui.verifyResentEmail = '';
          state.ui.authError = err.message || t('err.EMAIL_SEND_FAILED');
          showToast(state.ui.authError, 'error');
        }
        render();
        break;
      }
      case 'logout':
        try { await apiRequest('/api/auth?action=logout', { method: 'POST' }); } catch (_) {}
        state.currentUser = null;
        state.inventory = [];
        state.marketplace = [];
        state.stockRequests = [];
        state.view = 'auth';
        state.ui.authTab = 'login';
        state.ui.authError = '';
        state.ui.userMenuOpen = false;
        state.ui.sidebarOpen = false;
        state.ui.activeModal = null;
        state.ui.activeDrawer = null;
        state.ui.guidedOpen = false;
        // Restore browser's guest language preference so one user's language doesn't leak to the next
        try {
          const guestLang = localStorage.getItem('udyamsetu_guest_lang') || 'en';
          i18n.setLanguage(guestLang, false);
        } catch (_) { i18n.setLanguage('en', false); }
        window.history.replaceState(null, '', '#auth');
        showToast(t('toast.signedOut'), 'info');
        render();
        break;
      case 'navigate': {
        const target = btn.dataset.screen;
        if (user && !getAllowedScreens(user.role).includes(target)) {
          showToast(t('err.FORBIDDEN'), 'error');
          break;
        }
        state.currentScreen = target;
        state.ui.sidebarOpen = false;
        state.ui.userMenuOpen = false;
        state.ui.globalSearch = '';
        if (btn.dataset.tab) {
          if (target === 'stock-requests') state.ui.stockRequestsTab = btn.dataset.tab;
          if (target === 'warehouses') state.ui.warehousesTab = btn.dataset.tab;
          if (target === 'logistics') state.ui.logisticsTab = btn.dataset.tab;
        }
        window.history.replaceState(null, '', `#screen=${target}`);
        render();
        break;
      }
      case 'set-market-view': state.ui.marketView = btn.dataset.mode; render(); break;
      case 'set-tab':
        if (btn.dataset.screen === 'stock-requests') state.ui.stockRequestsTab = btn.dataset.tab;
        if (btn.dataset.screen === 'warehouses') state.ui.warehousesTab = btn.dataset.tab;
        if (btn.dataset.screen === 'logistics') state.ui.logisticsTab = btn.dataset.tab;
        render();
        break;
      case 'toggle-sidebar': state.ui.sidebarOpen = !state.ui.sidebarOpen; render(); break;
      case 'toggle-user-menu': state.ui.userMenuOpen = !state.ui.userMenuOpen; render(); break;
      case 'open-modal':
        stopBarcodeScanner();
        state.ui.activeModal = { type: btn.dataset.modal, payload: { id: btn.dataset.id, reqId: btn.dataset.reqId, offerId: btn.dataset.offerId, shared: btn.dataset.shared } };
        render();
        break;
      case 'close-modal': stopBarcodeScanner(); state.ui.activeModal = null; render(); break;
      case 'scan-reset':
        lastScanCode = '';
        lastScanAt = 0;
        state.ui.activeModal = { type: 'scan-barcode', payload: { step: 'camera', barcode: '', error: '', camError: '' } };
        render();
        break;
      case 'scan-retry-camera':
        state.ui.activeModal = { type: 'scan-barcode', payload: { ...(state.ui.activeModal ? state.ui.activeModal.payload : {}), step: 'camera', camError: '', error: '' } };
        render();
        break;
      case 'scan-create-new':
        stopBarcodeScanner();
        state.ui.activeModal = { type: 'add-inventory', payload: { barcode: btn.dataset.barcode || '' } };
        render();
        break;
      case 'open-drawer': state.ui.activeDrawer = { type: btn.dataset.drawer, payload: { id: btn.dataset.id } }; render(); break;
      case 'close-drawer': state.ui.activeDrawer = null; render(); break;
      case 'open-guided': state.ui.guidedOpen = true; render(); break;
      case 'close-guided': state.ui.guidedOpen = false; render(); break;
      case 'refresh-inventory':
        if (invPollBusy) break;
        invPollBusy = true;
        try {
          await refreshBootstrap();
          showToast(t('toast.inventoryRefreshed'), 'success');
          render();
        } catch (err) {
          showToast(err.message || t('err.NETWORK'), 'error');
        } finally {
          invPollBusy = false;
        }
        break;
      case 'clear-inv-filters': state.ui.invSearch = ''; state.ui.invCategory = 'all'; state.ui.invStatus = 'all'; state.ui.invShareFilter = 'all'; state.ui.invOwner = 'all'; render(); break;
      case 'clear-shared-filters': state.ui.sharedSearch = ''; state.ui.sharedCategory = 'all'; state.ui.sharedLocation = 'all'; state.ui.sharedMinQty = ''; state.ui.sharedSort = 'default'; render(); break;
      case 'clear-wh-filters': state.ui.whLocation = 'all'; state.ui.whType = 'all'; state.ui.whMinCap = ''; render(); break;
      case 'clear-doc-filters': state.ui.docSearch = ''; state.ui.docTypeFilter = 'all'; state.ui.docDateFilter = ''; render(); break;

      case 'adj-qty':
        await runAndRefresh(() => apiRequest('/api/inventory?action=adjust', { method: 'PATCH', body: { id: btn.dataset.id, qty: Number(btn.dataset.qty) } }), 'toast.qtyUpdated');
        break;
      case 'accept-request':
        await runAndRefresh(() => apiRequest('/api/stock-requests?action=approve', { method: 'PATCH', body: { requestId: btn.dataset.id } }), 'toast.reqApproved');
        break;
      case 'cancel-request':
        await runAndRefresh(() => apiRequest('/api/stock-requests?action=cancel', { method: 'PATCH', body: { requestId: btn.dataset.id } }), 'toast.reqCancelled');
        break;
      case 'advance-request':
        await runAndRefresh(() => apiRequest('/api/stock-requests?action=advance', { method: 'PATCH', body: { requestId: btn.dataset.id } }), 'toast.statusUpdated');
        break;
      case 'wh-back-step1':
        if (state.ui.activeModal) { state.ui.activeModal.payload.step = 1; render(); }
        break;
      case 'wh-confirm-submit':
        if (state.ui.activeModal) {
          const p = state.ui.activeModal.payload;
          await runAndRefresh(async () => {
            await apiRequest('/api/warehouses?action=request', { method: 'POST', body: { spaceId: p.id, ...p.draft } });
            state.ui.activeModal = null;
          }, 'toast.whReqSent');
        }
        break;
      case 'decide-warehouse':
        await runAndRefresh(
          () => apiRequest('/api/warehouses?action=decide', { method: 'PATCH', body: { requestId: btn.dataset.id, decision: btn.dataset.decision } }),
          btn.dataset.decision === 'Confirmed' ? 'toast.whConfirmed' : 'toast.whDeclined'
        );
        break;
      case 'update-transport':
        await runAndRefresh(() => apiRequest('/api/logistics?action=status', { method: 'PATCH', body: { bookingId: btn.dataset.id, status: btn.dataset.status } }), 'toast.deliveryUpdated');
        break;
      case 'delete-vehicle':
        await runAndRefresh(() => apiRequest(`/api/logistics?action=offer_delete&id=${encodeURIComponent(btn.dataset.id)}`, { method: 'DELETE', body: { id: btn.dataset.id } }), 'toast.vehicleDeleted');
        break;
      case 'join-procurement':
        await runAndRefresh(() => apiRequest('/api/procurement?action=join_group', { method: 'POST', body: { groupKey: btn.dataset.groupKey } }), 'toast.procJoined');
        break;
      case 'mark-read':
        await runAndRefresh(() => apiRequest('/api/notifications?action=read', { method: 'PATCH', body: { id: btn.dataset.id } }));
        break;
      case 'mark-all-read':
        await runAndRefresh(() => apiRequest('/api/notifications?action=read_all', { method: 'PATCH' }), 'toast.allNotifsRead');
        break;
      case 'open-notif-link':
        try { await apiRequest('/api/notifications?action=read', { method: 'PATCH', body: { id: btn.dataset.id } }); } catch (_) {}
        if (btn.dataset.screen && getAllowedScreens(user.role).includes(btn.dataset.screen)) {
          state.currentScreen = btn.dataset.screen;
        }
        await refreshBootstrap();
        render();
        break;
      case 'toggle-user-status':
        await runAndRefresh(() => apiRequest('/api/admin?action=toggle_status', { method: 'PATCH', body: { userId: btn.dataset.id } }), 'toast.userStatusUpdated');
        break;
      case 'toggle-cluster-msme': {
        const m = getUser(btn.dataset.id);
        const next = m && m.participatingStatus === 'Active Member' ? 'Paused' : 'Active Member';
        await runAndRefresh(() => apiRequest('/api/admin?action=cluster_msme_status', { method: 'PATCH', body: { msmeId: btn.dataset.id, status: next } }), 'toast.statusUpdated');
        break;
      }
      case 'reset-seed':
        await runAndRefresh(() => apiRequest('/api/admin?action=reset_seed', { method: 'POST' }), 'toast.seedReset');
        break;
      case 'export-report': {
        const safeCsvCell = (v) => {
          let s = String(v == null ? '' : v);
          if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
          return `"${s.replace(/"/g, '""')}"`;
        };
        const rows = [['ID', 'Product', 'Owner', 'Qty', 'Unit', 'Sharing', 'Status'], ...state.inventory.map(i => [i.id, i.name, getOrgFullName(i.ownerId), i.qty, i.unit, i.isShared ? 'Shared' : 'Private', getStockStatus(i)])];
        const csv = rows.map(r => r.map(safeCsvCell).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'udyamsetu-report.csv';
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
        break;
      }
      case 'preview-doc': {
        const doc = state.documents.find(d => d.id === btn.dataset.id);
        if (doc) { state.ui.activeModal = { type: 'view-document', payload: { id: doc.id } }; render(); }
        break;
      }
      case 'download-doc-pdf': {
        const doc = state.documents.find(d => d.id === btn.dataset.id);
        if (doc) downloadDocumentPdf(doc);
        break;
      }
      case 'print-doc': {
        const doc = state.documents.find(d => d.id === btn.dataset.id);
        if (doc) printDocument(doc);
        break;
      }
      case 'preview-tx-doc': {
        let doc = state.documents.find(d => d.type === btn.dataset.docType && d.txId === btn.dataset.txId);
        if (!doc) {
          doc = buildDocumentFromTransaction(btn.dataset.docType, btn.dataset.txId);
          if (doc) upsertLocalDocument(doc);
        }
        if (doc) { state.ui.activeModal = { type: 'view-document', payload: { id: doc.id } }; render(); }
        break;
      }
      case 'generate-inv-report': {
        if (!user || user.role === 'logistics') break;
        const doc = await generateInventoryStockReportDoc(user);
        if (doc) { state.ui.activeModal = { type: 'view-document', payload: { id: doc.id } }; render(); }
        break;
      }
      case 'generate-business-report': {
        if (!user) break;
        const doc = await generateBusinessActivityReportDoc(user, state.ui.reportsBusinessFilter || 'all', state.ui.reportsRangeFilter || '30d');
        if (doc) { state.ui.activeModal = { type: 'view-document', payload: { id: doc.id } }; render(); }
        break;
      }
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'global-search-input') { state.ui.globalSearch = e.target.value; render(); return; }
    const fKey = e.target.dataset.filter;
    if (fKey) { state.ui[fKey] = e.target.value; render(); }
  });

  document.addEventListener('change', async (e) => {
    if (e.target.dataset.action === 'change-language') {
      const nextLang = e.target.value;
      const isLoggedIn = Boolean(state.currentUser && state.view === 'app');
      i18n.setLanguage(nextLang, !isLoggedIn);
      render();
      if (isLoggedIn) {
        try {
          await apiRequest('/api/users?action=language', { method: 'PATCH', body: { lang: nextLang } });
          state.currentUser.preferredLang = nextLang;
          showToast(t('toast.langSaved'), 'success');
        } catch (err) {
          showToast(err.message || t('err.NETWORK'), 'error');
        }
      }
      return;
    }

    if (e.target.dataset.action === 'toggle-share-everyone') {
      const itemId = e.target.dataset.id;
      const enable = e.target.checked;
      await runAndRefresh(
        () => apiRequest('/api/inventory?action=share_toggle', { method: 'PATCH', body: { id: itemId, isShared: enable } }),
        enable ? 'toast.sharedOn' : 'toast.sharedOff'
      );
      return;
    }

    const fKey = e.target.dataset.filter;
    if (fKey) { state.ui[fKey] = e.target.value; render(); return; }

    if (e.target.dataset.privacySelect) {
      await runAndRefresh(() => apiRequest('/api/users?action=privacy', { method: 'PATCH', body: { [e.target.dataset.privacySelect]: e.target.value } }), 'toast.profileSaved');
      return;
    }
    if (e.target.dataset.privacyToggle) {
      await runAndRefresh(() => apiRequest('/api/users?action=privacy', { method: 'PATCH', body: { [e.target.dataset.privacyToggle]: e.target.checked } }), 'toast.profileSaved');
      return;
    }
    if (e.target.dataset.privacyItem) {
      const owner = getUser(state.currentUser.orgId) || {};
      const set = new Set((owner.sharingPreferences || {}).selectedItemIds || []);
      if (e.target.checked) set.add(e.target.dataset.privacyItem);
      else set.delete(e.target.dataset.privacyItem);
      await runAndRefresh(() => apiRequest('/api/users?action=privacy', { method: 'PATCH', body: { selectedItemIds: [...set] } }), 'toast.profileSaved');
      return;
    }
    if (e.target.dataset.setting) {
      state.ui.settings[e.target.dataset.setting] = e.target.checked;
      render();
    }
  });

  document.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;

    if (form.id === 'auth-login-form') {
      const email = form.email.value.trim();
      const password = form.password.value;
      const errEl = document.getElementById('auth-error');
      if (!email || !email.includes('@') || !password) {
        state.ui.authError = t('err.INVALID_CREDENTIALS');
        if (errEl) { errEl.textContent = state.ui.authError; errEl.style.display = 'block'; }
        return;
      }
      try {
        const res = await apiRequest('/api/auth?action=login', {
          method: 'POST',
          body: { email, password, rememberMe: state.ui.rememberMe, lang: i18n.getLanguage() }
        });
        state.ui.authError = '';
        if (res.user && res.user.preferredLang) {
          i18n.setLanguage(res.user.preferredLang, false);
        }
        await refreshBootstrap();
        state.view = 'app';
        state.currentScreen = 'dashboard';
        window.history.replaceState(null, '', '#screen=dashboard');
        showToast(t('toast.signedIn', { name: res.user.ownerName, org: res.user.businessName }), 'success');
        render();
      } catch (err) {
        state.ui.authError = err.message || t('err.INVALID_CREDENTIALS');
        state.ui.unverifiedEmail = err.errorCode === 'EMAIL_NOT_VERIFIED' ? email : '';
        state.ui.verifyResentEmail = '';
        render();
      }
      return;
    }

    if (form.id === 'auth-register-form') {
      const errEl = document.getElementById('auth-error');
      const payload = {
        businessName: form.businessName.value.trim(),
        ownerName: form.ownerName.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        category: form.category.value.trim(),
        location: form.location.value.trim(),
        password: form.password.value,
        confirmPassword: form.confirmPassword.value,
        lang: i18n.getLanguage()
      };
      try {
        const res = await apiRequest('/api/auth?action=register', { method: 'POST', body: payload });
        state.ui.authError = '';
        state.ui.verifyResentEmail = '';
        if (res.verificationRequired) {
          state.ui.regPendingEmail = res.email || payload.email;
          showToast(t('auth.regVerifyTitle'), 'success');
          render();
          return;
        }
        await refreshBootstrap();
        state.view = 'app';
        state.currentScreen = 'dashboard';
        window.history.replaceState(null, '', '#screen=dashboard');
        showToast(t('toast.signedIn', { name: res.user.ownerName, org: res.user.businessName }), 'success');
        render();
      } catch (err) {
        state.ui.authError = err.message;
        if (errEl) { errEl.textContent = err.message; errEl.style.display = 'block'; }
      }
      return;
    }

    if (form.id === 'reset-password-form') {
      const errEl = document.getElementById('reset-error');
      try {
        await apiRequest('/api/auth?action=reset_password', {
          method: 'POST',
          body: {
            token: state.ui.resetToken,
            newPassword: form.newPassword.value,
            confirmPassword: form.confirmPassword.value
          }
        });
        state.ui.resetToken = '';
        state.ui.resetDone = true;
        state.ui.resetError = '';
        showToast(t('auth.resetSuccessTitle'), 'success');
        render();
      } catch (err) {
        state.ui.resetError = err.message || t('err.INVALID_OR_EXPIRED_TOKEN');
        if (errEl) { errEl.textContent = state.ui.resetError; errEl.style.display = 'block'; }
      }
      return;
    }

    if (form.id === 'change-password-form') {
      const errEl = document.getElementById('pw-error');
      try {
        await apiRequest('/api/auth?action=change_password', {
          method: 'POST',
          body: {
            currentPassword: form.currentPassword.value,
            newPassword: form.newPassword.value,
            confirmPassword: form.confirmPassword.value
          }
        });
        state.ui.pwChangeError = '';
        state.ui.pwChangeSuccess = true;
        showToast(t('toast.pwChanged'), 'success');
        render();
      } catch (err) {
        state.ui.pwChangeSuccess = false;
        state.ui.pwChangeError = err.message || t('err.VALIDATION_FIELDS');
        if (errEl) { errEl.textContent = state.ui.pwChangeError; errEl.style.display = 'block'; }
      }
      return;
    }

    if (form.id === 'profile-form') {
      const errEl = document.getElementById('profile-error');
      try {
        await apiRequest('/api/users?action=profile', {
          method: 'PATCH',
          body: {
            businessName: form.businessName.value.trim(),
            category: form.category.value.trim(),
            location: form.location.value.trim(),
            contact: form.contact.value.trim(),
            participatingStatus: form.participatingStatus.value
          }
        });
        await refreshBootstrap();
        showToast(t('toast.profileSaved'), 'success');
        render();
      } catch (err) {
        if (errEl) { errEl.textContent = err.message; errEl.style.display = 'block'; }
      }
      return;
    }

    if (form.id === 'modal-form') {
      const fType = form.dataset.form;
      const errEl = document.getElementById('modal-error');
      const showErr = (msg) => { if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; } };

      try {
        if (fType === 'add-inventory' || fType === 'edit-inventory') {
          const payload = {
            id: form.dataset.id,
            name: form.name.value.trim(),
            barcode: form.barcode ? form.barcode.value.trim() : '',
            description: form.description.value.trim(),
            category: form.category.value,
            unit: form.unit.value,
            qty: Number(form.qty.value),
            minLevel: Number(form.minLevel.value),
            warehouse: form.warehouse.value.trim(),
            isShared: form.isShared ? form.isShared.checked : undefined
          };
          if (fType === 'add-inventory') await apiRequest('/api/inventory?action=create', { method: 'POST', body: payload });
          else await apiRequest('/api/inventory?action=edit', { method: 'PUT', body: payload });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t(fType === 'add-inventory' ? 'toast.itemAdded' : 'toast.itemSaved'), 'success');
          render();
          return;
        }

        if (fType === 'scan-lookup') {
          await lookupBarcodeCode(form.barcode ? form.barcode.value : '');
          return;
        }

        if (fType === 'scan-adjust') {
          const direction = form.direction ? form.direction.value : 'in';
          const qtyVal = Number(form.qty ? form.qty.value : 0);
          const res = await apiRequest('/api/inventory?action=scan_adjust', {
            method: 'PATCH',
            body: { id: form.dataset.id, direction, qty: qtyVal }
          });
          await refreshBootstrap();
          const toastKey = direction === 'in' ? 'toast.scanStockIn' : 'toast.scanStockOut';
          const nextItem = res.item || state.inventory.find(i => i.id === form.dataset.id);
          state.ui.activeModal = {
            type: 'scan-barcode',
            payload: {
              step: 'found',
              barcode: (nextItem && nextItem.barcode) || '',
              item: nextItem,
              direction,
              error: '',
              success: t(toastKey, { qty: qtyVal, unit: nextItem ? nextItem.unit : '' })
            }
          };
          showToast(t(toastKey, { qty: qtyVal, unit: nextItem ? nextItem.unit : '' }), 'success');
          render();
          return;
        }

        if (fType === 'scan-link') {
          const scannedCode = (state.ui.activeModal && state.ui.activeModal.payload && state.ui.activeModal.payload.barcode) || '';
          const targetId = form.itemId ? form.itemId.value : '';
          const res = await apiRequest('/api/inventory?action=link_barcode', {
            method: 'PATCH',
            body: { id: targetId, barcode: scannedCode }
          });
          await refreshBootstrap();
          const linkedItem = res.item || state.inventory.find(i => i.id === targetId);
          state.ui.activeModal = {
            type: 'scan-barcode',
            payload: {
              step: 'found',
              barcode: scannedCode,
              item: linkedItem,
              direction: 'in',
              error: '',
              success: t('toast.barcodeLinked')
            }
          };
          showToast(t('toast.barcodeLinked'), 'success');
          render();
          return;
        }

        if (fType === 'delete-inventory') {
          await apiRequest(`/api/inventory?action=delete&id=${encodeURIComponent(form.dataset.id)}`, { method: 'DELETE', body: { id: form.dataset.id } });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.itemDeleted'), 'success');
          render();
          return;
        }

        if (fType === 'share-surplus') {
          const publish = form.publish.checked;
          await apiRequest('/api/inventory?action=set_surplus', {
            method: 'PATCH',
            body: { id: form.dataset.id, sharedQty: Number(form.sharedQty.value), publish }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t(publish ? 'toast.sharedOn' : 'toast.sharedOff'), 'success');
          render();
          return;
        }

        if (fType === 'request-stock') {
          await apiRequest('/api/stock-requests?action=create', {
            method: 'POST',
            body: {
              itemId: form.dataset.id,
              qty: Number(form.qty.value),
              requiredDate: form.requiredDate.value,
              pickupLocation: form.pickupLocation.value.trim(),
              message: form.message.value.trim()
            }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.reqSent'), 'success');
          render();
          return;
        }

        if (fType === 'reject-request') {
          await apiRequest('/api/stock-requests?action=reject', { method: 'PATCH', body: { requestId: form.dataset.id, reason: form.reason.value } });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.reqRejected'), 'warning');
          render();
          return;
        }

        if (fType === 'list-warehouse') {
          await apiRequest('/api/warehouses?action=create', {
            method: 'POST',
            body: {
              name: form.name.value.trim(), location: form.location.value.trim(),
              totalCapacity: Number(form.totalCapacity.value), unit: form.unit.value,
              storageType: form.storageType.value, availableFrom: form.availableFrom.value,
              availableTo: form.availableTo.value, price: form.price.value
            }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.whListed'), 'success');
          render();
          return;
        }

        if (fType === 'manage-warehouse') {
          await apiRequest('/api/warehouses?action=update', {
            method: 'PATCH',
            body: {
              id: form.dataset.id, totalCapacity: Number(form.totalCapacity.value),
              availableCapacity: Number(form.availableCapacity.value), status: form.status.value,
              price: form.price.value.trim()
            }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.whUpdated'), 'success');
          render();
          return;
        }

        if (fType === 'wh-req-step1') {
          const space = state.warehouses.find(w => w.id === form.dataset.id);
          const neededCapacity = Number(form.neededCapacity.value), fromDate = form.fromDate.value, toDate = form.toDate.value;
          if (Number.isNaN(neededCapacity) || neededCapacity <= 0 || neededCapacity > space.availableCapacity) return showErr(t('err.INSUFFICIENT_CAPACITY'));
          if (!fromDate || !toDate || toDate < fromDate) return showErr(t('err.VALIDATION_FIELDS'));
          state.ui.activeModal.payload.step = 2;
          state.ui.activeModal.payload.draft = { neededCapacity, fromDate, toDate, notes: form.notes.value };
          render();
          return;
        }

        if (fType === 'book-transport') {
          await apiRequest('/api/logistics?action=book', {
            method: 'POST',
            body: {
              offerId: form.offerId.value,
              linkedRequestId: form.linkedRequestId ? form.linkedRequestId.value : '',
              pickup: form.pickup.value.trim(),
              destination: form.destination.value.trim(),
              loadQty: Number(form.loadQty.value),
              date: form.date.value,
              isSharedPool: form.isSharedPool.checked,
              notes: form.notes.value.trim()
            }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.bookingSent'), 'success');
          render();
          return;
        }

        if (fType === 'join-transport') {
          await apiRequest('/api/logistics?action=join', {
            method: 'POST',
            body: { bookingId: form.dataset.id, loadQty: Number(form.loadQty.value), note: form.note.value.trim() }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.joinedPool'), 'success');
          render();
          return;
        }

        if (fType === 'add-vehicle' || fType === 'edit-vehicle') {
          const body = {
            id: form.dataset.id,
            vehicleType: form.vehicleType.value.trim(),
            vehicleNumber: form.vehicleNumber.value.trim(),
            route: form.route.value.trim(),
            capacity: Number(form.capacity.value),
            scheduleNote: form.scheduleNote.value.trim(),
            availabilityStatus: form.availabilityStatus ? form.availabilityStatus.value : 'Available'
          };
          if (fType === 'add-vehicle') await apiRequest('/api/logistics?action=offer_create', { method: 'POST', body });
          else await apiRequest('/api/logistics?action=offer_update', { method: 'PATCH', body });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t(fType === 'add-vehicle' ? 'toast.vehicleAdded' : 'toast.vehicleUpdated'), 'success');
          render();
          return;
        }

        if (fType === 'add-procurement') {
          await apiRequest('/api/procurement?action=create', {
            method: 'POST',
            body: { material: form.material.value.trim(), qty: Number(form.qty.value), unit: form.unit.value, expectedDate: form.expectedDate.value }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.procPublished'), 'success');
          render();
          return;
        }

        if (fType === 'create-user') {
          await apiRequest('/api/admin?action=create_user', {
            method: 'POST',
            body: {
              name: form.name.value.trim(),
              email: form.email.value.trim(),
              password: form.password.value,
              role: form.role.value,
              organizationName: form.organizationName.value.trim(),
              location: form.location.value.trim(),
              assignedWarehouseId: form.assignedWarehouseId ? form.assignedWarehouseId.value : ''
            }
          });
          state.ui.activeModal = null;
          await refreshBootstrap();
          showToast(t('toast.userCreated'), 'success');
          render();
          return;
        }
      } catch (err) {
        showErr(err.message || t('err.VALIDATION_FIELDS'));
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.ui.activeModal) { state.ui.activeModal = null; render(); return; }
      if (state.ui.activeDrawer) { state.ui.activeDrawer = null; render(); return; }
      if (state.ui.userMenuOpen) { state.ui.userMenuOpen = false; render(); return; }
      if (state.ui.globalSearch) { state.ui.globalSearch = ''; render(); }
    }
  });

  // Keep the Inventory view synced when items are updated from a phone scan in another session.
  let invPollBusy = false;
  setInterval(async () => {
    if (
      invPollBusy
      || document.visibilityState !== 'visible'
      || state.view !== 'app'
      || !state.currentUser
      || state.currentScreen !== 'inventory'
      || state.ui.activeModal
      || state.ui.activeDrawer
      || (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName))
    ) return;
    invPollBusy = true;
    try {
      const prev = JSON.stringify(state.inventory);
      await refreshBootstrap();
      if (
        state.view === 'app'
        && state.currentScreen === 'inventory'
        && !state.ui.activeModal
        && !state.ui.activeDrawer
        && JSON.stringify(state.inventory) !== prev
      ) {
        render();
      }
    } catch (_) {
    } finally {
      invPollBusy = false;
    }
  }, 3500);

  bootApp();
})();
