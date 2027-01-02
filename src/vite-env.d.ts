/// <reference types="vite/client" />

/** 見 vite.config.ts splitSpineFallback */
declare module 'virtual:spine-fallback' {
  const images: Record<string, { fallback: string; fallbackSeated: string }>;
  export default images;
}
