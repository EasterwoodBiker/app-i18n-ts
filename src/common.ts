// Texts every app has (login screen, loading, errors), translated once. An app puts them in its own
// catalog as `common: common.en` (and `common.nl`, `common.de`), then uses `t.common.signIn`.
// German uses "du": the apps say "je" in Dutch.

import type { Locale } from "./locale.js";
import type { Shape } from "./messages.js";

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
  error: (status: number) => `Error ${status}`,
  tooManyRequests: (seconds: number) => `Too many requests; try again in ${seconds} seconds.`,
};

export type CommonMessages = typeof en;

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
  error: (status: number) => `Fout ${status}`,
  tooManyRequests: (seconds: number) => `Te veel verzoeken; probeer het over ${seconds} seconden opnieuw.`,
} satisfies Shape<CommonMessages>;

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
  error: (status: number) => `Fehler ${status}`,
  tooManyRequests: (seconds: number) => `Zu viele Anfragen; versuche es in ${seconds} Sekunden erneut.`,
} satisfies Shape<CommonMessages>;

export const common: Readonly<Record<Locale, CommonMessages>> = { en, nl, de };
