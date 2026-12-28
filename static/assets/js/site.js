(function () {
  document.documentElement.classList.add("js");
  const body = document.body;

  /* Scroll progress */
  const progress = document.querySelector(".scroll-progress");
  function updateProgress() {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    progress.style.width = (ratio * 100).toFixed(2) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  /* Scroll reveal */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("in");
    });
  }

  /* Mobile menu */
  const toggle = document.querySelector(".menu-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      const open = body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    });
  }
  document.querySelectorAll(".site-nav a").forEach(function (link) {
    link.addEventListener("click", function () {
      body.classList.remove("nav-open");
    });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") body.classList.remove("nav-open");
    if (event.key === "h" || event.key === "H") {
      const link = document.querySelector(".hall-link");
      if (link) link.click();
    }
  });

  /* Page transitions */
  document.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || link.target === "_blank" || link.hasAttribute("download")) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (href.charAt(0) === "#" || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;

    let url;
    try {
      url = new URL(link.href, location.href);
    } catch (error) {
      return;
    }
    if (["http:", "https:", "file:"].indexOf(url.protocol) === -1) return;
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return;

    event.preventDefault();
    body.classList.add("is-leaving");
    setTimeout(function () {
      location.href = link.href;
    }, 420);
  });

  /* Footer year */
  document.querySelectorAll(".site-foot [data-year]").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });
})();
