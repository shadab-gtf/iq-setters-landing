const featureGroups = {
  lead: [
    ["Auto Lead Capturing", "Leads are captured the moment they enquire, with no manual entry.", "zap"],
    ["Google Sheet & Multi-Channel", "Pull leads from Google Sheets and every channel into one pipeline.", "layers"],
    ["Unlimited Leads & API", "No caps on leads, plus open API connectivity.", "infinity"],
    ["Facebook CAPI Setup", "Conversion API configured for sharper ad tracking.", "facebook"],
    ["Google Ads Enhanced Conversion", "Feed real conversions back to Google Ads.", "googleads"],
    ["Project / Inventory Micro Sites", "Launch focused micro sites for each project.", "globe"],
    ["Auto Lead Distribution", "New leads are assigned automatically using your rules.", "workflow"],
    ["Round Robin Method", "Share leads evenly so every agent gets a fair turn.", "refresh-cw"],
    ["Project-wise Distribution", "Route leads to the team handling that project.", "building-2"],
  ],
  distribution: [
    ["Auto Lead Distribution", "Assign new leads automatically using your team’s rules.", "workflow"],
    ["Round Robin Method", "Share leads evenly so every agent gets a fair turn.", "refresh-cw"],
    ["Project-wise Distribution", "Route leads to the team handling that project.", "building-2"],
    ["Instant Assignment", "Send an enquiry to the right sales executive as it arrives.", "user-check"],
    ["Idle Lead Transfer", "Move idle leads to the next active user automatically.", "repeat"],
    ["Duplicate Removal", "Keep duplicate enquiries out of your shared pipeline.", "copy-x"],
  ],
  crm: [
    ["One Lead Pipeline", "Keep enquiries from every source together in one place.", "git-merge"],
    ["Follow-up Reminders", "Help your team stay on top of the next conversation.", "bell"],
    ["WhatsApp Templates", "Keep lead conversations moving with follow-up templates.", "message-circle"],
    ["Project Matching", "Suggest suitable projects using a lead’s budget.", "building-2"],
    ["Lead History", "Review calls and follow-up activity for each lead.", "history"],
    ["Unlimited Leads", "Manage your incoming leads without a platform cap.", "infinity"],
  ],
  field: [
    ["Live User Tracking", "See where your field team is during the workday.", "map-pin"],
    ["Geo Fencing", "Verify site visits and attendance at the right location.", "crosshair"],
    ["Check-ins & Check-outs", "Record multiple daily field updates for each user.", "clock"],
    ["Attendance & Leave", "Manage team attendance and leave from one place.", "calendar-check"],
    ["Biometric Integration", "Connect attendance workflows with biometric machines.", "fingerprint"],
    ["Mobile App & Web Portal", "Give your team mobile and browser access.", "smartphone"],
  ],
  insights: [
    ["Call Recording & Voice Notes", "Keep recordings and voice notes attached to leads.", "mic"],
    ["Lead Scoring", "Highlight leads most likely to buy.", "target"],
    ["Call Statistics", "Review call activity and summaries by team member.", "chart-column"],
    ["AI Reports", "Get a clearer view of team and campaign performance.", "sparkles"],
    ["Custom Form Reports", "Review incoming information through custom reports.", "clipboard-list"],
    ["Campaign Conversion Data", "Feed conversion data back to your ad platforms.", "trending-up"],
  ],
  teams: [
    ["Live Team View", "See where your team is and review field activity.", "users"],
    ["Multi-device Control", "See and manage each active team device.", "monitor-smartphone"],
    ["Round Robin Assignment", "Share incoming leads evenly across your team.", "refresh-cw"],
    ["Attendance Overview", "Review check-ins, check-outs and attendance.", "calendar-check"],
    ["Agent Call Statistics", "See call activity and summaries for each user.", "phone-call"],
    ["Project-wise Teams", "Route project enquiries to the team handling them.", "building-2"],
  ],
};

