"use client";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "./icons";
import { EngineContext, makeEngine, useEngine } from "../lib/engine";
import { feedbackId, getTournament } from "../lib/editions";
import { useLang } from "../lib/i18n";
import { Crest } from "./ui";
import { SB_KEY, SB_URL } from "../lib/tournament";

export type Row = { rating: number; comment: string | null; lang: string | null; created_at: string; team?: string | null };

/** Opiniones ya leídas por torneo y peticiones en curso: el panel las precarga y la vista se abre al instante. */
const cache = new Map<string, Row[]>(), inflight = new Map<string, Promise<Row[]>>();
export const cachedFeedback = (id: string) => cache.get(id) ?? null;
export function loadFeedback(code: string, id: string): Promise<Row[]> {
  const running = inflight.get(id);
  if (running) return running;
  const job = fetch(SB_URL + "/functions/v1/derio-cup-feedback", { method: "POST", headers: { "Content-Type": "application/json", apikey: SB_KEY }, body: JSON.stringify({ code, tournament_id: id }) })
    .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j: Row[]) => { const rows = Array.isArray(j) ? j : []; cache.set(id, rows); return rows; })
    .finally(() => inflight.delete(id));
  inflight.set(id, job);
  return job;
}

const Stars = ({ n, size = 16 }: { n: number; size?: number }) => (
  <span className="fa-stars" role="img" aria-label={`${n}/5`}>{[1, 2, 3, 4, 5].map(i => <Icon key={i} name="star" size={size} className={"icon" + (i <= Math.round(n) ? " on" : "")} />)}</span>
);

/** Vista para responsables: media, reparto y comentarios de las valoraciones del torneo. */
export function FeedbackAdmin({ code }: { code: string }) {
  const day = useEngine(), { t, locale } = useLang();
  // Opiniones de toda la edición (2016: 21-22, 27 y 28 juntas); los equipos de los aficionados son los de la fase de grupos.
  const fid = feedbackId(day.tn);
  const eng = useMemo(() => { const p = fid !== day.tn.id ? getTournament(fid) : null; return p ? makeEngine(p) : day; }, [fid, day]);
  const T = eng.T;
  const [rows, setRows] = useState<Row[] | null>(() => cachedFeedback(fid)), [err, setErr] = useState(false);
  useEffect(() => {
    let live = true;
    setRows(cachedFeedback(fid)); setErr(false);
    // Con datos guardados se muestran ya y se actualizan en segundo plano; un fallo solo se avisa si no hay nada que enseñar.
    loadFeedback(code, fid)
      .then(r => { if (live) setRows(r); })
      .catch(() => { if (live && !cachedFeedback(fid)) setErr(true); });
    return () => { live = false; };
  }, [code, fid]);

  if (err) return <p className="form-error" role="alert">{t("No se pudieron cargar las opiniones.", "Ezin izan dira iritziak kargatu.", "Impossible de charger les avis.")}</p>;
  if (!rows) return (
    <div className="fa fa-skel" role="status" aria-label={t("Cargando opiniones", "Iritziak kargatzen", "Chargement des avis")}>
      <div className="fa-sum"><div className="fa-avg"><i className="sk sk-big" /><i className="sk sk-stars" /><i className="sk sk-small" /></div><ul className="fa-dist">{[5, 4, 3, 2, 1].map(n => <li key={n}><span>{n}</span><i /><small /></li>)}</ul></div>
      <i className="sk sk-title" /><i className="sk sk-line" /><i className="sk sk-line short" />
    </div>
  );
  if (!rows.length) return <p className="fa-empty">{t("Aún no hay opiniones de este torneo.", "Oraindik ez dago txapelketa honen iritzirik.", "Aucun avis pour ce tournoi pour le moment.")}</p>;

  const avg = rows.reduce((s, r) => s + r.rating, 0) / rows.length, comments = rows.filter(r => r.comment && r.comment.trim());
  const fmt = (iso: string) => new Date(iso).toLocaleString(locale, { timeZone: "Europe/Madrid", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <EngineContext.Provider value={eng}>
    <div className="fa">
      <div className="fa-sum">
        <div className="fa-avg"><b>{avg.toFixed(1).replace(".", locale.startsWith("es") || locale.startsWith("eu") || locale.startsWith("fr") ? "," : ".")}</b><Stars n={avg} size={18} /><small>{rows.length} {t(rows.length === 1 ? "valoración" : "valoraciones", "balorazio", rows.length === 1 ? "avis" : "avis")}</small></div>
        <ul className="fa-dist" aria-label={t("Reparto de valoraciones", "Balorazioen banaketa", "Répartition des notes")}>
          {[5, 4, 3, 2, 1].map(n => { const c = rows.filter(r => r.rating === n).length; return <li key={n}><span>{n}</span><i><em style={{ width: (c / rows.length) * 100 + "%" }} /></i><small>{c}</small></li>; })}
        </ul>
      </div>
      <h3>{t("Comentarios", "Iruzkinak", "Commentaires")} ({comments.length})</h3>
      {comments.length === 0
        ? <p className="fa-empty">{t("Sin comentarios todavía.", "Oraindik iruzkinik ez.", "Pas encore de commentaires.")}</p>
        : <ul className="fa-list">{comments.map((r, i) => <li key={i}><div><Stars n={r.rating} size={14} /><time dateTime={r.created_at}>{fmt(r.created_at)}</time></div><p>{r.comment}</p>{r.team && T(r.team) && <span className="fa-fan"><Crest id={r.team} size={20} />{t("Aficionado de ", "Zalea: ", "Supporter de ")}<b>{T(r.team).name}</b></span>}</li>)}</ul>}
    </div>
    </EngineContext.Provider>
  );
}
