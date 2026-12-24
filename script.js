const body = document.body;
const siteHeader = document.querySelector(".site-header");
const scrollProgress = document.querySelector(".scroll-progress");
const siteNav = document.querySelector(".site-nav");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const navBooking = document.querySelector(".nav-booking");
const navBookingToggle = document.querySelector(".nav-booking-toggle");
const revealItems = document.querySelectorAll("[data-reveal]");
const cursorGlow = document.querySelector(".cursor-glow");
const contactForm = document.querySelector(".contact-form");
const emailSubmit = document.querySelector(".email-submit");
const emailBookingLinks = document.querySelectorAll("[data-email-booking]");
const whatsappBookingLinks = document.querySelectorAll("[data-whatsapp-booking]");
const bookingLinks = document.querySelectorAll("[data-booking-link]");
const formStatus = document.querySelector(".form-status");
const turnstileBox = document.querySelector("[data-turnstile-box]");
const toast = document.querySelector(".toast");
const toastMessage = toast?.querySelector(".toast-message");
const floatingWhatsapp = document.querySelector(".floating-whatsapp");
const backToTop = document.querySelector(".back-to-top");
const serviceButtons = [...document.querySelectorAll("[data-select-service]")];
const extraButtons = [...document.querySelectorAll("[data-select-extra]")];
const estimatorResetButton = document.querySelector("[data-estimator-reset]");
const copyButtons = [...document.querySelectorAll("[data-copy]")];
const faqItems = [...document.querySelectorAll(".faq-item")];
const contactEmail = "dario@noirdetail.pt";
const whatsappNumber = "351925070415";
const bookingRateKey = "noirDetailBookingAttempts";
const maxBookingAttempts = 4;
const bookingWindowMs = 10 * 60 * 1000;
const minFormTimeMs = 2500;
const formStartedAt = Date.now();
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const desktopNavQuery = window.matchMedia("(min-width: 1025px)");
let turnstileWidgetId = null;
let captchaRequired = true;
let backendAvailable = true;
let lockedNavTarget = "";

function getScrollOptions() {
  return { behavior: prefersReducedMotion.matches ? "auto" : "smooth", block: "start" };
}

function updateScrollState() {
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;

  siteHeader?.classList.toggle("is-scrolled", scrollY > 24);
  floatingWhatsapp?.classList.toggle("is-visible", scrollY > 320);
  backToTop?.classList.toggle("is-visible", scrollY > 520);

  if (scrollProgress) {
    scrollProgress.style.transform = `scaleX(${progress})`;
  }
}

updateScrollState();
window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState, { passive: true });

function setActiveNavLink(targetHref) {
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === targetHref);
  });
}

function closeBookingMenu() {
  navBooking?.classList.remove("is-open");
  navBookingToggle?.setAttribute("aria-expanded", "false");
}

function closeMobileNav({ restoreFocus = false } = {}) {
  const wasOpen = body.classList.contains("nav-open");

  body.classList.remove("nav-open");
  navToggle?.setAttribute("aria-expanded", "false");

  if (wasOpen && restoreFocus) {
    navToggle?.focus();
  }
}

function setFormStatus(message = "") {
  if (formStatus) {
    formStatus.textContent = message;
  }
}

let toastTimer = 0;
let toastClearTimer = 0;

