import { cleanUrl } from "./clean.js";

const t = (key, subs) => chrome.i18n.getMessage(key, subs) || key;

// Fill in translated text.
document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));

const out = document.getElementById("out");
const status = document.getElementById("status");
const copyBtn = document.getElementById("copy");
const input = document.getElementById("in");
const total = document.getElementById("total");

let current = null;

function show(result) {
  current = result;
  out.value = result.url;
  status.classList.remove("ok");
  if (result.error) {
    status.textContent = t("statusInvalid");
    copyBtn.disabled = true;
    return;
  }
  copyBtn.disabled = false;
  status.textContent = result.removed > 0
    ? t("statusRemoved", [String(result.removed)])
    : t("statusAlreadyClean");
}

async function refreshTotal() {
  const { removedTotal = 0 } = await chrome.storage.local.get("removedTotal");
  total.textContent = t("popupTotal", [String(removedTotal)]);
}

copyBtn.addEventListener("click", async () => {
  if (!current || current.error) return;
  try {
    await navigator.clipboard.writeText(current.url);
    if (current.removed > 0) {
      const { removedTotal = 0 } = await chrome.storage.local.get("removedTotal");
      await chrome.storage.local.set({ removedTotal: removedTotal + current.removed });
      refreshTotal();
    }
    status.textContent = t("statusCopied");
    status.classList.add("ok");
  } catch {
    status.textContent = t("statusCopyFailed");
  }
});

input.addEventListener("input", () => {
  const v = input.value.trim();
  if (!v) return;
  document.querySelector('label[for="out"]').textContent = t("popupPastedLabel");
  show(cleanUrl(v));
});

// activeTab gives access to the current tab's URL only after the user opened the popup.
chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
  if (tab?.url) show(cleanUrl(tab.url));
  else {
    out.value = "";
    status.textContent = t("statusNoPage");
    copyBtn.disabled = true;
  }
});

refreshTotal();
