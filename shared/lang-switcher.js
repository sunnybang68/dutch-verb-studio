/**
 * Language Studio — Shared 1-Click Topbar Language Switcher
 * Add any new language to LANGUAGES once and every studio page updates automatically.
 */
(function () {
  "use strict";

  const LANGUAGES = [
    {
      id: "dutch",
      code: "NL",
      name: "Dutch",
      app: "Vervoeg",
      path: "dutch/index.html",
      color: "#1E3A8A",
      dot: "#F26419"
    },
    {
      id: "german",
      code: "DE",
      name: "German",
      app: "Konjugier",
      path: "german/index.html",
      color: "#14532D",
      dot: "#F59E0B"
    },
    {
      id: "french",
      code: "FR",
      name: "French",
      app: "Conjugue",
      path: "french/index.html",
      color: "#5B21B6",
      dot: "#F43F5E"
    },
    {
      id: "spanish",
      code: "ES",
      name: "Spanish",
      app: "Conjuga",
      path: "spanish/index.html",
      color: "#991B1B",
      dot: "#F59E0B"
    },
    {
      id: "latin",
      code: "LA",
      name: "Latin",
      app: "Coniugā",
      path: "latin/index.html",
      color: "#0F766E",
      dot: "#F59E0B"
    }
    // Add any future language right here — every page's topbar updates automatically!
  ];

  window.STUDIO_LANGUAGES = LANGUAGES;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function joinRel(root, relPath) {
    const cleanRoot = (root || ".").replace(/\/+$/, "");
    return cleanRoot + "/" + relPath.replace(/^\/+/, "");
  }

  function mountSwitcher(el) {
    const currentId = el.dataset.currentLang || "hub";
    const root = el.dataset.root || ".";
    const active = LANGUAGES.find((l) => l.id === currentId);
    const labelText = active ? active.code : "Languages";

    const itemsHtml = LANGUAGES.map((lang) => {
      const isCurrent = lang.id === currentId;
      const href = joinRel(root, lang.path);
      return (
        '<a href="' +
        escapeHtml(href) +
        '" class="lang-menu-item' +
        (isCurrent ? " is-current" : "") +
        '" role="menuitem"' +
        (isCurrent ? ' aria-current="page"' : "") +
        ">" +
        '<span class="lang-menu-badge" style="background:' +
        escapeHtml(lang.color) +
        '">' +
        escapeHtml(lang.code) +
        '<span class="lang-menu-dot" style="background:' +
        escapeHtml(lang.dot) +
        '"></span></span>' +
        '<span class="lang-menu-info">' +
        '<span class="lang-menu-name">' +
        escapeHtml(lang.name) +
        "</span>" +
        '<span class="lang-menu-app">' +
        escapeHtml(lang.app) +
        "</span>" +
        "</span>" +
        (isCurrent
          ? '<span class="lang-menu-check" aria-hidden="true">✓</span>'
          : '<span class="lang-menu-arrow" aria-hidden="true">→</span>') +
        "</a>"
      );
    }).join("");

    const hubFooter =
      currentId !== "hub"
        ? '<div class="lang-menu-footer"><a href="' +
          escapeHtml(joinRel(root, "index.html")) +
          '" class="lang-menu-hub" role="menuitem">All Languages Hub →</a></div>'
        : "";

    el.innerHTML =
      '<button type="button" class="icon-pill-btn lang-switcher-btn" aria-haspopup="menu" aria-expanded="false" title="Switch language">' +
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="10" cy="10" r="7.5" />' +
      '<path d="M2.5 10h15M10 2.5a11.5 11.5 0 0 1 0 15M10 2.5a11.5 11.5 0 0 0 0 15" />' +
      "</svg>" +
      '<span class="lang-switcher-code">' +
      escapeHtml(labelText) +
      "</span>" +
      '<svg class="lang-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 6l4 4 4-4" />' +
      "</svg>" +
      "</button>" +
      '<div class="lang-switcher-menu" role="menu" hidden>' +
      '<div class="lang-menu-header">Switch Studio</div>' +
      '<div class="lang-menu-list">' +
      itemsHtml +
      "</div>" +
      hubFooter +
      "</div>";

    const btn = el.querySelector(".lang-switcher-btn");
    const menu = el.querySelector(".lang-switcher-menu");

    function setOpen(open) {
      el.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      menu.hidden = !open;
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(menu.hidden);
    });

    document.addEventListener("click", (e) => {
      if (!menu.hidden && !el.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  function init() {
    document.querySelectorAll("[data-lang-switcher]").forEach(mountSwitcher);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