function showToast(message) {
  if (!toast || !toastMessage) return;

  window.clearTimeout(toastTimer);
  window.clearTimeout(toastClearTimer);

  toastMessage.textContent = message;
  toast.classList.add("is-visible");

  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toastClearTimer = window.setTimeout(() => {
      toastMessage.textContent = "";
    }, 320);
  }, 2800);
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const item = entry.target;
      const delay = parseFloat(item.style.transitionDelay) || 0;

      item.classList.add("is-visible");
      revealObserver.unobserve(item);

      window.setTimeout(() => {
        item.style.transitionDelay = "";
        item.classList.add("reveal-done");
      }, delay + 700);
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
);

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 55, 420)}ms`;
  revealObserver.observe(item);
});

navToggle?.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  closeBookingMenu();
});

navBookingToggle?.addEventListener("click", (event) => {
  event.stopPropagation();

  const isOpen = navBooking?.classList.toggle("is-open") || false;
  navBookingToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const href = link.getAttribute("href") || "";

    if (href.startsWith("#") && href.length > 1) {
      lockedNavTarget = href;
      setActiveNavLink(href);
    }

    closeMobileNav();
    closeBookingMenu();
  });
});

document.addEventListener("click", (event) => {
  const target = event.target;

  if (!navBooking?.contains(target)) {
    closeBookingMenu();
  }

  if (body.classList.contains("nav-open") && !siteNav?.contains(target) && !navToggle?.contains(target)) {
    closeMobileNav();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  const bookingWasOpen = Boolean(navBooking?.classList.contains("is-open"));

  closeBookingMenu();

  if (body.classList.contains("nav-open")) {
    closeMobileNav({ restoreFocus: true });
  } else if (bookingWasOpen) {
    navBookingToggle?.focus();
  }
});

function handleDesktopNavChange(event) {
  if (event.matches) {
    closeMobileNav();
    closeBookingMenu();
  }
}

if (typeof desktopNavQuery.addEventListener === "function") {
  desktopNavQuery.addEventListener("change", handleDesktopNavChange);
} else if (typeof desktopNavQuery.addListener === "function") {
  desktopNavQuery.addListener(handleDesktopNavChange);
}

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const targetHref = `#${entry.target.id}`;

      if (lockedNavTarget && lockedNavTarget !== targetHref) return;

      lockedNavTarget = "";
      setActiveNavLink(targetHref);
    });
  },
  { threshold: 0, rootMargin: "-40% 0px -55% 0px" }
);

document.querySelectorAll("section[id]").forEach((section) => {
  sectionObserver.observe(section);
});

backToTop?.addEventListener("click", () => {
  const top = document.getElementById("top");

  if (top) {
    top.scrollIntoView(getScrollOptions());
  } else {
    window.scrollTo({ top: 0, behavior: getScrollOptions().behavior });
  }
});

faqItems.forEach((item) => {
  const trigger = item.querySelector(".faq-trigger");

  trigger?.addEventListener("click", () => {
    const isOpen = item.classList.toggle("is-open");
    trigger.setAttribute("aria-expanded", String(isOpen));
  });
});

let glowX = window.innerWidth / 2;
let glowY = window.innerHeight / 2;
let targetX = glowX;
let targetY = glowY;

function moveGlow() {
  glowX += (targetX - glowX) * 0.12;
  glowY += (targetY - glowY) * 0.12;

  if (cursorGlow) {
    cursorGlow.style.left = `${glowX}px`;
    cursorGlow.style.top = `${glowY}px`;
  }

  requestAnimationFrame(moveGlow);
}

if (cursorGlow && !prefersReducedMotion.matches) {
  window.addEventListener("pointermove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
  });

  moveGlow();
} else if (cursorGlow) {
  cursorGlow.remove();
}

/* Interação de estúdio no Hero (spotlight + tilt 3D / parallax subtil) */

const heroSection = document.getElementById("inicio");
const heroStage = heroSection?.querySelector(".hero-stage");
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

