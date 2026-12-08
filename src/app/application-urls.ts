// Loopback peers are used only by explicitly selected development entry points.
export function storefrontOrigin() {
  return import.meta.env.DEV
    ? window.location.protocol + '//' + window.location.hostname + ':5190'
    : new URL(import.meta.env.VITE_STOREFRONT_URL || 'https://artisantosstudio.com').origin
}

export function previewAdminOrigin() {
  return import.meta.env.DEV && import.meta.env.MODE === 'storefront'
    ? window.location.protocol + '//' + window.location.hostname + ':5191'
    : window.location.origin
}
