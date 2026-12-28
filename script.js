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

const featureGrid = document.querySelector("#feature-grid");
const featureTabs = [...document.querySelectorAll(".feature-tab")];

function renderFeatures(category) {
  const features = featureGroups[category];
  if (!featureGrid || !features) return;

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

const demoForm = document.querySelector("#demo-form");
const formStatus = document.querySelector("#form-status");

demoForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!formStatus) return;
  formStatus.textContent = "Demo requests are not connected yet. Please call +91 8929406040 to book your demo.";
});