if (heroSection && heroStage && finePointerQuery.matches && !prefersReducedMotion.matches) {
  let currentTiltX = 0;
  let currentTiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let currentShiftX = 0;
  let currentShiftY = 0;
  let targetShiftX = 0;
  let targetShiftY = 0;
  let heroRafId = 0;

  function renderHeroMotion() {
    currentTiltX += (targetTiltX - currentTiltX) * 0.1;
    currentTiltY += (targetTiltY - currentTiltY) * 0.1;
    currentShiftX += (targetShiftX - currentShiftX) * 0.1;
    currentShiftY += (targetShiftY - currentShiftY) * 0.1;

    const settled =
      Math.abs(targetTiltX - currentTiltX) < 0.01 &&
      Math.abs(targetTiltY - currentTiltY) < 0.01 &&
      Math.abs(targetShiftX - currentShiftX) < 0.02 &&
      Math.abs(targetShiftY - currentShiftY) < 0.02;

    if (settled) {
      currentTiltX = targetTiltX;
      currentTiltY = targetTiltY;
      currentShiftX = targetShiftX;
      currentShiftY = targetShiftY;
    }

    heroStage.style.setProperty("--tilt-x", `${currentTiltX.toFixed(3)}deg`);
    heroStage.style.setProperty("--tilt-y", `${currentTiltY.toFixed(3)}deg`);
    heroStage.style.setProperty("--shift-x", `${currentShiftX.toFixed(2)}px`);
    heroStage.style.setProperty("--shift-y", `${currentShiftY.toFixed(2)}px`);
    heroStage.style.setProperty("--bg-shift-x", `${(-currentShiftX * 0.72).toFixed(2)}px`);
    heroStage.style.setProperty("--bg-shift-y", `${(-currentShiftY * 0.72).toFixed(2)}px`);

    if (settled) {
      heroRafId = 0;
      return;
    }

    heroRafId = requestAnimationFrame(renderHeroMotion);
  }

  function scheduleHeroMotion() {
    if (!heroRafId) {
      heroRafId = requestAnimationFrame(renderHeroMotion);
    }
  }

  heroSection.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;

      const heroRect = heroSection.getBoundingClientRect();
      const stageRect = heroStage.getBoundingClientRect();

      const heroX = ((event.clientX - heroRect.left) / heroRect.width) * 100;
      const heroY = ((event.clientY - heroRect.top) / heroRect.height) * 100;
      heroSection.style.setProperty("--mx", `${heroX.toFixed(2)}%`);
      heroSection.style.setProperty("--my", `${heroY.toFixed(2)}%`);
      heroSection.style.setProperty("--hero-spot", "1");

      const stageX = ((event.clientX - stageRect.left) / stageRect.width) * 100;
      const stageY = ((event.clientY - stageRect.top) / stageRect.height) * 100;
      heroStage.style.setProperty("--stage-mx", `${stageX.toFixed(2)}%`);
      heroStage.style.setProperty("--stage-my", `${stageY.toFixed(2)}%`);

      const normX = Math.max(-1, Math.min(1, ((event.clientX - stageRect.left) / stageRect.width - 0.5) * 2));
      const normY = Math.max(-1, Math.min(1, ((event.clientY - stageRect.top) / stageRect.height - 0.5) * 2));

      targetTiltY = normX * 3.5;
      targetTiltX = -normY * 3.2;
      targetShiftX = normX * 7;
      targetShiftY = normY * 5;

      body.classList.add("hero-spotlight-active");
      scheduleHeroMotion();
    },
    { passive: true }
  );

  heroSection.addEventListener("pointerleave", () => {
    heroSection.style.setProperty("--hero-spot", "0");
    targetTiltX = 0;
    targetTiltY = 0;
    targetShiftX = 0;
    targetShiftY = 0;
    body.classList.remove("hero-spotlight-active");
    scheduleHeroMotion();
  });
} else if (heroStage) {
  heroStage.addEventListener("click", () => {
    heroStage.classList.toggle("is-moto");
  });
}

/* Copiar contactos */

function legacyCopy(text) {
  let helper = null;

  try {
    helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.setAttribute("aria-hidden", "true");
    helper.style.position = "fixed";
    helper.style.top = "0";
    helper.style.left = "-9999px";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    helper.setSelectionRange(0, text.length);

    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    helper?.remove();
  }
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // API indisponível ou recusada: tenta o método legado.
  }

  return legacyCopy(text);
}

copyButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const text = button.dataset.copy || "";

    if (!text) return;

    const copied = await copyText(text);

    if (!copied) {
      showToast("Não foi possível copiar. Seleciona e copia manualmente.");
      return;
    }

    button.classList.add("is-copied");
    window.setTimeout(() => button.classList.remove("is-copied"), 1800);
    showToast(button.dataset.copyToast || "Copiado");
  });
});

/* Seletor rápido + estimativa de valor e duração */

function getFormInputs(selector) {
  return contactForm ? [...contactForm.querySelectorAll(selector)] : [];
}

