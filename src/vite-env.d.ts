/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_METHICS_WEB_ORIGIN?: string
  /** Fitur AR alat: 'true' (default) = data contoh, 'false' = backend. */
  readonly VITE_AR_USE_MOCK?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
