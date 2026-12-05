(function () {
  "use strict";

  const endpoint = "https://admin.whatsplaid.com/includes/nubesdk/whatsapp_widget_config.php";
  const widgetId = "whatsplaid-widget";
  const sdkButtonSelector = 'button[class*="_whatsplaid-sdk-widget"]';
  const started = Symbol.for("whatsplaid.nuvemshop.legacy");
  const defaults = { background: "#103D2F", color: "#FFFFFF", iconBackground: "#25D366", iconColor: "#FFFFFF" };
  const iconPath = "M16 .5A15.4 15.4 0 0 0 2.7 23.7L.5 31.5l8-2.1A15.5 15.5 0 1 0 16 .5zm0 28.2a12.8 12.8 0 0 1-6.5-1.8l-.5-.3-4.8 1.3L5.5 23l-.3-.5A12.8 12.8 0 1 1 16 28.7zm7-9.6c-.4-.2-2.3-1.1-2.6-1.2-.4-.1-.6-.2-.9.2-.2.4-1 1.2-1.2 1.4-.2.3-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.7.4-.6c.1-.2.1-.5 0-.7l-1.2-2.8c-.3-.7-.6-.6-.9-.6h-.8c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.6 1.5 3.8c.2.3 2.6 4 6.4 5.6.9.4 1.6.6 2.1.8.9.3 1.7.2 2.4.1.7-.1 2.3-.9 2.6-1.8.3-.9.3-1.7.2-1.8-.1-.2-.3-.3-.7-.5z";

  function textElement(tag, className, value) {
    const element = document.createElement(tag);
    element.className = className;
    if (value) element.textContent = value;
    return element;
  }

  function setWhatsAppLink(link, url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  function mount(widget, texts, url) {
    if (document.getElementById(widgetId)) return;

    const host = document.createElement("div");
    host.id = widgetId;
    const root = host.attachShadow({ mode: "open" });
    const savedSize = Number(widget.size);
    const size = savedSize === 64 ? 50 : Math.max(38, Math.min(96, savedSize || 50));
    const scale = size / 64;

    for (const [key, fallback] of Object.entries(defaults)) {
      const value = widget[key];
      host.style.setProperty("--wp-" + key, typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback);
    }

    const style = document.createElement("style");
    style.textContent = `
      :host { font: 14px/1.4 Arial, sans-serif; }
      :host([hidden]) { display: none !important; }
      .launcher { position: fixed; right: 18px; bottom: 18px; z-index: 1000; display: inline-flex;
        align-items: center; gap: ${12 * scale}px; padding: 0 ${20 * scale}px 0 ${6 * scale}px;
        height: ${size}px; max-width: calc(100vw - 36px); box-sizing: border-box; border-radius: 999px;
        background: var(--wp-background); color: var(--wp-color); box-shadow: 0 4px 12px rgba(0,0,0,.15);
        font: 600 ${18 * scale}px/1.2 Arial, sans-serif; text-decoration: none; }
      .icon { display: grid; place-items: center; flex: 0 0 auto; border-radius: 50%;
        width: ${52 * scale}px; height: ${52 * scale}px; background: var(--wp-iconBackground); color: var(--wp-iconColor); }
      .icon svg { width: ${size * 24 / 50}px; height: ${size * 24 / 50}px; }
      .label { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      dialog { box-sizing: border-box; width: min(86vw, 420px); max-height: calc(100% - 32px); padding: 0;
        border: 0; border-radius: 10px; background: #fff; color: #282828; box-shadow: 0 24px 70px #0004;
        font: 14px/1.4 Arial, sans-serif; overflow-wrap: anywhere; }
      dialog::backdrop { background: #0006; }
      .header { padding: 18px 20px 20px; background: var(--wp-background); color: var(--wp-color); }
      .badge { display: inline-block; border-radius: 999px; border: 1px solid #fff4;
        padding: 5px 14px; background: #fff3; font-weight: 700; }
      h2 { margin: 10px 0 6px; font-size: 20px; line-height: 1.2; }
      p { margin: 0; }
      .body { display: grid; gap: 12px; padding: 20px; }
      .cta, .close { box-sizing: border-box; display: block; border-radius: 10px; padding: 10px 14px;
        text-align: center; font: 700 14px/1.4 Arial, sans-serif; cursor: pointer; text-decoration: none; }
      .cta { background: var(--wp-background); color: var(--wp-color); }
      .close { border: 1px solid #0003; background: #fff; color: #282828; }
    `;

    const launcher = textElement("a", "launcher");
    setWhatsAppLink(launcher, url);
    const icon = textElement("span", "icon");
    icon.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("fill", "currentColor");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", iconPath);
    svg.appendChild(path);
    icon.appendChild(svg);
    const customLabel = typeof widget.buttonLabel === "string" ? widget.buttonLabel.trim() : "";
    const label = (customLabel || texts.badge).toLocaleLowerCase()
      .replace(/^./u, (letter) => letter.toLocaleUpperCase());
    launcher.append(icon, textElement("span", "label", label));
    root.append(style, launcher);

    const dialog = document.createElement("dialog");
    if (typeof dialog.showModal === "function") {
      launcher.setAttribute("aria-haspopup", "dialog");
      dialog.setAttribute("aria-labelledby", "wp-dialog-title");
      dialog.setAttribute("aria-describedby", "wp-dialog-description");
      const header = textElement("header", "header");
      const title = textElement("h2", "", texts.title);
      title.id = "wp-dialog-title";
      const description = textElement("p", "", texts.description);
      description.id = "wp-dialog-description";
      header.append(textElement("span", "badge", texts.badge), title, description);

      const body = textElement("div", "body");
      const cta = textElement("a", "cta", texts.cta);
      setWhatsAppLink(cta, url);
      const close = textElement("button", "close", texts.close);
      close.type = "button";
      close.addEventListener("click", () => dialog.close());
      const message = typeof widget.description === "string" && widget.description.trim() ? widget.description : texts.description;
      body.append(textElement("p", "", message), cta, close);
      dialog.append(header, body);
      root.appendChild(dialog);

      launcher.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        dialog.showModal();
        event.preventDefault();
      });
    }

    // The runtime adds the app prefix to the SDK button's className. A slot or runtime alone does not mean the button rendered.
    function syncVisibility() {
      const sdkButton = Array.from(document.querySelectorAll(sdkButtonSelector)).some((button) =>
        Array.from(button.classList).some((name) => /^app-.+_whatsplaid-sdk-widget$/.test(name))
      );
      if (sdkButton && dialog.open) dialog.close();
      host.hidden = sdkButton;
    }

    syncVisibility();
    document.body.appendChild(host);
    new MutationObserver(syncVisibility).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ["class"],
    });
  }

  async function start() {
    const store = window.LS && window.LS.store;
    const storeId = store ? String(store.id) : "";
    if (!/^[0-9]+$/.test(storeId) || window[started] || document.getElementById(widgetId)) return;
    window[started] = true;

    try {
      const response = await fetch(endpoint + "?store_id=" + encodeURIComponent(storeId), {
        cache: "no-store",
        credentials: "omit",
      });
      if (!response.ok) return;
      const config = await response.json();
      if (!config || config.enabled !== true || String(config.storeId) !== storeId) return;
      const { widget, texts } = config;
      if (!widget || !texts || !["badge", "title", "description", "cta", "close"].every((key) =>
        typeof texts[key] === "string" && texts[key].trim() !== ""
      )) return;
      if (typeof widget.whatsappUrl !== "string" || !/^https:\/\/wa\.me\/[0-9]+(?:\?text=[^\s#]*)?$/.test(widget.whatsappUrl)) return;
      mount(widget, texts, widget.whatsappUrl);
    } catch {
      // A failed configuration request must not affect the rest of the storefront.
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