const vehicleInputs = getFormInputs('input[name="vehicle-type"]');
const serviceInputs = getFormInputs('input[name="service-pick"]');
const extraInputs = getFormInputs('input[name="extra"]');
const timeSlotInputs = getFormInputs('input[name="timeSlot"]');
const messageField = contactForm?.querySelector('textarea[name="message"]') || null;
const summaryText = document.querySelector("[data-summary-text]");
const summaryEstimate = document.querySelector("[data-summary-estimate]");
const summaryDuration = document.querySelector("[data-summary-duration]");
const summaryNote = document.querySelector(".summary-note");
const defaultMessage = messageField?.defaultValue.trim() || "Quero marcar um serviço noir detail.";
const defaultSummaryNote = summaryNote?.textContent || "";
let lastGeneratedMessage = defaultMessage;

function getBookingSelection() {
  const vehicleInput = vehicleInputs.find((input) => input.checked) || vehicleInputs[0] || null;
  const serviceInput = serviceInputs.find((input) => input.checked) || null;

  const vehicle = vehicleInput
    ? {
        id: vehicleInput.value,
        label: vehicleInput.dataset.label || "Automóvel",
        adjust: Number(vehicleInput.dataset.adjust) || 0,
        durationAdjust: Number(vehicleInput.dataset.durationAdjust) || 0,
        from: Number(vehicleInput.dataset.from) || 0,
        phrase: vehicleInput.dataset.phrase || "o meu automóvel",
      }
    : { id: "auto", label: "Automóvel", adjust: 0, durationAdjust: 0, from: 0, phrase: "o meu automóvel" };

  const hasPrice = Boolean(serviceInput && serviceInput.dataset.price);
  const hasDuration = Boolean(serviceInput && serviceInput.dataset.duration);
  const service = serviceInput
    ? {
        id: serviceInput.value,
        label: serviceInput.dataset.label || "Outro / A combinar",
        price: hasPrice ? Number(serviceInput.dataset.price) : null,
        duration: hasDuration ? Number(serviceInput.dataset.duration) : null,
        phrase: serviceInput.dataset.phrase || "um serviço noir detail",
      }
    : { id: "outro", label: "Outro / A combinar", price: null, duration: null, phrase: "um serviço noir detail" };

  const extras = extraInputs
    .filter((input) => input.checked)
    .map((input) => ({
      id: input.value,
      label: input.dataset.label || "",
      price: Number(input.dataset.price) || 0,
      duration: Number(input.dataset.duration) || 0,
      phrase: input.dataset.phrase || "",
    }));

  return { vehicle, service, extras };
}

function getEstimateText({ vehicle, service, extras }) {
  if (service.price === null) {
    return vehicle.from ? `desde ${vehicle.from}€` : "A combinar";
  }

  const extrasTotal = extras.reduce((sum, extra) => sum + extra.price, 0);

  return `~${service.price + vehicle.adjust + extrasTotal}€`;
}

function formatDuration(totalMinutes) {
  if (totalMinutes === null) return "A confirmar";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `~${minutes} min`;
  if (minutes === 0) return `~${hours}h`;

  return `~${hours}h${String(minutes).padStart(2, "0")}`;
}

function getDurationText({ vehicle, service, extras }) {
  if (service.duration === null) {
    return "A confirmar";
  }

  const extrasDuration = extras.reduce((sum, extra) => sum + extra.duration, 0);
  const totalMinutes = service.duration + vehicle.durationAdjust + extrasDuration;

  return formatDuration(totalMinutes);
}

function getServicePayload(service) {
  return service.price === null ? service.label : `${service.label} (${service.price}€)`;
}

function getExtrasPayload(extras) {
  return extras.map((extra) => `${extra.label} (+${extra.price}€)`).join(", ");
}

function getBookingPayload() {
  const selection = getBookingSelection();

  return {
    vehicle: selection.vehicle.label,
    service: getServicePayload(selection.service),
    extras: getExtrasPayload(selection.extras),
    estimate: getEstimateText(selection),
    duration: getDurationText(selection),
  };
}

function buildSuggestedMessage({ vehicle, service, extras }) {
  if (vehicle.id === "auto" && service.id === "outro" && extras.length === 0) {
    return defaultMessage;
  }

  const extrasPhrase = extras.length ? ` com ${extras.map((extra) => extra.phrase).join(" e ")}` : "";

  return `Quero marcar ${service.phrase} para ${vehicle.phrase}${extrasPhrase}.`;
}