// Lays out the sections below the screen in small steps, instead of the whole page in one long task.
const pageReady = (async () => {
  const sections = document.querySelectorAll("main > section:not(.hero)");
  // Opened with a link like /#contact: lay everything out now, so the page lands on the right spot.
  const linked = window.location.hash && document.getElementById(window.location.hash.slice(1));
  if (linked) {
    sections.forEach((section) => section.classList.add("is-laid-out"));
    linked.scrollIntoView({ behavior: "instant" });
  }
  if (document.readyState !== "complete") await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  for (const section of sections) {
    await new Promise((resolve) => setTimeout(resolve));
    section.classList.add("is-laid-out");
    section.getBoundingClientRect();
  }
})();

const featureGrid = document.querySelector("#feature-grid");
const featureTabs = [...document.querySelectorAll(".feature-tab")];

function renderFeatures(category) {
  const features = featureGroups[category];
  if (!featureGrid || !features) return;

  featureGrid.classList.add("is-switched");
  featureGrid.innerHTML = features.map(([title, description, icon], index) => `
    <article class="feature-card">
      <span class="feature-symbol" aria-hidden="true"><svg class="icon"><use href="#i-${icon}"/></svg></span>
      <small>${String(index + 1).padStart(2, "0")}</small>
      <h3>${title}</h3>
      <p>${description}</p>
    </article>
  `).join("");
}

// On small screens the tabs scroll sideways: keep the active tab centred so its neighbours stay visible.
const tabList = document.querySelector(".feature-tabs");
const tabScroller = document.querySelector(".tabs-scroller");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function slideTabs(distance) {
  tabList?.scrollBy({ left: distance, behavior: reducedMotion.matches ? "auto" : "smooth" });
}

function centreTab(tab) {
  if (!tabList) return;
  const list = tabList.getBoundingClientRect();
  const item = tab.getBoundingClientRect();
  slideTabs(item.left + item.width / 2 - (list.left + list.width / 2));
}

function updateTabHints() {
  if (!tabList || !tabScroller) return;
  const remaining = tabList.scrollWidth - tabList.clientWidth - tabList.scrollLeft;
  tabScroller.classList.toggle("can-prev", tabList.scrollLeft > 8);
  tabScroller.classList.toggle("can-next", remaining > 8);
}

if (tabList) {
  tabList.addEventListener("scroll", updateTabHints, { passive: true });
  new ResizeObserver(updateTabHints).observe(tabList);
  document.querySelector(".tabs-prev")?.addEventListener("click", () => slideTabs(-tabList.clientWidth * 0.6));
  document.querySelector(".tabs-next")?.addEventListener("click", () => slideTabs(tabList.clientWidth * 0.6));
}

featureTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    featureTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    featureGrid?.setAttribute("aria-labelledby", tab.id);
    renderFeatures(tab.dataset.category);
    centreTab(tab);
  });

  tab.addEventListener("keydown", (event) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? featureTabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : featureTabs.length - 1)) % featureTabs.length;
    featureTabs[nextIndex].focus({ preventScroll: true });
    featureTabs[nextIndex].click();
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function setMenuOpen(isOpen) {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  primaryNav.classList.toggle("is-open", isOpen);
}

menuToggle?.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

primaryNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

// ---------- Demo request forms ----------
// Paste the URL that receives demo requests here (CRM webhook, Formspree, your own API).
// It gets a POST with: name, phone, email, company, team-size.
const FORM_ENDPOINT = "";
const THANK_YOU_PAGE = "thank-you.html";
const POPUP_DELAY = 5000;
const CALL_US = "call +91 8929406040 to book your demo.";

const isLocalPreview = ["", "localhost", "127.0.0.1"].includes(window.location.hostname);
const contactForm = document.querySelector("#demo-form");
const popup = document.querySelector("#demo-popup");

// The popup uses a copy of the contact form, with its own ids so the labels still match.
if (contactForm && popup) {
  const popupForm = contactForm.cloneNode(true);
  popupForm.id = "popup-form";
  popupForm.querySelectorAll("[id]").forEach((element) => { element.id = `popup-${element.id}`; });
  popupForm.querySelectorAll("label").forEach((label) => { label.htmlFor = `popup-${label.htmlFor}`; });
  popup.append(popupForm);
}

const hasInput = (form) => [...form.elements].some((field) => field.matches("input, select") && field.value);

// ---------- Validation ----------
// Accepts 98765 43210, 098765-43210 and +91 98765 43210. Returns the 10 digits.
const mobileDigits = (value) => value.replace(/[\s().-]/g, "").replace(/^(?:\+91|0091|91(?=\d{10}$)|0(?=\d{10}$))/, "");

