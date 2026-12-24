"use client";
import { Hueco } from "./Navidad";
import { useMemo, useState } from "react";
import { Crest, CupMark, FinalsTbd, KOGameRow, MatchRow, PhaseNote, TeamName, TabPanel, TeamLink, Tabs } from "./ui";
import { EngineContext, OpenTeamContext, makeEngine, useEngine } from "../lib/engine";
import { getTournament } from "../lib/editions";
import { groupMatchesOf, resolveSeeds } from "../lib/seeds";
import { useWebWide } from "../lib/web";
import { useLang } from "../lib/i18n";
import { fieldName, koCode, koLabel, phaseName, roundName } from "../lib/labels";
import { byTime, dateParts, groupsOf, koWinner, validKO, type KOGame, type KOKind, type Match, type ResultRow, type Tournament } from "../lib/tournament";

const ROUNDS = ["CF", "SF", "FINAL"] as const;

export function Fases({ kind, setKind, ms, koResults, finalsRows = [] }: { kind: "oro" | "plata"; setKind: (k: "oro" | "plata") => void; ms: Match[]; koResults: Record<string, ResultRow>; finalsRows?: ResultRow[] }) {
  const { tn, T, knockout } = useEngine(), { t, lang } = useLang(), eu = lang === "eu";
  const wide = useWebWide();
  if (!tn.ko && tn.finals) return <FinalsPreview ids={tn.finals} ms={ms} rows={finalsRows} />;
  if (!tn.ko) return <div className="screen"><h1 className="screen-title">{t("Fases finales", "Azken faseak", "Phases finales")}<Hueco i={0} paso={2} /></h1><FinalsTbd /></div>;
  // Modo web en pantalla ancha: el cuadro Oro y el Plata, lado a lado.
  if (wide) return (
    <div className="screen">
      <h1 className="screen-title">{t("Fases finales", "Azken faseak", "Phases finales")}<Hueco i={0} paso={2} /></h1>
      <div className="cols-2">{(["oro", "plata"] as const).map(k => <section key={k} className="phase-col"><h2 className="list-title"><i className={"dot " + (k === "oro" ? "gold" : "silver")} aria-hidden="true" />{phaseName(k === "oro" ? "Oro" : "Plata", lang)}</h2><WebPhase kind={k} ms={ms} koResults={koResults} /></section>)}</div>
    </div>
  );
  const K: KOKind = kind === "oro" ? "Oro" : "Plata";
  const games = knockout(K, ms, koResults), champ = koWinner(games.find(g => g.round === "FINAL")!);
  return (
    <div className="screen">
      <h1 className="screen-title">{t("Fases finales", "Azken faseak", "Phases finales")}<Hueco i={0} paso={2} /></h1>
      <Tabs label={t("Fase final", "Azken fasea", "Phase finale")} idPrefix="fases" value={kind} onChange={setKind} items={[
        { key: "oro", label: <><i className="dot gold" aria-hidden="true" />{phaseName("Oro", lang)}</> }, { key: "plata", label: <><i className="dot silver" aria-hidden="true" />{phaseName("Plata", lang)}</> },
      ]} />
      <TabPanel idPrefix="fases" tab={kind}>
        <PhaseNote kind={K} />
        <p className="note">{kind === "oro" ? t("Pasan los dos primeros de cada grupo.", "Multzo bakoitzeko lehen bi taldeak sailkatzen dira.", "Les deux premiers de chaque groupe se qualifient.") : t("Pasan el tercero y el cuarto de cada grupo.", "Multzo bakoitzeko hirugarren eta laugarren taldeak sailkatzen dira.", "Le troisième et le quatrième de chaque groupe se qualifient.")}</p>
        {champ && <div className={"champion " + kind}><CupMark size={30} /><div><small>{t(`Campeón Fase ${K}`, `${phaseName(K, "eu")}ren txapelduna`, `Vainqueur ${phaseName(K, "fr")}`)}</small><b>{T(champ).name}</b></div><Crest id={champ} size={52} /></div>}
        <Bracket kind={K} games={games} />
      </TabPanel>
    </div>
  );
}

/** Una fase final completa (aviso, quién pasa, campeón y cuadro); solo para el modo web en pantalla ancha. */
function WebPhase({ kind, ms, koResults }: { kind: "oro" | "plata"; ms: Match[]; koResults: Record<string, ResultRow> }) {
  const { T, knockout } = useEngine(), { t, lang } = useLang();
  const K: KOKind = kind === "oro" ? "Oro" : "Plata", games = knockout(K, ms, koResults), champ = koWinner(games.find(g => g.round === "FINAL")!);
  return (
    <>
      <PhaseNote kind={K} />
      <p className="note">{kind === "oro" ? t("Pasan los dos primeros de cada grupo.", "Multzo bakoitzeko lehen bi taldeak sailkatzen dira.", "Les deux premiers de chaque groupe se qualifient.") : t("Pasan el tercero y el cuarto de cada grupo.", "Multzo bakoitzeko hirugarren eta laugarren taldeak sailkatzen dira.", "Le troisième et le quatrième de chaque groupe se qualifient.")}</p>
      {champ && <div className={"champion " + kind}><CupMark size={30} /><div><small>{t(`Campeón Fase ${K}`, `${phaseName(K, "eu")}ren txapelduna`, `Vainqueur ${phaseName(K, "fr")}`)}</small><b>{T(champ).name}</b></div><Crest id={champ} size={52} /></div>}
      <Bracket kind={K} games={games} />
    </>
  );
}

