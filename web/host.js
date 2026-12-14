// Only the published project can embed the authenticated Messenger service.
export function liveSite() {
  return location.origin === "https://kangsotheara.github.io" &&
    /^\/saat-sale-agent\/(?:index\.html)?$/.test(location.pathname);
}