function syncMessageField(selection) {
  if (!messageField) return;

  const current = messageField.value.trim();

  // Só substitui o texto se o cliente ainda não o personalizou.
  if (current !== "" && current !== defaultMessage && current !== lastGeneratedMessage) return;

  const next = buildSuggestedMessage(selection);

  messageField.value = next;
  lastGeneratedMessage = next;
}

function renderBookingSummary(selection) {
  const { vehicle, service, extras } = selection;
  const serviceParts = [service.label, ...extras.map((extra) => extra.label)];

  if (summaryText) {
    summaryText.textContent = `${vehicle.label} · ${serviceParts.join(" + ")}`;
  }

  if (summaryEstimate) {
    summaryEstimate.textContent = getEstimateText(selection);
  }

  if (summaryDuration) {
    summaryDuration.textContent = getDurationText(selection);
  }

  if (summaryNote) {
    const isMotoInterior = vehicle.id === "moto" && service.id === "interior";

    summaryNote.classList.toggle("is-warning", isMotoInterior);

    if (isMotoInterior) {
      summaryNote.textContent =
        "Motociclo selecionado — o serviço Interior aplica-se a automóveis; escolhe Exterior, Pack ou Outro.";
    } else if (vehicle.id === "moto") {
      summaryNote.textContent = `Motociclo sob avaliação (desde ${vehicle.from}€) · Valor e tempo indicativos — confirmados na marcação`;
    } else {
      summaryNote.textContent = defaultSummaryNote;
    }
  }
}

function syncServiceCards(selection) {
  const selectedExtraIds = new Set(selection.extras.map((extra) => extra.id));

  serviceButtons.forEach((button) => {
    const isSelected = button.dataset.serviceId === selection.service.id;
    const textEl = button.querySelector(".btn-select-text");

    button.setAttribute("aria-pressed", String(isSelected));
    button.closest(".price-card")?.classList.toggle("is-selected", isSelected);

    if (textEl) {
      textEl.textContent = isSelected
        ? button.dataset.labelActive || "Serviço selecionado"
        : button.dataset.labelDefault || "Selecionar serviço";
    }
  });

  extraButtons.forEach((button) => {
    const extraId = button.dataset.selectExtra || "";
    const isActive = selectedExtraIds.has(extraId);
    const labelEl = button.querySelector(".service-action-label");

    button.setAttribute("aria-pressed", String(isActive));

    if (labelEl) {
      labelEl.textContent = isActive
        ? button.dataset.labelActive || "Extra adicionado"
        : button.dataset.labelDefault || "Adicionar extra";
    }
  });
}

function updateBooking() {
  const selection = getBookingSelection();

  renderBookingSummary(selection);
  syncMessageField(selection);
  syncServiceCards(selection);
}

function resetEstimatorSelection() {
  const autoVehicle = vehicleInputs.find((input) => input.value === "auto");
  const defaultService = serviceInputs.find((input) => input.value === "outro");
  const defaultTimeSlot = timeSlotInputs.find((input) => input.value === "Flexível") || timeSlotInputs[0] || null;

  if (autoVehicle) autoVehicle.checked = true;
  if (defaultService) defaultService.checked = true;

  extraInputs.forEach((input) => {
    input.checked = false;
  });

  if (defaultTimeSlot) {
    defaultTimeSlot.checked = true;
  }

  updateBooking();
  showToast("Seleção reposta");
}

contactForm?.addEventListener("change", (event) => {
  if (
    event.target instanceof HTMLInputElement &&
    event.target.matches('[name="vehicle-type"], [name="service-pick"], [name="extra"], [name="timeSlot"]')
  ) {
    updateBooking();
  }
});

contactForm?.addEventListener("reset", () => {
  window.setTimeout(updateBooking, 0);
});

estimatorResetButton?.addEventListener("click", resetEstimatorSelection);

window.addEventListener("pageshow", updateBooking);

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const serviceId = button.dataset.serviceId;
    const input = serviceInputs.find((option) => option.value === serviceId);

    if (!input) return;

    input.checked = true;
    updateBooking();

    showToast(button.dataset.toast || `${input.dataset.label || "Serviço"} selecionado no formulário`);
  });
});

extraButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const extraId = button.dataset.selectExtra;
    const input = extraInputs.find((option) => option.value === extraId);

    if (!input) return;

    input.checked = !input.checked;
    updateBooking();

    const label = input.dataset.label || "Extra";
    showToast(input.checked ? `${label} adicionado à marcação` : `${label} removido da marcação`);
  });
});

