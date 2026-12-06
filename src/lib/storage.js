// Lesen und Schreiben im Browser-Speicher (localStorage).
// Fehler werden geschluckt: Ist der Speicher blockiert, läuft die App trotzdem.

/** @param {string} key */
export function readLS(key) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/**
 * @param {string} key
 * @param {string} value
 */
export function writeLS(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Speichern nicht möglich, App läuft trotzdem
  }
}

/** @param {string} key */
export function removeLS(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // egal
  }
}

/** @param {string} key */
export function readJSON(key) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    // kaputte oder blockierte Daten ignorieren
    return null;
  }
}
