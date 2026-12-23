(() => {
  "use strict";
  const find = selector => document.querySelector(selector);
  const header = find(".top");
  const toggle = find(".toggle");
  const menu = find("#menu");

  // Sin JavaScript la navegación y los enlaces a los formularios siguen visibles.
  const showMenu = open => {
    header.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  header.classList.add("enhanced");
  toggle.hidden = false;
  toggle.addEventListener("click", () => showMenu(!header.classList.contains("open")));
  document.addEventListener("click", event => {
    if (!toggle.contains(event.target)) showMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && header.classList.contains("open")) {
      showMenu(false);
      toggle.focus();
    }
    if (event.key === "Tab" && !event.shiftKey && event.target === menu.lastElementChild) showMenu(false);
    if (event.key === "Tab" && !event.shiftKey && event.target === toggle && header.classList.contains("open")) {
      event.preventDefault();
      menu.querySelector("a").focus();
    }
  });
  document.addEventListener("focusin", event => {
    if (!header.contains(event.target)) showMenu(false);
  });

  // Los eventos indican interés. La confirmación de cada envío pertenece a Google Forms.
  const metric = find(".measurement");
  const storageKey = "frithurra-medicion";
  let measure = !navigator.globalPrivacyControl;
  try {
    measure = measure && localStorage.getItem(storageKey) !== "off";
    if (!navigator.globalPrivacyControl) {
      metric.hidden = false;
      metric.textContent = measure ? "Desactivar medición" : "Activar medición";
    }
  } catch { metric.hidden = true; }
  metric.addEventListener("click", () => {
    try {
      localStorage.setItem(storageKey, measure ? "off" : "on");
      location.reload();
    } catch { metric.textContent = "Este navegador impide guardar preferencias"; }
  });
  const track = (name, fields) => {
    if (measure && window.gtag) window.gtag("event", name, fields);
  };
  if (measure && location.protocol === "https:") {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", "GT-TNFHJKH7");
    window.gtag("config", "AW-17443608309");
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=GT-TNFHJKH7";
    document.head.append(tag);
  }

  const modal = find("#forms");
  const titles = { encuesta: "Tu opinión sobre FritHurra!", novedades: "Novedades y lanzamiento" };
  document.querySelectorAll("[data-form]").forEach(link => {
    link.addEventListener("click", event => {
      const kind = link.dataset.form;
      track("abrir_formulario", {formulario: kind});
      if (!modal.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const outside = find(".outside");
      outside.href = link.href;
      find("#dialog-title").textContent = titles[kind];
      const frame = document.createElement("iframe");
      frame.title = titles[kind];
      frame.src = link.href + "?embedded=true";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      find(".form-space").replaceChildren(frame);
      modal.showModal();
    });
  });
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      const r = modal.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
    }
  });
  modal.addEventListener("close", () => find(".form-space").replaceChildren());

  document.querySelectorAll("a[data-proposal], .email, .address").forEach(link => {
    link.addEventListener("click", () => track("clic_contacto", {motivo: link.dataset.proposal || "general"}));
  });
  // Construir el destino solo al pulsar, sin exponerlo al pasar el cursor.
  document.querySelectorAll("button[data-chat]").forEach(button => {
    button.addEventListener("click", () => {
      const recipient = ["56", "9", "5864", "4776"].join("");
      const message = button.dataset.chat === "alianzas"
        ? "¡Hola! Me gustaría conversar sobre una propuesta comercial para FritHurra!"
        : "¡Hola! Me gustaría saber más sobre FritHurra!";
      window.open("https://wa.me/" + recipient + "?text=" + encodeURIComponent(message),
        "_blank", "noopener,noreferrer");
      track("clic_contacto", { motivo: "whatsapp_" + button.dataset.chat });
    });
    button.hidden = false;
  });
  const copy = find("#copy");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("hola@frithurra.cl");
        copy.textContent = "¡Correo copiado!";
        track("copiar_correo", {});
      } catch { copy.textContent = "Selecciona y copia el correo de arriba"; }
      setTimeout(() => { copy.textContent = "Copiar correo"; }, 3500);
    });
  }
})();
