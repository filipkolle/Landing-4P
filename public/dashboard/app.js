// Supabase Config & State
const SUPABASE_DEFAULT_URL = "https://tuhwjjrflcnkqekyvjaf.supabase.co";
const SUPABASE_DEFAULT_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1aHdqanJmbGNua3Fla3l2amFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzNzk4NDQsImV4cCI6MjA4Nzk1NTg0NH0.idyWdkO47WJeX707MyqaexsEQ74hRDTiI4PVNesXAY8";

const SLO_MONTH_NAMES = [
  "Januar", "Februar", "Marec", "April", "Maj", "Junij",
  "Julij", "Avgust", "September", "Oktober", "November", "December"
];

// Current active date (defaults to today's date)
let currentDate = new Date();

function formatLocalDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getUserStorageKey(key) {
  const uid = state.currentUser ? state.currentUser.id : "guest";
  return `4p_${uid}_${key}`;
}

const DEFAULT_SHIFT_PRESETS = [
  { id: "def-1", startTime: "06:00", endTime: "14:00", label: "Jutranja", days: null },
  { id: "def-2", startTime: "08:00", endTime: "16:00", label: "Dopoldanska", days: null },
  { id: "def-3", startTime: "14:00", endTime: "22:00", label: "Popoldanska", days: null },
  { id: "def-4", startTime: "08:00", endTime: "16:00", label: "Delovni teden", days: [1, 2, 3, 4, 5] },
  { id: "def-5", startTime: "08:00", endTime: "16:00", label: "Cel teden", days: [1, 2, 3, 4, 5, 6, 0] },
];

function getInitialView() {
  const hash = (window.location.hash || "").replace(/^#/, "").trim();
  const validViews = ["overview", "sectors", "employees", "schedule", "tasks", "exports", "settings"];
  if (validViews.includes(hash)) {
    return hash;
  }
  const saved = sessionStorage.getItem("4p_active_view") || localStorage.getItem("4p_active_view");
  if (validViews.includes(saved)) {
    return saved;
  }
  return "overview";
}

const state = {
  companyName: "Moje podjetje",
  employerConnectCode: "",
  supabaseUrl: SUPABASE_DEFAULT_URL,
  supabaseKey: SUPABASE_DEFAULT_KEY,
  currentUser: null,
  activeView: getInitialView(),
  scheduleMode: sessionStorage.getItem("4p_schedule_mode") || localStorage.getItem("4p_schedule_mode") || "month",
  scheduleDate: new Date(),
  scheduleSectorFilter: "all",
  scheduleEmployeeFilter: "all",
  scheduleShifts: null,
  openShifts: [],
  shiftPresets: null,
  tasks: [],
  tasksFilter: { status: "active", employee: "all", search: "" },
  absences: [],
  sectors: [],
  jobs: [],
  employees: [],
  manualEmployees: [],
  manualWorkLogs: [],
  workLogs: [],
  rawLogs: [],
  incomeSources: [],
  approvedRequests: [],
  pendingInvitations: [],
  employerConnections: [],
  connectionsByUserId: new Map(),
  userProfiles: new Map(),
  pendingRequests: [],
  customStatuses: ["Zaposlen", "Študent", "Pogodbenik", "Poskusno delo"],
  employeeCustomStatuses: {},
  employeeWorkTypes: {},
  externalEvents: [],
  showExternalEvents: true,
  selectedSettingsCategory: sessionStorage.getItem("4p_selected_settings_category") || null,
  supabaseConnected: false,
};

const SLO_WEEKDAYS_FULL = ["Nedelja", "Ponedeljek", "Torek", "Sreda", "Četrtek", "Petek", "Sobota"];
const exportState = {
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  startDate: "",
  endDate: "",
  sectorId: "all",
  employeeScope: "active",
  includeEmpty: true,
  includeDailyLog: true,
  initialized: false,
  previewEmployeeId: null,
};

function clearUserState() {
  state.currentUser = null;
  state.companyName = "";
  state.employerConnectCode = "";
  state.sectors = [];
  state.jobs = [];
  state.employees = [];
  state.manualEmployees = [];
  state.manualWorkLogs = [];
  state.workLogs = [];
  state.rawLogs = [];
  state.incomeSources = [];
  state.approvedRequests = [];
  state.pendingInvitations = [];
  state.employerConnections = [];
  state.connectionsByUserId = new Map();
  state.pendingRequests = [];
  state.scheduleShifts = null;
  state.openShifts = [];
  state.shiftPresets = null;
  state.tasks = [];
  state.tasksFilter = { status: "all", employee: "all", search: "" };
  state.absences = [];
  state.employeeCustomStatuses = {};
  state.employeeWorkTypes = {};
  state.externalEvents = [];
  state.showExternalEvents = true;
  state.customStatuses = ["Zaposlen", "Študent", "Pogodbenik", "Poskusno delo"];
  state.userProfiles.clear();
  if (typeof exportState !== "undefined") {
    exportState.initialized = false;
    exportState.sectorId = "all";
    exportState.previewEmployeeId = null;
  }

  if ($("#sidebarCompany")) $("#sidebarCompany").textContent = "";
  if ($("#sidebarUserEmail")) $("#sidebarUserEmail").textContent = "";
  if ($("#sidebarCompanyCode")) $("#sidebarCompanyCode").textContent = "-----";

  if (realtimeChannel && supabaseClient) {
    try { supabaseClient.removeChannel(realtimeChannel); } catch (e) { }
    realtimeChannel = null;
  }
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
}

const currency = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "EUR", useGrouping: "always" });
const number = new Intl.NumberFormat("sl-SI", { maximumFractionDigits: 1 });

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

let supabaseClient = null;
let realtimeChannel = null;
let pollingInterval = null;

let loadingScreenDismissed = false;

function hideLoadingScreen() {
  if (loadingScreenDismissed) return;
  loadingScreenDismissed = true;
  const loader = $("#appLoadingScreen");
  if (!loader) return;

  loader.classList.add("fade-out");
  setTimeout(() => {
    loader.hidden = true;
    loader.style.display = "none";
  }, 450);
}

// Global Promise-based Confirm Modal
window.showConfirmDialog = function ({
  title = "Potrditev dejanja",
  message = "Ali ste prepričani, da želite nadaljevati?",
  confirmText = "Potrdi",
  cancelText = "Prekliči",
  isDanger = true,
} = {}) {
  return new Promise((resolve) => {
    const modal = $("#customConfirmModal");
    if (!modal) {
      resolve(window.confirm(message));
      return;
    }

    const titleEl = $("#confirmModalTitle");
    const msgEl = $("#confirmModalMessage");
    const cancelBtn = $("#confirmModalCancelBtn");
    const acceptBtn = $("#confirmModalAcceptBtn");
    const iconWrap = $("#confirmModalIconWrap");

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    if (cancelBtn) cancelBtn.textContent = cancelText;
    if (acceptBtn) {
      acceptBtn.textContent = confirmText;
      if (isDanger) {
        acceptBtn.style.background = "#ef4444";
        acceptBtn.style.borderColor = "#ef4444";
        acceptBtn.style.color = "#ffffff";
      } else {
        acceptBtn.style.background = "var(--primary)";
        acceptBtn.style.borderColor = "var(--primary)";
        acceptBtn.style.color = "#ffffff";
      }
    }
    if (iconWrap) {
      if (isDanger) {
        iconWrap.style.background = "#fef2f2";
        iconWrap.style.color = "#ef4444";
      } else {
        iconWrap.style.background = "var(--primary-light)";
        iconWrap.style.color = "var(--primary-dark)";
      }
    }

    let settled = false;

    const cleanup = () => {
      cancelBtn?.removeEventListener("click", onCancel);
      acceptBtn?.removeEventListener("click", onAccept);
      modal.removeEventListener("cancel", onCancel);
      modal.removeEventListener("click", onBackdropClick);
    };

    const onCancel = (e) => {
      if (e) e.preventDefault?.();
      if (settled) return;
      settled = true;
      cleanup();
      try { modal.close(); } catch (err) { }
      resolve(false);
    };

    const onAccept = (e) => {
      if (e) e.preventDefault?.();
      if (settled) return;
      settled = true;
      cleanup();
      try { modal.close(); } catch (err) { }
      resolve(true);
    };

    const onBackdropClick = (e) => {
      if (e.target === modal) {
        onCancel(e);
      }
    };

    cancelBtn?.addEventListener("click", onCancel);
    acceptBtn?.addEventListener("click", onAccept);
    modal.addEventListener("cancel", onCancel);
    modal.addEventListener("click", onBackdropClick);

    try {
      if (typeof modal.showModal === "function") {
        modal.showModal();
      } else {
        modal.setAttribute("open", "");
      }
    } catch (e) {
      console.warn("showModal error, fallback to confirm:", e);
      resolve(window.confirm(message));
    }
  });
};

// Initialize Supabase Client & Auth
async function initSupabase() {
  if (window.supabase && state.supabaseUrl && state.supabaseKey) {
    try {
      supabaseClient = window.supabase.createClient(state.supabaseUrl, state.supabaseKey);
      testConnection();
      setupAuthListeners();
      await checkInitialSession();
    } catch (err) {
      console.warn("Supabase init error:", err);
      updateConnectionStatus(false);
      hideLoadingScreen();
    }
  } else {
    updateConnectionStatus(false);
    hideLoadingScreen();
  }
}

function updateConnectionStatus(online) {
  state.supabaseConnected = online;
  const statusEl = $("#connectionStatus");
  if (statusEl) {
    statusEl.className = `status-pill ${online ? "online" : "offline"}`;
    statusEl.innerHTML = `<span class="status-dot"></span> ${online ? "Povezava vzpostavljena" : "Ni povezave"}`;
  }
}

async function testConnection() {
  if (!supabaseClient) return;
  try {
    const { data: sessionData } = await supabaseClient.auth.getSession();
    if (!sessionData?.session) return;
    const { error } = await supabaseClient.from("workplace_requests").select("id").limit(1);
    if (!error) {
      updateConnectionStatus(true);
    } else {
      updateConnectionStatus(false);
    }
  } catch (err) {
    updateConnectionStatus(false);
  }
}

// --------------------------------------------------------------------------
// Auth System
// --------------------------------------------------------------------------
async function checkInitialSession() {
  const demoSession = window.getDemoSession?.();
  if (demoSession) {
    handleAuthState(demoSession);
    return;
  }
  if (!supabaseClient) return;
  try {
    const { data: { session } } = await supabaseClient.auth.getSession();
    handleAuthState(session);
  } catch (e) {
    console.log("Session check info:", e);
    handleAuthState(null);
  }
}

function setupAuthListeners() {
  if (!supabaseClient) return;
  supabaseClient.auth.onAuthStateChange((event, session) => {
    console.log("Auth state change:", event);
    if (!session && window.getDemoSession?.()) return;
    handleAuthState(session);
  });
}

// Analitika uporabe za admin portal: en dogodek na nalaganje strani, brez vsebine in osebnih podatkov.
let dashboardOpenTracked = false;
async function trackDashboardOpen(user) {
  if (dashboardOpenTracked || !supabaseClient || !user) return;
  dashboardOpenTracked = true;
  try {
    await supabaseClient.from("analytics_events").insert({ user_id: user.id, source: "dashboard", event: "dashboard_open", platform: "web" });
  } catch (e) { }
}

async function syncEmployerProfile(user, companyNameOverride = null) {
  if (window.isDemoUser?.(user)) return;
  if (!supabaseClient || !user) return;
  try {
    const companyName =
      companyNameOverride ||
      user.user_metadata?.company_name ||
      localStorage.getItem(getUserStorageKey("company_name")) ||
      "Moje podjetje";

    const { error } = await supabaseClient
      .from("employer_profiles")
      .upsert(
        {
          id: user.id,
          company_name: companyName,
          email: user.email,
          role: "employer",
          last_login_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      console.log("employer_profiles sync note:", error.message);
    } else {
      console.log("employer_profiles successfully updated for:", user.email);
      trackDashboardOpen(user);
    }
  } catch (e) {
    console.log("employer_profiles exception:", e);
  }
}

async function handleAuthState(session, companyNameOverride = null) {
  const authScreen = $("#authScreen");
  const appShell = $("#appShell");

  if (session && session.user) {
    state.currentUser = session.user;

    // 1. Resolve company name for this specific employer
    let companyName = companyNameOverride;
    if (!companyName && supabaseClient && !window.isDemoUser?.(session.user)) {
      try {
        const { data: ep } = await supabaseClient
          .from("employer_profiles")
          .select("company_name")
          .eq("id", session.user.id)
          .maybeSingle();
        if (ep && ep.company_name) {
          companyName = ep.company_name;
        }
      } catch (e) { }
    }

    if (!companyName) {
      companyName = localStorage.getItem(getUserStorageKey("company_name"));
    }

    if (!companyName) {
      const meta = session.user.user_metadata || {};
      companyName =
        meta.company_name ||
        meta.full_name ||
        meta.name ||
        session.user.email?.split("@")[0] ||
        "Moje podjetje";
    }

    state.companyName = companyName;
    localStorage.setItem(getUserStorageKey("company_name"), companyName);

    // 2. Load user-specific storage for shifts & statuses
    state.scheduleShifts = JSON.parse(
      localStorage.getItem(getUserStorageKey("schedule_shifts")) || "null"
    );
    state.customStatuses = JSON.parse(
      localStorage.getItem(getUserStorageKey("custom_statuses")) ||
      '["Zaposlen", "Študent", "Pogodbenik", "Poskusno delo"]'
    );
    state.employeeCustomStatuses = JSON.parse(
      localStorage.getItem(getUserStorageKey("employee_statuses")) || "{}"
    );
    state.employeeWorkTypes = JSON.parse(
      localStorage.getItem(getUserStorageKey("employee_work_types")) || "{}"
    );
    state.externalEvents = JSON.parse(
      localStorage.getItem(getUserStorageKey("external_cal_events")) || "[]"
    );
    state.showExternalEvents =
      localStorage.getItem(getUserStorageKey("show_external_cal")) !== "false";
    state.absences = JSON.parse(
      localStorage.getItem(getUserStorageKey("employee_absences")) || "[]"
    );

    if (authScreen) {
      authScreen.hidden = true;
      authScreen.style.display = "none";
    }
    if (appShell) {
      appShell.hidden = false;
      appShell.style.display = "";
    }

    if ($("#sidebarCompany")) $("#sidebarCompany").textContent = state.companyName;
    if ($("#sidebarUserEmail")) $("#sidebarUserEmail").textContent = session.user.email;
    if ($("#sidebarCompanyCode") && state.employerConnectCode) $("#sidebarCompanyCode").textContent = state.employerConnectCode;

    try {
      await syncEmployerProfile(session.user, state.companyName);
      setupRealtimeListeners();
      await loadAllData();

      if (session?.provider_token) {
        localStorage.setItem(getUserStorageKey("google_cal_access_token"), session.provider_token);
        await fetchAndSyncGoogleCalendarEvents(session.provider_token);
      }
      updateExternalCalStatusUI();

      if (sessionStorage.getItem("4p_sync_google_cal_on_load") === "true") {
        sessionStorage.removeItem("4p_sync_google_cal_on_load");
        switchView("schedule");
      }
    } catch (err) {
      console.error("Napaka pri nalaganju podatkov delodajalca:", err);
    } finally {
      // Odstrani loading zaslon z gladkim fadeout prehodom
      hideLoadingScreen();
    }
  } else {
    clearUserState();
    if (authScreen) {
      authScreen.hidden = false;
      authScreen.style.display = "";
    }
    if (appShell) {
      appShell.hidden = true;
      appShell.style.display = "none";
    }
    hideLoadingScreen();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

// Google OAuth Sign In
$("#googleAuthBtn")?.addEventListener("click", async () => {
  hideAuthAlerts();
  if (!supabaseClient) {
    showAuthAlert("login", "Povezava s strežnikom ni na voljo. Preverite nastavitve.");
    return;
  }

  const googleBtn = $("#googleAuthBtn");
  const originalHtml = googleBtn.innerHTML;
  googleBtn.disabled = true;
  googleBtn.innerHTML = `<span>Povezujem z Googlom...</span>`;

  try {
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectTo,
      },
    });

    if (error) {
      showAuthAlert("login", `Napaka pri Google prijavi: ${error.message}`);
      googleBtn.disabled = false;
      googleBtn.innerHTML = originalHtml;
    }
  } catch (err) {
    showAuthAlert("login", "Prišlo je do napake pri Google prijavi. Poskusite znova.");
    googleBtn.disabled = false;
    googleBtn.innerHTML = originalHtml;
  }
});

// Auth UI Tab Switching
$("#tabLogin")?.addEventListener("click", () => {
  $("#tabLogin").classList.add("active");
  $("#tabSignup").classList.remove("active");
  $("#loginForm").hidden = false;
  $("#signupForm").hidden = true;
  hideAuthAlerts();
});

$("#tabSignup")?.addEventListener("click", () => {
  $("#tabSignup").classList.add("active");
  $("#tabLogin").classList.remove("active");
  $("#signupForm").hidden = false;
  $("#loginForm").hidden = true;
  hideAuthAlerts();
});

function hideAuthAlerts() {
  const loginAlert = $("#loginAlert");
  const signupAlert = $("#signupAlert");
  if (loginAlert) { loginAlert.hidden = true; loginAlert.textContent = ""; }
  if (signupAlert) { signupAlert.hidden = true; signupAlert.textContent = ""; }
}

function showAuthAlert(formType, message, isError = true) {
  const alertEl = $(`#${formType}Alert`);
  if (!alertEl) return;
  alertEl.className = `auth-alert ${isError ? "error" : "success"}`;
  alertEl.textContent = message;
  alertEl.hidden = false;
}

// Login Form Submit
$("#loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAuthAlerts();
  if (!supabaseClient) {
    showAuthAlert("login", "Povezava s strežnikom ni na voljo. Preverite nastavitve.");
    return;
  }

  const email = $("#loginEmail").value.trim();
  const password = $("#loginPassword").value;
  const submitBtn = $("#loginSubmitBtn");

  // Lokalni demo račun podjetja (brez poseganja v produkcijsko bazo Supabase)
  if (window.isDemoCredentials?.(email, password)) {
    const demoSession = window.activateDemoSession();
    await handleAuthState(demoSession, demoSession.user.user_metadata.company_name);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Prijavljam...";

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message.includes("Invalid login credentials") || error.message.includes("Email not confirmed")) {
        showAuthAlert("login", "Prijave ni bilo mogoče dokončati (napačno geslo ali nepotrjen e-naslov). V Supabase Auth -> Providers -> Email izklopite 'Confirm email'.");
      } else {
        showAuthAlert("login", `Napaka pri prijavi: ${error.message}`);
      }
    } else {
      await handleAuthState(data.session);
    }
  } catch (err) {
    showAuthAlert("login", "Prišlo je do nepredvidene napake. Poskusite znova.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Prijavi se v Dashboard";
  }
});

// Signup Form Submit
$("#signupForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAuthAlerts();
  if (!supabaseClient) {
    showAuthAlert("signup", "Povezava s strežnikom ni na voljo.");
    return;
  }

  const companyName = $("#signupCompanyName").value.trim();
  const email = $("#signupEmail").value.trim();
  const password = $("#signupPassword").value;
  const passwordConfirm = $("#signupPasswordConfirm").value;
  const submitBtn = $("#signupSubmitBtn");

  if (!companyName || !email || !password) {
    showAuthAlert("signup", "Prosimo, izpolnite vsa polja.");
    return;
  }

  if (password !== passwordConfirm) {
    showAuthAlert("signup", "Gesli se ne ujemata. Prosimo, preverite vnos.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Obdelujem registracijo...";

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          company_name: companyName,
        },
      },
    });

    if (error) {
      // If user already exists in Finance4P mobile app, log them in with this password and register employer profile
      if (error.message.includes("already registered") || error.message.includes("User already exists")) {
        const loginRes = await supabaseClient.auth.signInWithPassword({ email, password });
        if (loginRes.data && loginRes.data.session) {
          await handleAuthState(loginRes.data.session, companyName);
          return;
        } else {
          showAuthAlert("signup", "Ta e-naslov je že registriran v Finance4P. Geslo se ne ujema z vašim obstoječim računom. Vnesite pravo geslo ali se prijavite v zavihku 'Prijava'.");
        }
      } else {
        showAuthAlert("signup", `Napaka pri registraciji: ${error.message}`);
      }
    } else if (data && data.user) {
      // Save to employer_profiles
      await syncEmployerProfile(data.user, companyName);

      // If session is returned, log in right away
      if (data.session) {
        await handleAuthState(data.session, companyName);
      } else {
        const loginRes = await supabaseClient.auth.signInWithPassword({ email, password });
        if (loginRes.data && loginRes.data.session) {
          await handleAuthState(loginRes.data.session, companyName);
        } else {
          showAuthAlert("signup", "Račun podjetja je bil ustvarjen in zabeležen! V Supabase Auth -> Providers -> Email izklopite 'Confirm email' za takojšnjo prijavo.", false);
        }
      }
    }
  } catch (err) {
    showAuthAlert("signup", "Prišlo je do napake pri registraciji.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Ustvari račun podjetja";
  }
});

// Logout
async function performLogout() {
  if (window.isDemoUser?.()) {
    window.clearDemoSession?.();
    clearUserState();
    handleAuthState(null);
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  clearUserState();
  handleAuthState(null);
  window.scrollTo({ top: 0, behavior: "instant" });
}

// Permanent deletion of Employer Dashboard account ONLY (preserves auth.users & mobile app data)
async function performDeleteDashboardAccount() {
  if (!supabaseClient || !state.currentUser) return;

  const confirmed = await window.showConfirmDialog({
    title: "Trajni izbris računa nadzorne plošče",
    message:
      "Ali ste prepričani, da želite trajno izbrisati račun nadzorne plošče? Vsi podatki podjetja (sektorji, urniki, odprte izmene, naloge, ročni zaposleni in povezave) bodo nepovratno izbrisani. Vaš osebni račun in vsi vnosi v mobilni aplikaciji 4P ostanejo nedotaknjeni.",
    confirmText: "Da, trajno izbriši dashboard",
    cancelText: "Prekliči",
    isDanger: true,
  });

  if (!confirmed) return;

  const btn = $("#settingsDeleteAccountBtn");
  const originalHtml = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Brišem račun...";
  }

  try {
    const userId = state.currentUser.id;
    const { error } = await supabaseClient.rpc("delete_employer_account");
    if (error) {
      throw error;
    }

    // Remove user-scoped dashboard keys from localStorage
    const prefix = `4p_${userId}_`;
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) keysToRemove.push(k);
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem("4p_selected_settings_category");
    sessionStorage.removeItem("4p_active_view");

    await supabaseClient.auth.signOut();
    clearUserState();
    handleAuthState(null);
    window.scrollTo({ top: 0, behavior: "instant" });
    showToast(
      "Račun nadzorne plošče je bil trajno izbrisan. Vaš profil v mobilni aplikaciji ostaja nedotaknjen.",
      "success"
    );
  } catch (err) {
    console.error("Napaka pri izbrisu računa dashboarda:", err);
    showToast(
      `Izbris računa ni uspel: ${err?.message || "Preverite SQL funkcijo delete_employer_account."}`,
      "error"
    );
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

$("#logoutBtn")?.addEventListener("click", performLogout);
$("#settingsLogoutBtn")?.addEventListener("click", performLogout);
$("#settingsDeleteAccountBtn")?.addEventListener("click", performDeleteDashboardAccount);

// --------------------------------------------------------------------------
// Data Fetching & Syncing
// --------------------------------------------------------------------------
async function loadAllData() {
  if (!state.currentUser) return;
  if (window.isDemoUser?.()) {
    window.loadDemoDataIntoState?.();
    return;
  }
  await fetchWorkplaces();
  await syncEmployerConnectCode();
  await fetchUserProfiles();
  await fetchEmployerConnections();
  await fetchPendingRequests();
  await fetchManualEmployees();
  const approvedReqs = await fetchApprovedRequests();
  const sources = await fetchIncomeSources();
  const logs = await fetchWorkLogs();
  syncEmployeesAndLogs(approvedReqs, sources, logs);
  await fetchScheduleShifts();
  await fetchOpenShifts();
  await fetchShiftPresets();
  await fetchEmployerTasks();
  await carryOverUncompletedShiftTasks();
  await fetchEmployeeAbsences();
  renderAll();
}

async function fetchWorkplaces() {
  if (!supabaseClient || !state.currentUser) return;
  try {
    const currentUserId = state.currentUser.id;
    let query = supabaseClient.from("workplaces").select("*");
    if (currentUserId === "e469c8c8-0678-49fd-917d-0f60b031d006") {
      query = query.or(`employer_id.eq.${currentUserId},sector_notes.ilike.%[emp:${currentUserId}]%,employer_id.is.null`);
    } else {
      query = query.or(`employer_id.eq.${currentUserId},sector_notes.ilike.%[emp:${currentUserId}]%`);
    }
    const { data, error } = await query;
    if (!error && Array.isArray(data)) {
      state.sectors = [];
      state.jobs = [];
      const sectorMap = new Map();

      // Filter: Only keep workplaces belonging to this employer
      const myWorkplaces = data.filter((wp) => {
        if (wp.employer_id) {
          return wp.employer_id === currentUserId;
        }
        if (wp.sector_notes && wp.sector_notes.includes(`[emp:${currentUserId}]`)) {
          return true;
        }
        // Legacy fallback: for original creator Filip Kolle
        if (
          !wp.employer_id &&
          (!wp.sector_notes || !wp.sector_notes.includes("[emp:")) &&
          currentUserId === "e469c8c8-0678-49fd-917d-0f60b031d006"
        ) {
          return true;
        }
        return false;
      });

      myWorkplaces.forEach((wp) => {
        const cleanNotes = (wp.sector_notes || "").replace(/\[emp:[^\]]+\]\s*/g, "");
        const sectorNameVal = wp.sector_name || wp.name || "Splošno";
        const sectorIdVal = wp.id || slugify(sectorNameVal);
        if (!sectorMap.has(sectorIdVal)) {
          sectorMap.set(sectorIdVal, {
            id: sectorIdVal,
            name: sectorNameVal,
            color: wp.sector_color || "#56829d",
            notes: cleanNotes,
          });
        }
        state.jobs.push({
          id: wp.id,
          title: wp.name,
          sectorId: sectorIdVal,
        });
      });

      state.sectors = Array.from(sectorMap.values());
    }
  } catch (e) {
    console.log("Info: workplaces table sync", e);
  }
}

async function fetchEmployerConnections() {
  if (!supabaseClient || !state.currentUser) return [];
  try {
    const { data, error } = await supabaseClient
      .from("employer_connections")
      .select("*")
      .eq("employer_id", state.currentUser.id)
      .order("updated_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      state.employerConnections = data;
      state.connectionsByUserId = new Map(data.map((c) => [c.user_id, c]));
      return data;
    }
  } catch (e) {
    console.warn("fetchEmployerConnections note:", e);
  }
  return [];
}

async function fetchUserProfiles() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient.rpc("get_employer_employee_names");
    if (!error && Array.isArray(data)) {
      state.userProfiles.clear();
      data.forEach((p) => {
        state.userProfiles.set(p.id, p.name || "Neznan uporabnik");
      });
    }
  } catch (e) {
    console.log("Info: user_profiles sync", e);
  }
}

async function fetchApprovedRequests() {
  if (!supabaseClient || !state.currentUser) return [];
  try {
    const { data, error } = await supabaseClient
      .from("workplace_requests")
      .select("*, workplaces(*)")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      const myWorkplaceIds = new Set(state.sectors.map((s) => s.id));
      const myJoinCodes = new Set(state.sectors.map((s) => s.code));

      const approved = [];
      const pendingInvites = [];
      const rejectedInvites = [];

      data.forEach((req) => {
        const belongsToMe =
          myWorkplaceIds.has(req.workplace_id) ||
          myJoinCodes.has(req.workplaces?.join_code);
        if (!belongsToMe) return;

        const conn = state.connectionsByUserId?.get(req.user_id);
        const isConnInvited = conn && conn.status === "invited";
        const isConnPending = conn && conn.status === "pending";
        const isConnApproved = conn && conn.status === "approved";

        if (req.status === "rejected") {
          const secObj = state.sectors.find((s) => s.id === req.workplace_id);
          rejectedInvites.push({
            id: req.id,
            userId: req.user_id,
            userName: state.userProfiles.get(req.user_id) || req.user_name || "Delavec",
            sectorId: req.workplace_id,
            sectorName: secObj?.name || req.workplaces?.sector_name || req.workplaces?.name || "Sektor",
            updatedAt: req.updated_at || req.created_at || "",
            type: "sector"
          });
          return;
        }

        // ČE JE POVEZAVA V STANJU 'invited' ALI JE ZAHTEVA 'invited',
        // UPORABNIK NIKOLI IN NIKAKOR NE SME BITI V 'approved'!
        if (isConnInvited || req.status === "invited") {
          pendingInvites.push({ ...req, status: "invited", is_active: false });
        } else if (isConnPending || req.status === "pending") {
          pendingInvites.push(req);
        } else if ((isConnApproved || !conn) && (req.status === "approved" || req.is_active === true)) {
          approved.push(req);
        } else if (conn && conn.status === "disconnected" && (req.status === "approved" || req.is_active === true)) {
          approved.push({ ...req, status: "disconnected", is_active: false });
        } else if (req.status === "disconnected" || req.status === "resigned" || req.status === "dismissed") {
          approved.push(req);
        }
      });

      // Če obstaja v employer_connections povabilo (invited), ki morda še nima zapisov v workplace_requests,
      // ga prav tako dodaj v pendingInvites
      (state.employerConnections || []).forEach((c) => {
        if (c.status === "invited" && !pendingInvites.some((p) => p.user_id === c.user_id)) {
          pendingInvites.push({
            id: c.id,
            connection_id: c.id,
            user_id: c.user_id,
            user_name: c.user_name,
            status: "invited",
            created_at: c.created_at,
          });
        } else if (c.status === "rejected" && c.initiated_by === "employer" && !rejectedInvites.some((r) => r.userId === c.user_id)) {
          rejectedInvites.push({
            id: c.id,
            userId: c.user_id,
            userName: state.userProfiles.get(c.user_id) || c.user_name || "Delavec",
            sectorId: null,
            sectorName: null,
            updatedAt: c.updated_at || c.created_at || "",
            type: "connection"
          });
        }
      });

      state.approvedRequests = approved;
      state.pendingInvitations = pendingInvites;
      state.rejectedInvitations = rejectedInvites;
      return approved;
    }
  } catch (e) {
    console.log("Info: approved requests sync", e);
  }
  return [];
}

async function fetchIncomeSources() {
  if (!supabaseClient) return [];
  try {
    const myWpIds = (state.sectors || []).map((s) => s.id).filter(Boolean);
    const myCodes = (state.sectors || []).map((s) => s.code).filter(Boolean);

    let query = supabaseClient.from("income_sources").select("*");
    if (myWpIds.length > 0 && myCodes.length > 0) {
      query = query.or(`workplace_id.in.(${myWpIds.join(",")}),join_code.in.(${myCodes.join(",")})`);
    } else if (myWpIds.length > 0) {
      query = query.in("workplace_id", myWpIds);
    } else if (myCodes.length > 0) {
      query = query.in("join_code", myCodes);
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data)) {
      state.incomeSources = data;
      return data;
    }
  } catch (e) {
    console.log("Info: income_sources sync", e);
  }
  return [];
}

function getStoredManualEmployees() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey("manual_employees")) || "[]");
  } catch (e) {
    return [];
  }
}

function saveStoredManualEmployees(list) {
  try {
    localStorage.setItem(getUserStorageKey("manual_employees"), JSON.stringify(list));
  } catch (e) { }
}

function getStoredManualWorkLogs() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey("manual_work_logs")) || "[]");
  } catch (e) {
    return [];
  }
}

function saveStoredManualWorkLogs(list) {
  try {
    localStorage.setItem(getUserStorageKey("manual_work_logs"), JSON.stringify(list));
  } catch (e) { }
}

async function fetchManualEmployees() {
  let dbManualEmps = [];
  if (supabaseClient && state.currentUser) {
    try {
      const { data, error } = await supabaseClient
        .from("employer_manual_employees")
        .select("*")
        .eq("employer_id", state.currentUser.id);
      if (!error && Array.isArray(data)) {
        dbManualEmps = data;
      }
    } catch (e) {
      console.log("Info: employer_manual_employees table sync", e);
    }
  }

  const localEmps = getStoredManualEmployees();
  const dbIds = new Set(dbManualEmps.map((e) => e.id));
  const merged = [...dbManualEmps];
  localEmps.forEach((le) => {
    if (!dbIds.has(le.id)) {
      merged.push(le);
    }
  });

  state.manualEmployees = merged;
  saveStoredManualEmployees(merged);
  return merged;
}

async function fetchWorkLogs() {
  let dbLogs = [];
  if (supabaseClient) {
    try {
      const myWpIds = (state.sectors || []).map((s) => s.id).filter(Boolean);
      const mySourceIds = (state.incomeSources || []).map((s) => s.id).filter(Boolean);

      let query = supabaseClient.from("work_logs").select("*").order("date", { ascending: false });
      if (myWpIds.length > 0 && mySourceIds.length > 0) {
        query = query.or(`workplace_id.in.(${myWpIds.join(",")}),source_id.in.(${mySourceIds.join(",")})`);
      } else if (myWpIds.length > 0) {
        query = query.in("workplace_id", myWpIds);
      } else if (mySourceIds.length > 0) {
        query = query.in("source_id", mySourceIds);
      }

      const { data: logs, error } = await query;

      if (!error && Array.isArray(logs)) {
        dbLogs = logs;
      }
    } catch (e) {
      console.log("Info: work_logs sync", e);
    }
  }

  // Merge with local manual work logs
  const localLogs = getStoredManualWorkLogs();
  const dbLogIds = new Set(dbLogs.map((l) => l.id));
  const merged = [...dbLogs];
  localLogs.forEach((ml) => {
    if (!dbLogIds.has(ml.id)) {
      merged.push(ml);
    }
  });

  state.workLogs = merged;
  return merged;
}

async function fetchScheduleShifts() {
  if (!supabaseClient || !state.currentUser) return [];
  try {
    const { data, error } = await supabaseClient
      .from("schedule_shifts")
      .select("*")
      .eq("employer_id", state.currentUser.id)
      .order("date", { ascending: true });

    if (!error && Array.isArray(data)) {
      state.scheduleShifts = data.map((d) => {
        const sec = state.sectors.find((s) => s.id === d.workplace_id);
        const emp = state.employees.find((e) => e.id === d.user_id);
        const empName = emp ? emp.name : (d.employee_name || d.user_name || (d.user_id ? state.userProfiles.get(d.user_id) : null) || "Zaposleni");
        return {
          id: d.id,
          userId: d.user_id || `archived-${d.id}`,
          userName: empName,
          sectorId: d.workplace_id,
          sectorName: sec?.name || "Delovno mesto",
          color: sec?.color || "#56829d",
          date: d.date,
          startTime: d.start_time,
          endTime: d.end_time,
          hours: Number(d.hours) || 0,
          note: d.note || "",
          openShiftId: d.open_shift_id || null,
        };
      });
      localStorage.setItem(getUserStorageKey("schedule_shifts"), JSON.stringify(state.scheduleShifts));
      return data;
    }
  } catch (e) {
    console.log("Info: schedule_shifts sync", e);
  }
  return [];
}

async function fetchOpenShifts() {
  if (!supabaseClient || !state.currentUser) return [];
  try {
    let rawData = null;
    const resWithDeclines = await supabaseClient
      .from("open_shifts")
      .select("*, open_shift_signups(*), open_shift_declines(*)")
      .eq("employer_id", state.currentUser.id)
      .order("date", { ascending: true });

    if (!resWithDeclines.error && Array.isArray(resWithDeclines.data)) {
      rawData = resWithDeclines.data;
    } else {
      const resFallback = await supabaseClient
        .from("open_shifts")
        .select("*, open_shift_signups(*)")
        .eq("employer_id", state.currentUser.id)
        .order("date", { ascending: true });
      if (!resFallback.error && Array.isArray(resFallback.data)) {
        rawData = resFallback.data;
      }
    }

    if (Array.isArray(rawData)) {
      state.openShifts = rawData.map((d) => {
        const sec = state.sectors.find((s) => s.id === d.workplace_id);
        const signups = d.open_shift_signups || [];
        const declines = d.open_shift_declines || [];
        return {
          id: d.id,
          isOpenShift: true,
          workplaceId: d.workplace_id,
          sectorId: d.workplace_id,
          sectorName: sec?.name || "Delovno mesto",
          color: sec?.color || "#f59e0b",
          date: d.date,
          startTime: d.start_time,
          endTime: d.end_time,
          hours: Number(d.hours) || 0,
          requiredSpots: Number(d.required_spots) || 1,
          note: d.note || "",
          signups: signups.map((su) => {
            const emp = state.employees.find((e) => e.id === su.user_id);
            return {
              id: su.id,
              userId: su.user_id,
              userName: (state.userProfiles.get(su.user_id) && state.userProfiles.get(su.user_id) !== "Neznan uporabnik")
                ? state.userProfiles.get(su.user_id)
                : (su.user_name || emp?.name || "Zaposleni"),
              createdAt: su.created_at,
            };
          }),
          declines: declines.map((dec) => {
            const emp = state.employees.find((e) => e.id === dec.user_id);
            return {
              id: dec.id,
              userId: dec.user_id,
              userName: (state.userProfiles.get(dec.user_id) && state.userProfiles.get(dec.user_id) !== "Neznan uporabnik")
                ? state.userProfiles.get(dec.user_id)
                : (dec.user_name || emp?.name || "Zaposleni"),
              createdAt: dec.created_at,
            };
          }),
        };
      });
      localStorage.setItem(getUserStorageKey("open_shifts"), JSON.stringify(state.openShifts));
      return state.openShifts;
    }
  } catch (e) {
    console.log("Info: open_shifts sync", e);
  }
  return [];
}

async function fetchShiftPresets() {
  if (!supabaseClient || !state.currentUser) {
    const cached = localStorage.getItem(getUserStorageKey("shift_presets"));
    state.shiftPresets = cached ? JSON.parse(cached) : [...DEFAULT_SHIFT_PRESETS];
    return state.shiftPresets;
  }
  try {
    const { data, error } = await supabaseClient
      .from("shift_presets")
      .select("*")
      .eq("employer_id", state.currentUser.id)
      .order("created_at", { ascending: true });

    if (!error && Array.isArray(data)) {
      if (data.length > 0) {
        state.shiftPresets = data.map((d) => {
          let days = null;
          if (d.days_of_week) {
            try {
              days = typeof d.days_of_week === "string" ? JSON.parse(d.days_of_week) : d.days_of_week;
            } catch (e) {
              days = null;
            }
          } else if (d.label && d.label.includes("[") && d.label.includes("]")) {
            const m = d.label.match(/\[([0-9,]+)\]/);
            if (m && m[1]) {
              days = m[1].split(",").map(Number).filter((n) => !isNaN(n));
            }
          }
          const cleanLabel = (d.label || "").replace(/\s*\[[0-9,]+\]\s*/, "").trim();
          return {
            id: d.id,
            startTime: d.start_time,
            endTime: d.end_time,
            label: cleanLabel,
            days: Array.isArray(days) && days.length > 0 ? days : null,
          };
        });
      } else {
        const cached = localStorage.getItem(getUserStorageKey("shift_presets"));
        if (cached) {
          state.shiftPresets = JSON.parse(cached);
        } else {
          // Initialize default presets in state and database for new employer
          state.shiftPresets = DEFAULT_SHIFT_PRESETS.map((p) => ({
            ...p,
            id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "pre_" + Date.now() + "_" + Math.random(),
          }));
          try {
            await supabaseClient.from("shift_presets").insert(
              state.shiftPresets.map((p) => ({
                id: p.id,
                employer_id: state.currentUser.id,
                start_time: p.startTime,
                end_time: p.endTime,
                label: p.label || null,
                days_of_week: p.days ? JSON.stringify(p.days) : null,
              }))
            );
          } catch (seedingErr) {
            console.warn("Seeding default shift presets warning:", seedingErr);
          }
        }
      }
      localStorage.setItem(getUserStorageKey("shift_presets"), JSON.stringify(state.shiftPresets));
      return state.shiftPresets;
    } else {
      if (error) console.log("shift_presets fetch note:", error.message);
      const cached = localStorage.getItem(getUserStorageKey("shift_presets"));
      state.shiftPresets = cached ? JSON.parse(cached) : [...DEFAULT_SHIFT_PRESETS];
    }
  } catch (err) {
    console.warn("fetchShiftPresets error:", err);
    const cached = localStorage.getItem(getUserStorageKey("shift_presets"));
    state.shiftPresets = cached ? JSON.parse(cached) : [...DEFAULT_SHIFT_PRESETS];
  }
  return state.shiftPresets;
}

async function fetchEmployeeAbsences() {
  if (!supabaseClient || !state.currentUser) {
    const cached = localStorage.getItem(getUserStorageKey("employee_absences"));
    state.absences = cached ? JSON.parse(cached) : [];
    return state.absences;
  }
  try {
    const { data, error } = await supabaseClient
      .from("employee_absences")
      .select("*")
      .eq("employer_id", state.currentUser.id)
      .order("start_date", { ascending: true });

    if (!error && Array.isArray(data)) {
      const rawAbsences = data.map((d) => {
        const emp = state.employees.find((e) => e.id === d.user_id);
        const empName = emp ? emp.name : (state.userProfiles.get(d.user_id) || "Zaposleni");
        return {
          id: d.id,
          userId: d.user_id,
          userName: empName,
          type: d.type || "vacation",
          startDate: d.start_date,
          endDate: d.end_date,
          hoursPerDay: Number(d.hours_per_day) || 8,
          payRatePercent: Number(d.pay_rate_percent) !== undefined && d.pay_rate_percent !== null ? Number(d.pay_rate_percent) : (d.type === 'sick_leave' ? 80 : 100),
          note: d.note || "",
          createdAt: d.created_at,
        };
      });

      // Avtomatsko filtriranje podvojenih/prekrivajočih se odsotnosti
      const uniqueAbsences = [];
      for (const item of rawAbsences) {
        const hasOverlap = uniqueAbsences.some(
          (u) => u.userId === item.userId && u.startDate <= item.endDate && u.endDate >= item.startDate
        );
        if (!hasOverlap) {
          uniqueAbsences.push(item);
        }
      }

      state.absences = uniqueAbsences;
      localStorage.setItem(getUserStorageKey("employee_absences"), JSON.stringify(state.absences));
      return state.absences;
    } else {
      if (error) console.log("employee_absences fetch note:", error.message);
      const cached = localStorage.getItem(getUserStorageKey("employee_absences"));
      const rawCached = cached ? JSON.parse(cached) : [];
      const uniqueCached = [];
      for (const item of rawCached) {
        const hasOverlap = uniqueCached.some(
          (u) => u.userId === item.userId && u.startDate <= item.endDate && u.endDate >= item.startDate
        );
        if (!hasOverlap) {
          uniqueCached.push(item);
        }
      }
      state.absences = uniqueCached;
    }
  } catch (err) {
    console.warn("fetchEmployeeAbsences error:", err);
    const cached = localStorage.getItem(getUserStorageKey("employee_absences"));
    state.absences = cached ? JSON.parse(cached) : [];
  }
  return state.absences;
}

function getAbsenceTypeLabel(type) {
  if (type === "vacation") return "Dopust";
  if (type === "sick_leave") return "Bolniška";
  return "Odsotnost";
}

function getAbsenceTypeShortLabel(type) {
  if (type === "vacation") return "Dopust";
  if (type === "sick_leave") return "Bolniška";
  return "Odsoten";
}

function isDateInAbsence(dateStr, absence) {
  if (!absence || !absence.startDate || !absence.endDate) return false;
  return dateStr >= absence.startDate && dateStr <= absence.endDate;
}

function getAbsenceForEmployeeOnDate(userId, dateStr) {
  if (!userId || !dateStr) return null;
  const absences = state.absences || [];
  return absences.find((a) => a.userId === userId && isDateInAbsence(dateStr, a)) || null;
}

function getAbsencesForDate(dateStr) {
  if (!dateStr) return [];
  let absences = (state.absences || []).filter((a) => isDateInAbsence(dateStr, a));
  if (state.scheduleEmployeeFilter && state.scheduleEmployeeFilter !== "all") {
    absences = absences.filter((a) => a.userId === state.scheduleEmployeeFilter);
  }
  // Zagotovi natanko 1 odsotnost na zaposlenega na posamezen dan (brez podvajanja)
  const seenUserIds = new Set();
  const uniqueAbsences = [];
  for (const ab of absences) {
    if (!seenUserIds.has(ab.userId)) {
      seenUserIds.add(ab.userId);
      uniqueAbsences.push(ab);
    }
  }
  return uniqueAbsences;
}

function countWorkingDaysBetween(startDateStr, endDateStr) {
  if (!startDateStr || !endDateStr || startDateStr > endDateStr) return 0;
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const dayOfWeek = cur.getDay(); // 0 = Sun, 6 = Sat
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

function getAbsencesForEmployeeInMonth(userId, monthKey) {
  if (!userId || !monthKey) return [];
  const startOfMonth = `${monthKey}-01`;
  const [y, m] = monthKey.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const endOfMonth = `${monthKey}-${String(lastDay).padStart(2, "0")}`;

  return (state.absences || []).filter((a) => {
    if (a.userId !== userId) return false;
    return a.startDate <= endOfMonth && a.endDate >= startOfMonth;
  });
}

function countWorkingDaysInMonth(absence, monthKey) {
  if (!absence || !monthKey) return 0;
  const startOfMonth = `${monthKey}-01`;
  const [y, m] = monthKey.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const endOfMonth = `${monthKey}-${String(lastDay).padStart(2, "0")}`;

  const effectiveStart = absence.startDate < startOfMonth ? startOfMonth : absence.startDate;
  const effectiveEnd = absence.endDate > endOfMonth ? endOfMonth : absence.endDate;

  return countWorkingDaysBetween(effectiveStart, effectiveEnd);
}

let realtimeDebounceTimer = null;
function debouncedLoadAllData() {
  if (realtimeDebounceTimer) clearTimeout(realtimeDebounceTimer);
  realtimeDebounceTimer = setTimeout(() => {
    if (state.currentUser) loadAllData();
  }, 400);
}

// 2. Real-time Listener for workplace_requests, work_logs, schedule_shifts, open_shifts, employee_absences
function setupRealtimeListeners() {
  if (window.isDemoUser?.()) return;
  if (!supabaseClient || !state.currentUser) return;

  if (realtimeChannel) {
    try { supabaseClient.removeChannel(realtimeChannel); } catch (e) { }
    realtimeChannel = null;
  }

  const empId = state.currentUser.id;

  try {
    realtimeChannel = supabaseClient
      .channel("employer_dashboard_realtime_" + empId)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "employer_connections", filter: "employer_id=eq." + empId },
        (payload) => {
          if (payload?.new?.status === "rejected" && payload?.old?.status !== "rejected" && payload?.new?.initiated_by === "employer") {
            const empName = payload.new.user_name || "Delavec";
            showToast(`${empName} je zavrnil/a povabilo za povezavo.`, "warning");
          }
          debouncedLoadAllData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "workplace_requests" },
        (payload) => {
          if (payload?.new?.status === "resigned" && payload?.old?.status !== "resigned") {
            const empName = payload.new.user_name || "Delavec";
            showToast(`${empName} je podal/a odpoved.`, "warning");
          } else if (payload?.new?.status === "rejected" && payload?.old?.status !== "rejected") {
            const empName = payload.new.user_name || "Delavec";
            showToast(`${empName} je zavrnil/a povabilo v sektor.`, "warning");
          }
          debouncedLoadAllData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "income_sources" },
        () => debouncedLoadAllData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "work_logs" },
        () => debouncedLoadAllData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "schedule_shifts", filter: "employer_id=eq." + empId },
        async () => {
          if (state.currentUser) {
            await fetchScheduleShifts();
            renderSchedule();
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "open_shifts", filter: "employer_id=eq." + empId },
        async () => {
          if (state.currentUser) {
            await fetchOpenShifts();
            renderSchedule();
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "open_shift_signups" },
        async () => {
          if (state.currentUser) {
            await Promise.all([fetchOpenShifts(), fetchScheduleShifts()]);
            renderSchedule();
            if (typeof renderOverview === "function") renderOverview();
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "open_shift_declines" },
        async () => {
          if (state.currentUser) {
            await fetchOpenShifts();
            renderSchedule();
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "shift_presets", filter: "employer_id=eq." + empId },
        async () => {
          if (state.currentUser) {
            await fetchShiftPresets();
            renderShiftModalPresets();
            renderShiftPresetsSettings();
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "employer_tasks", filter: "employer_id=eq." + empId },
        async () => {
          if (state.currentUser) {
            await fetchEmployerTasks();
            renderTasks();
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "employee_absences", filter: "employer_id=eq." + empId },
        async () => {
          if (state.currentUser) {
            await fetchEmployeeAbsences();
            renderSchedule();
            if (state.activeEmployeeId) renderEmployeeDetail(state.activeEmployeeId);
          }
        }
      )
      .subscribe();
  } catch (err) {
    console.warn("Realtime subscription error:", err);
  }

  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
}

// 3. Fetch and Display Pending Requests (employer_connections + legacy workplace_requests)
async function fetchPendingRequests() {
  if (!supabaseClient || !state.currentUser) return;
  try {
    let combined = [];

    // A) Nove povezave iz employer_connections (pending ali prošnja za dodaten sektor)
    try {
      const { data: conns, error: connErr } = await supabaseClient
        .from("employer_connections")
        .select("*")
        .eq("employer_id", state.currentUser.id)
        .or("status.eq.pending,and(status.eq.approved,has_pending_sector_request.eq.true)")
        .order("created_at", { ascending: false });

      if (!connErr && Array.isArray(conns)) {
        conns.forEach((c) => {
          combined.push({
            id: c.id,
            isConnection: true,
            isSectorRequest: c.status === "approved" && Boolean(c.has_pending_sector_request),
            connection_id: c.id,
            user_id: c.user_id,
            user_name: (state.userProfiles.get(c.user_id) && state.userProfiles.get(c.user_id) !== "Neznan uporabnik") ? state.userProfiles.get(c.user_id) : (c.user_name || "Uporabnik"),
            company_name: c.company_name,
            created_at: c.sector_request_at || c.created_at,
          });
        });
      }
    } catch (errConns) {
      console.warn("employer_connections fetch note:", errConns);
    }

    // B) Stare / vzporedne zahteve iz workplace_requests
    try {
      const { data: wpReqs, error: wpErr } = await supabaseClient
        .from("workplace_requests")
        .select("*, workplaces(*)")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (!wpErr && Array.isArray(wpReqs)) {
        const myWorkplaceIds = new Set(state.sectors.map((s) => s.id));
        wpReqs.forEach((req) => {
          if (myWorkplaceIds.has(req.workplace_id)) {
            if (!combined.some((x) => x.user_id === req.user_id)) {
              combined.push({
                id: req.id,
                isConnection: false,
                workplace_request_id: req.id,
                connection_id: req.connection_id,
                user_id: req.user_id,
                user_name: (state.userProfiles.get(req.user_id) && state.userProfiles.get(req.user_id) !== "Neznan uporabnik") ? state.userProfiles.get(req.user_id) : (req.user_name || "Uporabnik"),
                workplaces: req.workplaces,
                created_at: req.created_at,
              });
            }
          }
        });
      }
    } catch (errWp) {
      console.warn("workplace_requests fetch note:", errWp);
    }

    state.pendingRequests = combined;
    renderPendingRequestsNotification();
  } catch (e) {
    console.log("Info: pending requests sync", e);
  }
}

// Helpers for Employment & Pay Type (Fixed, Hourly, Project)
function getPayTypeInfo(type, isFixed = false, isProject = false) {
  if (isFixed || type === "fixed" || type === "recurring") {
    return {
      key: "fixed",
      label: "Fiksna plača",
      shortLabel: "Fiksno",
      icon: "💼",
      badgeClass: "pay-type-fixed",
    };
  }
  if (isProject || type === "project") {
    return {
      key: "project",
      label: "Projekt",
      shortLabel: "Projekt",
      icon: "🚀",
      badgeClass: "pay-type-project",
    };
  }
  return {
    key: "hourly",
    label: "Urna postavka",
    shortLabel: "Urno",
    icon: "⏱️",
    badgeClass: "pay-type-hourly",
  };
}

function renderPayTypeBadge(type, isFixed = false, isProject = false) {
  const info = getPayTypeInfo(type, isFixed, isProject);
  return `<span class="pay-type-badge ${info.badgeClass}" title="${escapeHtml(info.label)}"><span class="pay-type-icon">${info.icon}</span>${escapeHtml(info.label)}</span>`;
}

function getSectorPayoutKey(empId, sectorId, monthKey) {
  return `${empId}_${sectorId}_${monthKey}`;
}

function loadSectorPayoutStatus() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey("sector_payout_status")) || "{}");
  } catch (e) {
    return {};
  }
}

function saveSectorPayoutStatus(statusObj) {
  try {
    localStorage.setItem(getUserStorageKey("sector_payout_status"), JSON.stringify(statusObj));
  } catch (e) { }
}

function loadLogPayoutStatus() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey("log_payout_status")) || "{}");
  } catch (e) {
    return {};
  }
}

function saveLogPayoutStatus(statusObj) {
  try {
    localStorage.setItem(getUserStorageKey("log_payout_status"), JSON.stringify(statusObj));
  } catch (e) { }
}

function getResignationAckKey(emp) {
  const employerId = state.currentUser?.id || "anon";
  const resignedSecIds = Object.values(emp?.sectors || {})
    .filter((s) => s.isResigned && s.sectorId)
    .map((s) => s.sectorId)
    .sort()
    .join(",");
  return `ack_resignation_${employerId}_${emp?.id || ""}${resignedSecIds ? "_" + resignedSecIds : ""}`;
}

function isResignationNoticeAcknowledged(emp) {
  if (!emp) return true;
  const employerId = state.currentUser?.id || "anon";
  try {
    if (localStorage.getItem(getResignationAckKey(emp)) === "true") return true;
    if (!emp.hasPartialResignation && localStorage.getItem(`ack_resignation_${employerId}_${emp.id}`) === "true") return true;
    if (!emp.hasPartialResignation && localStorage.getItem(`dismissed_resignation_notice_${emp.id}`) === "true") return true;
  } catch (e) { }
  return false;
}

function renderPendingRequestsNotification() {
  const container = $("#requestsNotificationArea");
  if (!container) return;

  const resignationNotices = (state.employees || []).filter(
    (e) => (e.isResigned || e.hasPartialResignation) && !isResignationNoticeAcknowledged(e)
  );

  if (state.pendingRequests.length === 0 && resignationNotices.length === 0) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }

  container.hidden = false;

  const resignationBannersHTML = resignationNotices
    .map((emp) => {
      const resignedSectorNames = Object.values(emp.sectors || {})
        .filter((s) => s.isResigned)
        .map((s) => s.sectorName || s.name)
        .filter(Boolean)
        .join(", ");
      const descriptionHTML = emp.hasPartialResignation
        ? `<strong>Kaj to pomeni v logiki dashboarda:</strong> Zaposleni je podal odpoved ${resignedSectorNames ? `za sektor <strong>${escapeHtml(resignedSectorNames)}</strong>` : "za izbrani sektor"}, vendar <strong>ostaja aktiven v preostalih dodeljenih sektorjih</strong>. Pretekli podatki in ure so trajno ohranjeni v evidenci.`
        : `<strong>Kaj to pomeni v logiki dashboarda:</strong> Vsi pretekli podatki, delovne ure in evidence ostajajo trajno ohranjeni v vaši evidenci za obračun in zgodovino. Zaposleni je bil umaknjen iz aktivnih sektorjev in ne more več oddajati novih delovnih ur za vaše podjetje.`;
      return `
        <div class="request-banner" id="resignation-${emp.id}" style="background: #fff1f2; border: 1px solid #fecdd3; border-left: 5px solid #e11d48;">
          <div class="request-content-wrap" style="align-items: flex-start;">
            <div class="request-icon" style="font-size: 22px;">⚠️</div>
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <p class="request-text" style="color: #9f1239; font-weight: 700; font-size: 14px; margin: 0;">
                Zaposleni <strong>${escapeHtml(emp.name)}</strong> je podal odpoved v aplikaciji 4P${emp.hasPartialResignation && resignedSectorNames ? ` (${escapeHtml(resignedSectorNames)})` : ""}.
              </p>
              <p style="margin: 0; font-size: 12.5px; color: #881337; line-height: 1.45;">
                ${descriptionHTML}
              </p>
            </div>
          </div>
          <div class="request-actions">
            <button class="btn-approve" onclick="openEmployeeDetail('${emp.id}')" type="button" style="background: #e11d48; border-color: #be123c; font-size: 12px; padding: 6px 12px;">Poglej profil</button>
            <button class="btn-deny" onclick="dismissResignationNotice('${emp.id}')" type="button" style="font-size: 12px; padding: 6px 12px;">Zapri</button>
          </div>
        </div>
      `;
    })
    .join("");

  const requestBannersHTML = state.pendingRequests
    .map((req) => {
      const liveProfileName = state.userProfiles.get(req.user_id);
      const userName = (liveProfileName && liveProfileName !== "Neznan uporabnik") ? liveProfileName : (req.user_name || "Uporabnik");
      const safeUserName = userName.replace(/'/g, "\\'");
      const reqId = req.connection_id || req.id;

      const reqText = req.isSectorRequest
        ? `<strong>${escapeHtml(userName)}</strong> se želi povezati v nov sektor vašega podjetja <strong>${escapeHtml(state.companyName || "Moje podjetje")}</strong>.`
        : `<strong>${escapeHtml(userName)}</strong> se želi povezati z vašim podjetjem <strong>${escapeHtml(state.companyName || "Moje podjetje")}</strong>.`;

      return `
        <div class="request-banner" id="request-${req.id}">
          <div class="request-content-wrap">
            <div class="request-icon">🔔</div>
            <p class="request-text">
              ${reqText}
            </p>
          </div>
          <div class="request-actions">
            <button class="btn-approve" data-name="${escapeHtml(userName)}" onclick="openApproveRequestModal('${escapeHtml(reqId)}', this.dataset.name, ${Boolean(req.isSectorRequest)}, '${escapeHtml(req.user_id || "")}')" type="button">Odobri</button>
            <button class="btn-deny" onclick="handleDenyRequest('${reqId}', ${Boolean(req.isConnection)})" type="button">Zavrni</button>
          </div>
        </div>
      `;
    })
    .join("");

  container.innerHTML = resignationBannersHTML + requestBannersHTML;
}

// Skrbi za zapiranje obvestila o odpovedi je enotna spodaj (dismissResignationNotice)

// Odpri modal za odobritev prošnje (izbira sektorjev)
window.openApproveRequestModal = function (connectionOrRequestId, userName, isSectorRequest = false, targetUserId = "") {
  const modal = $("#approveRequestModal");
  if (!modal) return;

  $("#approveRequestConnectionId").value = connectionOrRequestId;
  const subtitle = $("#approveRequestSubtitle");
  if (subtitle) {
    subtitle.textContent = isSectorRequest
      ? `Izberite nove sektorje za zaposlenega »${userName}«:`
      : `Izberite sektorje za zaposlenega »${userName}«:`;
  }

  let availableSectors = state.sectors || [];
  if (isSectorRequest && targetUserId) {
    const assignedIds = new Set(
      (state.approvedRequests || [])
        .filter((r) => r.user_id === targetUserId && r.status === "approved" && r.is_active !== false)
        .map((r) => r.workplace_id)
    );
    availableSectors = availableSectors.filter((s) => !assignedIds.has(s.id));
  }

  const list = $("#approveRequestSectorsList");
  if (list) {
    if (state.sectors.length === 0) {
      list.innerHTML = `<p style="font-size: 13px; color: #ef4444; margin: 4px 0;">Trenutno nimate ustvarjenih sektorjev. Najprej dodajte sektor v Nastavitvah.</p>`;
    } else if (availableSectors.length === 0) {
      list.innerHTML = `<p style="font-size: 13px; color: var(--text-muted); margin: 4px 0;">Ta zaposleni ima že dodeljene vse sektorje vašega podjetja.</p>`;
    } else {
      list.innerHTML = availableSectors
        .map(
          (s) => `
        <label style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; cursor: pointer;">
          <input type="checkbox" name="approveSectorCheck" value="${s.id}" checked style="width: 17px; height: 17px; accent-color: var(--primary);" />
          <span class="sector-color-dot" style="background-color: ${s.color || '#56829d'};"></span>
          <strong style="font-size: 13.5px;">${escapeHtml(s.name)}</strong>
        </label>
      `
        )
        .join("");
    }
  }

  modal.showModal();
};

window.closeApproveRequestModal = function () {
  const modal = $("#approveRequestModal");
  if (modal) modal.close();
};

window.handleConfirmApproveRequest = async function (event) {
  event.preventDefault();
  const connId = $("#approveRequestConnectionId").value;
  const checkboxes = document.querySelectorAll('input[name="approveSectorCheck"]:checked');
  const selectedSectorIds = Array.from(checkboxes).map((cb) => cb.value);

  if (selectedSectorIds.length === 0) {
    alert("Prosimo, izberite vsaj en sektor za zaposlenega.");
    return;
  }

  const btn = $("#confirmApproveRequestBtn");
  const originalText = btn ? btn.textContent : "Potrdi";
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Odobravanje...";
  }

  try {
    let success = false;
    let rpcErrorMsg = null;

    // 1. Poskusi prek RPC funkcije approve_connection_request
    if (supabaseClient) {
      try {
        const { error } = await supabaseClient.rpc("approve_connection_request", {
          p_connection_id: connId,
          p_workplace_ids: selectedSectorIds,
        });
        if (!error) {
          success = true;
        } else {
          rpcErrorMsg = error.message;
          console.warn("approve_connection_request rpc error, attempting direct fallback:", error);
        }
      } catch (eRPC) {
        rpcErrorMsg = eRPC.message || String(eRPC);
        console.warn("approve_connection_request exception, attempting direct fallback:", eRPC);
      }
    }

    // 2. Če RPC ni uspel, izvedi zanesljiv neposreden fallback
    if (!success && supabaseClient) {
      const { data: connRow } = await supabaseClient
        .from("employer_connections")
        .select("id, user_id, user_name")
        .eq("id", connId)
        .maybeSingle();

      if (connRow) {
        // Posodobi employer_connections na approved
        const { error: updConnErr } = await supabaseClient
          .from("employer_connections")
          .update({
            status: "approved",
            has_pending_sector_request: false,
            sector_request_at: null,
            responded_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", connId);

        if (updConnErr) {
          throw new Error("Napaka pri posodobitvi povezave: " + updConnErr.message);
        }

        // Posodobi ali vstavi sektorje v workplace_requests
        for (const secId of selectedSectorIds) {
          const { data: existingWp } = await supabaseClient
            .from("workplace_requests")
            .select("id")
            .eq("workplace_id", secId)
            .eq("user_id", connRow.user_id)
            .maybeSingle();

          if (existingWp) {
            await supabaseClient
              .from("workplace_requests")
              .update({
                status: "approved",
                connection_id: connId,
                user_name: connRow.user_name || "Zaposleni",
                is_active: true,
                disconnected_at: null,
                updated_at: new Date().toISOString(),
              })
              .eq("id", existingWp.id);
          } else {
            await supabaseClient.from("workplace_requests").insert({
              workplace_id: secId,
              user_id: connRow.user_id,
              user_name: connRow.user_name || "Zaposleni",
              status: "approved",
              connection_id: connId,
              is_active: true,
              updated_at: new Date().toISOString(),
            });
          }
        }
        success = true;
      } else {
        // Stare zahteve neposredno v workplace_requests
        const { error: legacyErr } = await supabaseClient
          .from("workplace_requests")
          .update({ status: "approved", is_active: true, updated_at: new Date().toISOString() })
          .eq("id", connId);
        if (legacyErr) {
          throw new Error(rpcErrorMsg || legacyErr.message);
        }
        success = true;
      }
    }

    if (!success) {
      throw new Error(rpcErrorMsg || "Odobritev prošnje ni uspela.");
    }

    closeApproveRequestModal();
    showToast("Zaposleni je bil uspešno odobren in dodeljen v sektorje!", "success");
    await loadAllData();
  } catch (err) {
    console.error("Napaka pri odobritvi prošnje:", err);
    alert("Napaka pri odobritvi: " + (err.message || err));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  }
};

window.handleDenyRequest = async function (connOrReqId, isConnection) {
  showCustomConfirm({
    title: "Zavrnitev prošnje",
    message: "Ali ste prepričani, da želite zavrniti to prošnjo za pridružitev podjetju?",
    confirmText: "Zavrni prošnjo",
    isDanger: true,
    onConfirm: async () => {
      try {
        if (isConnection && supabaseClient) {
          const { error: rpcErr } = await supabaseClient.rpc("reject_connection_request", { p_connection_id: connOrReqId });
          if (rpcErr) {
            await supabaseClient
              .from("employer_connections")
              .update({ status: "rejected", responded_at: new Date().toISOString(), updated_at: new Date().toISOString() })
              .eq("id", connOrReqId);
          }
        } else if (supabaseClient) {
          await supabaseClient
            .from("workplace_requests")
            .update({ status: "denied", updated_at: new Date().toISOString() })
            .eq("id", connOrReqId);
        }
        showToast("Prošnja je bila zavrnjena.", "info");
        await loadAllData();
      } catch (err) {
        console.error("Napaka pri zavrnitvi prošnje:", err);
      }
    },
  });
};

// ==========================================================================
// Povezava zaposlenega prek kode (5-mestne kode)
// ==========================================================================

window.copyCompanyConnectCode = function () {
  const code = state.employerConnectCode;
  if (!code) {
    showToast("Koda podjetja še ni na voljo.", "warning");
    return;
  }
  navigator.clipboard.writeText(code).then(() => {
    showToast(`Koda vašega podjetja (${code}) je bila kopirana v odložišče!`, "success");
  }).catch(() => {
    showToast(`Koda vašega podjetja: ${code}`, "info");
  });
};

async function syncEmployerConnectCode() {
  if (!supabaseClient || !state.currentUser) return;
  try {
    let code = "";
    // 1. Poskusi RPC get_my_employer_code
    try {
      const { data, error } = await supabaseClient.rpc("get_my_employer_code");
      if (!error && data) code = data;
    } catch (eRPC) { }

    // 2. Če ne gre, poizvedi direktno v employer_profiles
    if (!code) {
      const { data: ep } = await supabaseClient
        .from("employer_profiles")
        .select("connect_code")
        .eq("id", state.currentUser.id)
        .maybeSingle();
      if (ep?.connect_code) code = ep.connect_code;
    }

    if (code) {
      state.employerConnectCode = code;
    }

    const headerBadge = $("#headerCompanyCode");
    if (headerBadge) headerBadge.textContent = state.employerConnectCode || "-----";

    const sidebarBadge = $("#sidebarCompanyCode");
    if (sidebarBadge) sidebarBadge.textContent = state.employerConnectCode || "-----";

    const settingsBadge = $("#settingsCompanyConnectCode");
    if (settingsBadge) settingsBadge.textContent = state.employerConnectCode || "-----";
  } catch (e) {
    console.warn("syncEmployerConnectCode note:", e);
  }
}

window.openConnectEmployeeModal = function () {
  const modal = $("#connectEmployeeModal");
  if (!modal) return;

  const codeInput = $("#connectEmployeeCode");
  if (codeInput) codeInput.value = "";

  const foundDiv = $("#connectEmployeeFoundName");
  if (foundDiv) foundDiv.style.display = "none";

  const notFoundDiv = $("#connectEmployeeNotFound");
  if (notFoundDiv) notFoundDiv.style.display = "none";

  const list = $("#connectEmployeeSectorsList");
  if (list) {
    if (state.sectors.length === 0) {
      list.innerHTML = `<p style="font-size: 13px; color: #ef4444; margin: 4px 0;">Trenutno nimate ustvarjenih sektorjev. Najprej dodajte sektor v Nastavitvah.</p>`;
    } else {
      list.innerHTML = state.sectors
        .map(
          (s) => `
        <label style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; cursor: pointer;">
          <input type="checkbox" name="connectSectorCheck" value="${s.id}" checked style="width: 17px; height: 17px; accent-color: var(--primary);" />
          <span class="sector-color-dot" style="background-color: ${s.color || '#56829d'};"></span>
          <strong style="font-size: 13.5px;">${escapeHtml(s.name)}</strong>
        </label>
      `
        )
        .join("");
    }
  }

  modal.showModal();
};

window.closeConnectEmployeeModal = function () {
  const modal = $("#connectEmployeeModal");
  if (modal) modal.close();
};

window.onConnectEmployeeCodeInput = async function (val) {
  const clean = (val || "").replace(/\s+/g, "").toUpperCase();
  const foundDiv = $("#connectEmployeeFoundName");
  const foundText = $("#connectEmployeeFoundNameText");
  const notFoundDiv = $("#connectEmployeeNotFound");
  const alreadyConnectedDiv = $("#connectEmployeeAlreadyConnected");
  const sendBtn = $("#sendEmployeeInviteBtn");

  if (foundDiv) foundDiv.style.display = "none";
  if (notFoundDiv) notFoundDiv.style.display = "none";
  if (alreadyConnectedDiv) alreadyConnectedDiv.style.display = "none";
  if (sendBtn) sendBtn.disabled = false;

  if (clean.length === 5 && supabaseClient) {
    try {
      const { data, error } = await supabaseClient.rpc("lookup_employee_by_code", { p_code: clean });
      if (!error && Array.isArray(data) && data.length > 0 && data[0].user_name) {
        const item = data[0];
        const userName = item.user_name;

        // Preveri: ali je ta zaposleni že AKTIVNO povezan z našim podjetjem ali že čaka na odobritev?
        const isAlreadyApproved = Boolean(
          item.is_already_connected ||
          item.connection_status === 'approved'
        );
        const isAlreadyInvited = Boolean(item.connection_status === 'invited');

        if (isAlreadyApproved) {
          if (alreadyConnectedDiv) {
            alreadyConnectedDiv.innerHTML = `⚠️ Zaposleni <strong>${escapeHtml(userName)}</strong> je že povezan z vašim podjetjem. Ponovno pošiljanje povabila ni mogoče.`;
            alreadyConnectedDiv.style.display = "block";
          }
          if (sendBtn) sendBtn.disabled = true;
        } else if (isAlreadyInvited) {
          if (alreadyConnectedDiv) {
            alreadyConnectedDiv.innerHTML = `⏳ Zaposlenemu <strong>${escapeHtml(userName)}</strong> ste že poslali povabilo, ki zgoraj čaka na njegovo potrditev.`;
            alreadyConnectedDiv.style.display = "block";
          }
          if (sendBtn) sendBtn.disabled = true;
        } else {
          if (foundText) foundText.textContent = userName;
          if (foundDiv) foundDiv.style.display = "flex";
        }
      } else {
        if (notFoundDiv) notFoundDiv.style.display = "block";
      }
    } catch (e) {
      console.warn("lookup_employee_by_code note:", e);
      if (notFoundDiv) notFoundDiv.style.display = "block";
    }
  }
};

window.handleSendEmployeeInvitation = async function (event) {
  event.preventDefault();
  const codeInput = $("#connectEmployeeCode");
  const code = (codeInput ? codeInput.value : "").replace(/\s+/g, "").toUpperCase();

  if (code.length !== 5) {
    alert("Prosimo, vnesite veljavno 5-mestno kodo zaposlenega.");
    return;
  }

  const checkboxes = document.querySelectorAll('input[name="connectSectorCheck"]:checked');
  const selectedSectorIds = Array.from(checkboxes).map((cb) => cb.value);

  if (selectedSectorIds.length === 0) {
    alert("Prosimo, izberite vsaj en sektor, v katerega uvrščate zaposlenega.");
    return;
  }

  const btn = $("#sendEmployeeInviteBtn");
  if (btn) btn.disabled = true;

  try {
    const { data, error } = await supabaseClient.rpc("invite_employee_by_code", {
      p_code: code,
      p_workplace_ids: selectedSectorIds,
    });

    if (error) {
      alert(error.message);
      return;
    }

    const empName = (data && data[0] && data[0].user_name) ? data[0].user_name : "Zaposlenemu";
    const connId = data && data[0] && data[0].connection_id;
    const targetUserId = data && data[0] && data[0].user_id;

    if (connId) {
      await supabaseClient
        .from("employer_connections")
        .update({
          status: "invited",
          initiated_by: "employer",
          consent_at: null,
          responded_at: null,
          updated_at: new Date().toISOString()
        })
        .eq("id", connId);
    }

    if (targetUserId) {
      for (const secId of selectedSectorIds) {
        await supabaseClient
          .from("workplace_requests")
          .update({
            status: "invited",
            connection_id: connId || null,
            is_active: false,
            disconnected_at: null,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", targetUserId)
          .eq("workplace_id", secId);
      }
    } else if (connId) {
      for (const secId of selectedSectorIds) {
        await supabaseClient
          .from("workplace_requests")
          .update({
            status: "invited",
            is_active: false,
            disconnected_at: null,
            updated_at: new Date().toISOString()
          })
          .eq("connection_id", connId)
          .eq("workplace_id", secId);
      }
    }

    closeConnectEmployeeModal();
    showToast(`Povabilo je bilo uspešno poslano (${empName})! Čaka se na odobritev zaposlenega.`, "success");
    await loadAllData();
  } catch (err) {
    console.error("invite_employee_by_code error:", err);
    alert("Napaka pri pošiljanju povabila: " + (err.message || err));
  } finally {
    if (btn) btn.disabled = false;
  }
};

// ==========================================================================
// Upravljanje dodeljenih sektorjev zaposlenega (dodajanje/odstranjevanje sektorjev)
// ==========================================================================

function getEmployeeAssignedSectors(employee) {
  if (!employee || !employee.sectors) return [];
  if (employee.isManual) {
    const manualEmp = (state.manualEmployees || []).find((m) => m.id === employee.id);
    const assignedIds = new Set(manualEmp?.sectorIds || (manualEmp?.workplace_id ? [manualEmp.workplace_id] : []));
    return Object.values(employee.sectors).filter((s) => assignedIds.has(s.sectorId) && !s.isDisconnected);
  }
  return Object.values(employee.sectors).filter((s) => s.isAssigned === true && !s.isDisconnected);
}

window.openManageEmployeeSectorsModal = function (employeeId) {
  const emp = state.employees.find((e) => e.id === employeeId);
  if (!emp) return;

  const modal = $("#manageEmployeeSectorsModal");
  if (!modal) return;

  const empIdInput = $("#manageEmpSectorsEmployeeId");
  if (empIdInput) empIdInput.value = emp.id;

  const titleEl = $("#manageEmpSectorsTitle");
  if (titleEl) titleEl.textContent = `Dodeli sektor: ${emp.name}`;

  const assignedSectors = getEmployeeAssignedSectors(emp);
  const currentSectorIds = new Set(assignedSectors.map((s) => s.sectorId));
  const pendingInviteSectorIds = new Set(
    (state.pendingInvitations || [])
      .filter((inv) => inv.user_id === emp.id && inv.status === "invited" && inv.workplace_id)
      .map((inv) => inv.workplace_id)
  );

  const list = $("#manageEmpSectorsList");
  if (list) {
    if (state.sectors.length === 0) {
      list.innerHTML = `<p style="font-size: 13px; color: #ef4444; margin: 4px 0;">Trenutno nimate ustvarjenih sektorjev. Najprej dodajte sektor v Nastavitvah.</p>`;
    } else {
      list.innerHTML = state.sectors
        .map((s) => {
          const isAssigned = currentSectorIds.has(s.id);
          const isPending = !isAssigned && pendingInviteSectorIds.has(s.id);
          const isChecked = isAssigned || isPending;
          return `
            <label style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; cursor: pointer;">
              <input type="checkbox" name="empSectorCheck" value="${s.id}" ${isChecked ? "checked" : ""} style="width: 17px; height: 17px; accent-color: var(--primary);" />
              <span class="sector-color-dot" style="background-color: ${s.color || '#56829d'};"></span>
              <strong style="font-size: 13.5px; flex: 1;">${escapeHtml(s.name)}</strong>
              ${isAssigned ? '<span style="font-size: 11px; font-weight: 700; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 7px; border-radius: 4px;">Dodeljeno</span>' : (isPending ? '<span style="font-size: 11px; font-weight: 700; color: #b45309; background: #fef3c7; border: 1px solid #fde68a; padding: 2px 7px; border-radius: 4px;">⏳ Čaka potrditev</span>' : '')}
            </label>
          `;
        })
        .join("");
    }
  }

  modal.showModal();
};

window.closeManageEmployeeSectorsModal = function () {
  const modal = $("#manageEmployeeSectorsModal");
  if (modal) modal.close();
};

window.handleSaveEmployeeSectors = async function (event) {
  event.preventDefault();
  const empIdInput = $("#manageEmpSectorsEmployeeId");
  const employeeId = empIdInput ? empIdInput.value : "";
  const emp = state.employees.find((e) => e.id === employeeId);
  if (!emp) return;

  const checkboxes = document.querySelectorAll('input[name="empSectorCheck"]:checked');
  const selectedSectorIds = Array.from(checkboxes).map((cb) => cb.value);

  if (selectedSectorIds.length === 0) {
    alert("Zaposleni mora biti dodeljen v vsaj en sektor. Če želite zaposlenega popolnoma odstraniti, uporabite 'Odpusti zaposlenega'.");
    return;
  }

  const btn = $("#saveEmpSectorsBtn");
  if (btn) btn.disabled = true;

  try {
    const newSectorIdsSet = new Set(selectedSectorIds);

    // 1. Če gre za ročno ustvarjen profil
    if (emp.isManual) {
      const manualEmp = state.manualEmployees.find((m) => m.id === employeeId);
      if (manualEmp) {
        manualEmp.sectorIds = selectedSectorIds;
        manualEmp.workplace_id = selectedSectorIds[0];
        saveManualEmployeesLocal();
      }
    }

    // 2. Če gre za povezanega Supabase uporabnika
    if (supabaseClient && !emp.isManual) {
      const wasDisconnected = Boolean(emp.isDisconnected || emp.isResigned || emp.isDismissed);
      const targetReqStatus = wasDisconnected ? "invited" : "approved";
      const targetIsActive = !wasDisconnected;

      const conn = (state.approvedRequests || []).find((r) => r.user_id === employeeId) ||
        (state.connectionsByUserId ? state.connectionsByUserId.get(employeeId) : null);
      let connId = conn ? (conn.connection_id || conn.id) : null;

      if (wasDisconnected) {
        const employerId = state.currentUser?.id;
        if (employerId) {
          const { data: existingConn } = await supabaseClient
            .from("employer_connections")
            .select("id")
            .eq("employer_id", employerId)
            .eq("user_id", employeeId)
            .maybeSingle();

          if (existingConn?.id) {
            connId = existingConn.id;
            await supabaseClient
              .from("employer_connections")
              .update({
                status: "invited",
                initiated_by: "employer",
                consent_at: null,
                responded_at: null,
                updated_at: new Date().toISOString()
              })
              .eq("id", connId);
          } else {
            const { data: insertedConn } = await supabaseClient
              .from("employer_connections")
              .insert({
                employer_id: employerId,
                user_id: employeeId,
                user_name: emp.name,
                status: "invited",
                initiated_by: "employer",
                updated_at: new Date().toISOString()
              })
              .select("id")
              .single();
            if (insertedConn?.id) connId = insertedConn.id;
          }
          try {
            localStorage.removeItem(`hide_emp_detail_banner_${employerId}_${employeeId}`);
            localStorage.removeItem(`ack_resignation_${employerId}_${employeeId}`);
          } catch (e) { }
        }
      }

      const allCompanySectors = state.sectors || [];

      for (const sector of allCompanySectors) {
        const secId = sector.id;
        const isSelected = newSectorIdsSet.has(secId);

        const { data: existing } = await supabaseClient
          .from("workplace_requests")
          .select("id, status, is_active")
          .eq("user_id", employeeId)
          .eq("workplace_id", secId)
          .maybeSingle();

        if (isSelected) {
          // SEKTOR JE DODELJEN: že odobreni sektorji ostanejo aktivni, na novo dodani pa zahtevajo potrditev delavca ('invited')
          const isAlreadyApprovedSector = !wasDisconnected && existing && existing.status === "approved" && existing.is_active !== false;
          const sectorReqStatus = isAlreadyApprovedSector ? "approved" : "invited";
          const sectorIsActive = isAlreadyApprovedSector;

          if (existing) {
            const { error: updErr } = await supabaseClient
              .from("workplace_requests")
              .update({
                status: sectorReqStatus,
                is_active: sectorIsActive,
                connection_id: connId || undefined,
                disconnected_at: null,
                updated_at: new Date().toISOString()
              })
              .eq("id", existing.id);
            if (updErr) {
              throw new Error(`Posodobitev sektorja "${sector.name}" ni uspela: ${updErr.message}`);
            }
          } else {
            const { error: insErr } = await supabaseClient
              .from("workplace_requests")
              .insert({
                workplace_id: secId,
                user_id: employeeId,
                user_name: emp.name,
                status: sectorReqStatus,
                connection_id: connId || null,
                is_active: sectorIsActive,
                disconnected_at: null,
                updated_at: new Date().toISOString()
              });
            if (insErr) {
              throw new Error(`Dodajanje sektorja "${sector.name}" ni uspelo: ${insErr.message}`);
            }
          }
        } else {
          // SEKTOR JE ODSTRANJEN (onemogočen)
          if (existing && (existing.status === "approved" || existing.status === "invited" || existing.status === "pending" || existing.is_active === true)) {
            await supabaseClient
              .from("workplace_requests")
              .update({
                status: "dismissed",
                is_active: false,
                disconnected_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              })
              .eq("id", existing.id);
          }

          // Prav tako posodobimo income_sources za delavca
          try {
            await supabaseClient
              .from("income_sources")
              .update({
                is_active: false,
                workplace_status: "disconnected"
              })
              .eq("user_id", employeeId)
              .eq("workplace_id", secId);
          } catch (e) {
            console.warn("Could not sync income_sources from dashboard:", e);
          }
        }
      }
    }

    closeManageEmployeeSectorsModal();
    showToast(`Dodeljeni sektorji za ${emp.name} so bili uspešno shranjeni!`, "success");
    await loadAllData();
    if (state.selectedEmployeeId === employeeId) {
      renderEmployeeDetail(employeeId);
    }
  } catch (err) {
    console.error("handleSaveEmployeeSectors error:", err);
    alert("Napaka pri posodabljanju sektorjev: " + (err.message || err));
  } finally {
    if (btn) btn.disabled = false;
  }
};

// 5. Strictly synchronize ONLY approved users and their workplace-specific work logs
function syncEmployeesAndLogs(approvedReqs, sources, logs) {
  const empMap = new Map();

  // Create lookups for our company's sectors
  const sectorByCode = new Map();
  const sectorByIdMap = new Map();
  const myWorkplaceIds = new Set(state.sectors.map((s) => s.id));
  const myJoinCodes = new Set(state.sectors.map((s) => s.code));

  state.sectors.forEach((sec) => {
    sectorByCode.set(sec.code, sec);
    sectorByIdMap.set(sec.id, sec);
  });

  // 1. Process approved and historical requests
  // Razvrstimo ali zberemo zadnje stanje zahteve za vsak sektor posameznega uporabnika
  const latestReqMap = new Map();
  approvedReqs.forEach((req) => {
    const key = `${req.user_id}_${req.workplace_id}`;
    const cur = latestReqMap.get(key);
    if (!cur) {
      latestReqMap.set(key, req);
    } else {
      const curTime = new Date(cur.updated_at || cur.created_at || 0).getTime();
      const newTime = new Date(req.updated_at || req.created_at || 0).getTime();
      if (newTime > curTime) {
        latestReqMap.set(key, req);
      }
    }
  });

  latestReqMap.forEach((req) => {
    const userId = req.user_id;
    if (!userId) return;

    const wp = req.workplaces || state.jobs.find((j) => j.id === req.workplace_id) || {};
    // Strict match: must match one of our company's sectors (NO FALLBACK to state.sectors[0])
    const matchedSector = state.sectors.find(
      (s) =>
        s.id === req.workplace_id ||
        (wp.join_code && s.code === wp.join_code) ||
        s.name === wp.sector_name ||
        s.id === wp.sectorId
    );

    if (!matchedSector) return;
    if (req.status !== "approved" && req.status !== "disconnected" && req.status !== "resigned" && req.status !== "dismissed") return;

    const conn = state.connectionsByUserId?.get(userId);
    const isConnInvited = conn && conn.status === "invited";

    // Check connection status: active, resigned, dismissed or disconnected
    const isResigned = req.status === "resigned" || req.termination_type === "resignation" || req.terminated_by === "employee";
    const isDismissed = req.status === "dismissed" || req.termination_type === "dismissal" || req.terminated_by === "employer";
    const isReqDisconnected = req.status === "disconnected" || isResigned || isDismissed || Boolean(req.disconnected_at) || req.is_active === false;
    const isSectorActive = (req.status === "approved" || req.is_active === true) && !isReqDisconnected && !isConnInvited;

    const liveName = state.userProfiles.get(userId);
    const userName = (liveName && liveName !== "Neznan uporabnik") ? liveName : (req.user_name || "Zaposleni");

    const reqDateStr = req.created_at || req.joined_at || req.updated_at || "";
    const reqMonthKey = reqDateStr ? reqDateStr.slice(0, 7) : null;

    if (!empMap.has(userId)) {
      empMap.set(userId, {
        id: userId,
        name: userName,
        status: isConnInvited ? "Čaka na odobritev zaposlenega" : (isResigned ? "Delavec je dal odpoved" : (isDismissed ? "Zaposleni odpuščen" : (isSectorActive ? (state.employeeCustomStatuses?.[userId] || "Zaposlen") : "Prekinjena povezava"))),
        isDisconnected: !isSectorActive && !isConnInvited,
        isResigned: isResigned,
        isDismissed: isDismissed,
        hasPartialResignation: false,
        isInvited: Boolean(isConnInvited || req.status === "invited"),
        joinedMonth: reqMonthKey,
        sectors: {},
        hours: {},
        travelExpenses: {},
        earnings: {},
        paid: {},
      });
    }

    const emp = empMap.get(userId);
    if (emp) {
      if (liveName && liveName !== "Neznan uporabnik") {
        emp.name = liveName;
      } else if (req.user_name && emp.name === "Zaposleni") {
        emp.name = req.user_name;
      }
      if (reqMonthKey && (!emp.joinedMonth || reqMonthKey < emp.joinedMonth)) {
        emp.joinedMonth = reqMonthKey;
      }
      if (isResigned) {
        emp.isResigned = true;
      }
      if (isDismissed) {
        emp.isDismissed = true;
      }

      if (isSectorActive) {
        emp.isDisconnected = false;
        emp.status = state.employeeCustomStatuses?.[userId] || "Zaposlen";
      }

      const reqSalaryType = req.salary_type || null;
      const reqHourlyRate = Number(req.hourly_rate) || 0;
      const reqRateHistory = req.rate_history || [];
      const hasReqPaymentConfig = Boolean(reqSalaryType || reqHourlyRate > 0 || (Array.isArray(reqRateHistory) && reqRateHistory.length > 0));
      const terminatedAt = req.disconnected_at || req.updated_at || "";

      if (!emp.sectors[matchedSector.id]) {
        emp.sectors[matchedSector.id] = {
          sectorId: matchedSector.id,
          sectorName: matchedSector.name,
          sectorCode: matchedSector.code,
          color: matchedSector.color || "#56829d",
          type: reqSalaryType || "hourly",
          rate: reqHourlyRate,
          isFixed: reqSalaryType === "fixed",
          isProject: reqSalaryType === "project",
          netSalary: 0,
          jobName: wp.name || matchedSector.name,
          isAssigned: isSectorActive,
          isDisconnected: !isSectorActive,
          isResigned: isResigned,
          isDismissed: isDismissed,
          terminatedAt,
          joinedMonth: reqMonthKey,
          hasConfiguredPayment: hasReqPaymentConfig,
          hours: {},
          travelExpenses: {},
          earnings: {},
          paid: {},
        };
      } else {
        emp.sectors[matchedSector.id].isAssigned = isSectorActive;
        emp.sectors[matchedSector.id].isDisconnected = !isSectorActive;
        emp.sectors[matchedSector.id].isResigned = isResigned;
        emp.sectors[matchedSector.id].isDismissed = isDismissed;
        if (terminatedAt) {
          emp.sectors[matchedSector.id].terminatedAt = terminatedAt;
        }
        if (hasReqPaymentConfig) {
          emp.sectors[matchedSector.id].hasConfiguredPayment = true;
          if (reqSalaryType) {
            emp.sectors[matchedSector.id].type = reqSalaryType;
            emp.sectors[matchedSector.id].isFixed = reqSalaryType === "fixed";
            emp.sectors[matchedSector.id].isProject = reqSalaryType === "project";
          }
          if (reqHourlyRate > 0) {
            emp.sectors[matchedSector.id].rate = reqHourlyRate;
          }
        }
        if (reqMonthKey && (!emp.sectors[matchedSector.id].joinedMonth || reqMonthKey < emp.sectors[matchedSector.id].joinedMonth)) {
          emp.sectors[matchedSector.id].joinedMonth = reqMonthKey;
        }
      }
    }
  });

  // Določi emp.isDisconnected in status glede na aktivne sektorje
  empMap.forEach((emp) => {
    const sectorsList = Object.values(emp.sectors);
    const hasAnyActiveSector = sectorsList.some((s) => s.isAssigned && !s.isDisconnected);
    emp.hasPartialResignation = hasAnyActiveSector && sectorsList.some((s) => s.isResigned);
    if (hasAnyActiveSector) {
      emp.isDisconnected = false;
      emp.isResigned = false;
      emp.isDismissed = false;
      if (!emp.isInvited) {
        emp.status = state.employeeCustomStatuses?.[emp.id] || "Zaposlen";
      }
    } else {
      emp.isDisconnected = true;
      const lastTerminated = sectorsList
        .filter((s) => s.isResigned || s.isDismissed)
        .sort((a, b) => String(b.terminatedAt || "").localeCompare(String(a.terminatedAt || "")))[0];
      if (lastTerminated?.isResigned || (!lastTerminated && emp.isResigned)) {
        emp.isResigned = true;
        emp.isDismissed = false;
        emp.status = "Delavec je dal odpoved";
      } else if (lastTerminated?.isDismissed || (!lastTerminated && emp.isDismissed)) {
        emp.isDismissed = true;
        emp.isResigned = false;
        emp.status = "Zaposleni odpuščen";
      } else if (!emp.isInvited) {
        emp.isResigned = false;
        emp.isDismissed = false;
        emp.status = "Prekinjena povezava";
      }
    }
  });

  // 2. Map income_sources: ONLY attach custom rate/title to users who have an approved sector!
  const sourceToSectorMap = new Map();
  sources.forEach((src) => {
    let matchedSector = null;
    if (src.workplace_id && sectorByIdMap.has(src.workplace_id)) {
      matchedSector = sectorByIdMap.get(src.workplace_id);
    } else if (src.join_code && sectorByCode.has(src.join_code)) {
      matchedSector = sectorByCode.get(src.join_code);
    }

    if (matchedSector && src.user_id) {
      const emp = empMap.get(src.user_id);
      const payType = src.type || "hourly";
      const isFixed = payType === "fixed" || payType === "recurring";
      const isProject = payType === "project";
      const netSalary = Number(src.net_salary) || 0;
      const srcRate = isFixed ? 0 : (Number(src.hourly_rate) || 0);
      const srcDateStr = src.created_at || src.updated_at || "";
      const srcMonthKey = srcDateStr ? srcDateStr.slice(0, 7) : null;

      if (emp && emp.sectors[matchedSector.id]) {
        emp.sectors[matchedSector.id].type = payType;
        emp.sectors[matchedSector.id].rate = srcRate;
        emp.sectors[matchedSector.id].isFixed = isFixed;
        emp.sectors[matchedSector.id].isProject = isProject;
        emp.sectors[matchedSector.id].netSalary = netSalary;
        emp.sectors[matchedSector.id].hasConfiguredPayment = true;
        if (src.name) {
          emp.sectors[matchedSector.id].jobName = src.name;
        }
        if (srcMonthKey) {
          if (!emp.sectors[matchedSector.id].joinedMonth || srcMonthKey < emp.sectors[matchedSector.id].joinedMonth) {
            emp.sectors[matchedSector.id].joinedMonth = srcMonthKey;
          }
          if (!emp.joinedMonth || srcMonthKey < emp.joinedMonth) {
            emp.joinedMonth = srcMonthKey;
          }
        }
      }

      sourceToSectorMap.set(src.id, {
        sectorId: matchedSector.id,
        sectorName: matchedSector.name,
        sectorCode: matchedSector.code,
        color: matchedSector.color || "#56829d",
        type: payType,
        hourlyRate: srcRate,
        isFixed: isFixed,
        isProject: isProject,
        netSalary: netSalary,
        jobName: src.name || matchedSector.name,
        workplaceId: src.workplace_id || matchedSector.id,
        joinedMonth: srcMonthKey,
      });
    }
  });

  // 2.5 Map employer-created manual employees into empMap
  (state.manualEmployees || []).forEach((mEmp) => {
    const userId = mEmp.id;
    if (!userId) return;

    const matchedSector = state.sectors.find((s) => s.id === mEmp.workplace_id) || state.sectors[0];
    if (!matchedSector) return;

    const payType = mEmp.pay_type || "hourly";
    const isFixed = payType === "fixed" || payType === "recurring";
    const isProject = payType === "project";
    const netSalary = isFixed || isProject ? (Number(mEmp.net_salary) || 0) : 0;
    const srcRate = isFixed ? 0 : (Number(mEmp.hourly_rate) || 0);
    const mDateStr = mEmp.created_at || "";
    const mMonthKey = mDateStr ? mDateStr.slice(0, 7) : activeMonth().key;

    if (!empMap.has(userId)) {
      empMap.set(userId, {
        id: userId,
        name: mEmp.name || "Zaposleni",
        email: mEmp.email || "",
        phone: mEmp.phone || "",
        status: mEmp.status || "Zaposlen",
        isManual: true,
        isDisconnected: false,
        joinedMonth: mMonthKey,
        sectors: {},
        hours: {},
        travelExpenses: {},
        earnings: {},
        paid: {},
      });
    }

    const emp = empMap.get(userId);
    if (!emp.sectors[matchedSector.id]) {
      emp.sectors[matchedSector.id] = {
        sectorId: matchedSector.id,
        sectorName: matchedSector.name,
        sectorCode: matchedSector.code,
        color: matchedSector.color || "#56829d",
        type: payType,
        rate: srcRate,
        isFixed: isFixed,
        isProject: isProject,
        netSalary: netSalary,
        jobName: mEmp.job_title || matchedSector.name,
        isDisconnected: false,
        joinedMonth: mMonthKey,
        hours: {},
        travelExpenses: {},
        earnings: {},
        paid: {},
      };
    }
  });

  // 2.8 Map employer invitations (status = 'invited') into empMap
  const pendingByUserId = new Map();
  (state.pendingInvitations || []).forEach((req) => {
    if (req.status === "invited") {
      if (!pendingByUserId.has(req.user_id)) {
        pendingByUserId.set(req.user_id, []);
      }
      pendingByUserId.get(req.user_id).push(req);
    }
  });

  pendingByUserId.forEach((reqs, userId) => {
    const conn = state.connectionsByUserId?.get(userId);
    const firstReq = reqs[0];
    const liveName = state.userProfiles.get(userId);
    const userName = (liveName && liveName !== "Neznan uporabnik") ? liveName : (firstReq.user_name || conn?.user_name || "Povabljeni zaposleni");

    let emp = empMap.get(userId);
    // Poslana povabila (status = 'invited') sodijo izključno v kartico "Poslana povabila" na vrhu
    // in se NE uvrščajo v bazo zaposlenih, dokler delavec povabila ne sprejme v svoji aplikaciji 4P!
    if (!emp) return;

    reqs.forEach((r) => {
      const wp = r.workplaces || state.jobs.find((j) => j.id === r.workplace_id) || {};
      const matchedSector = state.sectors.find(
        (s) =>
          s.id === r.workplace_id ||
          (wp.join_code && s.code === wp.join_code) ||
          s.name === wp.sector_name ||
          s.id === wp.sectorId
      );
      if (matchedSector && !emp.sectors[matchedSector.id]) {
        emp.sectors[matchedSector.id] = {
          sectorId: matchedSector.id,
          sectorName: matchedSector.name,
          sectorCode: matchedSector.code,
          color: matchedSector.color || "#56829d",
          type: "hourly",
          rate: 0,
          isFixed: false,
          isProject: false,
          netSalary: 0,
          jobName: matchedSector.name,
          isDisconnected: false,
          isInvited: true,
          joinedMonth: null,
          hours: {},
          travelExpenses: {},
          earnings: {},
          paid: {},
        };
      }
    });
  });

  // 3. Process work_logs: Strictly preserve all work logs belonging to this company's sectors
  const savedLogPayouts = loadLogPayoutStatus();
  state.rawLogs = [];
  logs.forEach((log) => {
    const userId = log.user_id || log.manual_employee_id || (log.employee_name ? `archived-name-${encodeURIComponent(log.employee_name.trim())}` : null);
    if (!userId) return;

    // Find the exact sector for this work log
    let matchedSectorInfo = null;
    if (log.workplace_id && sectorByIdMap.has(log.workplace_id)) {
      const sec = sectorByIdMap.get(log.workplace_id);
      const sourceInfo = log.source_id && sourceToSectorMap.has(log.source_id) ? sourceToSectorMap.get(log.source_id) : null;
      matchedSectorInfo = {
        sectorId: sec.id,
        sectorName: sec.name,
        sectorCode: sec.code,
        color: sec.color || "#56829d",
        type: sourceInfo?.type || "hourly",
        hourlyRate: sourceInfo?.hourlyRate || 0,
        isFixed: sourceInfo?.isFixed || false,
        isProject: sourceInfo?.isProject || false,
        netSalary: sourceInfo?.netSalary || 0,
        jobName: sourceInfo?.jobName || sec.name,
        workplaceId: sec.id,
        joinedMonth: sourceInfo?.joinedMonth || null,
      };
    } else if (log.source_id && sourceToSectorMap.has(log.source_id)) {
      matchedSectorInfo = sourceToSectorMap.get(log.source_id);
    }

    // STRICT ISOLATION: If this work log does not belong to any of this company's sectors, ignore it completely!
    // This ensures any new log entered by the employee after removing the employer code is NEVER accessible to the employer!
    if (!matchedSectorInfo) return;

    // Ensure employee exists in empMap even if disconnected or deleted
    if (!empMap.has(userId)) {
      const fallbackName = log.employee_name || state.userProfiles.get(userId) || "Nekdanji zaposleni";
      empMap.set(userId, {
        id: userId,
        name: fallbackName,
        status: "Prekinjena povezava",
        isDisconnected: true,
        joinedMonth: null,
        sectors: {},
        hours: {},
        travelExpenses: {},
        earnings: {},
        paid: {},
      });
    }

    const targetSectorId = matchedSectorInfo.sectorId;
    const emp = empMap.get(userId);

    // Ensure sector exists on employee
    if (!emp.sectors[targetSectorId]) {
      emp.sectors[targetSectorId] = {
        sectorId: targetSectorId,
        sectorName: matchedSectorInfo.sectorName,
        sectorCode: matchedSectorInfo.sectorCode,
        color: matchedSectorInfo.color || "#56829d",
        type: matchedSectorInfo.type || "hourly",
        rate: matchedSectorInfo.hourlyRate || 0,
        isFixed: matchedSectorInfo.isFixed || false,
        isProject: matchedSectorInfo.isProject || false,
        netSalary: matchedSectorInfo.netSalary || 0,
        jobName: matchedSectorInfo.jobName || matchedSectorInfo.sectorName,
        isAssigned: false,
        isDisconnected: true,
        joinedMonth: matchedSectorInfo.joinedMonth || null,
        hours: {},
        travelExpenses: {},
        earnings: {},
        paid: {},
      };
    }

    const secEntry = emp.sectors[targetSectorId];
    const dateStr = log.date || log.created_at;
    if (!dateStr) return;
    const cleanDate = dateStr.slice(0, 10);
    const monthKey = cleanDate.slice(0, 7); // "YYYY-MM"

    if (monthKey) {
      if (!secEntry.joinedMonth || monthKey < secEntry.joinedMonth) {
        secEntry.joinedMonth = monthKey;
      }
      if (!emp.joinedMonth || monthKey < emp.joinedMonth) {
        emp.joinedMonth = monthKey;
      }
    }

    const h = Number(log.hours || 0);
    const travel = Number(log.travel_expenses || 0);
    const isFixed = Boolean(secEntry.isFixed || matchedSectorInfo.isFixed);
    const fixedRate = isFixed ? 0 : (Number(secEntry.rate) || Number(matchedSectorInfo.hourlyRate) || 0);

    // Base work earnings + travel expenses
    let totalLogEarnings = Number(log.earnings || 0);
    if (isFixed) {
      totalLogEarnings = travel;
    } else if (totalLogEarnings === 0 && h > 0 && fixedRate > 0) {
      totalLogEarnings = (h * fixedRate) + travel;
    } else if (totalLogEarnings === 0 && travel > 0) {
      totalLogEarnings = travel;
    }

    // 1. Add strictly to the specific sector breakdown
    secEntry.hours[monthKey] = (secEntry.hours[monthKey] || 0) + h;
    secEntry.travelExpenses[monthKey] = (secEntry.travelExpenses[monthKey] || 0) + travel;
    secEntry.earnings[monthKey] = (secEntry.earnings[monthKey] || 0) + totalLogEarnings;
    // secEntry.rate remains fixed from income_sources!

    const resolvedIsPaid = savedLogPayouts[log.id] !== undefined
      ? Boolean(savedLogPayouts[log.id])
      : log.is_paid !== false;

    if (!resolvedIsPaid) {
      secEntry.paid[monthKey] = false;
    } else if (secEntry.paid[monthKey] === undefined) {
      secEntry.paid[monthKey] = true;
    }

    // 2. Add to overall employee monthly totals
    emp.hours[monthKey] = (emp.hours[monthKey] || 0) + h;
    emp.travelExpenses[monthKey] = (emp.travelExpenses[monthKey] || 0) + travel;
    emp.earnings[monthKey] = (emp.earnings[monthKey] || 0) + totalLogEarnings;
    if (!resolvedIsPaid) {
      emp.paid[monthKey] = false;
    } else if (emp.paid[monthKey] === undefined) {
      emp.paid[monthKey] = true;
    }

    // 3. Save into rawLogs for daily calendar breakdown
    state.rawLogs.push({
      id: log.id,
      userId: userId,
      userName: emp.name,
      sectorId: targetSectorId,
      sectorName: matchedSectorInfo.sectorName,
      sectorCode: matchedSectorInfo.sectorCode,
      color: matchedSectorInfo.color || "#56829d",
      date: cleanDate,
      hours: h,
      travelExpenses: travel,
      earnings: totalLogEarnings,
      startTime: log.start_time || "",
      endTime: log.end_time || "",
      note: log.note || "",
      isPaid: resolvedIsPaid,
      isFixed: isFixed,
      isManual: Boolean(log.is_manual || log.manual_employee_id),
      payType: matchedSectorInfo.type || "hourly",
      rate: isFixed ? 0 : fixedRate,
    });
  });

  // 4. Calculate fixed salary monthly earnings and apply payment persistence
  const activeMKey = activeMonth().key;
  const savedPayouts = loadSectorPayoutStatus();

  empMap.forEach((emp) => {
    const curYear = currentDate.getFullYear();
    const curYearMonths = Array.from({ length: 12 }, (_, i) => `${curYear}-${String(i + 1).padStart(2, "0")}`);
    const secJoinedList = Object.values(emp.sectors).map((s) => s.joinedMonth).filter(Boolean);
    emp.joinedMonth = secJoinedList.length > 0 ? secJoinedList.sort()[0] : "2000-01";

    Object.values(emp.sectors).forEach((sec) => {
      if (!sec.joinedMonth) sec.joinedMonth = emp.joinedMonth;
      const secJoined = sec.joinedMonth || "2000-01";

      const allMonths = new Set([...Object.keys(sec.hours), ...Object.keys(sec.travelExpenses), ...curYearMonths, activeMKey]);
      allMonths.forEach((mKey) => {
        const sTravel = sec.travelExpenses[mKey] || 0;
        const sHours = sec.hours[mKey] || 0;
        const isJoined = mKey >= secJoined;

        if (sec.isFixed) {
          if (isJoined) {
            sec.earnings[mKey] = (Number(sec.netSalary) || 0) + sTravel;
          } else {
            sec.earnings[mKey] = sHours > 0 ? (sHours * (sec.rate || 0) + sTravel) : sTravel;
          }
        } else if (sec.isProject && Number(sec.netSalary) > 0 && sHours === 0) {
          if (isJoined) {
            sec.earnings[mKey] = Number(sec.netSalary) + sTravel;
          } else {
            sec.earnings[mKey] = sTravel;
          }
        }

        const payoutKey = getSectorPayoutKey(emp.id, sec.sectorId, mKey);
        if (savedPayouts[payoutKey] !== undefined) {
          sec.paid[mKey] = savedPayouts[payoutKey];
        } else if (sec.isFixed) {
          if (!isJoined && (sec.earnings[mKey] || 0) === 0) {
            sec.paid[mKey] = true;
          } else if ((sec.earnings[mKey] || 0) > 0 && sec.paid[mKey] === undefined) {
            sec.paid[mKey] = false;
          }
        }
      });
    });

    // Recompute employee monthly totals across sectors
    const allEmpMonths = new Set([
      ...Object.keys(emp.hours),
      ...Object.keys(emp.travelExpenses),
      ...Object.keys(emp.earnings),
      ...curYearMonths,
      activeMKey,
    ]);

    allEmpMonths.forEach((mKey) => {
      const sList = Object.values(emp.sectors);
      if (sList.length > 0) {
        let mEarnings = 0;
        let mAllPaid = true;
        sList.forEach((sec) => {
          const sEarnings = sec.earnings[mKey] || 0;
          const sHours = sec.hours[mKey] || 0;
          const sTravel = sec.travelExpenses[mKey] || 0;
          const secJoined = sec.joinedMonth || emp.joinedMonth || "2000-01";
          const isJoined = mKey >= secJoined;

          mEarnings += sEarnings;
          const sPaid = sec.paid[mKey] ?? (((sHours === 0 && sTravel === 0 && (!sec.isFixed || !isJoined)) ? true : false));
          if (!sPaid && sEarnings > 0) {
            mAllPaid = false;
          }
        });
        emp.earnings[mKey] = mEarnings;
        const empPayoutKey = `emp_${emp.id}_${mKey}`;
        if (savedPayouts[empPayoutKey] !== undefined) {
          emp.paid[mKey] = savedPayouts[empPayoutKey];
        } else {
          emp.paid[mKey] = mAllPaid;
        }
      }
    });
  });

  empMap.forEach((emp) => {
    const conn = state.connectionsByUserId?.get(emp.id);
    if (conn && conn.status === "invited") {
      emp.status = "Čaka na odobritev zaposlenega";
      emp.isInvited = true;
      emp.isDisconnected = false;
    }
  });

  state.employees = Array.from(empMap.values()).filter(
    (emp) => Object.keys(emp.sectors).length > 0 && !emp.isInvited && emp.status !== "Čaka na odobritev zaposlenega"
  );
}

// Helpers & Notifications
function showToast(message, type = "success") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.style.cssText = "position: fixed; bottom: 24px; right: 24px; z-index: 9999; display: flex; flex-direction: column; gap: 8px; pointer-events: none;";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `dashboard-toast toast-${type}`;
  toast.style.cssText = `
    background: #1e293b;
    color: #ffffff;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.25);
    display: flex;
    align-items: center;
    gap: 8px;
    border-left: 4px solid ${type === "error" ? "#ef4444" : "#10b981"};
    pointer-events: auto;
    transition: all 200ms ease;
  `;

  const icon = type === "error" ? "⚠️" : "✓";
  toast.innerHTML = `<span style="color: ${type === "error" ? "#ef4444" : "#10b981"}; font-weight: bold;">${icon}</span> <span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(6px)";
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 200);
  }, 3500);
}
window.showToast = showToast;
window.showNotification = showToast;
const showNotification = showToast;


function formatSectorCount(count) {
  if (count === 1) return "1 sektor";
  if (count === 2) return "2 sektorja";
  if (count === 3 || count === 4) return `${count} sektorji`;
  return `${count} sektorjev`;
}

function formatEmployeeCount(count) {
  if (count === 1) return "1 zaposlen";
  if (count === 2) return "2 zaposlena";
  if (count === 3 || count === 4) return `${count} zaposleni`;
  return `${count} zaposlenih`;
}

// --- Slovenski prazniki in nedelje ---
function getEasterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function formatUtcDateString(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const slovenianHolidaysCache = new Map();

function getSlovenianHolidays(year) {
  if (slovenianHolidaysCache.has(year)) {
    return slovenianHolidaysCache.get(year);
  }

  const holidays = new Map();

  // Fiksni zakonsko dela prosti dnevi v RS
  holidays.set(`${year}-01-01`, "Novo leto");
  holidays.set(`${year}-01-02`, "Novo leto");
  holidays.set(`${year}-02-08`, "Prešernov dan");
  holidays.set(`${year}-04-27`, "Dan upora proti okupatorju");
  holidays.set(`${year}-05-01`, "Praznik dela");
  holidays.set(`${year}-05-02`, "Praznik dela");
  holidays.set(`${year}-06-25`, "Dan državnosti");
  holidays.set(`${year}-08-15`, "Marijino vnebovzetje");
  holidays.set(`${year}-10-31`, "Dan reformacije");
  holidays.set(`${year}-11-01`, "Dan spomina na mrtve");
  holidays.set(`${year}-12-25`, "Božič");
  holidays.set(`${year}-12-26`, "Dan samostojnosti in enotnosti");

  // Premakljivi dela prosti dnevi v RS
  const easter = getEasterSunday(year);
  const easterMonday = new Date(easter.getTime() + 86400000);
  const pentecost = new Date(easter.getTime() + 49 * 86400000);

  holidays.set(formatUtcDateString(easter), "Velika noč");
  holidays.set(formatUtcDateString(easterMonday), "Velikonočni ponedeljek");
  holidays.set(formatUtcDateString(pentecost), "Binkošti");

  slovenianHolidaysCache.set(year, holidays);
  return holidays;
}

function getSlovenianHolidayName(dateStr) {
  if (!dateStr) return null;
  const cleanDate = dateStr.slice(0, 10);
  const year = parseInt(cleanDate.slice(0, 4), 10);
  if (isNaN(year)) return null;
  const holidays = getSlovenianHolidays(year);
  return holidays.get(cleanDate) || null;
}

function isSunday(dateStr) {
  if (!dateStr) return false;
  const cleanDate = dateStr.slice(0, 10);
  const parts = cleanDate.split("-").map(Number);
  if (parts.length !== 3) return false;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.getDay() === 0;
}

function formatSundayCount(count) {
  if (count === 1) return "1 nedelja";
  if (count === 2) return "2 nedelji";
  if (count === 3 || count === 4) return `${count} nedelje`;
  return `${count} nedelj`;
}

function formatHolidayCount(count) {
  if (count === 1) return "1 praznik";
  if (count === 2) return "2 praznika";
  if (count === 3 || count === 4) return `${count} prazniki`;
  return `${count} praznikov`;
}

// --- Izračun tedenskih nadur ---
function getMondayOfWeekKey(dateStr) {
  const parts = dateStr.slice(0, 10).split("-").map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const day = (dt.getDay() + 6) % 7; // Monday = 0, Sunday = 6
  const mon = new Date(dt);
  mon.setDate(dt.getDate() - day);
  const my = mon.getFullYear();
  const mm = String(mon.getMonth() + 1).padStart(2, "0");
  const md = String(mon.getDate()).padStart(2, "0");
  return `${my}-${mm}-${md}`;
}

// --- Mesečna norma delovnih ur in nadure po slovenski zakonodaji ---
// Norma se določa glede na koledarske delovne dni (PON-PET brez praznikov):
// - polni delovni čas (40h/teden): 8 ur / delovni dan
// - polovični delovni čas (20h/teden): 4 ure / delovni dan
function getMonthlyWorkNorm(year, monthIndex, workType = "full_time") {
  const dailyHours = workType === "part_time" ? 4 : 8;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  let workingDaysCount = 0;
  let holidaysOnWorkdays = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const dayDate = new Date(year, monthIndex, d);
    const dayOfWeek = dayDate.getDay();
    const isMonFri = dayOfWeek >= 1 && dayOfWeek <= 5;
    const dateStr = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const isHoliday = Boolean(getSlovenianHolidayName(dateStr));

    if (isMonFri) {
      if (isHoliday) {
        holidaysOnWorkdays++;
      } else {
        workingDaysCount++;
      }
    }
  }

  const requiredHours = workingDaysCount * dailyHours;
  return {
    workingDaysCount,
    holidaysOnWorkdays,
    dailyHours,
    requiredHours,
  };
}

function calculateEmployeeMonthlyOvertime(empMonthLogs, monthlyRequiredHours) {
  const sortedLogs = empMonthLogs.slice().sort((a, b) => {
    const cmp = (a.date || "").localeCompare(b.date || "");
    if (cmp !== 0) return cmp;
    return (a.startTime || "").localeCompare(b.startTime || "");
  });

  const logOvertimeMap = new Map();
  let cumulativeHours = 0;

  for (const log of sortedLogs) {
    const prev = cumulativeHours;
    const logH = Number(log.hours) || 0;
    cumulativeHours += logH;

    let ot = 0;
    if (cumulativeHours <= monthlyRequiredHours) {
      ot = 0;
    } else if (prev < monthlyRequiredHours) {
      ot = cumulativeHours - monthlyRequiredHours;
    } else {
      ot = logH;
    }
    logOvertimeMap.set(log.id, Math.round(ot * 100) / 100);
  }

  return logOvertimeMap;
}

function activeMonth() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthStr = String(month + 1).padStart(2, "0");
  return {
    key: `${year}-${monthStr}`,
    label: `${SLO_MONTH_NAMES[month]} ${year}`,
    year,
    month,
  };
}

function sectorById(id) {
  return state.sectors.find((sector) => sector.id === id);
}

function sectorName(id) {
  return sectorById(id)?.name ?? "Brez sektorja";
}

function generateSectorCode() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";
  const existingCodes = new Set(state.sectors.map((s) => s.code));

  let code = "";
  let attempts = 0;
  do {
    const l1 = letters[Math.floor(Math.random() * letters.length)];
    const l2 = letters[Math.floor(Math.random() * letters.length)];
    const d1 = digits[Math.floor(Math.random() * digits.length)];
    const d2 = digits[Math.floor(Math.random() * digits.length)];
    const d3 = digits[Math.floor(Math.random() * digits.length)];
    const d4 = digits[Math.floor(Math.random() * digits.length)];
    code = `${l1}${l2}${d1}${d2}${d3}${d4}`;
    attempts++;
    if (attempts > 10000) break;
  } while (existingCodes.has(code));

  return code;
}

function initials(name) {
  if (!name) return "--";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function employeeMonth(employee, specificSectorId = null, specificMonthKey = null) {
  const monthKey = specificMonthKey || activeMonth().key;
  if (specificSectorId && employee.sectors?.[specificSectorId]) {
    const sec = employee.sectors[specificSectorId];
    const secJoined = sec.joinedMonth || employee.joinedMonth || "2000-01";
    const isJoined = monthKey >= secJoined;
    const hours = sec.hours?.[monthKey] ?? 0;
    const travelExpenses = sec.travelExpenses?.[monthKey] ?? 0;
    const baseEarnings = sec.isFixed
      ? (isJoined ? ((Number(sec.netSalary) || 0) + travelExpenses) : (hours > 0 ? (hours * (sec.rate || 0) + travelExpenses) : travelExpenses))
      : (sec.isProject && Number(sec.netSalary) > 0 && !sec.hours?.[monthKey]
        ? (isJoined ? (Number(sec.netSalary) + travelExpenses) : travelExpenses)
        : (hours * (sec.rate || 0) + travelExpenses));
    const earnings = sec.earnings?.[monthKey] !== undefined ? sec.earnings[monthKey] : baseEarnings;
    const paid = sec.paid?.[monthKey] ?? ((hours === 0 && travelExpenses === 0 && (!sec.isFixed || !isJoined)) ? true : false);
    return {
      hours,
      travelExpenses,
      earnings,
      paid,
      rate: sec.rate || 0,
      isFixed: sec.isFixed,
      isProject: sec.isProject,
      type: sec.type || "hourly",
      netSalary: sec.netSalary,
    };
  }

  const hours = employee.hours?.[monthKey] ?? 0;
  const travelExpenses = employee.travelExpenses?.[monthKey] ?? 0;
  const sectorList = Object.values(employee.sectors || {});

  let earnings = 0;
  let totalUnpaid = 0;
  let allPaid = true;
  if (sectorList.length > 0) {
    earnings = sectorList.reduce((sum, sec) => {
      const secJoined = sec.joinedMonth || employee.joinedMonth || "2000-01";
      const isJoined = monthKey >= secJoined;
      const sHours = sec.hours?.[monthKey] || 0;
      const sTravel = sec.travelExpenses?.[monthKey] || 0;
      const baseSecEarnings = sec.isFixed
        ? (isJoined ? ((Number(sec.netSalary) || 0) + sTravel) : (sHours > 0 ? (sHours * (sec.rate || 0) + sTravel) : sTravel))
        : (sec.isProject && Number(sec.netSalary) > 0 && sHours === 0
          ? (isJoined ? (Number(sec.netSalary) + sTravel) : sTravel)
          : (sHours * (sec.rate || 0) + sTravel));
      const sEarnings = sec.earnings?.[monthKey] ?? baseSecEarnings;
      const { unpaid: secUnpaid, isPaid: sPaid } = getEmployeeSectorUnpaid(
        employee,
        sec,
        monthKey,
        sEarnings,
        sHours,
        sTravel,
        isJoined
      );
      totalUnpaid += secUnpaid;
      if (!sPaid && sEarnings > 0) allPaid = false;
      return sum + sEarnings;
    }, 0);
  } else {
    const empLogs = (state.rawLogs || []).filter((l) => l.userId === employee.id && l.date.startsWith(monthKey));
    earnings = employee.earnings?.[monthKey] ?? (hours * (sectorList[0]?.rate || 0) + travelExpenses);
    if (empLogs.length > 0) {
      totalUnpaid = Math.round(empLogs.filter((l) => !l.isPaid).reduce((sum, l) => sum + (Number(l.earnings) || 0), 0) * 100) / 100;
      allPaid = totalUnpaid === 0;
    } else {
      allPaid = employee.paid?.[monthKey] ?? ((hours === 0 && travelExpenses === 0) ? true : false);
      totalUnpaid = allPaid ? 0 : earnings;
    }
  }

  if (sectorList.length === 0 && employee.paid?.[monthKey] !== undefined) {
    allPaid = Boolean(employee.paid[monthKey]);
    totalUnpaid = allPaid ? 0 : earnings;
  }

  const defaultRate = sectorList.length > 0 ? (sectorList[0].rate || 0) : 0;
  const isFixed = sectorList.length > 0 && sectorList.every((s) => s.isFixed);
  const isProject = sectorList.length > 0 && sectorList.every((s) => s.isProject);
  const rates = sectorList.map((s) => ({
    sectorName: s.sectorName,
    rate: s.rate || 0,
    isFixed: s.isFixed,
    isProject: s.isProject,
    type: s.type || "hourly",
    netSalary: s.netSalary || 0,
  }));

  return { hours, travelExpenses, earnings, unpaid: totalUnpaid, paid: allPaid, rate: defaultRate, rates, isFixed, isProject };
}

function formatHourlyRate(month, employee) {
  if (month.isFixed) {
    const fixedAmount = month.netSalary || (month.rates?.[0]?.netSalary) || 0;
    const amountText = fixedAmount > 0 ? ` (${currency.format(fixedAmount)})` : "";
    return `<span class="pay-type-badge pay-type-fixed" style="font-size: 11px; padding: 2px 7px;">💼 Fiksna${amountText}</span>`;
  }
  if (month.isProject) {
    return `<span class="pay-type-badge pay-type-project" style="font-size: 11px; padding: 2px 7px;">🚀 Projekt</span>`;
  }
  if (month.rates && month.rates.length > 1) {
    return month.rates
      .map((r) => {
        if (r.isFixed) {
          const amt = r.netSalary > 0 ? ` (${currency.format(r.netSalary)})` : "";
          return `${escapeHtml(r.sectorName)}: Fiksna${amt}`;
        }
        if (r.isProject) {
          const amt = r.netSalary > 0 ? ` (${currency.format(r.netSalary)})` : (r.rate > 0 ? ` (${currency.format(r.rate)}/h)` : "");
          return `${escapeHtml(r.sectorName)}: Projekt${amt}`;
        }
        return `${escapeHtml(r.sectorName)}: ${r.rate > 0 ? `${currency.format(r.rate)}/h` : "-"}`;
      })
      .join("<br/>");
  }
  return month.rate > 0 ? `${currency.format(month.rate)}/h` : `<span style="color: var(--muted);">-</span>`;
}

function getEmployeeSectorUnpaid(employee, sec, monthKey, earnings, hours, travel, isJoined) {
  const secLogs = (state.rawLogs || []).filter(
    (l) => l.userId === employee.id && l.sectorId === sec.sectorId && l.date.startsWith(monthKey)
  );
  if (secLogs.length > 0 && !sec.isFixed) {
    const unpaid = secLogs.filter((l) => !l.isPaid).reduce((sum, l) => sum + (Number(l.earnings) || 0), 0);
    const rounded = Math.round(unpaid * 100) / 100;
    return { unpaid: rounded, isPaid: rounded === 0 };
  }
  if (sec.paid?.[monthKey] !== undefined) {
    const isPaid = Boolean(sec.paid[monthKey]);
    return { unpaid: isPaid ? 0 : Math.max(0, Number(earnings) || 0), isPaid };
  }
  const isPaid = (hours === 0 && travel === 0 && (!sec.isFixed || !isJoined)) ? true : false;
  return { unpaid: isPaid ? 0 : Math.max(0, Number(earnings) || 0), isPaid };
}

function currentTotals() {
  return state.employees.reduce(
    (totals, employee) => {
      const month = employeeMonth(employee);
      totals.hours += month.hours;
      totals.travelExpenses += month.travelExpenses;
      totals.earnings += month.earnings;
      totals.unpaid += month.unpaid ?? (month.paid ? 0 : month.earnings);
      return totals;
    },
    { hours: 0, travelExpenses: 0, earnings: 0, unpaid: 0 }
  );
}

// Annual totals calculation (letna raven za izbrano leto - vseh 12 mesecev)
function getAnnualTotals(year) {
  const targetYear = String(year || activeMonth().year);
  let totalHours = 0;
  let totalEarnings = 0;
  let totalUnpaid = 0;
  let totalTravel = 0;
  const activeEmployeeIds = new Set();

  // All 12 months in targetYear (januar - december)
  const all12Months = Array.from({ length: 12 }, (_, i) => `${targetYear}-${String(i + 1).padStart(2, "0")}`);
  const activeMonthsWithData = new Set();

  all12Months.forEach((mKey) => {
    state.employees.forEach((emp) => {
      const m = employeeMonth(emp, null, mKey);
      totalHours += m.hours;
      totalTravel += m.travelExpenses;
      totalEarnings += m.earnings;
      totalUnpaid += m.unpaid ?? (!m.paid && m.earnings > 0 ? m.earnings : 0);
      if (m.hours > 0 || m.earnings > 0) {
        activeEmployeeIds.add(emp.id);
        activeMonthsWithData.add(mKey);
      }
    });
  });

  return {
    year: targetYear,
    hours: totalHours,
    travelExpenses: totalTravel,
    earnings: totalEarnings,
    unpaid: totalUnpaid,
    monthsCount: activeMonthsWithData.size || 12,
    employeesCount: state.employees.filter((e) => !e.isDisconnected && !e.isResigned && !e.isDismissed && !e.isInvited).length,
    activeEmployeesCount: activeEmployeeIds.size,
    activeMonths: all12Months,
  };
}

function getOverviewScheduleViewMode() {
  return localStorage.getItem("4p_overview_schedule_mode") || "workweek";
}

function saveOverviewScheduleSetting(mode) {
  localStorage.setItem("4p_overview_schedule_mode", mode);
  const schedModeSelect = $("#settingOverviewScheduleMode");
  if (schedModeSelect) schedModeSelect.value = mode;
  setOverviewScheduleViewMode(mode, false);
}

window.setOverviewScheduleViewMode = function (mode, saveToStorage = true) {
  if (saveToStorage) {
    localStorage.setItem("4p_overview_schedule_mode", mode);
    const schedModeSelect = $("#settingOverviewScheduleMode");
    if (schedModeSelect) schedModeSelect.value = mode;
  }
  const btnWorkweek = $("#overviewSchedBtnWorkweek");
  const btn7Days = $("#overviewSchedBtnRolling7") || $("#overviewSchedBtn7Days");
  if (btnWorkweek) btnWorkweek.classList.toggle("active", mode === "workweek");
  if (btn7Days) btn7Days.classList.toggle("active", mode === "rolling_7");
  renderOverviewSchedule();
};

function renderOverviewSchedule() {
  let container = $("#overviewScheduleGrid");
  if (!container) {
    const parent = $("#overviewScheduleContainer");
    if (parent) {
      container = document.createElement("div");
      container.id = "overviewScheduleGrid";
      container.className = "overview-sched-grid";
      parent.appendChild(container);
    } else {
      return;
    }
  }

  if (typeof initDefaultScheduleShifts === "function") {
    initDefaultScheduleShifts();
  }

  const mode = getOverviewScheduleViewMode();
  const btnWorkweek = $("#overviewSchedBtnWorkweek");
  const btn7Days = $("#overviewSchedBtnRolling7") || $("#overviewSchedBtn7Days");
  if (btnWorkweek) btnWorkweek.classList.toggle("active", mode === "workweek");
  if (btn7Days) btn7Days.classList.toggle("active", mode === "rolling_7");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const days = [];
  let periodLabel = "";
  let subtitle = "";

  if (mode === "rolling_7") {
    // 7 dni od danes naprej
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push(d);
    }
    const dStart = days[0];
    const dEnd = days[days.length - 1];
    periodLabel = `${dStart.getDate()}. ${SLO_MONTH_NAMES[dStart.getMonth()].slice(0, 3)} – ${dEnd.getDate()}. ${SLO_MONTH_NAMES[dEnd.getMonth()].slice(0, 3)} ${dEnd.getFullYear()}`;
    subtitle = "7 dni od današnjega dneva naprej";
  } else {
    // Tedenski (ponedeljek – nedelja)
    const dayOfWeek = (today.getDay() + 6) % 7; // Monday = 0, Sunday = 6
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek);
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push(d);
    }
    const dMon = days[0];
    const dSun = days[6];
    periodLabel = `${dMon.getDate()}. ${SLO_MONTH_NAMES[dMon.getMonth()].slice(0, 3)} – ${dSun.getDate()}. ${SLO_MONTH_NAMES[dSun.getMonth()].slice(0, 3)} ${dSun.getFullYear()}`;
    subtitle = "Aktualni teden (ponedeljek – nedelja)";
  }

  const periodLabelEl = $("#overviewSchedulePeriodLabel");
  if (periodLabelEl) periodLabelEl.textContent = periodLabel;
  const subtitleEl = $("#overviewScheduleSubtitle");
  if (subtitleEl) subtitleEl.textContent = subtitle;

  // Group shifts and open shifts
  const shifts = state.scheduleShifts || [];
  const shiftsByDate = new Map();
  shifts.forEach((s) => {
    if (!shiftsByDate.has(s.date)) shiftsByDate.set(s.date, []);
    shiftsByDate.get(s.date).push(s);
  });

  const enrichedOpenShifts = typeof getEnrichedOpenShifts === "function" ? getEnrichedOpenShifts() : [];

  // Group external events if available and enabled
  const extEventsByDate = new Map();
  if (state.showExternalEvents !== false && Array.isArray(state.externalEvents)) {
    state.externalEvents.forEach((ev) => {
      const evDate = ev.date || (ev.start_time ? ev.start_time.slice(0, 10) : "");
      if (evDate) {
        if (!extEventsByDate.has(evDate)) extEventsByDate.set(evDate, []);
        extEventsByDate.get(evDate).push(ev);
      }
    });
  }

  // Adjust grid columns based on days count
  container.style.gridTemplateColumns = `repeat(${days.length}, minmax(0, 1fr))`;

  container.innerHTML = days
    .map((dayDate) => {
      const y = dayDate.getFullYear();
      const m = String(dayDate.getMonth() + 1).padStart(2, "0");
      const d = String(dayDate.getDate()).padStart(2, "0");
      const dateStr = `${y}-${m}-${d}`;
      const isToday = dateStr === todayStr;

      const dayIdx = (dayDate.getDay() + 6) % 7;
      const dayName = SLO_DAY_HEADERS[dayIdx] || "";
      const holidayName = typeof getSlovenianHolidayName === "function" ? getSlovenianHolidayName(dateStr) : "";

      const dayShifts = shiftsByDate.get(dateStr) || [];
      const openShiftsForDay = enrichedOpenShifts.filter((os) => os.date === dateStr);
      const dayExtEvents = extEventsByDate.get(dateStr) || [];

      const regularDayShifts = typeof isShiftFromOpenShift === "function"
        ? dayShifts.filter((s) => !isShiftFromOpenShift(s, openShiftsForDay))
        : dayShifts;

      const totalDayHours =
        regularDayShifts.reduce((sum, s) => sum + (Number(s.hours) || 0), 0) +
        openShiftsForDay.reduce((sum, os) => sum + ((os.signups ? os.signups.length : 0) * (Number(os.hours) || 0)), 0);

      // Render regular shifts
      const shiftsChips = regularDayShifts.map((s) => {
        const color = s.color || "#56829d";
        return `
          <div class="overview-sched-shift-chip" style="border: 1px solid ${color};" onclick="event.stopPropagation(); openShiftModal('${s.id}')" title="${escapeHtml(s.userName || 'Zaposleni')} · ${escapeHtml(s.sectorName || '')} (${s.startTime} - ${s.endTime})">
            <div>
              <strong style="font-size: 11px; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block;">${escapeHtml(s.userName || 'Izmena')}</strong>
              <div style="font-size: 9.5px; color: var(--muted); font-weight: 600; margin-top: 1px;">🕒 ${s.startTime}–${s.endTime}</div>
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-top: 3px; font-size: 10px; color: var(--muted);">
              <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(s.sectorName || '')}</span>
              <span style="font-size: 9.5px; font-weight: 700; color: ${color};">${number.format(s.hours)}h</span>
            </div>
          </div>
        `;
      }).join("");

      // Render open shifts
      const openShiftsChips = openShiftsForDay.map((os) => {
        const color = os.color || "#f59e0b";
        const signupsCount = os.signups ? os.signups.length : 0;
        const isFull = signupsCount >= os.requiredSpots;
        return `
          <div class="overview-sched-shift-chip" style="border: 1px ${isFull ? 'solid #10b981' : 'dashed ' + color}; background: ${isFull ? '#ecfdf5' : 'rgba(245, 158, 11, 0.08)'};" onclick="event.stopPropagation(); openOpenShiftDetailsModal('${os.id}')" title="Odprta izmena: ${escapeHtml(os.sectorName || '')} (${signupsCount}/${os.requiredSpots})">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
              <span style="font-size: 10px; font-weight: 800; color: ${isFull ? '#10b981' : color}; text-transform: uppercase;">Odprta</span>
              <span style="font-size: 9.5px; font-weight: 700; padding: 1px 4px; border-radius: 4px; background: ${isFull ? '#dcfce7; color: #15803d;' : '#fef3c7; color: #b45309;'}">${signupsCount}/${os.requiredSpots}</span>
            </div>
            <div style="font-size: 10.5px; font-weight: 700; color: var(--ink); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(os.sectorName || '')}</div>
            <div style="font-size: 9.5px; color: var(--muted); margin-top: 1px; font-weight: 600;">🕒 ${os.startTime}–${os.endTime} (${number.format(os.hours)}h)</div>
          </div>
        `;
      }).join("");

      // Render external events
      const extChips = dayExtEvents.slice(0, 2).map((ev) => `
        <div style="background: rgba(66, 133, 244, 0.09); border: 1px solid rgba(66, 133, 244, 0.25); border-radius: 5px; padding: 3px 5px; font-size: 10px; color: #1e40af; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(ev.title || 'Koledar')}">
          📅 ${escapeHtml(ev.title || 'Dogodek')}
        </div>
      `).join("");

      const hasContent = regularDayShifts.length > 0 || openShiftsForDay.length > 0 || dayExtEvents.length > 0;

      return `
        <div class="overview-sched-day ${isToday ? "is-today" : ""} ${holidayName ? "is-holiday" : ""}" onclick="openDayDetailsModal('${dateStr}')" title="Kliknite za podroben pregled dneva">
          <div class="overview-sched-day-header">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 11px; font-weight: 800; color: ${isToday ? 'var(--primary)' : 'var(--muted)'}; text-transform: uppercase;">${dayName}</span>
              ${isToday ? `<span class="today-indicator-pill" style="font-size: 9px; padding: 1px 5px;">Danes</span>` : ""}
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
              <span style="font-size: 13px; font-weight: 800; color: var(--ink);">${dayDate.getDate()}. ${SLO_MONTH_NAMES[dayDate.getMonth()].slice(0, 3)}</span>
              ${totalDayHours > 0 ? `<span class="cal-week-hours-badge" style="font-size: 10px; padding: 1px 5px;">${number.format(totalDayHours)}h</span>` : ""}
            </div>
            ${holidayName ? `<div class="cal-holiday-badge" style="font-size: 9.5px; padding: 1px 4px; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(holidayName)}">🏛 ${escapeHtml(holidayName)}</div>` : ""}
          </div>
          <div class="overview-sched-day-body">
            ${hasContent ? (shiftsChips + openShiftsChips + extChips) : `<div class="overview-sched-empty-day">Brez izmen</div>`}
          </div>
        </div>
      `;
    })
    .join("");
}

// Strict calculation: each sector only receives the hours and earnings belonging strictly to it!
function sectorStats(sectorId) {
  const monthKey = activeMonth().key;
  let count = 0;
  let totalHours = 0;
  let totalTravel = 0;
  let totalEarnings = 0;
  let totalUnpaid = 0;
  let paidEmployeesCount = 0;

  const sectorEmployees = state.employees.filter((employee) => Boolean(employee.sectors?.[sectorId]));
  count = sectorEmployees.length;

  sectorEmployees.forEach((employee) => {
    const sec = employee.sectors[sectorId];
    const secJoined = sec.joinedMonth || employee.joinedMonth || "2000-01";
    const isJoined = monthKey >= secJoined;
    const hours = sec.hours?.[monthKey] ?? 0;
    const travel = sec.travelExpenses?.[monthKey] ?? 0;
    const baseEarnings = sec.isFixed
      ? (isJoined ? ((Number(sec.netSalary) || 0) + travel) : (hours > 0 ? (hours * (sec.rate || 0) + travel) : travel))
      : (sec.isProject && Number(sec.netSalary) > 0 && hours === 0
        ? (isJoined ? (Number(sec.netSalary) + travel) : travel)
        : (hours * (sec.rate || 0) + travel));
    const earnings = sec.earnings?.[monthKey] ?? baseEarnings;

    // Calculate whether this employee's work in this sector is paid
    const secLogs = state.rawLogs.filter(
      (l) => l.userId === employee.id && l.sectorId === sectorId && l.date.startsWith(monthKey)
    );
    let isPaid = false;
    let empSectorUnpaid = 0;
    if (secLogs.length > 0 && !sec.isFixed) {
      empSectorUnpaid = secLogs.filter((l) => !l.isPaid).reduce((sum, l) => sum + (Number(l.earnings) || 0), 0);
      isPaid = empSectorUnpaid === 0;
    } else if (sec.paid?.[monthKey] === true) {
      isPaid = true;
      empSectorUnpaid = 0;
    } else if (sec.paid?.[monthKey] === false) {
      isPaid = false;
      empSectorUnpaid = earnings;
    } else {
      isPaid = sec.paid?.[monthKey] ?? ((hours === 0 && travel === 0 && (!sec.isFixed || !isJoined)) ? true : false);
      empSectorUnpaid = isPaid ? 0 : earnings;
    }

    totalHours += hours;
    totalTravel += travel;
    totalEarnings += earnings;
    totalUnpaid += empSectorUnpaid;
    if (isPaid) {
      paidEmployeesCount += 1;
    }
  });

  const paidPercentage = count > 0 ? Math.round((paidEmployeesCount / count) * 100) : 100;

  return {
    employees: count,
    paidEmployees: paidEmployeesCount,
    paidPercentage,
    hours: totalHours,
    travelExpenses: totalTravel,
    earnings: totalEarnings,
    unpaid: totalUnpaid,
  };
}

// Annual sector stats calculation (letna raven za izbrani sektor in leto)
function annualSectorStats(sectorId, year) {
  const targetYear = String(year || activeMonth().year);
  let totalHours = 0;
  let totalTravel = 0;
  let totalEarnings = 0;
  let totalUnpaid = 0;
  let paidEmployeesCount = 0;

  const sectorEmployees = state.employees.filter((employee) => Boolean(employee.sectors?.[sectorId]));
  const count = sectorEmployees.length;

  const all12Months = Array.from({ length: 12 }, (_, i) => `${targetYear}-${String(i + 1).padStart(2, "0")}`);

  sectorEmployees.forEach((employee) => {
    const sec = employee.sectors[sectorId];
    let empSecUnpaid = 0;

    all12Months.forEach((mKey) => {
      const secJoined = sec.joinedMonth || employee.joinedMonth || "2000-01";
      const isJoined = mKey >= secJoined;
      const hours = sec.hours?.[mKey] ?? 0;
      const travel = sec.travelExpenses?.[mKey] ?? 0;
      const baseEarnings = sec.isFixed
        ? (isJoined ? ((Number(sec.netSalary) || 0) + travel) : (hours > 0 ? (hours * (sec.rate || 0) + travel) : travel))
        : (sec.isProject && Number(sec.netSalary) > 0 && hours === 0
          ? (isJoined ? (Number(sec.netSalary) + travel) : travel)
          : (hours * (sec.rate || 0) + travel));
      const earnings = sec.earnings?.[mKey] ?? baseEarnings;

      const { unpaid: secUnpaidAmt, isPaid } = getEmployeeSectorUnpaid(
        employee,
        sec,
        mKey,
        earnings,
        hours,
        travel,
        isJoined
      );

      totalHours += hours;
      totalTravel += travel;
      totalEarnings += earnings;
      if (!isPaid && secUnpaidAmt > 0) {
        empSecUnpaid += secUnpaidAmt;
        totalUnpaid += secUnpaidAmt;
      }
    });

    if (empSecUnpaid === 0) {
      paidEmployeesCount += 1;
    }
  });

  const paidPercentage = count > 0 ? Math.round((paidEmployeesCount / count) * 100) : 100;

  return {
    employees: count,
    paidEmployees: paidEmployeesCount,
    paidPercentage,
    hours: totalHours,
    travelExpenses: totalTravel,
    earnings: totalEarnings,
    unpaid: totalUnpaid,
  };
}

function paidChip(paid) {
  return `<span class="chip ${paid ? "" : "warning"}">${paid ? "Izplačano" : "Ni izplačano"}</span>`;
}

function sectorBadgeHTML(sector, showCode = false) {
  if (!sector) return `<span class="chip neutral">Brez sektorja</span>`;
  const color = sector.color || "#56829d";
  const name = sector.name || sector.sectorName || "Sektor";
  const code = sector.code || sector.sectorCode || "";
  return `
    <span class="sector-code-badge" style="background-color: ${color}15; color: ${color}; border: 1px solid ${color}35;">
      <span class="sector-color-dot" style="background-color: ${color};"></span>
      ${escapeHtml(name)}${showCode && code ? ` · ${code}` : ""}
    </span>
  `;
}

function renderEmployeeSectorsList(employeeSectors, showCode = false) {
  if (!employeeSectors || employeeSectors.length === 0) {
    return `<span class="chip neutral">Brez sektorja</span>`;
  }
  return `
    <div class="employee-sectors-flow">
      ${employeeSectors.map((sector) => sectorBadgeHTML(sector, showCode)).join("")}
    </div>
  `;
}

function getEmployeePaymentSetupStatus(employee) {
  if (!employee) {
    return {
      allConfigured: false,
      configuredCount: 0,
      totalCount: 0,
      missingSectors: [],
      configuredSectors: [],
      hasSectors: false,
    };
  }

  const sectors = getEmployeeAssignedSectors(employee);
  if (sectors.length === 0) {
    return {
      allConfigured: false,
      configuredCount: 0,
      totalCount: 0,
      missingSectors: [],
      configuredSectors: [],
      hasSectors: false,
    };
  }

  const configuredSectors = [];
  const missingSectors = [];

  sectors.forEach((sec) => {
    const isConfigured = Boolean(
      sec.hasConfiguredPayment ||
      Number(sec.rate) > 0 ||
      sec.isFixed ||
      sec.isProject ||
      Number(sec.netSalary) > 0 ||
      (Array.isArray(state.incomeSources) && state.incomeSources.some((src) =>
        src.user_id === employee.id && (
          src.workplace_id === sec.sectorId ||
          src.workplaceId === sec.sectorId ||
          (sec.sectorCode && src.join_code === sec.sectorCode)
        )
      )) ||
      (Array.isArray(state.approvedRequests) && state.approvedRequests.some((r) =>
        r.user_id === employee.id && r.workplace_id === sec.sectorId && (
          Boolean(r.salary_type) || Number(r.hourly_rate) > 0 || (Array.isArray(r.rate_history) && r.rate_history.length > 0)
        )
      ))
    );

    if (isConfigured) {
      configuredSectors.push(sec);
    } else {
      missingSectors.push(sec);
    }
  });

  return {
    allConfigured: missingSectors.length === 0 && configuredSectors.length > 0,
    configuredCount: configuredSectors.length,
    totalCount: sectors.length,
    missingSectors,
    configuredSectors,
    hasSectors: true,
  };
}

function renderPaymentStatusIndicator(employee) {
  const status = getEmployeePaymentSetupStatus(employee);
  const safe = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])));

  if (status.allConfigured) {
    const configuredNames = status.configuredSectors.map((s) => s.sectorName || s.name || "Sektor").join(", ");
    return `
      <span class="pay-setup-indicator is-configured" onclick="event.stopPropagation();" aria-label="Način izplačila določen" style="display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 50%; background: #dcfce7; color: #15803d; border: 1.5px solid #86efac; flex-shrink: 0; cursor: help; vertical-align: middle;">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display: block;">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <div class="pay-tooltip-box">
          <div class="pay-tooltip-title text-success">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Način izplačila določen
          </div>
          <div class="pay-tooltip-desc">
            Delavec je v aplikaciji določil način izplačila za vse sektorje (${status.configuredCount}/${status.totalCount})${configuredNames ? `: <b>${safe(configuredNames)}</b>` : ""}.
          </div>
        </div>
      </span>
    `;
  }

  const missingNames = status.missingSectors.map((s) => s.sectorName || s.name || "Sektor").join(", ");
  const desc = status.hasSectors
    ? `Delavec v aplikaciji še ni določil načina izplačila za vse dodeljene sektorje (${status.configuredCount}/${status.totalCount}).<br><span style="color: #fca5a5; font-weight: 600;">Manjka za sektorje:</span> ${safe(missingNames)}.`
    : `Delavec še nima dodeljenih sektorjev ali še ni določil načina izplačila.`;

  return `
    <span class="pay-setup-indicator is-missing" onclick="event.stopPropagation();" aria-label="Način izplačila ni nastavljen" style="display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 50%; background: #fee2e2; color: #dc2626; border: 1.5px solid #fca5a5; flex-shrink: 0; cursor: help; vertical-align: middle;">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display: block;">
        <line x1="12" y1="5" x2="12" y2="13"></line>
        <circle cx="12" cy="18" r="1.5" fill="currentColor"></circle>
      </svg>
      <div class="pay-tooltip-box">
        <div class="pay-tooltip-title text-danger">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          Način izplačila ni nastavljen
        </div>
        <div class="pay-tooltip-desc">
          ${desc}
        </div>
      </div>
    </span>
  `;
}

(function initFloatingPayTooltip() {
  if (typeof document === "undefined") return;
  let tooltipEl = null;
  let activeTrigger = null;

  const ensureTooltip = () => {
    if (!tooltipEl) {
      tooltipEl = document.createElement("div");
      tooltipEl.id = "floatingPayTooltip";
      tooltipEl.className = "floating-pay-tooltip";
      document.body.appendChild(tooltipEl);
    }
    return tooltipEl;
  };

  const positionTooltip = (trigger) => {
    const content = trigger.querySelector(".pay-tooltip-box");
    if (!content) return;
    const el = ensureTooltip();
    el.innerHTML = content.innerHTML;
    el.classList.remove("is-visible");
    el.style.left = "0px";
    el.style.top = "0px";

    const rect = trigger.getBoundingClientRect();
    const tipRect = el.getBoundingClientRect();
    const tipWidth = tipRect.width || 260;
    const tipHeight = tipRect.height || 80;

    let left = rect.left + rect.width / 2 - 20;
    if (left + tipWidth > window.innerWidth - 12) {
      left = window.innerWidth - tipWidth - 12;
    }
    if (left < 12) left = 12;

    // Vedno odpri NAD ikono, razen če zgoraj ni dovolj prostora
    let top = rect.top - tipHeight - 10;
    if (top < 12) {
      top = rect.bottom + 10;
    }

    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
    el.classList.add("is-visible");
  };

  document.addEventListener("mouseover", (e) => {
    const trigger = e.target?.closest?.(".pay-setup-indicator");
    if (!trigger) return;
    activeTrigger = trigger;
    positionTooltip(trigger);
  });

  document.addEventListener("mouseout", (e) => {
    if (!activeTrigger) return;
    const related = e.relatedTarget?.closest?.(".pay-setup-indicator");
    if (related === activeTrigger) return;
    activeTrigger = null;
    if (tooltipEl) tooltipEl.classList.remove("is-visible");
  });

  window.addEventListener("scroll", () => {
    if (tooltipEl) tooltipEl.classList.remove("is-visible");
    activeTrigger = null;
  }, true);
})();

function employeeRow(employee) {
  const month = employeeMonth(employee);
  const employeeSectors = getEmployeeAssignedSectors(employee);
  const initialsText = initials(employee.name);
  const travelDisplay = month.travelExpenses > 0 ? currency.format(month.travelExpenses) : `<span style="color: var(--muted);">-</span>`;
  const payIndicatorHTML = renderPaymentStatusIndicator(employee);

  let statusBadge = "";
  if (employeeSectors.length > 0) {
    const isFixedOnly = employeeSectors.every((s) => s.isFixed);
    if (isFixedOnly) {
      statusBadge = month.paid
        ? `<span class="chip" style="background: rgba(16, 185, 129, 0.12); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3);">Izplačano</span>`
        : `<span class="chip warning" style="background: rgba(239, 68, 68, 0.12); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3);">Ni izplačano</span>`;
    } else {
      statusBadge = paidChip(month.paid);
    }
  } else {
    statusBadge = paidChip(month.paid);
  }

  return `
    <tr>
      <td>
        <div class="employee-cell">
          <span class="avatar">${initialsText}</span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <strong>${escapeHtml(employee.name)}</strong>
            ${payIndicatorHTML}
          </div>
        </div>
      </td>
      <td>${renderEmployeeSectorsList(employeeSectors, false)}</td>
      <td>${number.format(month.hours)} h</td>
      <td>${travelDisplay}</td>
      <td><strong>${currency.format(month.earnings)}</strong></td>
      <td>${statusBadge}</td>
    </tr>
  `;
}

function renderOverview() {
  if (typeof renderResignationNotifications === "function") {
    renderResignationNotifications();
  }
  const monthObj = activeMonth();
  const monthKey = monthObj.key;
  const monthName = SLO_MONTH_NAMES[monthObj.month];

  const sidebarStats = $("#sidebarStats");
  if (sidebarStats) {
    const activeEmpCount = state.employees.filter((e) => !e.isDisconnected && !e.isResigned && !e.isDismissed && !e.isInvited).length;
    sidebarStats.textContent = `${formatSectorCount(state.sectors.length)} · ${formatEmployeeCount(activeEmpCount)}`;
  }

  // Zaposleni, ki so v tem mesecu delali, imajo zaslužek ali so aktivni
  const rows = state.employees
    .map((employee) => ({ employee, month: employeeMonth(employee, null, monthKey) }))
    .filter(({ employee, month }) => month.hours > 0 || month.earnings > 0 || (!employee.isDisconnected && !employee.isInvited))
    .sort((a, b) => (b.month.earnings - a.month.earnings) || a.employee.name.localeCompare(b.employee.name, "sl"));

  let totalHours = 0;
  let totalCost = 0;
  let openTotal = 0;
  let payableCount = 0;
  let paidCount = 0;
  rows.forEach(({ month }) => {
    totalHours += month.hours;
    totalCost += month.earnings;
    if (month.earnings > 0) {
      payableCount += 1;
      const monthUnpaid = month.unpaid ?? (month.paid ? 0 : month.earnings);
      if (monthUnpaid === 0) paidCount += 1;
      else openTotal += monthUnpaid;
    }
  });
  const paidPct = totalCost > 0 ? Math.round(((totalCost - openTotal) / totalCost) * 100) : 0;

  $("#totalHours").textContent = `${number.format(totalHours)} h`;
  $("#totalHoursSub").textContent = `${formatEmployeeCount(rows.filter((r) => r.month.hours > 0).length)} · ${formatSectorCount(state.sectors.length)}`;
  $("#totalEarnings").textContent = currency.format(totalCost);
  $("#totalEarningsSub").textContent = "Zaslužek in potni stroški";
  $("#unpaidTotal").textContent = currency.format(openTotal);
  $("#unpaidTotalSub").textContent = payableCount > 0
    ? `Izplačano ${paidCount} od ${payableCount} ${payableCount === 1 ? "zaposlenega" : "zaposlenih"}`
    : "V tem mesecu še ni zaslužka";
  if ($("#overviewPaidBar")) $("#overviewPaidBar").style.width = `${paidPct}%`;
  if ($("#overviewPayrollTitle")) $("#overviewPayrollTitle").textContent = `Izplačila · ${monthName}`;

  const sectorLine = (employee) => {
    const secs = getEmployeeAssignedSectors(employee);
    const list = secs.length > 0 ? secs : Object.values(employee.sectors || {});
    return list
      .map((s) => `<span class="v2-dot" style="background:${s.color || "#56829d"}"></span>${escapeHtml(s.sectorName || s.name || "Sektor")}`)
      .join(" ");
  };
  const rateLine = (month) => {
    const parts = [];
    if (month.isFixed) parts.push("Fiksna plača");
    else if (month.isProject) parts.push("Projekt");
    else if (month.rates && month.rates.length > 1) parts.push(month.rates.map((r) => (r.rate > 0 ? `${currency.format(r.rate)}/h` : "-")).join(" / "));
    else if (month.rate > 0) parts.push(`${currency.format(month.rate)}/h`);
    if (month.travelExpenses > 0) parts.push(`potni ${currency.format(month.travelExpenses)}`);
    return parts.join(" · ");
  };
  const statusControl = (employee, month) => {
    if (month.earnings <= 0) return `<span class="v2-chip-neutral">Brez zaslužka</span>`;
    return month.paid
      ? `<button type="button" class="v2-chip-paid" title="Klikni za razveljavitev" onclick="event.stopPropagation(); setEmployeeMonthPaid('${employee.id}', false)">✓ Izplačano</button>`
      : `<button type="button" class="v2-pay-btn" onclick="event.stopPropagation(); setEmployeeMonthPaid('${employee.id}', true)">Označi izplačano</button>`;
  };

  const table = $("#overviewTable");
  const foot = $("#overviewTableFoot");
  const mobile = $("#overviewPayrollMobile");
  if (rows.length === 0) {
    if (table) table.innerHTML = `<tr><td colspan="4" class="v2-empty">Ni zaposlenih. Poveži jih s kodo podjetja v sekciji Zaposleni.</td></tr>`;
    if (foot) foot.innerHTML = "";
    if (mobile) mobile.innerHTML = `<p class="v2-empty">Ni zaposlenih.</p>`;
  } else {
    if (table) {
      table.innerHTML = rows.map(({ employee, month }) => `
        <tr class="v2-click" onclick="openEmployeeDetail('${employee.id}')" style="cursor:pointer;">
          <td>
            <div class="v2-person">
              <span class="v2-avatar">${initials(employee.name)}</span>
              <div>
                <div class="v2-person-name">${escapeHtml(employee.name)}</div>
                <div class="v2-person-sub">${sectorLine(employee)}</div>
              </div>
            </div>
          </td>
          <td class="num">${number.format(month.hours)} h</td>
          <td class="num"><div class="v2-amount">${currency.format(month.earnings)}</div><div class="v2-amount-sub">${rateLine(month)}</div></td>
          <td class="num">${statusControl(employee, month)}</td>
        </tr>
      `).join("");
    }
    if (foot) {
      foot.innerHTML = `
        <tr>
          <td>Skupaj</td>
          <td class="num">${number.format(totalHours)} h</td>
          <td class="num">${currency.format(totalCost)}</td>
          <td class="num" style="color: var(--v2-amber);">Odprto ${currency.format(openTotal)}</td>
        </tr>
      `;
    }
    if (mobile) {
      mobile.innerHTML = rows.map(({ employee, month }) => `
        <div class="v2-m-row" onclick="openEmployeeDetail('${employee.id}')">
          <div class="v2-m-top">
            <span class="v2-avatar">${initials(employee.name)}</span>
            <div class="v2-m-main">
              <div class="v2-person-name">${escapeHtml(employee.name)}</div>
              <div class="v2-person-sub">${sectorLine(employee)} · ${number.format(month.hours)} h</div>
            </div>
            <span class="v2-amount">${currency.format(month.earnings)}</span>
          </div>
          <div class="v2-m-actions">${statusControl(employee, month)}</div>
        </div>
      `).join("") + `<div class="v2-m-total"><span>Skupaj · ${number.format(totalHours)} h</span><span>${currency.format(totalCost)}</span></div>`;
    }
  }

  // Po sektorjih (izbrani mesec)
  const sectorList = $("#overviewSectorList");
  if (sectorList) {
    if (state.sectors.length === 0) {
      sectorList.innerHTML = `<p class="v2-small">Ni ustvarjenih sektorjev.</p>`;
    } else {
      const statsList = state.sectors.map((sector) => ({ sector, stats: sectorStats(sector.id) }));
      const maxEarn = Math.max(1, ...statsList.map((x) => x.stats.earnings));
      sectorList.innerHTML = statsList.map(({ sector, stats }) => `
        <div>
          <div class="v2-sector-bar-top"><span>${escapeHtml(sector.name)}</span><span>${currency.format(stats.earnings)}</span></div>
          <div class="v2-bar"><span style="width:${Math.round((stats.earnings / maxEarn) * 100)}%; background:${sector.color || "#56829d"};"></span></div>
          <p class="v2-small">${number.format(stats.hours)} h · ${formatEmployeeCount(stats.employees)}</p>
        </div>
      `).join("");
    }
  }

  renderOverviewToday();
}

// "Danes v službi": izmene z današnjim datumom iz urnika
function renderOverviewToday() {
  const box = $("#overviewTodayList");
  if (!box) return;
  const todayStr = formatLocalDate(new Date());
  const shifts = (state.scheduleShifts || [])
    .filter((s) => s.date === todayStr)
    .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  const absences = typeof getAbsencesForDate === "function" ? getAbsencesForDate(todayStr) : [];
  if (shifts.length === 0 && absences.length === 0) {
    box.innerHTML = `<p class="v2-small">Danes ni načrtovanih izmen.</p>`;
    return;
  }
  const shortTime = (t) => String(t || "").replace(/^0(\d)/, "$1").replace(/:00$/, "");
  box.innerHTML = shifts.map((s) => `
    <div class="v2-today-row"><span><strong>${escapeHtml(s.userName)}</strong> · ${escapeHtml(s.sectorName || "")}</span><span>${shortTime(s.startTime)}–${shortTime(s.endTime)}</span></div>
  `).join("") + absences.map((ab) => `
    <div class="v2-today-row"><span><strong>${escapeHtml(ab.userName)}</strong> · ${escapeHtml(getAbsenceTypeLabel(ab.type))}</span><span>odsoten</span></div>
  `).join("");
}

function renderSectors() {
  const cards = $("#sectorCards");
  if (!cards) return;
  if (state.sectors.length === 0) {
    cards.innerHTML = `<p class="v2-empty" style="grid-column: 1 / -1;">Ni ustvarjenih sektorjev. Klikni <strong>+ Dodaj sektor</strong> zgoraj za prvi sektor.</p>`;
    if ($("#sectorDetailContainer")) $("#sectorDetailContainer").hidden = true;
    return;
  }
  // Če ni izbranega sektorja, pokaži prvega
  if (!state.selectedSectorId || !state.sectors.some((s) => s.id === state.selectedSectorId)) {
    state.selectedSectorId = state.sectors[0].id;
  }
  cards.innerHTML = state.sectors
    .map((sector) => {
      const stats = sectorStats(sector.id);
      const color = sector.color || "#56829d";
      const avgRate = stats.hours > 0 ? (stats.earnings - stats.travelExpenses) / stats.hours : 0;
      const paidPct = stats.earnings > 0 ? Math.round(((stats.earnings - stats.unpaid) / stats.earnings) * 100) : 0;
      const isSel = sector.id === state.selectedSectorId;
      return `
        <button type="button" class="v2-sector-card ${isSel ? "is-selected" : ""}" data-sector-id="${sector.id}" aria-pressed="${isSel}">
          <div class="v2-sector-card-top">
            <span class="v2-sector-name"><span class="v2-dot" style="width:10px;height:10px;background:${color};"></span>${escapeHtml(sector.name)}</span>
            <span class="v2-small">${formatEmployeeCount(stats.employees)}</span>
          </div>
          <p class="v2-sector-amount">${currency.format(stats.earnings)}</p>
          <p class="v2-small">${number.format(stats.hours)} h${avgRate > 0 ? ` · povprečno ${currency.format(avgRate)}/h` : ""}</p>
          <div class="v2-progress"><span style="width:${paidPct}%"></span></div>
          <p class="v2-small">Izplačano ${stats.paidEmployees} od ${stats.employees}${stats.unpaid > 0 ? ` · odprto ${currency.format(stats.unpaid)}` : ""}</p>
        </button>
      `;
    })
    .join("");
  if ($("#sectorDetailContainer")) $("#sectorDetailContainer").hidden = false;
  renderSectorDetail(state.selectedSectorId);
}

window.dismissResignationNotice = function (empId) {
  const employerId = state.currentUser?.id || "anon";
  const emp = (state.employees || []).find((e) => e.id === empId);
  try {
    if (emp) {
      localStorage.setItem(getResignationAckKey(emp), "true");
    }
    localStorage.setItem(`dismissed_resignation_notice_${empId}`, "true");
    localStorage.setItem(`ack_resignation_${employerId}_${empId}`, "true");
  } catch (e) { }
  renderPendingRequestsNotification();
  renderResignationNotifications();
};

window.dismissRejectedInviteNotice = function (ackKey) {
  try {
    localStorage.setItem(ackKey, "true");
  } catch (e) { }
  renderResignationNotifications();
  if (state.selectedEmployeeId) {
    renderEmployeeDetail(state.selectedEmployeeId);
  }
};

function renderResignationNotifications() {
  const section = $("#resignationNotificationsSection");
  const overviewSection = $("#overviewAlertsSection");
  if (!section && !overviewSection) return;
  const employerId = state.currentUser?.id || "anon";
  const resignedEmps = state.employees.filter((emp) => {
    if (!emp.isResigned && !emp.hasPartialResignation) return false;
    return !isResignationNoticeAcknowledged(emp);
  });

  const rejectedInvs = (state.rejectedInvitations || []).filter((inv) => {
    const ackKey = `ack_rejected_inv_${employerId}_${inv.id}_${inv.updatedAt || ""}`;
    try {
      return localStorage.getItem(ackKey) !== "true";
    } catch (e) {
      return true;
    }
  });

  if (resignedEmps.length === 0 && rejectedInvs.length === 0) {
    if (section) { section.hidden = true; section.innerHTML = ""; }
    if (overviewSection) { overviewSection.hidden = true; overviewSection.innerHTML = ""; }
    return;
  }
  const resignationHTML = resignedEmps
    .map((emp) => {
      const sectorNames = Object.values(emp.sectors || {})
        .filter((s) => s.isResigned)
        .map((s) => s.sectorName || s.name)
        .filter(Boolean)
        .join(", ");
      const subText = emp.hasPartialResignation
        ? `${sectorNames ? `Sektor: <strong>${escapeHtml(sectorNames)}</strong> · ` : ""}Zaposleni ostaja aktiven v preostalih dodeljenih sektorjih.`
        : `${sectorNames ? `Sektor: <strong>${escapeHtml(sectorNames)}</strong> · ` : ""}Delavec je bil premaknjen med Pretekle delavce.`;
      return `
        <div class="panel" style="margin-bottom: 14px; padding: 14px 18px; border-left: 4px solid #ef4444; background: #fef2f2; border-color: #fecaca; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
            <span style="width: 36px; height: 36px; border-radius: 50%; background: #fee2e2; color: #dc2626; display: inline-flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0;">🚪</span>
            <div>
              <div style="font-weight: 800; font-size: 14px; color: #991b1b;">
                ${escapeHtml(emp.name)} je podal/a odpoved
              </div>
              <div style="font-size: 12px; color: #b91c1c; margin-top: 2px;">
                ${subText}
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
            <button type="button" class="ghost-button" onclick="openEmployeeDetail('${emp.id}')" style="font-size: 12px; padding: 7px 12px; border-color: #fca5a5; color: #991b1b; background: #fff;">
              Odpri profil
            </button>
            <button type="button" class="primary-button" onclick="dismissResignationNotice('${emp.id}')" style="font-size: 12px; padding: 7px 14px; background: #dc2626; border-color: #dc2626;">
              V redu
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  const rejectedHTML = rejectedInvs
    .map((inv) => {
      const ackKey = `ack_rejected_inv_${employerId}_${inv.id}_${inv.updatedAt || ""}`;
      const hasProfile = state.employees.some((e) => e.id === inv.userId);
      return `
        <div class="panel" style="margin-bottom: 14px; padding: 14px 18px; border-left: 4px solid #f59e0b; background: #fffbeb; border-color: #fde68a; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
            <span style="width: 36px; height: 36px; border-radius: 50%; background: #fef3c7; color: #b45309; display: inline-flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0;">❌</span>
            <div>
              <div style="font-weight: 800; font-size: 14px; color: #92400e;">
                ${escapeHtml(inv.userName)} je zavrnil/a povabilo
              </div>
              <div style="font-size: 12px; color: #b45309; margin-top: 2px;">
                ${inv.sectorName ? `Delavec je zavrnil vabilo za sektor <strong>${escapeHtml(inv.sectorName)}</strong>.` : "Delavec je zavrnil povabilo za povezavo s podjetjem."}
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
            ${hasProfile ? `<button type="button" class="ghost-button" onclick="openEmployeeDetail('${inv.userId}')" style="font-size: 12px; padding: 7px 12px; border-color: #fcd34d; color: #92400e; background: #fff;">Odpri profil</button>` : ""}
            <button type="button" class="primary-button" onclick="dismissRejectedInviteNotice('${ackKey}')" style="font-size: 12px; padding: 7px 14px; background: #d97706; border-color: #d97706;">
              V redu
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  const combinedHTML = resignationHTML + rejectedHTML;
  if (section) {
    section.hidden = false;
    section.innerHTML = combinedHTML;
  }
  if (overviewSection) {
    overviewSection.hidden = false;
    overviewSection.innerHTML = combinedHTML;
  }
}

function getEmployeePendingSectorInvites(employeeId) {
  const seen = new Set();
  return (state.pendingInvitations || [])
    .filter((inv) => inv.user_id === employeeId && inv.status === "invited" && inv.workplace_id)
    .filter((inv) => {
      if (seen.has(inv.workplace_id)) return false;
      seen.add(inv.workplace_id);
      return true;
    })
    .map((inv) => {
      const sec = (state.sectors || []).find((s) => s.id === inv.workplace_id);
      return {
        sectorId: inv.workplace_id,
        name: sec?.name || inv.workplaces?.sector_name || inv.workplaces?.name || "Sektor",
        color: sec?.color || "#d97706"
      };
    });
}

function renderPendingSectorInvitesHTML(employeeId) {
  const pendingSectors = getEmployeePendingSectorInvites(employeeId);
  if (pendingSectors.length === 0) return "";
  return pendingSectors
    .map(
      (s) => `
      <span class="sector-code-badge" style="background-color: #fef3c7; color: #b45309; border: 1px solid #fde68a;" title="Sektor čaka na potrditev zaposlenega v aplikaciji">
        <span>⏳</span>
        ${escapeHtml(s.name)} · čaka potrditev
      </span>
    `
    )
    .join("");
}

function renderEmployeeRowHTML(employee, monthKey) {
  const employeeSectors = getEmployeeAssignedSectors(employee);
  const allSectors = employeeSectors.length > 0 ? employeeSectors : Object.values(employee.sectors || {});
  const pendingSectorBadgesHTML = renderPendingSectorInvitesHTML(employee.id);
  const status = employee.status || "Zaposlen";
  const payIndicatorHTML = renderPaymentStatusIndicator(employee);
  const monthInfo = employeeMonth(employee, null, monthKey);

  const isDisconnected = Boolean(employee.isDisconnected);
  const isInvited = Boolean(employee.isInvited) || employee.status === "Čaka na odobritev zaposlenega" || employee.status === "Čaka na potrditev delavca";
  const isResigned = Boolean(employee.isResigned);
  const isDismissed = Boolean(employee.isDismissed);

  let statusText = isInvited ? "Čaka na odobritev" : status;
  if (isResigned) statusText = "Dal odpoved";
  else if (isDismissed) statusText = "Odpuščen";
  else if (isDisconnected) statusText = "Prekinjena povezava";
  if (employee.hasPartialResignation && !isResigned) statusText = `${status} · delna odpoved`;

  const sectorsHTML = allSectors
    .map((sec) => `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:10px;white-space:nowrap;"><span class="v2-dot" style="background:${sec.color || "#56829d"}"></span>${escapeHtml(sec.sectorName || sec.name || "Sektor")}</span>`)
    .join("") + (pendingSectorBadgesHTML || "");

  let payStatusHTML = "";
  const monthUnpaid = monthInfo.unpaid ?? (monthInfo.paid ? 0 : monthInfo.earnings);
  if (isInvited) {
    payStatusHTML = `<span class="v2-chip-open">Čaka</span>`;
  } else if (monthInfo.earnings <= 0) {
    payStatusHTML = `<span class="v2-chip-neutral">Brez ur</span>`;
  } else if (monthUnpaid === 0) {
    payStatusHTML = `<span class="v2-chip-paid">✓ Izplačano</span>`;
  } else if (monthUnpaid < monthInfo.earnings) {
    payStatusHTML = `<span class="v2-chip-open" title="Odprto: ${currency.format(monthUnpaid)}">Delno</span>`;
  } else {
    payStatusHTML = `<span class="v2-chip-open">Odprto</span>`;
  }

  const nameColor = isDisconnected ? "color:#b91c1c;" : "";
  return `
    <tr class="clickable-employee-row ${isDisconnected ? "is-disconnected-row" : ""}" onclick="openEmployeeDetail('${employee.id}')">
      <td>
        <div class="v2-person">
          <span class="v2-avatar" style="${isDisconnected ? "background:#fee2e2;color:#b91c1c;" : ""}">${initials(employee.name)}</span>
          <div>
            <div class="v2-person-name" style="display:flex;align-items:center;gap:6px;${nameColor}">${escapeHtml(employee.name)} ${payIndicatorHTML}</div>
            <div class="v2-person-sub" style="${nameColor}">${escapeHtml(statusText)}</div>
          </div>
        </div>
      </td>
      <td>${sectorsHTML || `<span class="v2-muted">-</span>`}</td>
      <td class="num">${number.format(monthInfo.hours)} h</td>
      <td class="num"><strong>${currency.format(monthInfo.earnings)}</strong><div class="v2-show-mobile" style="margin-top:4px;">${payStatusHTML}</div></td>
      <td class="num">${payStatusHTML}</td>
      <td class="num"><span class="v2-chev" aria-hidden="true">›</span></td>
    </tr>
  `;
}

function renderEmployees() {
  renderResignationNotifications();
  renderPendingInvitations();
  const search = $("#employeeSearch")?.value.toLowerCase() ?? "";
  const sectorFilterVal = $("#sectorFilter")?.value ?? "all";
  const filtered = state.employees.filter((employee) => {
    if (employee.isInvited || employee.status === "Čaka na odobritev zaposlenega" || employee.status === "Čaka na potrditev delavca") {
      return false;
    }
    const matchesSearch = employee.name.toLowerCase().includes(search);
    const matchesSector = sectorFilterVal === "all" || Boolean(employee.sectors?.[sectorFilterVal]?.isAssigned && !employee.sectors?.[sectorFilterVal]?.isDisconnected);
    return matchesSearch && matchesSector;
  });

  const activeEmployees = filtered.filter((e) => !e.isDisconnected && !e.isResigned && !e.isDismissed);
  const pastEmployees = filtered.filter((e) => e.isDisconnected || e.isResigned || e.isDismissed);
  const monthKey = activeMonth().key;

  if (state.activeView === "employees" && !state.selectedEmployeeId && $("#pageDescription")) {
    const activeCount = state.employees.filter((e) => !e.isDisconnected && !e.isResigned && !e.isDismissed && !e.isInvited).length;
    const waitingCount = (state.pendingRequests || []).length;
    $("#pageDescription").textContent = `${activeCount} aktivnih${waitingCount > 0 ? ` · ${waitingCount} čaka na potrditev` : ""}`;
  }

  if (activeEmployees.length === 0) {
    $("#employeesTable").innerHTML = `<tr><td colspan="6" class="v2-empty">${state.employees.filter((e) => !e.isDisconnected && !e.isResigned && !e.isDismissed && !e.isInvited).length === 0 ? "Baza aktivnih zaposlenih je prazna" : "Noben zaposleni ne ustreza iskanju"}</td></tr>`;
  } else {
    $("#employeesTable").innerHTML = activeEmployees
      .map((employee) => renderEmployeeRowHTML(employee, monthKey))
      .join("");
  }

  const pastSection = $("#pastEmployeesSection");
  const pastTable = $("#pastEmployeesTable");
  const pastCount = $("#pastEmployeesCount");
  if (pastSection && pastTable) {
    if (pastEmployees.length === 0) {
      pastSection.hidden = true;
      pastTable.innerHTML = "";
    } else {
      pastSection.hidden = false;
      if (pastCount) pastCount.textContent = String(pastEmployees.length);
      pastTable.innerHTML = pastEmployees
        .map((employee) => renderEmployeeRowHTML(employee, monthKey))
        .join("");
    }
  }

  // If a specific employee profile is open, update their detail view
  const targetEmployeeId = state.selectedEmployeeId || sessionStorage.getItem("4p_selected_employee_id");
  if (targetEmployeeId && state.employees.some((e) => e.id === targetEmployeeId)) {
    state.selectedEmployeeId = targetEmployeeId;
    const listContainer = $("#employeesListContainer");
    const detailContainer = $("#employeeDetailContainer");
    if (listContainer) listContainer.hidden = true;
    if (detailContainer) detailContainer.hidden = false;
    renderEmployeeDetail(targetEmployeeId);
  }
}

function renderPendingInvitations() {
  const pendingSection = $("#pendingInvitationsSection");
  if (!pendingSection) return;

  const pendingList = state.pendingInvitations || [];
  if (pendingList.length === 0) {
    pendingSection.innerHTML = "";
    pendingSection.hidden = true;
    return;
  }

  // Group by user_id
  const groupedByUser = new Map();
  pendingList.forEach((req) => {
    const uid = req.user_id;
    if (!groupedByUser.has(uid)) {
      groupedByUser.set(uid, {
        userId: uid,
        userName: state.userProfiles.get(uid) || req.user_name || "Uporabnik",
        sectors: [],
        createdAt: req.created_at,
        requestIds: []
      });
    }
    const item = groupedByUser.get(uid);
    item.requestIds.push(req.id);
    const wp = state.sectors.find((s) => s.id === req.workplace_id);
    if (wp && !item.sectors.some((s) => s.id === wp.id)) {
      item.sectors.push(wp);
    }
  });

  const cardsHTML = Array.from(groupedByUser.values()).map((inv) => {
    const sectorChips = inv.sectors.map((s) => `
      <span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; background: ${s.color || '#56829d'}18; color: ${s.color || '#56829d'}; border: 1px solid ${s.color || '#56829d'}33;">
        <span style="width: 6px; height: 6px; border-radius: 50%; background: ${s.color || '#56829d'};"></span>
        ${escapeHtml(s.name)}
      </span>
    `).join("");

    return `
      <div style="background: #ffffff; border: 1px solid #fde68a; border-radius: 12px; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span class="avatar" style="background: #fef3c7; color: #d97706; border: 1px solid #fde68a; width: 38px; height: 38px; font-size: 13px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%;">${initials(inv.userName)}</span>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <strong style="font-size: 14px; color: var(--ink);">${escapeHtml(inv.userName)}</strong>
              <span style="display: inline-flex; align-items: center; gap: 4px; background: #fef3c7; color: #d97706; border: 1px solid #fde68a; font-weight: 700; font-size: 11px; padding: 2px 8px; border-radius: 6px;">
                ⏳ Čaka na odobritev zaposlenega
              </span>
            </div>
            <div style="display: flex; align-items: center; gap: 6px; margin-top: 4px;">
              <span style="font-size: 12px; color: var(--muted);">Dodeljeni sektorji:</span>
              ${sectorChips || '<span style="font-size: 12px; color: var(--muted);">/</span>'}
            </div>
          </div>
        </div>
        <div>
          <button type="button" class="btn-danger-outline" onclick="handleCancelInvitation('${inv.userId}')" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; font-size: 12px; font-weight: 700; border-radius: 8px; color: #dc2626; border: 1px solid #fca5a5; background: #fff8f8; cursor: pointer;" title="Prekliči poslano povabilo temu delavcu">
            <span>✕</span> Prekliči povabilo
          </button>
        </div>
      </div>
    `;
  }).join("");

  pendingSection.innerHTML = `
    <div style="background: #fffdf5; border: 1px solid #fde68a; border-radius: 12px; padding: 14px 18px; margin-bottom: 18px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 16px;">✉️</span>
          <strong style="font-size: 14px; color: #92400e;">Poslana povabila (${groupedByUser.size})</strong>
        </div>
        <span style="font-size: 12px; color: #b45309;">Zaposleni mora povabilo sprejeti v svoji aplikaciji 4P in nastaviti sektorje.</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        ${cardsHTML}
      </div>
    </div>
  `;
  pendingSection.hidden = false;
}

window.handleCancelInvitation = async function (userId) {
  if (!confirm("Ali res želite preklicati to povabilo zaposlenemu?")) return;
  try {
    if (supabaseClient) {
      await supabaseClient
        .from("workplace_requests")
        .delete()
        .eq("user_id", userId)
        .eq("status", "invited");

      await supabaseClient
        .from("employer_connections")
        .delete()
        .eq("user_id", userId)
        .eq("status", "invited");
    }
    showToast("Povabilo je bilo uspešno preklicano.", "info");
    await loadAllData();
  } catch (err) {
    console.error("Cancel invitation error:", err);
    alert("Napaka pri preklicu povabila: " + (err.message || err));
  }
};

// ==========================================================================
// Employee Detail View Management
// ==========================================================================
window.openEmployeeDetail = function (employeeId, initialSectorFilter = null, scrollToDailyLogs = false) {
  state.selectedEmployeeId = employeeId;
  state.empDailyLogsSectorFilter = initialSectorFilter || "all";
  try {
    sessionStorage.setItem("4p_selected_employee_id", employeeId);
  } catch (e) { }
  switchView("employees");
  const listContainer = $("#employeesListContainer");
  const detailContainer = $("#employeeDetailContainer");
  if (listContainer) listContainer.hidden = true;
  if (detailContainer) detailContainer.hidden = false;
  renderEmployeeDetail(employeeId);

  if (scrollToDailyLogs) {
    setTimeout(() => {
      const logsSection = $("#empDailyLogsSection") || $("#empDailyLogsTable")?.closest(".panel");
      if (logsSection) {
        logsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 120);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

window.closeEmployeeDetail = function () {
  state.selectedEmployeeId = null;
  try {
    sessionStorage.removeItem("4p_selected_employee_id");
  } catch (e) { }
  const listContainer = $("#employeesListContainer");
  const detailContainer = $("#employeeDetailContainer");
  if (listContainer) listContainer.hidden = false;
  if (detailContainer) detailContainer.hidden = true;
  renderEmployees();
};

function renderEmployeeDetail(employeeId) {
  const employee = state.employees.find((e) => e.id === employeeId);
  if (!employee) return;

  const isDisconnected = Boolean(employee.isDisconnected);
  const redColor = "#dc2626";

  const monthObj = activeMonth();
  const monthKey = monthObj.key;
  const monthLabel = monthObj.label;

  // Header info
  const avatarEl = $("#empDetailAvatar");
  const nameEl = $("#empDetailName");
  if (avatarEl) {
    avatarEl.textContent = initials(employee.name);
    if (isDisconnected) {
      avatarEl.style.background = "#fee2e2";
      avatarEl.style.color = redColor;
      avatarEl.style.border = "2px solid #fca5a5";
    } else {
      avatarEl.style.background = "";
      avatarEl.style.color = "";
      avatarEl.style.border = "";
    }
  }
  if (nameEl) {
    const detailPayIndicator = renderPaymentStatusIndicator(employee);
    nameEl.innerHTML = `${escapeHtml(employee.name)} ${detailPayIndicator}`;
    nameEl.style.display = "inline-flex";
    nameEl.style.alignItems = "center";
    nameEl.style.gap = "8px";
    nameEl.style.color = isDisconnected ? redColor : "var(--ink)";
  }
  if ($("#empDetailMonthPill")) $("#empDetailMonthPill").textContent = monthLabel;

  const assignedSectors = getEmployeeAssignedSectors(employee);
  const sectorBadgesHTML = renderEmployeeSectorsList(assignedSectors, false);
  const pendingSectorBadgesHTML = !employee.isManual ? renderPendingSectorInvitesHTML(employee.id) : "";

  const assignSectorBtnHTML = !isDisconnected
    ? `<button type="button" class="ghost-button" onclick="openManageEmployeeSectorsModal('${employee.id}')" style="padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid var(--line); background: #fff; display: inline-flex; align-items: center; gap: 4px;" title="Dodeli ali spremeni sektorje za tega zaposlenega">⚙️ Dodeli sektor</button>`
    : (!employee.isManual
      ? `<button type="button" class="primary-button" onclick="openManageEmployeeSectorsModal('${employee.id}')" style="padding: 5px 12px; font-size: 12px; font-weight: 700; border-radius: 8px; display: inline-flex; align-items: center; gap: 5px;" title="Ponovno poveži tega zaposlenega in mu dodeli sektorje">🔄 Ponovno poveži</button>`
      : "");

  if ($("#empDetailSectorBadges")) {
    $("#empDetailSectorBadges").innerHTML = `
      ${sectorBadgesHTML}
      ${pendingSectorBadgesHTML}
      ${assignSectorBtnHTML}
    `;
  }

  const availableStatuses = state.customStatuses && state.customStatuses.length > 0
    ? state.customStatuses
    : ["Zaposlen", "Študent", "Pogodbenik", "Poskusno delo"];

  if (!availableStatuses.includes(employee.status)) {
    availableStatuses.push(employee.status);
  }

  const statusOptions = availableStatuses
    .map((st) => `<option value="${st}" ${employee.status === st ? "selected" : ""}>● ${st}</option>`)
    .join("");

  const statusDropdownHTML = `
    <div class="emp-status-badge-dropdown">
      <select class="emp-status-select-chip" onchange="handleEmployeeStatusChange('${employee.id}', this.value)" title="Kliknite za spremembo statusa zaposlenega">
        ${statusOptions}
      </select>
    </div>
  `;

  const currentWorkType = state.employeeWorkTypes?.[employee.id] || "full_time";
  const workTypeDropdownHTML = `
    <div class="emp-worktype-badge-dropdown">
      <select class="emp-worktype-select-chip" onchange="handleEmployeeWorkTypeChange('${employee.id}', this.value)" title="Kliknite za izbiro delovnega časa (polni / polovični)">
        <option value="full_time" ${currentWorkType === "full_time" ? "selected" : ""}>⏱ Polni čas (40h/teden)</option>
        <option value="part_time" ${currentWorkType === "part_time" ? "selected" : ""}>⏱ Polovični čas (20h/teden)</option>
      </select>
    </div>
  `;

  const isInvited = Boolean(employee.isInvited) || employee.status === "Čaka na odobritev zaposlenega" || employee.status === "Čaka na potrditev delavca";
  const isResigned = Boolean(employee.isResigned);
  const isDismissed = Boolean(employee.isDismissed);
  const amberColor = "#d97706";
  const amberBg = "#fef3c7";
  const amberBorder = "#fde68a";

  const statusBadgeHTML = isInvited
    ? `<span class="chip" style="background: ${amberBg}; color: ${amberColor}; border: 1px solid ${amberBorder}; font-weight: 700; font-size: 12px; padding: 4px 10px;">● Čaka na odobritev zaposlenega</span>`
    : (isResigned
      ? `<span class="chip" style="background: #fff1f2; color: #e11d48; border: 1px solid #fecdd3; font-weight: 700; font-size: 12px; padding: 4px 10px;">● Delavec je dal odpoved</span>`
      : (isDismissed
        ? `<span class="chip" style="background: #fef2f2; color: #dc2626; border: 1px solid #fca5a5; font-weight: 700; font-size: 12px; padding: 4px 10px;">● Zaposleni odpuščen</span>`
        : (isDisconnected
          ? `<span class="chip" style="background: #fef2f2; color: ${redColor}; border: 1px solid #fca5a5; font-weight: 700; font-size: 12px; padding: 4px 10px;">● Prekinjena povezava</span>`
          : statusDropdownHTML)));

  window.hideEmployeeDetailBanner = function (employeeId) {
    const employerId = state.currentUser?.id || "anon";
    try {
      localStorage.setItem(`hide_emp_detail_banner_${employerId}_${employeeId}`, "true");
      localStorage.setItem(`ack_resignation_${employerId}_${employeeId}`, "true");
    } catch (e) { }
    renderEmployeeDetail(employeeId);
    if (typeof renderResignationNotifications === "function") {
      renderResignationNotifications();
    }
  };
  const employerIdForBanner = state.currentUser?.id || "anon";
  let isBannerHidden = false;
  try {
    isBannerHidden = localStorage.getItem(`hide_emp_detail_banner_${employerIdForBanner}_${employee.id}`) === "true";
  } catch (e) { }

  let disconnectedBannerHTML = "";
  if (isResigned && !isBannerHidden) {
    disconnectedBannerHTML = `
      <div style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px; padding: 14px 16px; color: #9f1239; font-size: 13px; line-height: 1.5; width: 100%; margin-top: 8px;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
          <div style="display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 14px;">
            <span>⚠️</span>
            <span>Delavec je podal odpoved</span>
          </div>
          <button type="button" class="ghost-button" onclick="hideEmployeeDetailBanner('${employee.id}')" style="padding: 3px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #fecdd3; background: #fff; color: #9f1239;">
            ✕ Skrij opozorilo
          </button>
        </div>
        <p style="margin: 0 0 8px 0;">Zaposleni <strong>${escapeHtml(employee.name)}</strong> je v svoji mobilni aplikaciji 4P podal odpoved in zaključil sodelovanje.</p>
        <div style="background: rgba(255,255,255,0.75); border-radius: 8px; padding: 10px 12px; border: 1px solid #fbcfe8;">
          <strong style="color: #881337;">Kaj to pomeni v logiki dashboarda:</strong>
          <ul style="margin: 4px 0 0 18px; padding: 0;">
            <li>Vsi pretekli vnosi ur, evidence in izračuni ostanejo <strong>trajno arhivirani</strong> v vaši bazi za pretekle obračune in zgodovinski pregled podjetja.</li>
            <li>Delavec je bil samodejno odstranjen iz vaših aktivnih sektorjev in <strong>ne more več oddajati novih ur</strong> za vaše podjetje.</li>
            <li>Morebitne prihodnje načrtovane izmene v urniku so bile samodejno preklicane.</li>
          </ul>
        </div>
      </div>
    `;
  } else if (isDismissed && !isBannerHidden) {
    disconnectedBannerHTML = `
      <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 14px 16px; color: #991b1b; font-size: 13px; line-height: 1.5; width: 100%; margin-top: 8px;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
          <div style="display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 14px;">
            <span>🚫</span>
            <span>Zaposleni je bil odpuščen</span>
          </div>
          <button type="button" class="ghost-button" onclick="hideEmployeeDetailBanner('${employee.id}')" style="padding: 3px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #fca5a5; background: #fff; color: #991b1b;">
            ✕ Skrij opozorilo
          </button>
        </div>
        <p style="margin: 0 0 8px 0;">Sodelovanje s tem zaposlenim je bilo prekinjeno v dashboardu podjetja.</p>
        <div style="background: rgba(255,255,255,0.75); border-radius: 8px; padding: 10px 12px; border: 1px solid #fca5a5;">
          <strong style="color: #7f1d1d;">Kaj to pomeni v logiki dashboarda:</strong>
          <ul style="margin: 4px 0 0 18px; padding: 0;">
            <li>Vsi pretekli podatki, delovne ure in evidence ostajajo <strong>trajno shranjeni</strong> v vaši evidenci za obračune in arhiv.</li>
            <li>Zaposleni je odstranjen iz vaših sektorjev in <strong>ne more več oddajati delovnih ur</strong> za vaša delovna mesta.</li>
          </ul>
        </div>
      </div>
    `;
  } else if (isDisconnected && !isBannerHidden) {
    disconnectedBannerHTML = `
      <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 10px 14px; color: #991b1b; font-size: 13px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; margin-top: 6px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <span>Povezava s tem zaposlenim je prekinjena. Vsi podatki spodaj so arhivirani zgodovinski zapisi.</span>
        </div>
        <button type="button" class="ghost-button" onclick="hideEmployeeDetailBanner('${employee.id}')" style="padding: 3px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #fca5a5; background: #fff; color: #991b1b; flex-shrink: 0;">
          ✕ Skrij
        </button>
      </div>
    `;
  }

  const invitedBannerHTML = isInvited
    ? `<div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 10px 14px; color: #92400e; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; width: 100%; margin-top: 6px;">
        <span style="font-size: 16px;">⏳</span>
        <span>Povabilo je bilo uspešno poslano. Čaka se, da zaposleni v svoji mobilni aplikaciji 4P potrdi povabilo in si nastavi sektorje ter postavko ali plačo.</span>
       </div>`
    : "";

  const manualBadgeHTML = employee.isManual
    ? `<span class="chip" style="background: #e0f2fe; color: #0284c7; border: 1px solid #bae6fd; font-weight: 700; font-size: 11px; padding: 4px 10px;">👤 Ročno ustvarjen profil</span>
       <button type="button" class="ghost-button" onclick="openCreateEmployeeModal('${employee.id}')" style="padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid var(--line); background: #fff;">✏️ Uredi profil</button>`
    : "";

  const empRejectedInvs = (state.rejectedInvitations || []).filter((inv) => {
    if (inv.userId !== employee.id) return false;
    const ackKey = `ack_rejected_inv_${employerIdForBanner}_${inv.id}_${inv.updatedAt || ""}`;
    try {
      return localStorage.getItem(ackKey) !== "true";
    } catch (e) {
      return true;
    }
  });

  const rejectedInviteBannerHTML = empRejectedInvs
    .map((inv) => {
      const ackKey = `ack_rejected_inv_${employerIdForBanner}_${inv.id}_${inv.updatedAt || ""}`;
      return `
        <div class="panel" style="padding: 12px 16px; border-left: 4px solid #f59e0b; background: #fffbeb; border-color: #fde68a; color: #92400e; font-size: 13px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 15px;">❌</span>
            <span>${inv.sectorName ? `Zaposleni je zavrnil povabilo za sektor <strong>${escapeHtml(inv.sectorName)}</strong>.` : "Zaposleni je zavrnil povabilo za povezavo s podjetjem."}</span>
          </div>
          <button type="button" class="ghost-button" onclick="dismissRejectedInviteNotice('${ackKey}')" style="padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #fcd34d; background: #fff; color: #92400e; flex-shrink: 0;">
            ✕ Skrij
          </button>
        </div>
      `;
    })
    .join("");

  const rejectedAlertsEl = $("#empDetailRejectedAlerts");
  if (rejectedAlertsEl) {
    if (rejectedInviteBannerHTML) {
      rejectedAlertsEl.hidden = false;
      rejectedAlertsEl.innerHTML = rejectedInviteBannerHTML;
    } else {
      rejectedAlertsEl.hidden = true;
      rejectedAlertsEl.innerHTML = "";
    }
  }

  if ($("#empDetailBadges")) {
    $("#empDetailBadges").innerHTML = `
      ${statusBadgeHTML}
      ${isDisconnected ? "" : workTypeDropdownHTML}
      ${manualBadgeHTML}
    `;
  }

  const statusBannersEl = $("#empDetailStatusBanners");
  if (statusBannersEl) {
    const bannersContent = `${disconnectedBannerHTML}${invitedBannerHTML}`.trim();
    if (bannersContent) {
      statusBannersEl.hidden = false;
      statusBannersEl.innerHTML = bannersContent;
    } else {
      statusBannersEl.hidden = true;
      statusBannersEl.innerHTML = "";
    }
  }

  const dismissBtn = $("#dismissEmployeeBtn");
  if (dismissBtn) {
    dismissBtn.style.display = isDisconnected ? "none" : "inline-flex";
  }
  const purgeBtn = $("#purgeEmployeeHistoryBtn");
  if (purgeBtn) {
    purgeBtn.style.display = "inline-flex";
  }

  // Find all work logs for this employee in this active month
  const empMonthLogs = state.rawLogs.filter((l) => l.userId === employeeId && l.date.startsWith(monthKey));
  const totalHours = empMonthLogs.reduce((sum, l) => sum + l.hours, 0);
  const totalTravel = empMonthLogs.reduce((sum, l) => sum + (l.travelExpenses || 0), 0);

  let totalEarnings = 0;
  let unpaidAmount = 0;

  const employeeSectors = Object.values(employee.sectors || {});
  if (employeeSectors.length > 0) {
    employeeSectors.forEach((sec) => {
      const secJoined = sec.joinedMonth || employee.joinedMonth || "2000-01";
      const isJoined = monthKey >= secJoined;
      const secLogs = empMonthLogs.filter((l) => l.sectorId === sec.sectorId);
      const secTravel = secLogs.reduce((sum, l) => sum + (l.travelExpenses || 0), 0);
      const secLogEarnings = secLogs.reduce((sum, l) => sum + l.earnings, 0);

      const effectiveSecEarnings = sec.isFixed
        ? (isJoined ? ((Number(sec.netSalary) || 0) + secTravel) : (secLogs.length > 0 ? (secLogEarnings + secTravel) : secTravel))
        : (sec.isProject && Number(sec.netSalary) > 0 && secLogs.length === 0
          ? (isJoined ? (Number(sec.netSalary) + secTravel) : secTravel)
          : secLogEarnings);

      let isSecPaid = false;
      let secUnpaidAmount = 0;
      if (secLogs.length > 0 && !sec.isFixed) {
        secUnpaidAmount = secLogs.filter((l) => !l.isPaid).reduce((sum, l) => sum + (Number(l.earnings) || 0), 0);
        isSecPaid = secUnpaidAmount === 0;
      } else if (sec.paid?.[monthKey] !== undefined) {
        isSecPaid = Boolean(sec.paid[monthKey]);
        secUnpaidAmount = isSecPaid ? 0 : effectiveSecEarnings;
      } else {
        isSecPaid = (secLogs.length === 0 && (!sec.isFixed || !isJoined)) ? true : false;
        secUnpaidAmount = isSecPaid ? 0 : effectiveSecEarnings;
      }

      totalEarnings += effectiveSecEarnings;
      if (!isSecPaid && secUnpaidAmount > 0) {
        unpaidAmount += secUnpaidAmount;
      }
    });
  } else {
    totalEarnings = empMonthLogs.reduce((sum, l) => sum + l.earnings, 0);
    unpaidAmount = empMonthLogs.filter((l) => !l.isPaid).reduce((sum, l) => sum + l.earnings, 0);
  }

  // --- Nedelje & Prazniki v izbranem mesecu ---
  const sundayLogs = empMonthLogs.filter((l) => isSunday(l.date));
  const sundayDates = new Set(sundayLogs.map((l) => l.date));
  const sundayCount = sundayDates.size;
  const sundayHours = sundayLogs.reduce((sum, l) => sum + (Number(l.hours) || 0), 0);

  const holidayLogs = empMonthLogs.filter((l) => Boolean(getSlovenianHolidayName(l.date)));
  const holidayDates = new Set(holidayLogs.map((l) => l.date));
  const holidayCount = holidayDates.size;
  const holidayHours = holidayLogs.reduce((sum, l) => sum + (Number(l.hours) || 0), 0);

  // --- Nadure (mesečna norma: koledarski delovni dnevi PON-PET brez praznikov * 8h ali 4h) ---
  const activeM = activeMonth();
  const workNorm = getMonthlyWorkNorm(activeM.year, activeM.month, currentWorkType);
  const logOvertimeMap = calculateEmployeeMonthlyOvertime(empMonthLogs, workNorm.requiredHours);
  const totalMonthOvertime = Math.max(0, Math.round((totalHours - workNorm.requiredHours) * 100) / 100);

  if ($("#empDetailTotalHours")) {
    $("#empDetailTotalHours").textContent = `${number.format(totalHours)} h`;
    $("#empDetailTotalHours").style.color = isDisconnected ? redColor : "var(--ink)";
  }
  if ($("#empDetailHourlyRate")) {
    const isAnyFixed = employeeSectors.some((s) => s.isFixed);
    if (isAnyFixed && employeeSectors.every((s) => s.isFixed)) {
      const salaries = employeeSectors.map((s) => s.netSalary || 0).filter((amt) => amt > 0);
      const salaryText = salaries.length > 0 ? ` (${salaries.map((amt) => currency.format(amt)).join(" + ")})` : "";
      $("#empDetailHourlyRate").textContent = `Fiksna plača${salaryText}`;
    } else {
      const descriptions = employeeSectors.map((s) => {
        if (s.isFixed) return `${s.sectorName}: Fiksna (${currency.format(s.netSalary || 0)})`;
        if (s.isProject) return `${s.sectorName}: Projekt${s.netSalary ? ` (${currency.format(s.netSalary)})` : ""}`;
        return `${s.sectorName}: ${s.rate > 0 ? `${currency.format(s.rate)}/h` : "-"}`;
      });
      $("#empDetailHourlyRate").textContent = descriptions.join(" · ") || "-";
    }
    $("#empDetailHourlyRate").style.color = isDisconnected ? redColor : "var(--ink)";
  }
  if ($("#empDetailTravel")) {
    $("#empDetailTravel").textContent = currency.format(totalTravel);
    $("#empDetailTravel").style.color = isDisconnected ? redColor : "var(--ink)";
  }
  if ($("#empDetailTotalEarnings")) {
    $("#empDetailTotalEarnings").textContent = currency.format(totalEarnings);
    $("#empDetailTotalEarnings").style.color = isDisconnected ? redColor : "var(--ink)";
  }
  if ($("#empDetailUnpaid")) {
    $("#empDetailUnpaid").textContent = currency.format(unpaidAmount);
    $("#empDetailUnpaid").style.color = isDisconnected ? redColor : (unpaidAmount > 0 ? "var(--amber)" : "var(--primary-dark)");
  }

  // Posodobitev kartic za Nedelje, Praznike in Nadure
  if ($("#empDetailSundays")) $("#empDetailSundays").textContent = formatSundayCount(sundayCount);
  if ($("#empDetailSundayHours")) $("#empDetailSundayHours").textContent = `${number.format(sundayHours)} h ob nedeljah`;

  if ($("#empDetailHolidays")) $("#empDetailHolidays").textContent = formatHolidayCount(holidayCount);
  if ($("#empDetailHolidayHours")) $("#empDetailHolidayHours").textContent = `${number.format(holidayHours)} h ob praznikih`;

  if ($("#empDetailOvertimeBadge")) {
    const typeLabel = currentWorkType === "part_time" ? "polovični čas" : "polni čas";
    $("#empDetailOvertimeBadge").textContent = `Norma: ${workNorm.requiredHours} h`;
    $("#empDetailOvertimeBadge").title = `Mesečna norma: ${workNorm.workingDaysCount} delovnih dni × ${workNorm.dailyHours}h (${typeLabel}). Prazniki med tednom: ${workNorm.holidaysOnWorkdays}.`;
  }
  if ($("#empDetailOvertime")) {
    $("#empDetailOvertime").textContent = `${number.format(totalMonthOvertime)} h`;
    $("#empDetailOvertime").style.color = totalMonthOvertime > 0 ? "#b45309" : "var(--ink)";
  }
  if ($("#empDetailOvertimeSub")) {
    if (totalMonthOvertime > 0) {
      $("#empDetailOvertimeSub").textContent = `Presežek: ${number.format(totalHours)} h / ${workNorm.requiredHours} h norme`;
    } else if (totalHours === workNorm.requiredHours && totalHours > 0) {
      $("#empDetailOvertimeSub").textContent = `Norma dosežena (${number.format(totalHours)} h / ${workNorm.requiredHours} h)`;
    } else {
      const remaining = Math.max(0, workNorm.requiredHours - totalHours);
      $("#empDetailOvertimeSub").textContent = `Oddelano ${number.format(totalHours)} h od ${workNorm.requiredHours} h (${number.format(remaining)} h do norme)`;
    }
  }

  // --- Status izplačila za izbrani mesec (prenova 2026-12) ---
  const payBlock = $("#empDetailPayBlock");
  if (payBlock) {
    const payText = $("#empDetailPayText");
    const payBtn = $("#empDetailPayBtn");
    const openLine = payBlock.querySelector(".v2-pay-open");
    const hasEarnings = totalEarnings > 0;
    const isMonthPaid = hasEarnings && unpaidAmount === 0;
    const isPartlyPaid = hasEarnings && unpaidAmount > 0 && unpaidAmount < totalEarnings;
    payBlock.classList.toggle("is-open", hasEarnings && !isMonthPaid);
    payBlock.classList.toggle("is-paid", isMonthPaid);
    if (payText) {
      payText.textContent = !hasEarnings
        ? "V tem mesecu ni zaslužka"
        : (isMonthPaid ? "✓ Izplačano" : (isPartlyPaid ? "Delno izplačano" : "Še ni izplačano"));
    }
    if (openLine) openLine.hidden = !hasEarnings;
    if (payBtn) {
      payBtn.hidden = !hasEarnings || (isDisconnected && !hasEarnings);
      payBtn.textContent = isMonthPaid ? "Razveljavi" : "Označi izplačano";
      payBtn.className = isMonthPaid ? "v2-btn v2-btn-ghost v2-pay-btn-sm" : "v2-btn v2-btn-primary v2-pay-btn-sm";
      payBtn.onclick = () => window.setEmployeeMonthPaid(employee.id, !isMonthPaid);
    }
  }

  // --- Odsotnosti v izbranem mesecu (Dopust & Bolniška) ---
  const empMonthAbsences = getAbsencesForEmployeeInMonth(employeeId, monthKey);
  const vacationAbsences = empMonthAbsences.filter((a) => a.type === "vacation");
  const sickAbsences = empMonthAbsences.filter((a) => a.type === "sick_leave");

  const vacationDays = vacationAbsences.reduce((sum, a) => sum + countWorkingDaysInMonth(a, monthKey), 0);
  const vacationHours = vacationAbsences.reduce((sum, a) => sum + (countWorkingDaysInMonth(a, monthKey) * a.hoursPerDay), 0);

  const sickDays = sickAbsences.reduce((sum, a) => sum + countWorkingDaysInMonth(a, monthKey), 0);
  const sickHours = sickAbsences.reduce((sum, a) => sum + (countWorkingDaysInMonth(a, monthKey) * a.hoursPerDay), 0);

  if ($("#empDetailVacationDays")) $("#empDetailVacationDays").textContent = `${vacationDays} ${vacationDays === 1 ? 'dan' : (vacationDays === 2 ? 'dneva' : 'dni')}`;
  if ($("#empDetailVacationHours")) $("#empDetailVacationHours").textContent = `${number.format(vacationHours)} h (${vacationAbsences.length > 0 ? vacationAbsences[0].payRatePercent : 100} %)`;

  if ($("#empDetailSickDays")) $("#empDetailSickDays").textContent = `${sickDays} ${sickDays === 1 ? 'dan' : (sickDays === 2 ? 'dneva' : 'dni')}`;
  if ($("#empDetailSickHours")) $("#empDetailSickHours").textContent = `${number.format(sickHours)} h (${sickAbsences.length > 0 ? sickAbsences[0].payRatePercent : 80} %)`;

  // Seznam odsotnosti zaposlenega
  const empAbsencesContainer = $("#empAbsencesListContainer");
  if (empAbsencesContainer) {
    const allEmpAbsences = (state.absences || []).filter((a) => a.userId === employeeId);
    if (allEmpAbsences.length === 0) {
      empAbsencesContainer.innerHTML = `<div class="empty-state" style="padding: 16px; font-size: 13px;">Zaposleni nima zabeleženih odsotnosti (dopustov ali bolniških).</div>`;
    } else {
      empAbsencesContainer.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${allEmpAbsences.map((ab) => {
        const typeLabel = getAbsenceTypeLabel(ab.type);
        const icon = ab.type === "vacation" ? "🌴" : (ab.type === "sick_leave" ? "🩺" : "📋");
        const workDays = countWorkingDaysBetween(ab.startDate, ab.endDate);
        const totalAbHours = workDays * ab.hoursPerDay;
        const isInThisMonth = ab.startDate <= `${monthKey}-31` && ab.endDate >= `${monthKey}-01`;
        return `
              <div class="absence-existing-card" style="border-left: 3px solid #ef4444; ${isInThisMonth ? 'border-color: #fca5a5; background: #fef2f2;' : ''}">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span style="font-size: 20px;">${icon}</span>
                  <div>
                    <div style="font-weight: 700; color: #b91c1c; font-size: 13.5px;">
                      ${typeLabel} (${ab.payRatePercent} %)
                      ${isInThisMonth ? `<span class="chip" style="background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; font-size: 9.5px; font-weight: 800; padding: 1px 6px; margin-left: 6px;">Ta mesec</span>` : ""}
                    </div>
                    <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">
                      ${ab.startDate} do ${ab.endDate} · <strong>${workDays} delovnih dni</strong> (${number.format(totalAbHours)} h pri ${ab.hoursPerDay}h/dan)
                      ${ab.note ? ` · <span style="font-style: italic; color: var(--ink);">${escapeHtml(ab.note)}</span>` : ""}
                    </div>
                  </div>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <button type="button" class="ghost-button" onclick="deleteAbsence('${ab.id}')" style="padding: 4px 8px; font-size: 11px; color: #ef4444; border-color: #fecaca; background: #fff;" title="Izbriši odsotnost">
                    🗑️ Izbriši
                  </button>
                </div>
              </div>
            `;
      }).join("")}
        </div>
      `;
    }
  }

  // Sector breakdown cards
  const sectorCardsContainer = $("#empSectorCardsContainer");
  if (sectorCardsContainer) {
    const visibleSectors = employeeSectors.filter(
      (sec) => !sec.isDisconnected || employee.isDisconnected || empMonthLogs.some((l) => l.sectorId === sec.sectorId)
    );
    if (visibleSectors.length === 0) {
      sectorCardsContainer.innerHTML = `<p class="empty-state">Zaposleni ni povezan z nobenim sektorjem.</p>`;
    } else {
      sectorCardsContainer.innerHTML = visibleSectors
        .map((sec) => {
          const color = sec.color || "#56829d";
          const secJoined = sec.joinedMonth || employee.joinedMonth || "2000-01";
          const isJoined = monthKey >= secJoined;
          const secLogs = empMonthLogs.filter((l) => l.sectorId === sec.sectorId);
          const secHours = secLogs.reduce((sum, l) => sum + l.hours, 0);
          const secTravel = secLogs.reduce((sum, l) => sum + (l.travelExpenses || 0), 0);
          const secLogEarnings = secLogs.reduce((sum, l) => sum + l.earnings, 0);
          const rate = sec.rate || 0;

          const effectiveSecEarnings = sec.isFixed
            ? (isJoined ? ((Number(sec.netSalary) || 0) + secTravel) : (secLogs.length > 0 ? (secLogEarnings + secTravel) : secTravel))
            : (sec.isProject && Number(sec.netSalary) > 0 && secLogs.length === 0
              ? (isJoined ? (Number(sec.netSalary) + secTravel) : secTravel)
              : secLogEarnings);

          const { unpaid: secUnpaid, isPaid } = getEmployeeSectorUnpaid(
            employee,
            sec,
            monthKey,
            effectiveSecEarnings,
            secHours,
            secTravel,
            isJoined
          );

          const secPaid = Math.max(0, Math.round((effectiveSecEarnings - secUnpaid) * 100) / 100);

          let paidPct = 100;
          if (effectiveSecEarnings > 0) {
            paidPct = Math.round((secPaid / effectiveSecEarnings) * 100);
          } else if (secHours > 0) {
            paidPct = isPaid ? 100 : 0;
          } else {
            paidPct = 100;
          }

          const isFull = paidPct === 100 && effectiveSecEarnings > 0;
          const isZero = effectiveSecEarnings === 0 && secHours === 0;

          // Pay type badge
          const payTypeBadgeHTML = renderPayTypeBadge(sec.type, sec.isFixed, sec.isProject);

          // Postavka stat text
          let postavkaText = "-";
          if (sec.isFixed) {
            postavkaText = `${currency.format(sec.netSalary || 0)} / mesec`;
          } else if (sec.isProject) {
            postavkaText = Number(sec.netSalary) > 0 ? `${currency.format(sec.netSalary)} (Projekt)` : (rate > 0 ? `${currency.format(rate)}/h` : "Projekt");
          } else if (rate > 0) {
            postavkaText = `${currency.format(rate)}/h`;
          }

          return `
            <article class="emp-sector-card" style="border: 1px solid var(--v2-line); box-shadow: none;">
              <div class="emp-sector-card-top">
                <div>
                  <div class="sector-title-wrap">
                    <span class="sector-color-dot" style="background-color: ${color};"></span>
                    <h3 style="margin: 0; font-size: 16px;">${escapeHtml(sec.sectorName)}</h3>
                    ${payTypeBadgeHTML}
                  </div>
                  <p class="emp-sector-job-name">${escapeHtml(sec.jobName || sec.sectorName)}</p>
                </div>
              </div>

              <div class="emp-sector-metrics-grid">
                <div class="emp-sector-stat">
                  <p>Ure</p>
                  <strong>${number.format(secHours)} h</strong>
                </div>
                <div class="emp-sector-stat">
                  <p>Postavka</p>
                  <strong style="${sec.isFixed ? 'color: #1d4ed8; font-size: 13px;' : ''}">${postavkaText}</strong>
                </div>
                <div class="emp-sector-stat">
                  <p>Potni stroški</p>
                  <strong style="color: var(--ink);">${currency.format(secTravel)}</strong>
                </div>
                <div class="emp-sector-stat">
                  <p>Zaslužek</p>
                  <strong style="color: var(--primary-dark);">${currency.format(effectiveSecEarnings)}</strong>
                </div>
              </div>

              <div class="progress" style="margin: 0; height: 6px; background: #e2e8f0;" title="${isZero ? 'Brez zabeleženih ur in zaslužka' : `${paidPct}% izplačano (${currency.format(secPaid)} od ${currency.format(effectiveSecEarnings)})`}">
                <span style="width: ${paidPct}%; background-color: ${isZero ? 'var(--line)' : (isFull ? '#10b981' : (isPaid ? color : 'var(--amber)'))};"></span>
              </div>

              <div class="emp-sector-footer">
                ${isZero
              ? `<span style="color: var(--muted); font-weight: 600;">Ni zabeleženih ur</span>`
              : `<span style="color: ${isFull ? '#10b981' : 'var(--ink)'}; font-weight: 700;">${paidPct}% izplačano <span style="color: var(--muted); font-weight: 600; font-size: 11px;">(${currency.format(secPaid)} / ${currency.format(effectiveSecEarnings)})</span></span>`
            }
                <div style="display: flex; gap: 8px; align-items: center;">
                  <span class="chip ${isPaid ? "" : "warning"}" style="cursor: pointer;" onclick="toggleSectorPayout('${employee.id}', '${sec.sectorId}')" title="Kliknite za spremembo statusa izplačila">${isPaid ? "Izplačano" : "Za izplačilo"}</span>
                  ${sec.isDisconnected
              ? `<span class="chip neutral" style="font-size: 11px;">${sec.isResigned ? "Odpoved" : "Odstranjen iz sektorja"}</span>`
              : `<button type="button" onclick="handleDismissEmployee('${employee.id}', '${sec.sectorId}')" class="ghost-button" style="color: #ef4444; font-size: 11px; padding: 4px 8px; border: 1px solid #fecaca; border-radius: 6px; cursor: pointer;" title="Prekini povezavo in odstrani zaposlenega iz tega sektorja">Odstrani iz sektorja</button>`}
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }
  }

  // Daily Work Logs Table
  const dailyLogsTable = $("#empDailyLogsTable");
  const filterSelect = $("#empLogsSectorFilter");
  const selectedSector = state.empDailyLogsSectorFilter || "all";

  if (filterSelect) {
    const empSectors = Object.values(employee.sectors || {});
    const sectorIds = new Set();
    empSectors.forEach((s) => sectorIds.add(s.sectorId));
    empMonthLogs.forEach((l) => {
      if (l.sectorId) sectorIds.add(l.sectorId);
    });

    let optionsHtml = `<option value="all" ${selectedSector === "all" ? "selected" : ""}>Vsi sektorji (${empMonthLogs.length})</option>`;
    sectorIds.forEach((secId) => {
      const secObj = state.sectors.find((s) => s.id === secId) || empSectors.find((s) => s.sectorId === secId);
      const secName = secObj?.name || secObj?.sectorName || "Sektor";
      const secLogsCount = empMonthLogs.filter((l) => l.sectorId === secId).length;
      optionsHtml += `<option value="${escapeHtml(secId)}" ${selectedSector === secId ? "selected" : ""}>${escapeHtml(secName)} (${secLogsCount})</option>`;
    });
    filterSelect.innerHTML = optionsHtml;
  }

  const displayLogs = selectedSector === "all"
    ? empMonthLogs
    : empMonthLogs.filter((l) => l.sectorId === selectedSector);

  if (dailyLogsTable) {
    if (empMonthLogs.length === 0) {
      dailyLogsTable.innerHTML = `<tr><td colspan="7" class="v2-empty">V tem mesecu (${monthLabel}) še ni zabeleženih delovnih ur za tega zaposlenega</td></tr>`;
    } else if (displayLogs.length === 0) {
      const selectedSecObj = state.sectors.find((s) => s.id === selectedSector) || Object.values(employee.sectors || {}).find((s) => s.sectorId === selectedSector);
      const selectedSecName = selectedSecObj?.name || selectedSecObj?.sectorName || "izbrani sektor";
      dailyLogsTable.innerHTML = `<tr><td colspan="7" class="v2-empty">Za sektor »${escapeHtml(selectedSecName)}« v mesecu ${escapeHtml(monthLabel)} ni zabeleženih delovnih ur</td></tr>`;
    } else {
      const sortedLogs = [...displayLogs].sort((a, b) => b.date.localeCompare(a.date));
      dailyLogsTable.innerHTML = sortedLogs
        .map((log) => {
          const color = log.color || "#56829d";
          const timeInterval = log.startTime && log.endTime ? `${log.startTime} – ${log.endTime}` : "Čas ni specificiran";
          const parts = log.date.split("-");
          const formattedDate = parts.length === 3 ? `${parseInt(parts[2], 10)}. ${parseInt(parts[1], 10)}. ${parts[0]}` : log.date;
          const travelDisplay = (log.travelExpenses || 0) > 0 ? currency.format(log.travelExpenses) : `<span style="color: var(--muted);">-</span>`;
          const paidControl = `
            <label class="paid-toggle" onclick="event.stopPropagation();">
              <input type="checkbox" data-log-paid-id="${log.id}" ${log.isPaid ? "checked" : ""} />
              ${paidChip(log.isPaid)}
            </label>
          `;

          // Značke za slovenski praznik, nedeljo in nadure
          const holidayName = getSlovenianHolidayName(log.date);
          const isSun = isSunday(log.date);
          const otHours = logOvertimeMap.get(log.id) || 0;

          let badges = [];
          if (holidayName) {
            badges.push(`<span class="chip" style="background: #fef3c7; color: #b45309; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 4px;" title="Slovenski dela prosti dan: ${escapeHtml(holidayName)}">🎉 ${escapeHtml(holidayName)}</span>`);
          }
          if (isSun) {
            badges.push(`<span class="chip" style="background: #e0f2fe; color: #0284c7; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 4px;" title="Nedeljsko delo">Nedelja</span>`);
          }
          if (otHours > 0) {
            badges.push(`<span class="chip" style="background: #fee2e2; color: #b91c1c; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 4px;" title="Presežek mesečne delovne norme (${workNorm.requiredHours} h)">+${number.format(otHours)} h nadure</span>`);
          }
          if (log.isManual) {
            badges.push(`<span class="chip" style="background: #e0f2fe; color: #0369a1; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 4px;" title="Ročni vnos delodajalca">Ročni vnos</span>`);
          }

          const badgesHTML = badges.length > 0 ? `<div style="display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px;">${badges.join("")}</div>` : "";

          const shortT = (t) => String(t || "").replace(/^0(\d)/, "$1");
          const timeShort = log.startTime && log.endTime ? `${shortT(log.startTime)}–${shortT(log.endTime)}` : "Čas ni vpisan";
          const earnSub = [
            log.isFixed ? "fiksno" : (log.rate > 0 ? `${currency.format(log.rate)}/h` : ""),
            (log.travelExpenses || 0) > 0 ? `potni ${currency.format(log.travelExpenses)}` : "",
          ].filter(Boolean).join(" · ");
          const earnMain = log.isFixed
            ? (log.travelExpenses > 0 ? currency.format(log.travelExpenses) : `<span class="v2-muted">v fiksni plači</span>`)
            : currency.format(log.earnings);
          return `
            <tr>
              <td>
                <strong>${formattedDate}</strong>
                ${badgesHTML}
              </td>
              <td>
                <div>${timeShort}</div>
                <div class="v2-person-sub"><span class="v2-dot" style="background:${color}"></span>${escapeHtml(log.sectorName)}</div>
              </td>
              <td class="num"><strong>${number.format(log.hours)} h</strong></td>
              <td class="num"><div class="v2-amount">${earnMain}</div>${earnSub ? `<div class="v2-amount-sub">${earnSub}</div>` : ""}</td>
              <td>${log.note ? `<em>${escapeHtml(log.note)}</em>` : `<span class="v2-muted">–</span>`}</td>
              <td>${paidControl}</td>
              <td class="num" style="white-space: nowrap;">
                <div class="v2-row-actions">
                  <button type="button" class="v2-icon-btn" onclick="openEditWorkLog('${log.id}', '${employee.id}')" aria-label="Uredi vpis" title="Uredi vpis">
                    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button type="button" class="v2-icon-btn is-danger" onclick="handleDeleteWorkLog('${log.id}', '${employee.id}')" aria-label="Izbriši vpis" title="Izbriši vpis">
                    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");
    }
  }
}

window.openSettingsCategory = function (categoryKey) {
  state.selectedSettingsCategory = categoryKey;
  try {
    sessionStorage.setItem("4p_selected_settings_category", categoryKey);
  } catch (e) { }
  highlightSettingsTab(categoryKey);
  const targets = { account: "#settingsGroupAccount", organization: "#settingsGroupOrganization", schedule: "#settingsGroupSchedule" };
  const target = $(targets[categoryKey] || targets.account);
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
};

function highlightSettingsTab(categoryKey) {
  document.querySelectorAll("[data-settings-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.settingsTab === categoryKey);
  });
}

function setTopbarSwitcherVisibility(el, isVisible) {
  if (!el) return;
  el.style.display = isVisible ? "inline-flex" : "none";
  if (isVisible) {
    el.removeAttribute("hidden");
  } else {
    el.setAttribute("hidden", "true");
  }
}

function syncSwitcherLocation() {
  // Od prenove 2026-12 preklopnik meseca vedno ostane v zgornji vrstici (tudi na telefonu).
  const switchersGroup = $("#headerSwitchersGroup");
  const desktopSlot = $("#desktopSwitchersSlot");
  if (switchersGroup && desktopSlot && desktopSlot.firstElementChild !== switchersGroup) {
    desktopSlot.appendChild(switchersGroup);
  }
}

window.closeSettingsCategory = function () {
  state.selectedSettingsCategory = null;
  try {
    sessionStorage.removeItem("4p_selected_settings_category");
  } catch (e) { }
  highlightSettingsTab(null);
};

function renderSettings() {
  const compNameInput = $("#companyName");
  if (compNameInput && document.activeElement !== compNameInput) {
    compNameInput.value = state.companyName || "";
  }
  const emailInput = $("#accountEmail");
  if (emailInput && document.activeElement !== emailInput) {
    emailInput.value = state.currentUser?.email || "";
  }
  if ($("#sidebarCompany")) $("#sidebarCompany").textContent = state.companyName || "Moje podjetje";
  if ($("#sidebarCompanyCode") && state.employerConnectCode) $("#sidebarCompanyCode").textContent = state.employerConnectCode;

  const schedModeSelect = $("#settingOverviewScheduleMode");
  if (schedModeSelect && document.activeElement !== schedModeSelect) {
    schedModeSelect.value = getOverviewScheduleViewMode();
    schedModeSelect.onchange = function () {
      saveOverviewScheduleSetting(this.value);
    };
  }

  if (state.sectors.length === 0) {
    $("#jobCodeList").innerHTML = `
      <div class="empty-sectors-card">
        <p class="empty-state" style="margin-bottom: 12px;">Trenutno nimate ustvarjenega nobenega sektorja.</p>
        <button type="button" class="primary-button" onclick="openSectorModalDialog()" style="font-size: 13px; padding: 8px 14px;">+ Ustvari prvi sektor</button>
      </div>
    `;
  } else {
    $("#jobCodeList").innerHTML = `
      <div class="settings-sectors-list">
        ${state.sectors
        .map((sector) => {
          const color = sector.color || "#56829d";
          return `
              <article class="job-code-row">
                <div class="job-code-info">
                  <div class="sector-title-wrap">
                    <span class="sector-color-dot" style="background-color: ${color};"></span>
                    <strong style="font-size: 15px;">${escapeHtml(sector.name)}</strong>
                  </div>
                  ${sector.notes ? `<p class="job-code-note">${escapeHtml(sector.notes)}</p>` : ""}
                </div>
                <div class="job-code-actions">
                  <button class="delete-sector-btn" onclick="handleDeleteSector('${escapeHtml(sector.id)}')" type="button" title="Izbriši sektor">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                    <span>Izbriši</span>
                  </button>
                </div>
              </article>
            `;
        })
        .join("")}
      </div>
    `;
  }

  // Render Custom Statuses List
  renderCustomStatuses();

  // Render Shift Presets List
  renderShiftPresetsSettings();

  // Render Calendar Sync Status Summary
  updateSettingsCalSummary();
}

function updateSettingsCalSummary() {
  const badge = $("#settingsCalStatusBadge");
  const text = $("#settingsCalEventsText");
  const eventsCount = (state.externalEvents || []).length;
  const calType = localStorage.getItem(getUserStorageKey("connected_calendar_type")) || "google";

  if (eventsCount > 0) {
    if (badge) {
      badge.className = "status-pill online";
      badge.style.background = "";
      badge.style.color = "";
      badge.innerHTML = `<span class="status-dot"></span> Povezano (${eventsCount} dogodkov)`;
    }
    if (text) {
      text.textContent = `Povezano z ${calType === "apple" ? "Apple" : "Google"} koledarjem · ${eventsCount} dogodkov na urniku`;
    }
  } else {
    if (badge) {
      badge.className = "status-pill";
      badge.style.background = "var(--surface-soft)";
      badge.style.color = "var(--muted)";
      badge.innerHTML = `<span class="status-dot" style="background: var(--muted);"></span> Pripravljeno`;
    }
    if (text) {
      text.textContent = "Koledar ni povezan · Izberite možnost zgoraj";
    }
  }
}

function renderCustomStatuses() {
  const container = $("#customStatusList");
  if (!container) return;

  const statuses = state.customStatuses || ["Zaposlen", "Študent", "Pogodbenik", "Poskusno delo"];
  if (statuses.length === 0) {
    container.innerHTML = `<p class="empty-state" style="padding: 12px 0;">Ni ustvarjenih statusov.</p>`;
    return;
  }

  container.innerHTML = statuses
    .map((st) => {
      const isDefault = st === "Zaposlen";
      return `
        <div class="custom-status-chip-item">
          <span class="custom-status-dot"></span>
          <span>${st}</span>
          ${!isDefault
          ? `<button type="button" class="delete-status-btn" onclick="handleDeleteCustomStatus('${st.replace(/'/g, "\\'")}')" title="Odstrani status">✕</button>`
          : ""
        }
        </div>
      `;
    })
    .join("");
}

window.handleAddCustomStatus = function (statusName) {
  const trimmed = statusName.trim();
  if (!trimmed) return;
  if (!state.customStatuses) state.customStatuses = ["Zaposlen", "Študent", "Pogodbenik", "Poskusno delo"];
  if (!state.customStatuses.includes(trimmed)) {
    state.customStatuses.push(trimmed);
    localStorage.setItem(getUserStorageKey("custom_statuses"), JSON.stringify(state.customStatuses));
    renderCustomStatuses();
    if (state.selectedEmployeeId) {
      renderEmployeeDetail(state.selectedEmployeeId);
    }
  }
};

window.handleDeleteCustomStatus = function (statusName) {
  if (!state.customStatuses) return;
  state.customStatuses = state.customStatuses.filter((s) => s !== statusName);
  localStorage.setItem(getUserStorageKey("custom_statuses"), JSON.stringify(state.customStatuses));
  renderCustomStatuses();
  if (state.selectedEmployeeId) {
    renderEmployeeDetail(state.selectedEmployeeId);
  }
};

window.currentPresetScopeMode = "single";
window.currentPresetSelectedDays = new Set([1, 2, 3, 4, 5]);

window.setPresetScopeMode = function (mode) {
  window.currentPresetScopeMode = mode;
  document.querySelectorAll(".preset-scope-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-scope") === mode);
  });

  const daysRow = $("#newPresetDaysRow");
  if (mode === "single") {
    if (daysRow) daysRow.style.display = "none";
  } else if (mode === "workweek") {
    window.currentPresetSelectedDays = new Set([1, 2, 3, 4, 5]);
    if (daysRow) daysRow.style.display = "block";
  } else if (mode === "fullweek") {
    window.currentPresetSelectedDays = new Set([1, 2, 3, 4, 5, 6, 0]);
    if (daysRow) daysRow.style.display = "block";
  } else if (mode === "custom") {
    if (daysRow) daysRow.style.display = "block";
  }

  updatePresetDaysPillsUI();
  updatePresetDaysSummary();
};

window.togglePresetDayPill = function (dayNum) {
  const day = Number(dayNum);
  if (!window.currentPresetSelectedDays) {
    window.currentPresetSelectedDays = new Set([1, 2, 3, 4, 5]);
  }
  if (window.currentPresetSelectedDays.has(day)) {
    if (window.currentPresetSelectedDays.size > 1) {
      window.currentPresetSelectedDays.delete(day);
    }
  } else {
    window.currentPresetSelectedDays.add(day);
  }

  window.currentPresetScopeMode = "custom";
  document.querySelectorAll(".preset-scope-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-scope") === "custom");
  });

  updatePresetDaysPillsUI();
  updatePresetDaysSummary();
};

function updatePresetDaysPillsUI() {
  document.querySelectorAll(".preset-day-pill").forEach((pill) => {
    const d = Number(pill.getAttribute("data-day"));
    pill.classList.toggle("active", window.currentPresetSelectedDays ? window.currentPresetSelectedDays.has(d) : false);
  });
}

function updatePresetDaysSummary() {
  const summaryEl = $("#newPresetDaysSummary");
  if (!summaryEl) return;
  const start = $("#newPresetStartTime")?.value || "08:00";
  const end = $("#newPresetEndTime")?.value || "16:00";
  const hoursPerShift = calculateShiftDuration(start, end);
  const count = window.currentPresetSelectedDays ? window.currentPresetSelectedDays.size : 1;
  const total = hoursPerShift * count;
  summaryEl.textContent = `${count} dni (${number.format(total)} ur/teden)`;
}

function renderShiftPresetsSettings() {
  const container = $("#shiftPresetsManageList");
  if (!container) return;

  const presets = state.shiftPresets || DEFAULT_SHIFT_PRESETS;
  if (presets.length === 0) {
    container.innerHTML = `<p class="empty-state" style="padding: 12px 0;">Trenutno nimate nastavljenih hitrih izbir izmene.</p>`;
    return;
  }

  container.innerHTML = presets
    .map((p) => {
      const dur = calculateShiftDuration(p.startTime, p.endTime);
      const isWeekly = Array.isArray(p.days) && p.days.length > 0;
      const daysCount = isWeekly ? p.days.length : 1;
      const totalHours = dur * daysCount;

      let daysBadge = "";
      if (isWeekly) {
        if (p.days.length === 5 && p.days.every((d) => [1, 2, 3, 4, 5].includes(d))) {
          daysBadge = `<span class="chip" style="background: rgba(86, 130, 157, 0.14); color: var(--primary-dark); font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px;">📅 Pon – Pet (5 dni)</span>`;
        } else if (p.days.length === 7) {
          daysBadge = `<span class="chip" style="background: rgba(16, 185, 129, 0.14); color: #047857; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px;">🗓️ Cel teden (7 dni)</span>`;
        } else {
          const dayNames = [1, 2, 3, 4, 5, 6, 0].filter((d) => p.days.includes(d)).map((d) => {
            const idx = (d + 6) % 7;
            return SLO_DAY_HEADERS[idx];
          }).join(", ");
          daysBadge = `<span class="chip" style="background: rgba(86, 130, 157, 0.14); color: var(--primary-dark); font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px;">📅 ${dayNames} (${p.days.length} dni)</span>`;
        }
      } else {
        daysBadge = `<span class="chip" style="background: var(--surface); border: 1px solid var(--line); color: var(--muted); font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 6px;">1 dan</span>`;
      }

      return `
        <article class="shift-preset-manage-item">
          <div class="shift-preset-item-info" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span class="shift-preset-badge">${p.startTime} – ${p.endTime}</span>
            ${daysBadge}
            ${p.label ? `<span class="shift-preset-label" style="font-weight: 700;">${escapeHtml(p.label)}</span>` : ""}
            <span class="shift-preset-duration" style="color: var(--muted); font-size: 11.5px;">(${number.format(totalHours)} ur${isWeekly ? "/teden" : ""})</span>
          </div>
          <button type="button" class="delete-preset-btn" onclick="handleDeleteShiftPreset('${p.id}')" title="Izbriši to hitro izbiro">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
            <span>Izbriši</span>
          </button>
        </article>
      `;
    })
    .join("");
}

window.handleAddShiftPreset = async function (startTime, endTime, label, days = null) {
  if (!startTime || !endTime) return;
  const newPreset = {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "pre_" + Date.now(),
    startTime,
    endTime,
    label: (label || "").trim(),
    days: Array.isArray(days) && days.length > 0 ? days : null,
  };

  if (!state.shiftPresets) {
    state.shiftPresets = [...DEFAULT_SHIFT_PRESETS];
  }
  state.shiftPresets.push(newPreset);
  localStorage.setItem(getUserStorageKey("shift_presets"), JSON.stringify(state.shiftPresets));
  renderShiftPresetsSettings();
  renderShiftModalPresets();

  if (supabaseClient && state.currentUser) {
    try {
      const { error } = await supabaseClient.from("shift_presets").insert([
        {
          id: newPreset.id,
          employer_id: state.currentUser.id,
          start_time: newPreset.startTime,
          end_time: newPreset.endTime,
          label: newPreset.label || null,
          days_of_week: newPreset.days ? JSON.stringify(newPreset.days) : null,
        },
      ]);
      if (error && error.message && error.message.includes("days_of_week")) {
        // Fallback če stolpec še ni bil dodan v Supabase
        await supabaseClient.from("shift_presets").insert([
          {
            id: newPreset.id,
            employer_id: state.currentUser.id,
            start_time: newPreset.startTime,
            end_time: newPreset.endTime,
            label: newPreset.days ? `${newPreset.label || ''} [${newPreset.days.join(',')}]`.trim() : (newPreset.label || null),
          },
        ]);
      }
    } catch (e) {
      console.warn("Supabase insert shift_preset error:", e);
    }
  }
};

window.handleDeleteShiftPreset = async function (presetId) {
  if (!state.shiftPresets) state.shiftPresets = [...DEFAULT_SHIFT_PRESETS];
  state.shiftPresets = state.shiftPresets.filter((p) => p.id !== presetId);
  localStorage.setItem(getUserStorageKey("shift_presets"), JSON.stringify(state.shiftPresets));
  renderShiftPresetsSettings();
  renderShiftModalPresets();

  if (supabaseClient && state.currentUser) {
    try {
      await supabaseClient
        .from("shift_presets")
        .delete()
        .eq("id", presetId)
        .eq("employer_id", state.currentUser.id);
    } catch (e) {
      console.warn("Supabase delete shift_preset error:", e);
    }
  }
};

window.handleEmployeeStatusChange = function (employeeId, newStatus) {
  if (!state.employeeCustomStatuses) state.employeeCustomStatuses = {};
  state.employeeCustomStatuses[employeeId] = newStatus;
  localStorage.setItem(getUserStorageKey("employee_statuses"), JSON.stringify(state.employeeCustomStatuses));

  const emp = state.employees.find((e) => e.id === employeeId);
  if (emp) {
    emp.status = newStatus;
  }
  renderAll();
};

window.handleEmployeeWorkTypeChange = function (employeeId, newType) {
  if (!state.employeeWorkTypes) state.employeeWorkTypes = {};
  state.employeeWorkTypes[employeeId] = newType;
  localStorage.setItem(getUserStorageKey("employee_work_types"), JSON.stringify(state.employeeWorkTypes));

  const emp = state.employees.find((e) => e.id === employeeId);
  const empName = emp ? emp.name : "zaposlenega";
  const label = newType === "part_time" ? "Polovični delovni čas (20h/teden)" : "Polni delovni čas (40h/teden)";
  showToast(`Za ${empName} nastavljen ${label}.`, "success");

  renderEmployeeDetail(employeeId);
};

// Preklopi status izplačila za posamezen sektor zaposlenega
window.toggleSectorPayout = async function (employeeId, sectorId) {
  const monthKey = activeMonth().key;
  const emp = state.employees.find((e) => e.id === employeeId);
  if (!emp || !emp.sectors || !emp.sectors[sectorId]) return;

  const sec = emp.sectors[sectorId];
  const currentPaid = sec.paid?.[monthKey] === true;
  const newPaid = !currentPaid;

  if (!sec.paid) sec.paid = {};
  sec.paid[monthKey] = newPaid;

  // Shrani v localStorage za trajno perzistenco
  const savedPayouts = loadSectorPayoutStatus();
  savedPayouts[getSectorPayoutKey(employeeId, sectorId, monthKey)] = newPaid;

  // Posodobi morebitne zabeležene delovne dneve (rawLogs) v tem sektorju in mesecu
  const secMonthLogs = state.rawLogs.filter(
    (l) => l.userId === employeeId && l.sectorId === sectorId && l.date.startsWith(monthKey)
  );
  secMonthLogs.forEach((l) => {
    l.isPaid = newPaid;
  });

  // Preveri skupni mesečni status zaposlenega
  const allSectors = Object.values(emp.sectors);
  const allSecsPaid = allSectors.every((s) => s.paid?.[monthKey] === true);
  if (!emp.paid) emp.paid = {};
  emp.paid[monthKey] = allSecsPaid;
  savedPayouts[`emp_${employeeId}_${monthKey}`] = allSecsPaid;
  saveSectorPayoutStatus(savedPayouts);

  showToast(`Sektor "${sec.sectorName}": ${newPaid ? "označeno kot izplačano" : "označeno za izplačilo"}.`, "info");
  renderAll();

  // Če obstajajo vnosi v bazi Supabase, posodobi is_paid
  if (supabaseClient && secMonthLogs.length > 0) {
    try {
      const logIds = secMonthLogs.map((l) => l.id);
      await supabaseClient.from("work_logs").update({ is_paid: newPaid }).in("id", logIds);
    } catch (err) {
      console.error("Napaka pri posodobitvi statusa izplačila sektorja:", err);
    }
  }
};

// Odpusti zaposlenega (Prekini povezavo z enim sektorjem ali celotnim podjetjem)
window.handleDismissEmployee = async function (employeeId, specificSectorId = null) {
  const emp = state.employees.find((e) => e.id === employeeId);
  const empName = emp ? emp.name : "tega zaposlenega";

  let targetSectorIds = [];
  if (specificSectorId) {
    targetSectorIds = [specificSectorId];
  } else {
    // Vsi sektorji tega delodajalca
    targetSectorIds = state.sectors.map((s) => s.id);
  }

  const confirmMsg = specificSectorId
    ? `Ali ste prepričani, da želite zaposlenega "${escapeHtml(empName)}" odstraniti iz tega sektorja? Povezava bo prekinjena, vsi pretekli podatki in ure pa bodo trajno ohranjeni v vaši evidenci.`
    : `Ali ste prepričani, da želite odpustiti zaposlenega "${escapeHtml(empName)}"? Povezava bo prekinjena, vsi pretekli podatki, evidence in ure pa ostanejo trajno shranjeni v vašem 4P dashboardu.`;

  const confirmed = await showConfirmDialog({
    title: specificSectorId ? "Odstranitev iz sektorja" : "Odpust zaposlenega",
    message: confirmMsg,
    confirmText: specificSectorId ? "Odstrani" : "Odpusti",
    cancelText: "Prekliči",
    isDanger: true,
  });

  if (!confirmed) return;

  if (!supabaseClient) {
    alert("Ni povezave s podatkovno bazo.");
    return;
  }

  try {
    // 1. Posodobi v workplace_requests kot 'dismissed' (odpuščen s strani delodajalca)
    const { error: reqErr } = await supabaseClient
      .from("workplace_requests")
      .update({
        status: "dismissed",
        is_active: false,
        disconnected_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq("user_id", employeeId)
      .in("workplace_id", targetSectorIds);

    if (reqErr) {
      console.warn("Posodobitev zahteve v 'dismissed' ni uspela, posodabljam status v 'disconnected':", reqErr);
      await supabaseClient
        .from("workplace_requests")
        .update({ status: "disconnected", updated_at: new Date().toISOString() })
        .eq("user_id", employeeId)
        .in("workplace_id", targetSectorIds);
    }

    // 2. Posodobi povezavo v employer_connections na 'disconnected', če je odpuščen iz vseh sektorjev ali celotnega podjetja
    const remainingActiveSectors = getEmployeeAssignedSectors(emp).filter(
      (s) => !targetSectorIds.includes(s.sectorId)
    );
    if (!specificSectorId || remainingActiveSectors.length === 0) {
      await supabaseClient
        .from("employer_connections")
        .update({
          status: "disconnected",
          updated_at: new Date().toISOString()
        })
        .eq("employer_id", state.currentUser.id)
        .eq("user_id", employeeId);
    }

    // 3. Izbriši le PRIHODNJE dodeljene izmene v urniku tega sektorja / delodajalca (pretekle ostanejo za evidenco)
    const todayIso = formatLocalDate(new Date());
    const { error: shiftErr } = await supabaseClient
      .from("schedule_shifts")
      .delete()
      .eq("user_id", employeeId)
      .in("workplace_id", targetSectorIds)
      .gte("date", todayIso);

    if (shiftErr) {
      console.warn("Napaka pri brisanju dodeljenih bodočih izmen:", shiftErr);
    }

    if (specificSectorId && remainingActiveSectors.length > 0) {
      const removedSecName = (state.sectors.find((s) => s.id === specificSectorId)?.name || "izbranega sektorja").replace(/\.+$/, "");
      alert(`Zaposleni "${empName}" je bil odstranjen iz sektorja "${removedSecName}". Pretekli podatki in delovne ure ostanejo shranjeni v evidenci.`);
    } else {
      alert(`Zaposleni "${empName}" je bil uspešno odpuščen. Vsi pretekli podatki in delovne ure so trajno shranjeni v evidenci.`);
    }

    // 3. Ponovno naloži podatke
    await loadAllData();

    // 4. Posodobi pogled profila ali ostani v njem
    const updatedEmp = state.employees.find((e) => e.id === employeeId);
    if (!updatedEmp) {
      window.closeEmployeeDetail();
    } else {
      renderEmployeeDetail(employeeId);
    }
  } catch (err) {
    console.error("Napaka pri odpuščanju zaposlenega:", err);
    alert("Prišlo je do napake: " + (err.message || err));
  }
};

// Dokončno izbriši vse zgodovinske podatke zaposlenega
window.handlePurgeEmployeeHistory = async function (employeeId) {
  const emp = state.employees.find((e) => e.id === employeeId);
  const empName = emp ? emp.name : "tega zaposlenega";
  const targetSectorIds = state.sectors.map((s) => s.id);

  const confirmed = await showConfirmDialog({
    title: "Trajni izbris podatkov zaposlenega",
    message: `Ali ste prepričani, da želite dokončno in nepovratno izbrisati vse pretekle podatke, delovne ure, izmene ter evidenco za zaposlenega "${empName}"? Tega dejanja ni mogoče razveljaviti.`,
    confirmText: "Dokončno izbriši",
    cancelText: "Prekliči",
    isDanger: true,
  });

  if (!confirmed) return;

  try {
    if (supabaseClient) {
      // 1. Izbriši vse delovne ure tega zaposlenega v sektorjih tega delodajalca
      if (targetSectorIds.length > 0) {
        await supabaseClient
          .from("work_logs")
          .delete()
          .eq("user_id", employeeId)
          .in("workplace_id", targetSectorIds);

        // 2. Izbriši vse izmene v urniku
        await supabaseClient
          .from("schedule_shifts")
          .delete()
          .eq("user_id", employeeId)
          .in("workplace_id", targetSectorIds);

        // 3. Izbriši povezave / zahteve
        await supabaseClient
          .from("workplace_requests")
          .delete()
          .eq("user_id", employeeId)
          .in("workplace_id", targetSectorIds);
      } else {
        await supabaseClient
          .from("workplace_requests")
          .delete()
          .eq("user_id", employeeId);
      }

      // 3. Izbriši odsotnosti in odprte izmene (prijave / zavrnitve) tega zaposlenega
      await supabaseClient
        .from("employee_absences")
        .delete()
        .eq("user_id", employeeId)
        .eq("employer_id", state.currentUser.id);

      const employerOpenShiftIds = (state.openShifts || []).map((os) => os.id).filter(Boolean);
      if (employerOpenShiftIds.length > 0) {
        await supabaseClient
          .from("open_shift_signups")
          .delete()
          .eq("user_id", employeeId)
          .in("open_shift_id", employerOpenShiftIds);

        await supabaseClient
          .from("open_shift_declines")
          .delete()
          .eq("user_id", employeeId)
          .in("open_shift_id", employerOpenShiftIds);
      }

      // 4. Počisti še morebitne vire dohodka zaposlenega, povezane s sektorji tega delodajalca
      if (targetSectorIds.length > 0) {
        await supabaseClient
          .from("income_sources")
          .delete()
          .eq("user_id", employeeId)
          .in("workplace_id", targetSectorIds);
      }

      // 5. Izbriši povezavo podjetja v employer_connections
      await supabaseClient
        .from("employer_connections")
        .delete()
        .eq("employer_id", state.currentUser.id)
        .eq("user_id", employeeId);

      if (emp?.connectionId) {
        await supabaseClient
          .from("workplace_requests")
          .delete()
          .eq("connection_id", emp.connectionId);

        await supabaseClient
          .from("employer_connections")
          .delete()
          .eq("id", emp.connectionId)
          .eq("employer_id", state.currentUser.id);
      }
    }

    // 4. Lokalno čiščenje
    state.rawLogs = state.rawLogs.filter(
      (l) => !(l.userId === employeeId && targetSectorIds.includes(l.sectorId))
    );
    state.scheduleShifts = (state.scheduleShifts || []).filter(
      (s) => !(s.userId === employeeId && targetSectorIds.includes(s.workplaceId || s.workplace_id))
    );
    state.employees = state.employees.filter((e) => e.id !== employeeId);

    if (state.employeeWorkTypes) delete state.employeeWorkTypes[employeeId];
    if (state.employeeCustomStatuses) delete state.employeeCustomStatuses[employeeId];

    localStorage.setItem(getUserStorageKey("employee_work_types"), JSON.stringify(state.employeeWorkTypes || {}));
    localStorage.setItem(getUserStorageKey("employee_statuses"), JSON.stringify(state.employeeCustomStatuses || {}));
    localStorage.setItem(getUserStorageKey("schedule_shifts"), JSON.stringify(state.scheduleShifts || []));

    window.closeEmployeeDetail();
    await loadAllData();
    renderAll();
  } catch (err) {
    console.error("Napaka pri trajnem izbrisu podatkov zaposlenega:", err);
    alert("Prišlo je do napake pri izbrisu: " + (err.message || err));
  }
};

// Delete Sector Permanently from Database
window.handleDeleteSector = async function (sectorId, sectorName) {
  const _sec = (state.sectors || []).find((x) => String(x.id) === String(sectorId));
  sectorName = _sec ? _sec.name : (sectorName || "");
  const confirmed = await showConfirmDialog({
    title: "Izbris sektorja",
    message: `Ali ste prepričani, da želite dokončno izbrisati sektor "${sectorName}" iz baze podatkov?`,
    confirmText: "Izbriši sektor",
    cancelText: "Prekliči",
    isDanger: true,
  });
  if (!confirmed) return;

  // 1. Optimistic removal from state
  state.sectors = state.sectors.filter((s) => s.id !== sectorId);
  state.jobs = state.jobs.filter((j) => j.sectorId !== sectorId);
  renderAll();

  // 2. Permanent deletion from Supabase
  if (supabaseClient) {
    try {
      const { error } = await supabaseClient
        .from("workplaces")
        .delete()
        .eq("id", sectorId);

      if (error) {
        console.error("Napaka pri izbrisu sektorja:", error);
        alert(`Napaka pri izbrisu sektorja iz baze: ${error.message}`);
      } else {
        await loadAllData();
      }
    } catch (e) {
      console.error("Exception pri izbrisu sektorja:", e);
    }
  }
};

function renderFilters() {
  const sectorOptions = `
    <option value="all">Vsi sektorji</option>
    ${state.sectors.map((sector) => `<option value="${sector.id}">${escapeHtml(sector.name)}${sector.code ? ` (${escapeHtml(sector.code)})` : ""}</option>`).join("")}
  `;
  if ($("#sectorFilter")) $("#sectorFilter").innerHTML = sectorOptions;
  if ($("#calSectorFilter")) $("#calSectorFilter").innerHTML = sectorOptions;

  const employeeOptions = `
    <option value="all">Vsi zaposleni</option>
    ${state.employees.map((emp) => `<option value="${emp.id}">${escapeHtml(emp.name)}</option>`).join("")}
  `;
  if ($("#calEmployeeFilter")) $("#calEmployeeFilter").innerHTML = employeeOptions;
}

function renderSectorEmployeeRow(employee, sectorId, monthKey) {
  const sec = employee.sectors?.[sectorId];
  if (!sec) return "";

  const secJoined = sec.joinedMonth || employee.joinedMonth || "2000-01";
  const isJoined = monthKey >= secJoined;

  const secLogs = state.rawLogs.filter(
    (l) => l.userId === employee.id && l.sectorId === sectorId && l.date.startsWith(monthKey)
  );

  const hours = sec.hours?.[monthKey] ?? secLogs.reduce((sum, l) => sum + l.hours, 0);
  const travel = sec.travelExpenses?.[monthKey] ?? secLogs.reduce((sum, l) => sum + (l.travelExpenses || 0), 0);

  const baseEarnings = sec.isFixed
    ? (isJoined ? ((Number(sec.netSalary) || 0) + travel) : (hours > 0 ? (hours * (sec.rate || 0) + travel) : travel))
    : (sec.isProject && Number(sec.netSalary) > 0 && hours === 0
      ? (isJoined ? (Number(sec.netSalary) + travel) : travel)
      : (hours * (sec.rate || 0) + travel));
  const earnings = sec.earnings?.[monthKey] !== undefined ? sec.earnings[monthKey] : baseEarnings;

  const { isPaid } = getEmployeeSectorUnpaid(employee, sec, monthKey, earnings, hours, travel, isJoined);

  const effectiveRate = sec.rate || secLogs.find((l) => l.rate > 0)?.rate || (hours > 0 ? Math.round(((earnings - travel) / hours) * 100) / 100 : 0);

  let rateDisplay = "-";
  if (sec.isFixed) {
    const amt = Number(sec.netSalary) || 0;
    rateDisplay = `<span class="pay-type-badge pay-type-fixed" style="font-size: 11px; padding: 2px 7px;">💼 Fiksna${amt > 0 ? ` (${currency.format(amt)})` : ""}</span>`;
  } else if (sec.isProject) {
    const amt = Number(sec.netSalary) || 0;
    rateDisplay = `<span class="pay-type-badge pay-type-project" style="font-size: 11px; padding: 2px 7px;">🚀 Projekt${amt > 0 ? ` (${currency.format(amt)})` : (effectiveRate > 0 ? ` (${currency.format(effectiveRate)}/h)` : "")}</span>`;
  } else {
    rateDisplay = effectiveRate > 0 ? `${currency.format(effectiveRate)}/h` : `<span style="color: var(--muted);">-</span>`;
  }

  const travelDisplay = travel > 0 ? currency.format(travel) : `<span style="color: var(--muted);">-</span>`;
  const status = employee.status || "Zaposlen";

  const paidControl = `
    <label class="paid-toggle" onclick="event.stopPropagation();">
      <input type="checkbox" data-paid-sector-id="${sectorId}" data-paid-emp-id="${employee.id}" ${isPaid ? "checked" : ""} />
      ${paidChip(isPaid)}
    </label>
  `;

  const payIndicatorHTML = renderPaymentStatusIndicator(employee);

  return `
    <tr class="v2-click" style="cursor:pointer;" onclick="openEmployeeDetail('${employee.id}', '${sectorId}', true)">
      <td>
        <div class="v2-person">
          <span class="v2-avatar">${initials(employee.name)}</span>
          <div>
            <div class="v2-person-name" style="display:flex;align-items:center;gap:6px;">${escapeHtml(employee.name)} ${payIndicatorHTML}</div>
            <div class="v2-person-sub" style="${employee.isDisconnected ? "color:#b91c1c;" : ""}">${escapeHtml(status)}</div>
          </div>
        </div>
      </td>
      <td class="num">${number.format(hours)} h</td>
      <td class="num">${rateDisplay}</td>
      <td class="num">${travelDisplay}</td>
      <td class="num"><strong>${currency.format(earnings)}</strong></td>
      <td class="num">${paidControl}</td>
    </tr>
  `;
}

function formatSectorPageTitle(sector) {
  const color = sector.color || "#56829d";
  return `
    <span class="sector-title-wrap" style="display: inline-flex; align-items: center; gap: 10px;">
      <span class="sector-color-dot" style="background-color: ${color}; width: 14px; height: 14px;"></span>
      <span>${escapeHtml(sector.name)}</span>
    </span>
  `;
}

window.openSectorDetail = function (sectorId) {
  state.selectedSectorId = sectorId;
  try {
    sessionStorage.setItem("4p_selected_sector_id", sectorId);
  } catch (e) { }
  const filterEl = $("#sectorDetailEmployeeFilter");
  if (filterEl) filterEl.value = "all";
  if (state.activeView !== "sectors") switchView("sectors");
  else renderSectors();
  const detail = $("#sectorDetailContainer");
  if (detail && window.innerWidth <= 900) detail.scrollIntoView({ behavior: "smooth", block: "start" });
};

window.closeSectorDetail = function () {
  const detail = $("#sectorDetailContainer");
  if (detail) detail.hidden = true;
};

function renderSectorDetail(sectorId) {
  state.selectedSectorId = sectorId;
  const sector = state.sectors.find((item) => item.id === sectorId);
  if (!sector) return;


  const stats = sectorStats(sector.id);
  const color = sector.color || "#56829d";
  const monthObj = activeMonth();
  const monthKey = monthObj.key;

  const detailContainer = $("#sectorDetailContainer");
  if (detailContainer) detailContainer.hidden = false;

  $("#sectorDetailTitle").innerHTML = `<span class="v2-sector-name"><span class="v2-dot" style="width:10px;height:10px;background:${color};"></span>${escapeHtml(sector.name)} · ${escapeHtml(SLO_MONTH_NAMES[monthObj.month])}</span>`;
  if ($("#sectorDetailActiveMonth")) {
    $("#sectorDetailActiveMonth").textContent = monthObj.label;
  }

  const sectorEmployees = state.employees.filter((employee) => Boolean(employee.sectors?.[sector.id]));

  // Posodobi izbirni filter zaposlenih
  const filterEl = $("#sectorDetailEmployeeFilter");
  let selectedEmpId = "all";
  if (filterEl) {
    const prevVal = filterEl.value || "all";
    filterEl.innerHTML = `
      <option value="all">Vsi zaposleni (${sectorEmployees.length})</option>
      ${sectorEmployees.map((emp) => `<option value="${emp.id}">${escapeHtml(emp.name)}</option>`).join("")}
    `;
    if (prevVal === "all" || sectorEmployees.some((e) => e.id === prevVal)) {
      filterEl.value = prevVal;
      selectedEmpId = prevVal;
    } else {
      filterEl.value = "all";
      selectedEmpId = "all";
    }
  }

  let displayedEmployees = sectorEmployees;
  let dispHours = stats.hours;
  let dispEarnings = stats.earnings;
  let dispTravel = stats.travelExpenses;
  let dispUnpaid = stats.unpaid;
  let dispEmpCount = stats.employees;
  let hoursSub = `${monthObj.label} · Vsi zaposleni`;
  let earningsSub = dispTravel > 0 ? `Vključuje ${currency.format(dispTravel)} potnih str.` : `${monthObj.label} · Vsi zaposleni`;
  let unpaidSub = dispUnpaid > 0 ? `Neoznačeno kot plačano (${stats.employees - stats.paidEmployees}/${stats.employees})` : `Vsa izplačila poravnana`;
  let empCountSub = `V sektorju ${escapeHtml(sector.name)}`;

  if (selectedEmpId !== "all") {
    const singleEmp = sectorEmployees.find((e) => e.id === selectedEmpId);
    if (singleEmp) {
      displayedEmployees = [singleEmp];
      const sec = singleEmp.sectors?.[sector.id];
      const secJoined = sec.joinedMonth || singleEmp.joinedMonth || "2000-01";
      const isJoined = monthKey >= secJoined;
      const secLogs = state.rawLogs.filter(
        (l) => l.userId === singleEmp.id && l.sectorId === sector.id && l.date.startsWith(monthKey)
      );
      dispHours = sec.hours?.[monthKey] ?? secLogs.reduce((sum, l) => sum + l.hours, 0);
      dispTravel = sec.travelExpenses?.[monthKey] ?? secLogs.reduce((sum, l) => sum + (l.travelExpenses || 0), 0);
      const baseEarnings = sec.isFixed
        ? (isJoined ? ((Number(sec.netSalary) || 0) + dispTravel) : (dispHours > 0 ? (dispHours * (sec.rate || 0) + dispTravel) : dispTravel))
        : (sec.isProject && Number(sec.netSalary) > 0 && dispHours === 0
          ? (isJoined ? (Number(sec.netSalary) + dispTravel) : dispTravel)
          : (dispHours * (sec.rate || 0) + dispTravel));
      dispEarnings = sec.earnings?.[monthKey] !== undefined ? sec.earnings[monthKey] : baseEarnings;

      const { unpaid: empSecUnpaid, isPaid } = getEmployeeSectorUnpaid(
        singleEmp,
        sec,
        monthKey,
        dispEarnings,
        dispHours,
        dispTravel,
        isJoined
      );
      dispUnpaid = empSecUnpaid;
      dispEmpCount = 1;
      hoursSub = `${monthObj.label} · ${singleEmp.name}`;
      earningsSub = dispTravel > 0 ? `Vključuje ${currency.format(dispTravel)} potnih str.` : `${monthObj.label} · ${singleEmp.name}`;
      unpaidSub = isPaid ? `Izplačano` : (dispUnpaid < dispEarnings ? `Delno izplačano` : `Neoznačeno kot plačano`);
      empCountSub = `Izbrani zaposleni`;
    }
  }

  $("#sectorDetailSubtitle").textContent = selectedEmpId === "all"
    ? `${formatEmployeeCount(stats.employees)} · ${number.format(stats.hours)} h · ${currency.format(stats.earnings)}${sector.notes ? ` · ${sector.notes}` : ""}`
    : `${displayedEmployees[0]?.name || ""} · ${number.format(dispHours)} h · ${currency.format(dispEarnings)}`;

  // Posodobi metrike za izbrani mesec
  if ($("#sectorDetailTotalHours")) {
    $("#sectorDetailTotalHours").textContent = `${number.format(dispHours)} h`;
  }
  if ($("#sectorDetailTotalHoursSub")) {
    $("#sectorDetailTotalHoursSub").textContent = hoursSub;
  }
  if ($("#sectorDetailTotalEarnings")) {
    $("#sectorDetailTotalEarnings").textContent = currency.format(dispEarnings);
  }
  if ($("#sectorDetailTotalEarningsSub")) {
    $("#sectorDetailTotalEarningsSub").textContent = earningsSub;
  }
  if ($("#sectorDetailUnpaidTotal")) {
    $("#sectorDetailUnpaidTotal").textContent = currency.format(dispUnpaid);
  }
  if ($("#sectorDetailUnpaidTotalSub")) {
    $("#sectorDetailUnpaidTotalSub").textContent = unpaidSub;
  }
  if ($("#sectorDetailEmployeeCount")) {
    $("#sectorDetailEmployeeCount").textContent = dispEmpCount;
  }
  if ($("#sectorDetailEmployeeCountSub")) {
    $("#sectorDetailEmployeeCountSub").textContent = empCountSub;
  }

  if (displayedEmployees.length === 0) {
    $("#sectorDetailRows").innerHTML = `<tr><td colspan="6" class="v2-empty">V tem sektorju še ni zaposlenih</td></tr>`;
  } else {
    $("#sectorDetailRows").innerHTML = displayedEmployees
      .map((employee) => renderSectorEmployeeRow(employee, sector.id, monthKey))
      .join("");
  }
}

// ==========================================================================
// Urnik (Shift Scheduler) Helpers & Implementation
// ==========================================================================
const SLO_DAY_NAMES = ["Nedelja", "Ponedeljek", "Torek", "Sreda", "Četrtek", "Petek", "Sobota"];
const SLO_DAY_HEADERS = ["Pon", "Tor", "Sre", "Čet", "Pet", "Sob", "Ned"];

function formatSloDateString(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  const dateObj = new Date(y, m, d);
  const dayName = SLO_DAY_NAMES[dateObj.getDay()];
  return `${dayName}, ${d}. ${m + 1}. ${y}`;
}

function formatEuDateShort(dateStr) {
  if (!dateStr) return "";
  const parts = String(dateStr).split("T")[0].split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parseInt(parts[2], 10)}. ${parseInt(parts[1], 10)}. ${parts[0]}`;
  }
  return dateStr;
}

function getWeekBoundaries(dateObj) {
  const d = new Date(dateObj);
  const day = (d.getDay() + 6) % 7; // 0 = Mon, 6 = Sun
  const monday = new Date(d);
  monday.setDate(d.getDate() - day);
  monday.setHours(0, 0, 0, 0);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + i);
    days.push(dayDate);
  }

  const sunday = days[6];
  return { monday, sunday, days };
}

// ==========================================================================
// Urnik (Shift Scheduler) Implementation
// ==========================================================================
function initDefaultScheduleShifts() {
  if (state.scheduleShifts === null || state.scheduleShifts === undefined) {
    const saved = localStorage.getItem(getUserStorageKey("schedule_shifts"));
    if (saved) {
      try {
        state.scheduleShifts = JSON.parse(saved);
      } catch (e) {
        state.scheduleShifts = [];
      }
    } else {
      state.scheduleShifts = [];
    }
  }
}

function renderSchedule() {
  const container = $("#scheduleContainer");
  if (!container) return;

  initDefaultScheduleShifts();

  const activeMode = state.scheduleMode || "month";
  const schedDate = state.scheduleDate || new Date(currentDate);

  // Update Toggle Button active states
  $$("[data-schedule-mode]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.scheduleMode === activeMode);
  });

  // Populate Sector Filter Dropdown & Quick Sector Pills
  renderScheduleSectorDropdown();
  renderScheduleQuickSectorBar();

  if (typeof updateCalendarSyncUI === "function") {
    updateCalendarSyncUI();
  }

  // Populate Employee Filter Dropdown
  const empSelect = $("#scheduleEmployeeFilter");
  if (empSelect) {
    const currentVal = state.scheduleEmployeeFilter || "all";
    empSelect.innerHTML = `
      <option value="all" ${currentVal === "all" ? "selected" : ""}>Vsi zaposleni</option>
      ${state.employees
        .map((e) => `<option value="${e.id}" ${currentVal === e.id ? "selected" : ""}>${escapeHtml(e.name)}</option>`)
        .join("")}
    `;
  }

  // Filter Shifts
  let filteredShifts = [...(state.scheduleShifts || [])];
  if (state.scheduleSectorFilter && state.scheduleSectorFilter !== "all") {
    filteredShifts = filteredShifts.filter((s) => s.sectorId === state.scheduleSectorFilter);
  }
  if (state.scheduleEmployeeFilter && state.scheduleEmployeeFilter !== "all") {
    filteredShifts = filteredShifts.filter((s) => s.userId === state.scheduleEmployeeFilter);
  }

  let periodShifts = [];
  let periodStart = "";
  let periodEnd = "";

  if (activeMode === "month") {
    const year = schedDate.getFullYear();
    const month = schedDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
    periodStart = `${monthKey}-01`;
    periodEnd = `${monthKey}-${String(daysInMonth).padStart(2, "0")}`;
    const periodLabel = `${SLO_MONTH_NAMES[month]} ${year}`;
    if ($("#schedulePeriodTitle")) $("#schedulePeriodTitle").textContent = periodLabel;
    renderScheduleMonthView(container, schedDate, filteredShifts);
    periodShifts = filteredShifts.filter((s) => s.date.startsWith(monthKey));
  } else {
    const { monday, sunday, days } = getWeekBoundaries(schedDate);
    const mon3 = (d) => SLO_MONTH_NAMES[d.getMonth()].slice(0, 3).toLowerCase();
    const periodLabel = monday.getMonth() === sunday.getMonth()
      ? `${monday.getDate()}.–${sunday.getDate()}. ${mon3(sunday)} ${sunday.getFullYear()}`
      : `${monday.getDate()}. ${mon3(monday)} – ${sunday.getDate()}. ${mon3(sunday)} ${sunday.getFullYear()}`;
    if ($("#schedulePeriodTitle")) $("#schedulePeriodTitle").textContent = periodLabel;
    renderScheduleWeekView(container, days, filteredShifts);

    periodStart = formatLocalDate(monday);
    periodEnd = formatLocalDate(sunday);
    periodShifts = filteredShifts.filter((s) => s.date >= periodStart && s.date <= periodEnd);
  }

  // Enriched open shifts in current period (respecting active filters)
  const enrichedOpenShifts = getEnrichedOpenShifts();
  const periodOpenShifts = enrichedOpenShifts.filter((os) => {
    if (os.date < periodStart || os.date > periodEnd) return false;
    if (state.scheduleSectorFilter && state.scheduleSectorFilter !== "all" && os.sectorId !== state.scheduleSectorFilter) return false;
    if (state.scheduleEmployeeFilter && state.scheduleEmployeeFilter !== "all") {
      const isSignedUp = (os.signups || []).some((su) => su.userId === state.scheduleEmployeeFilter);
      if (!isSignedUp) return false;
    }
    return true;
  });

  const openShiftsByDate = new Map();
  periodOpenShifts.forEach((os) => {
    if (!openShiftsByDate.has(os.date)) openShiftsByDate.set(os.date, []);
    openShiftsByDate.get(os.date).push(os);
  });

  const regularPeriodShifts = periodShifts.filter(
    (s) => !isShiftFromOpenShift(s, openShiftsByDate.get(s.date) || [])
  );

  // Update Summary Stats
  const regularHours = regularPeriodShifts.reduce((sum, s) => sum + (Number(s.hours) || 0), 0);
  const openFilledHours = periodOpenShifts.reduce(
    (sum, os) => sum + ((os.signups ? os.signups.length : 0) * (Number(os.hours) || 0)),
    0
  );
  const totalHours = regularHours + openFilledHours;
  const filledOpenSpotsCount = periodOpenShifts.reduce(
    (sum, os) => sum + (os.signups ? os.signups.length : 0),
    0
  );
  const totalShiftsCount = regularPeriodShifts.length + filledOpenSpotsCount;

  const uniqueEmpsSet = new Set(regularPeriodShifts.map((s) => s.userId).filter(Boolean));
  periodOpenShifts.forEach((os) => {
    (os.signups || []).forEach((su) => {
      if (su.userId) uniqueEmpsSet.add(su.userId);
    });
  });

  const freeOpenSpots = periodOpenShifts.reduce(
    (sum, os) => sum + Math.max(0, (Number(os.requiredSpots) || 1) - (os.signups ? os.signups.length : 0)),
    0
  );

  // Count working absence days inside the viewed period
  let absenceDaysCount = 0;
  if (periodStart && periodEnd) {
    let allowedSectorUserIds = null;
    if (state.scheduleSectorFilter && state.scheduleSectorFilter !== "all" && typeof window.getAssignedSectorsForEmployee === "function") {
      allowedSectorUserIds = new Set(
        (state.employees || [])
          .filter((emp) => window.getAssignedSectorsForEmployee(emp.id).some((sec) => String(sec.id) === String(state.scheduleSectorFilter)))
          .map((emp) => emp.id)
      );
    }
    const [sy, sm, sd] = periodStart.split("-").map(Number);
    const [ey, em, ed] = periodEnd.split("-").map(Number);
    const cur = new Date(sy, sm - 1, sd);
    const endDt = new Date(ey, em - 1, ed);
    while (cur <= endDt) {
      const dow = cur.getDay();
      if (dow !== 0 && dow !== 6) {
        const dStr = formatLocalDate(cur);
        let dayAbs = getAbsencesForDate(dStr);
        if (allowedSectorUserIds) {
          dayAbs = dayAbs.filter((ab) => allowedSectorUserIds.has(ab.userId));
        }
        absenceDaysCount += dayAbs.length;
      }
      cur.setDate(cur.getDate() + 1);
    }
  }

  if ($("#scheduleTotalHours")) $("#scheduleTotalHours").textContent = `${number.format(totalHours)} h`;
  if ($("#scheduleTotalShifts")) $("#scheduleTotalShifts").textContent = totalShiftsCount;
  if ($("#scheduleActiveEmployees")) $("#scheduleActiveEmployees").textContent = uniqueEmpsSet.size;
  if ($("#scheduleOpenShiftsStat")) {
    if (periodOpenShifts.length === 0) {
      $("#scheduleOpenShiftsStat").textContent = "0";
    } else if (freeOpenSpots > 0) {
      $("#scheduleOpenShiftsStat").textContent = `${periodOpenShifts.length} (${freeOpenSpots} prosto)`;
    } else {
      $("#scheduleOpenShiftsStat").textContent = `${periodOpenShifts.length} (zasedeno)`;
    }
  }
  if ($("#scheduleAbsencesStat")) {
    const dayWord = absenceDaysCount === 1 ? "dan" : (absenceDaysCount === 2 ? "dneva" : "dni");
    $("#scheduleAbsencesStat").textContent = `${absenceDaysCount} ${dayWord}`;
  }
}

function renderScheduleQuickSectorBar() {
  const bar = $("#scheduleQuickSectorBar");
  if (!bar) return;
  const sectors = state.sectors || [];
  if (sectors.length === 0) {
    bar.innerHTML = "";
    return;
  }
  const activeVal = state.scheduleSectorFilter || "all";
  bar.innerHTML = `
    <button type="button" class="schedule-sector-pill ${activeVal === "all" ? "active" : ""}" onclick="setScheduleSectorFilter('all')">
      Vsa mesta
    </button>
    ${sectors
      .map((s) => {
        const isActive = String(activeVal) === String(s.id);
        const color = s.color || "#56829d";
        return `
          <button type="button" class="schedule-sector-pill ${isActive ? "active" : ""}" onclick="setScheduleSectorFilter('${s.id}')">
            <span class="schedule-sector-pill-dot" style="background: ${isActive ? "#ffffff" : color};"></span>
            <span>${escapeHtml(s.name)}</span>
          </button>
        `;
      })
      .join("")}
  `;
}

function renderScheduleSectorDropdown() {
  const secSelect = $("#scheduleSectorFilter");
  if (!secSelect) return;

  const currentVal = state.scheduleSectorFilter || "all";
  secSelect.innerHTML = `
    <option value="all" ${currentVal === "all" ? "selected" : ""}>Vsa delovna mesta</option>
    ${state.sectors
      .map((s) => `<option value="${s.id}" ${currentVal === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`)
      .join("")}
  `;
}

window.setScheduleSectorFilter = function (sectorId) {
  state.scheduleSectorFilter = sectorId;
  const secSelect = $("#scheduleSectorFilter");
  if (secSelect) secSelect.value = sectorId;
  renderSchedule();
};

function getSpotsLabel(n) {
  if (n === 1) return "prosto mesto";
  if (n === 2) return "prosti mesti";
  if (n === 3 || n === 4) return "prosta mesta";
  return "prostih mest";
}

function getEnrichedOpenShifts() {
  const openShifts = state.openShifts || [];
  const scheduleShifts = state.scheduleShifts || [];

  return openShifts.map((os) => {
    const signups = [...(os.signups || [])];

    // Check if any schedule shift belongs to this open shift
    const matchingShifts = scheduleShifts.filter((s) => {
      if (s.openShiftId && s.openShiftId === os.id) return true;
      if (s.note === "Odprta izmena" && s.date === os.date && s.sectorId === os.sectorId) return true;
      return false;
    });

    matchingShifts.forEach((s) => {
      const alreadyPresent = signups.some((su) => su.userId === s.userId || (su.userName && su.userName === s.userName));
      if (!alreadyPresent) {
        signups.push({
          id: s.id,
          userId: s.userId,
          userName: s.userName || "Zaposleni",
        });
      }
    });

    return {
      ...os,
      signups,
    };
  });
}

function isShiftFromOpenShift(s, openShiftsOnDay) {
  if (s.openShiftId) return true;
  if (s.note === "Odprta izmena") return true;
  if (openShiftsOnDay && openShiftsOnDay.length > 0) {
    const match = openShiftsOnDay.some((os) => {
      const userSignedUp = (os.signups || []).some(
        (su) => su.userId === s.userId || (su.userName && su.userName === s.userName)
      );
      if (userSignedUp && (os.sectorId === s.sectorId || (os.startTime === s.startTime && os.endTime === s.endTime))) {
        return true;
      }
      return false;
    });
    if (match) return true;
  }
  return false;
}

function renderScheduleMonthView(container, dateObj, shifts) {
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();
  const todayStr = formatLocalDate(new Date());

  const firstDay = new Date(year, month, 1);
  const startDayIndex = (firstDay.getDay() + 6) % 7; // Mon = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const shiftsByDate = new Map();
  shifts.forEach((shift) => {
    if (!shiftsByDate.has(shift.date)) shiftsByDate.set(shift.date, []);
    shiftsByDate.get(shift.date).push(shift);
  });

  let html = `<div class="cal-month-grid">`;
  SLO_DAY_HEADERS.forEach((dayHeader, idx) => {
    const isWeekend = idx === 5 || idx === 6;
    html += `<div class="cal-month-day-header ${isWeekend ? "is-weekend" : ""}">${dayHeader}</div>`;
  });

  // Previous month trailing days
  for (let i = startDayIndex - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    const prevDate = new Date(year, month - 1, dayNum);
    const prevDateStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    const prevHoliday = getSlovenianHolidayName(prevDateStr);
    html += `
      <div class="schedule-month-cell outside-month ${prevHoliday ? "is-holiday" : ""}">
        <div class="schedule-cell-top">
          <div style="display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; overflow: hidden;">
            <span class="cal-day-num outside-num">${dayNum}</span>
            ${prevHoliday ? `<span class="cal-holiday-badge outside-holiday" title="${escapeHtml(prevHoliday)}">${escapeHtml(prevHoliday)}</span>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  // Current month days
  const enrichedOpenShifts = getEnrichedOpenShifts();
  const openShiftsByDate = new Map();
  enrichedOpenShifts.forEach((os) => {
    if (state.scheduleSectorFilter && state.scheduleSectorFilter !== "all" && os.sectorId !== state.scheduleSectorFilter) return;
    if (state.scheduleEmployeeFilter && state.scheduleEmployeeFilter !== "all") {
      const isSignedUp = (os.signups || []).some((su) => su.userId === state.scheduleEmployeeFilter);
      if (!isSignedUp) return;
    }
    if (!openShiftsByDate.has(os.date)) openShiftsByDate.set(os.date, []);
    openShiftsByDate.get(os.date).push(os);
  });

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const holidayName = getSlovenianHolidayName(dateStr);
    const dayShifts = shiftsByDate.get(dateStr) || [];
    const dayOpenShifts = [...(openShiftsByDate.get(dateStr) || [])].sort((a, b) =>
      (a.startTime || "").localeCompare(b.startTime || "")
    );
    const regularDayShifts = dayShifts
      .filter((s) => !isShiftFromOpenShift(s, dayOpenShifts))
      .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
    const totalDayHours =
      regularDayShifts.reduce((sum, s) => sum + (Number(s.hours) || 0), 0) +
      dayOpenShifts.reduce((sum, os) => sum + ((os.signups ? os.signups.length : 0) * (Number(os.hours) || 0)), 0);
    const isToday = dateStr === todayStr;

    const dayExtEvents = (state.showExternalEvents !== false && state.externalEvents)
      ? [...state.externalEvents.filter((e) => e.date === dateStr)].sort((a, b) =>
          (a.startTime || "").localeCompare(b.startTime || "")
        )
      : [];

    const cellItems = [];

    dayExtEvents.forEach((ev) => {
      cellItems.push(`
        <div class="cal-personal-event-chip" onclick="event.stopPropagation();" title="Osebni dogodek: ${escapeHtml(ev.title)}${ev.startTime ? ` (${ev.startTime}–${ev.endTime})` : ""}">
          <span class="cal-personal-dot"></span>
          <span class="cal-personal-text">${ev.startTime ? `<strong>${ev.startTime}</strong> ` : ""}${escapeHtml(ev.title)}</span>
        </div>
      `);
    });

    dayOpenShifts.forEach((s) => {
      const color = s.color || "#d97706";
      const signupsCount = s.signups ? s.signups.length : 0;
      const isFull = signupsCount >= s.requiredSpots;
      cellItems.push(`
        <div class="schedule-shift-chip is-open-shift ${isFull ? "is-full" : ""}" style="--shift-accent: ${isFull ? "#10b981" : color};" onclick="event.stopPropagation(); openOpenShiftDetailsModal('${s.id}')" title="Odprta izmena (${escapeHtml(s.sectorName)}): ${signupsCount}/${s.requiredSpots} prijavljenih. Kliknite za podrobnosti.">
          <div class="schedule-shift-chip-row">
            <span class="schedule-shift-chip-open-title">${escapeHtml(s.sectorName || "Odprta izmena")}</span>
            <span class="schedule-open-spots-pill ${isFull ? "is-full" : ""}">${signupsCount}/${s.requiredSpots}</span>
          </div>
          <div class="schedule-shift-chip-meta">
            <span class="schedule-shift-chip-time">${s.startTime}–${s.endTime}</span>
            <span class="schedule-shift-chip-open-tag">${isFull ? "Zasedeno" : "Odprta"} · ${number.format(s.hours)}h</span>
          </div>
        </div>
      `);
    });

    regularDayShifts.forEach((s) => {
      const color = s.color || "#56829d";
      const noteText = s.note ? formatShiftNoteChip(s.note) : "";
      cellItems.push(`
        <div class="schedule-shift-chip" style="--shift-accent: ${color}; border-left-color: ${color};" onclick="event.stopPropagation(); openShiftModal('${s.id}')" title="${escapeHtml(s.userName)} · ${escapeHtml(s.sectorName)} (${s.startTime}–${s.endTime})">
          <div class="schedule-shift-chip-row">
            <strong class="schedule-shift-chip-emp">${escapeHtml(s.userName)}</strong>
            <span class="schedule-shift-chip-hours">${number.format(s.hours)}h</span>
          </div>
          <div class="schedule-shift-chip-meta">
            <span class="schedule-shift-chip-time">${s.startTime}–${s.endTime}</span>
            <span class="schedule-shift-chip-sector" style="color: ${color};">${escapeHtml(s.sectorName)}</span>
          </div>
          ${noteText ? `<span class="schedule-shift-chip-note">${noteText}</span>` : ""}
        </div>
      `);
    });

    const dayAbsences = getAbsencesForDate(dateStr);
    const hasAbsence = dayAbsences.length > 0;
    dayAbsences.forEach((ab) => {
      cellItems.push(`
        <div class="schedule-absence-chip ${ab.type}" onclick="event.stopPropagation(); openAbsenceModal('${ab.userId}', '${dateStr}')" title="Odsoten: ${escapeHtml(ab.userName)} (${getAbsenceTypeLabel(ab.type)}, ${ab.hoursPerDay}h). Kliknite za urejanje.">
          <span class="schedule-absence-name">${escapeHtml(ab.userName)}</span>
          <span class="schedule-absence-tag">${getAbsenceTypeShortLabel(ab.type)}</span>
        </div>
      `);
    });

    // Pike za telefon (barva sektorja; oranžna za odprto izmeno)
    const dotColors = [];
    regularDayShifts.forEach((sh) => { const c = sh.color || "#56829d"; if (!dotColors.includes(c)) dotColors.push(c); });
    if (dayOpenShifts.length > 0) dotColors.push("#d97706");
    if (hasAbsence) dotColors.push("#16a34a");
    const dotsHtml = dotColors.length ? `<span class="v2-cell-dots">${dotColors.slice(0, 4).map((c) => `<i style="background:${c}"></i>`).join("")}</span>` : "";

    const MAX_VISIBLE_ITEMS = 4;
    let visibleItemsHtml = "";
    if (cellItems.length <= MAX_VISIBLE_ITEMS) {
      visibleItemsHtml = cellItems.join("");
    } else {
      const extraCount = cellItems.length - 3;
      visibleItemsHtml =
        cellItems.slice(0, 3).join("") +
        `<button type="button" class="schedule-more-items-btn" onclick="event.stopPropagation(); openDayDetailsModal('${dateStr}')">+${extraCount} več vnosov</button>`;
    }

    html += `
      <div class="schedule-month-cell ${hasAbsence ? "has-absence" : ""} ${isToday ? "is-today" : ""} ${holidayName ? "is-holiday" : ""}" onclick="openDayDetailsModal('${dateStr}')">
        <div class="schedule-cell-top">
          <div class="schedule-cell-day-left">
            <span class="cal-day-num ${isToday ? "is-today-badge" : ""}">${d}</span>
            ${isToday ? `<span class="today-indicator-pill">Danes</span>` : ""}
            ${holidayName ? `<span class="cal-holiday-badge" title="${escapeHtml(holidayName)}">${escapeHtml(holidayName)}</span>` : ""}
          </div>
          <div class="schedule-cell-day-right">
            ${totalDayHours > 0 ? `<span class="cal-day-hours-badge" title="${number.format(totalDayHours)} načrtovanih ur">${number.format(totalDayHours)} h</span>` : ""}
            <button type="button" class="schedule-quick-add-btn" onclick="event.stopPropagation(); openShiftModal(null, '${dateStr}')" title="Dodaj izmeno za ta dan">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
          </div>
        </div>
        <div class="schedule-cell-shifts-wrap">
          ${visibleItemsHtml}
        </div>
        ${dotsHtml}
      </div>
    `;
  }

  // Next month trailing days
  const totalCells = startDayIndex + daysInMonth;
  const remainingCells = (7 - (totalCells % 7)) % 7;
  for (let n = 1; n <= remainingCells; n++) {
    const nextDate = new Date(year, month + 1, n);
    const nextDateStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}-${String(n).padStart(2, "0")}`;
    const nextHoliday = getSlovenianHolidayName(nextDateStr);
    html += `
      <div class="schedule-month-cell outside-month ${nextHoliday ? "is-holiday" : ""}">
        <div class="schedule-cell-top">
          <div style="display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; overflow: hidden;">
            <span class="cal-day-num outside-num">${n}</span>
            ${nextHoliday ? `<span class="cal-holiday-badge outside-holiday" title="${escapeHtml(nextHoliday)}">${escapeHtml(nextHoliday)}</span>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  html += `</div>`;
  container.innerHTML = html;
}

function renderScheduleWeekView(container, days, shifts) {
  const todayStr = formatLocalDate(new Date());
  const enrichedOpenShifts = getEnrichedOpenShifts();
  const sectorFilter = state.scheduleSectorFilter && state.scheduleSectorFilter !== "all" ? state.scheduleSectorFilter : null;
  const empFilter = state.scheduleEmployeeFilter && state.scheduleEmployeeFilter !== "all" ? state.scheduleEmployeeFilter : null;
  const shortT = (t) => String(t || "").replace(/^0(\d)/, "$1").replace(/:00$/, "");
  const firstName = (n) => String(n || "").split(" ")[0];

  const dayStrs = days.map((dt) => formatLocalDate(dt));
  const weekShifts = shifts.filter((s) => dayStrs.includes(s.date));

  const openByDate = new Map();
  enrichedOpenShifts.forEach((os) => {
    if (!dayStrs.includes(os.date)) return;
    if (sectorFilter && os.sectorId !== sectorFilter) return;
    if (empFilter && !(os.signups || []).some((su) => su.userId === empFilter)) return;
    if (!openByDate.has(os.date)) openByDate.set(os.date, []);
    openByDate.get(os.date).push(os);
  });
  const regular = weekShifts.filter((s) => !isShiftFromOpenShift(s, openByDate.get(s.date) || []));

  // Vrstice: zaposleni z izmenami v tednu + aktivni zaposleni (glede na filtre)
  const rowIds = new Set(regular.map((s) => s.userId));
  state.employees
    .filter((e) => !e.isDisconnected && !e.isInvited)
    .filter((e) => !empFilter || e.id === empFilter)
    .filter((e) => !sectorFilter || Boolean(e.sectors?.[sectorFilter]))
    .forEach((e) => rowIds.add(e.id));
  if (empFilter) [...rowIds].forEach((id) => { if (id !== empFilter) rowIds.delete(id); });
  const rows = [...rowIds].map((id) => {
    const emp = state.employees.find((e) => e.id === id);
    const any = regular.find((s) => s.userId === id);
    const name = emp?.name || any?.userName || "Zaposleni";
    const secName = (emp ? Object.values(emp.sectors || {}).map((x) => x.sectorName).filter(Boolean)[0] : null) || any?.sectorName || "";
    const hours = regular.filter((s) => s.userId === id).reduce((sum, s) => sum + (Number(s.hours) || 0), 0);
    return { id, name, secName, hours };
  }).sort((a, b) => a.name.localeCompare(b.name, "sl"));

  const absencesFor = (dateStr) => getAbsencesForDate(dateStr).filter((ab) => !empFilter || ab.userId === empFilter);
  const hasOpenWeek = [...openByDate.values()].some((list) => list.length > 0);

  const shiftPill = (s) => {
    const color = s.color || "#56829d";
    return `<button type="button" class="v2-pill" style="background:${color}1f;color:#0f172a;box-shadow:inset 3px 0 0 ${color};" onclick="event.stopPropagation(); openShiftModal('${s.id}')" title="${escapeHtml(s.userName)} · ${escapeHtml(s.sectorName)} (${s.startTime}–${s.endTime})">${shortT(s.startTime)}–${shortT(s.endTime)}<small>${escapeHtml(s.sectorName || "")}</small></button>`;
  };
  const openPill = (os) => {
    const cnt = os.signups ? os.signups.length : 0;
    return `<button type="button" class="v2-pill v2-pill-open" onclick="event.stopPropagation(); openOpenShiftDetailsModal('${os.id}')">${shortT(os.startTime)}–${shortT(os.endTime)}<small>${escapeHtml(os.sectorName || "Odprta")} · ${cnt}/${os.requiredSpots}</small></button>`;
  };

  // --- Namizje: mreža zaposleni × dnevi ---
  let html = `<div class="v2-week"><div class="v2-week-grid">`;
  html += `<div class="v2-wk-name v2-wk-head"><small>Zaposleni</small></div>`;
  days.forEach((dt, idx) => {
    const ds = dayStrs[idx];
    const hol = getSlovenianHolidayName(ds);
    html += `<div class="v2-wk-head ${hol ? "is-holiday" : ""} ${ds === todayStr ? "is-today" : ""}" title="${hol ? escapeHtml(hol) : ""}" style="cursor:pointer;" onclick="openDayDetailsModal('${ds}')"><small>${SLO_DAY_HEADERS[idx]}${hol ? ` · ${escapeHtml(hol.length > 14 ? "Praznik" : hol)}` : ""}</small><b>${dt.getDate()}</b></div>`;
  });
  if (hasOpenWeek) {
    html += `<div class="v2-wk-name" style="background:#fffbeb;">Odprte izmene<small>Prijavi se lahko vsak</small></div>`;
    dayStrs.forEach((ds) => {
      html += `<div class="v2-wk-cell" style="background:#fffbeb;" onclick="openShiftModal(null, '${ds}', null, true)">${(openByDate.get(ds) || []).map(openPill).join("")}</div>`;
    });
  }
  if (rows.length === 0) {
    html += `<div class="v2-wk-name" style="grid-column: 1 / -1; color: var(--v2-muted); font-weight: 500;">V tem tednu ni izmen. Klikni + Nova izmena.</div>`;
  }
  rows.forEach((r) => {
    html += `<div class="v2-wk-name">${escapeHtml(r.name)}<small>${number.format(r.hours)} h${r.secName ? ` · ${escapeHtml(r.secName)}` : ""}</small></div>`;
    dayStrs.forEach((ds) => {
      const hol = getSlovenianHolidayName(ds);
      const cellShifts = regular.filter((s) => s.userId === r.id && s.date === ds).sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
      const abs = absencesFor(ds).filter((ab) => ab.userId === r.id);
      const absHtml = abs.map((ab) => `<button type="button" class="v2-pill v2-pill-abs" onclick="event.stopPropagation(); openAbsenceModal('${ab.userId}', '${ds}')">${escapeHtml(getAbsenceTypeShortLabel(ab.type))}</button>`).join("");
      html += `<div class="v2-wk-cell ${hol ? "is-holiday" : ""}" title="Dodaj izmeno" onclick="openShiftModal(null, '${ds}')">${absHtml}${cellShifts.map(shiftPill).join("")}</div>`;
    });
  });
  html += `</div></div>`;

  // --- Telefon: trak z dnevi + seznam izmen izbranega dne ---
  let selDay = state.scheduleMobileDay;
  if (!selDay || !dayStrs.includes(selDay)) selDay = dayStrs.includes(todayStr) ? todayStr : dayStrs[0];
  state.scheduleMobileDay = selDay;
  html += `<div class="v2-week-mobile"><div class="v2-wm-days">`;
  days.forEach((dt, idx) => {
    const ds = dayStrs[idx];
    const has = regular.some((s) => s.date === ds) || (openByDate.get(ds) || []).length > 0;
    const hol = getSlovenianHolidayName(ds);
    html += `<button type="button" class="v2-wm-day ${ds === selDay ? "is-selected" : ""} ${hol ? "is-holiday" : ""}" onclick="selectScheduleMobileDay('${ds}')" aria-pressed="${ds === selDay}"><small>${SLO_DAY_HEADERS[idx]}</small><b>${dt.getDate()}</b>${has ? "<i></i>" : "<i style='background:transparent'></i>"}</button>`;
  });
  html += `</div>`;
  const selIdx = dayStrs.indexOf(selDay);
  const selDate = days[selIdx];
  const selHol = getSlovenianHolidayName(selDay);
  const selShifts = regular.filter((s) => s.date === selDay).sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  const selOpen = openByDate.get(selDay) || [];
  const selAbs = absencesFor(selDay);
  const selHours = selShifts.reduce((sum, s) => sum + (Number(s.hours) || 0), 0);
  const shiftWord = (n) => (n === 1 ? "izmena" : n === 2 ? "izmeni" : n < 5 ? "izmene" : "izmen");
  html += `<div class="v2-wm-head"><h3>${SLO_DAY_NAMES[selDate.getDay()]}, ${selDate.getDate()}. ${SLO_MONTH_NAMES[selDate.getMonth()].toLowerCase()}</h3><p style="${selHol ? "color:#9a3412;font-weight:600;" : ""}">${selHol ? `${escapeHtml(selHol)} · ` : ""}${selShifts.length} ${shiftWord(selShifts.length)} · ${number.format(selHours)} h${selOpen.length ? ` · ${selOpen.length} odprta` : ""}</p></div>`;
  selOpen.forEach((os) => {
    html += `<button type="button" class="v2-wm-item is-open" onclick="openOpenShiftDetailsModal('${os.id}')"><span class="v2-wm-time">${shortT(os.startTime)}<span>${shortT(os.endTime)}</span></span><span><strong>Odprta izmena</strong><br><span class="v2-small" style="color:inherit">${escapeHtml(os.sectorName || "")} · ${(os.signups || []).length}/${os.requiredSpots} prijavljenih</span></span></button>`;
  });
  selAbs.forEach((ab) => {
    html += `<button type="button" class="v2-wm-item is-abs" onclick="openAbsenceModal('${ab.userId}', '${selDay}')"><span class="v2-wm-time">Ves dan</span><span><strong>${escapeHtml(ab.userName)}</strong><br><span class="v2-small">${escapeHtml(getAbsenceTypeLabel(ab.type))}</span></span></button>`;
  });
  selShifts.forEach((s) => {
    html += `<button type="button" class="v2-wm-item" onclick="openShiftModal('${s.id}')"><span class="v2-wm-time">${shortT(s.startTime)}<span>${shortT(s.endTime)}</span></span><span><strong>${escapeHtml(s.userName)}</strong><br><span class="v2-small" style="display:inline-flex;align-items:center;gap:6px;"><span class="v2-dot" style="background:${s.color || "#56829d"}"></span>${escapeHtml(s.sectorName || "")} · ${number.format(s.hours)} h</span></span></button>`;
  });
  if (selShifts.length === 0 && selOpen.length === 0 && selAbs.length === 0) {
    html += `<p class="v2-empty">Za ta dan ni izmen.</p>`;
  }
  html += `<button type="button" class="v2-btn v2-btn-ghost v2-wm-add" onclick="openShiftModal(null, '${selDay}')">+ Dodaj izmeno za ta dan</button></div>`;

  container.innerHTML = html;
}

window.selectScheduleMobileDay = function (dateStr) {
  state.scheduleMobileDay = dateStr;
  renderSchedule();
};


// Modal open/close and presets for Shift Planner
window.setShiftModalType = function (type) {
  const modalShiftTypeInput = $("#modalShiftType");
  if (modalShiftTypeInput) modalShiftTypeInput.value = type;

  const btnAssigned = $("#shiftTypeAssigned");
  const btnOpen = $("#shiftTypeOpen");
  const empGroup = $("#shiftEmployeeGroup");
  const spotsGroup = $("#shiftSpotsGroup");
  const empSelect = $("#modalShiftEmployee");
  const titleEl = $("#shiftModalTitle");
  const saveBtn = $("#saveShiftBtn");
  const isEditing = Boolean($("#modalShiftId")?.value);

  if (btnAssigned) {
    btnAssigned.classList.toggle("active", type !== "open");
    btnAssigned.removeAttribute("style");
  }
  if (btnOpen) {
    btnOpen.classList.toggle("active", type === "open");
    btnOpen.removeAttribute("style");
  }

  if (type === "open") {
    if (empGroup) empGroup.style.display = "none";
    if (spotsGroup) spotsGroup.style.display = "flex";
    if (empSelect) empSelect.removeAttribute("required");
    if (titleEl) {
      titleEl.textContent = isEditing ? "Uredi odprto izmeno" : "Objavi odprto izmeno";
    }
    if (saveBtn) saveBtn.textContent = isEditing ? "Shrani spremembe" : "Objavi odprto izmeno";
  } else {
    if (empGroup) empGroup.style.display = "flex";
    if (spotsGroup) spotsGroup.style.display = "none";
    if (empSelect) empSelect.setAttribute("required", "required");
    if (titleEl) {
      titleEl.textContent = isEditing ? "Uredi izmeno" : "Dodaj zaposlenega na urnik";
    }
    if (saveBtn) saveBtn.textContent = isEditing ? "Shrani spremembe" : "Shrani na urnik";
  }

  if (typeof window.populateModalShiftSectors === "function") {
    window.populateModalShiftSectors($("#modalShiftSector")?.value || null);
  }
  if (typeof window.updateShiftRecurrenceCalculation === "function") {
    window.updateShiftRecurrenceCalculation();
  }
};

// ===== URNIK: Ponavljajoče in večdnevne izmene (State & Helpers) =====
window.shiftRecurrenceMode = "single";
window.selectedShiftDays = new Set([1, 2, 3, 4, 5]); // Pon - Pet

function computeFridayOfWeek(dateStr) {
  if (!dateStr) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay(); // 0=Ned, 1=Pon...
  let diff = 5 - day;
  if (diff < 0) diff += 7;
  const fri = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + diff);
  return formatLocalDate(fri);
}

function getDatesInRange(startStr, endStr, selectedDays) {
  if (!startStr || !endStr) return [];
  const [sy, sm, sd] = startStr.split("-").map(Number);
  const [ey, em, ed] = endStr.split("-").map(Number);
  const start = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  if (end < start) return [];

  const dates = [];
  const curr = new Date(start);
  let safety = 0;
  while (curr <= end && safety < 120) {
    if (selectedDays.has(curr.getDay())) {
      const y = curr.getFullYear();
      const m = String(curr.getMonth() + 1).padStart(2, "0");
      const d = String(curr.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
    }
    curr.setDate(curr.getDate() + 1);
    safety++;
  }
  return dates;
}

window.setShiftDateMode = function (mode) {
  window.shiftRecurrenceMode = mode;
  const btnSingle = $("#shiftModeSingle");
  const btnRepeat = $("#shiftModeRepeat");
  const singleSec = $("#shiftSingleDateSection");
  const repeatSec = $("#shiftRepeatDateSection");
  const singleDateInput = $("#modalShiftDate");
  const startDateInput = $("#modalShiftStartDate");
  const endDateInput = $("#modalShiftEndDate");

  if (mode === "repeat") {
    if (btnRepeat) btnRepeat.classList.add("active");
    if (btnSingle) btnSingle.classList.remove("active");
    if (singleSec) singleSec.style.display = "none";
    if (repeatSec) repeatSec.style.display = "block";
    if (singleDateInput) singleDateInput.removeAttribute("required");
    if (startDateInput) startDateInput.setAttribute("required", "required");
    if (endDateInput) endDateInput.setAttribute("required", "required");

    if (startDateInput && !startDateInput.value) {
      const base = singleDateInput?.value || formatLocalDate(new Date());
      startDateInput.value = base;
      if (endDateInput) endDateInput.value = computeFridayOfWeek(base);
    }
  } else {
    if (btnSingle) btnSingle.classList.add("active");
    if (btnRepeat) btnRepeat.classList.remove("active");
    if (singleSec) singleSec.style.display = "block";
    if (repeatSec) repeatSec.style.display = "none";
    if (singleDateInput) singleDateInput.setAttribute("required", "required");
    if (startDateInput) startDateInput.removeAttribute("required");
    if (endDateInput) endDateInput.removeAttribute("required");
  }

  updateShiftRecurrenceCalculation();
};

window.toggleShiftDayPill = function (dayNum) {
  if (!window.selectedShiftDays) {
    window.selectedShiftDays = new Set([1, 2, 3, 4, 5]);
  }
  const day = Number(dayNum);
  if (window.selectedShiftDays.has(day)) {
    if (window.selectedShiftDays.size > 1) {
      window.selectedShiftDays.delete(day);
    }
  } else {
    window.selectedShiftDays.add(day);
  }

  const pill = document.querySelector(`.shift-day-pill[data-day="${day}"]`);
  if (pill) {
    if (window.selectedShiftDays.has(day)) {
      pill.classList.add("active");
    } else {
      pill.classList.remove("active");
    }
  }

  updateShiftRecurrenceCalculation();
};

window.selectShiftDaysPreset = function (preset) {
  if (preset === "workweek") {
    window.selectedShiftDays = new Set([1, 2, 3, 4, 5]);
  } else if (preset === "all") {
    window.selectedShiftDays = new Set([1, 2, 3, 4, 5, 6, 0]);
  } else if (preset === "weekend") {
    window.selectedShiftDays = new Set([6, 0]);
  }

  document.querySelectorAll(".shift-day-pill").forEach((pill) => {
    const d = Number(pill.getAttribute("data-day"));
    if (window.selectedShiftDays.has(d)) {
      pill.classList.add("active");
    } else {
      pill.classList.remove("active");
    }
  });

  updateShiftRecurrenceCalculation();
};

window.updateShiftRecurrenceCalculation = function () {
  updateShiftDurationDisplay();
  const saveBtn = $("#saveShiftBtn");
  const modalType = $("#modalShiftType")?.value || "assigned";
  const isOpen = modalType === "open";
  const isEditing = Boolean($("#modalShiftId")?.value);

  if (window.shiftRecurrenceMode !== "repeat" || isEditing) {
    if (saveBtn) {
      if (isOpen) {
        saveBtn.textContent = isEditing ? "Shrani spremembe" : "Objavi odprto izmeno";
      } else {
        saveBtn.textContent = isEditing ? "Shrani spremembe" : "Shrani na urnik";
      }
      saveBtn.disabled = false;
    }
    return;
  }

  const startStr = $("#modalShiftStartDate")?.value;
  const endStr = $("#modalShiftEndDate")?.value;
  const startTime = $("#modalShiftStartTime")?.value || "08:00";
  const endTime = $("#modalShiftEndTime")?.value || "16:00";
  const hours = calculateShiftDuration(startTime, endTime);
  const selectedDays = window.selectedShiftDays || new Set([1, 2, 3, 4, 5]);

  const dates = getDatesInRange(startStr, endStr, selectedDays);
  const count = dates.length;
  const totalHours = count * hours;

  const empSelect = $("#modalShiftEmployee");
  const empName = empSelect && empSelect.selectedIndex >= 0 && empSelect.value
    ? empSelect.options[empSelect.selectedIndex].text
    : "zaposlenega";

  const summaryEl = $("#shiftRepeatSummaryText");
  if (summaryEl) {
    if (count === 0) {
      summaryEl.innerHTML = `<span style="color: #ef4444; font-weight: 700;">Ni ujemajočih datumov. Preverite obseg datumov in izbrane dneve.</span>`;
    } else {
      const safeName = String(empName).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      if (isOpen) {
        summaryEl.innerHTML = `Ustvarjenih bo <strong>${count} odprtih izmen</strong> (skupaj <strong>${number.format(totalHours)} ur</strong>, ${startTime} – ${endTime}).`;
      } else {
        summaryEl.innerHTML = `Ustvarjenih bo <strong>${count} izmen</strong> (skupaj <strong>${number.format(totalHours)} ur</strong>) za <strong>${safeName}</strong> (${startTime} – ${endTime}).`;
      }
    }
  }

  if (saveBtn) {
    if (count === 0) {
      saveBtn.textContent = "Ni izbranih datumov";
      saveBtn.disabled = true;
    } else {
      saveBtn.textContent = isOpen ? `Objavi ${count} odprtih izmen` : `Shrani ${count} izmen na urnik`;
      saveBtn.disabled = false;
    }
  }
};

window.adjustShiftSpots = function (delta) {
  const spotsInput = $("#modalShiftRequiredSpots");
  if (!spotsInput) return;
  let val = parseInt(spotsInput.value, 10) || 1;
  val = Math.max(1, Math.min(50, val + delta));
  spotsInput.value = val;
};

window.handleRemoveOpenShiftSignup = async function (openShiftId, signupId, employeeUserId) {
  const confirmed = await showConfirmDialog({
    title: "Odstranitev zaposlenega",
    message: "Ali res želite odstraniti tega zaposlenega iz odprte izmene?",
    confirmText: "Odstrani",
    cancelText: "Prekliči",
    isDanger: true,
  });
  if (!confirmed) return;

  // Optimistic local state update
  state.openShifts = (state.openShifts || []).map((os) => {
    if (os.id === openShiftId) {
      return {
        ...os,
        signups: (os.signups || []).filter((su) => (signupId ? su.id !== signupId : true) && su.userId !== employeeUserId),
      };
    }
    return os;
  });
  state.scheduleShifts = (state.scheduleShifts || []).filter(
    (s) => !(s.openShiftId === openShiftId && s.userId === employeeUserId) &&
      !(s.note === "Odprta izmena" && s.userId === employeeUserId)
  );
  localStorage.setItem(getUserStorageKey("open_shifts"), JSON.stringify(state.openShifts));
  localStorage.setItem(getUserStorageKey("schedule_shifts"), JSON.stringify(state.scheduleShifts));

  if (!supabaseClient) {
    openShiftModal(openShiftId, null, null, true);
    renderSchedule();
    return;
  }

  try {
    if (signupId) {
      await supabaseClient.from("open_shift_signups").delete().eq("id", signupId);
    }
    await supabaseClient.from("schedule_shifts").delete().eq("open_shift_id", openShiftId).eq("user_id", employeeUserId);
    await fetchOpenShifts();
    await fetchScheduleShifts();
    openShiftModal(openShiftId, null, null, true);
    renderSchedule();
  } catch (err) {
    console.error("Napaka pri odstranjevanju prijave:", err);
  }
};

window.populateModalShiftEmployees = function (selectedDate, currentSelectedId) {
  const empSelect = $("#modalShiftEmployee");
  if (!empSelect) return;
  const approvedUserIds = new Set((state.approvedRequests || []).map((r) => r.user_id));
  let activeEmployees = state.employees.filter((e) => approvedUserIds.has(e.id));
  if (activeEmployees.length === 0 && state.employees.length > 0) {
    activeEmployees = [...state.employees];
  } else if (currentSelectedId && !activeEmployees.some((e) => e.id === currentSelectedId)) {
    const curEmp = state.employees.find((e) => e.id === currentSelectedId);
    if (curEmp) {
      activeEmployees = [curEmp, ...activeEmployees];
    }
  }

  empSelect.innerHTML = `
    <option value="">Izberite zaposlenega...</option>
    ${activeEmployees
      .map((e) => {
        const absence = selectedDate ? getAbsenceForEmployeeOnDate(e.id, selectedDate) : null;
        const isSelected = e.id === currentSelectedId;
        if (absence) {
          const typeLabel = getAbsenceTypeLabel(absence.type);
          return `<option value="${e.id}" disabled style="color: #dc2626; font-weight: 700; background: #fef2f2;" ${isSelected ? 'selected' : ''}>⚠️ ${escapeHtml(e.name)} (Odsoten - ${typeLabel})</option>`;
        }
        return `<option value="${e.id}" ${isSelected ? 'selected' : ''}>${escapeHtml(e.name)}</option>`;
      })
      .join("")}
  `;
};

window.getAssignedSectorsForEmployee = function (employeeId) {
  if (!employeeId) return [];
  const assignedIds = new Set();

  const emp = (state.employees || []).find((e) => e.id === employeeId);
  if (emp && emp.sectors) {
    Object.values(emp.sectors).forEach((s) => {
      if (s && s.sectorId && s.isAssigned !== false && !s.isDisconnected) {
        assignedIds.add(String(s.sectorId));
      }
    });
  }

  const manualEmp = (state.manualEmployees || []).find((e) => e.id === employeeId);
  if (manualEmp) {
    if (Array.isArray(manualEmp.sectorIds)) {
      manualEmp.sectorIds.forEach((id) => {
        if (id) assignedIds.add(String(id));
      });
    } else if (manualEmp.workplace_id) {
      assignedIds.add(String(manualEmp.workplace_id));
    }
  }

  (state.approvedRequests || []).forEach((req) => {
    if (
      req.user_id === employeeId &&
      req.status === "approved" &&
      req.is_active !== false &&
      !req.disconnected_at &&
      req.workplace_id
    ) {
      assignedIds.add(String(req.workplace_id));
    }
  });

  return (state.sectors || []).filter((s) => assignedIds.has(String(s.id)));
};

window.populateModalShiftSectors = function (preferredSectorId = null) {
  const secSelect = $("#modalShiftSector");
  if (!secSelect) return;

  const shiftType = $("#modalShiftType")?.value || "assigned";
  const empId = $("#modalShiftEmployee")?.value || "";
  const isEditing = Boolean($("#modalShiftId")?.value);

  let availableSectors = state.sectors || [];
  if (shiftType !== "open") {
    if (!empId) {
      secSelect.innerHTML = `<option value="">Najprej izberite zaposlenega...</option>`;
      secSelect.value = "";
      return;
    }
    availableSectors = window.getAssignedSectorsForEmployee(empId);
    if (isEditing && preferredSectorId && !availableSectors.some((s) => String(s.id) === String(preferredSectorId))) {
      const existingSec = (state.sectors || []).find((s) => String(s.id) === String(preferredSectorId));
      if (existingSec) availableSectors = [existingSec, ...availableSectors];
    }
    if (availableSectors.length === 0) {
      secSelect.innerHTML = `<option value="">Zaposleni nima dodeljenih sektorjev</option>`;
      secSelect.value = "";
      return;
    }
  }

  secSelect.innerHTML = `
    <option value="">Izberite sektor...</option>
    ${availableSectors
      .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
      .join("")}
  `;

  if (preferredSectorId && availableSectors.some((s) => String(s.id) === String(preferredSectorId))) {
    secSelect.value = preferredSectorId;
  } else if (availableSectors.length > 0) {
    secSelect.value = availableSectors[0].id;
  } else {
    secSelect.value = "";
  }
};

window.openShiftModal = function (shiftId = null, defaultDate = null, defaultSectorId = null, isOpenShift = false) {
  const modal = $("#shiftModal");
  if (!modal) return;

  const titleEl = $("#shiftModalTitle");
  const form = $("#shiftModalForm");
  const idInput = $("#modalShiftId");
  const empSelect = $("#modalShiftEmployee");
  const secSelect = $("#modalShiftSector");
  const dateInput = $("#modalShiftDate");
  const startInput = $("#modalShiftStartTime");
  const endInput = $("#modalShiftEndTime");
  const noteInput = $("#modalShiftNote");
  const spotsInput = $("#modalShiftRequiredSpots");
  const signupsGroup = $("#shiftSignupsGroup");
  const signupsList = $("#shiftSignupsList");
  const signupsCount = $("#shiftSignupsCount");
  const deleteBtn = $("#deleteShiftBtn");
  const modeGroup = $("#shiftModeGroup");
  const saveBtn = $("#saveShiftBtn");
  const typeSelector = modal.querySelector(".shift-type-selector");

  const existingShift = shiftId ? (state.scheduleShifts || []).find((s) => s.id === shiftId) : null;
  const existingOpenShift = shiftId
    ? (typeof getEnrichedOpenShifts === "function" ? getEnrichedOpenShifts().find((s) => s.id === shiftId) : null) ||
    (state.openShifts || []).find((s) => s.id === shiftId)
    : null;
  const isEditingOpen = Boolean(isOpenShift || (existingOpenShift && !existingShift));

  // Determine initial date for employee absence check
  const initialDate = shiftId
    ? (existingShift ? existingShift.date : (existingOpenShift ? existingOpenShift.date : defaultDate))
    : (defaultDate || (dateInput ? dateInput.value : "") || formatLocalDate(new Date()));
  const initialEmpId = (shiftId && existingShift)
    ? existingShift.userId
    : (state.employees.length > 0 ? state.employees[0].id : "");

  window.populateModalShiftEmployees(initialDate, initialEmpId);
  window.populateModalShiftSectors(defaultSectorId && defaultSectorId !== "all" ? defaultSectorId : null);

  if (shiftId && isEditingOpen) {
    // Edit Open Shift Mode
    const openShift = existingOpenShift || (typeof getEnrichedOpenShifts === "function" ? getEnrichedOpenShifts().find((s) => s.id === shiftId) : null) || (state.openShifts || []).find((s) => s.id === shiftId);
    if (!openShift) return;

    if (idInput) idInput.value = openShift.id;
    window.setShiftModalType("open");
    if (typeSelector) typeSelector.style.display = "none";
    if (titleEl) titleEl.textContent = "Uredi odprto izmeno";
    if (saveBtn) saveBtn.textContent = "Shrani spremembe";
    if (modeGroup) modeGroup.style.display = "none";
    window.setShiftDateMode("single");
    if (secSelect) secSelect.value = openShift.sectorId || openShift.workplaceId || "";
    if (dateInput) dateInput.value = openShift.date;
    if (startInput) startInput.value = openShift.startTime || "08:00";
    if (endInput) endInput.value = openShift.endTime || "16:00";
    if (spotsInput) spotsInput.value = openShift.requiredSpots || 1;
    const existingOpenTasks = (state.tasks || []).filter(t => t.shift_id === openShift.id);
    if (existingOpenTasks.length > 0) {
      window.currentShiftTasks = existingOpenTasks.map(t => ({
        id: t.id,
        title: t.title,
        completed: !!(t.is_completed || t.completed)
      }));
      if (noteInput) noteInput.value = openShift.note || "";
    } else {
      const parsedOpenNote = parseShiftNoteAndTasks(openShift.note || "");
      if (noteInput) noteInput.value = parsedOpenNote.textNote || openShift.note || "";
      window.currentShiftTasks = parsedOpenNote.tasks || [];
    }
    if (deleteBtn) deleteBtn.style.display = "inline-flex";

    // Show signups
    if (signupsGroup && signupsList && signupsCount) {
      signupsGroup.style.display = "flex";
      const signups = openShift.signups || [];
      signupsCount.textContent = `${signups.length} / ${openShift.requiredSpots}`;
      if (signups.length === 0) {
        signupsList.innerHTML = `<span class="sched-empty-hint">Zaenkrat še ni prijavljenih zaposlenih.</span>`;
      } else {
        signupsList.innerHTML = signups.map((su) => `
          <span class="sched-signup-chip">
            <strong>${escapeHtml(su.userName)}</strong>
            <button type="button" onclick="handleRemoveOpenShiftSignup('${openShift.id}', '${su.id || ''}', '${su.userId}')" title="Odstrani prijavo">✕</button>
          </span>
        `).join("");
      }
    }
  } else if (shiftId) {
    // Edit Assigned Shift Mode
    const shift = existingShift || (state.scheduleShifts || []).find((s) => s.id === shiftId);
    if (!shift) return;

    if (idInput) idInput.value = shift.id;
    window.setShiftModalType("assigned");
    if (typeSelector) typeSelector.style.display = "none";
    if (titleEl) titleEl.textContent = "Uredi izmeno";
    if (saveBtn) saveBtn.textContent = "Shrani spremembe";
    if (modeGroup) modeGroup.style.display = "none";
    window.setShiftDateMode("single");
    if (signupsGroup) signupsGroup.style.display = "none";
    if (empSelect) empSelect.value = shift.userId;
    window.populateModalShiftSectors(shift.sectorId);
    if (dateInput) dateInput.value = shift.date;
    if (startInput) startInput.value = shift.startTime || "08:00";
    if (endInput) endInput.value = shift.endTime || "16:00";
    const existingTasks = (state.tasks || []).filter(t => t.shift_id === shift.id);
    if (existingTasks.length > 0) {
      window.currentShiftTasks = existingTasks.map(t => ({
        id: t.id,
        title: t.title,
        completed: !!(t.is_completed || t.completed)
      }));
      if (noteInput) noteInput.value = shift.note || "";
    } else {
      const parsedShiftNote = parseShiftNoteAndTasks(shift.note || "");
      if (noteInput) noteInput.value = parsedShiftNote.textNote || shift.note || "";
      window.currentShiftTasks = parsedShiftNote.tasks || [];
    }
    if (deleteBtn) deleteBtn.style.display = "inline-flex";
  } else {
    // Add Mode
    if (idInput) idInput.value = "";
    if (typeSelector) typeSelector.style.display = "flex";
    window.setShiftModalType(isOpenShift ? "open" : "assigned");
    if (titleEl) titleEl.textContent = isOpenShift ? "Nova odprta izmena" : "Dodaj zaposlenega na urnik";
    if (saveBtn) saveBtn.textContent = isOpenShift ? "Objavi odprto izmeno" : "Shrani na urnik";
    if (signupsGroup) signupsGroup.style.display = "none";
    if (spotsInput) spotsInput.value = 1;

    if (empSelect) {
      empSelect.value = state.employees.length > 0 ? state.employees[0].id : "";
    }
    const desiredSectorId = (defaultSectorId && defaultSectorId !== "all")
      ? defaultSectorId
      : (state.scheduleSectorFilter && state.scheduleSectorFilter !== "all" ? state.scheduleSectorFilter : null);
    window.populateModalShiftSectors(desiredSectorId);
    if (dateInput) {
      if (defaultDate) {
        dateInput.value = defaultDate;
      } else {
        const d = state.scheduleDate || currentDate;
        const now = new Date();
        const isCurrentMonth = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
        const dayStr = isCurrentMonth ? String(now.getDate()).padStart(2, "0") : "01";
        dateInput.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${dayStr}`;
      }
    }
    if (startInput) startInput.value = "08:00";
    if (endInput) endInput.value = "16:00";
    if (noteInput) noteInput.value = "";
    window.currentShiftTasks = [];
    if (deleteBtn) deleteBtn.style.display = "none";

    // Recurrence setup for Add Mode
    if (modeGroup) modeGroup.style.display = "inline-flex";
    window.setShiftDateMode("single");

    const startDateInput = $("#modalShiftStartDate");
    const endDateInput = $("#modalShiftEndDate");
    const baseDate = defaultDate || (dateInput ? dateInput.value : "") || formatLocalDate(new Date());
    if (startDateInput) startDateInput.value = baseDate;
    if (endDateInput) endDateInput.value = computeFridayOfWeek(baseDate);
    window.selectShiftDaysPreset("workweek");
  }

  const customTaskInput = $("#shiftCustomTaskInput");
  if (customTaskInput) customTaskInput.value = "";
  window.populateShiftRecurringTasksDropdown();
  window.renderShiftModalTasks();

  renderShiftModalPresets();
  updateShiftDurationDisplay();
  updateShiftRecurrenceCalculation();

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.hidden = false;
  }
};

window.closeShiftModal = function () {
  const modal = $("#shiftModal");
  if (!modal) return;
  const idInput = $("#modalShiftId");
  if (idInput) idInput.value = "";
  if (typeof modal.close === "function") {
    modal.close();
  } else {
    modal.hidden = true;
  }
};

window.openOpenShiftDetailsModal = function (openShiftId) {
  const modal = $("#openShiftDetailsModal");
  if (!modal) {
    window.openShiftModal(openShiftId, null, null, true);
    return;
  }

  const openShift = (typeof getEnrichedOpenShifts === "function" ? getEnrichedOpenShifts() : []).find((s) => s.id === openShiftId) || (state.openShifts || []).find((s) => s.id === openShiftId);
  if (!openShift) return;

  const color = openShift.color || "#f59e0b";
  const signups = openShift.signups || [];
  const signupsCount = signups.length;
  const isFull = signupsCount >= openShift.requiredSpots;
  const freeSpots = Math.max(0, openShift.requiredSpots - signupsCount);

  // Set header info
  const dateTitleEl = $("#openShiftModalDateSubtitle");
  if (dateTitleEl) {
    dateTitleEl.textContent = formatSloDateString(openShift.date);
  }

  const spotsBadgeEl = $("#openShiftModalSpotsBadge");
  if (spotsBadgeEl) {
    spotsBadgeEl.textContent = `${signupsCount}/${openShift.requiredSpots} mest`;
    spotsBadgeEl.style.background = isFull ? "#dcfce7" : "#fef3c7";
    spotsBadgeEl.style.color = isFull ? "#15803d" : "#b45309";
  }

  const bodyEl = $("#openShiftModalBody");
  if (bodyEl) {
    bodyEl.innerHTML = `
      <!-- Sektor in Ura -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: var(--surface-soft); padding: 14px; border-radius: 10px; border: 1px solid var(--line);">
        <div>
          <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Sektor / Delovno mesto</div>
          <div style="display: flex; align-items: center; gap: 6px; margin-top: 4px;">
            <span class="sector-color-dot" style="background-color: ${color}; width: 8px; height: 8px;"></span>
            <strong style="font-size: 14px; color: var(--ink);">${escapeHtml(openShift.sectorName || 'Sektor')}</strong>
          </div>
        </div>
        <div>
          <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Delovni čas</div>
          <div style="font-size: 14px; font-weight: 800; color: var(--ink); margin-top: 4px;">
            ${openShift.startTime} – ${openShift.endTime}
            <span style="font-size: 12px; font-weight: 600; color: var(--muted);">(${number.format(openShift.hours)} h)</span>
          </div>
        </div>
      </div>

      <!-- Zasedenost mest -->
      <div style="background: #ffffff; padding: 14px; border-radius: 10px; border: 1px solid var(--line);">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
          <span style="font-size: 12px; font-weight: 700; color: var(--ink);">Stanje zasedenosti mest:</span>
          <span style="font-size: 12px; font-weight: 800; color: ${isFull ? '#15803d' : '#b45309'};">
            ${isFull ? '✓ Vsa mesta zasedena' : `Še ${freeSpots} ${getSpotsLabel(freeSpots)}`}
          </span>
        </div>
        <div class="progress" style="height: 7px; margin-top: 4px;">
          <span style="width: ${Math.min(100, Math.round((signupsCount / openShift.requiredSpots) * 100))}%; background-color: ${isFull ? '#10b981' : color};"></span>
        </div>
      </div>

      <!-- Seznam prijavljenih zaposlenih -->
      <div>
        <div style="font-size: 12px; font-weight: 800; color: var(--ink); margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
          <span>Prijavljeni zaposleni (${signupsCount}):</span>
        </div>
        ${signups.length === 0 ? `
          <div style="padding: 16px; text-align: center; background: var(--surface-soft); border-radius: 8px; border: 1px dashed var(--line); font-size: 12.5px; color: var(--muted);">
            ⏳ Zaenkrat še ni prijavljenih zaposlenih.<br/>
            <span style="font-size: 11.5px;">Zaposleni se lahko prijavijo prek mobilne aplikacije.</span>
          </div>
        ` : `
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${signups.map((su) => `
              <div style="display: flex; align-items: center; justify-content: space-between; background: #ffffff; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--line); box-shadow: 0 1px 2px rgba(0,0,0,0.02);">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="avatar" style="width: 26px; height: 26px; font-size: 10px; font-weight: 700; background: ${color}20; color: ${color};">${initials(su.userName)}</span>
                  <div>
                    <strong style="font-size: 13px; color: var(--ink); display: block;">${escapeHtml(su.userName)}</strong>
                  </div>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="font-size: 10.5px; font-weight: 700; color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 4px;">Prijavljen</span>
                  <button type="button" onclick="handleRemoveOpenShiftSignup('${openShift.id}', '${su.id || ''}', '${su.userId}'); openOpenShiftDetailsModal('${openShift.id}');" style="background: none; border: none; color: #ef4444; cursor: pointer; font-size: 11px; font-weight: 700; padding: 4px;" title="Odstrani prijavo">✕</button>
                </div>
              </div>
            `).join("")}
          </div>
        `}
      </div>

      <!-- Seznam zaposlenih, ki so sporočili "Ne morem" -->
      ${(openShift.declines || []).length > 0 ? `
        <div style="margin-top: 10px;">
          <div style="font-size: 12px; font-weight: 800; color: var(--ink); margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
            <span>Sporočili, da ne morejo (${(openShift.declines || []).length}):</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${(openShift.declines || []).map((dec) => `
              <div style="display: flex; align-items: center; justify-content: space-between; background: #fff1f2; padding: 8px 12px; border-radius: 8px; border: 1px solid #fecdd3;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="avatar" style="width: 26px; height: 26px; font-size: 10px; font-weight: 700; background: rgba(225, 29, 72, 0.15); color: #e11d48;">${initials(dec.userName)}</span>
                  <div>
                    <strong style="font-size: 13px; color: #9f1239; display: block;">${escapeHtml(dec.userName)}</strong>
                  </div>
                </div>
                <div>
                  <span style="font-size: 10.5px; font-weight: 700; color: #be123c; background: #ffe4e6; padding: 2px 8px; border-radius: 4px;">Ne more</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <!-- Opomba / Zadolžitve za zaposlene -->
      ${renderShiftNoteAndTasksHtml(openShift.note, color)}
    `;
  }

  // Edit button action
  const editBtn = $("#openShiftModalEditBtn");
  if (editBtn) {
    editBtn.onclick = function () {
      closeOpenShiftDetailsModal();
      window.openShiftModal(openShift.id, null, null, true);
    };
  }

  // Delete button action
  const deleteBtn = $("#openShiftModalDeleteBtn");
  if (deleteBtn) {
    deleteBtn.onclick = async function () {
      const confirmed = await showConfirmDialog({
        title: "Izbris odprte izmene",
        message: "Ali ste prepričani, da želite izbrisati to odprto izmeno? S tem se bodo izbrisale tudi vse morebitne prijave zaposlenih.",
        confirmText: "Izbriši izmeno",
        cancelText: "Prekliči",
        isDanger: true,
      });
      if (confirmed) {
        closeOpenShiftDetailsModal();
        state.openShifts = (state.openShifts || []).filter((s) => s.id !== openShift.id);
        localStorage.setItem(getUserStorageKey("open_shifts"), JSON.stringify(state.openShifts));
        renderSchedule();

        if (supabaseClient && state.currentUser) {
          try {
            await supabaseClient.from("open_shifts").delete().eq("id", openShift.id);
            await fetchOpenShifts();
            renderSchedule();
          } catch (e) {
            console.warn("Supabase open_shift delete error:", e);
          }
        }
        syncCalendarFeedToSupabase();
      }
    };
  }

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.setAttribute("open", "");
  }
};

window.closeOpenShiftDetailsModal = function () {
  const modal = $("#openShiftDetailsModal");
  if (!modal) return;
  if (typeof modal.close === "function") {
    modal.close();
  } else {
    modal.removeAttribute("open");
  }
};

const openShiftDetailsModalEl = $("#openShiftDetailsModal");
openShiftDetailsModalEl?.addEventListener("click", (e) => {
  if (e.target === openShiftDetailsModalEl) closeOpenShiftDetailsModal();
});

const dayDetailsModalEl = $("#dayDetailsModal");
dayDetailsModalEl?.addEventListener("click", (e) => {
  if (e.target === dayDetailsModalEl) closeDayDetailsModal();
});

const shiftModalEl = $("#shiftModal");
shiftModalEl?.addEventListener("click", (e) => {
  if (e.target === shiftModalEl) closeShiftModal();
});


window.openDayDetailsModal = function (dateStr) {
  if (!dateStr) return;
  state.selectedDayModalDate = dateStr;
  const modal = $("#dayDetailsModal");
  if (!modal) return;

  const dateTitleEl = $("#dayModalDateTitle");
  const todayBadgeEl = $("#dayModalTodayBadge");
  const holidayBadgeEl = $("#dayModalHolidayBadge");
  const bodyEl = $("#dayModalBody");

  const formattedDate = formatSloDateString(dateStr);
  if (dateTitleEl) dateTitleEl.textContent = formattedDate;

  const todayStr = formatLocalDate(new Date());
  const isToday = dateStr === todayStr;
  if (todayBadgeEl) todayBadgeEl.style.display = isToday ? "inline-flex" : "none";

  const holidayName = getSlovenianHolidayName(dateStr);
  if (holidayBadgeEl) {
    if (holidayName) {
      holidayBadgeEl.style.display = "inline-flex";
      holidayBadgeEl.textContent = `🇸🇮 ${holidayName}`;
      holidayBadgeEl.title = `Praznik: ${escapeHtml(holidayName)}`;
    } else {
      holidayBadgeEl.style.display = "none";
    }
  }

  // Filter shifts
  const dayShifts = (state.scheduleShifts || []).filter((s) => s.date === dateStr);
  const dayOpenShifts = (state.openShifts || []).filter((s) => s.date === dateStr);
  const regularDayShifts = dayShifts.filter((s) => !isShiftFromOpenShift(s, dayOpenShifts));
  const totalHours = regularDayShifts.reduce((sum, s) => sum + (Number(s.hours) || 0), 0) +
    dayOpenShifts.reduce((sum, os) => sum + ((os.signups ? os.signups.length : 0) * (Number(os.hours) || 0)), 0);

  // Filter personal external events
  const dayExtEvents = (state.showExternalEvents !== false && state.externalEvents)
    ? state.externalEvents.filter((e) => e.date === dateStr)
    : [];

  let html = "";

  // 1. Summary Quick Stats Bar
  html += `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; background: #f8fafc; border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px;">
      <div>
        <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Načrtovane ure</div>
        <div style="font-size: 18px; font-weight: 800; color: var(--ink); margin-top: 2px;">${number.format(totalHours)} <span style="font-size: 12px; font-weight: 600; color: var(--muted);">ur</span></div>
      </div>
      <div>
        <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Izmene</div>
        <div style="font-size: 18px; font-weight: 800; color: var(--primary); margin-top: 2px;">${regularDayShifts.length + dayOpenShifts.length} <span style="font-size: 12px; font-weight: 600; color: var(--muted);">skupaj</span></div>
      </div>
      ${dayExtEvents.length > 0 ? `
        <div>
          <div style="font-size: 11px; font-weight: 700; color: #7c3aed; text-transform: uppercase;">Osebni dogodki</div>
          <div style="font-size: 18px; font-weight: 800; color: #5b21b6; margin-top: 2px;">${dayExtEvents.length} <span style="font-size: 12px; font-weight: 600; color: #8b5cf6;">v koledarju</span></div>
        </div>
      ` : ""}
    </div>
  `;

  // 2. Praznik kartica
  if (holidayName) {
    html += `
      <div style="display: flex; align-items: center; gap: 10px; background: #fffbeb; border: 1px solid #fef3c7; border-left: 4px solid #f59e0b; border-radius: 10px; padding: 10px 14px;">
        <span style="font-size: 20px;">🎉</span>
        <div>
          <div style="font-weight: 800; font-size: 13.5px; color: #92400e;">${escapeHtml(holidayName)}</div>
          <div style="font-size: 11.5px; color: #b45309;">Dela prost dan v Republiki Sloveniji</div>
        </div>
      </div>
    `;
  }

  // 3. Osebni koledarski dogodki (Google / Apple koledar)
  if (dayExtEvents.length > 0) {
    html += `
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
          <div style="font-size: 12px; font-weight: 800; color: #5b21b6; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 5px;">
            <span>📅</span> Moji osebni dogodki (${dayExtEvents.length})
          </div>
          <span style="font-size: 11px; color: #7c3aed; font-weight: 600;">Iz povezanega koledarja</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          ${dayExtEvents.map((ev) => `
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f5f3ff; border: 1px solid #ddd6fe; border-left: 3.5px solid #8b5cf6; border-radius: 8px; padding: 8px 12px;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <span style="font-size: 14px;">🔒</span>
                <span style="font-weight: 700; font-size: 13px; color: #4c1d95; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(ev.title)}</span>
              </div>
              <div style="font-size: 11.5px; font-weight: 700; color: #6d28d9; white-space: nowrap; flex-shrink: 0; background: #ede9fe; padding: 2px 8px; border-radius: 5px;">
                ${ev.startTime ? `${ev.startTime} – ${ev.endTime || ''}` : 'Celodnevno'}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // 4. Odprte izmene (Open shifts)
  if (dayOpenShifts.length > 0) {
    html += `
      <div>
        <div style="font-size: 12px; font-weight: 800; color: #b45309; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 5px;">
          Odprte izmene (${dayOpenShifts.length})
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${dayOpenShifts.map((os) => {
      const color = os.color || "#f59e0b";
      const signupsCount = os.signups ? os.signups.length : 0;
      const isFull = signupsCount >= os.requiredSpots;
      return `
              <div style="background: ${isFull ? '#ecfdf5' : '#ffffff'}; border: 1px ${isFull ? 'solid #10b981' : 'dashed ' + color}; border-radius: 10px; padding: 10px 12px; cursor: pointer; transition: all 0.15s ease;" onclick="closeDayDetailsModal(); openOpenShiftDetailsModal('${os.id}');" title="Kliknite za podrobnosti odprte izmene">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                  <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="font-weight: 800; font-size: 13px; color: ${isFull ? '#10b981' : color};">${escapeHtml(os.sectorName)}</span>
                    <span style="font-size: 11px; font-weight: 800; padding: 1px 6px; border-radius: 4px; background: ${isFull ? '#dcfce7; color: #15803d;' : '#fef3c7; color: #b45309;'}">${signupsCount}/${os.requiredSpots} mest</span>
                  </div>
                  <div style="font-size: 12px; font-weight: 700; color: var(--ink);">
                    ${os.startTime} – ${os.endTime} (${number.format(os.hours)} h)
                  </div>
                </div>
                ${os.signups && os.signups.length > 0 ? `
                  <div style="margin-top: 6px; display: flex; flex-wrap: wrap; gap: 4px;">
                    ${os.signups.map((su) => `
                      <span style="display: inline-flex; align-items: center; gap: 4px; background: #f1f5f9; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; color: var(--ink);">
                        <span class="avatar" style="width: 14px; height: 14px; font-size: 8px;">${initials(su.userName)}</span>
                        ${escapeHtml(su.userName)}
                      </span>
                    `).join("")}
                  </div>
                ` : `<div style="font-size: 11px; color: var(--muted); margin-top: 4px; font-style: italic;">Še ni prijavljenih zaposlenih</div>`}

                ${os.note && os.note !== "Odprta izmena" ? `
                  <div style="margin-top: 8px;">
                    ${renderShiftNoteAndTasksHtml(os.note, color, true)}
                  </div>
                ` : ""}
              </div>
            `;
    }).join("")}
        </div>
      </div>
    `;
  }

  // 4.5 Odsotnosti (Dopust & Bolniška)
  const dayAbsencesList = getAbsencesForDate(dateStr);
  if (dayAbsencesList.length > 0) {
    html += `
      <div>
        <div style="font-size: 12px; font-weight: 800; color: #047857; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
          <span>🌴 / 🩺 Odsotnosti (${dayAbsencesList.length})</span>
          <button type="button" class="ghost-button" onclick="closeDayDetailsModal(); openAbsenceModal(null, '${dateStr}')" style="font-size: 11px; padding: 2px 7px; font-weight: 700; border-color: #a7f3d0; background: #ecfdf5; color: #065f46;">+ Vnesi odsotnost</button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${dayAbsencesList.map((ab) => `
            <div style="background: ${ab.type === 'vacation' ? '#ecfdf5' : (ab.type === 'sick_leave' ? '#fffbeb' : '#f8fafc')}; border: 1px solid ${ab.type === 'vacation' ? '#a7f3d0' : (ab.type === 'sick_leave' ? '#fde68a' : 'var(--line)')}; border-radius: 10px; padding: 10px 12px; cursor: pointer; transition: all 0.15s ease;" onclick="closeDayDetailsModal(); openAbsenceModal('${ab.userId}', '${dateStr}')" title="Kliknite za urejanje odsotnosti">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 18px;">${ab.type === 'vacation' ? '🌴' : (ab.type === 'sick_leave' ? '🩺' : '📋')}</span>
                  <div>
                    <div style="font-weight: 800; font-size: 13.5px; color: var(--ink);">Odsoten: ${escapeHtml(ab.userName)}</div>
                    <div style="font-size: 11px; color: var(--muted);">${ab.startDate} do ${ab.endDate} (${ab.hoursPerDay} h/dan)</div>
                  </div>
                </div>
                <span class="absence-badge-pill ${ab.type}">${getAbsenceTypeLabel(ab.type)} (${ab.payRatePercent} %)</span>
              </div>
              ${ab.note ? `<div style="margin-top: 6px; font-size: 11.5px; color: var(--muted); font-style: italic;">${escapeHtml(ab.note)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // 5. Redne izmene zaposlenih
  html += `
    <div>
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <div style="font-size: 12px; font-weight: 800; color: var(--ink); text-transform: uppercase; letter-spacing: 0.5px;">
          Načrtovane izmene (${regularDayShifts.length})
        </div>
        ${regularDayShifts.length > 0 ? `<span style="font-size: 11px; color: var(--muted);">Kliknite na izmeno za urejanje</span>` : ""}
      </div>
  `;

  if (regularDayShifts.length === 0) {
    html += `
      <div style="background: #f8fafc; border: 1px dashed var(--line); border-radius: 10px; padding: 20px; text-align: center;">
        <div style="font-size: 13px; font-weight: 600; color: var(--muted);">Za ta dan ni načrtovanih rednih izmen.</div>
        <button type="button" class="ghost-button" onclick="closeDayDetailsModal(); openShiftModal(null, '${dateStr}');" style="margin-top: 8px; font-size: 12px; font-weight: 700;">
          + Dodaj prvo izmeno
        </button>
      </div>
    `;
  } else {
    html += `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        ${regularDayShifts.map((s) => {
      const color = s.color || "#56829d";
      return `
            <div style="display: flex; flex-direction: column; gap: 8px; background: #ffffff; border: 1px solid ${color}; border-radius: 10px; padding: 10px 12px; cursor: pointer; transition: all 0.15s ease;" onclick="closeDayDetailsModal(); openShiftModal('${s.id}');" title="Kliknite za urejanje izmene">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px;">
                <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                  <span class="avatar" style="width: 32px; height: 32px; font-size: 11px; flex-shrink: 0; background: ${color}20; color: ${color}; font-weight: 700;">${initials(s.userName)}</span>
                  <div style="min-width: 0;">
                    <div style="font-weight: 700; font-size: 13.5px; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(s.userName)}</div>
                    <div style="display: flex; align-items: center; gap: 6px; margin-top: 2px;">
                      <span class="sector-code-badge" style="background-color: ${color}15; color: ${color}; border: 1px solid ${color}35; font-size: 10px; padding: 1px 6px;">
                        <span class="sector-color-dot" style="background-color: ${color}; width: 6px; height: 6px;"></span>
                        ${escapeHtml(s.sectorName)}
                      </span>
                    </div>
                  </div>
                </div>

                <div style="text-align: right; flex-shrink: 0;">
                  <div style="font-size: 13px; font-weight: 700; color: var(--ink);">${s.startTime} – ${s.endTime}</div>
                  <div style="font-size: 11.5px; font-weight: 700; color: var(--primary);">${number.format(s.hours)} h</div>
                </div>
              </div>

              ${s.note && s.note !== "Odprta izmena" ? `
                <div>
                  ${renderShiftNoteAndTasksHtml(s.note, color, true)}
                </div>
              ` : ""}
            </div>
          `;
    }).join("")}
      </div>
    `;
  }
  html += `</div>`;

  if (bodyEl) bodyEl.innerHTML = html;

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.style.display = "block";
  }
};

window.closeDayDetailsModal = function () {
  const modal = $("#dayDetailsModal");
  if (!modal) return;
  if (typeof modal.close === "function") {
    modal.close();
  } else {
    modal.style.display = "none";
  }
};

window.handleAddShiftFromDayModal = function () {
  const dateStr = state.selectedDayModalDate;
  closeDayDetailsModal();
  openShiftModal(null, dateStr);
};

// --------------------------------------------------------------------------
// Absence Modal & Management Logic (Dopust & Bolniška)
// --------------------------------------------------------------------------
window.openAbsenceModal = function (defaultUserId, defaultDate) {
  const modal = $("#absenceModal");
  if (!modal) return;

  const idInput = $("#absenceModalId");
  const empSelect = $("#absenceModalEmployee");
  const startInput = $("#absenceModalStartDate");
  const endInput = $("#absenceModalEndDate");
  const hoursInput = $("#absenceModalHoursPerDay");
  const payPercentInput = $("#absenceModalPayPercent");
  const noteInput = $("#absenceModalNote");

  if (idInput) idInput.value = "";
  if (hoursInput) hoursInput.value = "8";
  if (noteInput) noteInput.value = "";

  // Set default type to vacation
  const vacRadio = document.querySelector('input[name="absenceType"][value="vacation"]');
  if (vacRadio) vacRadio.checked = true;
  updateAbsenceTypeSelection();

  // Populate active employees
  const approvedUserIds = new Set((state.approvedRequests || []).map((r) => r.user_id));
  const activeEmployees = state.employees.filter((e) => approvedUserIds.has(e.id));
  if (empSelect) {
    empSelect.innerHTML = `
      <option value="">Izberite zaposlenega...</option>
      ${activeEmployees
        .map((e) => `<option value="${e.id}">${escapeHtml(e.name)}</option>`)
        .join("")}
    `;
    if (defaultUserId && activeEmployees.some((e) => e.id === defaultUserId)) {
      empSelect.value = defaultUserId;
    } else if (activeEmployees.length > 0) {
      empSelect.value = activeEmployees[0].id;
    }
  }

  const baseDate = defaultDate || formatLocalDate(new Date());
  if (startInput) startInput.value = baseDate;
  if (endInput) endInput.value = baseDate;

  calculateAbsencePreview();
  if (empSelect && empSelect.value) {
    renderExistingAbsencesForEmployee(empSelect.value);
  }

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.hidden = false;
  }
};

window.closeAbsenceModal = function () {
  const modal = $("#absenceModal");
  if (!modal) return;
  if (typeof modal.close === "function") {
    modal.close();
  } else {
    modal.hidden = true;
  }
};

window.updateAbsenceTypeSelection = function () {
  const selectedType = document.querySelector('input[name="absenceType"]:checked')?.value || "vacation";
  const optVac = $("#optAbsenceVacation");
  const optSick = $("#optAbsenceSick");
  const optOther = $("#optAbsenceOther");
  const payPercentInput = $("#absenceModalPayPercent");

  if (optVac) optVac.classList.toggle("active", selectedType === "vacation");
  if (optSick) optSick.classList.toggle("active", selectedType === "sick_leave");
  if (optOther) optOther.classList.toggle("active", selectedType === "other");

  if (payPercentInput) {
    if (selectedType === "vacation") payPercentInput.value = 100;
    else if (selectedType === "sick_leave") payPercentInput.value = 80;
    else if (selectedType === "other") payPercentInput.value = 0;
  }

  calculateAbsencePreview();
};

window.calculateAbsencePreview = function () {
  const selectedType = document.querySelector('input[name="absenceType"]:checked')?.value || "vacation";
  const startVal = $("#absenceModalStartDate")?.value;
  const endVal = $("#absenceModalEndDate")?.value;
  const hoursPerDay = Number($("#absenceModalHoursPerDay")?.value) || 8;
  const payPercent = Number($("#absenceModalPayPercent")?.value) || 0;

  const daysCount = countWorkingDaysBetween(startVal, endVal);
  const totalHours = daysCount * hoursPerDay;

  const daysEl = $("#absencePreviewDays");
  const hoursEl = $("#absencePreviewHours");
  const rateEl = $("#absencePreviewRate");
  const badgeEl = $("#absencePreviewBadge");
  const previewBox = $("#absenceCalcPreview");

  if (daysEl) daysEl.textContent = `${daysCount} ${daysCount === 1 ? "dan" : (daysCount === 2 ? "dneva" : "dni")}`;
  if (hoursEl) hoursEl.textContent = `${number.format(totalHours)} h`;
  if (rateEl) {
    rateEl.textContent = `${payPercent} %`;
    rateEl.removeAttribute("style");
  }
  if (previewBox) {
    previewBox.dataset.type = selectedType;
  }
  if (badgeEl) {
    badgeEl.className = `absence-badge-pill ${selectedType}`;
    badgeEl.textContent = selectedType === "vacation" ? "Dopust" : (selectedType === "sick_leave" ? "Bolniška" : "Drugo");
  }
};

window.handleAbsenceEmployeeChange = function () {
  const empId = $("#absenceModalEmployee")?.value;
  renderExistingAbsencesForEmployee(empId);
};

window.renderExistingAbsencesForEmployee = function (userId) {
  const sec = $("#absenceExistingSection");
  const list = $("#absenceExistingList");
  if (!sec || !list) return;

  if (!userId) {
    sec.style.display = "none";
    list.innerHTML = "";
    return;
  }

  const empAbsences = [...(state.absences || [])]
    .filter((a) => a.userId === userId)
    .sort((a, b) => (b.startDate || "").localeCompare(a.startDate || ""));
  if (empAbsences.length === 0) {
    sec.style.display = "none";
    list.innerHTML = "";
    return;
  }

  sec.style.display = "flex";
  list.innerHTML = empAbsences
    .map((ab) => {
      const typeLabel = getAbsenceTypeShortLabel(ab.type);
      const workDays = countWorkingDaysBetween(ab.startDate, ab.endDate);
      const totalHours = workDays * ab.hoursPerDay;
      const dateRange = ab.startDate === ab.endDate
        ? formatEuDateShort(ab.startDate)
        : `${formatEuDateShort(ab.startDate)}–${formatEuDateShort(ab.endDate)}`;
      return `
        <div class="sched-abs-existing-chip ${ab.type}" title="${escapeHtml(typeLabel)} (${ab.payRatePercent} %)${ab.note ? " · " + escapeHtml(ab.note) : ""}">
          <span class="sched-abs-chip-type">${escapeHtml(typeLabel)}</span>
          <span class="sched-abs-chip-meta">${dateRange} · ${number.format(totalHours)}h</span>
          <button type="button" class="sched-abs-chip-del" onclick="deleteAbsence('${ab.id}')" title="Izbriši odsotnost">✕</button>
        </div>
      `;
    })
    .join("");
};

window.handleAbsenceFormSubmit = async function (e) {
  e.preventDefault();
  if (!state.currentUser) return;

  const empSelect = $("#absenceModalEmployee");
  const userId = empSelect?.value;
  const employee = state.employees.find((emp) => emp.id === userId);
  if (!userId || !employee) {
    showNotification("Prosimo, izberite zaposlenega.", "error");
    return;
  }

  const type = document.querySelector('input[name="absenceType"]:checked')?.value || "vacation";
  const startDate = $("#absenceModalStartDate")?.value;
  const endDate = $("#absenceModalEndDate")?.value;
  const hoursPerDay = Number($("#absenceModalHoursPerDay")?.value) || 8;
  const payRatePercent = Number($("#absenceModalPayPercent")?.value) || 100;
  const note = $("#absenceModalNote")?.value?.trim() || "";

  if (!startDate || !endDate) {
    showNotification("Prosimo, vnesite datum začetka in zaključka.", "error");
    return;
  }

  if (startDate > endDate) {
    showNotification("Datum zaključka ne more biti pred datumom začetka.", "error");
    return;
  }

  const absenceId = $("#absenceModalId")?.value || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "abs_" + Date.now() + "_" + Math.random().toString(36).slice(2));

  // Prepreči podvajanje / prekrivanje odsotnosti za istega zaposlenega
  const overlappingAbsence = (state.absences || []).find((a) => {
    if (a.userId !== userId) return false;
    if (absenceId && a.id === absenceId) return false;
    return a.startDate <= endDate && a.endDate >= startDate;
  });

  if (overlappingAbsence) {
    const existingType = getAbsenceTypeLabel(overlappingAbsence.type);
    showNotification(
      `Napaka: Zaposleni ${escapeHtml(employee.name)} že ima vneseno odsotnost (${existingType}: ${overlappingAbsence.startDate} do ${overlappingAbsence.endDate}). Za istega zaposlenega ne morete vnesti več odsotnosti na isti dan!`,
      "error"
    );
    return;
  }

  const workDays = countWorkingDaysBetween(startDate, endDate);
  if (workDays === 0) {
    showNotification("Izbrano obdobje ne vsebuje delovnih dni (ponedeljek – petek).", "warning");
  }

  const record = {
    id: absenceId,
    employer_id: state.currentUser.id,
    user_id: userId,
    type,
    start_date: startDate,
    end_date: endDate,
    hours_per_day: hoursPerDay,
    pay_rate_percent: payRatePercent,
    note,
    updated_at: new Date().toISOString(),
  };

  const stateRecord = {
    id: absenceId,
    userId,
    userName: employee.name,
    type,
    startDate,
    endDate,
    hoursPerDay,
    payRatePercent,
    note,
    createdAt: new Date().toISOString(),
  };

  if (!state.absences) state.absences = [];
  const existingIdx = state.absences.findIndex((a) => a.id === absenceId);
  if (existingIdx >= 0) {
    state.absences[existingIdx] = stateRecord;
  } else {
    state.absences.push(stateRecord);
  }

  localStorage.setItem(getUserStorageKey("employee_absences"), JSON.stringify(state.absences));

  if (supabaseClient) {
    try {
      await supabaseClient.from("employee_absences").upsert(record);
    } catch (err) {
      console.warn("Supabase absence upsert note:", err);
    }
  }

  closeAbsenceModal();
  showNotification(`Odsotnost (${getAbsenceTypeLabel(type)}) za ${escapeHtml(employee.name)} je bila uspešno shranjena.`, "success");

  renderSchedule();
  if (state.activeEmployeeId) {
    renderEmployeeDetail(state.activeEmployeeId);
  }
};

window.deleteAbsence = async function (id) {
  if (!confirm("Ali ste prepričani, da želite izbrisati to odsotnost?")) return;

  const ab = (state.absences || []).find((a) => a.id === id);
  state.absences = (state.absences || []).filter((a) => a.id !== id);
  localStorage.setItem(getUserStorageKey("employee_absences"), JSON.stringify(state.absences));

  if (supabaseClient) {
    try {
      await supabaseClient.from("employee_absences").delete().eq("id", id);
    } catch (err) {
      console.warn("Supabase absence delete note:", err);
    }
  }

  showNotification("Odsotnost je bila izbrisana.", "info");

  if (ab && $("#absenceModalEmployee")?.value === ab.userId) {
    renderExistingAbsencesForEmployee(ab.userId);
  } else {
    closeAbsenceModal();
  }

  renderSchedule();
  if (state.activeEmployeeId) {
    renderEmployeeDetail(state.activeEmployeeId);
  }
};

function updateShiftDurationDisplay() {
  const start = $("#modalShiftStartTime")?.value;
  const end = $("#modalShiftEndTime")?.value;
  const dur = calculateShiftDuration(start, end);
  const durEl = $("#shiftCalcDuration");
  if (durEl) durEl.textContent = `${number.format(dur)} ur`;
}

function calculateShiftDuration(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const [sh, sm] = startStr.split(":").map(Number);
  const [eh, em] = endStr.split(":").map(Number);
  let startMinutes = sh * 60 + sm;
  let endMinutes = eh * 60 + em;
  if (endMinutes <= startMinutes) {
    endMinutes += 24 * 60;
  }
  return Math.round(((endMinutes - startMinutes) / 60) * 10) / 10;
}

window.applyShiftPreset = function (presetId) {
  const preset = (state.shiftPresets || DEFAULT_SHIFT_PRESETS).find((p) => p.id === presetId);
  if (!preset) return;

  const startInput = $("#modalShiftStartTime");
  const endInput = $("#modalShiftEndTime");
  if (startInput) startInput.value = preset.startTime;
  if (endInput) endInput.value = preset.endTime;

  if (preset.days && preset.days.length > 0) {
    // Preklopi način na "Več dni / Cel teden"
    if (typeof window.setShiftDateMode === "function") {
      window.setShiftDateMode("repeat");
    }

    // Določi ustrezen ponedeljek in nedeljo/petek za ta teden
    const singleDateVal = $("#modalShiftDate")?.value;
    const refDate = singleDateVal ? new Date(singleDateVal) : (state.scheduleDate || new Date());
    const dayOfWeek = (refDate.getDay() + 6) % 7; // Pon = 0, Ned = 6
    const monday = new Date(refDate);
    monday.setDate(refDate.getDate() - dayOfWeek);

    const sortedDays = [...preset.days].sort((a, b) => {
      const aVal = a === 0 ? 7 : a;
      const bVal = b === 0 ? 7 : b;
      return aVal - bVal;
    });
    const minDayIdx = sortedDays[0] === 0 ? 7 : sortedDays[0];
    const maxDayIdx = sortedDays[sortedDays.length - 1] === 0 ? 7 : sortedDays[sortedDays.length - 1];

    const startDay = new Date(monday);
    startDay.setDate(monday.getDate() + (minDayIdx - 1));

    const endDay = new Date(monday);
    endDay.setDate(monday.getDate() + (maxDayIdx - 1));

    const yStart = startDay.getFullYear();
    const mStart = String(startDay.getMonth() + 1).padStart(2, "0");
    const dStart = String(startDay.getDate()).padStart(2, "0");

    const yEnd = endDay.getFullYear();
    const mEnd = String(endDay.getMonth() + 1).padStart(2, "0");
    const dEnd = String(endDay.getDate()).padStart(2, "0");

    const startDateInput = $("#modalShiftStartDate");
    const endDateInput = $("#modalShiftEndDate");
    if (startDateInput) startDateInput.value = `${yStart}-${mStart}-${dStart}`;
    if (endDateInput) endDateInput.value = `${yEnd}-${mEnd}-${dEnd}`;

    // Aktiviraj ustrezne dneve v tednu
    window.selectedShiftDays = new Set(preset.days);
    document.querySelectorAll(".shift-day-pill").forEach((pill) => {
      const d = Number(pill.getAttribute("data-day"));
      if (window.selectedShiftDays.has(d)) {
        pill.classList.add("active");
      } else {
        pill.classList.remove("active");
      }
    });

    if (preset.label && $("#modalShiftNote") && !$("#modalShiftNote").value) {
      $("#modalShiftNote").value = preset.label;
    }
  } else {
    // Posamezen dan: ohrani trenutni datum ali ga pusti v single načinu
    updateShiftDurationDisplay();
  }

  updateShiftDurationDisplay();
  if (typeof window.updateShiftRecurrenceCalculation === "function") {
    window.updateShiftRecurrenceCalculation();
  }
};

window.setShiftPreset = function (startTime, endTime) {
  const startInput = $("#modalShiftStartTime");
  const endInput = $("#modalShiftEndTime");
  if (startInput) startInput.value = startTime;
  if (endInput) endInput.value = endTime;
  updateShiftDurationDisplay();
  if (typeof window.updateShiftRecurrenceCalculation === "function") {
    window.updateShiftRecurrenceCalculation();
  }
};

function renderShiftModalPresets() {
  const container = $("#shiftModalPresets");
  if (!container) return;

  const presets = state.shiftPresets && state.shiftPresets.length > 0
    ? state.shiftPresets
    : DEFAULT_SHIFT_PRESETS;

  if (presets.length === 0) {
    container.innerHTML = `<span class="sched-empty-hint">Ni hitrih predlog (dodate jih v Nastavitvah).</span>`;
    return;
  }

  container.innerHTML = presets
    .map((p) => {
      const dur = calculateShiftDuration(p.startTime, p.endTime);
      const isWeekly = Array.isArray(p.days) && p.days.length > 0;
      const daysCount = isWeekly ? p.days.length : 1;
      const totalHours = dur * daysCount;

      let scopeLabel = "";
      if (isWeekly) {
        if (p.days.length === 5 && p.days.every((d) => [1, 2, 3, 4, 5].includes(d))) {
          scopeLabel = "Pon–Pet";
        } else if (p.days.length === 7) {
          scopeLabel = "Teden";
        } else {
          scopeLabel = `${p.days.length}d`;
        }
      }

      const scopeBadge = isWeekly ? `<span class="sched-preset-scope">${scopeLabel}</span>` : "";
      const labelPart = p.label ? `<span class="sched-preset-name">${escapeHtml(p.label)}</span>` : "";

      return `
        <button type="button" class="shift-preset-btn ${isWeekly ? "is-weekly-preset" : ""}" onclick="applyShiftPreset('${p.id}')" title="${isWeekly ? `Hitri vnos za ${scopeLabel} (${p.startTime}–${p.endTime})` : `Hitri vnos (${p.startTime}–${p.endTime})`}">
          ${scopeBadge}${labelPart}<span>${p.startTime}–${p.endTime}</span><small>${number.format(totalHours)}h</small>
        </button>
      `;
    })
    .join("");
}

window.handleDeleteShiftModal = async function () {
  const id = $("#modalShiftId")?.value;
  if (!id) return;
  const isTypeOpen = $("#modalShiftType")?.value === "open";

  const confirmText = isTypeOpen
    ? "Ali ste prepričani, da želite izbrisati to odprto izmeno? S tem se bodo izbrisale tudi vse morebitne prijave zaposlenih."
    : "Ali ste prepričani, da želite izbrisati to izmeno z urnika?";

  const confirmed = await showConfirmDialog({
    title: isTypeOpen ? "Izbris odprte izmene" : "Izbris izmene",
    message: confirmText,
    confirmText: "Izbriši",
    cancelText: "Prekliči",
    isDanger: true,
  });

  if (confirmed) {
    if (isTypeOpen) {
      state.openShifts = (state.openShifts || []).filter((s) => s.id !== id);
      localStorage.setItem(getUserStorageKey("open_shifts"), JSON.stringify(state.openShifts));
      closeShiftModal();
      renderSchedule();

      if (supabaseClient && state.currentUser) {
        try {
          await supabaseClient.from("open_shifts").delete().eq("id", id);
          await fetchOpenShifts();
          renderSchedule();
        } catch (e) {
          console.warn("Supabase open_shift delete error:", e);
        }
      }

      state.tasks = (state.tasks || []).filter((t) => t.shift_id !== id);
      try { localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks)); } catch (e) { }
      renderTasks();
      if (supabaseClient && state.currentUser) {
        supabaseClient.from("employer_tasks").delete().eq("shift_id", id).then(() => { });
      }
      syncCalendarFeedToSupabase();
    } else {
      state.scheduleShifts = (state.scheduleShifts || []).filter((s) => s.id !== id);
      localStorage.setItem(getUserStorageKey("schedule_shifts"), JSON.stringify(state.scheduleShifts));
      closeShiftModal();
      renderSchedule();

      if (supabaseClient && state.currentUser) {
        try {
          await supabaseClient.from("schedule_shifts").delete().eq("id", id);
        } catch (e) {
          console.warn("Supabase shift delete error:", e);
        }
      }

      state.tasks = (state.tasks || []).filter((t) => t.shift_id !== id);
      try { localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks)); } catch (e) { }
      renderTasks();
      if (supabaseClient && state.currentUser) {
        supabaseClient.from("employer_tasks").delete().eq("shift_id", id).then(() => { });
      }
      syncCalendarFeedToSupabase();
    }
  }
};

// ============================================================================
// Koledarska povezava (Google Koledar, Apple Koledar, iCal .ics)
// ============================================================================

function generateScheduleICalendar() {
  const companyName = state.companyName || "Moje podjetje";
  const calName = `Urnik 4P - ${companyName}`;
  const now = new Date();
  const dtstamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";

  let lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Finance 4P//Urnik//SL",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${calName}`,
    `X-WR-CALDESC:Delovne izmene podjetja ${companyName}`,
    "X-WR-TIMEZONE:Europe/Ljubljana",
    "BEGIN:VTIMEZONE",
    "TZID:Europe/Ljubljana",
    "BEGIN:STANDARD",
    "DTSTART:19701025T030000",
    "RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=10",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "END:STANDARD",
    "BEGIN:DAYLIGHT",
    "DTSTART:19700329T020000",
    "RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=3",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "END:DAYLIGHT",
    "END:VTIMEZONE"
  ];

  // 1. Dodeljene izmene (Assigned shifts)
  (state.scheduleShifts || []).forEach((s) => {
    if (!s.date || !s.startTime || !s.endTime) return;
    const cleanDate = s.date.slice(0, 10).replace(/-/g, "");
    const [sh, sm] = s.startTime.split(":");
    const [eh, em] = s.endTime.split(":");
    const startStr = `${cleanDate}T${sh.padStart(2, "0")}${sm.padStart(2, "0")}00`;

    // Preveri nočno izmeno (prehod v naslednji dan)
    let endCleanDate = cleanDate;
    const startMinutes = parseInt(sh, 10) * 60 + parseInt(sm, 10);
    const endMinutes = parseInt(eh, 10) * 60 + parseInt(em, 10);
    if (endMinutes <= startMinutes) {
      const parts = s.date.slice(0, 10).split("-").map(Number);
      const nextDay = new Date(parts[0], parts[1] - 1, parts[2] + 1);
      const ny = nextDay.getFullYear();
      const nm = String(nextDay.getMonth() + 1).padStart(2, "0");
      const nd = String(nextDay.getDate()).padStart(2, "0");
      endCleanDate = `${ny}${nm}${nd}`;
    }
    const endStr = `${endCleanDate}T${eh.padStart(2, "0")}${em.padStart(2, "0")}00`;

    const uid = `shift-${s.id || Math.random().toString(36).slice(2)}@finance4p.si`;
    const summary = `${escapeHtml(s.userName || "Zaposleni")} · ${escapeHtml(s.sectorName || "Delo")}`;
    const desc = `Zaposleni: ${escapeHtml(s.userName || "Zaposleni")}\\nDelovno mesto: ${escapeHtml(s.sectorName || "")}\\nČas izmene: ${s.startTime} – ${s.endTime} (${s.hours || 0} ur)${s.note ? `\\nOpomba: ${escapeHtml(s.note)}` : ""}\\n\\nUrnik Finance 4P`;
    const location = s.sectorName || "";

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART;TZID=Europe/Ljubljana:${startStr}`);
    lines.push(`DTEND;TZID=Europe/Ljubljana:${endStr}`);
    lines.push(`SUMMARY:${summary.replace(/,/g, "\\,").replace(/;/g, "\\;")}`);
    lines.push(`DESCRIPTION:${desc.replace(/,/g, "\\,").replace(/;/g, "\\;")}`);
    if (location) lines.push(`LOCATION:${location.replace(/,/g, "\\,").replace(/;/g, "\\;")}`);
    lines.push("STATUS:CONFIRMED");
    if (s.color) lines.push(`X-APPLE-CALENDAR-COLOR:${s.color}`);
    lines.push("END:VEVENT");
  });

  // 2. Odprte izmene (Open shifts)
  (state.openShifts || []).forEach((os) => {
    if (!os.date || !os.startTime || !os.endTime) return;
    const cleanDate = os.date.slice(0, 10).replace(/-/g, "");
    const [sh, sm] = os.startTime.split(":");
    const [eh, em] = os.endTime.split(":");
    const startStr = `${cleanDate}T${sh.padStart(2, "0")}${sm.padStart(2, "0")}00`;

    let endCleanDate = cleanDate;
    const startMinutes = parseInt(sh, 10) * 60 + parseInt(sm, 10);
    const endMinutes = parseInt(eh, 10) * 60 + parseInt(em, 10);
    if (endMinutes <= startMinutes) {
      const parts = os.date.slice(0, 10).split("-").map(Number);
      const nextDay = new Date(parts[0], parts[1] - 1, parts[2] + 1);
      const ny = nextDay.getFullYear();
      const nm = String(nextDay.getMonth() + 1).padStart(2, "0");
      const nd = String(nextDay.getDate()).padStart(2, "0");
      endCleanDate = `${ny}${nm}${nd}`;
    }
    const endStr = `${endCleanDate}T${eh.padStart(2, "0")}${em.padStart(2, "0")}00`;

    const signupsCount = os.signups ? os.signups.length : 0;
    const uid = `open-shift-${os.id || Math.random().toString(36).slice(2)}@finance4p.si`;
    const summary = `Odprta izmena: ${escapeHtml(os.sectorName || "Delo")} (${signupsCount}/${os.requiredSpots || 1})`;
    const desc = `Odprta izmena: ${escapeHtml(os.sectorName || "")}\\nPotrebno oseb: ${os.requiredSpots || 1}\\nPrijavljenih: ${signupsCount}\\nČas: ${os.startTime} – ${os.endTime} (${os.hours || 0} ur)${os.note ? `\\nOpomba: ${escapeHtml(os.note)}` : ""}\\n\\nUrnik Finance 4P`;

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART;TZID=Europe/Ljubljana:${startStr}`);
    lines.push(`DTEND;TZID=Europe/Ljubljana:${endStr}`);
    lines.push(`SUMMARY:${summary.replace(/,/g, "\\,").replace(/;/g, "\\;")}`);
    lines.push(`DESCRIPTION:${desc.replace(/,/g, "\\,").replace(/;/g, "\\;")}`);
    if (os.sectorName) lines.push(`LOCATION:${os.sectorName.replace(/,/g, "\\,").replace(/;/g, "\\;")}`);
    lines.push("STATUS:TENTATIVE");
    lines.push("X-APPLE-CALENDAR-COLOR:#f59e0b");
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function generateCalendarFeedToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return "4p_feed_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function getCalendarFeedToken() {
  let token = localStorage.getItem(getUserStorageKey("calendar_feed_token"));
  if (!token || token.length < 32) {
    token = generateCalendarFeedToken();
    localStorage.setItem(getUserStorageKey("calendar_feed_token"), token);
  }
  return token;
}

// Ponastavi povezavo koledarja: nov naključen žeton, stara povezava takoj preneha delovati.
window.resetCalendarFeedToken = async function () {
  const confirmed = await showConfirmDialog({
    title: "Ponastavitev povezave koledarja",
    message: "Obstoječa povezava za naročnino na koledar bo prenehala delovati. Povezavo boste morali ponovno dodati v svoj koledar. Nadaljujem?",
    confirmText: "Ponastavi",
    cancelText: "Prekliči",
    isDanger: true,
  });
  if (!confirmed) return;
  localStorage.setItem(getUserStorageKey("calendar_feed_token"), generateCalendarFeedToken());
  await syncCalendarFeedToSupabase();
  showToast("Povezava koledarja je ponastavljena. Stara povezava ne deluje več.", "success");
};

function getCalendarFeedUrls() {
  const token = getCalendarFeedToken();
  const baseRpcUrl = `${state.supabaseUrl}/rest/v1/rpc/get_calendar_feed?feed_token=${token}&apikey=${state.supabaseKey}`;
  const webcalUrl = baseRpcUrl.replace(/^https?:\/\//i, "webcal://");
  return { httpUrl: baseRpcUrl, webcalUrl, token };
}

async function syncCalendarFeedToSupabase() {
  if (!supabaseClient || !state.currentUser) return;
  try {
    const token = getCalendarFeedToken();
    const icsData = generateScheduleICalendar();
    await supabaseClient.from("calendar_feeds").upsert(
      {
        employer_id: state.currentUser.id,
        token: token,
        calendar_name: `Urnik 4P - ${escapeHtml(state.companyName || "Moje podjetje")}`,
        calendar_data: icsData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "employer_id" }
    );
  } catch (err) {
    console.warn("Koledarska sinhronizacija opozorilo:", err);
  }
}

function parseICSContent(icsText) {
  const events = [];
  const lines = icsText.split(/\r\n|\n|\r/);
  let inEvent = false;
  let currentEvent = {};

  for (let rawLine of lines) {
    const line = rawLine.trim();
    if (line === "BEGIN:VEVENT") {
      inEvent = true;
      currentEvent = {};
    } else if (line === "END:VEVENT") {
      if (currentEvent.date && (currentEvent.title || currentEvent.summary)) {
        events.push({
          id: currentEvent.uid || "ext_" + Math.random().toString(36).slice(2),
          title: currentEvent.title || currentEvent.summary || "Osebna obveznost",
          date: currentEvent.date,
          startTime: currentEvent.startTime || "",
          endTime: currentEvent.endTime || "",
          isExternal: true
        });
      }
      inEvent = false;
    } else if (inEvent) {
      if (line.startsWith("SUMMARY:")) {
        currentEvent.title = line.substring(8).replace(/\\,/g, ",").replace(/\\;/g, ";").trim();
      } else if (line.startsWith("UID:")) {
        currentEvent.uid = line.substring(4).trim();
      } else if (line.startsWith("DTSTART")) {
        const val = line.split(":").pop().trim();
        if (val && val.length >= 8) {
          const y = val.slice(0, 4);
          const m = val.slice(4, 6);
          const d = val.slice(6, 8);
          currentEvent.date = `${y}-${m}-${d}`;
          if (val.includes("T")) {
            const timePart = val.split("T")[1];
            currentEvent.startTime = `${timePart.slice(0, 2)}:${timePart.slice(2, 4)}`;
          }
        }
      } else if (line.startsWith("DTEND")) {
        const val = line.split(":").pop().trim();
        if (val && val.includes("T")) {
          const timePart = val.split("T")[1];
          currentEvent.endTime = `${timePart.slice(0, 2)}:${timePart.slice(2, 4)}`;
        }
      }
    }
  }
  return events;
}

let selectedCalendarProvider = "google";

window.selectCalendarProvider = function (provider) {
  selectedCalendarProvider = provider;
  const appleCard = $("#calCardApple");
  const googleCard = $("#calCardGoogle");
  const googleSection = $("#calGoogleSection");
  const appleSection = $("#calAppleSection");

  if (appleCard) appleCard.classList.toggle("selected", provider === "apple");
  if (googleCard) googleCard.classList.toggle("selected", provider === "google");

  if (googleSection) googleSection.style.display = provider === "google" ? "flex" : "none";
  if (appleSection) appleSection.style.display = provider === "apple" ? "flex" : "none";
};

window.connectGoogleCalendarOAuth = async function () {
  if (!supabaseClient) {
    showToast("Povezava s strežnikom ni na voljo.", "error");
    return;
  }

  showToast("Preusmerjam na Google za dovoljenje za dostop do koledarja...", "info");
  try {
    sessionStorage.setItem("4p_sync_google_cal_on_load", "true");
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectTo,
        scopes: "https://www.googleapis.com/auth/calendar.events.readonly",
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) {
      showToast(`Napaka pri Google povezavi: ${error.message}`, "error");
    }
  } catch (err) {
    showToast("Prišlo je do napake pri odpiranju Googla.", "error");
  }
};

async function fetchAndSyncGoogleCalendarEvents(accessToken) {
  const token = accessToken || localStorage.getItem(getUserStorageKey("google_cal_access_token"));
  if (!token) return;

  try {
    const timeMin = new Date();
    timeMin.setMonth(timeMin.getMonth() - 2);
    const timeMax = new Date();
    timeMax.setMonth(timeMax.getMonth() + 4);

    const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${timeMin.toISOString()}&timeMax=${timeMax.toISOString()}&maxResults=250`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem(getUserStorageKey("google_cal_access_token"));
      }
      return;
    }

    const data = await res.json();
    const items = data.items || [];
    const events = items
      .filter((item) => item.status !== "cancelled" && (item.start?.dateTime || item.start?.date))
      .map((item) => {
        const start = item.start.dateTime || item.start.date;
        const end = item.end.dateTime || item.end.date;
        const dateStr = start.slice(0, 10);
        const startTime = start.includes("T") ? start.slice(11, 16) : "";
        const endTime = end.includes("T") ? end.slice(11, 16) : "";
        return {
          id: "gcal_" + item.id,
          title: item.summary || "Zasedeno (Google Koledar)",
          date: dateStr,
          startTime,
          endTime,
          isExternal: true,
          source: "google",
        };
      });

    state.externalEvents = events;
    localStorage.setItem(getUserStorageKey("external_cal_events"), JSON.stringify(events));
    localStorage.setItem(getUserStorageKey("connected_calendar_type"), "google");
    updateExternalCalStatusUI();
    renderSchedule();
    showToast(`Uspešno uvoženih ${events.length} dogodkov iz Google Koledarja!`, "success");
  } catch (err) {
    console.warn("Google koledar napaka:", err);
  }
}

function updateExternalCalStatusUI(corsWarning = false) {
  const statusEl = $("#externalCalStatus");
  const connectedBox = $("#calConnectedStateBox");
  const connectedTitle = $("#calConnectedTitle");
  const connectedSubtitle = $("#calConnectedSubtitle");
  const mainBtn = $("#openCalendarSyncBtn");
  const toggleCheckbox = $("#toggleShowExternalEvents");
  const previewEl = $("#calEventsPreview");

  const eventsCount = (state.externalEvents || []).length;
  const calType = localStorage.getItem(getUserStorageKey("connected_calendar_type")) || "google";

  if (toggleCheckbox) {
    toggleCheckbox.checked = state.showExternalEvents !== false;
  }

  if (connectedBox) {
    if (eventsCount > 0) {
      connectedBox.style.display = "block";
      if (connectedTitle) {
        connectedTitle.textContent = `Prikazanih ${eventsCount} osebnih dogodkov na urniku`;
      }
      if (connectedSubtitle) {
        connectedSubtitle.textContent = calType === "apple"
          ? "Uvoženo iz Apple Koledarja · Zasedeni termini so vidni na urniku"
          : "Uvoženo iz Google Koledarja · Zasedeni termini so vidni na urniku";
      }
      if (previewEl) {
        const sorted = [...state.externalEvents].sort((a, b) =>
          (a.date + (a.startTime || "")).localeCompare(b.date + (b.startTime || ""))
        );
        const slice = sorted.slice(0, 5);
        previewEl.style.display = "block";
        previewEl.innerHTML = `
          <div style="font-size: 11.5px; font-weight: 700; color: #5b21b6; margin-bottom: 6px;">
            Predogled vaših dogodkov (${eventsCount}):
          </div>
          <div style="max-height: 120px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px;">
            ${slice
            .map((ev) => {
              const dayNum = ev.date ? ev.date.slice(8, 10) : "";
              const mIdx = ev.date ? parseInt(ev.date.slice(5, 7), 10) - 1 : 0;
              const mName = SLO_MONTH_NAMES[mIdx] ? SLO_MONTH_NAMES[mIdx].slice(0, 3) : "";
              return `
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; background: #ffffff; border: 1px solid #ddd6fe; border-radius: 6px; padding: 4px 8px; font-size: 11px;">
                    <div style="display: flex; align-items: center; gap: 5px; min-width: 0;">
                      <span style="color: #8b5cf6;">📅</span>
                      <span style="font-weight: 700; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(ev.title)}</span>
                    </div>
                    <div style="font-size: 10px; color: #6d28d9; white-space: nowrap; flex-shrink: 0; font-weight: 600;">
                      ${dayNum}. ${mName}.${ev.startTime ? ` ob ${ev.startTime}` : ""}
                    </div>
                  </div>
                `;
            })
            .join("")}
            ${sorted.length > 5 ? `<div style="font-size: 10.5px; color: #7c3aed; text-align: center; padding-top: 2px;">+ še ${sorted.length - 5} dogodkov na urniku</div>` : ""}
          </div>
        `;
      }
    } else {
      connectedBox.style.display = "none";
      if (previewEl) {
        previewEl.innerHTML = "";
        previewEl.style.display = "none";
      }
    }
  }

  if (statusEl) {
    if (eventsCount > 0) {
      statusEl.innerHTML = `<span style="color: #059669; font-weight: 700;">✓ Naloženih ${eventsCount} dogodkov.</span> Na urniku so prikazani kot vaši osebni termini.`;
    } else if (corsWarning) {
      statusEl.innerHTML = `<span style="color: #f59e0b; font-weight: 600;">⚠ URL je shranjen.</span> Ker brskalnik blokira neposredno branje (CORS), uporabite gumb <em>Naloži .ics datoteko</em>.`;
    } else {
      statusEl.innerHTML = `Ni naloženih osebnih dogodkov.`;
    }
  }

  if (mainBtn) {
    if (eventsCount > 0) {
      mainBtn.innerHTML = `
        <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #8b5cf6; margin-right: 2px;"></span>
        <span>Moji dogodki (${eventsCount})</span>
      `;
      mainBtn.style.borderColor = "#ddd6fe";
      mainBtn.style.background = "#f5f3ff";
      mainBtn.style.color = "#5b21b6";
    } else {
      mainBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        <span>Moji dogodki na urniku</span>
      `;
      mainBtn.style.borderColor = "";
      mainBtn.style.background = "";
      mainBtn.style.color = "";
    }
  }

  updateSettingsCalSummary();
}



window.updateCalendarSyncUI = updateExternalCalStatusUI;

window.openCalendarSyncModal = function () {
  const modal = $("#calendarSyncModal");
  if (!modal) return;

  const savedType = localStorage.getItem(getUserStorageKey("connected_calendar_type")) || "google";
  selectCalendarProvider(savedType);
  updateExternalCalStatusUI();

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.style.display = "block";
  }
};

window.closeCalendarSyncModal = function () {
  const modal = $("#calendarSyncModal");
  if (!modal) return;
  if (typeof modal.close === "function") {
    modal.close();
  } else {
    modal.style.display = "none";
  }
};

window.copyCalendarFeedUrl = function () {
  const urlInput = $("#calSyncFeedUrl");
  if (!urlInput || !urlInput.value) return;

  navigator.clipboard
    .writeText(urlInput.value)
    .then(() => {
      const copyBtn = $("#copyCalSyncUrlBtn");
      if (copyBtn) {
        const originalText = copyBtn.textContent;
        copyBtn.textContent = "✓ Kopirano!";
        copyBtn.style.background = "#10b981";
        copyBtn.style.borderColor = "#10b981";
        setTimeout(() => {
          copyBtn.textContent = originalText;
          copyBtn.style.background = "";
          copyBtn.style.borderColor = "";
        }, 2500);
      }
      showToast("Povezava koledarja je kopirana v odložišče.", "success");
    })
    .catch(() => {
      urlInput.select();
      document.execCommand("copy");
      showToast("Povezava kopirana.", "success");
    });
};

window.downloadScheduleICS = function () {
  const icsData = generateScheduleICalendar();
  const blob = new Blob([icsData], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const compSlug = slugify(state.companyName || "4p");
  link.download = `Urnik_4P_${compSlug}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast("Datoteka koledarja (.ics) je bila uspešno prenesena.", "success");
};

window.subscribeAppleCalendar = function () {
  const { webcalUrl } = getCalendarFeedUrls();
  window.downloadScheduleICS();
  try {
    const hiddenIframe = document.createElement("iframe");
    hiddenIframe.style.display = "none";
    hiddenIframe.src = webcalUrl;
    document.body.appendChild(hiddenIframe);
    setTimeout(() => hiddenIframe.remove(), 2000);
  } catch (e) { }
  showToast("Datoteka za Apple Koledar je pripravljena. Ob uvozu izberite 'Nov koledar' za ločen prikaz.", "success");
};

window.openGoogleCalendarImport = function () {
  window.copyCalendarFeedUrl();
  window.open("https://calendar.google.com/calendar/r/settings/addbyurl", "_blank");
  showToast("Odprt je Google Koledar. V polje 'URL koledarja' prilepite kopirano povezavo.", "success");
};

window.handleExternalICSFileUpload = function (e) {
  const file = e.target?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (evt) {
    try {
      const text = evt.target.result;
      const events = parseICSContent(text);
      if (events.length === 0) {
        showToast("V datoteki ni bilo mogoče najti nobenih dogodkov.", "error");
        return;
      }
      state.externalEvents = events;
      localStorage.setItem(getUserStorageKey("external_cal_events"), JSON.stringify(events));
      updateExternalCalStatusUI();
      renderSchedule();
      showToast(`Uspešno uvoženih ${events.length} osebnih dogodkov.`, "success");
    } catch (err) {
      console.error(err);
      showToast("Napaka pri branju .ics datoteke.", "error");
    }
  };
  reader.readAsText(file);
};

window.saveExternalCalendarUrl = async function () {
  const input = $("#employerExternalCalUrl");
  const val = input ? input.value.trim() : "";
  localStorage.setItem(getUserStorageKey("external_cal_url"), val);

  if (!val) {
    updateExternalCalStatusUI();
    showToast("Povezava osebnega koledarja odstranjena.", "info");
    return;
  }

  showToast("Preverjam koledarsko povezavo...", "info");
  const cleanUrl = val.replace(/^webcal:\/\//i, "https://");
  try {
    const res = await fetch(cleanUrl);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    const events = parseICSContent(text);
    state.externalEvents = events;
    localStorage.setItem(getUserStorageKey("external_cal_events"), JSON.stringify(events));
    updateExternalCalStatusUI();
    renderSchedule();
    showToast(`Povezava potrjena! Naloženih ${events.length} osebnih dogodkov.`, "success");
  } catch (err) {
    console.warn("Neposredno branje URL ni uspelo (CORS):", err);
    updateExternalCalStatusUI(true);
    showToast("URL je shranjen. Za takojšen prikaz dogodkov uporabite gumb 'Naloži .ics datoteko'.", "info");
  }
};

window.clearExternalCalendarEvents = function () {
  state.externalEvents = [];
  localStorage.removeItem(getUserStorageKey("external_cal_events"));
  localStorage.removeItem(getUserStorageKey("external_cal_url"));
  const input = $("#employerExternalCalUrl");
  if (input) input.value = "";
  const fileInput = $("#employerExternalCalFile");
  if (fileInput) fileInput.value = "";
  updateExternalCalStatusUI();
  renderSchedule();
  showToast("Osebni dogodki so odstranjeni z urnika.", "info");
};

window.toggleExternalEventsVisibility = function (e) {
  state.showExternalEvents = e.target.checked;
  localStorage.setItem(getUserStorageKey("show_external_cal"), String(state.showExternalEvents));
  renderSchedule();
};

// ==========================================================================
// Tasks & Assignments (Naloge in zadolžitve delavcev) & Shift To-Do Checklist
// ==========================================================================

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function parseShiftNoteAndTasks(fullNote) {
  if (!fullNote || typeof fullNote !== "string") {
    return { textNote: "", tasks: [] };
  }

  // Remove [Odprta izmena] tag if present
  let cleanStr = fullNote.replace(/\[Odprta izmena\]\s*/gi, "").trim();
  if (!cleanStr) return { textNote: "", tasks: [] };

  // Check if there are checklist tasks: - [ ], - [x], * [ ], etc.
  const taskRegex = /(?:^|[\n\r]|\s+)[-*]\s*\[([ xX])\]\s*/;
  const firstIndex = cleanStr.search(taskRegex);

  if (firstIndex === -1) {
    // Also check for bullet-pointed lines like: • Task or - Task (separated by newlines)
    const lines = cleanStr.split(/[\r\n]+/);
    const bulletTasks = [];
    const plainLines = [];
    for (const line of lines) {
      const trimmed = line.trim();
      const bMatch = trimmed.match(/^[\u2022\u2023\u25E6\u2043\u2219*-]\s+(.+)$/);
      if (bMatch) {
        bulletTasks.push({ title: bMatch[1].trim(), completed: false });
      } else if (trimmed) {
        plainLines.push(trimmed);
      }
    }
    if (bulletTasks.length > 0) {
      return { textNote: plainLines.join("\n").trim(), tasks: bulletTasks };
    }
    return { textNote: cleanStr, tasks: [] };
  }

  const textNote = firstIndex > 0 ? cleanStr.substring(0, firstIndex).trim() : "";
  const tasksSection = cleanStr.substring(firstIndex);

  const tasks = [];
  const parts = tasksSection.split(/(?:^|[\n\r]|\s+)[-*]\s*\[([ xX])\]\s*/);
  for (let i = 1; i < parts.length; i += 2) {
    const isCompleted = (parts[i] || "").toLowerCase() === "x";
    const title = (parts[i + 1] || "").trim();
    if (title) {
      tasks.push({ title, completed: isCompleted });
    }
  }

  return { textNote, tasks };
}

function renderShiftNoteAndTasksHtml(note, accentColor = "#56829d", isCompact = false) {
  if (!note || note === "Odprta izmena" || !note.trim()) return "";
  const { textNote, tasks } = parseShiftNoteAndTasks(note);
  if (!textNote && tasks.length === 0) return "";

  const hasTasks = tasks.length > 0;
  const headerTitle = hasTasks && textNote
    ? "Opomba in zadolžitve:"
    : (hasTasks ? `Zadolžitve (${tasks.length}):` : "Opomba za zaposlene:");

  let html = `
    <div class="shift-note-tasks-box" style="background: var(--surface-soft); padding: ${isCompact ? "8px 10px" : "12px 14px"}; border-radius: 9px; border: 1px solid var(--line); border-left: 3.5px solid ${accentColor}; font-size: ${isCompact ? "11.5px" : "12.5px"}; text-align: left;">
      <div style="font-weight: 700; color: var(--ink); margin-bottom: 6px; font-size: ${isCompact ? "11.5px" : "12px"}; display: flex; align-items: center; justify-content: space-between;">
        <span>${escapeHtml(headerTitle)}</span>
      </div>
  `;

  if (textNote) {
    html += `<div style="color: var(--muted); margin-bottom: ${hasTasks ? "8px" : "0"}; line-height: 1.45; white-space: pre-line;">${escapeHtml(textNote)}</div>`;
  }

  if (hasTasks) {
    html += `
      <ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: ${isCompact ? "4px" : "6px"};">
        ${tasks.map(t => {
      const isDone = Boolean(t.completed);
      return `
            <li style="display: flex; align-items: flex-start; gap: 8px; font-size: ${isCompact ? "11.5px" : "12.5px"}; color: ${isDone ? "var(--muted)" : "var(--ink)"}; line-height: 1.35; background: #ffffff; padding: ${isCompact ? "5px 8px" : "7px 11px"}; border-radius: 6px; border: 1px solid var(--line); box-shadow: 0 1px 2px rgba(0,0,0,0.02); ${isDone ? "opacity: 0.85;" : ""}">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: ${isDone ? "#16a34a" : accentColor}; margin-top: 5px; flex-shrink: 0;"></span>
              <span style="flex: 1; ${isDone ? "text-decoration: line-through;" : "font-weight: 500;"}">${escapeHtml(t.title)}</span>
              ${isDone ? `<span style="font-size: 10px; font-weight: 700; color: #16a34a; background: #dcfce7; padding: 1.5px 6px; border-radius: 4px; flex-shrink: 0;">Opravljeno</span>` : ""}
            </li>
          `;
    }).join("")}
      </ul>
    `;
  }

  html += `</div>`;
  return html;
}

function renderShiftNoteSummaryHtml(note) {
  if (!note || note === "Odprta izmena" || !note.trim()) return "";
  const { textNote, tasks } = parseShiftNoteAndTasks(note);
  if (!textNote && tasks.length === 0) return "";
  const parts = [];
  if (textNote) {
    parts.push(`<div>${escapeHtml(textNote)}</div>`);
  }
  if (tasks.length > 0) {
    const taskItems = tasks.map(t => `
      <div style="display: flex; align-items: center; gap: 4px; ${t.completed ? 'text-decoration: line-through; opacity: 0.7;' : ''}">
        <span style="display: inline-block; width: 4.5px; height: 4.5px; border-radius: 50%; background: ${t.completed ? '#16a34a' : 'var(--primary)'}; flex-shrink: 0;"></span>
        <span>${escapeHtml(t.title)}</span>
      </div>
    `).join("");
    parts.push(`<div style="display: flex; flex-direction: column; gap: 2px; margin-top: ${textNote ? '3px' : '0'};">${taskItems}</div>`);
  }
  return parts.join("");
}

function formatShiftNoteChip(note) {
  if (!note || note === "Odprta izmena") return "";
  const { textNote, tasks } = parseShiftNoteAndTasks(note);
  if (textNote) return escapeHtml(textNote);
  if (tasks.length > 0) {
    return tasks.length === 1 ? `• ${escapeHtml(tasks[0].title)}` : `• ${tasks.length} nalog`;
  }
  return escapeHtml(note);
}

function serializeShiftNoteAndTasks(textNote, tasks) {
  const parts = [];
  const cleanText = (textNote || "").trim();
  if (cleanText) parts.push(cleanText);

  if (Array.isArray(tasks) && tasks.length > 0) {
    for (const t of tasks) {
      if (!t.title || !t.title.trim()) continue;
      parts.push(`- [${t.completed ? "x" : " "}] ${t.title.trim()}`);
    }
  }

  return parts.join("\n");
}

// Global active shift tasks buffer for shiftModal
window.currentShiftTasks = [];

window.renderShiftModalTasks = function () {
  const listEl = $("#shiftTasksList");
  const counterEl = $("#shiftTasksCounter");
  if (!listEl) return;

  const tasks = window.currentShiftTasks || [];
  if (counterEl) {
    const completedCount = tasks.filter(t => t.completed).length;
    counterEl.textContent = tasks.length === 0
      ? "0 nalog"
      : `${completedCount}/${tasks.length} opravljeno`;
  }

  if (tasks.length === 0) {
    listEl.innerHTML = `<span style="font-size: 11.5px; color: var(--muted); font-style: italic; padding: 4px 0;">Za to izmeno še ni dodanih nalog.</span>`;
    return;
  }

  listEl.innerHTML = tasks.map((t, idx) => `
    <div class="shift-task-item ${t.completed ? "checked" : ""}">
      <input type="checkbox" class="shift-task-checkbox" ${t.completed ? "checked" : ""} onchange="window.toggleShiftTask(${idx})" />
      <span class="shift-task-text">${escapeHtml(t.title)}</span>
      <button type="button" class="shift-task-remove-btn" onclick="window.removeShiftTask(${idx})" title="Odstrani zadolžitev">✕</button>
    </div>
  `).join("");
};

window.populateShiftRecurringTasksDropdown = function () {
  const selectEl = $("#shiftRecurringTaskSelect");
  if (!selectEl) return;

  const recurringTasks = (state.tasks || []).filter(t => t.is_recurring);
  let optionsHtml = `<option value="">⚡ Izberi iz rednih nalog (${recurringTasks.length})...</option>`;

  if (recurringTasks.length === 0) {
    optionsHtml = `<option value="">Ni še shranjenih rednih predlog</option>`;
  } else {
    optionsHtml += recurringTasks.map(t => {
      const locStr = t.location ? ` [${escapeHtml(t.location)}]` : "";
      return `<option value="${escapeHtml(t.id)}">${escapeHtml(t.title)}${escapeHtml(locStr)}</option>`;
    }).join("");
  }
  selectEl.innerHTML = optionsHtml;
};

window.addRecurringTaskToShift = function () {
  const selectEl = $("#shiftRecurringTaskSelect");
  if (!selectEl || !selectEl.value) return;

  const task = (state.tasks || []).find(t => t.id === selectEl.value);
  if (!task) return;

  if (!window.currentShiftTasks) window.currentShiftTasks = [];
  window.currentShiftTasks.push({
    title: task.title,
    completed: false
  });
  selectEl.value = "";
  window.renderShiftModalTasks();
};

window.addCustomTaskToShift = function () {
  const inputEl = $("#shiftCustomTaskInput");
  if (!inputEl) return;
  const val = inputEl.value.trim();
  if (!val) return;

  if (!window.currentShiftTasks) window.currentShiftTasks = [];
  window.currentShiftTasks.push({
    title: val,
    completed: false
  });
  inputEl.value = "";
  window.renderShiftModalTasks();
};

window.removeShiftTask = function (index) {
  if (!window.currentShiftTasks) return;
  window.currentShiftTasks.splice(index, 1);
  window.renderShiftModalTasks();
};

window.toggleShiftTask = function (index) {
  if (!window.currentShiftTasks || !window.currentShiftTasks[index]) return;
  window.currentShiftTasks[index].completed = !window.currentShiftTasks[index].completed;
  window.renderShiftModalTasks();
};

// --- Supabase Data Methods for Employer Tasks ---

async function fetchEmployerTasks() {
  // 1. Try local cache first for instant rendering
  try {
    const cached = localStorage.getItem(getUserStorageKey("employer_tasks"));
    if (cached) {
      state.tasks = JSON.parse(cached);
    }
  } catch (e) { }

  if (!supabaseClient || !state.currentUser) return state.tasks || [];

  try {
    const { data, error } = await supabaseClient
      .from("employer_tasks")
      .select("*")
      .eq("employer_id", state.currentUser.id)
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      state.tasks = data;
      try {
        localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(data));
      } catch (e) { }
    } else if (error) {
      console.warn("fetchEmployerTasks note:", error.message);
    }
  } catch (err) {
    console.warn("fetchEmployerTasks error:", err);
  }

  return state.tasks || [];
}

async function syncShiftTasksToEmployerTasks(shiftId, shiftDate, shiftStartTime, sectorName, userId, tasksList) {
  if (!shiftId || !state.currentUser) return;
  if (!state.tasks) state.tasks = [];

  const existingForShift = state.tasks.filter(t => t.shift_id === shiftId);
  const existingIds = existingForShift.map(t => t.id);

  // Odstrani obstoječe naloge te izmene iz lokalnega stanja
  state.tasks = state.tasks.filter(t => t.shift_id !== shiftId);

  const newTasksToInsert = [];
  if (Array.isArray(tasksList) && tasksList.length > 0) {
    for (const t of tasksList) {
      if (!t.title || !t.title.trim()) continue;
      const taskId = (t.id && !String(t.id).startsWith("temp_"))
        ? t.id
        : (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "task_" + Date.now() + "_" + Math.floor(Math.random() * 1000));
      const isDone = !!t.completed;
      const taskObj = {
        id: taskId,
        employer_id: state.currentUser.id,
        user_id: userId || null,
        assigned_user_id: userId || null,
        shift_id: shiftId,
        title: t.title.trim(),
        description: null,
        location: sectorName || null,
        due_date: shiftDate || null,
        due_time: shiftStartTime || null,
        is_recurring: false,
        recurrence_type: "none",
        completed: isDone,
        is_completed: isDone,
        status: isDone ? "completed" : "pending",
        completed_at: isDone ? new Date().toISOString() : null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      state.tasks.push(taskObj);
      newTasksToInsert.push(taskObj);
    }
  }

  try {
    localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks));
  } catch (e) { }

  renderTasks();

  if (supabaseClient && state.currentUser) {
    try {
      if (existingIds.length > 0) {
        await supabaseClient.from("employer_tasks").delete().in("id", existingIds);
      }
      if (newTasksToInsert.length > 0) {
        await supabaseClient.from("employer_tasks").insert(newTasksToInsert);
      }
    } catch (e) {
      console.warn("syncShiftTasksToEmployerTasks error:", e);
    }
  }
}

function getShiftEndTimestamp(shift) {
  if (!shift || !shift.date) return null;
  const parts = String(shift.date).split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;

  const parseHm = (str, fallbackH, fallbackM) => {
    if (!str || typeof str !== "string") return [fallbackH, fallbackM];
    const [hh, mm] = str.split(":").map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return [fallbackH, fallbackM];
    return [hh, mm];
  };

  const startStr = shift.startTime || shift.start_time || "00:00";
  const endStr = shift.endTime || shift.end_time || "23:59";
  const [sh, sm] = parseHm(startStr, 0, 0);
  const [eh, em] = parseHm(endStr, 23, 59);

  const endDate = new Date(y, m - 1, d, eh, em, 0, 0);
  if (eh * 60 + em <= sh * 60 + sm) {
    endDate.setDate(endDate.getDate() + 1);
  }
  return endDate.getTime();
}

async function carryOverUncompletedShiftTasks() {
  if (!Array.isArray(state.tasks) || state.tasks.length === 0) return;
  if (!Array.isArray(state.scheduleShifts) || state.scheduleShifts.length === 0) return;

  const now = new Date();
  const nowMs = now.getTime();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const nowIso = now.toISOString();

  const shiftById = new Map(state.scheduleShifts.map((s) => [s.id, s]));
  const upcomingShifts = state.scheduleShifts
    .filter((s) => {
      const endTs = getShiftEndTimestamp(s);
      return endTs !== null && endTs > nowMs && s.userId;
    })
    .sort((a, b) => {
      const cmp = String(a.date || "").localeCompare(String(b.date || ""));
      if (cmp !== 0) return cmp;
      return String(a.startTime || "").localeCompare(String(b.startTime || ""));
    });

  if (upcomingShifts.length === 0) return;

  const updates = [];
  for (const t of state.tasks) {
    if (!t.shift_id || t.is_completed || t.completed) continue;
    const taskUserId = t.assigned_user_id || t.user_id;
    if (!taskUserId) continue;

    const srcShift = shiftById.get(t.shift_id);
    if (srcShift) {
      const srcEnd = getShiftEndTimestamp(srcShift);
      if (!srcEnd || srcEnd > nowMs) continue;
    } else if (!t.due_date || String(t.due_date) >= todayStr) {
      continue;
    }

    const sameUserUpcoming = upcomingShifts.filter((s) => s.userId === taskUserId);
    if (sameUserUpcoming.length === 0) continue;

    const preferredSector = t.location || srcShift?.sectorName || "";
    const nextShift = (preferredSector
      ? sameUserUpcoming.find((s) => s.sectorName === preferredSector)
      : null) || sameUserUpcoming[0];

    if (!nextShift || nextShift.id === t.shift_id) continue;

    t.shift_id = nextShift.id;
    t.due_date = nextShift.date;
    t.due_time = nextShift.startTime || nextShift.start_time || null;
    t.location = nextShift.sectorName || t.location || null;
    t.updated_at = nowIso;

    updates.push({
      id: t.id,
      shift_id: t.shift_id,
      due_date: t.due_date,
      due_time: t.due_time,
      location: t.location,
      updated_at: nowIso,
    });
  }

  if (updates.length === 0) return;

  try {
    localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks));
  } catch (e) { }

  renderTasks();
  renderSchedule();

  if (supabaseClient && state.currentUser) {
    for (const u of updates) {
      try {
        await supabaseClient
          .from("employer_tasks")
          .update({
            shift_id: u.shift_id,
            due_date: u.due_date,
            due_time: u.due_time,
            location: u.location,
            updated_at: u.updated_at,
          })
          .eq("id", u.id);
      } catch (err) {
        console.warn("carryOverUncompletedShiftTasks update error:", err);
      }
    }
  }
}

async function saveEmployerTask(taskData) {
  if (!state.tasks) state.tasks = [];

  const existingIdx = state.tasks.findIndex(t => t.id === taskData.id);
  if (existingIdx !== -1) {
    state.tasks[existingIdx] = { ...state.tasks[existingIdx], ...taskData, updated_at: new Date().toISOString() };
  } else {
    state.tasks.unshift({
      ...taskData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
  }

  try {
    localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks));
  } catch (e) { }

  renderTasks();
  if (state.activeView === "schedule") {
    window.populateShiftRecurringTasksDropdown();
  }

  if (supabaseClient && state.currentUser) {
    try {
      const assignedId = taskData.assigned_user_id || taskData.user_id || null;
      const { error } = await supabaseClient.from("employer_tasks").upsert({
        id: taskData.id,
        employer_id: state.currentUser.id,
        user_id: assignedId,
        assigned_user_id: assignedId,
        title: taskData.title,
        description: taskData.description || null,
        location: taskData.location || null,
        due_date: taskData.due_date || null,
        due_time: taskData.due_time || null,
        is_recurring: !!taskData.is_recurring,
        is_completed: !!taskData.is_completed,
        completed_at: taskData.is_completed ? (taskData.completed_at || new Date().toISOString()) : null
      });
      if (error) console.warn("Supabase saveEmployerTask error:", error.message);
    } catch (err) {
      console.warn("Supabase saveEmployerTask error:", err);
    }
  }
}

async function deleteEmployerTask(taskId) {
  if (!taskId) return;
  state.tasks = (state.tasks || []).filter(t => t.id !== taskId);
  try {
    localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks));
  } catch (e) { }
  renderTasks();
  if (state.activeView === "schedule") {
    window.populateShiftRecurringTasksDropdown();
  }

  if (supabaseClient && state.currentUser) {
    try {
      await supabaseClient.from("employer_tasks").delete().eq("id", taskId);
    } catch (err) {
      console.warn("Supabase deleteEmployerTask error:", err);
    }
  }
}

async function toggleEmployerTask(taskId) {
  const task = (state.tasks || []).find(t => t.id === taskId);
  if (!task) return;

  const newStatus = !(task.is_completed || task.completed);
  task.is_completed = newStatus;
  task.completed = newStatus;
  task.status = newStatus ? "completed" : "pending";
  task.completed_at = newStatus ? new Date().toISOString() : null;
  task.updated_at = new Date().toISOString();

  try {
    localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks));
  } catch (e) { }

  renderTasks();

  if (supabaseClient && state.currentUser) {
    try {
      await supabaseClient.from("employer_tasks").update({
        is_completed: newStatus,
        completed: newStatus,
        status: newStatus ? "completed" : "pending",
        completed_at: task.completed_at,
        updated_at: task.updated_at
      }).eq("id", taskId);
    } catch (err) {
      console.warn("Supabase toggleEmployerTask error:", err);
    }
  }
}

window.setTasksTab = function (tab) {
  if (!state.tasksFilter) state.tasksFilter = { status: 'all', employee: 'all', search: '' };
  state.tasksFilter.status = tab;

  document.querySelectorAll(".tasks-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.taskTab === tab);
  });

  renderTasks();
};

function renderTasks() {
  if (!state.tasks) state.tasks = [];
  if (!state.tasksFilter) {
    state.tasksFilter = { status: 'active', employee: 'all', search: '' };
  }

  // Active employees set
  const approvedUserIds = new Set((state.approvedRequests || []).map((r) => r.user_id));
  const activeEmployees = state.employees.filter((e) => approvedUserIds.has(e.id));
  const empMap = new Map(state.employees.map(e => [e.id, e.name]));

  // Update Worker Filter options in task control panel
  const workerFilterSelect = $("#tasksWorkerFilter");
  if (workerFilterSelect) {
    const currentVal = state.tasksFilter.employee || "all";
    let workerOpts = `<option value="all">Vsi delavci</option><option value="unassigned">Brez dodelitve / Splošno</option>`;
    activeEmployees.forEach(e => {
      workerOpts += `<option value="${escapeHtml(e.id)}" ${e.id === currentVal ? "selected" : ""}>${escapeHtml(e.name)}</option>`;
    });
    workerFilterSelect.innerHTML = workerOpts;
  }

  // Metrics calculation
  const allTasks = state.tasks;
  const activeCount = allTasks.filter(t => !t.is_completed && !t.is_recurring).length;
  const recurringCount = allTasks.filter(t => t.is_recurring).length;
  const completedCount = allTasks.filter(t => t.is_completed).length;
  const totalStandard = activeCount + completedCount;
  const completedRate = totalStandard > 0 ? Math.round((completedCount / totalStandard) * 100) : 0;

  // Update tab counts
  if ($("#tabCountAll")) $("#tabCountAll").textContent = allTasks.length;
  if ($("#tabCountActive")) $("#tabCountActive").textContent = activeCount;
  if ($("#tabCountRecurring")) $("#tabCountRecurring").textContent = recurringCount;
  if ($("#tabCountCompleted")) $("#tabCountCompleted").textContent = completedCount;
  document.querySelectorAll(".tasks-tab-btn").forEach((btn) => {
    const cur = state.tasksFilter.status === "all" ? "active" : state.tasksFilter.status;
    btn.classList.toggle("active", btn.dataset.taskTab === cur);
  });

  // Filter tasks for the list
  const statusFilter = state.tasksFilter.status === 'all' ? 'active' : (state.tasksFilter.status || 'active');
  const employeeFilter = state.tasksFilter.employee || 'all';
  const searchLower = (state.tasksFilter.search || '').trim().toLowerCase();

  const filteredTasks = allTasks.filter(task => {
    // 1. Status tab filter
    if (statusFilter === 'active' && (task.is_completed || task.is_recurring)) return false;
    if (statusFilter === 'recurring' && !task.is_recurring) return false;
    if (statusFilter === 'completed' && !task.is_completed) return false;

    // 2. Worker filter
    if (employeeFilter === 'unassigned') {
      if (task.assigned_user_id) return false;
    } else if (employeeFilter !== 'all') {
      if (task.assigned_user_id !== employeeFilter) return false;
    }

    // 3. Search filter
    if (searchLower) {
      const titleMatch = (task.title || '').toLowerCase().includes(searchLower);
      const descMatch = (task.description || '').toLowerCase().includes(searchLower);
      const locMatch = (task.location || '').toLowerCase().includes(searchLower);
      const empName = task.assigned_user_id ? (empMap.get(task.assigned_user_id) || '').toLowerCase() : '';
      const empMatch = empName.includes(searchLower);
      if (!titleMatch && !descMatch && !locMatch && !empMatch) return false;
    }

    return true;
  });

  const container = $("#tasksListContainer");
  if (!container) return;

  if (filteredTasks.length === 0) {
    let emptyTitle = "Ni najdenih nalog";
    let emptyDesc = "Trenutno ni nalog, ki bi ustrezale izbranim kriterijem ali filtrom.";
    if (allTasks.length === 0) {
      emptyTitle = "Še nimate ustvarjenih nalog";
      emptyDesc = "Ustvarite prvo nalogo ali redno predlogo z lokacijo, rokom izvedbe in dodeljenim delavcem.";
    } else if (statusFilter === 'recurring') {
      emptyTitle = "Ni rednih ponavljajočih se nalog";
      emptyDesc = "Ustvarite redno predlogo, ki jo lahko dodajate neposredno v urnik ali hitro dodeljujete delavcem.";
    }

    container.innerHTML = `
      <div class="tasks-empty-state">
        <div class="tasks-empty-icon">✓</div>
        <h3>${escapeHtml(emptyTitle)}</h3>
        <p>${escapeHtml(emptyDesc)}</p>
        <div style="display: flex; gap: 8px;">
          <button type="button" class="primary-button" onclick="openTaskModal()">+ Nova naloga</button>
        </div>
      </div>
    `;
    return;
  }

  const todayIso = formatLocalDate(new Date());
  const addDays = (iso, n) => {
    const [y, m, d] = iso.split("-").map(Number);
    return formatLocalDate(new Date(y, m - 1, d + n));
  };
  const tomorrowIso = addDays(todayIso, 1);
  const weekEndIso = addDays(todayIso, 7);
  const shortDate = (iso) => {
    try {
      const [y, m, d] = iso.split("-").map(Number);
      const dt = new Date(y, m - 1, d);
      return `${["ned", "pon", "tor", "sre", "čet", "pet", "sob"][dt.getDay()]} ${d}. ${m}.`;
    } catch (e) {
      return iso;
    }
  };

  const taskRow = (task) => {
    const isCompleted = !!(task.is_completed || task.completed);
    const isRecurring = !!task.is_recurring;
    const workerId = task.assigned_user_id || task.user_id;
    const workerName = workerId ? empMap.get(workerId) || "Dodeljen delavec" : "Vsi delavci";
    const emp = workerId ? state.employees.find((e) => e.id === workerId) : null;
    const sec = emp ? Object.values(emp.sectors || {})[0] : null;
    const isOverdue = !isCompleted && task.due_date && task.due_date < todayIso;
    const meta = [];
    if (sec) meta.push(`<span class="v2-dot" style="background:${sec.color || "#56829d"}"></span>${escapeHtml(sec.sectorName || "")}`);
    meta.push(escapeHtml(workerName));
    if (task.location) meta.push(escapeHtml(task.location));
    if (task.due_date && (statusFilter !== "active" || task.due_date > weekEndIso || task.due_date < todayIso)) meta.push(shortDate(task.due_date));
    if (task.due_time) meta.push(`do ${escapeHtml(task.due_time)}`);
    return `
      <div class="v2-task ${isCompleted ? "is-done" : ""}" id="taskCard_${escapeHtml(task.id)}">
        <button type="button" class="v2-task-check" onclick="toggleEmployerTask('${escapeHtml(task.id)}')" aria-label="${isCompleted ? "Označi kot neopravljeno" : "Označi kot opravljeno"}: ${escapeHtml(task.title)}">${isCompleted ? "✓" : ""}</button>
        <div class="v2-task-body">
          <p class="v2-task-title">${escapeHtml(task.title)}</p>
          ${task.description ? `<p class="v2-task-desc">${escapeHtml(task.description)}</p>` : ""}
          <p class="v2-task-meta">${meta.join(" · ")}${isRecurring ? ` <span class="v2-tag">Redna</span>` : ""}${task.shift_id ? ` <span class="v2-tag">Z izmene</span>` : ""}${isOverdue ? ` <span class="v2-tag v2-tag-red">Zamujeno</span>` : ""}</p>
        </div>
        <div class="v2-task-actions">
          <button type="button" class="v2-icon-btn" onclick="openTaskModalById('${escapeHtml(task.id)}')" aria-label="Uredi nalogo" title="Uredi nalogo">
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button type="button" class="v2-icon-btn is-danger" onclick="confirmDeleteTask('${escapeHtml(task.id)}')" aria-label="Izbriši nalogo" title="Izbriši nalogo">
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `;
  };

  if (statusFilter === "active") {
    const groups = [
      { key: "overdue", label: "Zamujeno", test: (t) => t.due_date && t.due_date < todayIso },
      { key: "today", label: `Danes · ${shortDate(todayIso)}`, test: (t) => t.due_date === todayIso },
      { key: "tomorrow", label: `Jutri · ${shortDate(tomorrowIso)}`, test: (t) => t.due_date === tomorrowIso },
      { key: "week", label: "Ta teden", test: (t) => t.due_date && t.due_date > tomorrowIso && t.due_date <= weekEndIso },
      { key: "later", label: "Kasneje", test: (t) => t.due_date && t.due_date > weekEndIso },
      { key: "none", label: "Brez roka", test: (t) => !t.due_date },
    ];
    const sorted = [...filteredTasks].sort((a, b) => String(a.due_date || "9999").localeCompare(String(b.due_date || "9999")) || String(a.due_time || "").localeCompare(String(b.due_time || "")));
    container.innerHTML = groups
      .map((g) => {
        const list = sorted.filter(g.test);
        if (list.length === 0) return "";
        return `<p class="v2-task-group ${g.key === "overdue" ? "is-overdue" : ""}">${g.label}</p>${list.map(taskRow).join("")}`;
      })
      .join("");
  } else {
    container.innerHTML = filteredTasks.map(taskRow).join("");
  }
}

window.openTaskModal = function (task = null, forceRecurring = false) {
  const modal = $("#taskModal");
  if (!modal) return;

  const idInput = $("#modalTaskId");
  const titleInput = $("#modalTaskTitle");
  const descInput = $("#modalTaskDescription");
  const workerSelect = $("#modalTaskWorker");
  const locInput = $("#modalTaskLocation");
  const dueDateInput = $("#modalTaskDueDate");
  const dueTimeInput = $("#modalTaskDueTime");
  const recurringCheckbox = $("#modalTaskIsRecurring");
  const deleteBtn = $("#deleteTaskModalBtn");
  const modalTitle = $("#taskModalTitle");

  // Populate active workers
  const approvedUserIds = new Set((state.approvedRequests || []).map((r) => r.user_id));
  const activeEmployees = state.employees.filter((e) => approvedUserIds.has(e.id));
  let workerOptions = `<option value="">Vsi delavci / Brez dodelitve</option>`;
  activeEmployees.forEach(e => {
    workerOptions += `<option value="${escapeHtml(e.id)}">${escapeHtml(e.name)}</option>`;
  });
  if (workerSelect) workerSelect.innerHTML = workerOptions;

  if (task) {
    if (modalTitle) modalTitle.textContent = "Uredi zadolžitev / nalogo";
    if (idInput) idInput.value = task.id;
    if (titleInput) titleInput.value = task.title || "";
    if (descInput) descInput.value = task.description || "";
    if (workerSelect) workerSelect.value = task.assigned_user_id || "";
    if (locInput) locInput.value = task.location || "";
    if (dueDateInput) dueDateInput.value = task.due_date || "";
    if (dueTimeInput) dueTimeInput.value = task.due_time || "";
    if (recurringCheckbox) recurringCheckbox.checked = !!task.is_recurring;
    if (deleteBtn) deleteBtn.style.display = "inline-flex";
  } else {
    if (modalTitle) modalTitle.textContent = forceRecurring ? "Nova redna predloga naloge" : "Nova zadolžitev / naloga";
    if (idInput) idInput.value = "";
    if (titleInput) titleInput.value = "";
    if (descInput) descInput.value = "";
    if (workerSelect) workerSelect.value = "";
    if (locInput) locInput.value = "";
    if (dueDateInput) dueDateInput.value = "";
    if (dueTimeInput) dueTimeInput.value = "";
    if (recurringCheckbox) recurringCheckbox.checked = !!forceRecurring;
    if (deleteBtn) deleteBtn.style.display = "none";
  }

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.hidden = false;
  }
};

window.openTaskModalById = function (taskId) {
  const task = (state.tasks || []).find(t => t.id === taskId);
  if (task) window.openTaskModal(task);
};

window.closeTaskModal = function () {
  const modal = $("#taskModal");
  if (!modal) return;
  if (typeof modal.close === "function") {
    modal.close();
  } else {
    modal.hidden = true;
  }
};

window.confirmDeleteTask = async function (taskId) {
  const task = (state.tasks || []).find(t => t.id === taskId);
  const taskTitle = task ? `"${escapeHtml(task.title)}"` : "to nalogo";
  const ok = await window.showConfirmDialog({
    title: "Izbris naloge",
    message: `Ali ste prepričani, da želite izbrisati zadolžitev ${taskTitle}?`,
    confirmText: "Izbriši",
    cancelText: "Prekliči",
    isDanger: true
  });
  if (ok) {
    await deleteEmployerTask(taskId);
  }
};

window.handleDeleteTaskFromModal = async function () {
  const idInput = $("#modalTaskId");
  const taskId = idInput?.value;
  if (!taskId) return;
  const ok = await window.showConfirmDialog({
    title: "Izbris naloge",
    message: "Ali ste prepričani, da želite izbrisati to nalogo?",
    confirmText: "Izbriši",
    cancelText: "Prekliči",
    isDanger: true
  });
  if (ok) {
    window.closeTaskModal();
    await deleteEmployerTask(taskId);
  }
};

// Event listeners for Tasks
$("#taskModalForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const idInput = $("#modalTaskId");
  const titleInput = $("#modalTaskTitle");
  const descInput = $("#modalTaskDescription");
  const workerSelect = $("#modalTaskWorker");
  const locInput = $("#modalTaskLocation");
  const dueDateInput = $("#modalTaskDueDate");
  const dueTimeInput = $("#modalTaskDueTime");
  const recurringCheckbox = $("#modalTaskIsRecurring");

  const title = (titleInput?.value || "").trim();
  if (!title) return;

  const existingId = idInput?.value;
  const taskId = existingId || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "task_" + Date.now() + "_" + Math.floor(Math.random() * 1000));

  const existingTask = existingId ? (state.tasks || []).find(t => t.id === existingId) : null;

  const taskData = {
    id: taskId,
    employer_id: state.currentUser?.id,
    assigned_user_id: workerSelect?.value || null,
    title: title,
    description: (descInput?.value || "").trim() || null,
    location: (locInput?.value || "").trim() || null,
    due_date: dueDateInput?.value || null,
    due_time: dueTimeInput?.value || null,
    is_recurring: !!recurringCheckbox?.checked,
    is_completed: existingTask ? existingTask.is_completed : false,
    completed_at: existingTask ? existingTask.completed_at : null
  };

  await saveEmployerTask(taskData);
  window.closeTaskModal();
});

$("#tasksSearchInput")?.addEventListener("input", (e) => {
  if (!state.tasksFilter) state.tasksFilter = { status: 'all', employee: 'all', search: '' };
  state.tasksFilter.search = e.target.value;
  renderTasks();
});

$("#tasksWorkerFilter")?.addEventListener("change", (e) => {
  if (!state.tasksFilter) state.tasksFilter = { status: 'all', employee: 'all', search: '' };
  state.tasksFilter.employee = e.target.value;
  renderTasks();
});

const taskModalElement = $("#taskModal");
taskModalElement?.addEventListener("click", (e) => {
  if (e.target === taskModalElement) window.closeTaskModal();
});

function renderAll() {
  if ($("#activeYear")) $("#activeYear").textContent = activeMonth().year;
  if ($("#activeMonth")) $("#activeMonth").textContent = activeMonth().label;
  if ($("#topbarActiveMonth")) $("#topbarActiveMonth").textContent = activeMonth().label;
  if ($("#empDetailMonthPill")) $("#empDetailMonthPill").textContent = activeMonth().label;
  if ($("#sectorDetailActiveMonth")) $("#sectorDetailActiveMonth").textContent = activeMonth().label;
  initDefaultScheduleShifts();
  renderOverview();
  renderSectors();
  renderFilters();
  renderEmployees();
  renderSchedule();
  renderTasks();
  renderExportsView();
  renderSettings();
  renderPendingRequestsNotification();
  updateExternalCalStatusUI();
}

window.changeActiveMonth = function (offset) {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1);
  renderAll();
};

function switchView(view, updateHash = true) {
  const validViews = ["overview", "sectors", "employees", "schedule", "tasks", "exports", "settings"];
  if (!validViews.includes(view)) view = "overview";

  state.activeView = view;
  try {
    sessionStorage.setItem("4p_active_view", view);
    localStorage.setItem("4p_active_view", view);
    if (updateHash && window.location.hash !== `#${view}`) {
      history.replaceState(null, "", `#${view}`);
    }
  } catch (e) { }

  // Zapri mobilni meni ob vsaki menjavi sekcije
  setMobileMenuOpen(false);

  document.querySelectorAll(".view").forEach((item) => item.classList.remove("active"));
  document.querySelectorAll(".v2-nav-item").forEach((item) => item.classList.remove("active"));
  $(`#${view}View`)?.classList.add("active");
  $(`.v2-nav-item[data-view="${view}"]`)?.classList.add("active");

  const viewTitles = {
    overview: "Overview",
    sectors: "Sektorji",
    employees: "Zaposleni",
    schedule: "Urnik",
    tasks: "Naloge",
    exports: "Izvoz ur",
    settings: "Nastavitve",
  };
  const viewDescriptions = {
    overview: "Ure in izplačila tvoje ekipe v izbranem mesecu",
    sectors: "Kje nastajajo ure in stroški dela",
    employees: "",
    schedule: "",
    tasks: "Kaj mora ekipa narediti ob izmenah",
    exports: "Mesečni obračun ur, pripravljen za računovodstvo",
    settings: "",
  };
  $("#pageTitle").textContent = viewTitles[view] || "Dashboard";

  const addSectorBtn = $("#openSectorModal");
  const pageDesc = $("#pageDescription");
  if (pageDesc) {
    pageDesc.textContent = viewDescriptions[view] || "";
    pageDesc.style.display = "";
  }
  if (addSectorBtn) addSectorBtn.style.display = view === "sectors" ? "inline-flex" : "none";

  // En mesečni preklopnik za vse sekcije z mesečnimi podatki; Urnik ima svojo navigacijo
  const yearSwitcher = $("#topbarYearSwitcher");
  const monthSwitcher = $("#topbarMonthSwitcher");
  const scheduleNavGroup = $("#topbarScheduleNavGroup");
  const usesMonth = ["overview", "sectors", "employees", "exports"].includes(view);
  setTopbarSwitcherVisibility(yearSwitcher, false);
  setTopbarSwitcherVisibility(monthSwitcher, usesMonth);
  setTopbarSwitcherVisibility(scheduleNavGroup, view === "schedule");

  if (view === "sectors") {
    const listContainer = $("#sectorsListContainer");
    if (listContainer) listContainer.hidden = false;
    renderSectors();
  } else if (view === "employees") {
    if (state.selectedEmployeeId && $("#employeeDetailContainer") && !$("#employeeDetailContainer").hidden) {
      if (pageDesc) pageDesc.textContent = "";
    }
  } else if (view === "schedule") {
    renderSchedule();
  } else if (view === "tasks") {
    renderTasks();
  } else if (view === "exports") {
    renderExportsView();
  } else if (view === "settings") {
    renderSettings();
    if (state.selectedSettingsCategory) {
      highlightSettingsTab(state.selectedSettingsCategory);
    }
  }
}

// Mobilni meni (do 900 px): odpri / zapri celozaslonski seznam sekcij
function setMobileMenuOpen(isOpen) {
  document.body.classList.toggle("v2-menu-open", Boolean(isOpen));
  const btn = $("#mobileMenuBtn");
  if (btn) {
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    btn.setAttribute("aria-label", isOpen ? "Zapri meni" : "Odpri meni");
  }
}

$("#mobileMenuBtn")?.addEventListener("click", () => {
  setMobileMenuOpen(!document.body.classList.contains("v2-menu-open"));
});

// Meni "⋯" (details) se zapre ob kliku drugam
document.addEventListener("click", (event) => {
  document.querySelectorAll("details.v2-more[open]").forEach((d) => {
    if (!d.contains(event.target)) d.removeAttribute("open");
  });
});

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Modal and color picker management
const sectorModal = $("#sectorModal");
const modalColorInput = $("#modalSectorColor");
const selectedColorHex = $("#selectedColorHex");
const colorSwatches = $$(".color-swatch");

function setSelectedColor(color) {
  if (modalColorInput) modalColorInput.value = color;
  if (selectedColorHex) selectedColorHex.textContent = color.toUpperCase();
  colorSwatches.forEach((swatch) => {
    swatch.classList.toggle("active", swatch.dataset.color.toLowerCase() === color.toLowerCase());
  });
}

colorSwatches.forEach((swatch) => {
  swatch.addEventListener("click", () => {
    setSelectedColor(swatch.dataset.color);
  });
});

if (modalColorInput) {
  modalColorInput.addEventListener("input", (e) => {
    setSelectedColor(e.target.value);
  });
}

function openSectorModalDialog() {
  $("#modalSectorName").value = "";
  $("#modalSectorNotes").value = "";
  setSelectedColor("#56829d");
  if (typeof sectorModal.showModal === "function") {
    sectorModal.showModal();
  } else {
    sectorModal.setAttribute("open", "");
  }
}

function closeSectorModalDialog() {
  if (typeof sectorModal.close === "function") {
    sectorModal.close();
  } else {
    sectorModal.removeAttribute("open");
  }
}

$("#openSectorModal")?.addEventListener("click", openSectorModalDialog);
$("#closeSectorModal")?.addEventListener("click", closeSectorModalDialog);
$("#cancelSectorModal")?.addEventListener("click", closeSectorModalDialog);

sectorModal?.addEventListener("click", (event) => {
  if (event.target === sectorModal) {
    closeSectorModalDialog();
  }
});

// Create sector & workplace in Supabase
$("#sectorModalForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const nameInput = $("#modalSectorName");
  const name = nameInput.value.trim().slice(0, 60);
  if (!name) return;

  const color = modalColorInput ? modalColorInput.value : "#56829d";
  const notes = $("#modalSectorNotes") ? $("#modalSectorNotes").value.trim() : "";
  const id = `${slugify(name)}-${Date.now().toString(36)}`;
  const currentUserId = state.currentUser ? state.currentUser.id : "";
  const notesWithTag = currentUserId ? `[emp:${currentUserId}] ${notes}`.trim() : notes;

  // Optimistic instant UI update
  state.sectors.push({ id, name, color, notes });
  closeSectorModalDialog();
  renderAll();

  if (supabaseClient && state.currentUser) {
    try {
      const { data, error } = await supabaseClient.from("workplaces").insert([
        {
          employer_id: currentUserId,
          name: name,
          sector_name: name,
          sector_color: color,
          sector_notes: notesWithTag,
          join_code: null,
        },
      ]).select();

      if (error) {
        console.error("Supabase insert workplace error:", error);
        alert(`Napaka pri shranjevanju sektorja v bazo: ${error.message}`);
      } else {
        await loadAllData();
      }
    } catch (e) {
      console.log("Supabase insert exception:", e);
    }
  }
});

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-view]");
  if (nav) {
    if (nav.dataset.view === "employees" && state.selectedEmployeeId) {
      window.closeEmployeeDetail();
    }
    if (nav.dataset.view === "settings") {
      window.closeSettingsCategory();
    }
    switchView(nav.dataset.view);
  }

  const sectorButton = event.target.closest("[data-sector-id]");
  if (sectorButton) window.openSectorDetail(sectorButton.dataset.sectorId);
});

// Označi / odznači celoten mesec zaposlenega kot izplačan (vsi sektorji in vsi vpisi ur v mesecu).
// Uporabljajo jo gumbi "Označi izplačano" v Overview, profilu zaposlenega in stara stikala data-paid-id.
window.setEmployeeMonthPaid = async function (empId, isPaid, monthKeyOverride = null) {
  const monthKey = monthKeyOverride || activeMonth().key;
  const employee = state.employees.find((item) => item.id === empId);
  if (!employee) return;

  if (!employee.paid) employee.paid = {};
  employee.paid[monthKey] = isPaid;

  const empMonthLogs = state.rawLogs.filter((l) => l.userId === empId && l.date.startsWith(monthKey));
  empMonthLogs.forEach((l) => {
    l.isPaid = isPaid;
  });

  const savedPayouts = loadSectorPayoutStatus();
  const savedLogPayouts = loadLogPayoutStatus();
  empMonthLogs.forEach((l) => {
    savedLogPayouts[l.id] = isPaid;
  });
  saveLogPayoutStatus(savedLogPayouts);
  savedPayouts[`emp_${empId}_${monthKey}`] = isPaid;
  Object.values(employee.sectors || {}).forEach((sec) => {
    if (!sec.paid) sec.paid = {};
    sec.paid[monthKey] = isPaid;
    savedPayouts[getSectorPayoutKey(empId, sec.sectorId, monthKey)] = isPaid;
  });
  saveSectorPayoutStatus(savedPayouts);

  renderAll();
  if (state.selectedSectorId && typeof renderSectorDetail === "function") {
    renderSectorDetail(state.selectedSectorId);
  }
  if (state.selectedEmployeeId === empId && typeof renderEmployeeDetail === "function") {
    renderEmployeeDetail(empId);
  }

  if (supabaseClient && !window.isDemoUser?.() && empMonthLogs.length > 0) {
    try {
      const logIds = empMonthLogs.map((l) => l.id);
      const { error } = await supabaseClient
        .from("work_logs")
        .update({ is_paid: isPaid })
        .in("id", logIds);
      if (error) {
        console.error("Napaka pri skupinskem shranjevanju izplačila:", error);
        showToast("Izplačila ni bilo mogoče shraniti. Poskusi znova.", "error");
      }
    } catch (err) {
      console.error("Exception pri skupinskem is_paid:", err);
    }
  }
};

document.addEventListener("change", async (event) => {
  // 1. Toggle single daily work log payment status
  const logPaidToggle = event.target.closest("[data-log-paid-id]");
  if (logPaidToggle) {
    const logId = logPaidToggle.dataset.logPaidId;
    const isPaid = logPaidToggle.checked;

    const targetLog = state.rawLogs.find((l) => l.id === logId);
    if (targetLog) {
      targetLog.isPaid = isPaid;
      const sourceLog = (state.workLogs || []).find((l) => l.id === logId);
      if (sourceLog) sourceLog.is_paid = isPaid;
      const monthKey = targetLog.date.slice(0, 7);
      const emp = state.employees.find((e) => e.id === targetLog.userId);

      if (emp) {
        const empMonthLogs = state.rawLogs.filter((l) => l.userId === emp.id && l.date.startsWith(monthKey));
        const allEmpPaid = empMonthLogs.every((l) => l.isPaid);
        if (!emp.paid) emp.paid = {};
        emp.paid[monthKey] = allEmpPaid;

        if (emp.sectors && emp.sectors[targetLog.sectorId]) {
          const secMonthLogs = empMonthLogs.filter((l) => l.sectorId === targetLog.sectorId);
          const allSecPaid = secMonthLogs.every((l) => l.isPaid);
          if (!emp.sectors[targetLog.sectorId].paid) emp.sectors[targetLog.sectorId].paid = {};
          emp.sectors[targetLog.sectorId].paid[monthKey] = allSecPaid;
        }
      }
    }

    const savedLogPayouts = loadLogPayoutStatus();
    savedLogPayouts[logId] = isPaid;
    saveLogPayoutStatus(savedLogPayouts);

    renderAll();
    if (state.selectedSectorId && typeof renderSectorDetail === "function") {
      renderSectorDetail(state.selectedSectorId);
    }
    if (state.selectedEmployeeId && typeof renderEmployeeDetail === "function") {
      renderEmployeeDetail(state.selectedEmployeeId);
    }

    if (supabaseClient && !window.isDemoUser?.()) {
      try {
        const { data: updatedRows, error } = await supabaseClient
          .from("work_logs")
          .update({ is_paid: isPaid })
          .eq("id", logId)
          .select("id");

        if (error) {
          console.error("Napaka pri shranjevanju statusa izplačila vnosa:", error);
          showToast("Status izplačila je shranjen lokalno (Supabase je zavrnil posodobitev).", "warning");
        } else if (!updatedRows || updatedRows.length === 0) {
          console.warn("Supabase work_logs UPDATE ni posodobil nobene vrstice (preverite RLS politiko za is_paid):", logId);
        }
      } catch (err) {
        console.error("Exception pri posodobitvi is_paid:", err);
      }
    }
    return;
  }

  // 2. Toggle entire employee monthly payout status
  const paidToggle = event.target.closest("[data-paid-id]");
  if (paidToggle) {
    await window.setEmployeeMonthPaid(paidToggle.dataset.paidId, paidToggle.checked);
    return;
  }
  {
    // 3. Toggle single employee sector monthly payout status
    const sectorPaidToggle = event.target.closest("[data-paid-sector-id]");
    if (sectorPaidToggle) {
      const secId = sectorPaidToggle.dataset.paidSectorId;
      const empId = sectorPaidToggle.dataset.paidEmpId;
      const isPaid = sectorPaidToggle.checked;
      const monthKey = activeMonth().key;

      const employee = state.employees.find((item) => item.id === empId);
      if (!employee) return;

      if (employee.sectors?.[secId]) {
        if (!employee.sectors[secId].paid) employee.sectors[secId].paid = {};
        employee.sectors[secId].paid[monthKey] = isPaid;
      }

      const secMonthLogs = state.rawLogs.filter(
        (l) => l.userId === empId && l.sectorId === secId && l.date.startsWith(monthKey)
      );
      secMonthLogs.forEach((l) => {
        l.isPaid = isPaid;
        const srcLog = (state.workLogs || []).find((w) => w.id === l.id);
        if (srcLog) srcLog.is_paid = isPaid;
      });

      const savedPayouts = loadSectorPayoutStatus();
      const savedLogPayouts = loadLogPayoutStatus();
      secMonthLogs.forEach((l) => {
        savedLogPayouts[l.id] = isPaid;
      });
      saveLogPayoutStatus(savedLogPayouts);
      savedPayouts[getSectorPayoutKey(empId, secId, monthKey)] = isPaid;
      saveSectorPayoutStatus(savedPayouts);

      renderAll();
      if (state.selectedSectorId && typeof renderSectorDetail === "function") {
        renderSectorDetail(state.selectedSectorId);
      }
      if (state.selectedEmployeeId === empId && typeof renderEmployeeDetail === "function") {
        renderEmployeeDetail(empId);
      }

      if (supabaseClient && !window.isDemoUser?.() && secMonthLogs.length > 0) {
        try {
          const logIds = secMonthLogs.map((l) => l.id);
          await supabaseClient.from("work_logs").update({ is_paid: isPaid }).in("id", logIds);
        } catch (err) {
          console.error("Exception pri sector is_paid:", err);
        }
      }
      return;
    }
  }
});

// Year Navigation (topbar desno zgoraj)
$("#prevYear")?.addEventListener("click", () => {
  currentDate = new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), 1);
  renderAll();
});

$("#nextYear")?.addEventListener("click", () => {
  currentDate = new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), 1);
  renderAll();
});

// Month Navigation (Mesečni pregled zaposlenih in sekcija Zaposleni)
$("#prevMonth")?.addEventListener("click", () => {
  window.changeActiveMonth(-1);
});

$("#nextMonth")?.addEventListener("click", () => {
  window.changeActiveMonth(1);
});

$("#topbarPrevMonth")?.addEventListener("click", () => {
  window.changeActiveMonth(-1);
});

$("#topbarNextMonth")?.addEventListener("click", () => {
  window.changeActiveMonth(1);
});

$("#sectorDetailPrevMonth")?.addEventListener("click", () => {
  window.changeActiveMonth(-1);
});

$("#sectorDetailNextMonth")?.addEventListener("click", () => {
  window.changeActiveMonth(1);
});

$("#closeSectorDetail")?.addEventListener("click", () => {
  window.closeSectorDetail();
});

$("#backToSectorsList")?.addEventListener("click", () => {
  window.closeSectorDetail();
});

$("#sectorDetailEmployeeFilter")?.addEventListener("change", () => {
  if (state.selectedSectorId) {
    renderSectorDetail(state.selectedSectorId);
  }
});

$("#employeeSearch")?.addEventListener("input", renderEmployees);
$("#sectorFilter")?.addEventListener("change", renderEmployees);

// Save Company Profile Settings Form
$("#companyForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const alertEl = $("#accountAlert");
  const newCompanyName = $("#companyName").value.trim();
  if (!newCompanyName) return;

  state.companyName = newCompanyName;
  localStorage.setItem(getUserStorageKey("company_name"), newCompanyName);
  localStorage.setItem("4p_company_name", newCompanyName);

  if ($("#sidebarCompany")) $("#sidebarCompany").textContent = newCompanyName;

  if (state.currentUser) {
    await syncEmployerProfile(state.currentUser, newCompanyName);
    if (supabaseClient) {
      try {
        await supabaseClient.auth.updateUser({
          data: { company_name: newCompanyName }
        });
      } catch (e) {
        console.log("updateUser metadata note:", e);
      }
    }
  }

  if (alertEl) {
    alertEl.className = "auth-alert success";
    alertEl.textContent = "Podatki podjetja so bili uspešno posodobljeni.";
    alertEl.hidden = false;
    setTimeout(() => { alertEl.hidden = true; }, 4000);
  }

  renderSettings();
  renderOverview();
});

// Add Custom Status Form
$("#addStatusForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#newStatusInput");
  if (input && input.value.trim()) {
    handleAddCustomStatus(input.value.trim());
    input.value = "";
  }
});

// Add Shift Preset Form
$("#addShiftPresetForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const startInput = $("#newPresetStartTime");
  const endInput = $("#newPresetEndTime");
  const labelInput = $("#newPresetLabel");
  const start = startInput ? startInput.value : "";
  const end = endInput ? endInput.value : "";
  const label = labelInput ? labelInput.value : "";

  let days = null;
  if (window.currentPresetScopeMode !== "single") {
    days = window.currentPresetSelectedDays ? Array.from(window.currentPresetSelectedDays) : [1, 2, 3, 4, 5];
    if (days.length === 0) {
      alert("Prosimo, izberite vsaj en dan za tedensko hitro izbiro.");
      return;
    }
  }

  if (start && end) {
    handleAddShiftPreset(start, end, label, days);
    if (labelInput) labelInput.value = "";
    // Reset nazaj na privzeti način
    if (typeof setPresetScopeMode === "function") {
      setPresetScopeMode("single");
    }
  }
});

$("#newPresetStartTime")?.addEventListener("input", () => {
  if (typeof updatePresetDaysSummary === "function") updatePresetDaysSummary();
});
$("#newPresetEndTime")?.addEventListener("input", () => {
  if (typeof updatePresetDaysSummary === "function") updatePresetDaysSummary();
});

// Update Password Form
$("#passwordForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const alertEl = $("#passwordAlert");
  const newPassword = $("#newPassword").value;
  const confirmPassword = $("#confirmNewPassword").value;

  if (newPassword !== confirmPassword) {
    if (alertEl) {
      alertEl.className = "auth-alert error";
      alertEl.textContent = "Gesli se ne ujemata. Prosimo, preverite vnos.";
      alertEl.hidden = false;
    }
    return;
  }

  if (!supabaseClient) return;

  try {
    const { error } = await supabaseClient.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      if (alertEl) {
        alertEl.className = "auth-alert error";
        alertEl.textContent = `Napaka pri posodobitvi gesla: ${error.message}`;
        alertEl.hidden = false;
      }
    } else {
      $("#newPassword").value = "";
      $("#confirmNewPassword").value = "";
      if (alertEl) {
        alertEl.className = "auth-alert success";
        alertEl.textContent = "Geslo računa je bilo uspešno posodobljeno.";
        alertEl.hidden = false;
        setTimeout(() => { alertEl.hidden = true; }, 4000);
      }
    }
  } catch (err) {
    if (alertEl) {
      alertEl.className = "auth-alert error";
      alertEl.textContent = "Prišlo je do napake pri posodobitvi gesla.";
      alertEl.hidden = false;
    }
  }
});



// Schedule Event Listeners & Controls
// ==========================================================================
$$("[data-schedule-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.scheduleMode = btn.dataset.scheduleMode;
    try {
      localStorage.setItem("4p_schedule_mode", state.scheduleMode);
      sessionStorage.setItem("4p_schedule_mode", state.scheduleMode);
    } catch (e) { }
    renderSchedule();
  });
});

$("#scheduleSectorFilter")?.addEventListener("change", (e) => {
  state.scheduleSectorFilter = e.target.value;
  renderSchedule();
});

$("#scheduleEmployeeFilter")?.addEventListener("change", (e) => {
  state.scheduleEmployeeFilter = e.target.value;
  renderSchedule();
});

$("#schedulePrevBtn")?.addEventListener("click", () => {
  const d = new Date(state.scheduleDate || currentDate);
  if (state.scheduleMode === "week") {
    d.setDate(d.getDate() - 7);
  } else {
    d.setMonth(d.getMonth() - 1);
  }
  state.scheduleDate = d;
  renderSchedule();
});

$("#scheduleNextBtn")?.addEventListener("click", () => {
  const d = new Date(state.scheduleDate || currentDate);
  if (state.scheduleMode === "week") {
    d.setDate(d.getDate() + 7);
  } else {
    d.setMonth(d.getMonth() + 1);
  }
  state.scheduleDate = d;
  renderSchedule();
});

$("#scheduleTodayBtn")?.addEventListener("click", () => {
  state.scheduleDate = new Date();
  renderSchedule();
});

$("#modalShiftStartTime")?.addEventListener("input", () => {
  updateShiftDurationDisplay();
  if (typeof updateShiftRecurrenceCalculation === "function") updateShiftRecurrenceCalculation();
});
$("#modalShiftEndTime")?.addEventListener("input", () => {
  updateShiftDurationDisplay();
  if (typeof updateShiftRecurrenceCalculation === "function") updateShiftRecurrenceCalculation();
});
$("#modalShiftDate")?.addEventListener("change", (e) => {
  const curEmp = $("#modalShiftEmployee")?.value;
  window.populateModalShiftEmployees(e.target.value, curEmp);
});
$("#modalShiftStartDate")?.addEventListener("change", (e) => {
  const curEmp = $("#modalShiftEmployee")?.value;
  window.populateModalShiftEmployees(e.target.value, curEmp);
});
$("#modalShiftStartDate")?.addEventListener("input", () => {
  if (typeof updateShiftRecurrenceCalculation === "function") updateShiftRecurrenceCalculation();
});
$("#modalShiftEndDate")?.addEventListener("input", () => {
  if (typeof updateShiftRecurrenceCalculation === "function") updateShiftRecurrenceCalculation();
});
$("#modalShiftEmployee")?.addEventListener("change", () => {
  if (typeof window.populateModalShiftSectors === "function") {
    window.populateModalShiftSectors($("#modalShiftSector")?.value || null);
  }
  if (typeof updateShiftRecurrenceCalculation === "function") updateShiftRecurrenceCalculation();
});
$("#modalShiftSector")?.addEventListener("change", () => {
  if (typeof updateShiftRecurrenceCalculation === "function") updateShiftRecurrenceCalculation();
});

$("#shiftModalForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const idInput = $("#modalShiftId");
  const empSelect = $("#modalShiftEmployee");
  const secSelect = $("#modalShiftSector");
  const dateInput = $("#modalShiftDate");
  const startInput = $("#modalShiftStartTime");
  const endInput = $("#modalShiftEndTime");
  const noteInput = $("#modalShiftNote");

  const userId = empSelect?.value;
  const sectorId = secSelect?.value;
  const startTime = startInput?.value;
  const endTime = endInput?.value;
  const rawNoteText = (noteInput?.value || "").trim();
  const note = rawNoteText; // Samo ročno vpisana opomba - zadolžitve se shranjujejo ločeno v employer_tasks!

  const typeInput = $("#modalShiftType");
  const isTypeOpen = typeInput?.value === "open";
  const sec = state.sectors.find((item) => item.id === sectorId);
  const sectorName = sec ? sec.name : "Sektor";
  const color = sec ? sec.color || "#56829d" : "#56829d";
  const hours = calculateShiftDuration(startTime, endTime);
  const existingId = idInput?.value;

  const isRepeat = window.shiftRecurrenceMode === "repeat" && !existingId;

  if (isRepeat) {
    // Multi-day / Recurrence saving
    const startStr = $("#modalShiftStartDate")?.value;
    const endStr = $("#modalShiftEndDate")?.value;
    const selectedDays = window.selectedShiftDays || new Set([1, 2, 3, 4, 5]);
    let dates = getDatesInRange(startStr, endStr, selectedDays);

    if (dates.length === 0) {
      alert("Prosimo, izberite veljavno časovno obdobje in vsaj en ujemajoč dan v tednu.");
      return;
    }

    if (!sectorId || !startTime || !endTime) {
      alert("Prosimo, izpolnite vsa obvezna polja (sektor, ura začetka in zaključka).");
      return;
    }

    // Preveri odsotnost zaposlenega pri ponavljajočih se izmenah
    if (!isTypeOpen && userId) {
      const absentDates = dates.filter((d) => getAbsenceForEmployeeOnDate(userId, d));
      if (absentDates.length > 0) {
        const emp = state.employees.find((item) => item.id === userId);
        const empName = emp ? emp.name : "Zaposleni";
        if (absentDates.length === dates.length) {
          showNotification(`Napaka: ${escapeHtml(empName)} je v celotnem izbranem obdobju odsoten (dopust / bolniška) in mu ni mogoče ustvariti izmen!`, "error");
          return;
        }
        const validDates = dates.filter((d) => !getAbsenceForEmployeeOnDate(userId, d));
        showNotification(`Opozorilo: ${escapeHtml(empName)} je odsoten na ${absentDates.length} ${absentDates.length === 1 ? 'dan' : 'dni'}. Izmene bodo ustvarjene za preostalih ${validDates.length} dni.`, "warning");
        dates = validDates;
        if (dates.length === 0) return;
      }
    }

    if (isTypeOpen) {
      const spotsInput = $("#modalShiftRequiredSpots");
      const requiredSpots = parseInt(spotsInput?.value, 10) || 1;
      if (!state.openShifts) state.openShifts = [];

      const newOpenShifts = [];
      for (const d of dates) {
        const openShiftId = typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : "os_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
        const rec = {
          id: openShiftId,
          isOpenShift: true,
          workplaceId: sectorId,
          sectorId: sectorId,
          sectorName: sectorName,
          color: color,
          date: d,
          startTime: startTime,
          endTime: endTime,
          hours: hours,
          requiredSpots: requiredSpots,
          note: note,
          signups: []
        };
        state.openShifts.push(rec);
        newOpenShifts.push({
          id: openShiftId,
          employer_id: state.currentUser?.id,
          workplace_id: sectorId,
          date: d,
          start_time: startTime,
          end_time: endTime,
          hours: hours,
          required_spots: requiredSpots,
          note: note
        });
      }

      localStorage.setItem(getUserStorageKey("open_shifts"), JSON.stringify(state.openShifts));
      closeShiftModal();
      renderSchedule();

      if (supabaseClient && state.currentUser && newOpenShifts.length > 0) {
        try {
          await supabaseClient.from("open_shifts").upsert(newOpenShifts);
        } catch (err) {
          console.warn("Supabase multi open_shifts upsert error:", err);
        }
      }

      // Sinhroniziraj dodeljene naloge šele po shranitvi izmen v bazo (prepreči 409 FK)
      if (window.currentShiftTasks && window.currentShiftTasks.length > 0) {
        for (const nos of newOpenShifts) {
          await syncShiftTasksToEmployerTasks(nos.id, nos.date, nos.start_time, sectorName, null, window.currentShiftTasks);
        }
      }

      if (supabaseClient && state.currentUser && newOpenShifts.length > 0) {
        await fetchOpenShifts();
        renderSchedule();
      }
      syncCalendarFeedToSupabase();
      return;
    } else {
      // Assigned recurring shift
      if (!userId) {
        alert("Prosimo, izberite zaposlenega.");
        return;
      }

      const emp = state.employees.find((item) => item.id === userId);
      const userName = emp ? emp.name : "Zaposleni";
      if (!state.scheduleShifts) state.scheduleShifts = [];

      const newScheduleShifts = [];
      for (const d of dates) {
        const shiftId = typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : "shift_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
        const rec = {
          id: shiftId,
          userId,
          userName,
          sectorId,
          sectorName,
          color,
          date: d,
          startTime,
          endTime,
          hours,
          note,
        };
        state.scheduleShifts.push(rec);
        const shiftEmp = state.employees.find((e) => e.id === userId);
        const shiftEmpName = shiftEmp ? shiftEmp.name : (state.userProfiles?.get(userId) || "");
        newScheduleShifts.push({
          id: shiftId,
          employer_id: state.currentUser?.id,
          workplace_id: sectorId,
          user_id: userId,
          employee_name: shiftEmpName,
          date: d,
          start_time: startTime,
          end_time: endTime,
          hours: hours,
          note: note || "",
          is_self_planned: false,
        });
      }

      localStorage.setItem(getUserStorageKey("schedule_shifts"), JSON.stringify(state.scheduleShifts));
      closeShiftModal();
      renderSchedule();

      if (supabaseClient && state.currentUser && newScheduleShifts.length > 0) {
        try {
          await supabaseClient.from("schedule_shifts").upsert(newScheduleShifts);
        } catch (err) {
          console.warn("Supabase multi schedule_shifts upsert error:", err);
        }
      }

      // Sinhroniziraj dodeljene naloge šele po shranitvi izmen v bazo (prepreči 409 FK)
      if (window.currentShiftTasks && window.currentShiftTasks.length > 0) {
        for (const nss of newScheduleShifts) {
          await syncShiftTasksToEmployerTasks(nss.id, nss.date, nss.start_time, sectorName, userId, window.currentShiftTasks);
        }
      }

      if (supabaseClient && state.currentUser && newScheduleShifts.length > 0) {
        await fetchScheduleShifts();
        await carryOverUncompletedShiftTasks();
        renderSchedule();
      } else {
        await carryOverUncompletedShiftTasks();
      }
      syncCalendarFeedToSupabase();
      return;
    }
  }

  // --- Enkratna izmena (Single Shift Mode or Editing) ---
  const date = dateInput?.value;

  if (isTypeOpen) {
    const spotsInput = $("#modalShiftRequiredSpots");
    const requiredSpots = parseInt(spotsInput?.value, 10) || 1;

    if (!sectorId || !date || !startTime || !endTime) {
      alert("Prosimo, izpolnite vsa obvezna polja.");
      return;
    }

    const openShiftId = existingId || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "os_" + Date.now() + "_" + Math.floor(Math.random() * 1000));

    if (!state.openShifts) state.openShifts = [];
    const openShiftRecord = {
      id: openShiftId,
      isOpenShift: true,
      workplaceId: sectorId,
      sectorId: sectorId,
      sectorName: sectorName,
      color: color,
      date: date,
      startTime: startTime,
      endTime: endTime,
      hours: hours,
      requiredSpots: requiredSpots,
      note: note,
      signups: (state.openShifts.find(s => s.id === openShiftId)?.signups || [])
    };

    const exIndex = state.openShifts.findIndex(s => s.id === openShiftId);
    if (exIndex >= 0) {
      state.openShifts[exIndex] = openShiftRecord;
    } else {
      state.openShifts.push(openShiftRecord);
    }
    localStorage.setItem(getUserStorageKey("open_shifts"), JSON.stringify(state.openShifts));
    closeShiftModal();
    renderSchedule();

    if (supabaseClient && state.currentUser) {
      try {
        await supabaseClient.from("open_shifts").upsert({
          id: openShiftId,
          employer_id: state.currentUser.id,
          workplace_id: sectorId,
          date: date,
          start_time: startTime,
          end_time: endTime,
          hours: hours,
          required_spots: requiredSpots,
          note: note
        });
      } catch (err) {
        console.warn("Supabase open_shifts upsert error:", err);
      }
    }

    // Sinhroniziraj dodeljene naloge šele po shranitvi odprte izmene v bazo
    await syncShiftTasksToEmployerTasks(openShiftId, date, startTime, sectorName, null, window.currentShiftTasks);

    if (supabaseClient && state.currentUser) {
      await fetchOpenShifts();
      renderSchedule();
    }
    syncCalendarFeedToSupabase();
    return;
  }

  // Assigned single shift
  if (!userId || !sectorId || !date || !startTime || !endTime) {
    alert("Prosimo, izpolnite vsa obvezna polja.");
    return;
  }

  // Preveri odsotnost zaposlenega
  const absence = getAbsenceForEmployeeOnDate(userId, date);
  if (absence) {
    const emp = state.employees.find((item) => item.id === userId);
    const empName = emp ? emp.name : "Zaposleni";
    const typeText = getAbsenceTypeLabel(absence.type);
    showNotification(`Napaka: ${escapeHtml(empName)} je na dan ${date} na ${typeText.toLowerCase()} in mu ni mogoče dodeliti izmene!`, "error");
    return;
  }

  const emp = state.employees.find((item) => item.id === userId);
  const userName = emp ? emp.name : "Zaposleni";

  if (!state.scheduleShifts) state.scheduleShifts = [];

  const shiftId = existingId || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "shift_" + Date.now() + "_" + Math.floor(Math.random() * 1000));
  const shiftRecord = {
    id: shiftId,
    userId,
    userName,
    sectorId,
    sectorName,
    color,
    date,
    startTime,
    endTime,
    hours,
    note,
  };

  if (existingId) {
    const idx = state.scheduleShifts.findIndex((s) => s.id === existingId);
    if (idx !== -1) {
      state.scheduleShifts[idx] = shiftRecord;
    } else {
      state.scheduleShifts.push(shiftRecord);
    }
  } else {
    state.scheduleShifts.push(shiftRecord);
  }

  localStorage.setItem(getUserStorageKey("schedule_shifts"), JSON.stringify(state.scheduleShifts));
  closeShiftModal();
  renderSchedule();

  if (supabaseClient && state.currentUser) {
    try {
      const shiftEmp = state.employees.find((e) => e.id === userId);
      const shiftEmpName = shiftEmp ? shiftEmp.name : (state.userProfiles?.get(userId) || "");
      await supabaseClient.from("schedule_shifts").upsert({
        id: shiftId,
        employer_id: state.currentUser.id,
        workplace_id: sectorId,
        user_id: userId,
        employee_name: shiftEmpName,
        date: date,
        start_time: startTime,
        end_time: endTime,
        hours: hours,
        note: note || "",
        is_self_planned: false,
      });
    } catch (err) {
      console.warn("Supabase schedule_shifts upsert error:", err);
    }
  }

  // Sinhroniziraj dodeljene naloge šele po shranitvi izmene v bazo (prepreči 409 FK)
  await syncShiftTasksToEmployerTasks(shiftId, date, startTime, sectorName, userId, window.currentShiftTasks);

  await carryOverUncompletedShiftTasks();
  syncCalendarFeedToSupabase();
});

// Back button from Employee Detail
$("#backToEmployeesList")?.addEventListener("click", () => {
  window.closeEmployeeDetail();
});

$("#empLogsSectorFilter")?.addEventListener("change", (e) => {
  state.empDailyLogsSectorFilter = e.target.value;
  if (state.selectedEmployeeId) {
    renderEmployeeDetail(state.selectedEmployeeId);
  }
});

// Dismiss button from Employee Detail
$("#dismissEmployeeBtn")?.addEventListener("click", () => {
  if (state.selectedEmployeeId) {
    handleDismissEmployee(state.selectedEmployeeId);
  }
});

// Purge employee history / delete profile button from Employee Detail
$("#purgeEmployeeHistoryBtn")?.addEventListener("click", () => {
  if (!state.selectedEmployeeId) return;
  const emp = state.employees.find((e) => e.id === state.selectedEmployeeId);
  if (emp?.isManual) {
    handleDeleteManualEmployee(state.selectedEmployeeId);
  } else {
    handlePurgeEmployeeHistory(state.selectedEmployeeId);
  }
});

// ==========================================================================
// Manual Employee Profile & Manual Work Log Functions (Employer Direct Entry)
// ==========================================================================

window.openCreateEmployeeModal = function (employeeId = null) {
  const existing = employeeId ? (state.manualEmployees || []).find((e) => e.id === employeeId) : null;
  if (!existing) {
    if (typeof window.openConnectEmployeeModal === "function") {
      window.openConnectEmployeeModal();
    }
    return;
  }

  const modal = $("#employeeModal");
  if (!modal) return;

  const titleEl = $("#employeeModalTitle");
  const idInput = $("#employeeModalId");
  const nameInput = $("#employeeModalName");
  const emailInput = $("#employeeModalEmail");
  const phoneInput = $("#employeeModalPhone");
  const sectorSelect = $("#employeeModalSector");
  const jobTitleInput = $("#employeeModalJobTitle");
  const rateInput = $("#employeeModalRate");
  const statusSelect = $("#employeeModalStatus");
  const notesInput = $("#employeeModalNotes");
  const saveBtn = $("#saveEmployeeBtn");

  // Populate sectors
  if (sectorSelect) {
    if (state.sectors.length === 0) {
      sectorSelect.innerHTML = `<option value="">Ni sektorjev - najprej ustvarite sektor</option>`;
    } else {
      sectorSelect.innerHTML = state.sectors
        .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
        .join("");
    }
  }

  if (existing) {
    if (titleEl) titleEl.textContent = "Uredi profil zaposlenega";
    if (saveBtn) saveBtn.textContent = "Shrani spremembe";
    if (idInput) idInput.value = existing.id;
    if (nameInput) nameInput.value = existing.name || "";
    if (emailInput) emailInput.value = existing.email || "";
    if (phoneInput) phoneInput.value = existing.phone || "";
    if (sectorSelect) sectorSelect.value = existing.workplace_id || (state.sectors[0]?.id || "");
    if (jobTitleInput) jobTitleInput.value = existing.job_title || "";
    if (rateInput) rateInput.value = existing.pay_type === "fixed" ? (existing.net_salary || 0) : (existing.hourly_rate || 10);
    if (statusSelect) statusSelect.value = existing.status || "Zaposlen";
    if (notesInput) notesInput.value = existing.notes || "";

    const payType = existing.pay_type || "hourly";
    const radio = $(`input[name="employeePayType"][value="${payType}"]`);
    if (radio) radio.checked = true;
  } else {
    if (titleEl) titleEl.textContent = "Nov profil zaposlenega";
    if (saveBtn) saveBtn.textContent = "Ustvari profil zaposlenega";
    if (idInput) idInput.value = "";
    if (nameInput) nameInput.value = "";
    if (emailInput) emailInput.value = "";
    if (phoneInput) phoneInput.value = "";
    if (sectorSelect && state.sectors.length > 0) sectorSelect.value = state.sectors[0].id;
    if (jobTitleInput) jobTitleInput.value = "";
    if (rateInput) rateInput.value = "10.00";
    if (statusSelect) statusSelect.value = "Zaposlen";
    if (notesInput) notesInput.value = "";

    const radio = $(`input[name="employeePayType"][value="hourly"]`);
    if (radio) radio.checked = true;
  }

  updateEmployeePayTypeUI();
  modal.showModal();
};

window.closeEmployeeModal = function () {
  const modal = $("#employeeModal");
  if (modal) modal.close();
};

window.updateEmployeePayTypeUI = function () {
  const selectedPayType = $(`input[name="employeePayType"]:checked`)?.value || "hourly";
  const rateLabel = $("#employeeModalRateLabel");
  const optHourly = $("#optPayHourly");
  const optFixed = $("#optPayFixed");
  const optProject = $("#optPayProject");

  if (optHourly) optHourly.classList.toggle("active", selectedPayType === "hourly");
  if (optFixed) optFixed.classList.toggle("active", selectedPayType === "fixed");
  if (optProject) optProject.classList.toggle("active", selectedPayType === "project");

  if (rateLabel) {
    if (selectedPayType === "fixed") {
      rateLabel.innerHTML = `Fiksna mesečna plača (€/mesec) <span class="required">*</span>`;
    } else if (selectedPayType === "project") {
      rateLabel.innerHTML = `Plačilo po projektu (€) <span class="required">*</span>`;
    } else {
      rateLabel.innerHTML = `Urna postavka (€/h) <span class="required">*</span>`;
    }
  }
};

window.handleSaveEmployee = async function (event) {
  if (event) event.preventDefault();

  const idVal = $("#employeeModalId")?.value.trim();
  if (!idVal) {
    closeEmployeeModal();
    showToast("Novega zaposlenega je mogoče dodati samo s kodo zaposlenega iz aplikacije.", "warning");
    if (typeof window.openConnectEmployeeModal === "function") {
      window.openConnectEmployeeModal();
    }
    return;
  }
  const nameVal = $("#employeeModalName")?.value.trim();
  const emailVal = $("#employeeModalEmail")?.value.trim() || null;
  const phoneVal = $("#employeeModalPhone")?.value.trim() || null;
  const sectorVal = $("#employeeModalSector")?.value;
  const jobTitleVal = $("#employeeModalJobTitle")?.value.trim() || "";
  const payType = $(`input[name="employeePayType"]:checked`)?.value || "hourly";
  const rateNum = parseFloat($("#employeeModalRate")?.value) || 0;
  const statusVal = $("#employeeModalStatus")?.value || "Zaposlen";
  const notesVal = $("#employeeModalNotes")?.value.trim() || "";

  if (!nameVal) {
    alert("Prosimo, vnesite ime in priimek zaposlenega.");
    return;
  }
  if (!sectorVal) {
    alert("Prosimo, izberite sektor za zaposlenega.");
    return;
  }

  const isFixed = payType === "fixed";
  const isProject = payType === "project";
  const hourlyRate = isFixed ? 0 : rateNum;
  const netSalary = isFixed || isProject ? rateNum : 0;
  const empId = idVal || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "emp_" + Date.now() + "_" + Math.floor(Math.random() * 10000));

  const empRecord = {
    id: empId,
    employer_id: state.currentUser?.id || "local",
    name: nameVal,
    email: emailVal,
    phone: phoneVal,
    workplace_id: sectorVal,
    job_title: jobTitleVal,
    pay_type: payType,
    hourly_rate: hourlyRate,
    net_salary: netSalary,
    status: statusVal,
    notes: notesVal,
    created_at: idVal ? (state.manualEmployees.find(e => e.id === idVal)?.created_at || new Date().toISOString()) : new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const stored = getStoredManualEmployees();
  const exIdx = stored.findIndex((e) => e.id === empId);
  if (exIdx >= 0) {
    stored[exIdx] = empRecord;
  } else {
    stored.unshift(empRecord);
  }
  saveStoredManualEmployees(stored);
  state.manualEmployees = stored;

  if (supabaseClient && state.currentUser) {
    try {
      await supabaseClient.from("employer_manual_employees").upsert([empRecord]);
    } catch (err) {
      console.warn("Supabase manual employee upsert:", err);
    }
  }

  // Refresh data and view
  const approvedReqs = state.approvedRequests || [];
  const sources = state.incomeSources || [];
  const logs = state.workLogs || [];
  syncEmployeesAndLogs(approvedReqs, sources, logs);
  renderAll();

  closeEmployeeModal();
  showToast(idVal ? "Profil zaposlenega uspešno posodobljen!" : "Profil zaposlenega uspešno ustvarjen!", "success");

  if (!idVal) {
    openEmployeeDetail(empId);
  }
};

window.handleDeleteManualEmployee = async function (employeeId) {
  const emp = (state.manualEmployees || []).find((e) => e.id === employeeId) || state.employees.find((e) => e.id === employeeId);
  const empName = emp ? emp.name : "tega zaposlenega";

  const confirmed = await showConfirmDialog({
    title: "Izbris profila zaposlenega",
    message: `Ali ste prepričani, da želite dokončno izbrisati ročno ustvarjeni profil zaposlenega »${empName}« in vse njegove vnose?`,
    confirmText: "Izbriši profil",
    cancelText: "Prekliči",
    isDanger: true,
  });

  if (!confirmed) return;

  // Remove from manual employees
  let stored = getStoredManualEmployees();
  stored = stored.filter((e) => e.id !== employeeId);
  saveStoredManualEmployees(stored);
  state.manualEmployees = stored;

  // Remove from manual work logs
  let storedLogs = getStoredManualWorkLogs();
  storedLogs = storedLogs.filter((l) => l.manual_employee_id !== employeeId && l.user_id !== employeeId);
  saveStoredManualWorkLogs(storedLogs);

  if (supabaseClient && state.currentUser) {
    try {
      await supabaseClient.from("employer_manual_employees").delete().eq("id", employeeId);
      await supabaseClient.from("work_logs").delete().eq("manual_employee_id", employeeId);
    } catch (err) {
      console.warn("Supabase manual employee deletion error:", err);
    }
  }

  window.closeEmployeeDetail();
  const approvedReqs = state.approvedRequests || [];
  const sources = state.incomeSources || [];
  const logs = await fetchWorkLogs();
  syncEmployeesAndLogs(approvedReqs, sources, logs);
  renderAll();
  showToast(`Profil zaposlenega »${empName}« je bil izbrisan.`, "success");
};

window.openManualWorkLogModal = function (preselectedEmployeeId = null, logId = null) {
  const modal = $("#manualWorkLogModal");
  if (!modal) return;

  const titleEl = $("#manualWorkLogModalTitle");
  const saveBtn = $("#saveManualLogBtn");
  const editIdInput = $("#manualLogEditId");
  const empSelect = $("#manualLogEmployeeSelect");
  const sectorSelect = $("#manualLogSectorSelect");
  const dateInput = $("#manualLogDate");
  const startTimeInput = $("#manualLogStartTime");
  const endTimeInput = $("#manualLogEndTime");
  const hoursInput = $("#manualLogHours");
  const rateInput = $("#manualLogHourlyRate");
  const travelInput = $("#manualLogTravelExpenses");
  const noteInput = $("#manualLogNote");
  const isPaidInput = $("#manualLogIsPaid");

  if (state.employees.length === 0) {
    alert("V bazi nimate zaposlenih. Najprej dodajte zaposlenega z gumbom »+ Dodaj zaposlenega«.");
    return;
  }

  // Populate employee select
  if (empSelect) {
    empSelect.innerHTML = state.employees
      .map((e) => `<option value="${e.id}">${escapeHtml(e.name)}${e.isManual ? " (Ročni profil)" : ""}</option>`)
      .join("");
  }

  // Preveri, ali urejamo obstoječ vnos
  const existingLog = logId
    ? (state.rawLogs.find((l) => l.id === logId) ||
      getStoredManualWorkLogs().find((l) => l.id === logId) ||
      (state.workLogs || []).find((l) => l.id === logId))
    : null;

  if (existingLog) {
    if (editIdInput) editIdInput.value = existingLog.id;
    if (titleEl) titleEl.textContent = "Uredi vnos delovnih ur";
    if (saveBtn) saveBtn.textContent = "Shrani spremembe";

    const targetEmpId = existingLog.userId || existingLog.user_id || existingLog.manual_employee_id || preselectedEmployeeId || state.selectedEmployeeId;
    if (empSelect && targetEmpId) {
      empSelect.value = targetEmpId;
    }
    onManualLogEmployeeChanged();

    const targetSecId = existingLog.sectorId || existingLog.workplace_id;
    if (sectorSelect && targetSecId) {
      sectorSelect.value = targetSecId;
    }
    onManualLogSectorChanged();

    if (dateInput) dateInput.value = existingLog.date || "";
    if (startTimeInput) startTimeInput.value = existingLog.startTime || existingLog.start_time || "";
    if (endTimeInput) endTimeInput.value = existingLog.endTime || existingLog.end_time || "";
    if (hoursInput) hoursInput.value = existingLog.hours != null ? existingLog.hours : 8;
    if (travelInput) travelInput.value = existingLog.travelExpenses != null ? existingLog.travelExpenses : (existingLog.travel_expenses != null ? existingLog.travel_expenses : "0.00");
    if (rateInput && !existingLog.isFixed) {
      rateInput.value = existingLog.rate != null ? existingLog.rate : (existingLog.hourly_rate != null ? existingLog.hourly_rate : 10);
    }
    if (noteInput) noteInput.value = existingLog.note || "";
    if (isPaidInput) isPaidInput.checked = Boolean(existingLog.isPaid === true || existingLog.is_paid === true);
  } else {
    if (editIdInput) editIdInput.value = "";
    if (titleEl) titleEl.textContent = "Vnos delovnih ur";
    if (saveBtn) saveBtn.textContent = "Shrani delovne ure";

    if (empSelect) {
      if (preselectedEmployeeId && state.employees.some((e) => e.id === preselectedEmployeeId)) {
        empSelect.value = preselectedEmployeeId;
      } else if (state.selectedEmployeeId) {
        empSelect.value = state.selectedEmployeeId;
      }
    }
    onManualLogEmployeeChanged();

    // Set date to today if empty
    if (dateInput) {
      const todayStr = new Date().toISOString().slice(0, 10);
      dateInput.value = todayStr;
    }

    if (startTimeInput) startTimeInput.value = "";
    if (endTimeInput) endTimeInput.value = "";
    if (hoursInput) hoursInput.value = "8";
    if (travelInput) travelInput.value = "0.00";
    if (noteInput) noteInput.value = "";
    if (isPaidInput) isPaidInput.checked = false;
  }

  calculateManualLogEarningsPreview();
  modal.showModal();
};

window.openEditWorkLog = function (logId, employeeId) {
  openManualWorkLogModal(employeeId, logId);
};

window.closeManualWorkLogModal = function () {
  const modal = $("#manualWorkLogModal");
  if (modal) modal.close();
};

window.onManualLogEmployeeChanged = function () {
  const empId = $("#manualLogEmployeeSelect")?.value;
  const sectorSelect = $("#manualLogSectorSelect");
  if (!sectorSelect) return;

  const emp = state.employees.find((e) => e.id === empId);
  const empSectors = emp ? Object.values(emp.sectors || {}) : [];

  if (empSectors.length > 0) {
    sectorSelect.innerHTML = empSectors
      .map((s) => `<option value="${s.sectorId}">${escapeHtml(s.sectorName)}</option>`)
      .join("");
  } else if (state.sectors.length > 0) {
    sectorSelect.innerHTML = state.sectors
      .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
      .join("");
  } else {
    sectorSelect.innerHTML = `<option value="">Ni sektorjev</option>`;
  }

  onManualLogSectorChanged();
};

window.onManualLogSectorChanged = function () {
  const empId = $("#manualLogEmployeeSelect")?.value;
  const secId = $("#manualLogSectorSelect")?.value;
  const rateInput = $("#manualLogHourlyRate");
  const rateGroup = $("#manualLogRateGroup");
  const hoursAndRateRow = $("#manualLogHoursAndRateRow");
  const fixedNotice = $("#manualLogFixedSalaryNotice");
  const fixedSalaryAmountEl = $("#manualLogFixedSalaryAmount");

  const emp = state.employees.find((e) => e.id === empId);
  const sec = emp?.sectors?.[secId];
  const mEmp = (state.manualEmployees || []).find((e) => e.id === empId);

  // Preveri, ali ima delavec fiksno mesečno plačo
  const isFixed = Boolean(
    sec?.isFixed ||
    sec?.type === "fixed" ||
    sec?.type === "recurring" ||
    mEmp?.pay_type === "fixed" ||
    mEmp?.pay_type === "recurring"
  );
  const netSalary = sec?.netSalary || mEmp?.net_salary || 0;

  if (isFixed) {
    if (rateGroup) rateGroup.style.display = "none";
    if (rateInput) {
      rateInput.value = "0";
      rateInput.required = false;
    }
    if (hoursAndRateRow) {
      hoursAndRateRow.style.gridTemplateColumns = "1fr";
    }
    if (fixedNotice) {
      fixedNotice.style.display = "flex";
      if (fixedSalaryAmountEl) {
        fixedSalaryAmountEl.textContent = netSalary > 0 ? currency.format(netSalary) + "/mesec" : "Fiksna mesečna plača";
      }
    }
  } else {
    if (rateGroup) rateGroup.style.display = "";
    if (rateInput) {
      rateInput.required = true;
      if (sec && sec.rate > 0) {
        rateInput.value = sec.rate;
      } else if (mEmp && mEmp.hourly_rate > 0) {
        rateInput.value = mEmp.hourly_rate;
      } else {
        rateInput.value = "10.00";
      }
    }
    if (hoursAndRateRow) {
      hoursAndRateRow.style.gridTemplateColumns = "1fr 1fr";
    }
    if (fixedNotice) {
      fixedNotice.style.display = "none";
    }
  }

  calculateManualLogEarningsPreview();
};

window.recalcManualLogHoursFromTime = function () {
  const start = $("#manualLogStartTime")?.value;
  const end = $("#manualLogEndTime")?.value;
  const hoursInput = $("#manualLogHours");

  if (start && end && hoursInput) {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;
    if (diff > 0) {
      const calcHours = Math.round((diff / 60) * 100) / 100;
      hoursInput.value = calcHours;
      calculateManualLogEarningsPreview();
    }
  }
};

window.calculateManualLogEarningsPreview = function () {
  const empId = $("#manualLogEmployeeSelect")?.value;
  const secId = $("#manualLogSectorSelect")?.value;
  const hours = parseFloat($("#manualLogHours")?.value) || 0;
  const rate = parseFloat($("#manualLogHourlyRate")?.value) || 0;
  const travel = parseFloat($("#manualLogTravelExpenses")?.value) || 0;

  const emp = state.employees.find((e) => e.id === empId);
  const sec = emp?.sectors?.[secId];
  const mEmp = (state.manualEmployees || []).find((e) => e.id === empId);
  const isFixed = Boolean(
    sec?.isFixed ||
    sec?.type === "fixed" ||
    sec?.type === "recurring" ||
    mEmp?.pay_type === "fixed" ||
    mEmp?.pay_type === "recurring"
  );

  const workAmount = isFixed ? 0 : (hours * rate);
  const total = workAmount + travel;

  const workAmountEl = $("#manualLogWorkAmountPreview");
  const travelAmountEl = $("#manualLogTravelAmountPreview");
  const totalEl = $("#manualLogTotalEarningsPreview");

  if (workAmountEl) {
    workAmountEl.innerHTML = isFixed
      ? `<span style="color: #059669; font-weight: 600;">(v fiksni plači)</span>`
      : currency.format(workAmount);
  }
  if (travelAmountEl) travelAmountEl.textContent = currency.format(travel);
  if (totalEl) {
    if (isFixed) {
      totalEl.innerHTML = travel > 0
        ? `<span>${currency.format(travel)} <span style="font-size: 11px; font-weight: 500; color: var(--muted);">(potni stroški)</span></span>`
        : `<span style="font-size: 13.5px; color: #059669; font-weight: 700;">Vključeno v fiksno plačo</span>`;
    } else {
      totalEl.textContent = currency.format(total);
    }
  }
};

window.handleSaveManualWorkLog = async function (event) {
  if (event) event.preventDefault();

  const editId = $("#manualLogEditId")?.value.trim();
  const empId = $("#manualLogEmployeeSelect")?.value;
  const sectorId = $("#manualLogSectorSelect")?.value;
  const dateVal = $("#manualLogDate")?.value;
  const startTimeVal = $("#manualLogStartTime")?.value || null;
  const endTimeVal = $("#manualLogEndTime")?.value || null;
  const hoursVal = parseFloat($("#manualLogHours")?.value) || 0;
  const rateVal = parseFloat($("#manualLogHourlyRate")?.value) || 0;
  const travelVal = parseFloat($("#manualLogTravelExpenses")?.value) || 0;
  const noteVal = $("#manualLogNote")?.value.trim() || "";
  const isPaidVal = $("#manualLogIsPaid")?.checked || false;

  if (!empId) {
    alert("Prosimo, izberite zaposlenega.");
    return;
  }
  if (!sectorId) {
    alert("Prosimo, izberite sektor.");
    return;
  }
  if (!dateVal) {
    alert("Prosimo, izberite datum dela.");
    return;
  }
  if (hoursVal <= 0 || hoursVal > 24) {
    alert("Število delovnih ur v enem dnevu mora biti med 0 in 24.");
    return;
  }
  if (rateVal < 0 || rateVal > 10000) {
    alert("Urna postavka mora biti med 0 € in 10.000 €.");
    return;
  }
  if (travelVal < 0 || travelVal > 10000) {
    alert("Potni stroški morajo biti med 0 € in 10.000 €.");
    return;
  }

  const emp = state.employees.find((e) => e.id === empId);
  const sec = emp?.sectors?.[sectorId];
  const mEmp = (state.manualEmployees || []).find((e) => e.id === empId);
  const isFixed = Boolean(
    sec?.isFixed ||
    sec?.type === "fixed" ||
    sec?.type === "recurring" ||
    mEmp?.pay_type === "fixed" ||
    mEmp?.pay_type === "recurring"
  );
  const effectiveRate = isFixed ? 0 : rateVal;
  const totalEarnings = isFixed ? travelVal : ((hoursVal * effectiveRate) + travelVal);

  const isRealUser = emp && !emp.isManual;
  const logId = editId || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "log_" + Date.now() + "_" + Math.floor(Math.random() * 10000));

  const logEntry = {
    id: logId,
    user_id: isRealUser ? emp.id : null,
    manual_employee_id: isRealUser ? null : (emp ? emp.id : null),
    employee_name: emp ? emp.name : "Zaposleni",
    workplace_id: sectorId,
    date: dateVal,
    hours: hoursVal,
    start_time: startTimeVal,
    end_time: endTimeVal,
    earnings: totalEarnings,
    travel_expenses: travelVal,
    hourly_rate: effectiveRate,
    note: noteVal,
    is_paid: isPaidVal,
    is_fixed: isFixed,
    is_manual: true,
    created_at: new Date().toISOString(),
  };

  // 1. Upsert to Supabase work_logs najprej (brez neobstoječega stolpca is_fixed)
  if (supabaseClient) {
    const { is_fixed: _omitIsFixed, ...dbLogEntry } = logEntry;
    const { error: upsertErr } = await supabaseClient.from("work_logs").upsert([dbLogEntry]);
    if (upsertErr) {
      console.error("Supabase work_logs manual entry upsert error:", upsertErr);
      alert("Napaka pri shranjevanju delovnih ur v bazo: " + (upsertErr.message || "Neznana napaka"));
      return;
    }
  }

  // 2. Save to local storage cache šele ob uspešnem zapisu v bazo
  const localLogs = getStoredManualWorkLogs();
  const exIdx = localLogs.findIndex((l) => l.id === logId);
  if (exIdx >= 0) {
    localLogs[exIdx] = logEntry;
  } else {
    localLogs.unshift(logEntry);
  }
  saveStoredManualWorkLogs(localLogs);

  // 3. Re-sync and update UI
  await fetchWorkLogs();
  const approvedReqs = state.approvedRequests || [];
  const sources = state.incomeSources || [];
  syncEmployeesAndLogs(approvedReqs, sources, state.workLogs);
  renderAll();

  if (state.selectedEmployeeId) {
    renderEmployeeDetail(state.selectedEmployeeId);
  }

  closeManualWorkLogModal();
  showToast(editId ? "Vnos delovnih ur je bil uspešno posodobljen!" : `Vnos ur (${hoursVal} h) za zaposlenega »${emp ? emp.name : ''}« je uspešno shranjen!`, "success");
};

window.handleDeleteWorkLog = async function (logId, employeeId) {
  showCustomConfirm({
    title: "Izbris vnosa delovnih ur",
    message: "Ali ste prepričani, da želite izbrisati ta vnos delovnih ur? Dejanja ni mogoče razveljaviti.",
    confirmText: "Izbriši vnos",
    isDanger: true,
    onConfirm: async () => {
      // Remove from local manual work logs
      let localLogs = getStoredManualWorkLogs();
      localLogs = localLogs.filter((l) => l.id !== logId);
      saveStoredManualWorkLogs(localLogs);

      // Remove from Supabase
      if (supabaseClient) {
        try {
          await supabaseClient.from("work_logs").delete().eq("id", logId);
        } catch (err) {
          console.warn("Supabase delete work_log error:", err);
        }
      }

      await fetchWorkLogs();
      const approvedReqs = state.approvedRequests || [];
      const sources = state.incomeSources || [];
      syncEmployeesAndLogs(approvedReqs, sources, state.workLogs);
      renderAll();

      if (state.selectedEmployeeId) {
        renderEmployeeDetail(state.selectedEmployeeId);
      }

      showToast("Vnos delovnih ur je bil uspešno izbrisan.", "success");
    }
  });
};

// Bootstrapping
initSupabase();
renderAll();
switchView(state.activeView, true);
syncSwitcherLocation();
window.addEventListener("resize", syncSwitcherLocation);

// Varnostni izhod za loading screen v primeru počasne povezave
setTimeout(hideLoadingScreen, 3000);

window.addEventListener("hashchange", () => {
  const hash = (window.location.hash || "").replace(/^#/, "").trim();
  const validViews = ["overview", "sectors", "employees", "schedule", "tasks", "exports", "settings"];
  if (validViews.includes(hash) && state.activeView !== hash) {
    switchView(hash, false);
  }
});

// ============================================================================
// SEKCIJA: IZVOZ DELOVNIH UR (RAČUNOVODSTVO — ZDR-1 / ZEPDSV-A)
// ============================================================================

function expRound2(val) {
  return Math.round((Number(val) || 0) * 100) / 100;
}

function expFmtNum(val, decimals = 2) {
  return expRound2(val).toLocaleString("sl-SI", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function expFmtHours(val) {
  return `${expFmtNum(val, 2)} h`;
}

function expFmtCsvNum(val) {
  return expRound2(val).toFixed(2).replace(".", ",");
}

function expParseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const parts = dateStr.slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => isNaN(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function expFormatIsoLocal(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function expFormatSloDate(dateStr) {
  const dt = expParseLocalDate(dateStr);
  if (!dt) return dateStr || "-";
  return `${String(dt.getDate()).padStart(2, "0")}. ${String(dt.getMonth() + 1).padStart(2, "0")}. ${dt.getFullYear()}`;
}

function expWeekdayName(dateStr) {
  const dt = expParseLocalDate(dateStr);
  if (!dt) return "";
  return SLO_WEEKDAYS_FULL[dt.getDay()] || "";
}

function expParseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 24 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

// Zakonski nočni čas po 150. členu ZDR-1 (RS): 23:00 – 06:00
function expCalculateNightHours(startTime, endTime) {
  const startMin = expParseTimeToMinutes(startTime);
  const endMin = expParseTimeToMinutes(endTime);
  if (startMin === null || endMin === null) return null;
  if (startMin === endMin) return 0;

  const endAdjusted = endMin <= startMin ? endMin + 1440 : endMin;
  const nightWindows = [
    [0, 360],      // 00:00 – 06:00
    [1380, 1800],  // 23:00 – 06:00 (+1 dan)
    [2820, 3240],  // 23:00 (+1) – 06:00 (+2)
  ];

  let overlapMinutes = 0;
  for (const [wStart, wEnd] of nightWindows) {
    const start = Math.max(startMin, wStart);
    const end = Math.min(endAdjusted, wEnd);
    if (end > start) overlapMinutes += (end - start);
  }
  return expRound2(overlapMinutes / 60);
}

function expSplitRangeIntoMonths(startStr, endStr) {
  const start = expParseLocalDate(startStr);
  const end = expParseLocalDate(endStr);
  if (!start || !end || start > end) return [];

  const chunks = [];
  let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  while (cursor <= end) {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const monthStart = new Date(y, m, 1);
    const monthEnd = new Date(y, m + 1, 0);
    const chunkStart = monthStart < start ? start : monthStart;
    const chunkEnd = monthEnd > end ? end : monthEnd;
    chunks.push({
      year: y,
      month: m,
      monthKey: `${y}-${String(m + 1).padStart(2, "0")}`,
      startDate: expFormatIsoLocal(chunkStart),
      endDate: expFormatIsoLocal(chunkEnd),
      isFullMonth: chunkStart.getDate() === 1 && chunkEnd.getDate() === monthEnd.getDate(),
    });
    cursor = new Date(y, m + 1, 1);
  }
  return chunks;
}

function expAnalyzeCalendarRange(startStr, endStr) {
  const start = expParseLocalDate(startStr);
  const end = expParseLocalDate(endStr);
  const result = {
    workingDays: 0,
    holidaysOnWorkdays: [],
  };
  if (!start || !end || start > end) return result;

  const cur = new Date(start);
  while (cur <= end) {
    const dow = cur.getDay();
    const dateStr = expFormatIsoLocal(cur);
    const holidayName = getSlovenianHolidayName(dateStr);
    if (dow >= 1 && dow <= 5) {
      if (holidayName) {
        result.holidaysOnWorkdays.push({ date: dateStr, name: holidayName });
      } else {
        result.workingDays++;
      }
    }
    cur.setDate(cur.getDate() + 1);
  }
  return result;
}

function expGetEmployeeAbsencesInRange(userId, startStr, endStr) {
  if (!userId || !startStr || !endStr) return [];
  return (state.absences || []).filter(
    (a) => a.userId === userId && a.startDate <= endStr && a.endDate >= startStr
  );
}

function expGetAbsenceDatesInRange(absence, startStr, endStr, defaultDailyHours = 8) {
  const days = [];
  if (!absence || !absence.startDate || !absence.endDate) return days;
  const effStart = absence.startDate < startStr ? startStr : absence.startDate;
  const effEnd = absence.endDate > endStr ? endStr : absence.endDate;
  const start = expParseLocalDate(effStart);
  const end = expParseLocalDate(effEnd);
  if (!start || !end || start > end) return days;

  const dailyH = Number(absence.hoursPerDay) > 0 ? Number(absence.hoursPerDay) : defaultDailyHours;
  const cur = new Date(start);
  while (cur <= end) {
    const dow = cur.getDay();
    const dateStr = expFormatIsoLocal(cur);
    const holidayName = getSlovenianHolidayName(dateStr);
    // Odsotnost (dopust/bolniška) se po ZDR-1 ne šteje na vikende in dela proste praznike
    if (dow >= 1 && dow <= 5 && !holidayName) {
      days.push({
        date: dateStr,
        type: absence.type || "other",
        hours: dailyH,
        payRatePercent: Number(absence.payRatePercent) || (absence.type === "sick_leave" ? 80 : 100),
        note: absence.note || "",
      });
    }
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

function syncExportMonthBounds() {
  const y = Number(exportState.year) || new Date().getFullYear();
  const m = Math.max(0, Math.min(11, Number(exportState.month) || 0));
  exportState.year = y;
  exportState.month = m;
  const start = new Date(y, m, 1);
  const end = new Date(y, m + 1, 0);
  exportState.startDate = expFormatIsoLocal(start);
  exportState.endDate = expFormatIsoLocal(end);
}

function initExportDefaultsIfNeeded() {
  if (exportState.initialized && exportState.startDate && exportState.endDate) return;
  const now = currentDate || new Date();
  exportState.year = now.getFullYear();
  exportState.month = now.getMonth();
  exportState.initialized = true;
  syncExportMonthBounds();
}

window.setExportMonth = function (monthIndex) {
  const m = Number(monthIndex);
  if (isNaN(m) || m < 0 || m > 11) return;
  initExportDefaultsIfNeeded();
  exportState.month = m;
  syncExportMonthBounds();
  renderExportsView();
};

window.setExportYear = function (year) {
  const y = Number(year);
  if (isNaN(y) || y < 2000 || y > 2100) return;
  initExportDefaultsIfNeeded();
  exportState.year = y;
  syncExportMonthBounds();
  renderExportsView();
};

window.changeExportYear = function (offset) {
  initExportDefaultsIfNeeded();
  const nextY = (Number(exportState.year) || new Date().getFullYear()) + Number(offset || 0);
  window.setExportYear(Math.max(2000, Math.min(2100, nextY)));
};

function expGetEmployeeSectorNames(emp) {
  const names = Object.values(emp.sectors || {})
    .map((s) => s.sectorName || sectorName(s.sectorId))
    .filter(Boolean);
  return Array.from(new Set(names));
}

function buildExportReport(targetEmployeeId = null) {
  initExportDefaultsIfNeeded();

  syncExportMonthBounds();
  const startDate = exportState.startDate;
  const endDate = exportState.endDate;

  const sectorFilter = exportState.sectorId || "all";
  const scope = targetEmployeeId ? "all" : (exportState.employeeScope || "active");
  const includeEmpty = targetEmployeeId ? true : Boolean(exportState.includeEmpty);
  const includeDailyLog = Boolean(exportState.includeDailyLog);
  const monthChunks = expSplitRangeIntoMonths(startDate, endDate);
  const periodCalendar = expAnalyzeCalendarRange(startDate, endDate);

  let candidates = (state.employees || []).slice();
  if (targetEmployeeId) {
    candidates = candidates.filter((e) => e.id === targetEmployeeId);
  } else if (scope === "active") {
    candidates = candidates.filter((e) => !e.isDisconnected && !e.isResigned && !e.isDismissed && !e.isInvited);
  }

  if (!targetEmployeeId && sectorFilter !== "all") {
    candidates = candidates.filter((emp) => {
      const hasSector = Boolean(emp.sectors && emp.sectors[sectorFilter]);
      const hasLogInSector = (state.rawLogs || []).some(
        (l) => l.userId === emp.id && l.sectorId === sectorFilter && l.date >= startDate && l.date <= endDate
      );
      return hasSector || hasLogInSector;
    });
  }

  candidates.sort((a, b) => (a.name || "").localeCompare(b.name || "", "sl"));

  const rows = [];
  for (const emp of candidates) {
    const workType = state.employeeWorkTypes?.[emp.id] || "full_time";
    const dailyHours = workType === "part_time" ? 4 : 8;
    const workTypeLabel = workType === "part_time" ? "Polovični čas (20h/teden)" : "Polni čas (40h/teden)";

    const empLogs = (state.rawLogs || []).filter((l) => {
      if (l.userId !== emp.id) return false;
      if (!l.date || l.date < startDate || l.date > endDate) return false;
      if (sectorFilter !== "all" && l.sectorId !== sectorFilter) return false;
      return true;
    }).sort((a, b) => {
      const cmp = (a.date || "").localeCompare(b.date || "");
      if (cmp !== 0) return cmp;
      return (a.startTime || "").localeCompare(b.startTime || "");
    });

    const empAbsences = expGetEmployeeAbsencesInRange(emp.id, startDate, endDate);
    const absenceDayList = [];
    const absenceDateSet = new Set();
    for (const ab of empAbsences) {
      const abDays = expGetAbsenceDatesInRange(ab, startDate, endDate, dailyHours);
      for (const d of abDays) {
        if (!absenceDateSet.has(d.date)) {
          absenceDateSet.add(d.date);
          absenceDayList.push(d);
        }
      }
    }

    const vacationEntries = absenceDayList.filter((d) => d.type === "vacation");
    const sickEntries = absenceDayList.filter((d) => d.type === "sick_leave");
    const otherAbsenceEntries = absenceDayList.filter((d) => d.type !== "vacation" && d.type !== "sick_leave");

    const vacationDays = vacationEntries.length;
    const vacationHours = expRound2(vacationEntries.reduce((s, d) => s + d.hours, 0));
    const sickDays = sickEntries.length;
    const sickHours = expRound2(sickEntries.reduce((s, d) => s + d.hours, 0));
    const otherAbsenceDays = otherAbsenceEntries.length;
    const otherAbsenceHours = expRound2(otherAbsenceEntries.reduce((s, d) => s + d.hours, 0));
    const totalAbsenceHours = expRound2(vacationHours + sickHours + otherAbsenceHours);

    if (!includeEmpty && empLogs.length === 0 && absenceDayList.length === 0) {
      continue;
    }

    // Mesečni izračun zakonske norme in nadur (upoštevaje odsotnosti!)
    let normHours = 0;
    let totalOvertime = 0;
    const logOvertimeMap = new Map();

    for (const chunk of monthChunks) {
      const cal = expAnalyzeCalendarRange(chunk.startDate, chunk.endDate);
      const chunkNorm = cal.workingDays * dailyHours;
      normHours += chunkNorm;

      const chunkLogs = empLogs.filter((l) => l.date >= chunk.startDate && l.date <= chunk.endDate);
      const chunkAbsenceH = absenceDayList
        .filter((d) => d.date >= chunk.startDate && d.date <= chunk.endDate)
        .reduce((s, d) => s + d.hours, 0);

      const effectiveTarget = Math.max(0, chunkNorm - chunkAbsenceH);
      const chunkOtMap = calculateEmployeeMonthlyOvertime(chunkLogs, effectiveTarget);
      chunkOtMap.forEach((val, key) => {
        logOvertimeMap.set(key, val);
        totalOvertime += val;
      });
    }

    normHours = expRound2(normHours);
    totalOvertime = expRound2(totalOvertime);

    let totalHours = 0;
    let nightHours = 0;
    let missingTimesCount = 0;
    let travelExpenses = 0;
    let totalEarnings = 0;
    let unpaidCount = 0;

    const hoursByDate = new Map();
    const sundayDates = new Set();
    let sundayHours = 0;
    const holidayDates = new Set();
    const holidayNamesSet = new Set();
    let holidayHours = 0;
    const saturdayDates = new Set();
    let saturdayHours = 0;
    const workedDatesAll = new Set();
    const dailyRows = [];

    for (const log of empLogs) {
      const h = expRound2(log.hours);
      const travel = expRound2(log.travelExpenses);
      const earn = expRound2(log.earnings);
      const otH = expRound2(logOvertimeMap.get(log.id) || 0);
      const regH = Math.max(0, expRound2(h - otH));
      const dt = expParseLocalDate(log.date);
      const dow = dt ? dt.getDay() : -1;
      const holidayName = getSlovenianHolidayName(log.date);
      const isSun = dow === 0;
      const isSat = dow === 6;
      const isHol = Boolean(holidayName);

      let nH = null;
      if (log.startTime && log.endTime) {
        nH = expCalculateNightHours(log.startTime, log.endTime);
        if (nH !== null) nightHours += nH;
      } else if (h > 0) {
        missingTimesCount++;
      }

      totalHours += h;
      travelExpenses += travel;
      totalEarnings += earn;
      if (!log.isPaid) unpaidCount++;

      if (h > 0) {
        workedDatesAll.add(log.date);
        hoursByDate.set(log.date, expRound2((hoursByDate.get(log.date) || 0) + h));
      }

      if (isSun && h > 0) {
        sundayDates.add(log.date);
        sundayHours += h;
      }
      if (isSat && h > 0) {
        saturdayDates.add(log.date);
        saturdayHours += h;
      }
      if (isHol && h > 0) {
        holidayDates.add(log.date);
        holidayNamesSet.add(holidayName);
        holidayHours += h;
      }

      dailyRows.push({
        rowType: "work",
        date: log.date,
        weekday: expWeekdayName(log.date),
        sectorName: log.sectorName || "Brez sektorja",
        startTime: log.startTime || "",
        endTime: log.endTime || "",
        totalHours: h,
        regularHours: regH,
        overtimeHours: otH,
        nightHours: nH,
        sundayHours: isSun ? h : 0,
        holidayHours: isHol ? h : 0,
        saturdayHours: isSat ? h : 0,
        holidayName: holidayName || "",
        absenceType: "",
        absenceHours: 0,
        payRatePercent: null,
        travelExpenses: travel,
        earnings: earn,
        isPaid: log.isPaid,
        note: log.note || "",
      });
    }

    // Dodaj dneve odsotnosti v dnevno ZEPDSV evidenco
    for (const ab of absenceDayList) {
      dailyRows.push({
        rowType: "absence",
        date: ab.date,
        weekday: expWeekdayName(ab.date),
        sectorName: "-",
        startTime: "",
        endTime: "",
        totalHours: 0,
        regularHours: 0,
        overtimeHours: 0,
        nightHours: 0,
        sundayHours: 0,
        holidayHours: 0,
        saturdayHours: 0,
        holidayName: "",
        absenceType: getAbsenceTypeLabel(ab.type),
        absenceHours: expRound2(ab.hours),
        payRatePercent: ab.payRatePercent,
        travelExpenses: 0,
        earnings: 0,
        isPaid: true,
        note: ab.note || "",
      });
    }

    // Dela prosti prazniki na delovni dan (PON-PET), ko zaposleni ni delal -> nadomestilo za praznik
    const holidayNotWorked = periodCalendar.holidaysOnWorkdays.filter(
      (hol) => !workedDatesAll.has(hol.date)
    );
    const holidayNotWorkedDays = holidayNotWorked.length;
    const holidayNotWorkedHours = expRound2(holidayNotWorkedDays * dailyHours);

    for (const hol of holidayNotWorked) {
      dailyRows.push({
        rowType: "holiday_comp",
        date: hol.date,
        weekday: expWeekdayName(hol.date),
        sectorName: "-",
        startTime: "",
        endTime: "",
        totalHours: 0,
        regularHours: 0,
        overtimeHours: 0,
        nightHours: 0,
        sundayHours: 0,
        holidayHours: 0,
        saturdayHours: 0,
        holidayName: hol.name,
        absenceType: "Praznik (nadomestilo)",
        absenceHours: dailyHours,
        payRatePercent: 100,
        travelExpenses: 0,
        earnings: 0,
        isPaid: true,
        note: `Dela prost dan: ${hol.name}`,
      });
    }

    dailyRows.sort((a, b) => {
      const cmp = (a.date || "").localeCompare(b.date || "");
      if (cmp !== 0) return cmp;
      return (a.startTime || "").localeCompare(b.startTime || "");
    });

    // Dnevi za malico (4+ h/dan po ZDR-1 / Uredbi) in prevoz (vsi dnevi z opravljenim delom)
    let mealDays = 0;
    hoursByDate.forEach((dayHours) => {
      if (dayHours >= 4) mealDays++;
    });

    totalHours = expRound2(totalHours);
    const regularHours = Math.max(0, expRound2(totalHours - totalOvertime));
    sundayHours = expRound2(sundayHours);
    holidayHours = expRound2(holidayHours);
    saturdayHours = expRound2(saturdayHours);
    nightHours = expRound2(nightHours);
    travelExpenses = expRound2(travelExpenses);
    totalEarnings = expRound2(totalEarnings);

    // Če ima zaposleni fiksno plačo v izbranem sektorju, upoštevaj mesečno fiksno osnovo samo informativno
    const sectorsList = expGetEmployeeSectorNames(emp);
    const avgRate = empLogs.length > 0 && totalHours > 0
      ? expRound2((totalEarnings - travelExpenses) / totalHours)
      : 0;

    rows.push({
      employee: emp,
      employeeId: emp.id,
      name: emp.name || "Zaposleni",
      status: emp.status || "Zaposlen",
      workType,
      workTypeLabel,
      dailyHours,
      sectorsText: sectorsList.join(", ") || "Brez sektorja",
      normHours,
      accountedHours: expRound2(totalHours + totalAbsenceHours),
      totalHours,
      regularHours,
      overtimeHours: totalOvertime,
      sundayDays: sundayDates.size,
      sundayHours,
      holidayDays: holidayDates.size,
      holidayHours,
      holidayNames: Array.from(holidayNamesSet).join(", "),
      holidayNotWorkedDays,
      holidayNotWorkedHours,
      saturdayDays: saturdayDates.size,
      saturdayHours,
      nightHours,
      missingTimesCount,
      vacationDays,
      vacationHours,
      sickDays,
      sickHours,
      otherAbsenceDays,
      otherAbsenceHours,
      totalAbsenceHours,
      workedDays: workedDatesAll.size,
      mealDays,
      travelExpenses,
      totalEarnings,
      avgRate,
      unpaidCount,
      logsCount: empLogs.length,
      dailyRows,
    });
  }

  const totals = rows.reduce((acc, r) => {
    acc.employeesCount += 1;
    acc.normHours += r.normHours;
    acc.totalHours += r.totalHours;
    acc.regularHours += r.regularHours;
    acc.overtimeHours += r.overtimeHours;
    acc.sundayDays += r.sundayDays;
    acc.sundayHours += r.sundayHours;
    acc.holidayDays += r.holidayDays;
    acc.holidayHours += r.holidayHours;
    acc.holidayNotWorkedDays += r.holidayNotWorkedDays;
    acc.holidayNotWorkedHours += r.holidayNotWorkedHours;
    acc.saturdayDays += r.saturdayDays;
    acc.saturdayHours += r.saturdayHours;
    acc.nightHours += r.nightHours;
    acc.vacationDays += r.vacationDays;
    acc.vacationHours += r.vacationHours;
    acc.sickDays += r.sickDays;
    acc.sickHours += r.sickHours;
    acc.otherAbsenceDays += r.otherAbsenceDays;
    acc.otherAbsenceHours += r.otherAbsenceHours;
    acc.workedDays += r.workedDays;
    acc.mealDays += r.mealDays;
    acc.travelExpenses += r.travelExpenses;
    acc.totalEarnings += r.totalEarnings;
    acc.missingTimesCount += r.missingTimesCount;
    return acc;
  }, {
    employeesCount: 0,
    normHours: 0,
    totalHours: 0,
    regularHours: 0,
    overtimeHours: 0,
    sundayDays: 0,
    sundayHours: 0,
    holidayDays: 0,
    holidayHours: 0,
    holidayNotWorkedDays: 0,
    holidayNotWorkedHours: 0,
    saturdayDays: 0,
    saturdayHours: 0,
    nightHours: 0,
    vacationDays: 0,
    vacationHours: 0,
    sickDays: 0,
    sickHours: 0,
    otherAbsenceDays: 0,
    otherAbsenceHours: 0,
    workedDays: 0,
    mealDays: 0,
    travelExpenses: 0,
    totalEarnings: 0,
    missingTimesCount: 0,
  });

  Object.keys(totals).forEach((k) => {
    if (typeof totals[k] === "number") totals[k] = expRound2(totals[k]);
  });

  const sectorLabel = sectorFilter === "all" ? "Vsi sektorji" : sectorName(sectorFilter);

  return {
    companyName: state.companyName || "Moje podjetje",
    year: exportState.year,
    month: exportState.month,
    monthKey: `${exportState.year}-${String(exportState.month + 1).padStart(2, "0")}`,
    startDate,
    endDate,
    periodLabel: `${SLO_MONTH_NAMES[exportState.month]} ${exportState.year}`,
    sectorFilter,
    sectorLabel,
    workingDaysInPeriod: periodCalendar.workingDays,
    holidaysOnWorkdays: periodCalendar.holidaysOnWorkdays,
    includeDailyLog,
    rows,
    totals,
    generatedAt: new Date(),
  };
}

function renderExportsView() {
  const view = $("#exportsView");
  if (!view) return;
  initExportDefaultsIfNeeded();
  // Od prenove 2026-12 izvoz vedno sledi mesecu iz zgornjega preklopnika
  if (exportState.year !== currentDate.getFullYear() || exportState.month !== currentDate.getMonth()) {
    exportState.year = currentDate.getFullYear();
    exportState.month = currentDate.getMonth();
    syncExportMonthBounds();
  }
  const exportBtn = $("#exportAllPdfBtn");
  if (exportBtn) exportBtn.textContent = `Prenesi izvoz za ${SLO_MONTH_NAMES[exportState.month].toLowerCase()}`;
  if ($("#exportsTableTitle")) $("#exportsTableTitle").textContent = `Predogled · ${SLO_MONTH_NAMES[exportState.month]} ${exportState.year}`;
  document.querySelectorAll("[data-export-format]").forEach((b) => b.classList.toggle("active", b.dataset.exportFormat === (exportState.format || "pdf")));

  const yearSelect = $("#exportYearSelect");
  const monthsGrid = $("#exportMonthsGrid");
  const sectorSelect = $("#exportSectorFilter");
  const empSelect = $("#exportEmployeeFilter");
  const includeEmptyEl = $("#exportIncludeEmpty");
  const includeDailyEl = $("#exportIncludeDailyLog");

  if (yearSelect) {
    const yearsSet = new Set();
    const thisYear = new Date().getFullYear();
    for (let y = thisYear - 3; y <= thisYear + 1; y++) yearsSet.add(y);
    yearsSet.add(Number(exportState.year));
    (state.rawLogs || []).forEach((l) => {
      const ly = parseInt(String(l.date || "").slice(0, 4), 10);
      if (!isNaN(ly) && ly >= 2000 && ly <= 2100) yearsSet.add(ly);
    });
    const sortedYears = Array.from(yearsSet).sort((a, b) => b - a);
    yearSelect.innerHTML = sortedYears.map((y) => `<option value="${y}">${y}</option>`).join("");
    yearSelect.value = String(exportState.year);
  }

  if (monthsGrid) {
    monthsGrid.innerHTML = SLO_MONTH_NAMES.map((name, idx) => `
      <button
        type="button"
        class="exports-month-btn ${idx === exportState.month ? "active" : ""}"
        onclick="setExportMonth(${idx})"
        title="${name} ${exportState.year}"
      >${name.slice(0, 3)}</button>
    `).join("");
  }

  if (includeEmptyEl) includeEmptyEl.checked = Boolean(exportState.includeEmpty);
  if (includeDailyEl) includeDailyEl.checked = Boolean(exportState.includeDailyLog);

  if (sectorSelect) {
    const prevSector = exportState.sectorId || "all";
    sectorSelect.innerHTML = `<option value="all">Vsi sektorji</option>` +
      (state.sectors || []).map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join("");
    sectorSelect.value = (prevSector === "all" || (state.sectors || []).some((s) => s.id === prevSector)) ? prevSector : "all";
    exportState.sectorId = sectorSelect.value;
  }

  if (empSelect) {
    const prevScope = exportState.employeeScope || "active";
    empSelect.value = prevScope;
  }

  const report = buildExportReport(null);
  const badge = $("#exportPeriodBadge");
  if (badge) {
    const holText = report.holidaysOnWorkdays.length > 0
      ? ` · ${formatHolidayCount(report.holidaysOnWorkdays.length)} na delovni dan`
      : "";
    badge.textContent = `${report.periodLabel} · ${report.workingDaysInPeriod} del. dni${holText}`;
  }

  const t = report.totals;
  const kpiGrid = $("#exportsKpiGrid");
  if (kpiGrid) {
    kpiGrid.innerHTML = `
      <div class="exports-kpi-card">
        <span class="exports-kpi-label">Zaposlenih</span>
        <span class="exports-kpi-value">${t.employeesCount}</span>
        <span class="exports-kpi-sub">${escapeHtml(report.sectorLabel)}</span>
      </div>
      <div class="exports-kpi-card is-accent">
        <span class="exports-kpi-label">Skupaj ur</span>
        <span class="exports-kpi-value">${expFmtNum(t.totalHours)} h</span>
        <span class="exports-kpi-sub">Redne: ${expFmtNum(t.regularHours)} h</span>
      </div>
      <div class="exports-kpi-card is-warning">
        <span class="exports-kpi-label">Nadure</span>
        <span class="exports-kpi-value">${expFmtNum(t.overtimeHours)} h</span>
        <span class="exports-kpi-sub">Norma: ${expFmtNum(t.normHours)} h</span>
      </div>
      <div class="exports-kpi-card">
        <span class="exports-kpi-label">Nedelje &amp; Prazniki</span>
        <span class="exports-kpi-value">${expFmtNum(t.sundayHours + t.holidayHours)} h</span>
        <span class="exports-kpi-sub">Ned: ${expFmtNum(t.sundayHours)} h · Praz: ${expFmtNum(t.holidayHours)} h</span>
      </div>
      <div class="exports-kpi-card is-purple">
        <span class="exports-kpi-label">Nočno delo (23–06)</span>
        <span class="exports-kpi-value">${expFmtNum(t.nightHours)} h</span>
        <span class="exports-kpi-sub">${t.missingTimesCount > 0 ? `⚠ ${t.missingTimesCount} vnosov brez ure` : `Sobote: ${expFmtNum(t.saturdayHours)} h`}</span>
      </div>
      <div class="exports-kpi-card">
        <span class="exports-kpi-label">Odsotnosti</span>
        <span class="exports-kpi-value">${t.vacationDays + t.sickDays + t.otherAbsenceDays} dni</span>
        <span class="exports-kpi-sub">Dop: ${t.vacationDays} · Boln: ${t.sickDays}</span>
      </div>
    `;
  }

  const subtitle = $("#exportsTableSubtitle");
  if (subtitle) {
    subtitle.textContent = `${formatEmployeeCount(report.rows.length)} · ${report.workingDaysInPeriod} delovnih dni. Posameznika izvoziš z gumbom v vrstici.`;
  }

  const tbody = $("#exportsEmployeeTableBody");
  const tfoot = $("#exportsEmployeeTableFoot");
  if (!tbody) return;

  const mobileList = $("#exportsMobileList");
  if (report.rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="v2-empty">Ni zaposlenih ali zapisov za izbrani mesec in filtre.</td></tr>`;
    if (tfoot) tfoot.innerHTML = "";
    if (mobileList) mobileList.innerHTML = `<p class="v2-empty">Ni zapisov za izbrani mesec.</p>`;
    return;
  }

  const fmtLabel = { pdf: "PDF", excel: "Excel", csv: "CSV" }[exportState.format || "pdf"];
  tbody.innerHTML = report.rows.map((r) => `
    <tr>
      <td>
        <div class="v2-person-name">${escapeHtml(r.name)}</div>
        <div class="v2-person-sub">${escapeHtml(r.status)} · norma ${expFmtNum(r.normHours)} h</div>
      </td>
      <td class="num"><strong>${expFmtNum(r.totalHours)} h</strong></td>
      <td class="num">${expFmtNum(r.regularHours)} h</td>
      <td class="num" style="${r.overtimeHours > 0 ? "color:#b45309;font-weight:700;" : ""}">${expFmtNum(r.overtimeHours)} h</td>
      <td class="num">${expFmtNum(r.sundayHours + r.saturdayHours + r.holidayHours)} h<span class="v2-sub">N ${expFmtNum(r.sundayHours)} · S ${expFmtNum(r.saturdayHours)} · P ${expFmtNum(r.holidayHours)}</span></td>
      <td class="num">${expFmtNum(r.nightHours)} h${r.missingTimesCount > 0 ? ` <span title="${r.missingTimesCount} vnosov nima vpisanega časa prihoda/odhoda">⚠</span>` : ""}</td>
      <td class="num">${r.vacationDays + r.sickDays + r.otherAbsenceDays} d<span class="v2-sub">D ${r.vacationDays} · B ${r.sickDays}</span></td>
      <td class="num">${r.mealDays} dni</td>
      <td class="num">${expFmtNum(r.travelExpenses)} €</td>
      <td class="num">
        <div class="v2-row-actions">
          <button type="button" class="v2-btn v2-btn-ghost v2-btn-sm" onclick="openExportPreviewModal('${escapeHtml(r.employeeId)}')">Predogled</button>
          <button type="button" class="v2-icon-btn" onclick="exportWithSelectedFormat('${escapeHtml(r.employeeId)}')" aria-label="Prenesi ${fmtLabel} za ${escapeHtml(r.name)}" title="Prenesi ${fmtLabel}">↓</button>
        </div>
      </td>
    </tr>
  `).join("");

  if (tfoot) {
    tfoot.innerHTML = `
      <tr>
        <td>Skupaj (${t.employeesCount})</td>
        <td class="num">${expFmtNum(t.totalHours)} h</td>
        <td class="num">${expFmtNum(t.regularHours)} h</td>
        <td class="num">${expFmtNum(t.overtimeHours)} h</td>
        <td class="num">${expFmtNum(t.sundayHours + t.saturdayHours + t.holidayHours)} h</td>
        <td class="num">${expFmtNum(t.nightHours)} h</td>
        <td class="num">${t.vacationDays + t.sickDays + t.otherAbsenceDays} d</td>
        <td class="num">${t.mealDays} dni</td>
        <td class="num">${expFmtNum(t.travelExpenses)} €</td>
        <td class="num"></td>
      </tr>
    `;
  }

  if (mobileList) {
    mobileList.innerHTML = report.rows.map((r) => `
      <div class="v2-e-row">
        <div>
          <p class="v2-e-name">${escapeHtml(r.name)} · ${expFmtNum(r.totalHours)} h</p>
          <p class="v2-e-detail">Redne ${expFmtNum(r.regularHours)} · nadure ${expFmtNum(r.overtimeHours)} · ned./sob./praz. ${expFmtNum(r.sundayHours + r.saturdayHours + r.holidayHours)}<br>Malica ${r.mealDays} dni${r.vacationDays + r.sickDays > 0 ? ` · dopust ${r.vacationDays}, boln. ${r.sickDays}` : ""}${r.travelExpenses > 0 ? ` · potni ${expFmtNum(r.travelExpenses)} €` : ""}</p>
        </div>
        <button type="button" class="v2-icon-btn" style="width:44px;height:44px;flex-shrink:0;" onclick="exportWithSelectedFormat('${escapeHtml(r.employeeId)}')" aria-label="Prenesi ${fmtLabel} za ${escapeHtml(r.name)}">↓</button>
      </div>
    `).join("") + `<div class="v2-m-total"><span>Skupaj</span><span>${expFmtNum(t.totalHours)} h</span></div>`;
  }
}

// Izbira formata izvoza (prenova 2026-12)
window.setExportFormat = function (format) {
  exportState.format = ["pdf", "excel", "csv"].includes(format) ? format : "pdf";
  renderExportsView();
};

window.exportWithSelectedFormat = function (employeeId = null) {
  const fmt = exportState.format || "pdf";
  if (fmt === "excel") return window.exportHoursExcel(employeeId);
  if (fmt === "csv") {
    return exportState.includeDailyLog ? window.exportHoursCsvDaily(employeeId) : window.exportHoursCsvSummary(employeeId);
  }
  return window.exportHoursPdf(employeeId);
};

// Event listeners for Export filters
$("#exportYearSelect")?.addEventListener("change", (e) => {
  window.setExportYear(e.target.value);
});

$("#exportSectorFilter")?.addEventListener("change", (e) => {
  exportState.sectorId = e.target.value;
  renderExportsView();
});

$("#exportEmployeeFilter")?.addEventListener("change", (e) => {
  exportState.employeeScope = e.target.value;
  renderExportsView();
});

$("#exportIncludeEmpty")?.addEventListener("change", (e) => {
  exportState.includeEmpty = e.target.checked;
  renderExportsView();
});

$("#exportIncludeDailyLog")?.addEventListener("change", (e) => {
  exportState.includeDailyLog = e.target.checked;
  renderExportsView();
});

// Preview modal for single employee
window.openExportPreviewModal = function (employeeId) {
  const report = buildExportReport(employeeId);
  const row = report.rows[0];
  if (!row) {
    showToast("Ni podatkov za izbranega zaposlenega.", "error");
    return;
  }

  exportState.previewEmployeeId = employeeId;
  const modal = $("#exportPreviewModal");
  if (!modal) return;

  if ($("#exportPreviewTitle")) $("#exportPreviewTitle").textContent = `Predogled dokumenta: ${row.name}`;
  if ($("#exportPreviewSubtitle")) {
    $("#exportPreviewSubtitle").textContent = `Točno tak dokument bo prejelo računovodstvo · ${report.companyName} · ${report.periodLabel}`;
  }

  const content = $("#exportPreviewContent");
  if (content) {
    content.classList.add("is-doc");
    content.innerHTML = `<iframe id="exportPreviewFrame" class="exports-preview-frame" title="Predogled računovodskega dokumenta za ${escapeHtml(row.name)}"></iframe>`;
    const frame = $("#exportPreviewFrame");
    if (frame) {
      frame.srcdoc = expBuildAccountingDocHtml(report, {
        autoPrint: false,
        showToolbar: false,
        previewMode: true,
      });
    }
  }

  const csvBtn = $("#exportPreviewCsvBtn");
  const excelBtn = $("#exportPreviewExcelBtn");
  const pdfBtn = $("#exportPreviewPdfBtn");
  if (csvBtn) csvBtn.onclick = () => window.exportHoursCsvDaily(employeeId);
  if (excelBtn) excelBtn.onclick = () => window.exportHoursExcel(employeeId);
  if (pdfBtn) pdfBtn.onclick = () => window.exportHoursPdf(employeeId);

  if (typeof modal.showModal === "function") modal.showModal();
  else modal.setAttribute("open", "true");
};

window.closeExportPreviewModal = function () {
  const modal = $("#exportPreviewModal");
  if (!modal) return;
  if (typeof modal.close === "function") modal.close();
  else modal.removeAttribute("open");
};

$("#exportPreviewModal")?.addEventListener("click", (e) => {
  if (e.target === $("#exportPreviewModal")) window.closeExportPreviewModal();
});

// Download helper
function expTriggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function expCsvCell(val) {
  const str = String(val ?? "");
  if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function expBuildFilePrefix(report, employeeId) {
  const comp = slugify(report.companyName || "podjetje") || "podjetje";
  const period = report.monthKey || `${report.startDate}_${report.endDate}`;
  if (employeeId && report.rows[0]) {
    const empSlug = slugify(report.rows[0].name || "zaposleni") || "zaposleni";
    return `delovne-ure_${comp}_${empSlug}_${period}`;
  }
  return `delovne-ure_${comp}_vsi-zaposleni_${period}`;
}

// 1. CSV izvoz — povzetek za računovodstvo
window.exportHoursCsvSummary = function (employeeId = null) {
  const report = buildExportReport(employeeId);
  if (report.rows.length === 0) {
    showToast("Ni podatkov za izvoz v izbranem obdobju.", "error");
    return;
  }

  const header = [
    "Podjetje",
    "Obdobje od",
    "Obdobje do",
    "Zaposleni",
    "Status",
    "Delovni čas",
    "Sektorji",
    "Zakonska norma (h)",
    "Skupaj opravljene ure (h)",
    "Redne ure (h)",
    "Nadure ZDR-1 144 (h)",
    "Delo v nedeljo - dni",
    "Delo v nedeljo (h)",
    "Delo na praznik - dni",
    "Delo na praznik (h)",
    "Prazniki (nazivi)",
    "Praznično nadomestilo - dni",
    "Praznično nadomestilo (h)",
    "Nočno delo 23:00-06:00 (h)",
    "Delo v soboto - dni",
    "Delo v soboto (h)",
    "Letni dopust - dni",
    "Letni dopust (h)",
    "Bolniška odsotnost - dni",
    "Bolniška odsotnost (h)",
    "Ostale odsotnosti - dni",
    "Ostale odsotnosti (h)",
    "Obračunano skupaj z odsotnostmi (h)",
    "Dni za prehrano/malico (4+ h/dan)",
    "Delovni dnevi (prevoz)",
    "Potni stroški (EUR)",
    "Informativni zaslužek po evidenci (EUR)",
    "Vnosi brez ur prihoda/odhoda",
  ];

  const lines = [header.map(expCsvCell).join(";")];
  for (const r of report.rows) {
    lines.push([
      report.companyName,
      expFormatSloDate(report.startDate),
      expFormatSloDate(report.endDate),
      r.name,
      r.status,
      r.workTypeLabel,
      r.sectorsText,
      expFmtCsvNum(r.normHours),
      expFmtCsvNum(r.totalHours),
      expFmtCsvNum(r.regularHours),
      expFmtCsvNum(r.overtimeHours),
      r.sundayDays,
      expFmtCsvNum(r.sundayHours),
      r.holidayDays,
      expFmtCsvNum(r.holidayHours),
      r.holidayNames,
      r.holidayNotWorkedDays,
      expFmtCsvNum(r.holidayNotWorkedHours),
      expFmtCsvNum(r.nightHours),
      r.saturdayDays,
      expFmtCsvNum(r.saturdayHours),
      r.vacationDays,
      expFmtCsvNum(r.vacationHours),
      r.sickDays,
      expFmtCsvNum(r.sickHours),
      r.otherAbsenceDays,
      expFmtCsvNum(r.otherAbsenceHours),
      expFmtCsvNum(r.accountedHours),
      r.mealDays,
      r.workedDays,
      expFmtCsvNum(r.travelExpenses),
      expFmtCsvNum(r.totalEarnings),
      r.missingTimesCount,
    ].map(expCsvCell).join(";"));
  }

  if (!employeeId && report.rows.length > 1) {
    const t = report.totals;
    lines.push([
      report.companyName,
      expFormatSloDate(report.startDate),
      expFormatSloDate(report.endDate),
      `SKUPAJ PODJETJE (${t.employeesCount})`,
      "", "", "",
      expFmtCsvNum(t.normHours),
      expFmtCsvNum(t.totalHours),
      expFmtCsvNum(t.regularHours),
      expFmtCsvNum(t.overtimeHours),
      t.sundayDays,
      expFmtCsvNum(t.sundayHours),
      t.holidayDays,
      expFmtCsvNum(t.holidayHours),
      "",
      t.holidayNotWorkedDays,
      expFmtCsvNum(t.holidayNotWorkedHours),
      expFmtCsvNum(t.nightHours),
      t.saturdayDays,
      expFmtCsvNum(t.saturdayHours),
      t.vacationDays,
      expFmtCsvNum(t.vacationHours),
      t.sickDays,
      expFmtCsvNum(t.sickHours),
      t.otherAbsenceDays,
      expFmtCsvNum(t.otherAbsenceHours),
      expFmtCsvNum(t.totalHours + t.vacationHours + t.sickHours + t.otherAbsenceHours),
      t.mealDays,
      t.workedDays,
      expFmtCsvNum(t.travelExpenses),
      expFmtCsvNum(t.totalEarnings),
      t.missingTimesCount,
    ].map(expCsvCell).join(";"));
  }

  const filename = `${expBuildFilePrefix(report, employeeId)}_povzetek.csv`;
  expTriggerDownload("\uFEFF" + lines.join("\r\n"), filename, "text/csv;charset=utf-8;");
  showToast(`CSV povzetek izvožen (${filename}).`, "success");
};

// 2. CSV izvoz — podrobna dnevna evidenca (ZEPDSV-A)
window.exportHoursCsvDaily = function (employeeId = null) {
  const report = buildExportReport(employeeId);
  if (report.rows.length === 0) {
    showToast("Ni podatkov za izvoz v izbranem obdobju.", "error");
    return;
  }

  const header = [
    "Zaposleni",
    "Status",
    "Delovni čas",
    "Datum",
    "Dan v tednu",
    "Sektor",
    "Čas prihoda",
    "Čas odhoda",
    "Skupaj ur (h)",
    "Redne ure (h)",
    "Nadure (h)",
    "Nočne ure 23-06 (h)",
    "Nedeljske ure (h)",
    "Praznične ure (h)",
    "Sobotne ure (h)",
    "Praznik (naziv)",
    "Odsotnost / Nadomestilo",
    "Ure odsotnosti / nadomestila (h)",
    "Stopnja nadomestila (%)",
    "Potni stroški (EUR)",
    "Zaslužek (EUR)",
    "Opomba",
  ];

  const lines = [header.map(expCsvCell).join(";")];
  for (const r of report.rows) {
    for (const d of r.dailyRows) {
      lines.push([
        r.name,
        r.status,
        r.workTypeLabel,
        expFormatSloDate(d.date),
        d.weekday,
        d.sectorName,
        d.startTime,
        d.endTime,
        expFmtCsvNum(d.totalHours),
        expFmtCsvNum(d.regularHours),
        expFmtCsvNum(d.overtimeHours),
        d.nightHours === null ? "" : expFmtCsvNum(d.nightHours),
        expFmtCsvNum(d.sundayHours),
        expFmtCsvNum(d.holidayHours),
        expFmtCsvNum(d.saturdayHours),
        d.holidayName,
        d.absenceType,
        expFmtCsvNum(d.absenceHours),
        d.payRatePercent ?? "",
        expFmtCsvNum(d.travelExpenses),
        expFmtCsvNum(d.earnings),
        d.note,
      ].map(expCsvCell).join(";"));
    }
  }

  const filename = `${expBuildFilePrefix(report, employeeId)}_dnevna-evidenca.csv`;
  expTriggerDownload("\uFEFF" + lines.join("\r\n"), filename, "text/csv;charset=utf-8;");
  showToast(`CSV dnevna evidenca izvožena (${filename}).`, "success");
};

// 3. Excel (.xls SpreadsheetML) — več zavihkov (Povzetek + vsak zaposleni posebej)
function expXmlEscape(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function expMakeUniqueSheetName(raw, usedSet) {
  let clean = String(raw || "List").replace(/[\\/*?:\[\]]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) clean = "List";
  let candidate = clean.slice(0, 31);
  let i = 2;
  while (usedSet.has(candidate.toLowerCase())) {
    const suffix = ` (${i})`;
    candidate = clean.slice(0, 31 - suffix.length) + suffix;
    i++;
  }
  usedSet.add(candidate.toLowerCase());
  return candidate;
}

function expXmlCell(val, styleId = "Cell", type = "String") {
  if (type === "Number") {
    const num = Number.isFinite(Number(val)) ? expRound2(val) : 0;
    return `<Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${num}</Data></Cell>`;
  }
  return `<Cell ss:StyleID="${styleId}"><Data ss:Type="String">${expXmlEscape(val)}</Data></Cell>`;
}

window.exportHoursExcel = function (employeeId = null) {
  const report = buildExportReport(employeeId);
  if (report.rows.length === 0) {
    showToast("Ni podatkov za izvoz v izbranem obdobju.", "error");
    return;
  }

  const usedNames = new Set();
  const worksheets = [];

  // Zavihek 1: Povzetek vseh zaposlenih (ali povzetek posameznika)
  const summarySheetName = expMakeUniqueSheetName(employeeId ? `Povzetek ${report.rows[0].name}` : "Povzetek vseh", usedNames);
  const summaryHeaders = [
    "Zaposleni", "Status", "Delovni čas", "Sektorji",
    "Norma (h)", "Skupaj ur (h)", "Redne (h)", "Nadure (h)",
    "Nedelje (dni)", "Nedelje (h)", "Prazniki (dni)", "Prazniki (h)",
    "Praz. nadom. (dni)", "Praz. nadom. (h)", "Nočne 23-06 (h)",
    "Sobote (dni)", "Sobote (h)",
    "Dopust (dni)", "Dopust (h)", "Bolniška (dni)", "Bolniška (h)",
    "Ostale odsot. (dni)", "Ostale odsot. (h)",
    "Malica 4+h (dni)", "Prevoz (dni)", "Potni (€)", "Zaslužek po evid. (€)"
  ];

  const summaryRowsXml = [
    `<Row>${expXmlCell(`OBRAČUN DELOVNIH UR — ${report.companyName}`, "Title")}</Row>`,
    `<Row>${expXmlCell(`Obdobje: ${report.periodLabel} | Sektor: ${report.sectorLabel} | Delovni dnevi v obdobju: ${report.workingDaysInPeriod} | Dela prosti prazniki na del. dan: ${report.holidaysOnWorkdays.length}`, "Subtitle")}</Row>`,
    `<Row></Row>`,
    `<Row ss:Height="24">${summaryHeaders.map((h) => expXmlCell(h, "Header")).join("")}</Row>`,
  ];

  for (const r of report.rows) {
    summaryRowsXml.push(`<Row>` + [
      expXmlCell(r.name, "CellBold"),
      expXmlCell(r.status),
      expXmlCell(r.workTypeLabel),
      expXmlCell(r.sectorsText),
      expXmlCell(r.normHours, "Num", "Number"),
      expXmlCell(r.totalHours, "NumBold", "Number"),
      expXmlCell(r.regularHours, "Num", "Number"),
      expXmlCell(r.overtimeHours, "Num", "Number"),
      expXmlCell(r.sundayDays, "Int", "Number"),
      expXmlCell(r.sundayHours, "Num", "Number"),
      expXmlCell(r.holidayDays, "Int", "Number"),
      expXmlCell(r.holidayHours, "Num", "Number"),
      expXmlCell(r.holidayNotWorkedDays, "Int", "Number"),
      expXmlCell(r.holidayNotWorkedHours, "Num", "Number"),
      expXmlCell(r.nightHours, "Num", "Number"),
      expXmlCell(r.saturdayDays, "Int", "Number"),
      expXmlCell(r.saturdayHours, "Num", "Number"),
      expXmlCell(r.vacationDays, "Int", "Number"),
      expXmlCell(r.vacationHours, "Num", "Number"),
      expXmlCell(r.sickDays, "Int", "Number"),
      expXmlCell(r.sickHours, "Num", "Number"),
      expXmlCell(r.otherAbsenceDays, "Int", "Number"),
      expXmlCell(r.otherAbsenceHours, "Num", "Number"),
      expXmlCell(r.mealDays, "Int", "Number"),
      expXmlCell(r.workedDays, "Int", "Number"),
      expXmlCell(r.travelExpenses, "Num", "Number"),
      expXmlCell(r.totalEarnings, "Num", "Number"),
    ].join("") + `</Row>`);
  }

  if (report.rows.length > 1) {
    const t = report.totals;
    summaryRowsXml.push(`<Row>` + [
      expXmlCell(`SKUPAJ PODJETJE (${t.employeesCount})`, "Total"),
      expXmlCell("", "Total"),
      expXmlCell("", "Total"),
      expXmlCell("", "Total"),
      expXmlCell(t.normHours, "TotalNum", "Number"),
      expXmlCell(t.totalHours, "TotalNum", "Number"),
      expXmlCell(t.regularHours, "TotalNum", "Number"),
      expXmlCell(t.overtimeHours, "TotalNum", "Number"),
      expXmlCell(t.sundayDays, "TotalInt", "Number"),
      expXmlCell(t.sundayHours, "TotalNum", "Number"),
      expXmlCell(t.holidayDays, "TotalInt", "Number"),
      expXmlCell(t.holidayHours, "TotalNum", "Number"),
      expXmlCell(t.holidayNotWorkedDays, "TotalInt", "Number"),
      expXmlCell(t.holidayNotWorkedHours, "TotalNum", "Number"),
      expXmlCell(t.nightHours, "TotalNum", "Number"),
      expXmlCell(t.saturdayDays, "TotalInt", "Number"),
      expXmlCell(t.saturdayHours, "TotalNum", "Number"),
      expXmlCell(t.vacationDays, "TotalInt", "Number"),
      expXmlCell(t.vacationHours, "TotalNum", "Number"),
      expXmlCell(t.sickDays, "TotalInt", "Number"),
      expXmlCell(t.sickHours, "TotalNum", "Number"),
      expXmlCell(t.otherAbsenceDays, "TotalInt", "Number"),
      expXmlCell(t.otherAbsenceHours, "TotalNum", "Number"),
      expXmlCell(t.mealDays, "TotalInt", "Number"),
      expXmlCell(t.workedDays, "TotalInt", "Number"),
      expXmlCell(t.travelExpenses, "TotalNum", "Number"),
      expXmlCell(t.totalEarnings, "TotalNum", "Number"),
    ].join("") + `</Row>`);
  }

  worksheets.push(`<Worksheet ss:Name="${expXmlEscape(summarySheetName)}"><Table>${summaryRowsXml.join("")}</Table></Worksheet>`);

  // Zavihki za vsakega zaposlenega posebej z dnevno ZEPDSV evidenco
  if (report.includeDailyLog) {
    const dailyHeaders = [
      "Datum", "Dan", "Sektor", "Prihod", "Odhod",
      "Skupaj (h)", "Redne (h)", "Nadure (h)", "Nočne 23-06 (h)",
      "Nedelja (h)", "Praznik (h)", "Sobota (h)", "Naziv praznika",
      "Odsotnost / Nadomestilo", "Ure odsotnosti (h)", "Nadom. (%)",
      "Potni (€)", "Opomba"
    ];

    report.rows.forEach((r, idx) => {
      const sheetName = expMakeUniqueSheetName(employeeId ? "Dnevna evidenca" : `${idx + 1}. ${r.name}`, usedNames);
      const rowsXml = [
        `<Row>${expXmlCell(`${r.name} (${r.status} · ${r.workTypeLabel})`, "Title")}</Row>`,
        `<Row>${expXmlCell(`Podjetje: ${report.companyName} | Obdobje: ${report.periodLabel} | Sektorji: ${r.sectorsText}`, "Subtitle")}</Row>`,
        `<Row>${expXmlCell(`Norma: ${expFmtNum(r.normHours)} h | Skupaj: ${expFmtNum(r.totalHours)} h | Redne: ${expFmtNum(r.regularHours)} h | Nadure: ${expFmtNum(r.overtimeHours)} h | Nočne: ${expFmtNum(r.nightHours)} h | Nedelje: ${r.sundayDays}d/${expFmtNum(r.sundayHours)}h | Prazniki: ${r.holidayDays}d/${expFmtNum(r.holidayHours)}h | Dopust: ${r.vacationDays}d | Bolniška: ${r.sickDays}d | Malica 4+h: ${r.mealDays}d | Potni: ${expFmtNum(r.travelExpenses)} €`, "Subtitle")}</Row>`,
        `<Row></Row>`,
        `<Row ss:Height="22">${dailyHeaders.map((h) => expXmlCell(h, "Header")).join("")}</Row>`,
      ];

      for (const d of r.dailyRows) {
        rowsXml.push(`<Row>` + [
          expXmlCell(expFormatSloDate(d.date)),
          expXmlCell(d.weekday),
          expXmlCell(d.sectorName),
          expXmlCell(d.startTime),
          expXmlCell(d.endTime),
          expXmlCell(d.totalHours, "Num", "Number"),
          expXmlCell(d.regularHours, "Num", "Number"),
          expXmlCell(d.overtimeHours, "Num", "Number"),
          d.nightHours === null ? expXmlCell("manjka ura") : expXmlCell(d.nightHours, "Num", "Number"),
          expXmlCell(d.sundayHours, "Num", "Number"),
          expXmlCell(d.holidayHours, "Num", "Number"),
          expXmlCell(d.saturdayHours, "Num", "Number"),
          expXmlCell(d.holidayName),
          expXmlCell(d.absenceType),
          expXmlCell(d.absenceHours, "Num", "Number"),
          expXmlCell(d.payRatePercent ?? ""),
          expXmlCell(d.travelExpenses, "Num", "Number"),
          expXmlCell(d.note),
        ].join("") + `</Row>`);
      }

      rowsXml.push(`<Row>` + [
        expXmlCell("SKUPAJ", "Total"),
        expXmlCell("", "Total"), expXmlCell("", "Total"), expXmlCell("", "Total"), expXmlCell("", "Total"),
        expXmlCell(r.totalHours, "TotalNum", "Number"),
        expXmlCell(r.regularHours, "TotalNum", "Number"),
        expXmlCell(r.overtimeHours, "TotalNum", "Number"),
        expXmlCell(r.nightHours, "TotalNum", "Number"),
        expXmlCell(r.sundayHours, "TotalNum", "Number"),
        expXmlCell(r.holidayHours, "TotalNum", "Number"),
        expXmlCell(r.saturdayHours, "TotalNum", "Number"),
        expXmlCell(r.holidayNames, "Total"),
        expXmlCell("", "Total"),
        expXmlCell(expRound2(r.totalAbsenceHours + r.holidayNotWorkedHours), "TotalNum", "Number"),
        expXmlCell("", "Total"),
        expXmlCell(r.travelExpenses, "TotalNum", "Number"),
        expXmlCell("", "Total"),
      ].join("") + `</Row>`);

      worksheets.push(`<Worksheet ss:Name="${expXmlEscape(sheetName)}"><Table>${rowsXml.join("")}</Table></Worksheet>`);
    });
  }

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Calibri" ss:Size="10"/></Style>
  <Style ss:ID="Title"><Font ss:FontName="Calibri" ss:Size="14" ss:Bold="1" ss:Color="#1F2937"/></Style>
  <Style ss:ID="Subtitle"><Font ss:FontName="Calibri" ss:Size="9" ss:Italic="1" ss:Color="#475569"/></Style>
  <Style ss:ID="Header"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#56829D" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="Cell"><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="CellBold"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="Num"><NumberFormat ss:Format="0.00"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="NumBold"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/><NumberFormat ss:Format="0.00"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="Int"><NumberFormat ss:Format="0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="Total"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/><Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/><Borders><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#94A3B8"/></Borders></Style>
  <Style ss:ID="TotalNum"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/><NumberFormat ss:Format="0.00"/><Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/><Borders><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#94A3B8"/></Borders></Style>
  <Style ss:ID="TotalInt"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/><NumberFormat ss:Format="0"/><Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/><Borders><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#94A3B8"/></Borders></Style>
 </Styles>
 ${worksheets.join("\n")}
</Workbook>`;

  const filename = `${expBuildFilePrefix(report, employeeId)}.xls`;
  expTriggerDownload(workbookXml, filename, "application/vnd.ms-excel;charset=utf-8;");
  showToast(`Excel delovni zvezek izvožen (${filename}).`, "success");
};

// 4. Skupni graditelj uradnega računovodskega dokumenta (A4 ležeče) — uporabljen tako v predogledu kot v PDF/tiskanju
function expBuildAccountingDocHtml(report, options = {}) {
  const { autoPrint = false, showToolbar = true, previewMode = false } = options;
  const genDate = `${expFormatSloDate(expFormatIsoLocal(report.generatedAt))} ob ${String(report.generatedAt.getHours()).padStart(2, "0")}:${String(report.generatedAt.getMinutes()).padStart(2, "0")}`;

  const overviewPageHtml = report.rows.length > 1 ? `
    <section class="page">
      <div class="doc-header">
        <div>
          <div class="brand-kicker">FINANCE 4P · OBRAČUN DELOVNEGA ČASA ZA RAČUNOVODSTVO</div>
          <h1>${escapeHtml(report.companyName)}</h1>
          <p class="subtitle">Zbirni pregled vseh zaposlenih · Obdobje: <strong>${escapeHtml(report.periodLabel)}</strong> · Sektor: ${escapeHtml(report.sectorLabel)}</p>
        </div>
        <div class="meta-box">
          <div><span>Delovni dnevi (PON–PET):</span> <strong>${report.workingDaysInPeriod}</strong></div>
          <div><span>Prazniki na delovni dan:</span> <strong>${report.holidaysOnWorkdays.length}</strong></div>
          <div><span>Zaposlenih v izvozu:</span> <strong>${report.rows.length}</strong></div>
          <div><span>Izvoženo:</span> <strong>${genDate}</strong></div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Zaposleni</th>
            <th>Čas</th>
            <th class="num">Norma</th>
            <th class="num">Skupaj</th>
            <th class="num">Redne</th>
            <th class="num">Nadure</th>
            <th class="num">Nedelje</th>
            <th class="num">Prazniki</th>
            <th class="num">Nočne</th>
            <th class="num">Sobote</th>
            <th class="num">Dopust</th>
            <th class="num">Bolniška</th>
            <th class="num">Malica/Dni</th>
            <th class="num">Potni (€)</th>
          </tr>
        </thead>
        <tbody>
          ${report.rows.map((r) => `
            <tr>
              <td><strong>${escapeHtml(r.name)}</strong><br><span class="muted">${escapeHtml(r.status)}</span></td>
              <td>${r.dailyHours === 4 ? "20h" : "40h"}</td>
              <td class="num">${expFmtNum(r.normHours)}</td>
              <td class="num"><strong>${expFmtNum(r.totalHours)}</strong></td>
              <td class="num">${expFmtNum(r.regularHours)}</td>
              <td class="num">${expFmtNum(r.overtimeHours)}</td>
              <td class="num">${expFmtNum(r.sundayHours)} (${r.sundayDays}d)</td>
              <td class="num">${expFmtNum(r.holidayHours)} (${r.holidayDays}d)</td>
              <td class="num">${expFmtNum(r.nightHours)}${r.missingTimesCount > 0 ? " *" : ""}</td>
              <td class="num">${expFmtNum(r.saturdayHours)} (${r.saturdayDays}d)</td>
              <td class="num">${r.vacationDays}d / ${expFmtNum(r.vacationHours)}h</td>
              <td class="num">${r.sickDays}d / ${expFmtNum(r.sickHours)}h</td>
              <td class="num">${r.mealDays} / ${r.workedDays}</td>
              <td class="num">${expFmtNum(r.travelExpenses)}</td>
            </tr>
          `).join("")}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2">SKUPAJ PODJETJE (${report.totals.employeesCount})</td>
            <td class="num">${expFmtNum(report.totals.normHours)}</td>
            <td class="num">${expFmtNum(report.totals.totalHours)}</td>
            <td class="num">${expFmtNum(report.totals.regularHours)}</td>
            <td class="num">${expFmtNum(report.totals.overtimeHours)}</td>
            <td class="num">${expFmtNum(report.totals.sundayHours)} (${report.totals.sundayDays}d)</td>
            <td class="num">${expFmtNum(report.totals.holidayHours)} (${report.totals.holidayDays}d)</td>
            <td class="num">${expFmtNum(report.totals.nightHours)}</td>
            <td class="num">${expFmtNum(report.totals.saturdayHours)} (${report.totals.saturdayDays}d)</td>
            <td class="num">${report.totals.vacationDays}d / ${expFmtNum(report.totals.vacationHours)}h</td>
            <td class="num">${report.totals.sickDays}d / ${expFmtNum(report.totals.sickHours)}h</td>
            <td class="num">${report.totals.mealDays} / ${report.totals.workedDays}</td>
            <td class="num">${expFmtNum(report.totals.travelExpenses)}</td>
          </tr>
        </tfoot>
      </table>

      <div class="legal-footer">
        <strong>Zakonske opombe (RS — ZDR-1 in ZEPDSV-A):</strong>
        Nočno delo je obračunano v zakonskem oknu 23:00–06:00 (150. člen ZDR-1). Nadure predstavljajo presežek mesečne zakonske norme ur ob upoštevanju evidentiranih odsotnosti (144. člen ZDR-1). Dodatki za nadurno delo, nočno delo, delo v nedeljo in delo na praznik/dela prost dan se po ZDR-1 medsebojno seštevajo; končne odstotke določata veljavna kolektivna pogodba in pogodba o zaposlitvi.
        ${report.totals.missingTimesCount > 0 ? `<br><strong>*</strong> Pri ${report.totals.missingTimesCount} vnosih manjka čas prihoda ali odhoda — nočnih ur za te vnose ni bilo mogoče samodejno izračunati.` : ""}
      </div>

      <div class="signature-row">
        <div class="sig-box">Odgovorna oseba delodajalca:<br><br>_______________________________</div>
        <div class="sig-box">Datum potrditve:<br><br>_______________________________</div>
        <div class="sig-box">Podpis in žig:<br><br>_______________________________</div>
      </div>
    </section>
  ` : "";

  const employeePagesHtml = report.rows.map((r) => `
    <section class="page ${report.rows.length > 1 ? "page-break" : ""}">
      <div class="doc-header">
        <div>
          <div class="brand-kicker">EVIDENCA DELOVNEGA ČASA — ${escapeHtml(report.companyName)}</div>
          <h1>${escapeHtml(r.name)}</h1>
          <p class="subtitle">Status: <strong>${escapeHtml(r.status)}</strong> · ${escapeHtml(r.workTypeLabel)} · Sektorji: ${escapeHtml(r.sectorsText)}</p>
        </div>
        <div class="meta-box">
          <div><span>Obdobje:</span> <strong>${escapeHtml(report.periodLabel)}</strong></div>
          <div><span>Zakonska norma:</span> <strong>${expFmtNum(r.normHours)} h</strong></div>
          <div><span>Skupaj z odsotnostmi:</span> <strong>${expFmtNum(r.accountedHours)} h</strong></div>
          <div><span>Izvoženo:</span> <strong>${genDate}</strong></div>
        </div>
      </div>

      <div class="summary-grid">
        <div class="stat"><label>Skupaj opravljene ure</label><strong>${expFmtNum(r.totalHours)} h</strong><span>Redne: ${expFmtNum(r.regularHours)} h</span></div>
        <div class="stat"><label>Nadure (ZDR-1 144)</label><strong>${expFmtNum(r.overtimeHours)} h</strong><span>Nad normo: ${expFmtNum(r.normHours)} h</span></div>
        <div class="stat"><label>Nočno delo (23–06)</label><strong>${expFmtNum(r.nightHours)} h</strong><span>${r.missingTimesCount > 0 ? `${r.missingTimesCount} vnosov brez ure` : "ZDR-1 150. člen"}</span></div>
        <div class="stat"><label>Delo v nedeljo</label><strong>${expFmtNum(r.sundayHours)} h</strong><span>${formatSundayCount(r.sundayDays)}</span></div>
        <div class="stat"><label>Delo na praznik</label><strong>${expFmtNum(r.holidayHours)} h</strong><span>${formatHolidayCount(r.holidayDays)}${r.holidayNotWorkedDays > 0 ? ` · Nadom.: ${r.holidayNotWorkedDays}d` : ""}</span></div>
        <div class="stat"><label>Delo v soboto</label><strong>${expFmtNum(r.saturdayHours)} h</strong><span>${r.saturdayDays} dni</span></div>
        <div class="stat"><label>Dopust / Bolniška</label><strong>${r.vacationDays}d / ${r.sickDays}d</strong><span>D:${expFmtNum(r.vacationHours)}h · B:${expFmtNum(r.sickHours)}h</span></div>
        <div class="stat"><label>Malica / Prevoz / Potni</label><strong>${r.mealDays} / ${r.workedDays} dni</strong><span>Potni: ${expFmtNum(r.travelExpenses)} €</span></div>
      </div>

      ${report.includeDailyLog ? `
        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Dan</th>
              <th>Sektor</th>
              <th>Prihod–Odhod</th>
              <th class="num">Skupaj</th>
              <th class="num">Redne</th>
              <th class="num">Nadure</th>
              <th class="num">Nočne</th>
              <th class="num">Ned.</th>
              <th class="num">Praz.</th>
              <th class="num">Sob.</th>
              <th class="num">Odsot. (h)</th>
              <th class="num">Potni (€)</th>
              <th>Praznik / Odsotnost / Opomba</th>
            </tr>
          </thead>
          <tbody>
            ${r.dailyRows.length === 0 ? `<tr><td colspan="14" style="text-align:center;color:#64748b;padding:16px;">Ni vnosov delovnih ur ali odsotnosti v izbranem obdobju.</td></tr>` : r.dailyRows.map((d) => `
              <tr>
                <td style="white-space:nowrap;"><strong>${expFormatSloDate(d.date)}</strong></td>
                <td>${escapeHtml(d.weekday)}</td>
                <td>${escapeHtml(d.sectorName)}</td>
                <td style="white-space:nowrap;">${d.startTime && d.endTime ? `${escapeHtml(d.startTime)}–${escapeHtml(d.endTime)}` : "—"}</td>
                <td class="num">${d.totalHours > 0 ? expFmtNum(d.totalHours) : "—"}</td>
                <td class="num">${d.regularHours > 0 ? expFmtNum(d.regularHours) : "—"}</td>
                <td class="num">${d.overtimeHours > 0 ? expFmtNum(d.overtimeHours) : "—"}</td>
                <td class="num">${d.nightHours === null ? "⚠" : (d.nightHours > 0 ? expFmtNum(d.nightHours) : "—")}</td>
                <td class="num">${d.sundayHours > 0 ? expFmtNum(d.sundayHours) : "—"}</td>
                <td class="num">${d.holidayHours > 0 ? expFmtNum(d.holidayHours) : "—"}</td>
                <td class="num">${d.saturdayHours > 0 ? expFmtNum(d.saturdayHours) : "—"}</td>
                <td class="num">${d.absenceHours > 0 ? expFmtNum(d.absenceHours) : "—"}</td>
                <td class="num">${d.travelExpenses > 0 ? expFmtNum(d.travelExpenses) : "—"}</td>
                <td>${escapeHtml([d.holidayName, d.absenceType ? `${d.absenceType}${d.payRatePercent ? ` (${d.payRatePercent}%)` : ""}` : "", d.note].filter(Boolean).join(" · "))}</td>
              </tr>
            `).join("")}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4">SKUPAJ</td>
              <td class="num">${expFmtNum(r.totalHours)}</td>
              <td class="num">${expFmtNum(r.regularHours)}</td>
              <td class="num">${expFmtNum(r.overtimeHours)}</td>
              <td class="num">${expFmtNum(r.nightHours)}</td>
              <td class="num">${expFmtNum(r.sundayHours)}</td>
              <td class="num">${expFmtNum(r.holidayHours)}</td>
              <td class="num">${expFmtNum(r.saturdayHours)}</td>
              <td class="num">${expFmtNum(expRound2(r.totalAbsenceHours + r.holidayNotWorkedHours))}</td>
              <td class="num">${expFmtNum(r.travelExpenses)}</td>
              <td>${escapeHtml(r.holidayNames)}</td>
            </tr>
          </tfoot>
        </table>
      ` : ""}

      ${r.missingTimesCount > 0 ? `<div class="legal-footer">Opozorilo: pri ${r.missingTimesCount} vnosih manjka čas prihoda/odhoda.</div>` : ""}

      <div class="signature-row">
        <div class="sig-box">Delavec (${escapeHtml(r.name)}):<br><br>_______________________________</div>
        <div class="sig-box">Odgovorna oseba delodajalca:<br><br>_______________________________</div>
        <div class="sig-box">Datum potrditve:<br><br>_______________________________</div>
      </div>
    </section>
  `).join("");

  return `<!doctype html>
<html lang="sl">
<head>
  <meta charset="UTF-8" />
  <title>Izvoz delovnih ur — ${escapeHtml(report.companyName)} (${escapeHtml(report.periodLabel)})</title>
  <style>
    @page { size: A4 landscape; margin: 11mm; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; color: #0f172a; margin: 0; font-size: 10.5px; line-height: 1.35; background: ${previewMode ? "#e2e8f0" : "#fff"}; ${previewMode ? "padding: 18px 16px;" : ""} }
    .toolbar { display: flex; justify-content: space-between; align-items: center; padding: 10px 18px; background: #f1f5f9; border-bottom: 1px solid #cbd5e1; position: sticky; top: 0; }
    .toolbar button { padding: 8px 16px; border-radius: 8px; border: 1px solid #56829d; background: #56829d; color: #fff; font-weight: 700; cursor: pointer; font-size: 12px; }
    .page { padding: 20px 24px; max-width: 1120px; margin: ${previewMode ? "0 auto 18px" : "0 auto"}; background: #fff; ${previewMode ? "border-radius: 6px; box-shadow: 0 8px 28px rgba(15,23,42,.12), 0 1px 3px rgba(15,23,42,.08); border: 1px solid #cbd5e1;" : ""} }
    .page-break { page-break-before: always; break-before: page; }
    .doc-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #56829d; padding-bottom: 10px; margin-bottom: 12px; }
    .brand-kicker { font-size: 9px; font-weight: 800; letter-spacing: 0.08em; color: #56829d; margin-bottom: 2px; }
    h1 { margin: 0; font-size: 19px; color: #0f172a; }
    .subtitle { margin: 3px 0 0; color: #475569; font-size: 10.5px; }
    .meta-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 7px 11px; font-size: 10px; min-width: 240px; }
    .meta-box div { display: flex; justify-content: space-between; gap: 10px; padding: 1px 0; }
    .meta-box span { color: #64748b; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
    .stat { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 7px; padding: 7px 10px; }
    .stat label { display: block; font-size: 8.5px; font-weight: 700; text-transform: uppercase; color: #64748b; }
    .stat strong { display: block; font-size: 13.5px; margin: 2px 0 1px; color: #0f172a; }
    .stat span { font-size: 9px; color: #475569; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 9.5px; }
    th { background: #56829d; color: #fff; text-align: left; padding: 6px 5px; font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.03em; }
    td { padding: 5px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    tfoot td { background: #e2e8f0; font-weight: 800; border-top: 2px solid #94a3b8; }
    .num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .muted { color: #64748b; font-size: 8.5px; }
    .legal-footer { font-size: 9px; color: #475569; background: #f8fafc; border-left: 3px solid #56829d; padding: 6px 10px; margin-top: 8px; }
    .signature-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 22px; font-size: 9.5px; color: #334155; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .page { padding: 0; max-width: none; border: none; box-shadow: none; border-radius: 0; margin: 0; }
    }
  </style>
</head>
<body>
  ${showToolbar ? `<div class="toolbar">
    <span><strong>${escapeHtml(report.companyName)}</strong> — ${escapeHtml(report.periodLabel)} (${report.rows.length} ${report.rows.length === 1 ? "zaposleni" : "zaposlenih"})</span>
    <button onclick="window.print()">Natisni / Shrani kot PDF</button>
  </div>` : ""}
  ${overviewPageHtml}
  ${employeePagesHtml}
  ${autoPrint ? `<script>window.addEventListener('load', () => { setTimeout(() => { window.print(); }, 250); });</script>` : ""}
</body>
</html>`;
}

// 4. PDF / Tiskanje — uradni računovodski dokument (A4 ležeče, ločena stran na zaposlenega)
window.exportHoursPdf = function (employeeId = null) {
  const report = buildExportReport(employeeId);
  if (report.rows.length === 0) {
    showToast("Ni podatkov za izvoz v izbranem obdobju.", "error");
    return;
  }

  const printWin = window.open("", "_blank", "width=1200,height=850");
  if (!printWin) {
    showToast("Brskalnik je blokiral pojavno okno za tiskanje/PDF. Dovolite pojavna okna in poskusite znova.", "error");
    return;
  }

  const html = expBuildAccountingDocHtml(report, {
    autoPrint: true,
    showToolbar: true,
    previewMode: false,
  });

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
  showToast("Računovodski dokument odprt za tiskanje / shranjevanje v PDF.", "success");
};