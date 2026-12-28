(function () {
  const storageKey = "ronit-portfolio-theme";
  const root = document.documentElement;
  let soundEnabled = true;
  let hoveredTarget = null;

  const soundFiles = {
    hover: Object.assign(new Audio("/sounds/hover.ogg"), { volume: 0.2 }),
    click: Object.assign(new Audio("/sounds/click.ogg"), { volume: 0.24 }),
  };

  function isSoundEnabled() {
    if (!soundEnabled) return false;
    if (typeof window.__PORTFOLIO_SOUND_ENABLED__ === "boolean" && !window.__PORTFOLIO_SOUND_ENABLED__) return false;
    if (document.querySelector(".loader")) return false;
    return true;
  }

  function stopAllSounds() {
    Object.values(soundFiles).forEach(player => {
      try {
        player.pause();
        player.currentTime = 0;
      } catch {}
    });
  }

  function playSound(name) {
    if (!isSoundEnabled()) return;
    const player = soundFiles[name];
    if (!player) return;
    player.currentTime = 0;
    player.play().catch(() => {});
  }

  function interactiveTarget(event) {
    const origin = event.target;
    if (!(origin instanceof Element)) return null;
    return origin.closest('a[href], button:not(:disabled), [role="button"], [tabindex]:not([tabindex="-1"])');
  }

  function hasExistingClickSound(target) {
    return Boolean(target.closest(".sound-button, .switch, .close, .button, .about-liquid-stage"));
  }

  function mountSounds() {
    if (typeof window.__PORTFOLIO_SOUND_ENABLED__ === "boolean") {
      soundEnabled = window.__PORTFOLIO_SOUND_ENABLED__;
    } else {
      const soundButton = document.querySelector(".sound-button");
      if (soundButton) soundEnabled = !soundButton.querySelector("svg.absolute");
    }

    window.addEventListener("portfolio-sound-state", event => {
      soundEnabled = Boolean(event.detail?.enabled);
      if (!soundEnabled) stopAllSounds();
    });

    document.addEventListener("pointerover", event => {
      if (event.pointerType === "touch") return;
      const target = interactiveTarget(event);
      if (!target || target.hasAttribute("data-no-sound")) {
        hoveredTarget = null;
        return;
      }
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
      if (target === hoveredTarget) return;
      hoveredTarget = target;
      playSound("hover");
    });

    document.addEventListener("pointerout", event => {
      const target = interactiveTarget(event);
      if (target && !(event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) && target === hoveredTarget) {
        hoveredTarget = null;
      }
    });

    document.addEventListener("click", event => {
      const target = interactiveTarget(event);
      if (!target || target.hasAttribute("data-no-sound") || hasExistingClickSound(target)) return;
      playSound("click");
    });
  }

  function copyText(value) {
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(value).catch(() => fallbackCopy(value));
    }
    return Promise.resolve(fallbackCopy(value));
  }

  function fallbackCopy(value) {
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    } catch {}
  }

  let toastTimer = 0;
  function showEmailToast(email) {
    let toast = document.getElementById("portfolio-email-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "portfolio-email-toast";
      toast.className = "portfolio-email-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.innerHTML =
        '<span class="pet-dot" aria-hidden="true"></span>' +
        '<span class="pet-text"></span>' +
        '<a class="pet-gmail" target="_blank" rel="noopener noreferrer">Open Gmail ↗</a>' +
        '<a class="pet-mailapp" data-raw-mailto="1">Mail app</a>' +
        '<button type="button" class="pet-close" aria-label="Dismiss notification">×</button>';
      toast.querySelector(".pet-close")?.addEventListener("click", () => {
        clearTimeout(toastTimer);
        toast.classList.remove("is-visible");
      });
      toast.addEventListener("pointerenter", () => clearTimeout(toastTimer));
      toast.addEventListener("pointerleave", () => {
        toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
      });
      document.body.appendChild(toast);
    }
    const textEl = toast.querySelector(".pet-text");
    const gmailEl = toast.querySelector(".pet-gmail");
    const mailAppEl = toast.querySelector(".pet-mailapp");
    if (textEl) textEl.textContent = `Copied ${email}`;
    if (gmailEl) gmailEl.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
    if (mailAppEl) mailAppEl.href = `mailto:${email}`;
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 5500);
  }

  function mountEmailHelper() {
    document.addEventListener("click", event => {
      const origin = event.target;
      if (!(origin instanceof Element)) return;
      const link = origin.closest('a[href^="mailto:"]');
      if (!link || link.hasAttribute("data-raw-mailto")) return;
      event.preventDefault();
      const rawHref = link.getAttribute("href") || "";
      const email = rawHref.slice(7).split("?")[0].trim();
      if (!email) return;
      copyText(email).finally(() => showEmailToast(email));
    });
  }

  function applyDefaultDarkTheme() {
    root.dataset.portfolioTheme = "dark";
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    document.querySelector(".portfolio-theme-toggle")?.remove();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      applyDefaultDarkTheme();
      mountSounds();
      mountEmailHelper();
    }, { once: true });
  } else {
    applyDefaultDarkTheme();
    mountSounds();
    mountEmailHelper();
  }
})();
