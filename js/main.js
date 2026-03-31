function getStoredTheme() {
  const v = localStorage.getItem("theme");
  return v === "light" || v === "dark" || v === "auto" ? v : "auto";
}

function getPreferredTheme() {
  if (getStoredTheme() !== "auto") return getStoredTheme();
  const mq = window.matchMedia?.("(prefers-color-scheme: light)");
  return mq && mq.matches ? "light" : "dark";
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "auto") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", theme);
  }
}

function updateThemeButton(btn) {
  if (!btn) return;
  const stored = getStoredTheme();
  const effective = getPreferredTheme();
  btn.textContent = `Тема: ${stored === "auto" ? "авто" : stored === "light" ? "светлая" : "тёмная"}`;
  btn.setAttribute("aria-pressed", String(stored !== "auto"));
  btn.dataset.effectiveTheme = effective;
}

function cycleTheme() {
  const current = getStoredTheme();
  const next = current === "auto" ? "dark" : current === "dark" ? "light" : "auto";
  localStorage.setItem("theme", next);
  applyTheme(next);
}

function initTheme() {
  applyTheme(getStoredTheme());

  const btn = document.querySelector('[data-action="theme-toggle"]');
  updateThemeButton(btn);
  btn?.addEventListener("click", () => {
    cycleTheme();
    updateThemeButton(btn);
  });

  const mq = window.matchMedia?.("(prefers-color-scheme: light)");
  mq?.addEventListener?.("change", () => {
    if (getStoredTheme() === "auto") updateThemeButton(btn);
  });
}

function initTableFilter() {
  const input = document.querySelector("[data-table-filter]");
  const table = document.querySelector("[data-table]");
  if (!input || !table) return;

  input.addEventListener("input", () => {
    const q = String(input.value || "").trim().toLowerCase();
    const rows = table.querySelectorAll("tbody tr");
    rows.forEach((tr) => {
      const text = tr.textContent?.toLowerCase() ?? "";
      tr.hidden = q.length > 0 ? !text.includes(q) : false;
    });
  });
}

function initContactForm() {
  const form = document.querySelector("form[data-contact-form]");
  if (!form) return;

  const status = form.querySelector("[data-form-status]");
  const setStatus = (type, text) => {
    if (!status) return;
    status.className = type === "ok" ? "ok" : type === "error" ? "error" : "muted";
    status.textContent = text;
  };

  form.addEventListener("reset", () => {
    setStatus("muted", "Форма очищена. Можно заполнить заново.");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const message = String(fd.get("message") || "").trim();
    const agree = fd.get("agree") === "on";

    if (name.length < 2) return setStatus("error", "Укажите имя (минимум 2 символа).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus("error", "Укажите корректный e-mail.");
    if (message.length < 10) return setStatus("error", "Сообщение слишком короткое (минимум 10 символов).");
    if (!agree) return setStatus("error", "Нужно согласие на обработку данных (чекбокс).");

    setStatus("ok", "Готово: проверка пройдена. В учебной версии данные никуда не отправляются.");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initTableFilter();
  initContactForm();
});

