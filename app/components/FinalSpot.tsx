"use client";
import { NieveTarjeta } from "./Navidad";
import type { CSSProperties } from "react";
import { Crest, MatchRow } from "./ui";
import { EngineContext, OpenTeamContext, type Engine } from "../lib/engine";
import { useLang } from "../lib/i18n";
import { fieldName } from "../lib/labels";
import { clubTone } from "../lib/crests";
import { dateParts, type Match, type Tournament } from "../lib/tournament";

export type Spot = { tn: Tournament; engine: Engine; slot: string; group: string; pos: number; from: string; matches: Match[] };

/** «2.º del Grupo A → domingo 27 de diciembre, Grupo B de la fase final». */
function useSpotText(spot: Spot) {
  const { t, locale } = useLang(), d = dateParts(spot.tn.date, locale);
  const pos = t(`${spot.pos}.º`, `${spot.pos}.a`, `${spot.pos}${spot.pos === 1 ? "er" : "e"}`);
  return {
    day: d.long,
    line: t(`Ha quedado ${pos} del Grupo ${spot.from}. Juega la fase final el ${d.long.toLowerCase()}, en el Grupo ${spot.group} de ese día.`, `${spot.from} multzoko ${pos} geratu da. Azken fasea ${d.long} jokatuko du, egun horretako ${spot.group} multzoan.`, `${pos} du groupe ${spot.from}. Phase finale le ${d.long.toLowerCase()}, dans le groupe ${spot.group} de ce jour-là.`),
  };
}

/** Perfil del equipo: sus partidos de la fase final (con los datos del día, sin perfiles que abrir: son de otro torneo). */
export function FinalSpotSection({ spot }: { spot: Spot }) {
  const { t } = useLang(), { line } = useSpotText(spot);
  return (
    <section>
      <h2 className="list-title">{t("Fase final", "Azken fasea", "Phase finale")} · {t(`Grupo ${spot.group}`, `${spot.group} multzoa`, `Groupe ${spot.group}`)}</h2>
      <p className="note">{line}</p>
      <EngineContext.Provider value={spot.engine}><OpenTeamContext.Provider value={null}>
        <div className="match-list">{spot.matches.map(m => <MatchRow key={m.id} m={m} />)}</div>
      </OpenTeamContext.Provider></EngineContext.Provider>
    </section>
  );
}

/** Tarjeta «Mi equipo» de Inicio cuando ya ha terminado su grupo: su primer partido de la fase final. */
export function FinalSpotCard({ spot, onOpen }: { spot: Spot; onOpen: () => void }) {
  const { t: tr, lang, locale } = useLang();
  const first = spot.matches[0], T = spot.engine.T, me = T(spot.slot), opp = first ? (first.home === spot.slot ? first.away : first.home) : null;
  const tone = clubTone(me.crest ?? me.name, spot.slot), d = dateParts(spot.tn.date, locale);
  return (
    <EngineContext.Provider value={spot.engine}>
      <button type="button" className="team-card" onClick={onOpen} aria-label={`${tr("Mi equipo", "Nire taldea", "Mon équipe")}: ${me.name}. ${tr("Fase final", "Azken fasea", "Phase finale")}, ${d.long}, ${first ? `${first.time}, ${fieldName(first.field, lang)}, ${tr("contra", "eta", "contre")} ${opp ? T(opp).name : ""}` : ""}`} style={{ "--tc-bg": tone.bg, "--tc-fg": tone.fg } as CSSProperties}>
        <NieveTarjeta />
        <span className="team-card-label">
          <span>{tr("Fase final", "Azken fasea", "Phase finale")}</span>
          <span className="team-card-where">{d.short} · {tr(`Grupo ${spot.group}`, `${spot.group} multzoa`, `Groupe ${spot.group}`)}</span>
        </span>
        {first && opp && (
          <span className="duel">
            <span className="duel-side"><Crest id={spot.slot} size={56} className="duel-crest" onColor /><b>{me.name}</b></span>
            <span className="duel-mid"><b>{first.time}</b><small>{fieldName(first.field, lang)}</small></span>
            <span className="duel-side"><Crest id={opp} size={56} className="duel-crest" onColor /><b>{T(opp).name}</b></span>
          </span>
        )}
      </button>
    </EngineContext.Provider>
  );
}
