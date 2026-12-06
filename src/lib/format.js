// Kleine Helfer für Datum, Warten und Eingabefelder

/** @param {number} ms */
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** @param {string} iso */
export const fmt = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/**
 * @param {string | null | undefined} iso
 * @param {boolean} [withTime]
 */
export const logDate = (iso, withTime = false) => {
  if (!iso || Number.isNaN(new Date(iso).getTime())) return "Unknown";
  const date = new Date(iso);
  const short = `${date.getDate()}/${date.toLocaleString("en-GB", { month: "short" })}/${String(date.getFullYear()).slice(-2)}`;
  return withTime ? `${short}, ${date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : short;
};

/** @param {string} iso */
export const dayNum = (iso) =>
  Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000) + 1);

// Umwandlung zwischen ISO-Datum und <input type="date">
/** @param {string} iso */
export function toDateInput(iso) {
  const d = new Date(iso);
  /** @param {number} n */
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
/** @param {string} value */
export function fromDateInput(value) {
  return new Date(value + "T12:00:00").toISOString();
}

// Svelte-Action: fokussiert ein Eingabefeld, sobald es erscheint (use:focusEl)
/** @param {HTMLInputElement} node */
export function focusEl(node) {
  node.focus();
  node.select();
}
