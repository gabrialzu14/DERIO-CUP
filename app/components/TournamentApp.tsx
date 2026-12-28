"use client";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState, useLayoutEffect } from "react";
import { Icon, type IconName } from "./icons";
import { BrandName, Crest, CupMark, useSlider } from "./ui";
import { RepartoNavidad, TituloNavidad } from "./Navidad";
import { Home } from "./Home";
import { Partidos } from "./Partidos";
import { Clasificacion } from "./Clasificacion";
import { Fases } from "./Fases";
import { Team } from "./Team";
import { More } from "./More";
import { Manager, ACCESS, AUTH_KEY, MANAGER_ACCESS_EVENT } from "./Manager";
import { Dialog } from "./Dialog";
import { FeedbackPopup, hasRatedAny, askDismissed, markAskDismissed } from "./Feedback";
import { Welcome } from "./Welcome";
import { webTabLabel } from "../lib/web";
import { revealInstantly, revealScreen, startReveal } from "../lib/reveal";
import { smooth } from "../lib/smooth";
import { traeResultados } from "../lib/preload";
import { scrollToTop } from "../lib/scroll";
import { useLang, pick as byLang } from "../lib/i18n";
import { EngineContext, OpenTeamContext, makeEngine } from "../lib/engine";
import { BRAND, SB_URL, dateParts, dayShort, daysOf, madridNow, groupsOf, koWinner, sbHeaders, tournamentTag, type G, type Match, type ResultRow, type Tournament, infoFor } from "../lib/tournament";
import { getTournament } from "../lib/editions";
import { finalSpot, groupMatchesOf, resolveSeeds } from "../lib/seeds";
import type { useTheme } from "../lib/useTheme";

export type TabId = "inicio" | "partidos" | "clasificacion" | "fases" | "mas" | "equipo";
const TAB_IDS: TabId[] = ["inicio", "partidos", "clasificacion", "fases", "mas"];
const NAV: { id: Exclude<TabId, "equipo">; label: string; icon: IconName }[] = [
  { id: "inicio", label: "Inicio", icon: "home" }, { id: "partidos", label: "Partidos", icon: "ball" }, { id: "clasificacion", label: "Clasificaciones", icon: "table" }, { id: "fases", label: "Fases", icon: "trophy" }, { id: "mas", label: "Más", icon: "more" },
];
const VISITOR_KEY = "derio-cup-visitor";
type Scores = Record<string, [number, number]>;
type Results = Record<string, ResultRow>;

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k: string) => { try { localStorage.removeItem(k); } catch {} },
};
/** Ruta actual a partir del hash: «#partidos», «#equipo/derio»… */
const routeFromHash = (teams: string[]): { tab: TabId; team: string | null } => {
  const h = window.location.hash.replace("#", "");
  if (h.startsWith("equipo/")) { const id = decodeURIComponent(h.slice(7)); if (teams.includes(id)) return { tab: "equipo", team: id }; }
  return { tab: TAB_IDS.includes(h as TabId) ? (h as TabId) : "inicio", team: null };
};

/** Modo web (?web=1, incrustada en cdderio.com): torneos como pestañas en la cabecera y cambio de torneo desde ahí. */
export type WebMode = { tournaments: Tournament[]; onSwitch: (id: string) => void; onChooser: () => void };
/** Torneo repartido en varios días (fases finales del 2016): pestañas de día en la cabecera. */
export type DaysMode = { tournaments: Tournament[]; onSwitch: (id: string) => void };

