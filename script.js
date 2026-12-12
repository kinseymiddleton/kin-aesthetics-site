/* Kin-Aesthetics site interactions */

// Mobile navigation
const navToggle = document.getElementById("navToggle");
const siteNav = document.getElementById("siteNav");
function closeNav() {
  if (!siteNav || !navToggle) return;
  siteNav.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation");
}
if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const open = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
  document.addEventListener("click", (e) => {
    if (!siteNav.contains(e.target) && !navToggle.contains(e.target)) closeNav();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNav(); });
}

// FAQ: keep one answer open at a time
const faqs = document.querySelectorAll("#faq details");
faqs.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (item.open) faqs.forEach((other) => { if (other !== item) other.open = false; });
  });
});

// Contact form: Netlify Forms submission (form name "inquiry")
const form = document.getElementById("inquiryForm");
const note = document.getElementById("formNote");
const submitBtn = document.getElementById("submitBtn");
const formSuccess = document.getElementById("formSuccess");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let sending = false;

function showError(message, field) {
  note.textContent = message;
  if (field) {
    field.setAttribute("data-touched", "");
    field.setAttribute("aria-invalid", "true");
    field.focus();
  }
}

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return; // ignore repeat clicks while a submission is in flight

    note.textContent = "";
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));

    const firstEl = form.elements.first;
    const lastEl = form.elements.last;
    const emailEl = form.elements.email;
    if (!firstEl.value.trim()) return showError("Please add your first name.", firstEl);
    if (!lastEl.value.trim()) return showError("Please add your last name.", lastEl);
    if (!EMAIL_RE.test(emailEl.value.trim())) return showError("Please enter a valid email address.", emailEl);

    sending = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(String(res.status));

      if (typeof gtag === "function") {
        gtag("event", "generate_lead", { form_name: "contact_form" });
      }
      form.hidden = true;
      formSuccess.hidden = false;
      formSuccess.setAttribute("tabindex", "-1");
      formSuccess.focus();
    } catch (err) {
      sending = false;
      submitBtn.disabled = false;
      submitBtn.textContent = "Send";
      showError("Something went wrong and your message was not sent. Please try again, or reach us on LinkedIn.");
    }
  });
}
