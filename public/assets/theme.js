(function () {
  function currentTheme() {
    const html = document.documentElement;
    return html.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  async function setTheme(theme) {
    const html = document.documentElement;
    html.setAttribute("data-theme", theme);

    try {
      await fetch("/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme })
      });
    } catch (e) {
      // If the request fails, the UI still reflects the user's choice for this session.
    }
  }

  function syncToggleLabel() {
    const theme = currentTheme();
    const icon = document.querySelector("[data-theme-icon]");
    const label = document.querySelector("[data-theme-label]");
    if (icon) icon.textContent = theme === "dark" ? "◐" : "◑";
    if (label) label.textContent = theme === "dark" ? "Dark" : "Light";
  }

  function wire() {
    const toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      toggle.addEventListener("click", async () => {
        const next = currentTheme() === "dark" ? "light" : "dark";
        await setTheme(next);
        syncToggleLabel();
      });
    }

    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const theme = btn.getAttribute("data-set-theme");
        if (theme !== "light" && theme !== "dark") return;
        await setTheme(theme);
        syncToggleLabel();
      });
    });

    syncToggleLabel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();


