const API_BASE = "http://127.0.0.1:8000/api/v1";

const tokenKey = "auth_token";

function setToken(token) {
  localStorage.setItem(tokenKey, token);
}

function getToken() {
  return localStorage.getItem(tokenKey);
}

function clearToken() {
  localStorage.removeItem(tokenKey);
}

function updateNavLinks(token) {
  document.querySelectorAll('[data-nav="primary"]').forEach((el) => {
    if (token) {
      el.textContent = "Dashboard";
      el.setAttribute("href", "dashboard.html");
    } else {
      el.textContent = "Home";
      el.setAttribute("href", "index.html");
    }
  });

  document.querySelectorAll('[data-auth="guest"]').forEach((el) => {
    el.style.display = token ? "none" : "";
  });

  document.querySelectorAll('[data-auth="logout"]').forEach((el) => {
    el.style.display = token ? "inline-flex" : "none";
    el.addEventListener("click", (event) => {
      event.preventDefault();
      clearToken();
      updateNavLinks(null);
      if (document.body.dataset.page === "dashboard") {
        window.location.href = "login.html";
      } else {
        window.location.reload();
      }
    });
  });
}

function byId(id) {
  return document.getElementById(id);
}

function showError(el, message) {
  if (!el) return;
  el.textContent = message;
}

async function signupHandler(event) {
  event.preventDefault();
  const name = byId("name").value.trim();
  const email = byId("email").value.trim();
  const password = byId("password").value;
  const errorEl = byId("form-error");

  showError(errorEl, "");

  try {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = data.detail || "Signup failed";
      showError(errorEl, msg);
      return;
    }

    window.location.href = "login.html";
  } catch (err) {
    showError(errorEl, "Network error. Try again.");
  }
}

async function loginHandler(event) {
  event.preventDefault();
  const email = byId("email").value.trim();
  const password = byId("password").value;
  const errorEl = byId("form-error");

  showError(errorEl, "");

  try {
    const form = new URLSearchParams();
    form.append("username", email);
    form.append("password", password);

    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data.detail || "Login failed";
      showError(errorEl, msg);
      return;
    }

    setToken(data.access_token);
    window.location.href = "dashboard.html";
  } catch (err) {
    showError(errorEl, "Network error. Try again.");
  }
}

async function loadDashboard() {
  const token = getToken();
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const errorEl = byId("dashboard-error");
  showError(errorEl, "");

  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) {
      clearToken();
      window.location.href = "login.html";
      return;
    }

    const data = await res.json();
    byId("user-name").textContent = data.name;
    byId("user-email").textContent = data.email;
  } catch (err) {
    showError(errorEl, "Network error. Try again.");
  }
}

function logoutHandler() {
  clearToken();
  window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  updateNavLinks(getToken());
  if (page === "signup") {
    byId("signup-form").addEventListener("submit", signupHandler);
  }
  if (page === "login") {
    byId("login-form").addEventListener("submit", loginHandler);
  }
  if (page === "dashboard") {
    loadDashboard();
  }
  if (page === "landing") {
    const token = getToken();
    if (token) {
      document.querySelectorAll('[data-cta="primary"]').forEach((el) => {
        el.textContent = "Go to dashboard";
        el.setAttribute("href", "dashboard.html");
      });

      document.querySelectorAll('[data-cta="secondary"]').forEach((el) => {
        el.textContent = "Log out";
        el.setAttribute("href", "#");
        el.addEventListener("click", (event) => {
          event.preventDefault();
          clearToken();
          updateNavLinks(null);
          window.location.reload();
        });
      });
    }
  }
});
