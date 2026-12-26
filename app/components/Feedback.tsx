"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useEngine } from "../lib/engine";
import { useLang } from "../lib/i18n";
import { SB_URL, sbHeaders } from "../lib/tournament";
import { feedbackId } from "../lib/editions";
import { Dialog, useCloseDialog } from "./Dialog";
import { CupMark } from "./ui";

const MAX = 600;
export const feedbackKey = (tournamentId: string) => "derio-cup-feedback-" + tournamentId;
/** ¿Este dispositivo ya valoró el torneo? */
export function hasRated(tournamentId: string) { try { const v = Number(localStorage.getItem(feedbackKey(tournamentId))); return v >= 1 && v <= 5; } catch { return false; } }

/** ¿Este dispositivo ya valoró algún torneo? (el aviso emergente sale una sola vez por dispositivo) */
export function hasRatedAny() { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith("derio-cup-feedback-")) { const v = Number(localStorage.getItem(k)); if (v >= 1 && v <= 5) return true; } } } catch { /* sin almacenamiento */ } return false; }
const ASK_KEY = "derio-cup-fb-ask";
/** ¿Ya se mostró (y se cerró) el aviso emergente en este dispositivo? */
export function askDismissed() { try { return localStorage.getItem(ASK_KEY) === "1"; } catch { return false; } }
export function markAskDismissed() { try { localStorage.setItem(ASK_KEY, "1"); } catch { /* ignorar */ } }

const Star = ({ on }: { on: boolean }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" /></svg>
);

/** Parte de la ventana que se pliega o se despliega sin saltos. */
const Fold = ({ open, children }: { open: boolean; children: ReactNode }) => <div className={"fb-fold" + (open ? " open" : "")}><div>{children}</div></div>;