export function Bracket({ kind, games, compact = false }: { kind: KOKind; games: KOGame[]; compact?: boolean }) {
  const { t, lang } = useLang(), eu = lang === "eu";
  const [view, setView] = useState<"lista" | "cuadro">("lista");
  // Rondas que tiene este torneo: 16 equipos → cuartos, semifinales y final; 8 equipos → semifinales y final.
  const rounds = ROUNDS.filter(r => games.some(g => g.round === r)), two = rounds.length === 2;
  return (
    <div className="bracket-block">
      <Tabs variant="underline" label={t("Vista de la Fase ", "Ikuspegia: ", "Affichage de la ") + phaseName(kind, lang)} idPrefix={"bk-" + kind + (compact ? "-c" : "")} value={view} onChange={setView} items={[{ key: "lista", label: t("Lista", "Zerrenda", "Liste") }, { key: "cuadro", label: t("Cuadro", "Koadroa", "Tableau") }]} />
      <TabPanel idPrefix={"bk-" + kind + (compact ? "-c" : "")} tab={view}>
        {view === "lista"
          ? rounds.map((r, n) => { const gs = games.filter(g => g.round === r).sort(byTime); return (
              <section key={r} className="ko-round"><h3>{roundName(r, lang)}{!compact && <Hueco i={n + 1} paso={2} />}</h3><div className="ko-list">{gs.map(g => <KOGameRow key={g.id} g={g} />)}</div></section>); })
          : <div className="bkv" role="region" aria-label={t("Cuadro de la Fase " + kind, phaseName(kind, "eu") + "ren koadroa", "Tableau de la " + phaseName(kind, "fr"))}>
              {/* Cuadro vertical: cada ronda debajo de la anterior; las parejas que se cruzan quedan en la misma columna */}
              {rounds.map((r, ci) => { const gs = games.filter(g => g.round === r).sort((a, b) => (r === "CF" ? ["CF1", "CF2", "CF3", "CF4"].indexOf(a.code) - ["CF1", "CF2", "CF3", "CF4"].indexOf(b.code) : a.code.localeCompare(b.code))); return (
                <section key={r} className={"bkv-round" + (r === "FINAL" ? " is-final" : "")}>
                  {ci > 0 && <div className="bkv-join" aria-hidden="true"><i /><i /></div>}
                  <h3>{roundName(r, lang)}</h3>
                  <div className="bkv-games">{gs.map(g => <BkGame key={g.id} g={g} />)}</div>
                </section>); })}
              {(() => { const f = games.find(g => g.round === "FINAL"), w = f && koWinner(f); return w ? <Champion id={w} gold={f!.kind === "Oro"} /> : null; })()}
            </div>}
      </TabPanel>
    </div>
  );
}

function Champion({ id, gold }: { id: string; gold: boolean }) {
  const { T } = useEngine(), { t } = useLang();
  return (
    <div className={"bkv-champ " + (gold ? "gold" : "silver")}>
      <Crest id={id} size={64} />
      <b>{T(id).name}</b>
      <small>{t("Campeón", "Txapelduna", "Champion")} · {gold ? t("Fase Oro", "Urrezko fasea", "Phase Or") : t("Fase Plata", "Zilarrezko fasea", "Phase Argent")}</small>
    </div>
  );
}

function BkGame({ g }: { g: KOGame }) {
  const { T } = useEngine(), { t: tr, lang } = useLang(), eu = lang === "eu";
  const valid = validKO(g), r = valid ? g.result : undefined, w = koWinner(g);
  const tie = !!r && r.home_score === r.away_score;
  const sides = [{ id: g.home, label: g.homeLabel, s: r?.home_score, p: r?.home_penalties }, { id: g.away, label: g.awayLabel, s: r?.away_score, p: r?.away_penalties }];
  return (
    <article className={"bk-game" + (g.round === "FINAL" ? " is-final " + (g.kind === "Oro" ? "gold" : "silver") : "")} aria-label={`${koCode(g.code, lang)}, ${g.time}, ${fieldName(g.field, lang)}`}>
      {g.round === "FINAL" && <CupMark size={22} className={"final-cup " + (g.kind === "Oro" ? "gold" : "silver")} />}
      <header><b>{koCode(g.code, lang)}</b><span>{g.time} · {fieldName(g.field, lang)}</span></header>
      {sides.map((t, i) => {
        const state = w && t.id ? (w === t.id ? " win" : " out") : "";
        const inner = <>
          {t.id ? <Crest id={t.id} size={24} /> : <i className="crest-ph sm" />}
          <span className={t.id ? "" : "tbd"}>{t.id ? T(t.id).name : koLabel(t.label, lang)}</span>
          {state === " out" && <span className="sr-only">{tr("(eliminado)", "(kanporatua)", "(éliminé)")}</span>}
          <strong>{t.s ?? "–"}{tie && t.p != null && <span className="pen"> ({t.p})</span>}</strong>
        </>;
        return t.id ? <TeamLink key={i} id={t.id} className={"bk-team" + state}>{inner}</TeamLink> : <div key={i} className={"bk-team" + state}>{inner}</div>;
      })}
    </article>
  );
}

