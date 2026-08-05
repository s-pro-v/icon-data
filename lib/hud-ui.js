/**
 * HUD UI — biblioteka komponentów JS
 */
(function (global) {
  "use strict";

  const DEFAULTS = {
    themeKey: "hud-ui-theme",
    theme: {
      checkbox: "#theme-dark",
      respectSystemPreference: true,
    },
    settings: {
      sidebar: "#settings-sidebar",
      overlay: "#settings-overlay",
      openBtn: "#open-settings",
      closeBtn: "#close-settings",
    },
    toast: {
      container: "#toast-container",
      duration: 5000,
    },
    modal: {
      closeOnEscape: true,
      closeOnOverlay: true,
    },
  };

  const TYPE_ICONS = {
    info: "fa-info-circle",
    success: "fa-check-circle",
    warning: "fa-exclamation-triangle",
    critical: "fa-radiation",
    error: "fa-radiation",
  };

  let config = structuredClone(DEFAULTS);
  let modalStack = [];
  let modalIdCounter = 0;
  let overlayEl = null;

  function mergeConfig(base, overrides) {
    const result = structuredClone(base);
    for (const key of Object.keys(overrides || {})) {
      if (
        overrides[key] &&
        typeof overrides[key] === "object" &&
        !Array.isArray(overrides[key])
      ) {
        result[key] = mergeConfig(result[key] || {}, overrides[key]);
      } else if (overrides[key] !== undefined) {
        result[key] = overrides[key];
      }
    }
    return result;
  }

  function $(selector) {
    if (!selector) return null;
    return document.querySelector(selector);
  }

  function escapeHtml(str) {
    if (str == null) return "";
    const div = document.createElement("div");
    div.textContent = String(str);
    return div.innerHTML;
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute("theme") === "dark";
  }

  function applyTheme(isDark, silent = false) {
    const root = document.documentElement;
    root.classList.add("theme-switching");

    if (isDark) {
      root.setAttribute("theme", "dark");
    } else {
      root.removeAttribute("theme");
    }
    localStorage.setItem(config.themeKey, isDark ? "dark" : "light");

    const checkbox = $(config.theme.checkbox);
    if (checkbox) checkbox.checked = isDark;

    setTimeout(() => root.classList.remove("theme-switching"), 50);

    if (!silent) {
      document.dispatchEvent(
        new CustomEvent("hudui:themechange", { detail: { dark: isDark } }),
      );
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(config.themeKey);
    const prefersDark =
      config.theme.respectSystemPreference &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved === "dark" || (!saved && prefersDark);

    applyTheme(isDark, true);

    const checkbox = $(config.theme.checkbox);
    if (checkbox && !checkbox.dataset.huduiBound) {
      checkbox.dataset.huduiBound = "true";
      checkbox.addEventListener("change", () => applyTheme(checkbox.checked));
    }
  }

  function initSettingsSidebar() {
    const sidebar = $(config.settings.sidebar);
    const overlay = $(config.settings.overlay);
    const openBtn = $(config.settings.openBtn);
    const closeBtn = $(config.settings.closeBtn);

    if (!sidebar || !overlay || sidebar.dataset.huduiBound) return;

    sidebar.dataset.huduiBound = "true";

    const open = () => {
      sidebar.classList.add("active");
      overlay.classList.add("active");
    };

    const close = () => {
      sidebar.classList.remove("active");
      overlay.classList.remove("active");
    };

    openBtn?.addEventListener("click", open);
    closeBtn?.addEventListener("click", close);
    overlay.addEventListener("click", close);

    HudUI.settings._open = open;
    HudUI.settings._close = close;
  }

  function initSettingsTabs() {
    document.querySelectorAll(".settings-tab").forEach((tab) => {
      if (tab.dataset.huduiBound) return;
      tab.dataset.huduiBound = "true";

      tab.addEventListener("click", () => {
        const sidebar = tab.closest(".settings-sidebar");
        if (!sidebar) return;

        const target = tab.getAttribute("data-tab");
        sidebar.querySelectorAll(".settings-tab").forEach((t) => {
          t.classList.remove("active");
        });
        sidebar.querySelectorAll(".settings-tab-content").forEach((c) => {
          c.classList.remove("active");
        });
        tab.classList.add("active");
        sidebar
          .querySelector(`[data-content="${target}"]`)
          ?.classList.add("active");
      });
    });
  }

  function initTabs() {
    document.querySelectorAll(".tab-container").forEach((container) => {
      if (container.dataset.huduiBound) return;
      container.dataset.huduiBound = "true";

      container.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetId = btn.getAttribute("data-target");
          if (!targetId) return;

          container.querySelectorAll(".tab-btn").forEach((b) => {
            b.classList.remove("active");
          });
          container.querySelectorAll(".tab-pane").forEach((p) => {
            p.classList.remove("active");
          });
          btn.classList.add("active");
          container.querySelector(`#${targetId}`)?.classList.add("active");
        });
      });
    });
  }

  function initJaSelect(root = document) {
    root.querySelectorAll(".ja-select-wrap").forEach((wrap) => {
      if (wrap.dataset.huduiBound) return;
      wrap.dataset.huduiBound = "true";

      const btn = wrap.querySelector(".ja-select-btn");
      const list = wrap.querySelector(".ja-select-list");
      const items = wrap.querySelectorAll(".ja-select-item");
      const hidden = wrap.querySelector('input[type="hidden"]');
      if (!btn || !list) return;

      const selected = wrap.querySelector(".ja-select-item.ja-selected");
      if (selected) {
        const label = selected.textContent.replace(/>/g, "").trim();
        const value = selected.dataset.value || label;
        if (hidden) hidden.value = value;
      }

      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        document.querySelectorAll(".ja-select-list").forEach((el) => {
          if (el !== list) el.classList.remove("ja-visible");
        });
        document.querySelectorAll(".ja-select-btn").forEach((el) => {
          if (el !== btn) el.classList.remove("ja-open");
        });
        document.querySelectorAll(".dropdown.open").forEach((el) => {
          el.classList.remove("open");
        });
        list.classList.toggle("ja-visible");
        btn.classList.toggle("ja-open");
      });

      items.forEach((item) => {
        item.addEventListener("click", () => {
          items.forEach((i) => i.classList.remove("ja-selected"));
          item.classList.add("ja-selected");
          const label = item.textContent.replace(/>/g, "").trim();
          const value = item.dataset.value || label;
          const arrow = btn.querySelector(".ja-select-arrow");
          btn.textContent = label;
          if (arrow) btn.appendChild(arrow);
          if (hidden) hidden.value = value;
          list.classList.remove("ja-visible");
          btn.classList.remove("ja-open");
          wrap.dispatchEvent(
            new CustomEvent("hudui:select", {
              detail: { value, label },
            }),
          );
        });
      });
    });
  }

  function initDropdowns(root = document) {
    root.querySelectorAll(".dropdown").forEach((dropdown) => {
      if (dropdown.dataset.huduiBound) return;
      dropdown.dataset.huduiBound = "true";

      const toggle = dropdown.querySelector(".dropdown-toggle");
      if (!toggle) return;

      toggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = dropdown.classList.contains("open");
        document.querySelectorAll(".dropdown.open").forEach((el) => {
          el.classList.remove("open");
        });
        document
          .querySelectorAll(".ja-select-list.ja-visible")
          .forEach((el) => {
            el.classList.remove("ja-visible");
          });
        document.querySelectorAll(".ja-select-btn.ja-open").forEach((el) => {
          el.classList.remove("ja-open");
        });
        if (!isOpen) dropdown.classList.add("open");
      });

      dropdown.querySelectorAll(".dropdown-item").forEach((item) => {
        item.addEventListener("click", () => {
          dropdown.classList.remove("open");
        });
      });
    });

    if (!document.documentElement.dataset.huduiDropdownDocBound) {
      document.documentElement.dataset.huduiDropdownDocBound = "true";
      document.addEventListener("click", () => {
        document.querySelectorAll(".dropdown.open").forEach((el) => {
          el.classList.remove("open");
        });
        document
          .querySelectorAll(".ja-select-list.ja-visible")
          .forEach((el) => {
            el.classList.remove("ja-visible");
          });
        document.querySelectorAll(".ja-select-btn.ja-open").forEach((el) => {
          el.classList.remove("ja-open");
        });
      });
    }
  }

  function initAccordion(root = document) {
    root.querySelectorAll(".accordion-item").forEach((item) => {
      if (item.dataset.huduiBound) return;
      item.dataset.huduiBound = "true";

      const header = item.querySelector(".accordion-header");
      if (!header) return;

      const syncAria = () => {
        const accordion = item.closest(".accordion");
        (accordion || item.parentElement)
          ?.querySelectorAll(".accordion-header")
          .forEach((btn) => {
            btn.setAttribute(
              "aria-expanded",
              String(
                btn.closest(".accordion-item")?.classList.contains("open"),
              ),
            );
          });
      };

      syncAria();

      header.addEventListener("click", () => {
        const accordion = item.closest(".accordion");
        const single = accordion?.dataset.accordionSingle !== "false";

        if (single && accordion) {
          accordion
            .querySelectorAll(".accordion-item.open")
            .forEach((openItem) => {
              if (openItem !== item) openItem.classList.remove("open");
            });
        }

        item.classList.toggle("open");
        syncAria();
      });
    });
  }

  function initRangeSliders(root = document) {
    root.querySelectorAll('input[type="range"]').forEach((range) => {
      if (range.dataset.huduiBound) return;
      range.dataset.huduiBound = "true";

      range.addEventListener("input", () => {
        const valDisplay = range.nextElementSibling;
        if (!valDisplay?.classList.contains("setting-value")) return;
        const suffix = Number(range.max) > 100 ? "px" : "%";
        valDisplay.textContent = `${range.value}${suffix}`;
      });
    });
  }

  function bindRippleToButtons(root = document) {
    root
      .querySelectorAll(
        "button.btn, a.btn, .system-alert-btn, .hud-modal-btn, .cancel-btn, .confirm-btn, .close-settings, .close-btn",
      )
      .forEach((el) => {
        el.classList.add("btn-ripple");
      });
  }

  function initRipple() {
    if (initRipple._bound) return;
    initRipple._bound = true;

    document.addEventListener(
      "click",
      (e) => {
        const btn = e.target.closest(".btn-ripple");
        if (!btn) return;

        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const size = Math.max(rect.width, rect.height) * 2;
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${x - size / 2}px`;
        ripple.style.top = `${y - size / 2}px`;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 560);
      },
      true,
    );
  }

  function initComponents(root = document) {
    initTabs();
    initJaSelect(root);
    initDropdowns(root);
    initAccordion(root);
    initRangeSliders(root);
    bindRippleToButtons(root);
  }

  function ensureToastContainer() {
    let container = $(config.toast.container);
    if (container) return container;

    container = document.createElement("div");
    container.id = config.toast.container.replace(/^#/, "");
    container.className = "toast-container";
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
    return container;
  }

  function showToast(message, type = "success", duration) {
    const container = ensureToastContainer();
    const toastDuration = duration ?? config.toast.duration;
    const toastType = type === "error" ? "critical" : type;

    const toast = document.createElement("div");
    toast.className = `toast toast-${toastType}`;
    toast.innerHTML = `
      <div class="toast-header">
        <span class="toast-label">${escapeHtml(type)}</span>
        <button class="toast-close" type="button" aria-label="Zamknij">&times;</button>
      </div>
      <div class="toast-message">${escapeHtml(message)}</div>
    `;

    let autoCloseTimer = null;
    let isClosing = false;

    const close = () => {
      if (isClosing) return;
      isClosing = true;
      if (autoCloseTimer) clearTimeout(autoCloseTimer);
      toast.classList.add("closing");
      setTimeout(() => toast.remove(), 300);
    };

    toast.querySelector(".toast-close")?.addEventListener("click", (event) => {
      event.stopPropagation();
      close();
    });

    container.appendChild(toast);

    if (toastDuration > 0) {
      autoCloseTimer = setTimeout(close, toastDuration);
    }

    return { close };
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;

    overlayEl = document.createElement("div");
    overlayEl.className = "hud-modal-overlay";
    overlayEl.addEventListener("click", () => {
      if (!config.modal.closeOnOverlay || !modalStack.length) return;
      const top = modalStack[modalStack.length - 1];
      if (top?.closing) return;
      closeModal(top.id, top.defaultCloseValue ?? false);
    });
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function syncOverlay() {
    const overlay = ensureOverlay();
    if (modalStack.length) {
      overlay.classList.add("active");
    } else {
      overlay.classList.remove("active");
    }
  }

  function closeModal(id, result) {
    const index = modalStack.findIndex((m) => m.id === id);
    if (index === -1) return;

    const entry = modalStack[index];
    if (entry.closing) return;
    entry.closing = true;

    const { el, resolve } = entry;
    el.classList.remove("active");
    el.classList.add("closing");

    setTimeout(() => {
      el.remove();
      modalStack.splice(index, 1);
      syncOverlay();
      resolve(result);
    }, 300);
  }

  function openModal(userOptions = {}) {
    return new Promise((resolve) => {
      const id = ++modalIdCounter;
      const type = userOptions.type || "info";
      const variant = userOptions.variant === "system" ? "system" : "default";
      const modalType = type === "error" ? "critical" : type;
      const icon = TYPE_ICONS[modalType] || TYPE_ICONS.info;

      let el;

      if (variant === "system") {
        el = document.createElement("div");
        el.className = "system-alert-modal";
        el.dataset.alertType = modalType;
        el.innerHTML = `
          <div class="modal-content">
            <div class="system-alert-header">
              <h2 class="system-alert-title">${escapeHtml(userOptions.title || "HUD UI")}</h2>
              <button class="close-btn" type="button" aria-label="Zamknij">&times;</button>
            </div>
            <div class="system-alert-body">
              ${userOptions.heading ? `<div class="system-alert-main-title"><i class="fa-solid ${icon}"></i> ${escapeHtml(userOptions.heading)}</div>` : ""}
              ${userOptions.message ? `<p class="confirm-message">${escapeHtml(userOptions.message)}</p>` : ""}
              ${userOptions.prompt ? `<p class="system-alert-prompt">${escapeHtml(userOptions.prompt)}</p>` : ""}
              ${userOptions.showInput ? `<input type="text" class="hud-input system-alert-input" value="${escapeHtml(userOptions.defaultValue || "")}">` : ""}
              <div class="system-alert-custom"></div>
            </div>
            <div class="system-alert-footer"></div>
          </div>
        `;
      } else {
        el = document.createElement("div");
        el.className = "hud-modal";
        el.dataset.modalType = modalType;
        el.innerHTML = `
          <div class="modal-content">
            <div class="hud-modal-header">
              <h2 class="hud-modal-title">${escapeHtml(userOptions.title || "HUD UI")}</h2>
              <button class="close-btn" type="button" aria-label="Zamknij">&times;</button>
            </div>
            <div class="hud-modal-body">
              ${userOptions.heading ? `<div class="hud-modal-heading"><i class="fa-solid ${icon}"></i> ${escapeHtml(userOptions.heading)}</div>` : ""}
              ${userOptions.message ? `<p class="hud-modal-message">${escapeHtml(userOptions.message)}</p>` : ""}
              ${userOptions.showInput ? `<input type="text" class="hud-input hud-modal-prompt-input" value="${escapeHtml(userOptions.defaultValue || "")}">` : ""}
              <div class="hud-modal-custom"></div>
            </div>
            <div class="hud-modal-footer"></div>
          </div>
        `;
      }

      const entry = {
        id,
        el,
        resolve,
        closing: false,
        defaultCloseValue: userOptions.defaultCloseValue ?? false,
      };
      modalStack.push(entry);

      const footer = el.querySelector(
        variant === "system" ? ".system-alert-footer" : ".hud-modal-footer",
      );
      const customHost = el.querySelector(
        variant === "system" ? ".system-alert-custom" : ".hud-modal-custom",
      );

      if (userOptions.content) {
        if (typeof userOptions.content === "string") {
          customHost.innerHTML = userOptions.content;
        } else if (userOptions.content instanceof Node) {
          customHost.appendChild(userOptions.content);
        }
      }

      const buttons = userOptions.buttons || [];
      buttons.forEach((btnOptions) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = btnOptions.label || "OK";
        
        if (variant === "system") {
          btn.className = btnOptions.primary
            ? "system-alert-btn confirm-btn"
            : "cancel-btn";
        } else {
          btn.className = "hud-modal-btn";
          if (btnOptions.primary) {
            btn.classList.add("primary");
          }
        }
        btn.classList.add("btn-ripple");

        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          if (entry.closing) return;

          const input = el.querySelector(
            "input.hud-input, input.system-alert-input",
          );
          const inputValue = input ? input.value : undefined;

          if (typeof btnOptions.onClick === "function") {
            btnOptions.onClick({
              close: (value) => closeModal(id, value),
              value: btnOptions.value,
              inputValue,
            });
            return;
          }

          closeModal(
            id,
            btnOptions.value === "submit"
              ? input
                ? input.value
                : ""
              : btnOptions.value !== undefined
                ? btnOptions.value
                : (inputValue ?? true),
          );
        });

        footer.appendChild(btn);
      });

      const closeBtn = el.querySelector(".close-btn");
      closeBtn?.addEventListener("click", (event) => {
        event.stopPropagation();
        closeModal(id, userOptions.defaultCloseValue ?? false);
      });

      // Zamykanie modalu po kliknięciu w tło poza kartą modalu
      el.addEventListener("click", (event) => {
        if (event.target === el) {
          closeModal(id, userOptions.defaultCloseValue ?? false);
        }
      });

      document.body.appendChild(el);
      bindRippleToButtons(el);
      syncOverlay();
      requestAnimationFrame(() => el.classList.add("active"));

      if (userOptions.showInput) {
        const input = el.querySelector(
          "input.hud-input, input.system-alert-input",
        );
        input?.focus();
        input?.select();
      }
    });
  }

  function alertModal(message, options = {}) {
    return openModal({
      ...options,
      message,
      variant: options.variant || "system",
      defaultCloseValue: true,
      buttons: [
        {
          label: options.okText || "OK",
          primary: true,
          value: true,
        },
      ],
    });
  }

  function confirmModal(message, options = {}) {
    return openModal({
      ...options,
      message,
      variant: options.variant || "system",
      defaultCloseValue: false,
      buttons: [
        {
          label: options.cancelText || "Anuluj",
          value: false,
        },
        {
          label: options.confirmText || "Potwierdź",
          primary: true,
          value: true,
        },
      ],
    });
  }

  function promptModal(message, options = {}) {
    return openModal({
      ...options,
      message: options.message,
      prompt: message,
      variant: options.variant || "system",
      showInput: true,
      defaultValue: options.defaultValue || "",
      defaultCloseValue: null,
      buttons: [
        { label: options.cancelText || "Anuluj", value: null },
        { label: options.confirmText || "OK", primary: true, value: "submit" },
      ],
    }).then((result) => {
      if (result === null || result === false) return null;
      return result;
    });
  }

  function onEscape(event) {
    if (event.key !== "Escape" || !config.modal.closeOnEscape) return;

    const sidebar = $(config.settings.sidebar);
    if (sidebar?.classList.contains("active")) {
      HudUI.settings.close();
      return;
    }

    if (!modalStack.length) return;
    const top = modalStack[modalStack.length - 1];
    if (top.closing) return;
    closeModal(top.id, top.defaultCloseValue ?? false);
  }

  const HudUI = {
    version: "1.2.0",

    init(userConfig = {}) {
      config = mergeConfig(DEFAULTS, userConfig);
      initTheme();
      initRipple();
      initSettingsSidebar();
      initSettingsTabs();
      initComponents();
      ensureToastContainer();
      ensureOverlay();

      if (!document.documentElement.dataset.huduiEscapeBound) {
        document.documentElement.dataset.huduiEscapeBound = "true";
        document.addEventListener("keydown", onEscape);
      }

      document.dispatchEvent(new CustomEvent("hudui:ready"));
      return HudUI;
    },

    getConfig() {
      return structuredClone(config);
    },

    theme: {
      get: isDarkTheme,
      set: applyTheme,
      toggle() {
        applyTheme(!isDarkTheme());
      },
    },

    toast: {
      show: showToast,
    },

    modal: {
      open: openModal,
      alert: alertModal,
      confirm: confirmModal,
      prompt: promptModal,
      close(id, result) {
        closeModal(id, result);
      },
      closeAll() {
        while (modalStack.length) {
          closeModal(modalStack[modalStack.length - 1].id);
        }
      },
    },

    settings: {
      open() {
        HudUI.settings._open?.();
      },
      close() {
        HudUI.settings._close?.();
      },
      _open: null,
      _close: null,
    },
  };

  global.HudUI = HudUI;
  global.showToast = (message, type) => HudUI.toast.show(message, type);

  if (document.documentElement.hasAttribute("data-hud-ui-auto")) {
    document.addEventListener("DOMContentLoaded", () => HudUI.init());
  }
})(window);
