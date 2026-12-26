"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";
import { useLang } from "../lib/i18n";
import { lockScroll } from "../lib/scroll";

/** Cierra la ventana con su animación de salida, desde un botón o un temporizador de dentro. */
const CloseContext = createContext<() => void>(() => {});
export const useCloseDialog = () => useContext(CloseContext);

/** Hoja modal basada en <dialog>: foco atrapado, Escape y cierre por fondo nativos. */
export function Dialog({ title, onClose, children, wide = false, compact = false, centered = false, action, art }: { /** Imagen encima del título (solo con `centered`); entra y sale más suave. */ art?: ReactNode; title: string; onClose: () => void; /** Botón extra en la cabecera, antes de cerrar. */ action?: ReactNode; children: ReactNode; wide?: boolean; compact?: boolean; centered?: boolean }) {
  const { t } = useLang();
  const ref = useRef<HTMLDialogElement>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [closing, setClosing] = useState(false);
  const byBack = useRef(false), pushed = useRef(false);
  useEffect(() => {
    const el = ref.current, previous = document.activeElement as HTMLElement | null;
    lockScroll(true);
    el?.showModal();
    // El foco va al propio diálogo, no al primer botón (así «Entendido» no aparece ya marcado).
    el?.focus();
    // Un paso de historial por diálogo: el botón Atrás del móvil lo cierra en lugar de salir de la pantalla.
    history.pushState({ ...(history.state ?? {}), dcDialog: true }, "");
    pushed.current = true; byBack.current = false;
    const onPop = () => { byBack.current = true; pushed.current = false; closeRef.current(); };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (timer.current) clearTimeout(timer.current);
      el?.close(); lockScroll(false);
      if (pushed.current && !byBack.current && history.state?.dcDialog) history.back();
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  const closeRef = useRef<() => void>(() => {});
  const close = () => {
    if (timer.current) return;
    setClosing(true);
    timer.current = setTimeout(onClose, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : art ? 310 : 180);
  };
  closeRef.current = close;
  const askClose = useCallback(() => closeRef.current(), []), [firstTitle] = useState(title);
  return (
    <dialog ref={ref} tabIndex={-1} className={"dialog" + (wide ? " wide" : "") + (compact ? " compact" : "") + (art ? " suave" : "") + (closing ? " is-closing" : "")} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="dialog-panel">
        <header className={centered ? "centered" + (art ? " has-art" : "") : undefined}>{art}<h2 id="dialog-title">{title === firstTitle ? title : <span key={title} className="swap">{title}</span>}</h2>{!centered && <div className="hd-btns">{action}<button type="button" className="icon-btn" aria-label={t("Cerrar", "Itxi", "Fermer")} onClick={close}><Icon name="close" /></button></div>}</header>
        <div className="dialog-body"><CloseContext.Provider value={askClose}>{children}</CloseContext.Provider></div>
      </div>
    </dialog>
  );
}
