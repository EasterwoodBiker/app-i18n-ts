// Texts every app has (login screen, loading, errors), translated once. An app puts them in its own
// catalog as `common: common.en` (and `common.nl`, `common.de`), then uses `t.common.signIn`.
// German uses "du": the apps say "je" in Dutch.
const en = {
    loading: "Loading…",
    loadFailed: "Loading failed",
    signIn: "Sign in with Nextcloud",
    signOut: "Sign out",
    noAccess: "Your Nextcloud account has no access to this app.",
    language: "Language",
    cancel: "Cancel",
    close: "Close",
    save: "Save",
    error: (status) => `Error ${status}`,
    tooManyRequests: (seconds) => `Too many requests; try again in ${seconds} seconds.`,
};
const nl = {
    loading: "Laden…",
    loadFailed: "Laden mislukt",
    signIn: "Inloggen met Nextcloud",
    signOut: "Uitloggen",
    noAccess: "Je Nextcloud-account heeft geen toegang tot deze app.",
    language: "Taal",
    cancel: "Annuleren",
    close: "Sluiten",
    save: "Opslaan",
    error: (status) => `Fout ${status}`,
    tooManyRequests: (seconds) => `Te veel verzoeken; probeer het over ${seconds} seconden opnieuw.`,
};
const de = {
    loading: "Wird geladen…",
    loadFailed: "Laden fehlgeschlagen",
    signIn: "Mit Nextcloud anmelden",
    signOut: "Abmelden",
    noAccess: "Dein Nextcloud-Konto hat keinen Zugriff auf diese App.",
    language: "Sprache",
    cancel: "Abbrechen",
    close: "Schließen",
    save: "Speichern",
    error: (status) => `Fehler ${status}`,
    tooManyRequests: (seconds) => `Zu viele Anfragen; versuche es in ${seconds} Sekunden erneut.`,
};
export const common = { en, nl, de };
