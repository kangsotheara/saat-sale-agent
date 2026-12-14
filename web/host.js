// Keep every route on the published project separate from the local demo store.
export function liveSite() {
  return location.origin === "https://kangsotheara.github.io" &&
    /^\/saat-sale-agent\/(?:index\.html)?$/.test(location.pathname);
}
