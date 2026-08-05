/**
 * Icon Data CDN — drop-in jak Simple Icons / Font Awesome
 *
 * <script src="https://cdn.jsdelivr.net/gh/s-pro-v/icon-data@master/cdn.js"></script>
 * <i-icon name="react" color="#61DAFB" size="32"></i-icon>
 * <i-icon name="github" color="#fff" label="GitHub"></i-icon>
 *
 * Bez JS (sam plik):
 * https://cdn.jsdelivr.net/gh/s-pro-v/icon-data@master/icons/{slug}.svg
 */
(function (global) {
  "use strict";

  var DEFAULT_CDN =
    "https://cdn.jsdelivr.net/gh/s-pro-v/icon-data@master/icons";

  function resolveBase() {
    if (global.ICON_DATA_CDN) return String(global.ICON_DATA_CDN).replace(/\/$/, "");
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].src || "";
      if (/\/cdn\.js(\?|$)/.test(src)) {
        return src.replace(/\/cdn\.js(\?.*)?$/, "/icons");
      }
    }
    return DEFAULT_CDN;
  }

  function iconUrl(slug) {
    return resolveBase() + "/" + encodeURIComponent(slug) + ".svg";
  }

  global.IconDataCDN = {
    base: resolveBase,
    url: iconUrl,
  };

  if (customElements.get("i-icon")) return;

  class IIcon extends HTMLElement {
    static get observedAttributes() {
      return ["name", "slug", "color", "size", "label", "title"];
    }

    connectedCallback() {
      this.render();
    }

    attributeChangedCallback() {
      this.render();
    }

    render() {
      var slug = this.getAttribute("name") || this.getAttribute("slug") || "";
      if (!slug) {
        this.textContent = "";
        return;
      }

      var color = this.getAttribute("color") || "currentColor";
      var size = this.getAttribute("size") || "24";
      var label =
        this.getAttribute("label") ||
        this.getAttribute("title") ||
        slug;
      var url = iconUrl(slug);
      var px = /px$|%$|em$|rem$/.test(size) ? size : size + "px";

      this.style.display = this.getAttribute("label") ? "inline-flex" : "inline-block";
      this.style.alignItems = "center";
      this.style.gap = "0.4em";
      this.style.verticalAlign = "middle";
      this.style.lineHeight = "0";

      var glyph =
        '<span style="' +
        "display:inline-block;" +
        "width:" +
        px +
        ";height:" +
        px +
        ";background:" +
        color +
        ";-webkit-mask:url('" +
        url +
        "') no-repeat center / contain;" +
        "mask:url('" +
        url +
        "') no-repeat center / contain;" +
        '" role="img" aria-label="' +
        label.replace(/"/g, "&quot;") +
        '"></span>';

      var text = this.getAttribute("label")
        ? '<span style="line-height:1.2;color:' +
          color +
          '">' +
          label.replace(/</g, "&lt;") +
          "</span>"
        : "";

      this.innerHTML = glyph + text;
    }
  }

  customElements.define("i-icon", IIcon);
})(typeof window !== "undefined" ? window : globalThis);