/** Fases finales que se juegan otros días como torneos aparte (2016: 27 y 28 de diciembre). Mientras dura la fase de grupos
    se enseñan sus grupos y sus cuadros; las plazas («1.º Grupo A») se rellenan en cuanto termina cada grupo de origen. */
function FinalsPreview({ ids, ms, rows }: { ids: string[]; ms: Match[]; rows: ResultRow[] }) {
  const { t, lang, locale } = useLang();
  const days = useMemo(() => ids.map(getTournament).filter((x): x is Tournament => !!x).map(d => resolveSeeds(d, ms)), [ids, ms]);
  const [day, setDay] = useState(days[0]?.id ?? "");
  const cur = days.find(d => d.id === day) ?? days[0];
  const engine = useMemo(() => (cur ? makeEngine(cur) : null), [cur]);
  // Resultados de ese día: marcadores de sus grupos y, con los grupos terminados, los cruces de Oro y Plata ya con equipos.
  const dayMs = useMemo(() => (cur ? groupMatchesOf(cur, rows) : []), [cur, rows]);
  const dayKo = useMemo(() => Object.fromEntries(engine ? rows.filter(r => engine.owns(r.match_id) && !engine.isGroupId(r.match_id)).map(r => [r.match_id, r]) : []), [engine, rows]);
  if (!cur || !engine) return null;
  const note = (d: Tournament) => (d.dayNote ? (lang === "eu" ? d.dayNote[1] : lang === "fr" ? d.dayNote[2] : d.dayNote[0]) : "");
  return (
    <div className="screen">
      <h1 className="screen-title">{t("Fases finales", "Azken faseak", "Phases finales")}<Hueco i={0} paso={2} /></h1>
      <Tabs label={t("Día de las fases finales", "Azken faseen eguna", "Jour des phases finales")} idPrefix="fdays" value={cur.id} onChange={setDay} items={days.map(d => ({ key: d.id, label: <>{dateParts(d.date, locale).short}</> }))} />
      <TabPanel idPrefix="fdays" tab={cur.id}>
        <p className="note">{t(`${dateParts(cur.date, locale).long}: juegan el ${note(cur)} de cada grupo, en 4 grupos nuevos de 4 equipos. Después, Fase Oro y Fase Plata.`, `${dateParts(cur.date, "eu").long}: multzo bakoitzeko ${note(cur)} jokatzen dute, 4 taldeko 4 multzo berritan. Ondoren, Urrezko fasea eta Zilarrezko fasea.`, `${dateParts(cur.date, "fr").long} : les ${note(cur)} de chaque groupe jouent, répartis en 4 nouveaux groupes de 4. Ensuite, Phase Or et Phase Argent.`)}</p>
        {/* Las plazas aún no son equipos de este torneo: sin perfiles que abrir */}
        <EngineContext.Provider value={engine}><OpenTeamContext.Provider value={null}>
          <div className="fp-groups">
            {groupsOf(cur).map(g => (
              <section key={g} className="fp-group" aria-label={t(`Grupo ${g}`, `${g} multzoa`, `Groupe ${g}`)}>
                <h3>{t(`Grupo ${g}`, `${g} multzoa`, `Groupe ${g}`)}</h3>
                <ul>{cur.teams.filter(x => x.group === g).map(x => <li key={x.id} className={x.out ? "is-out" : ""}><Crest id={x.id} size={22} /><span className={x.name.includes("Grupo") ? "tbd" : ""}><TeamName name={x.name} out={x.out} /></span></li>)}</ul>
              </section>
            ))}
          </div>
          {/* Partidos de esos grupos: cada plaza muestra el equipo en cuanto termina su grupo de origen */}
          <h2 className="list-title">{t("Partidos de grupos", "Multzoetako partidak", "Matchs de groupes")}</h2>
          {[...new Set(dayMs.map(m => m.time))].sort().map(time => (
            <section key={time} className="slot"><h3 className="slot-time">{time}</h3>
              <div className="match-list">{dayMs.filter(m => m.time === time).sort(byTime).map(m => <MatchRow key={m.id} m={m} showGroup />)}</div></section>
          ))}
          {(["Oro", "Plata"] as const).map(K => (
            <section key={K} className="fp-phase">
              <h2 className="list-title"><i className={"dot " + (K === "Oro" ? "gold" : "silver")} aria-hidden="true" />{phaseName(K, lang)}</h2>
              <PhaseNote kind={K} />
              <Bracket kind={K} games={engine.knockout(K, dayMs, dayKo)} compact />
            </section>
          ))}
        </OpenTeamContext.Provider></EngineContext.Provider>
      </TabPanel>
    </div>
  );
}
