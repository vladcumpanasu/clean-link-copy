// Clean Link Copy — link cleaning logic.
// Runs entirely on the user's device. No network requests, no data leaves the browser.

// Exact query parameter names that only exist for tracking.
const TRACKING_PARAMS = new Set([
  // Google / Google Ads
  "gclid", "gclsrc", "dclid", "gbraid", "wbraid", "_ga", "_gl",
  // Facebook / Meta / Instagram
  "fbclid", "igshid", "igsh", "mibextid",
  // Microsoft / Bing
  "msclkid",
  // Mailchimp, HubSpot, Marketo, Klaviyo
  "mc_cid", "mc_eid", "_hsenc", "_hsmi", "__hssc", "__hstc", "__hsfp", "hsctatracking",
  "mkt_tok", "_kx",
  // Yandex, TikTok, Twitter/X, LinkedIn, others
  "yclid", "ttclid", "twclid", "li_fat_id", "trk", "trackingId",
  "s_kwcid", "ef_id", "srsltid", "oly_anon_id", "oly_enc_id", "vero_id", "wickedid",
  "rb_clickid", "ScCid", "spm", "scm",
]);

// Parameters removed only on specific sites, where they are pure share-tracking.
const SITE_PARAMS = [
  { host: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/, params: ["si", "feature", "pp"] },
  { host: /(^|\.)spotify\.com$/, params: ["si", "context", "nd"] },
  { host: /(^|\.)twitter\.com$|(^|\.)x\.com$/, params: ["s", "t", "ref_src", "ref_url"] },
  { host: /(^|\.)linkedin\.com$/, params: ["trackingId", "refId", "lipi", "midToken", "midSig", "trkEmail", "eid"] },
  { host: /(^|\.)amazon\.[a-z.]+$/, params: ["ref", "ref_", "pf_rd_p", "pf_rd_r", "pd_rd_r", "pd_rd_w", "pd_rd_wg", "pd_rd_i", "psc", "content-id", "crid", "sprefix", "qid", "sr", "dib", "dib_tag", "th", "linkCode", "linkId", "tag", "camp", "creative", "creativeASIN"] },
  { host: /(^|\.)reddit\.com$/, params: ["share_id", "rdt", "utm_name"] },
  { host: /(^|\.)tiktok\.com$/, params: ["_r", "_t", "is_from_webapp", "sender_device", "sender_web_id", "is_copy_url"] },
];

// Prefixes: any parameter starting with these is tracking (utm_source, utm_medium, ...).
const TRACKING_PREFIXES = ["utm_", "pk_", "mtm_", "hsa_", "__s"];

// Redirect wrappers: the real destination is inside a query parameter.
const REDIRECTS = [
  { host: /(^|\.)google\.[a-z.]+$/, path: /^\/url$/, param: ["q", "url"] },
  { host: /^l\.facebook\.com$|^lm\.facebook\.com$/, path: /^\/l\.php$/, param: ["u"] },
  { host: /^l\.instagram\.com$/, path: /^\/$/, param: ["u"] },
  { host: /(^|\.)youtube\.com$/, path: /^\/redirect$/, param: ["q"] },
  { host: /^out\.reddit\.com$/, path: /.*/, param: ["url"] },
  { host: /^(www\.)?linkedin\.com$/, path: /^\/redir\/redirect/, param: ["url"] },
  { host: /^t\.umblr\.com$/, path: /^\/redirect$/, param: ["z"] },
  { host: /^(www\.)?bing\.com$/, path: /^\/ck\/a$/, param: ["u"], bingEncoded: true },
];

function isTrackingParam(name, host) {
  const lower = name.toLowerCase();
  if (TRACKING_PARAMS.has(name) || TRACKING_PARAMS.has(lower)) return true;
  if (TRACKING_PREFIXES.some((p) => lower.startsWith(p))) return true;
  for (const rule of SITE_PARAMS) {
    if (rule.host.test(host) && rule.params.includes(name)) return true;
  }
  return false;
}

function unwrapRedirect(url) {
  for (const rule of REDIRECTS) {
    if (!rule.host.test(url.hostname) || !rule.path.test(url.pathname)) continue;
    for (const p of rule.param) {
      let target = url.searchParams.get(p);
      if (!target) continue;
      if (rule.bingEncoded && target.startsWith("a1")) {
        try {
          target = atob(target.slice(2).replace(/-/g, "+").replace(/_/g, "/"));
        } catch {
          continue;
        }
      }
      try {
        const inner = new URL(target);
        if (inner.protocol === "http:" || inner.protocol === "https:") return inner;
      } catch {
        // not a valid absolute URL, ignore
      }
    }
  }
  return null;
}

function shortenAmazon(url) {
  if (!/(^|\.)amazon\.[a-z.]+$/.test(url.hostname)) return false;
  const m = url.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?:[/?]|$)/i);
  if (!m) return false;
  const clean = `/dp/${m[1].toUpperCase()}`;
  if (url.pathname === clean) return false;
  url.pathname = clean;
  return true;
}

/**
 * Cleans a URL.
 * @param {string} input - the original link
 * @returns {{ url: string, removed: number, changed: boolean, error?: string }}
 */
export function cleanUrl(input) {
  let url;
  try {
    url = new URL(String(input).trim());
  } catch {
    return { url: String(input), removed: 0, changed: false, error: "invalid" };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { url: url.href, removed: 0, changed: false };
  }

  let removed = 0;

  // Unwrap nested redirects (max 5 levels, to avoid loops).
  for (let i = 0; i < 5; i++) {
    const inner = unwrapRedirect(url);
    if (!inner) break;
    url = inner;
    removed++;
  }

  if (shortenAmazon(url)) removed++;

  const keep = [];
  for (const [name, value] of url.searchParams) {
    if (isTrackingParam(name, url.hostname)) removed++;
    else keep.push([name, value]);
  }

  // Rebuild the query only if something was removed, so untouched links stay byte-identical.
  if (keep.length !== [...url.searchParams].length) {
    const qs = new URLSearchParams(keep).toString();
    url.search = qs ? `?${qs}` : "";
  }

  // Tracking also hides in the fragment: #utm_source=... or Spotify-style ?si= in hash.
  if (url.hash && /^#(utm_|fbclid|gclid)/i.test(url.hash)) {
    url.hash = "";
    removed++;
  }

  const out = url.href;
  return { url: out, removed, changed: removed > 0 };
}