updateBooking();

/* Formulário de contacto */

function getFormElementValue(name) {
  if (!contactForm) return "";

  const element = contactForm.elements.namedItem(name);

  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    return String(element.value || "").trim();
  }

  const data = new FormData(contactForm);
  return String(data.get(name) || "").trim();
}

function getContactData(action = "whatsapp") {
  return {
    action,
    name: getFormElementValue("name"),
    contact: getFormElementValue("contact"),
    vehicleModel: getFormElementValue("vehicleModel"),
    location: getFormElementValue("location"),
    timeSlot: getFormElementValue("timeSlot"),
    message: getFormElementValue("message"),
    website: getFormElementValue("website"),
    ...getBookingPayload(),
    turnstileToken: typeof turnstile !== "undefined" && turnstileWidgetId !== null ? turnstile.getResponse(turnstileWidgetId) : "",
  };
}

function buildSubmissionBody(action) {
  const data = getContactData(action);
  const params = new URLSearchParams();

  params.set("action", data.action);
  params.set("name", data.name);
  params.set("contact", data.contact);
  params.set("vehicleModel", data.vehicleModel);
  params.set("location", data.location);
  params.set("timeSlot", data.timeSlot);
  params.set("message", data.message);
  params.set("website", data.website);
  params.set("vehicle", data.vehicle);
  params.set("service", data.service);
  params.set("extras", data.extras);
  params.set("estimate", data.estimate);
  params.set("duration", data.duration);
  params.set("turnstileToken", data.turnstileToken);

  return params;
}

