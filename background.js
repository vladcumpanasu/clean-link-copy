import { cleanUrl } from "./clean.js";

const MENU_LINK = "clean-link-copy-link";
const MENU_PAGE = "clean-link-copy-page";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_LINK,
      title: chrome.i18n.getMessage("menuCopyLink"),
      contexts: ["link"],
    });
    chrome.contextMenus.create({
      id: MENU_PAGE,
      title: chrome.i18n.getMessage("menuCopyPage"),
      contexts: ["page", "frame", "selection", "image", "video"],
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const raw = info.menuItemId === MENU_LINK ? info.linkUrl : info.pageUrl || tab?.url;
  if (raw && tab?.id !== undefined) copyCleaned(raw, tab.id);
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "copy-clean-page-link" && tab?.url && tab.id !== undefined) {
    copyCleaned(tab.url, tab.id);
  }
});

async function copyCleaned(raw, tabId) {
  const result = cleanUrl(raw);
  let ok = false;
  try {
    const [res] = await chrome.scripting.executeScript({
      target: { tabId },
      func: writeToClipboard,
      args: [result.url],
    });
    ok = res?.result === true;
  } catch {
    ok = false; // e.g. chrome:// pages or the Web Store, where scripts are not allowed
  }
  if (ok) await addToCounter(result.removed);
  flashBadge(tabId, ok ? "✓" : "×", ok ? "#1a7f37" : "#b42318");
}

// Runs inside the page (only after the user clicked the menu or pressed the shortcut).
function writeToClipboard(text) {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    const done = document.execCommand("copy");
    ta.remove();
    if (done) return true;
  } catch {
    // fall through to the async API
  }
  return navigator.clipboard.writeText(text).then(
    () => true,
    () => false
  );
}

async function addToCounter(removed) {
  if (!removed) return;
  const { removedTotal = 0 } = await chrome.storage.local.get("removedTotal");
  await chrome.storage.local.set({ removedTotal: removedTotal + removed });
}

function flashBadge(tabId, text, color) {
  chrome.action.setBadgeBackgroundColor({ tabId, color });
  chrome.action.setBadgeText({ tabId, text });
  setTimeout(() => chrome.action.setBadgeText({ tabId, text: "" }), 1500);
}