/** Valoración del torneo (1–5 estrellas) y comentario anónimo para mejorar próximas ediciones. */
/** `popup`: versión para ventana emergente (sin tarjeta ni título propios; `onSent` avisa de que ya se ha valorado). */
export function Feedback({ popup = false, onSent }: { popup?: boolean; onSent?: () => void } = {}) {
  const { tn } = useEngine(), { t, lang } = useLang(), close = useCloseDialog();
  const fid = feedbackId(tn), KEY = feedbackKey(fid);
  const [sent, setSent] = useState<number | null>(null), [rating, setRating] = useState(0), [comment, setComment] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(false);
  useEffect(() => { try { const v = Number(localStorage.getItem(KEY)); setSent(v >= 1 && v <= 5 ? v : null); } catch { setSent(null); } }, [KEY]);
  const shown = sent ?? rating;
  const labels = [1, 2, 3, 4, 5].map(n => t(`${n} de 5 estrellas`, `${n}/5 izar`, `${n} étoile${n > 1 ? "s" : ""} sur 5`));

  /** Equipo que sigue este dispositivo (para mostrar «Aficionado de…» en los comentarios); nada si no tiene equipo. */
  const fanTeam = () => {
    let id: string | null = null;
    try { id = localStorage.getItem(tn.idPrefix ? "derio-cup-team:" + tn.id : "derio-cup-team"); } catch { /* sin almacenamiento */ }
    const tm = id ? tn.teams.find(x => x.id === id) : null;
    return tm ? tm.from ?? (tm.seed ? null : tm.id) : null; // en los días 27/28, el equipo real (no la plaza)
  };
  async function submit() {
    if (!rating || busy) return;
    setBusy(true); setErr(false);
    try {
      const r = await fetch(SB_URL + "/rest/v1/derio_cup_feedback", { method: "POST", headers: { ...sbHeaders, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ tournament_id: fid, rating, comment: comment.trim() || null, lang, team: fanTeam() }) });
      if (!r.ok) throw new Error(String(r.status));
      try { localStorage.setItem(KEY, String(rating)); } catch { /* sin almacenamiento: se muestra igualmente el agradecimiento */ }
      setSent(rating); onSent?.();
    } catch { setErr(true); } finally { setBusy(false); }
  }

  const open = sent === null && rating > 0;
  // ventana: da tiempo a leer el agradecimiento y se cierra sola
  useEffect(() => { if (!popup || sent === null) return; const id = window.setTimeout(close, 2600); return () => window.clearTimeout(id); }, [popup, sent, close]);
  const card = useRef<HTMLElement>(null);
  // al puntuar, el comentario se despliega; se lleva a la vista para que no quede tapado por la barra inferior
  useEffect(() => { if (!open || popup) return; const id = window.setTimeout(() => card.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 340); return () => window.clearTimeout(id); }, [open]);

  return (
    <section ref={card} className={"feedback" + (popup ? " pop" : "")} aria-labelledby={popup ? undefined : "fb-title"}>
      {!popup && <h3 id="fb-title">{t("Tu opinión nos importa", "Zure iritzia garrantzitsua da", "Votre avis compte pour nous")}</h3>}
      <div className="fb-stars" role="radiogroup" aria-label={t("Tu valoración", "Zure balorazioa", "Votre note")}>
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} type="button" role="radio" aria-checked={shown === n} aria-label={labels[n - 1]} title={labels[n - 1]} disabled={sent !== null} className={n <= shown ? "on" : ""} onClick={() => setRating(n)}><span key={n <= rating ? "r" + rating : "o"} className={n <= rating ? (n === rating ? "fb-pop fb-lead" : "fb-pop") : undefined} style={{ animationDelay: [0, 40, 70, 90, 100][n - 1] + "ms" }}><Star on={n <= shown} /></span></button>
        ))}
      </div>
      <div className={"fb-more" + (open ? " open" : "")}>
        <div className="fb-more-in">
          <label className="fb-field"><span>{t("Comentario (opcional)", "Iruzkina (aukerakoa)", "Commentaire (facultatif)")}</span>
            <textarea rows={3} maxLength={MAX} value={comment} onChange={e => setComment(e.currentTarget.value)} placeholder={t("¿Qué te ha gustado? ¿Qué podemos mejorar?", "Zer gustatu zaizu? Zer hobetu dezakegu?", "Qu’avez-vous aimé ? Que pouvons-nous améliorer ?")} />
          </label>
          <p className="fb-note">{t("Tu opinión nos ayuda a mejorar en próximas ediciones. Los comentarios son anónimos.", "Zure iritziak hurrengo edizioetan hobetzen laguntzen digu. Iruzkinak anonimoak dira.", "Votre avis nous aide à nous améliorer lors des prochaines éditions. Les commentaires sont anonymes.")}</p>
          {err && <p className="form-error" role="alert">{t("No se pudo enviar. Comprueba la conexión e inténtalo de nuevo.", "Ezin izan da bidali. Egiaztatu konexioa eta saiatu berriro.", "Envoi impossible. Vérifiez la connexion et réessayez.")}</p>}
          <button type="button" className="btn btn-primary block" disabled={!rating || busy} onClick={submit}>{busy ? t("Enviando…", "Bidaltzen…", "Envoi…") : t("Enviar valoración", "Bidali balorazioa", "Envoyer mon avis")}</button>
        </div>
      </div>
      {popup ? <div>
        <Fold open={sent === null}><button type="button" className="fb-later" onClick={close}>{t("Ahora no", "Orain ez", "Pas maintenant")}</button></Fold>
        <Fold open={sent !== null}><p className="fb-thanks" role="status">{sent !== null && t("Tu opinión nos ayuda a mejorar.", "Zure iritziak hobetzen laguntzen digu.", "Votre avis nous aide à nous améliorer.")}</p></Fold>
      </div> : sent !== null && <p className="fb-thanks" role="status">{t("¡Gracias! Tu opinión nos ayuda a mejorar.", "Eskerrik asko! Zure iritziak hobetzen laguntzen digu.", "Merci ! Votre avis nous aide à nous améliorer.")}</p>}
    </section>
  );
}

/** Ventana «¿Qué te ha parecido la app?»: sale al terminar el torneo, una sola vez por dispositivo (lo decide TournamentApp). */
export function FeedbackPopup({ onClose }: { onClose: () => void }) {
  const { t } = useLang(), [done, setDone] = useState(false);
  return (
    <Dialog compact centered onClose={onClose} art={<span className="fb-app" aria-hidden="true"><CupMark size={44} /></span>}
      title={done ? t("¡Gracias!", "Eskerrik asko!", "Merci !") : t("¿Qué te ha parecido la app?", "Zer iruditu zaizu aplikazioa?", "L’application vous a plu ?")}>
      <Fold open={!done}><p className="fb-intro">{t("El torneo ha terminado.", "Txapelketa amaitu da.", "Le tournoi est terminé.")}<br />{t("¡Gracias por vivirlo con nosotros!", "Eskerrik asko gurekin bizitzeagatik!", "Merci de l’avoir vécu avec nous !")}</p></Fold>
      <Feedback popup onSent={() => setDone(true)} />
    </Dialog>
  );
}