function getContactText() {
  const { name, contact, vehicleModel, location, timeSlot, message, vehicle, service, extras, estimate, duration } =
    getContactData();

  return [
    "Olá Noir Detail, quero marcar um serviço.",
    name ? `Nome: ${name}` : "",
    contact ? `Contacto: ${contact}` : "",
    vehicle ? `Viatura: ${vehicle}` : "",
    vehicleModel ? `Marca / Modelo: ${vehicleModel}` : "",
    location ? `Localidade / Zona: ${location}` : "",
    timeSlot ? `Preferência de horário: ${timeSlot}` : "",
    service ? `Serviço: ${service}` : "",
    extras ? `Extras: ${extras}` : "",
    estimate ? `Estimativa indicativa: ${estimate} (sujeita a confirmação)` : "",
    duration ? `Tempo estimado: ${duration}` : "",
    message ? `Mensagem: ${message}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function getWhatsAppLink(body = "Olá Noir Detail, quero marcar um serviço.") {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(body)}`;
}

function getMailLink(body = "Olá Noir Detail, quero marcar um serviço.") {
  const subject = "Marcação Noir Detail";

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function getRecentBookingAttempts() {
  try {
    const attempts = JSON.parse(localStorage.getItem(bookingRateKey) || "[]");
    const now = Date.now();

    return attempts.filter((time) => now - Number(time) < bookingWindowMs);
  } catch {
    return [];
  }
}

function canStartBooking() {
  const attempts = getRecentBookingAttempts();

  if (attempts.length >= maxBookingAttempts) {
    setFormStatus("Demasiadas tentativas seguidas. Tenta novamente dentro de alguns minutos.");
    return false;
  }

  attempts.push(Date.now());

  try {
    localStorage.setItem(bookingRateKey, JSON.stringify(attempts));
  } catch {
    return true;
  }

  setFormStatus("");

  return true;
}

function passesBotChecks() {
  const data = getContactData();

  if (data.website) {
    setFormStatus("Não foi possível enviar a marcação.");
    return false;
  }

  if (Date.now() - formStartedAt < minFormTimeMs) {
    setFormStatus("Aguarda um momento antes de enviar a marcação.");
    return false;
  }

  if (captchaRequired && !data.turnstileToken) {
    setFormStatus("Confirma que não és um bot antes de enviar.");
    return false;
  }

  return true;
}

emailBookingLinks.forEach((link) => {
  link.setAttribute("href", getMailLink());
});

whatsappBookingLinks.forEach((link) => {
  link.setAttribute("href", getWhatsAppLink());
});

function setFormLoading(isLoading) {
  contactForm?.querySelectorAll("button, input, textarea").forEach((item) => {
    item.disabled = isLoading;
  });
}

function resetCaptcha() {
  if (typeof turnstile !== "undefined" && turnstileWidgetId !== null) {
    turnstile.reset(turnstileWidgetId);
  }
}

async function setupTurnstile() {
  if (!turnstileBox) return;

  // Aberto diretamente via file://: não existe backend, usa o modo de fallback.
  if (window.location.protocol === "file:") {
    backendAvailable = false;
    captchaRequired = false;
    turnstileBox.hidden = true;
    setFormStatus("");
    return;
  }

  turnstileBox.hidden = true;
  setFormStatus("A carregar proteção anti-spam...");

  try {
    const response = await fetch("/api/config", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Config request failed: ${response.status}`);
    }

    const config = await response.json();

    captchaRequired = Boolean(config.captchaRequired);

    if (!config.captchaRequired) {
      captchaRequired = false;
      turnstileBox.hidden = true;
      setFormStatus("");
      return;
    }

    if (!config.turnstileSiteKey) {
      turnstileBox.hidden = true;
      setFormStatus(
        "O CAPTCHA não está configurado no servidor. Define TURNSTILE_SITE_KEY e TURNSTILE_SECRET_KEY e reinicia o servidor."
      );
      return;
    }

    const waitForTurnstile = new Promise((resolve, reject) => {
      const deadline = Date.now() + 12000;

      const check = () => {
        if (typeof window.turnstile !== "undefined") {
          return resolve();
        }

        if (Date.now() > deadline) {
          return reject(new Error("Turnstile script did not load."));
        }

        window.setTimeout(check, 120);
      };

      check();
    });

    await waitForTurnstile();

    turnstileBox.hidden = false;
    setFormStatus("");

    turnstileWidgetId = turnstile.render(turnstileBox, {
      sitekey: config.turnstileSiteKey,
      theme: "dark",
    });
  } catch (error) {
    backendAvailable = false;
    captchaRequired = false;
    turnstileBox.hidden = true;
    console.warn("Backend indisponível, a usar o modo de fallback:", error);
    setFormStatus("");
  }
}

async function submitBooking(action) {
  if (!contactForm?.reportValidity()) return;

  if (!passesBotChecks() || !canStartBooking()) return;

  if (!backendAvailable) {
    const fallbackUrl = action === "email" ? getMailLink(getContactText()) : getWhatsAppLink(getContactText());
    window.open(fallbackUrl, "_blank", "noopener");
    setFormStatus(action === "email" ? "A abrir o cliente de email..." : "A abrir o WhatsApp...");
    return;
  }

  setFormLoading(true);
  setFormStatus("A enviar marcação...");

  try {
    const body = buildSubmissionBody(action);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: body.toString(),
    });

    let result = {};

    try {
      result = await response.json();
    } catch {
      result = {};
    }

    if (!response.ok) {
      setFormStatus(result.error || "Não foi possível enviar a marcação.");
      resetCaptcha();
      return;
    }

    if (result.redirectUrl) {
      if (result.redirectUrl.startsWith("mailto:")) {
        window.location.href = result.redirectUrl;
      } else {
        window.open(result.redirectUrl, "_blank", "noopener");
      }

      setFormStatus(
        action === "email"
          ? "Marcação validada. O teu cliente de email vai abrir agora."
          : "Marcação validada. O WhatsApp vai abrir numa nova janela."
      );
      resetCaptcha();
    } else {
      setFormStatus(result.message || "Mensagem enviada com sucesso.");
      contactForm.reset();
      resetCaptcha();
    }
  } catch {
    setFormStatus("Não foi possível ligar ao servidor. Tenta novamente.");
    resetCaptcha();
  } finally {
    setFormLoading(false);
  }
}

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  submitBooking("whatsapp");
});

emailSubmit?.addEventListener("click", () => {
  submitBooking("email");
});

bookingLinks.forEach((link) => {
  if (link.classList.contains("email-submit")) return;

  link.addEventListener("click", (event) => {
    if (!canStartBooking()) {
      event.preventDefault();
    }
  });
});

setupTurnstile();