// Each check returns an error message, or "" when the value is fine.
const validators = {
  name(value) {
    if (!value) return "Enter your name.";
    if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(value)) return "Use letters only in your name.";
    if ((value.match(/\p{L}/gu) || []).length < 2) return "Enter your full name.";
    return "";
  },
  phone(value) {
    if (!value) return "Enter your phone number.";
    const digits = mobileDigits(value);
    if (/\D/.test(digits)) return "Use digits only in your phone number.";
    if (digits.length !== 10) return "Enter a 10-digit mobile number.";
    if (!/^[6-9]/.test(digits) || /^(\d)\1{9}$/.test(digits)) return "Enter a valid Indian mobile number.";
    return "";
  },
  email(value) {
    if (!value) return "Enter your work email.";
    const valid = /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i.test(value);
    return valid ? "" : "Enter a valid email, like name@company.com.";
  },
  company(value) {
    if (!value) return "Enter your company name.";
    if (!/\p{L}/u.test(value) || (value.match(/[\p{L}\p{N}]/gu) || []).length < 2) return "Enter a valid company name.";
    if (/[<>{}[\]\\^~|]/.test(value)) return "Remove special characters from the company name.";
    return "";
  },
  "team-size": (value) => (value ? "" : "Select your team size."),
};

function validateField(field) {
  const message = validators[field.name](field.value.trim().replace(/\s+/g, " "));
  const error = document.getElementById(`${field.id}-error`);
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  return !message;
}

function setUpValidation(form) {
  form.noValidate = true;
  [...form.elements].filter((field) => validators[field.name]).forEach((field) => {
    const error = document.createElement("p");
    error.className = "field-error";
    error.id = `${field.id}-error`;
    error.hidden = true;
    field.after(error);
    field.setAttribute("aria-describedby", error.id);

    // Check on leaving a filled field, then update as the visitor corrects it. Skipped when moving to
    // a button, so an appearing message can't shift the button away from the click.
    field.addEventListener("blur", (event) => {
      if (field.value.trim() && !event.relatedTarget?.closest("button")) validateField(field);
    });
    field.addEventListener(field.matches("select") ? "change" : "input", () => {
      if (field.hasAttribute("aria-invalid")) validateField(field);
    });
  });
}

async function submitDemoRequest(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = form.querySelector(".form-status");
  const button = form.querySelector("[type=submit]");
  if (button.disabled) return;

  status.textContent = "";
  const invalid = [...form.elements].filter((field) => validators[field.name] && !validateField(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }

  if (!FORM_ENDPOINT) {
    // Never thank a real visitor for a request that was not sent anywhere.
    if (isLocalPreview) window.location.assign(THANK_YOU_PAGE);
    else status.textContent = `Demo requests are not connected yet. Please ${CALL_US}`;
    return;
  }

  button.disabled = true;
  status.textContent = "Sending your request…";
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });
    if (!response.ok) throw new Error(`Form endpoint returned ${response.status}`);
    form.reset();
    status.textContent = "";
    window.location.assign(THANK_YOU_PAGE);
  } catch (error) {
    console.error(error);
    status.textContent = `We couldn’t send your request. Try again, or ${CALL_US}`;
  } finally {
    button.disabled = false;
  }
}

document.querySelectorAll(".demo-form").forEach((form) => {
  setUpValidation(form);
  form.addEventListener("submit", submitDemoRequest);
});

if (popup) {
  popup.querySelector(".popup-close").addEventListener("click", () => popup.close());

  // Only the close icon closes the popup: clicks outside do nothing, and Escape is ignored.
  popup.addEventListener("cancel", (event) => event.preventDefault());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && popup.open) event.preventDefault();
  });

  const openPopup = () => {
    // Don't interrupt someone who is already filling in the contact form.
    if (contactForm.contains(document.activeElement) || hasInput(contactForm)) return;
    setMenuOpen(false);
    popup.showModal();
  };
  const startTimer = () => setTimeout(openPopup, POPUP_DELAY);
  if (document.readyState === "complete") startTimer();
  else window.addEventListener("load", startTimer, { once: true });
}
