/** El scroll es el del propio documento (como La Porra): evita el difuminado de borde de iOS sobre un contenedor interno. */
export const scroller = () => (typeof document === "undefined" ? null : document.getElementById("scroller"));
export const scrollToTop = () => { if (typeof window !== "undefined") window.scrollTo({ top: 0, left: 0, behavior: "auto" }); };

/** Bloqueo del scroll del fondo con contador: con varios diálogos a la vez (uno cerrándose y otro abriéndose) el fondo
    solo se libera cuando ya no queda ninguno, y nunca se queda bloqueado por una carrera entre ellos. */
let locks = 0;
const apply = () => { document.documentElement.style.overflow = locks > 0 ? "hidden" : ""; };
export function lockScroll(lock: boolean) {
  if (typeof document === "undefined") return;
  locks = Math.max(0, locks + (lock ? 1 : -1));
  apply();
}
/** Red de seguridad (Android: atrás, cambio de app, restauración de página): si no hay ningún diálogo abierto, se libera. */
export function releaseStaleScrollLock() {
  if (typeof document === "undefined") return;
  if (!document.querySelector("dialog[open]")) { locks = 0; apply(); }
}
if (typeof window !== "undefined") {
  const check = () => window.setTimeout(releaseStaleScrollLock, 250);
  window.addEventListener("pageshow", check);
  window.addEventListener("popstate", check);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
}
