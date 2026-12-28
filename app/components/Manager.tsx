"use client";
import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Dialog } from "./Dialog";
import { FeedbackAdmin, cachedFeedback, loadFeedback } from "./FeedbackAdmin";
import { useLang } from "../lib/i18n";
import { fieldName, groupName, kindName, koCode, koLabel } from "../lib/labels";
import { Crest } from "./ui";
import { Icon } from "./icons";
import { useEngine } from "../lib/engine";
import { feedbackId } from "../lib/editions";
import { SB_KEY, SB_URL, byTime, validKO, type KOGame, type Match, type ResultRow } from "../lib/tournament";

// El acceso real lo valida la función de Supabase; este código solo evita pulsaciones accidentales.
export const ACCESS = "1802", AUTH_KEY = "derio-cup-manager-auth-v2", MANAGER_ACCESS_EVENT = "derio-cup-manager-access";
type Scores = Record<string, [number, number]>;
type Results = Record<string, ResultRow>;
type Payload = { match_id: string; home_score: number; away_score: number; home_penalties?: number | null; away_penalties?: number | null; home_team: string | null; away_team: string | null; phase: string; round: string };
type Props = { ms: Match[]; koResults: Results; setKoResults: Dispatch<SetStateAction<Results>>; scores: Scores; setScores: Dispatch<SetStateAction<Scores>>; onClose: () => void };

const json = { "Content-Type": "application/json", apikey: SB_KEY };

