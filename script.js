/**
 * ICONS // HUD UI System JavaScript
 * Niezwykle wydajna przeglądarka 3450+ lokalnych ikon SVG z optymalizacją 60 FPS
 */

// Globalna detekcja protokołu plikowego (wykonywana TYLKO RAZ przy starcie)
const IS_FILE_PROTOCOL = window.location.protocol === "file:";

// Domyślnie wybrany gradient 3-kolorowy (Fire Blaze: Orange, Red, Yellow)
window.CURRENT_ICON_COLOR =
  "linear-gradient(135deg, #ff6600, #ff0000, #ffcc00)";
window.CURRENT_COLOR_MODE = 3;

// Pomocnicza funkcja budująca CSS dla kolorów i gradientów
function buildGradientString(colors, angle = 135) {
  if (!colors || colors.length === 0) return "var(--oi-token-white)";
  if (typeof colors === "string") {
    if (colors.includes(",")) {
      colors = colors.split(",").map((c) => c.trim());
    } else {
      return colors;
    }
  }
  if (colors.length === 1) return colors[0];
  return `linear-gradient(${angle}deg, ${colors.join(", ")})`;
}

// Funkcja wyciągająca wartości HEX z tokenów i gradientów do synchronicznej obsługi próbników
function extractHexColors(colorStr) {
  const defaultColors = ["#ff6600", "#ff0000", "#ffcc00"];
  if (!colorStr) return defaultColors;

  const tokenToHex = {
    "var(--oi-token-cyan)": "#00f3ff",
    "var(--oi-token-pink)": "#ff007f",
    "var(--oi-token-gold)": "#ffcc00",
    "var(--oi-token-lime)": "#00ff66",
    "var(--oi-token-purple)": "#9d4edd",
    "var(--oi-token-orange)": "#f36c00",
    "var(--oi-token-blue)": "#3b82f6",
    "var(--oi-token-white)": "#ffffff",
    "var(--oi-token-red)": "#ff4d4d",
  };

  let matches = colorStr.match(/#[0-9a-fA-F]{6}|var\(--oi-token-[a-z]+\)/g);
  if (matches && matches.length > 0) {
    let hexes = matches.map((m) => tokenToHex[m] || m);
    while (hexes.length < 3) {
      hexes.push(hexes[hexes.length - 1] || "#ffffff");
    }
    return hexes.slice(0, 3);
  }

  return defaultColors;
}

// Pełna baza ikon wygenerowana w icons-data.js
const ICONS_DATABASE = Array.isArray(window.ALL_ICONS)
  ? window.ALL_ICONS
  : [
      { slug: "html5", label: "HTML5" },
      { slug: "css", label: "CSS3" },
      { slug: "javascript", label: "JavaScript" },
      { slug: "react", label: "React" },
      { slug: "nodedotjs", label: "Node.js" },
      { slug: "python", label: "Python" },
      { slug: "docker", label: "Docker" },
      { slug: "git", label: "Git" },
      { slug: "linux", label: "Linux" },
      { slug: "github", label: "GitHub" },
    ];

// Zoptymalizowany Web Component ikon (0 opóźnień, zero string-evaluation)
class IconBadge extends HTMLElement {
  connectedCallback() {
    this.render();
  }

  static get observedAttributes() {
    return ["slug", "label", "color"];
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const slug = this.getAttribute("slug") || "github";
    const label = this.getAttribute("label") || slug;
    const color =
      this.getAttribute("color") ||
      window.CURRENT_ICON_COLOR ||
      "var(--oi-token-white)";
    const localUrl = `./icons/${slug}.svg`;

    const isGradient = color.includes("gradient");
    const textStyle = isGradient
      ? `background: ${color}; -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 700;`
      : `color: ${color.includes("white") ? "var(--oi-text-color, #ffffff)" : color};`;

    if (IS_FILE_PROTOCOL) {
      this.innerHTML = `
              <img 
                src="${localUrl}" 
                alt="${label}" 
                width="36" 
                height="36" 
                loading="lazy"
                class="icon-svg-mask"
                style="width: 36px; height: 36px; object-fit: contain; filter: brightness(0) invert(1);"
              />
              <span style="${textStyle}">${label}</span>
            `;
    } else {
      this.innerHTML = `
              <div 
                class="icon-svg-mask"
                style="
                  width: 36px;
                  height: 36px;
                  background: ${color};
                  -webkit-mask: url('${localUrl}') no-repeat center / contain;
                  mask: url('${localUrl}') no-repeat center / contain;
                "
                aria-label="${label}"
              ></div>
              <span style="${textStyle}">${label}</span>
            `;
    }

    this.onclick = () => {
      let activeModalColor = color;
      const getHtmlCode = (col) =>
        col === "var(--oi-token-white)" || col === "#ffffff"
          ? `<icon-badge slug="${slug}" label="${label}"></icon-badge>`
          : `<icon-badge slug="${slug}" label="${label}" color="${col}"></icon-badge>`;

      const [mCol1, mCol2, mCol3] = extractHexColors(activeModalColor);

      HudUI.toast.show(`Wybrano ikonę: ${label}`, "info");

      const modalPreviewContent = IS_FILE_PROTOCOL
        ? `<img src="${localUrl}" style="width:64px; height:64px; filter: brightness(0) invert(1);" alt="${label}">`
        : `<div id="modal-icon-preview" style="
                        width: 64px; 
                        height: 64px; 
                        margin: 0 auto;
                        background: ${activeModalColor};
                        -webkit-mask: url('${localUrl}') no-repeat center / contain;
                        mask: url('${localUrl}') no-repeat center / contain;
                    "></div>`;

      HudUI.modal.open({
        type: "info",
        title: "HUD UI // SZCZEGÓŁY IKONY",
        heading: `${label} [slug: ${slug}]`,
        content: `
                    <div style="text-align: center; margin: 1rem 0;">
                        <div style="margin-bottom: 1rem; display: flex; justify-content: center; min-height: 64px;">
                            ${modalPreviewContent}
                        </div>

                        <div style="margin-bottom: 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.6rem;">
                            <span style="font-size: 0.75rem; color: var(--oi-text-muted); font-family: var(--oi-font-family);">Dostosuj 1, 2 lub 3 kolory ikony:</span>
                            <div style="display: flex; gap: 0.5rem; align-items: center;">
                                <input type="color" id="modal-col-1" value="${mCol1}" style="width: 32px; height: 32px; border: 1px solid var(--oi-border-color); cursor: pointer; background: none; border-radius: 0;" title="Kolor 1">
                                <input type="color" id="modal-col-2" value="${mCol2}" style="width: 32px; height: 32px; border: 1px solid var(--oi-border-color); cursor: pointer; background: none; border-radius: 0;" title="Kolor 2">
                                <input type="color" id="modal-col-3" value="${mCol3}" style="width: 32px; height: 32px; border: 1px solid var(--oi-border-color); cursor: pointer; background: none; border-radius: 0;" title="Kolor 3">
                            </div>
                        </div>

                        <p style="font-family: var(--oi-font-family); font-size: 0.8rem; color: var(--oi-text-muted);">
                            Ścieżka pliku: <code>./icons/${slug}.svg</code>
                        </p>
                        
                        <div style="margin-top: 1rem; text-align: left;">
                            <label style="font-size: 0.75rem; color: var(--oi-highlight-color); font-family: var(--oi-font-family);">Wygenerowany kod HTML z tokenami:</label>
                            <input class="hud-input" type="text" id="modal-code-input" value="${getHtmlCode(activeModalColor).replace(/"/g, "&quot;")}" readonly style="margin-top: 0.3rem;">
                        </div>
                    </div>
                `,
        buttons: [
          { label: "Zamknij", value: false },
          {
            label: "<i class='fa-solid fa-copy'></i> Kopiuj",
            primary: true,
            onClick: ({ close }) => {
              const codeToCopy = getHtmlCode(activeModalColor);
              navigator.clipboard.writeText(codeToCopy);
              HudUI.toast.show(`Skopiowano kod z malowaniem!`, "success");
              close(true);
            },
          },
        ],
      });

      requestAnimationFrame(() => {
        const c1 = document.getElementById("modal-col-1");
        const c2 = document.getElementById("modal-col-2");
        const c3 = document.getElementById("modal-col-3");
        const iconPreview = document.getElementById("modal-icon-preview");
        const codeInput = document.getElementById("modal-code-input");

        function updateModalGradient() {
          const grad = `linear-gradient(135deg, ${c1.value}, ${c2.value}, ${c3.value})`;
          activeModalColor = grad;
          if (iconPreview) iconPreview.style.background = activeModalColor;
          if (codeInput) codeInput.value = getHtmlCode(activeModalColor);
        }

        c1?.addEventListener("input", updateModalGradient);
        c2?.addEventListener("input", updateModalGradient);
        c3?.addEventListener("input", updateModalGradient);
      });
    };
  }
}

customElements.define("icon-badge", IconBadge);

// Inicjalizacja przeglądarki z błyskawicznym renderingiem po 30 ikon na stronę
function initIconBrowser() {
  const container = document.getElementById("icons-container");
  const countDisplay = document.getElementById("icons-count-display");
  const searchInput = document.getElementById("icon-search-input");
  const categorySelectWrap = document.getElementById("category-select-wrap");
  const categoryValueInput = document.getElementById("category-value");
  const prevPageBtn = document.getElementById("prev-page-btn");
  const nextPageBtn = document.getElementById("next-page-btn");
  const totalPagesDisplay = document.getElementById("total-pages-display");

  const pageSelectWrap = document.getElementById("page-select-wrap");
  const pageSelectBtn = document.getElementById("page-select-btn");
  const pageSelectList = document.getElementById("page-select-list");
  const pageSelectValue = document.getElementById("page-select-value");

  const PAGE_SIZE = 30; // 30 ikon na stronę dla ultra-błyskawicznego ładowania
  let currentFilteredList = [];
  let currentPage = 1;
  let renderFrameId = null;

  function renderPage(page) {
    if (!container) return;

    if (renderFrameId) cancelAnimationFrame(renderFrameId);

    const totalPages = Math.max(
      1,
      Math.ceil(currentFilteredList.length / PAGE_SIZE),
    );
    currentPage = Math.min(Math.max(1, page), totalPages);

    container.innerHTML = "";

    if (currentFilteredList.length === 0) {
      container.innerHTML = `
                <div class="panel" style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
                    <p style="color: var(--oi-danger-color); font-family: var(--oi-font-family);">
                        <i class="fa-solid fa-triangle-exclamation"></i> Nie znaleziono ikon pasujących do frazy.
                    </p>
                </div>
            `;
      if (countDisplay)
        countDisplay.textContent = "0 z " + ICONS_DATABASE.length;
      if (totalPagesDisplay) totalPagesDisplay.textContent = "1";
      if (pageSelectBtn)
        pageSelectBtn.innerHTML = `1 <i class="fa-solid fa-chevron-down ja-select-arrow"></i>`;
      if (pageSelectList)
        pageSelectList.innerHTML =
          '<div class="ja-select-item ja-selected"><span class="ja-select-prefix">&gt;</span> Strona 1</div>';
      if (prevPageBtn) prevPageBtn.disabled = true;
      if (nextPageBtn) nextPageBtn.disabled = true;
      return;
    }

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(
      startIndex + PAGE_SIZE,
      currentFilteredList.length,
    );
    const pageItems = currentFilteredList.slice(startIndex, endIndex);

    renderFrameId = requestAnimationFrame(() => {
      const fragment = document.createDocumentFragment();
      pageItems.forEach((item) => {
        const badge = document.createElement("icon-badge");
        badge.setAttribute("slug", item.slug);
        badge.setAttribute("label", item.label);
        badge.setAttribute("color", window.CURRENT_ICON_COLOR);
        fragment.appendChild(badge);
      });
      container.appendChild(fragment);
      container.scrollTop = 0;
    });

    if (countDisplay) {
      countDisplay.textContent = `Ikony ${startIndex + 1}-${endIndex} z ${currentFilteredList.length} (łącznie w bazie: ${ICONS_DATABASE.length})`;
    }

    if (totalPagesDisplay) {
      totalPagesDisplay.textContent = totalPages;
    }

    if (pageSelectValue) pageSelectValue.value = currentPage;

    if (pageSelectBtn) {
      pageSelectBtn.innerHTML = `${currentPage} <i class="fa-solid fa-chevron-down ja-select-arrow"></i>`;
    }

    if (pageSelectList) {
      pageSelectList.innerHTML = "";
      for (let i = 1; i <= totalPages; i++) {
        const item = document.createElement("div");
        item.className = `ja-select-item ${i === currentPage ? "ja-selected" : ""}`;
        item.setAttribute("data-value", i);
        item.innerHTML = `<span class="ja-select-prefix">&gt;</span> Strona ${i}`;

        item.addEventListener("click", (e) => {
          e.stopPropagation();
          pageSelectList.classList.remove("open");
          pageSelectBtn?.classList.remove("ja-open");
          renderPage(i);
        });

        pageSelectList.appendChild(item);
      }
    }

    if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;
  }

  pageSelectBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = pageSelectList?.classList.toggle("open");
    pageSelectBtn.classList.toggle("ja-open", isOpen);
  });

  document.addEventListener("click", () => {
    pageSelectList?.classList.remove("open");
    pageSelectBtn?.classList.remove("ja-open");
  });

  function filterIcons() {
    const query = (searchInput?.value || "").toLowerCase().trim();

    let filtered = ICONS_DATABASE;
    if (query) {
      filtered = ICONS_DATABASE.filter(
        (item) =>
          item.slug.toLowerCase().includes(query) ||
          item.label.toLowerCase().includes(query),
      );
    }

    currentFilteredList = filtered;
    renderPage(1);
  }

  prevPageBtn?.addEventListener("click", () => {
    if (currentPage > 1) {
      renderPage(currentPage - 1);
    }
  });

  nextPageBtn?.addEventListener("click", () => {
    const totalPages = Math.ceil(currentFilteredList.length / PAGE_SIZE);
    if (currentPage < totalPages) {
      renderPage(currentPage + 1);
    }
  });

  let searchTimeout;
  searchInput?.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(filterIcons, 100);
  });

  if (categorySelectWrap) {
    const items = categorySelectWrap.querySelectorAll(".ja-select-item");
    const btn = categorySelectWrap.querySelector(".ja-select-btn");

    items.forEach((item) => {
      item.addEventListener("click", () => {
        const val = item.getAttribute("data-value");
        if (categoryValueInput) categoryValueInput.value = val;

        items.forEach((i) => i.classList.remove("ja-selected"));
        item.classList.add("ja-selected");

        if (btn) {
          btn.innerHTML = `${item.textContent.replace(">", "").trim()} <i class="fa-solid fa-chevron-down ja-select-arrow"></i>`;
        }

        categorySelectWrap
          .querySelector(".ja-select-list")
          ?.classList.remove("open");

        if (val !== "all") {
          if (searchInput) searchInput.value = val;
        } else {
          if (searchInput) searchInput.value = "";
        }
        filterIcons();
      });
    });

    btn?.addEventListener("click", (e) => {
      e.stopPropagation();
      categorySelectWrap
        .querySelector(".ja-select-list")
        ?.classList.toggle("open");
    });

    document.addEventListener("click", () => {
      categorySelectWrap
        .querySelector(".ja-select-list")
        ?.classList.remove("open");
    });
  }

  // Inicjalizacja Palety Kolorów z TOKENAMI i automatyczną synchronizacją próbników
  function initColorPalette() {
    const swatches = document.querySelectorAll(
      "#color-swatches-container .color-swatch",
    );
    const modeBtns = document.querySelectorAll(
      "#color-mode-tabs .color-mode-btn",
    );
    const custom1 = document.getElementById("custom-color-1");
    const custom2 = document.getElementById("custom-color-2");
    const custom3 = document.getElementById("custom-color-3");
    const resetBtn = document.getElementById("reset-color-btn");

    function updateAllIconColors(colorStyle) {
      window.CURRENT_ICON_COLOR = colorStyle;

      document.querySelectorAll("icon-badge").forEach((badge) => {
        badge.setAttribute("color", colorStyle);
      });
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        modeBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const mode = parseInt(btn.getAttribute("data-mode"), 10);
        window.CURRENT_COLOR_MODE = mode;

        if (custom2)
          custom2.style.display = mode >= 2 ? "inline-block" : "none";
        if (custom3)
          custom3.style.display = mode >= 3 ? "inline-block" : "none";

        updateFromCustomPickers();
      });
    });

    function updateFromCustomPickers() {
      const mode = window.CURRENT_COLOR_MODE || 3;
      let grad;

      if (mode === 1) {
        grad = custom1.value;
      } else if (mode === 2) {
        grad = `linear-gradient(135deg, ${custom1.value}, ${custom2.value})`;
      } else {
        grad = `linear-gradient(135deg, ${custom1.value}, ${custom2.value}, ${custom3.value})`;
      }

      swatches.forEach((s) => s.classList.remove("active"));
      updateAllIconColors(grad);
    }

    swatches.forEach((swatch) => {
      swatch.addEventListener("click", () => {
        swatches.forEach((s) => s.classList.remove("active"));
        swatch.classList.add("active");

        const rawColors = swatch.getAttribute("data-colors");
        const colorsArr = rawColors.split(",");

        const mode = colorsArr.length;
        window.CURRENT_COLOR_MODE = mode;

        modeBtns.forEach((b) => {
          b.classList.toggle(
            "active",
            parseInt(b.getAttribute("data-mode"), 10) === mode,
          );
        });

        if (custom2)
          custom2.style.display = mode >= 2 ? "inline-block" : "none";
        if (custom3)
          custom3.style.display = mode >= 3 ? "inline-block" : "none";

        // Synchronizacja próbników własnych kolorów na panelu
        const hexes = extractHexColors(rawColors);
        if (custom1 && hexes[0]) custom1.value = hexes[0];
        if (custom2 && hexes[1]) custom2.value = hexes[1];
        if (custom3 && hexes[2]) custom3.value = hexes[2];

        const gradStyle = buildGradientString(colorsArr);
        updateAllIconColors(gradStyle);
        HudUI.toast.show(`Zastosowano paletę: ${swatch.title}`, "info");
      });
    });

    custom1?.addEventListener("input", updateFromCustomPickers);
    custom2?.addEventListener("input", updateFromCustomPickers);
    custom3?.addEventListener("input", updateFromCustomPickers);

    resetBtn?.addEventListener("click", () => {
      const defaultColor = "var(--oi-token-white)";
      window.CURRENT_ICON_COLOR = defaultColor;
      window.CURRENT_COLOR_MODE = 1;

      modeBtns.forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-mode") === "1");
      });
      swatches.forEach((s) => s.classList.remove("active"));

      if (custom1) custom1.value = "#ffffff";
      if (custom2) custom2.style.display = "none";
      if (custom3) custom3.style.display = "none";

      updateAllIconColors(defaultColor);
      HudUI.toast.show("Zresetowano kolor do domyślnego tokenu", "success");
    });
  }

  initColorPalette();
  filterIcons();
}

