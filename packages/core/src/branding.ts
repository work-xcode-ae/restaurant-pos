export interface Branding {
  app_name: string;
  app_logo: string;
}

declare global {
  interface Window {
    ury_branding?: Partial<Branding>;
  }
}

/** Site name and logo, injected into the page by `ury/branding.py`. */
export function getBranding(): Branding {
  return {
    app_name: window.ury_branding?.app_name || 'POS',
    app_logo: window.ury_branding?.app_logo || '',
  };
}
