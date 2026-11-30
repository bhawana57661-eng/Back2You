document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const toggleBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;

  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  const savedTheme = localStorage.getItem("back2you-theme");
  const initialTheme = savedTheme || (prefersLight ? "light" : "dark");

  const applyTheme = (theme) => {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
    } else {
      root.removeAttribute("data-theme");
    }
    if (toggleBtn) {
      toggleBtn.textContent = theme === "light" ? "Dark Mode" : "Light Mode";
    }
  };

  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const isLight = root.getAttribute("data-theme") === "light";
      const nextTheme = isLight ? "dark" : "light";
      localStorage.setItem("back2you-theme", nextTheme);
      applyTheme(nextTheme);
    });
  }
});