function initActionButtons() {
  const randomBtn = document.getElementById("random-icon-btn");
  randomBtn?.addEventListener("click", () => {
    const randomIndex = Math.floor(Math.random() * ICONS_DATABASE.length);
    const randomItem = ICONS_DATABASE[randomIndex];
    const color = window.CURRENT_ICON_COLOR || "var(--oi-token-white)";
    const htmlCode =
      color === "var(--oi-token-white)" || color === "#ffffff"
        ? `<icon-badge slug="${randomItem.slug}" label="${randomItem.label}"></icon-badge>`
        : `<icon-badge slug="${randomItem.slug}" label="${randomItem.label}" color="${color}"></icon-badge>`;

    HudUI.toast.show(
      `Wylosowano ikonę (${randomIndex + 1}/${ICONS_DATABASE.length}): ${randomItem.label}`,
      "success",
    );

    const previewInner = IS_FILE_PROTOCOL
      ? `<img src="./icons/${randomItem.slug}.svg" style="width:64px; height:64px; filter: brightness(0) invert(1);" alt="${randomItem.label}">`
      : `<div style="
                width: 64px; 
                height: 64px; 
                margin: 0 auto;
                background: ${color};
                -webkit-mask: url('./icons/${randomItem.slug}.svg') no-repeat center / contain;
                mask: url('./icons/${randomItem.slug}.svg') no-repeat center / contain;
            "></div>`;

    HudUI.modal.open({
      type: "success",
      title: "LOSOWA IKONA Z BAZY 3450+",
      heading: `${randomItem.label} [slug: ${randomItem.slug}]`,
      content: `
                <div style="text-align: center; margin: 1rem 0;">
                    <div style="margin-bottom: 0.8rem; display: flex; justify-content: center; min-height: 64px;">
                        ${previewInner}
                    </div>
                    <p style="font-family: var(--oi-font-family); font-size: 0.85rem; color: var(--oi-text-muted);">
                        Pozycja w bazie: <code>#${randomIndex + 1} z ${ICONS_DATABASE.length}</code>
                    </p>
                </div>
            `,
      buttons: [
        { label: "Zamknij", value: false },
        {
          label: "<i class='fa-solid fa-copy'></i> Kopiuj",
          primary: true,
          onClick: ({ close }) => {
            navigator.clipboard.writeText(htmlCode);
            HudUI.toast.show("Skopiowano kod do schowka!", "success");
            close(true);
          },
        },
      ],
    });
  });

  const demoModalBtn = document.getElementById("demo-modal-btn");
  demoModalBtn?.addEventListener("click", async () => {
    HudUI.modal.open({
      type: "info",
      title: "Baza Ikon HUD UI",
      heading: `Pełna Baza ${ICONS_DATABASE.length} Wektorów SVG z Tokenami Design Systemu`,
      message:
        "Wszystkie warianty kolorów i gradientów wykorzystują tokeny CSS :root określone w frameworku HUD UI.",
      content: `
                <p style="color: var(--oi-text-muted); font-size: 0.85rem; margin-top: 0.5rem; line-height: 1.5;">
                    Wprowadź dowolną nazwę w polu wyszukiwania (np. <code>spotify</code>, <code>figma</code>, <code>vlc</code>, <code>discord</code>, <code>adobe</code>) i wybierz wariant tokenu koloru.
                </p>
            `,
      buttons: [{ label: "Zamknij", primary: true, value: true }],
    });
  });

  const copySampleBtn = document.getElementById("copy-sample-code-btn");
  copySampleBtn?.addEventListener("click", () => {
    const col = window.CURRENT_ICON_COLOR || "var(--oi-token-white)";
    const sample = `<icon-badge slug="html5" label="HTML5" color="${col}"></icon-badge>\n<icon-badge slug="react" label="React" color="${col}"></icon-badge>\n<icon-badge slug="python" label="Python" color="${col}"></icon-badge>`;
    navigator.clipboard.writeText(sample);
    HudUI.toast.show(
      "Skopiowano przykładowe znaczniki HTML z tokenem koloru!",
      "success",
    );
  });

  const copyCdnBtn = document.getElementById("copy-cdn-code-btn");
  copyCdnBtn?.addEventListener("click", () => {
    const hex = extractHexColors(window.CURRENT_ICON_COLOR || "")[0] || "#f36c00";
    const sample = `<script src="https://cdn.jsdelivr.net/gh/s-pro-v/icon-data@master/cdn.js"><\/script>\n<i-icon name="react" color="${hex}" size="32"></i-icon>\n<i-icon name="github" color="${hex}" size="24" label="GitHub"></i-icon>`;
    navigator.clipboard.writeText(sample);
    HudUI.toast.show("Skopiowano kod CDN (jsDelivr + i-icon)!", "success");
  });
}

function initNavAndFooter() {
  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelectorAll(".nav-link");

  toggle?.addEventListener("click", () => {
    const isOpen = nav?.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      nav?.classList.remove("open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

document.addEventListener("DOMContentLoaded", () => {
  HudUI.init({ themeKey: "icons-hud-theme" });

  initNavAndFooter();
  initIconBrowser();
  initActionButtons();
});

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll('[draggable="true"]').forEach((el) => {
    el.removeAttribute("draggable");
  });

  document.addEventListener("dragstart", function (e) {
    e.preventDefault();
    return false;
  });

  document.addEventListener("drop", function (e) {
    e.preventDefault();
    return false;
  });

  document.addEventListener("dragover", function (e) {
    e.preventDefault();
    return false;
  });
});
