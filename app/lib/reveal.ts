/** Entrada «en dominó»: al abrir una pestaña (también una ya vista) o cambiar de grupo entra todo lo que se ve, de arriba abajo y desde
    el primer fotograma; lo de más abajo, cuando llega a la pantalla al hacer scroll. Un solo observador para toda la app; respeta
    «reducir movimiento». */
/** Recuadros con piezas dentro que también entran: comparten turno con la primera. */
const CAJAS = ".match-list, .ko-list, .menu-card, .fans, .table-card";
const TARGETS = [
  ".screen-title-row", ".screen > .screen-title", ".back-btn", ".hero", ".team-card", ".podium", ".stats", ".champion", ".phase-note", ".note", ".empty",
  ".section-head", ".list-title", ".day-title", ".field-title", ".tabs", ".progress-row", ".group-card", ".trow:not(.thead)", ".legend",
  ".match-row", ".slot-time", ".slot > .nv-h", ".ko-round > h3", ".ko-row", ".bkv-round > h3", ".bkv-join", ".bk-game", ".bkv-champ", ".fp-group",
  ".fans li", ".menu-card > *", ".feedback", ".more-brand", ".profile-hero", ".finals", ".v3", ".sync-note", ".nv-cartel",
  CAJAS,
].join(",");
const PASO = 45, PASOS = 10; // entre pieza y pieza, y como mucho 0,45 s para toda la pantalla

let instantUntil = 0, foldUntil = 0;
/** Lo que cambie al llegar datos nuevos aparece tal cual, sin repetir la entrada (evita el parpadeo con la pantalla ya a la vista). */
export function revealInstantly(ms = 400) { instantUntil = performance.now() + ms; }
/** Al salir de la pantalla de carga: lo que ya cabe en la pantalla entra con su fundido (si no, se vería vacía un instante); el resto, en dominó al bajar. */
export function revealAboveFold(ms = 400) { foldUntil = performance.now() + ms; }
/** Al cambiar de pestaña: la nueva entra siempre en dominó. */
export function revealScreen() { instantUntil = foldUntil = 0; }

export function startReveal(root: HTMLElement): () => void {
  if (typeof window === "undefined" || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const queue = new Set<HTMLElement>();
  let raf = 0;
  /** Pone en marcha un lote, en orden de lectura. */
  const entra = (els: Iterable<HTMLElement>) => {
    const lote = [...els].map(el => ({ el, r: el.getBoundingClientRect() })).sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
    let turno = -1, antes: HTMLElement | null = null;
    for (const { el } of lote) {
      if (!(antes?.matches(CAJAS) && antes.contains(el))) turno++;
      el.style.setProperty("--rv-d", Math.min(turno, PASOS) * PASO + "ms"); el.dataset.rv = "in"; io.unobserve(el); antes = el;
    }
  };
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) queue.add(e.target as HTMLElement);
    if (queue.size && !raf) raf = requestAnimationFrame(() => { raf = 0; entra(queue); queue.clear(); });
  }, { rootMargin: "0px 0px -4% 0px", threshold: 0.04 });
  const scan = (nodos: ParentNode[]) => {
    const els = nodos.flatMap(n => [...(n instanceof Element && n.matches(TARGETS) ? [n] : []), ...(n.querySelectorAll?.(TARGETS) ?? [])])
      .filter((el): el is HTMLElement => el instanceof HTMLElement && !el.dataset.rv && !el.closest("dialog, .tabbar, .app-header"));
    if (!els.length) return;
    const now = performance.now();
    if (now < instantUntil) return els.forEach(el => { el.dataset.rv = "done"; });
    const enPantalla = els.map(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight * .96; }); // se mide todo antes de marcar nada
    if (now < foldUntil) els.forEach((el, i) => { if (enPantalla[i]) el.dataset.rv = "done"; });
    else entra(els.filter((_, i) => enPantalla[i])); // ya, sin esperar al observador: así no hay un instante con la pantalla vacía
    els.forEach(el => { if (!el.dataset.rv) { el.dataset.rv = "1"; io.observe(el); } });
  };
  scan([root]);
  const mo = new MutationObserver(ms => scan(ms.flatMap(m => [...m.addedNodes]).filter((n): n is Element => n instanceof Element && n.isConnected)));
  mo.observe(root, { childList: true, subtree: true });
  return () => { mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
}
