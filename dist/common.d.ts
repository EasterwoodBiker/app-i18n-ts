import type { Locale } from "./locale.js";
declare const en: {
    loading: string;
    loadFailed: string;
    signIn: string;
    signOut: string;
    noAccess: string;
    language: string;
    cancel: string;
    close: string;
    save: string;
    error: (status: number) => string;
    tooManyRequests: (seconds: number) => string;
};
export type CommonMessages = typeof en;
export declare const common: Readonly<Record<Locale, CommonMessages>>;
export {};
