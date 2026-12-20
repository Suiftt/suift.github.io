document.addEventListener("DOMContentLoaded", () => {
  // --- Dark / Light Theme Toggle ---
  const themeToggle = document.getElementById("theme-toggle");
  const root = document.documentElement;

  const updateToggleLabel = (theme) => {
    if (!themeToggle) return;
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
  };

  if (themeToggle) {
    const initialTheme =
      root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.setAttribute("data-theme", initialTheme);
    updateToggleLabel(initialTheme);

    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
      updateToggleLabel(next);
    });
  }

  // --- Scroll Reveal Observer ---
  const revealTargets = document.querySelectorAll(
    ".hero, .projects-section, .project-row, .about-section, .contact-section"
  );

  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else {
          entry.target.classList.remove("is-visible");
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  revealTargets.forEach((el) => observer.observe(el));

  // --- Replay Reveal on Nav Click ---
  const navLinks = document.querySelectorAll('.top-nav a[href^="#"]');

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href");
      if (!targetId) return;

      const targetSection =
        targetId === "#" ? document.body : document.querySelector(targetId);
      if (!targetSection) return;

      const itemsToReplay = [
        ...(targetSection.classList.contains("reveal") ? [targetSection] : []),
        ...targetSection.querySelectorAll(".reveal"),
      ];

      itemsToReplay.forEach((el) => {
        el.classList.remove("is-visible");
        void el.offsetWidth;
      });

      requestAnimationFrame(() => {
        setTimeout(() => {
          itemsToReplay.forEach((el) => el.classList.add("is-visible"));
        }, 120);
      });
    });
  });
});