export function Manager({ ms, koResults, setKoResults, scores, setScores, onClose }: Props) {
  const { t } = useLang();
  const { knockout, isGroupId: isGroup, tn } = useEngine();
  const [ok, setOk] = useState(() => { try { return localStorage.getItem(AUTH_KEY) === ACCESS; } catch { return false; } });
  const [code, setCode] = useState(ok ? ACCESS : "");
  const [err, setErr] = useState(""), [opinions, setOpinions] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  // Estrella rellena = ya ha llegado alguna opinión del torneo; vacía = ninguna todavía.
  const [reviews, setReviews] = useState(() => cachedFeedback(feedbackId(tn))?.length ?? 0);
  useEffect(() => {
    if (!ok) return;
    let live = true;
    const check = () => loadFeedback(ACCESS, feedbackId(tn)).then(j => { if (live) setReviews(j.length); }).catch(() => {});
    check();
    const timer = setInterval(check, 60000);
    return () => { live = false; clearInterval(timer); };
  }, [ok, tn.id]);
  const [saved, setSaved] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ payload: Payload; previous: [number, number] | ResultRow | undefined } | null>(null);

  const putLocal = (id: string, v: [number, number] | ResultRow | undefined) => {
    if (isGroup(id)) setScores(s => { const n = { ...s }; if (v) n[id] = v as [number, number]; else delete n[id]; return n; });
    else setKoResults(s => { const n = { ...s }; if (v) n[id] = v as ResultRow; else delete n[id]; return n; });
  };
  const run = async (id: string, job: () => Promise<void>, fail: string) => {
    setSaving(id); setErr("");
    try { await job(); } catch (e) { setErr(e instanceof Error ? e.message : fail); } finally { setSaving(null); }
  };
  const del = (id: string) => run(id, async () => {
    const r = await fetch(SB_URL + "/rest/v1/rpc/delete_derio_cup_result", { method: "POST", headers: json, body: JSON.stringify({ p_match_id: id }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || j.error || t("No se pudo eliminar", "Ezin izan da ezabatu", "Impossible de supprimer le score")); }
    putLocal(id, undefined);
  }, t("No se pudo eliminar", "Ezin izan da ezabatu", "Impossible de supprimer le score"));
  const save = (payload: Payload) => {
    const previous = isGroup(payload.match_id) ? scores[payload.match_id] : koResults[payload.match_id];
    return run(payload.match_id, async () => {
      const r = await fetch(SB_URL + "/functions/v1/derio-cup-result", { method: "POST", headers: json, body: JSON.stringify({ ...payload, code }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || t("No se pudo guardar", "Ezin izan da gorde", "Impossible d’enregistrer le score"));
      putLocal(payload.match_id, isGroup(payload.match_id) ? [payload.home_score, payload.away_score] : (j[0] || { ...payload, updated_at: new Date().toISOString() }));
      setSaved(payload.match_id); setUndo({ payload, previous });
      setTimeout(() => { setSaved(null); setUndo(null); }, 8000);
    }, t("No se pudo guardar", "Ezin izan da gorde", "Impossible d’enregistrer le score"));
  };
  const undoSave = () => {
    if (!undo) return;
    const { payload, previous } = undo;
    if (!previous) { del(payload.match_id).then(() => { setUndo(null); setSaved(null); }); return; }
    run(payload.match_id, async () => {
      const body = isGroup(payload.match_id) ? { ...payload, home_score: (previous as [number, number])[0], away_score: (previous as [number, number])[1] } : { ...(previous as ResultRow), code };
      const r = await fetch(SB_URL + "/functions/v1/derio-cup-result", { method: "POST", headers: json, body: JSON.stringify({ ...body, code }) });
      if (!r.ok) throw new Error(t("No se pudo deshacer", "Ezin izan da desegin", "Impossible d’annuler"));
      putLocal(payload.match_id, previous); setUndo(null); setSaved(null);
    }, t("No se pudo deshacer", "Ezin izan da desegin", "Impossible d’annuler"));
  };

  const kos = (["Oro", "Plata"] as const).flatMap(k => knockout(k, ms, koResults)).sort((a, b) => byTime(a, b) || a.field - b.field);
  // Publicado: lo anotado y los 3-0 automáticos de los equipos retirados.
  const puestos = useMemo(() => Object.fromEntries(ms.filter(m => m.hs !== null).map(m => [m.id, scores[m.id] ?? [m.hs!, m.as!] as [number, number]])), [ms, scores]);
  const done = ms.filter(m => m.hs !== null).length;

  // Al abrir la gestión, salta a los partidos en juego: el primero sin resultado publicado (y su pareja del otro campo).
  const jumped = useRef(false);
  useEffect(() => {
    if (!ok || opinions) { jumped.current = false; return; }
    if (jumped.current) return;
    jumped.current = true;
    const id = ms.slice().sort(byTime).find(m => m.hs === null)?.id ?? kos.find(g => !validKO(g) && g.home && g.away)?.id;
    if (!id) return;
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(`.manager-card[data-mid="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "start" })));
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, opinions]);

  return (
    <Dialog title={!ok ? t("Acceso responsables", "Arduradunen sarbidea", "Accès organisateurs") : opinions ? t("Opiniones del torneo", "Txapelketaren iritziak", "Avis sur le tournoi") : t("Gestión de resultados", "Emaitzen kudeaketa", "Gestion des scores")} onClose={onClose} wide
      action={ok ? <button type="button" className={"icon-btn fb-open" + (opinions ? " is-on" : "") + (reviews ? " has-reviews" : "")} aria-pressed={opinions} aria-label={opinions ? t("Volver a los resultados", "Itzuli emaitzetara", "Retour aux scores") : t("Ver opiniones del torneo", "Ikusi txapelketaren iritziak", "Voir les avis sur le tournoi") + (reviews ? ` (${reviews})` : "")} title={opinions ? t("Volver a los resultados", "Itzuli emaitzetara", "Retour aux scores") : t("Ver opiniones del torneo", "Ikusi txapelketaren iritziak", "Voir les avis sur le tournoi")} onClick={() => setOpinions(o => !o)}><Icon name="star" />{reviews > 0 && <span className="fb-count" aria-hidden="true">{reviews > 99 ? "99+" : reviews}</span>}</button> : undefined}>
      {!ok ? (
        <form className="manager-login" onSubmit={e => { e.preventDefault(); if (code === ACCESS) { try { localStorage.setItem(AUTH_KEY, ACCESS); } catch {} window.dispatchEvent(new Event(MANAGER_ACCESS_EVENT)); setOk(true); setErr(""); } else setErr(t("Código incorrecto", "Kode okerra", "Code incorrect")); }}>
          <p>{t("Introduce el código de acceso para gestionar los resultados del torneo.", "Sartu sarbide-kodea txapelketaren emaitzak kudeatzeko.", "Saisissez le code d’accès pour gérer les scores du tournoi.")}</p>
          <label className="field"><span>{t("Código de acceso", "Sarbide-kodea", "Code d’accès")}</span>
            <input type="password" inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={code} aria-invalid={!!err} aria-describedby={err ? "mgr-err" : undefined} onChange={e => setCode(e.currentTarget.value.replace(/\D/g, "").slice(0, 4))} />
          </label>
          {err && <p id="mgr-err" className="form-error" role="alert">{err}</p>}
          <button className="btn btn-primary block" disabled={code.length < 4}>{t("Acceder", "Sartu", "Accéder")}</button>
        </form>
      ) : opinions ? <FeedbackAdmin code={code} /> : (
        <div className="manager">
          <div className="manager-bar"><b>{done}/{ms.length} {t("grupos publicados", "multzo-partida argitaratuta", "matchs publiés")}</b><span>{ms.length - done} {t("pendientes", "geratzen dira", "en attente")}</span></div>
          {err && <p className="form-error" role="alert">{err}</p>}
          <h3>{t("Fase de grupos", "Multzo-fasea", "Phase de groupes")}</h3>
          {ms.slice().sort(byTime).map(m => <ManagerMatch key={m.id} m={m} current={puestos[m.id]} saving={saving === m.id} save={save} remove={del} />)}
          <h3>{t("Fases finales", "Azken faseak", "Phases finales")}</h3>
          {kos.map(g => <ManagerKO key={g.id} g={g} saving={saving === g.id} save={save} remove={del} />)}
          {saved && <div className="toast" role="status"><Icon name="check" size={18} />{t("Resultado publicado", "Emaitza argitaratuta", "Score publié")}{undo && <button type="button" onClick={undoSave}>{t("Deshacer", "Desegin", "Annuler")}</button>}</div>}
        </div>
      )}
    </Dialog>
  );
}

function Score({ value, set, label, disabled }: { value: string; set: (v: string) => void; label: string; disabled?: boolean }) {
  return <input className="score-input" type="number" inputMode="numeric" min="0" max="99" value={value} disabled={disabled} aria-label={label} onChange={e => set(e.currentTarget.value)} />;
}

function Remove({ onConfirm, disabled }: { onConfirm: () => void; disabled: boolean }) {
  const { t: tr } = useLang();
  const [ask, setAsk] = useState(false);
  useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 4000); return () => clearTimeout(t); }, [ask]);
  return <button type="button" className={"btn btn-danger" + (ask ? " is-armed" : "")} disabled={disabled} onClick={() => (ask ? onConfirm() : setAsk(true))}>{ask ? tr("Confirmar eliminación", "Berretsi ezabatzea", "Confirmer la suppression") : tr("Eliminar resultado", "Ezabatu emaitza", "Supprimer le score")}</button>;
}

function ManagerMatch({ m, current, saving, save, remove }: { m: Match; current?: [number, number]; saving: boolean; save: (p: Payload) => void; remove: (id: string) => void }) {
  const { T } = useEngine(), { t: tr, lang } = useLang(), eu = lang === "eu";
  const [h, setH] = useState(current?.[0]?.toString() ?? ""), [a, setA] = useState(current?.[1]?.toString() ?? "");
  useEffect(() => { setH(current?.[0]?.toString() ?? ""); setA(current?.[1]?.toString() ?? ""); }, [current]);
  return (
    <div className="manager-card" data-mid={m.id}>
      <div className="manager-meta"><b>{m.time}</b><span>{groupName(m.group, lang)} · {fieldName(m.field, lang)}</span>{current && <span className="badge done">{tr("Publicado", "Argitaratuta", "Publié")}</span>}</div>
      <div className="manager-team"><Crest id={m.home} size={28} /><span>{T(m.home).name}</span><Score value={h} set={setH} label={tr("Goles ", "Golak: ", "Buts : ") + T(m.home).name} /></div>
      <div className="manager-team"><Crest id={m.away} size={28} /><span>{T(m.away).name}</span><Score value={a} set={setA} label={tr("Goles ", "Golak: ", "Buts : ") + T(m.away).name} /></div>
      <div className="manager-actions">
        <button type="button" className="btn btn-primary" disabled={saving || h === "" || a === ""} onClick={() => save({ match_id: m.id, home_score: Number(h), away_score: Number(a), home_team: m.home, away_team: m.away, phase: "group", round: "group" })}>{saving ? tr("Guardando…", "Gordetzen…", "Envoi…") : current ? tr("Actualizar", "Eguneratu", "Modifier") : tr("Guardar", "Gorde", "Valider")}</button>
        {current && <Remove disabled={saving} onConfirm={() => remove(m.id)} />}
      </div>
    </div>
  );
}

function ManagerKO({ g, saving, save, remove }: { g: KOGame; saving: boolean; save: (p: Payload) => void; remove: (id: string) => void }) {
  const { T } = useEngine(), { t: tr, lang } = useLang(), eu = lang === "eu";
  const r = g.result, valid = validKO(g);
  const init = () => [valid ? String(r!.home_score) : "", valid ? String(r!.away_score) : "", valid && r!.home_penalties != null ? String(r!.home_penalties) : "", valid && r!.away_penalties != null ? String(r!.away_penalties) : ""];
  const [[h, a, hp, ap], setV] = useState(init);
  useEffect(() => { setV(init()); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [g.home, g.away, r?.updated_at]);
  const set = (i: number) => (v: string) => setV(s => s.map((x, j) => (j === i ? v : x)));
  const tie = h !== "" && a !== "" && Number(h) === Number(a), locked = !g.home || !g.away;
  const name = (id: string | null, label: string) => (id ? T(id).name : koLabel(label, lang));
  return (
    <div className={"manager-card" + (locked ? " is-locked" : "")} data-mid={g.id}>
      <div className="manager-meta"><b>{g.time}</b><span>{kindName(g.kind, lang)} · {koCode(g.code, lang)} · {fieldName(g.field, lang)}</span>{valid && <span className="badge done">{tr("Publicado", "Argitaratuta", "Publié")}</span>}</div>
      <div className="manager-team">{g.home ? <Crest id={g.home} size={28} /> : <i className="crest-ph sm" />}<span className={g.home ? "" : "tbd"}>{name(g.home, g.homeLabel)}</span><Score value={h} set={set(0)} label={tr("Goles ", "Golak: ", "Buts : ") + name(g.home, g.homeLabel)} disabled={!g.home} /></div>
      <div className="manager-team">{g.away ? <Crest id={g.away} size={28} /> : <i className="crest-ph sm" />}<span className={g.away ? "" : "tbd"}>{name(g.away, g.awayLabel)}</span><Score value={a} set={set(1)} label={tr("Goles ", "Golak: ", "Buts : ") + name(g.away, g.awayLabel)} disabled={!g.away} /></div>
      {tie && <div className="manager-pens"><span>{tr("Penaltis", "Penaltiak", "Tirs au but")}</span><Score value={hp} set={set(2)} label={tr("Penaltis local", "Etxeko penaltiak", "Tirs au but, équipe recevante")} /><i>–</i><Score value={ap} set={set(3)} label={tr("Penaltis visitante", "Kanpoko penaltiak", "Tirs au but, équipe visiteuse")} /></div>}
      <div className="manager-actions">
        <button type="button" className="btn btn-primary" disabled={saving || locked || h === "" || a === "" || (tie && (hp === "" || ap === "" || hp === ap))} onClick={() => save({ match_id: g.id, home_score: Number(h), away_score: Number(a), home_penalties: tie ? Number(hp) : null, away_penalties: tie ? Number(ap) : null, home_team: g.home, away_team: g.away, phase: g.kind.toLowerCase(), round: g.round.toLowerCase() })}>{saving ? tr("Guardando…", "Gordetzen…", "Envoi…") : valid ? tr("Actualizar", "Eguneratu", "Modifier") : tr("Guardar", "Gorde", "Valider")}</button>
        {valid && <Remove disabled={saving} onConfirm={() => remove(g.id)} />}
      </div>
    </div>
  );
}