export function TournamentApp({ tn: tn0, onExit, themeCtl, web, days }: { tn: Tournament; onExit: () => void; themeCtl: ReturnType<typeof useTheme>; web?: WebMode; days?: DaysMode }) {
  // Plazas que salen de la clasificación de otro torneo (fases finales): se rellenan con sus resultados.
  const parent = tn0.seedsFrom ? getTournament(tn0.seedsFrom) : null;
  // Arranca ya con la clasificación de la fase de grupos guardada (la de este día o, si no, la de los grupos): sin enseñar «3.º Grupo A» mientras carga.
  const [parentMs, setParentMs] = useState<Match[] | null>(() => {
    if (!parent || typeof window === "undefined") return null;
    try {
      const own = JSON.parse(store.get("derio-cup-cache-v2:" + tn0.id) || "null");
      if (own?.seeds) return groupMatchesOf(parent, own.seeds);
      const pc = JSON.parse(store.get("derio-cup-cache-v2" + (parent.idPrefix ? ":" + parent.id : "")) || "null");
      if (pc?.scores) return groupMatchesOf(parent, Object.entries(pc.scores as Record<string, [number, number]>).map(([match_id, [h, a]]) => ({ match_id, home_score: h, away_score: a } as ResultRow)));
    } catch {}
    return null;
  });
  /** 2016: resultados de los días de fases finales (27 y 28), para rellenar sus cruces en la vista previa de «Fases». */
  const [finalsRows, setFinalsRows] = useState<ResultRow[]>([]);
  const tn = useMemo(() => (parentMs ? resolveSeeds(tn0, parentMs) : tn0), [tn0, parentMs]);
  /** Motor sin plazas resueltas: estable, para cargar datos (ids y prefijos no cambian al resolver). */
  const base = useMemo(() => makeEngine(tn0), [tn0]);
  const engine = useMemo(() => (tn === tn0 ? base : makeEngine(tn)), [tn, tn0, base]);
  // La edición original conserva sus claves antiguas para no perder la elección de equipo.
  const teamKey = tn.idPrefix ? "derio-cup-team:" + tn.id : "derio-cup-team", cacheKey = "derio-cup-cache-v2" + (tn.idPrefix ? ":" + tn.id : "");

  // Modo web: sin bienvenida ni «Elige tu equipo»; se entra con el Derio (o sin equipo) y se cambia desde la cabecera. No se lee ni se guarda el equipo de la app normal.
  const webTeam = tn.teams.some(x => x.id === "derio") ? "derio" : "neutral", [teamDlg, setTeamDlg] = useState(false);
  const [selected, setSelected] = useState<string | null>(() => web ? webTeam : store.get(teamKey)), [choosing, setChoosing] = useState<string | null>(null);
  /** Día de fases finales sin equipo elegido: se hereda el de la fase de grupos (su plaza de ese día, o sin equipo si juega el otro día). */
  const parentTeam = !web && parent ? store.get(parent.idPrefix ? "derio-cup-team:" + parent.id : "derio-cup-team") : null;
  const inheriting = !selected && !!parentTeam;
  const [tab, setTab] = useState<TabId>(() => routeFromHash(tn.teams.map(t => t.id)).tab), [viewTeam, setViewTeam] = useState<string | null>(() => routeFromHash(tn.teams.map(t => t.id)).team), [group, setGroup] = useState<G>(() => groupsOf(tn)[0] ?? "A"), [phase, setPhase] = useState<"oro" | "plata">("oro");
  const [scores, setScores] = useState<Scores>({}), [koResults, setKoResults] = useState<Results>({});
  const [fanCounts, setFanCounts] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState(false), [offline, setOffline] = useState(false), [syncing, setSyncing] = useState(false), [lastSync, setLastSync] = useState<Date | null>(null);
  const [rules, setRules] = useState(false), [fairplay, setFairplay] = useState(false), [askFeedback, setAskFeedback] = useState(false), [netDone, setNetDone] = useState(false);
  const tabsRef = useRef<HTMLUListElement>(null), mainRef = useRef<HTMLElement>(null), firstTab = useRef(true), tabRef = useRef<TabId>(tab), fromTab = useRef<TabId>("inicio");
  const { theme, resolved, setTheme, toggle } = themeCtl, { lang, t, locale } = useLang();
  const navLabel = byLang<Record<string, string>>(lang, { mas: "Info" }, { inicio: "Hasiera", partidos: "Partidak", clasificacion: "Sailkapenak", fases: "Faseak", mas: "Info" }, { inicio: "Accueil", partidos: "Matchs", clasificacion: "Classements", fases: "Phases", mas: "Infos" });

  /* ---- caché del último estado conocido ---- */
  useEffect(() => {
    try { const c = JSON.parse(store.get(cacheKey) || "null"); if (c) { setScores(c.scores || {}); setKoResults(c.ko || {}); if (parent && c.seeds) setParentMs(groupMatchesOf(parent, c.seeds)); setLoaded(true); } } catch {}
  }, [cacheKey, parent]);

  /* ---- navegación: cada pantalla es un paso del historial, así que Atrás (móvil/gesto) vuelve a la anterior ---- */
  /** Vuelta con el gesto del móvil: al deslizar, el sistema ya ha enseñado la pantalla anterior, así que sale tal cual, sin repetir la entrada. */
  const gesto = useRef(false), conBoton = useRef(false);
  useEffect(() => { tabRef.current = tab; }, [tab]);
  useEffect(() => {
    const ids = tn.teams.map(t => t.id);
    const on = (e: PopStateEvent) => {
      gesto.current = "hasUAVisualTransition" in e ? !!e.hasUAVisualTransition : !conBoton.current; conBoton.current = false;
      const r = routeFromHash(ids); setTab(r.tab); setViewTeam(r.team);
    };
    window.addEventListener("popstate", on); return () => window.removeEventListener("popstate", on);
  }, [tn]);
  const go = useCallback((t: TabId, o?: { group?: G; phase?: "oro" | "plata"; team?: string }) => {
    gesto.current = conBoton.current = false; // cerrar una ventana con el gesto no cambia de pantalla: que no se arrastre a la siguiente
    if (o?.group) setGroup(o.group);
    if (o?.phase) setPhase(o.phase);
    if (t === "equipo" && o?.team) { if (tabRef.current !== "equipo") fromTab.current = tabRef.current; setViewTeam(o.team); }
    const hash = t === "inicio" ? "" : t === "equipo" && o?.team ? "#equipo/" + encodeURIComponent(o.team) : "#" + t;
    if (window.location.hash !== hash) {
      // «dc» = posición dentro de la app; permite saber si «Volver» puede retroceder sin salir de ella.
      history.pushState({ dc: ((history.state?.dc as number | undefined) ?? 0) + 1 }, "", window.location.pathname + window.location.search + hash);
      setTab(t); setViewTeam(t === "equipo" ? o?.team ?? null : null);
    }
  }, []);
  const openTeam = useCallback((id: string) => go("equipo", { team: id }), [go]);
  /** «Volver»: al paso anterior si venimos de dentro de la app; si no, a Inicio. */
  const back = useCallback(() => { if (((history.state?.dc as number | undefined) ?? 0) > 0) { conBoton.current = true; history.back(); } else go("inicio"); }, [go]);
  // Antes de pintar: la pantalla nueva nunca se ve desplazada, así que iOS no llega a mostrar el difuminado del borde superior.
  useLayoutEffect(() => {
    if (firstTab.current) { firstTab.current = false; return; }
    scrollToTop();
    mainRef.current?.focus({ preventScroll: true });
  }, [tab, viewTeam]);

  /* ---- datos de este torneo ---- */
  const load = useCallback(async (manual = false) => {
    if (manual) setSyncing(true);
    try {
      const r = await traeResultados();
      if (!r.ok) throw new Error(String(r.status));
      const all: ResultRow[] = await r.json(), rows = all.filter(x => base.owns(x.match_id)), s: Scores = {}, k: Results = {};
      rows.forEach(x => { if (base.isGroupId(x.match_id)) s[x.match_id] = [x.home_score, x.away_score]; else k[x.match_id] = x; });
      // Resultados de grupos del torneo de origen (solo los necesarios para las plazas).
      let seeds: ResultRow[] | undefined;
      if (parent) {
        const pe = makeEngine(parent);
        seeds = all.filter(x => pe.owns(x.match_id) && pe.isGroupId(x.match_id)).map(x => ({ match_id: x.match_id, home_score: x.home_score, away_score: x.away_score, home_penalties: null, away_penalties: null }));
        const pm = groupMatchesOf(parent, seeds);
        setParentMs(prev => (prev && JSON.stringify(prev) === JSON.stringify(pm) ? prev : pm));
      }
      // Si la pantalla ya está a la vista, lo que cambie con los datos nuevos aparece tal cual, sin repetir la entrada (evita el parpadeo al cargar Inicio).
      if (mainRef.current?.querySelector('[data-rv="in"], [data-rv="done"]')) revealInstantly(800);
      if (tn0.finals) {
        const owners = tn0.finals.map(getTournament).filter((x): x is Tournament => !!x).map(makeEngine);
        const fr = all.filter(x => owners.some(e => e.owns(x.match_id)));
        setFinalsRows(prev => (JSON.stringify(prev) === JSON.stringify(fr) ? prev : fr));
      }
      setScores(s); setKoResults(k); setLastSync(new Date()); setOffline(false); setLoaded(true);
      store.set(cacheKey, JSON.stringify({ scores: s, ko: k, ...(seeds ? { seeds } : {}) }));
    } catch { setOffline(true); setLoaded(true); }
    finally { setNetDone(true); if (manual) setTimeout(() => setSyncing(false), 450); }
  }, [base, cacheKey, parent]);
  const loadFans = useCallback(async () => {
    try {
      const r = await fetch(SB_URL + "/rest/v1/derio_cup_fans?select=team_id", { headers: sbHeaders, cache: "no-store" });
      if (!r.ok) return;
      const rows: { team_id: string }[] = await r.json(), z: Record<string, number> = {};
      rows.forEach(x => { const id = base.fanTeam(x.team_id); if (id) z[id] = (z[id] || 0) + 1; });
      setFanCounts(z);
    } catch {}
  }, [base]);
  // Lápiz de la cabecera: solo para quien ha canjeado el código de responsable.
  const [isManager, setIsManager] = useState(false), [managerOpen, setManagerOpen] = useState(false);
  useEffect(() => {
    const read = () => { try { setIsManager(localStorage.getItem(AUTH_KEY) === ACCESS); } catch { setIsManager(false); } };
    read(); window.addEventListener("storage", read); window.addEventListener(MANAGER_ACCESS_EVENT, read);
    return () => { window.removeEventListener("storage", read); window.removeEventListener(MANAGER_ACCESS_EVENT, read); };
  }, []);
  useEffect(() => {
    load(); loadFans();
    // Refresco automático solo el día del torneo (hora de Madrid): cada minuto con la app a la vista y al volver a ella.
    // El resto de días se carga al abrir y con el botón de actualizar.
    const live = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
    const tday = daysOf(tn0); const isDay = () => tday.includes(live());
    const timer = setInterval(() => { if (isDay() && document.visibilityState === "visible") { load(); loadFans(); } }, 60000);
    const onVisible = () => { if (isDay() && document.visibilityState === "visible") load(); };
    window.addEventListener("online", onVisible); document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(timer); window.removeEventListener("online", onVisible); document.removeEventListener("visibilitychange", onVisible); };
  }, [load, loadFans, tn0]);

  const minuto = madridNow().mins; // los 3-0 de los equipos retirados entran al llegar la hora, aunque no haya datos nuevos
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ms = useMemo(() => engine.withScores(id => scores[id]), [engine, scores, minuto]);
  /* ---- días del torneo (2016: grupos 21-22, 27 y 28) ---- */
  const groupStage = tn0.finals ? tn0 : parent?.finals ? parent : null;
  const groupMs = tn0.finals ? (loaded ? ms : null) : parentMs;
  /** Fase de grupos terminada (todos sus partidos con resultado) o ya pasada: desde ahí salen los botones de día. */
  const groupsDone = !!groupStage && ((!!groupMs && groupMs.length > 0 && groupMs.every(m => m.hs !== null && m.as !== null)) || madridNow().date > daysOf(groupStage).at(-1)!);
  // Al terminar los grupos, una vez: si tu equipo juega el 27 o el 28, la app se pone en ese día (los botones siguen ahí para cambiar).
  useEffect(() => {
    if (web || !days || !tn0.finals || !groupsDone || !loaded) return;
    const k = "derio-cup-day-auto:" + tn0.id;
    if (store.get(k)) return;
    store.set(k, "1");
    if (!selected || selected === "neutral") return;
    const spot = finalSpot(tn0, selected, ms);
    if (spot) days.onSwitch(spot.tn.id);
  }, [web, days, tn0, groupsDone, loaded, selected, ms]);
  // Equipo heredado en el día de fases finales.
  useEffect(() => {
    if (!inheriting || !parent || !parentMs || !groupsDone) return;
    const spot = parentTeam === "neutral" ? null : finalSpot(parent, parentTeam!, parentMs);
    const id = spot && spot.tn.id === tn0.id ? spot.slot : "neutral";
    store.set(teamKey, id); setSelected(id);
    // Entró en el otro día (p. ej. desde la lista): la primera vez, al día en que juega su equipo.
    const k = "derio-cup-day-auto:" + parent.id;
    if (spot && spot.tn.id !== tn0.id && days && !store.get(k)) { store.set(k, "1"); days.onSwitch(spot.tn.id); }
  }, [inheriting, parent, parentMs, groupsDone, parentTeam, tn0, teamKey, days]);

  /* ---- torneo terminado (ya hay campeón de Oro y de Plata): se pide valorar la app en una ventana, una sola vez por dispositivo (si se cierra o se valora, no vuelve a salir).
         Sale al entrar si ya ha terminado y también en el momento en que termina; si hay otro diálogo abierto (p. ej. quien publica la final), espera a que se cierre. ---- */
  const tournamentOver = useMemo(() => !!tn.ko && (["Oro", "Plata"] as const).every(k => !!koWinner(engine.knockout(k, ms, koResults).find(g => g.round === "FINAL")!)), [engine, tn.ko, ms, koResults]);
  useEffect(() => {
    if (web || !netDone || !tournamentOver || selected === null || fairplay || askFeedback) return;
    if (askDismissed() || hasRatedAny()) return;
    // Espera a llevar 4 s seguidos con la pantalla libre: así primero se ve quién ha ganado.
    let id = 0, libre = 0;
    const mira = () => {
      libre = document.querySelector("dialog[open], .splash") || document.visibilityState !== "visible" ? 0 : libre + 1;
      if (libre > 4) { setAskFeedback(true); markAskDismissed(); } else id = window.setTimeout(mira, 1000);
    };
    mira();
    return () => window.clearTimeout(id);
  }, [netDone, tournamentOver, selected, fairplay, askFeedback, tn.id]);
  const closeFeedback = () => { setAskFeedback(false); markAskDismissed(); };

  /* ---- selección de equipo ---- */
  // Un registro por visitante y torneo: la afición de cada torneo se cuenta aparte.
  const registerFan = async (id: string) => {
    let vid = store.get(VISITOR_KEY);
    if (!vid) { vid = crypto.randomUUID(); store.set(VISITOR_KEY, vid); }
    try { await fetch(SB_URL + "/rest/v1/derio_cup_fans?on_conflict=visitor_id", { method: "POST", headers: { ...sbHeaders, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ visitor_id: tn.idPrefix ? vid + ":" + tn.id : vid, team_id: engine.fanKey(id), updated_at: new Date().toISOString() }) }); } catch {}
  };
  const pick = (id: string) => {
    if (choosing) return;
    setChoosing(id);
    registerFan(id).then(loadFans);
    setTimeout(() => { store.set(teamKey, id); smooth(() => { setSelected(id); setChoosing(null); setFairplay(true); }); scrollToTop(); history.replaceState(null, "", window.location.pathname); setTab("inicio"); }, 220);
  };
  const neutral = () => { store.set(teamKey, "neutral"); setSelected("neutral"); setFairplay(true); scrollToTop(); setTab("inicio"); };
  const changeTeam = () => { store.del(teamKey); setSelected(null); };
  const webPick = (id: string) => { setSelected(id); setTeamDlg(false); };
  const exit = () => { history.replaceState(null, "", window.location.pathname); onExit(); };

  // Cada vez que se cambia de pestaña entra todo en dominó (se corre antes de que el observador de cambios marque los recuadros nuevos).
  const dentro = useRef(false);
  useLayoutEffect(() => {
    mainRef.current?.toggleAttribute("data-gesto", gesto.current);
    if (gesto.current) revealInstantly(); else if (dentro.current) revealScreen();
    gesto.current = false; dentro.current = true;
  }, [tab, viewTeam]);
  useLayoutEffect(() => { const m = mainRef.current; return m ? startReveal(m) : undefined; }, [selected]); // antes del primer pintado: los recuadros nacen ocultos y no hay destello
  useSlider(tabsRef, "[aria-current=page]", tab + "|" + viewTeam + "|" + selected);
  // Fases finales en varios días (fuera del modo web): pestaña por día, con quién juega ese día.
  // 2016: solo cuando han terminado los grupos (21-22 dic); desde ahí siguen los tres, también el de los grupos, para poder consultar sus partidos.
  const dayList = !days ? [] : groupStage ? (groupsDone ? days.tournaments : []) : days.tournaments;
  const dayLabel = (x: Tournament) => { const ds = daysOf(x); return ds.length > 1 ? `${dateParts(ds[0], locale).day}-${dayShort(ds[ds.length - 1], locale)}` : dayShort(x.date, locale); };
  const dayTabs = !web && days && dayList.length > 1 ? <DayTabs list={dayList} current={tn.id} onSwitch={id => { if (groupStage) store.set("derio-cup-day-auto:" + groupStage.id, "1"); days.onSwitch(id); }} label={dayLabel} note={x => (x.finals ? t("Grupos", "Multzoak", "Groupes") : x.dayNote ? byLang(lang, ...x.dayNote).replace(/ (y|eta|et) /, " • ").replaceAll(".º", "º") : null)} aria={t("Día", "Eguna", "Jour")} /> : null;
  const validTeam = selected === "neutral" || (!!selected && tn.teams.some(t => t.id === selected));
  if (!validTeam && !web && !inheriting) return <EngineContext.Provider value={engine}><Welcome choosing={choosing} onPick={pick} onNeutral={neutral} onBack={exit} dayTabs={dayTabs} /></EngineContext.Provider>;
  const mine = validTeam ? selected! : inheriting ? "neutral" : webTeam;

  const tnTabs = (cls: string) => web && web.tournaments.length > 1 ? <div className={"web-tn " + cls} role="group" aria-label={t("Torneo", "Txapelketa", "Tournoi")}>{web.tournaments.map(x => <button key={x.id} type="button" aria-current={x.id === tn.id ? "true" : undefined} onClick={() => x.id !== tn.id && web.onSwitch(x.id)}>{webTabLabel(x, locale)}</button>)}</div> : null;
  const activeNav = tab === "equipo" ? (viewTeam === mine ? "inicio" : fromTab.current) : tab;
  return (
    <EngineContext.Provider value={engine}>
      <OpenTeamContext.Provider value={openTeam}>
      <div className="app">
        <a className="skip" href="#contenido" onClick={e => { e.preventDefault(); mainRef.current?.focus(); }}>{t("Saltar al contenido", "Joan edukira", "Aller au contenu")}</a>
        <header className="app-header">
          <div className={"app-header-in" + (isManager && mine !== "neutral" ? " llena" : "")}>
            <button type="button" className="brand" onClick={() => go("inicio")} aria-label={`${BRAND} ${tn.category}, ${t("ir al inicio", "joan hasierara", "aller à l’accueil")}`}>
              <CupMark size={30} className="brand-grad" />
              <span><TituloNavidad><BrandName as="b" /></TituloNavidad><small>{tournamentTag(tn, locale)}</small></span>
            </button>
            {web && <nav className="web-nav" aria-label={t("Navegación principal", "Nabigazio nagusia", "Navigation principale")}>
              {NAV.map(n => <button key={n.id} type="button" aria-current={activeNav === n.id ? "page" : undefined} onClick={() => go(n.id)}>{navLabel[n.id] ?? n.label}</button>)}
            </nav>}
            {tnTabs("web-tn-d")}
            <div className="header-actions">
              {web && <button type="button" className="icon-btn" aria-label={t("Cambiar de equipo", "Aldatu taldea", "Changer d’équipe")} onClick={() => setTeamDlg(true)}><Icon name="switch" size={20} /></button>}
              {mine !== "neutral" && <button type="button" className="icon-btn avatar" aria-label={t("Mi equipo: ", "Nire taldea: ", "Mon équipe : ") + engine.T(mine).name} onClick={() => go("equipo", { team: mine })}><Crest id={mine} size={26} /></button>}
              {isManager && <button type="button" className="icon-btn edit-btn" aria-label={t("Gestión de resultados", "Emaitzen kudeaketa", "Gestion des scores")} onClick={() => setManagerOpen(true)}><Icon name="pencil" size={20} /></button>}
              <button type="button" className={"icon-btn" + (syncing ? " is-spinning" : "")} aria-label={t("Actualizar resultados", "Eguneratu emaitzak", "Actualiser les scores")} onClick={() => load(true)}><Icon name="refresh" size={20} /></button>
              <button type="button" className="icon-btn" aria-label={resolved === "dark" ? t("Cambiar a modo claro", "Aldatu modu argira", "Passer en mode clair") : t("Cambiar a modo oscuro", "Aldatu modu ilunera", "Passer en mode sombre")} onClick={toggle}><Icon name={resolved === "dark" ? "sun" : "moon"} size={20} /></button>
            </div>
          </div>
          {tnTabs("web-tn-m")}
          {dayTabs}
        </header>
        {isManager && managerOpen && <Manager ms={ms} koResults={koResults} setKoResults={setKoResults} scores={scores} setScores={setScores} onClose={() => setManagerOpen(false)} />}

        {offline && <div className="banner" role="status"><Icon name="wifi" size={18} /><span>{t("Sin conexión. Mostrando los últimos datos guardados.", "Ez dago konexiorik. Gordetako azken datuak ikusten ari zara.", "Hors connexion. Affichage des dernières données enregistrées.")}</span><button type="button" onClick={() => load(true)}>{t("Reintentar", "Saiatu berriro", "Réessayer")}</button></div>}

        <main id="contenido" ref={mainRef} tabIndex={-1} className="main" aria-busy={!loaded}>
          <RepartoNavidad visita={tab}>
          {tab === "inicio" && <Home ms={ms} koResults={koResults} selected={mine} fanCounts={fanCounts} loaded={loaded} go={go} />}
          {tab === "partidos" && <Partidos ms={ms} koResults={koResults} />}
          {tab === "clasificacion" && <Clasificacion group={group} setGroup={setGroup} ms={ms} onRules={() => setRules(true)} />}
          {tab === "fases" && <Fases kind={phase} setKind={setPhase} ms={ms} koResults={koResults} finalsRows={finalsRows} />}
          {tab === "equipo" && viewTeam && <Team key={viewTeam} id={viewTeam} ms={ms} koResults={koResults} back={back} isMine={viewTeam === mine} goGroup={g => go("clasificacion", { group: g })} />}
          {tab === "mas" && <More ms={ms} koResults={koResults} setKoResults={setKoResults} scores={scores} setScores={setScores} changeTeam={changeTeam} changeTournament={web ? web.onChooser : exit} theme={theme} setTheme={setTheme} />}
          {lastSync && tab !== "mas" && <p key={tab} className="sync-note">{t("Actualizado a las ", "Eguneratuta: ", "Mis à jour à ")}{lastSync.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" })}</p>}
          </RepartoNavidad>
        </main>

        {createPortal(<nav className="tabbar" aria-label={t("Navegación principal", "Nabigazio nagusia", "Navigation principale")}>
          <ul ref={tabsRef}>
            <span className="tb-ind" aria-hidden="true" />
            {NAV.map(n => (
              <li key={n.id}><button type="button" aria-current={activeNav === n.id ? "page" : undefined} onClick={() => go(n.id)}>{n.id === "fases" ? <CupMark size={22} className="tab-cup" /> : <Icon name={n.icon} size={24} />}<span>{navLabel[n.id] ?? n.label}</span></button></li>
            ))}
          </ul>
        </nav>, document.body)}

        {teamDlg && <Dialog title={t("Cambiar de equipo", "Aldatu taldea", "Changer d’équipe")} onClose={() => setTeamDlg(false)}>
          <div className="web-teams">
            <button type="button" className={"web-team" + (mine === "neutral" ? " on" : "")} onClick={() => webPick("neutral")}><CupMark size={26} /><b>{t("Sin equipo (ver todo)", "Talderik gabe (dena ikusi)", "Sans équipe (tout voir)")}</b></button>
            {tn.teams.map(x => <button key={x.id} type="button" className={"web-team" + (mine === x.id ? " on" : "")} onClick={() => webPick(x.id)}><Crest id={x.id} size={26} /><b>{x.name}</b></button>)}
          </div>
        </Dialog>}
        {askFeedback && <FeedbackPopup onClose={closeFeedback} />}
        {fairplay && <Dialog title={t("¡ANIMA A TU EQUIPO!", "ANIMATU ZURE TALDEA!", "ENCOURAGEZ VOTRE ÉQUIPE !")} onClose={() => setFairplay(false)} compact centered>
          <div className="fairplay">
            <span className="fairplay-ico" role="img" aria-label={t("Familias animando juntas", "Familiak elkarrekin animatzen", "Des familles qui encouragent ensemble")}><i className="fp-arm l" /><i className="fp-arm r" /><i className="fp-body" /></span>
            <p>{t("Lo importante no es el resultado, es que los niños y niñas disfruten del día.", "Garrantzitsuena ez da emaitza, haurrek egunaz gozatzea baizik.", "L’important n’est pas le résultat : c’est que les enfants profitent de leur journée.")}</p>
            <p>{t("Los insultos y faltas de respeto desde la grada podrán ser motivo de expulsión de las instalaciones.", "Harmailatik egindako irainak eta errespetu faltak instalazioetatik kanporatzeko arrazoi izan daitezke.", "Les insultes et les manques de respect depuis la tribune pourront entraîner l’expulsion du stade.")}</p>
            <p className="fairplay-key">{t("RESPETA al rival,", "ERRESPETATU aurkaria,", "RESPECTEZ l’adversaire,")}<br />{t("RESPETA a los árbitros,", "ERRESPETATU epaileak,", "RESPECTEZ les arbitres,")}<br />{t("RESPETA los valores de este deporte.", "ERRESPETATU kirol honen balioak.", "RESPECTEZ les valeurs de ce sport.")}</p>
            <button type="button" className="btn btn-primary block" onClick={() => setFairplay(false)}>{t("Entendido", "Ados", "Compris")}</button>
          </div>
        </Dialog>}
        {rules && <Dialog title={t("Criterios de desempate", "Berdinketa hausteko irizpideak", "Critères de départage")} onClose={() => setRules(false)}><div className="prose"><p>{t("Si dos o más equipos de un grupo empatan a puntos, se desempata por este orden:", "Multzo bateko bi talde edo gehiagok puntu berdinak badituzte, berdinketa hurrenkera honetan hausten da:", "Si deux équipes ou plus d’un même groupe sont à égalité de points, elles sont départagées dans l’ordre suivant :")}</p><ol>{infoFor(tn, lang).tiebreaks.map(x => <li key={x}>{x}</li>)}</ol></div></Dialog>}
      </div>
      </OpenTeamContext.Provider>
    </EngineContext.Provider>
  );
}

/** Botones de día del torneo (2016: 21-22 · 27 · 28): el recuadro se desliza al día elegido, como en los grupos, y después cambia la pantalla. */
function DayTabs({ list, current, onSwitch, label, note, aria }: { list: Tournament[]; current: string; onSwitch: (id: string) => void; label: (x: Tournament) => string; note: (x: Tournament) => string | null; aria: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const on = pending ?? current;
  useSlider(ref, "[data-on]", on);
  const pick = (id: string) => {
    if (id === on) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return onSwitch(id);
    setPending(id);
    setTimeout(() => onSwitch(id), 340); // casi al final del deslizamiento (.42s): el cambio de día llega con el recuadro ya en su sitio
  };
  return (
    <div ref={ref} className="day-tn" role="group" aria-label={aria}>
      <span className="slide-ind" aria-hidden="true" />
      {list.map(x => { const n = note(x); return <button key={x.id} type="button" data-on={x.id === on ? "" : undefined} aria-current={x.id === current ? "true" : undefined} onClick={() => pick(x.id)}><b>{label(x)}</b>{n && <span>{n}</span>}</button>; })}
    </div>
  );
}
