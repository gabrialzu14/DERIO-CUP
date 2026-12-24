"use client";
import { Apoya, Cuelga, useSitio } from "./Navidad";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Crest, MatchRow, TabPanel, TeamLink, TeamName, Tabs } from "./ui";
import { Icon } from "./icons";
import { useEngine } from "../lib/engine";
import { useLang } from "../lib/i18n";
import { groupName } from "../lib/labels";
import { useWebWide } from "../lib/web";
import { byTime, type G, type Match } from "../lib/tournament";

export function Clasificacion({ group, setGroup, ms, onRules }: { group: G; setGroup: (g: G) => void; ms: Match[]; onRules: () => void }) {
  const { tn, T, groups, complete, table, zoneFor } = useEngine(), { t, lang } = useLang(), eu = lang === "eu";
  const tb = table(group, ms), gm = ms.filter(m => m.group === group).sort(byTime);
  const rounds = [gm.slice(0, 2), gm.slice(2, 4), gm.slice(4, 6)];
  const done = complete(group, ms), wide = useWebWide();
  // Navidad: un adorno cuelga de la tabla, a la derecha de la leyenda (con el grupo cerrado no cabe y cuelga de la jornada 1 o de la 2), y otro se apoya en el último partido de una jornada.
  const sitio = useSitio(), tabla = sitio !== null && !done, cuelga = sitio === null || tabla ? -1 : sitio % 2, apoya = sitio === null ? -1 : tabla ? sitio % 3 : cuelga ? 0 : 2;
  // Modo web en pantalla ancha: todos los grupos a la vez (2×2).
  if (wide) return (
    <div className="screen">
      <div className="screen-title-row"><h1 className="screen-title">{t("Clasificaciones", "Sailkapenak", "Classements")}</h1><button type="button" className="link-btn" onClick={onRules}><Icon name="sort" size={18} strokeWidth={2.6} className="icon sort-ico" />{t("Desempates", "Irizpideak", "Départage")}</button></div>
      <div className="grid-2x2">
        {groups.map(g => { const gms = ms.filter(m => m.group === g).sort(byTime); return (
          <section key={g} className="group-block">
            <h2 className="list-title">{groupName(g, lang)}</h2>
            <GroupTable group={g} ms={ms} />
            {[gms.slice(0, 2), gms.slice(2, 4), gms.slice(4, 6)].map((round, i) => (
              <div key={i} className="slot"><h3 className="slot-time">{t(`Jornada ${i + 1}`, `${i + 1}. jardunaldia`, `${i + 1}${i ? "e" : "re"} journée`)}<small>{round[0]?.time}</small></h3><div className="match-list">{round.map(m => <MatchRow key={m.id} m={m} />)}</div></div>
            ))}
          </section>); })}
      </div>
    </div>
  );
  return (
    <div className="screen">
      <div className="screen-title-row"><h1 className="screen-title">{t("Clasificaciones", "Sailkapenak", "Classements")}</h1><button type="button" className="link-btn" onClick={onRules}><Icon name="sort" size={18} strokeWidth={2.6} className="icon sort-ico" />{t("Desempates", "Irizpideak", "Départage")}</button></div>
      <Tabs label={t("Grupo", "Multzoa", "Groupe")} idPrefix="grupo" value={group} onChange={setGroup} items={groups.map(g => ({ key: g, label: groupName(g, lang), ariaLabel: groupName(g, lang) }))} />
      <TabPanel idPrefix="grupo" tab={group}>
        <GroupTable group={group} ms={ms} adorno={tabla && <Cuelga />} />
        {rounds.map((round, i) => (
          <section key={i} className={"slot" + (i === cuelga ? " nv-sitio" : "")}><h3 className="slot-time">{t(`Jornada ${i + 1}`, `${i + 1}. jardunaldia`, `${i + 1}${i ? "e" : "re"} journée`)}<small>{round[0]?.time}</small></h3><div className="match-list">{round.map((m, n) => <MatchRow key={m.id} m={m} adorno={i === apoya && n === round.length - 1 && <Apoya />} />)}</div>{i === cuelga && <Cuelga />}</section>
        ))}
      </TabPanel>
    </div>
  );
}

/** Tabla de un grupo (también en el perfil de equipo, con ese equipo destacado). */
export function GroupTable({ group, ms, highlight, adorno }: { group: G; ms: Match[]; highlight?: string; adorno?: ReactNode }) {
  const { tn, T, groups, complete, table } = useEngine(), { t } = useLang();
  const tb = table(group, ms), done = complete(group, ms);
  // Cuando cambia el orden (llega un resultado), cada fila se desliza desde su posición anterior (técnica FLIP).
  const card = useRef<HTMLDivElement>(null), prev = useRef<{ group: G; top: Map<string, number> } | null>(null);
  useLayoutEffect(() => {
    const rows = Array.from(card.current?.querySelectorAll<HTMLElement>("[data-team]") ?? []);
    const top = new Map(rows.map(r => [r.dataset.team!, r.offsetTop]));
    const before = prev.current;
    if (before && before.group === group && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rows.forEach(r => {
        const old = before.top.get(r.dataset.team!), dy = old === undefined ? 0 : old - r.offsetTop;
        if (Math.abs(dy) < 1) return;
        // Cada fila se desliza como una tarjeta hasta su nuevo puesto: la que sube se eleva con un toque verde,
        // la que baja se desliza con la misma curva con un toque rojo; las dos se ven en todo momento.
        const up = dy > 0, tint = up ? "color-mix(in srgb, var(--green) 10%, var(--surface))" : "color-mix(in srgb, var(--red) 9%, var(--surface))";
        const shadow = "0 12px 26px -12px rgba(12,27,51,.45)";
        r.animate([
          { transform: `translateY(${dy}px) scale(1)`, background: "var(--surface)", boxShadow: "0 0 0 transparent", borderRadius: "12px", position: "relative", zIndex: up ? 2 : 3 },
          { transform: `translateY(${dy * 0.5}px) scale(1.03)`, background: tint, boxShadow: shadow, borderRadius: "12px", position: "relative", zIndex: up ? 2 : 3, offset: 0.5 },
          { transform: "none", background: tint, boxShadow: "0 0 0 transparent", borderRadius: "12px", position: "relative", zIndex: up ? 2 : 3, offset: 0.85 },
          { transform: "none", background: "var(--surface)", boxShadow: "0 0 0 transparent", borderRadius: "12px", position: "relative", zIndex: up ? 2 : 3 },
        ], { duration: 1100, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
      });
    }
    prev.current = { group, top };
  });
  return (
    <>
        <div ref={card} className="table-card" role="table" aria-label={t(`Clasificación del grupo ${group}`, `${group} multzoaren sailkapena`, `Classement du groupe ${group}`)}>
        <div className="trow thead" role="row"><span role="columnheader" className="c-pos">#</span><span role="columnheader" className="c-team">{t("Equipo", "Taldea", "Équipe")}</span><span role="columnheader" title={t("Partidos jugados", "Jokatutako partidak", "Matchs joués")}>{t("PJ", "JP", "J")}</span><span role="columnheader" title={t("Goles a favor", "Aldeko golak", "Buts marqués")}>{t("GF", "GA", "BP")}</span><span role="columnheader" title={t("Goles en contra", "Kontrako golak", "Buts encaissés")}>{t("GC", "GK", "BC")}</span><span role="columnheader" title={t("Diferencia de goles", "Gol-diferentzia", "Différence de buts")}>{t("DG", "GD", "Diff")}</span><span role="columnheader" className="c-pts">{t("Pts", "P", "Pts")}</span></div>
        {tb.map((r, i) => (
          <div key={r.id} data-team={r.id} role="row" className={"trow " + (i < 2 ? "p-oro" : "p-plata") + (r.id === highlight ? " is-me" : "")}>
            <span role="cell" className="c-pos"><b>{i + 1}</b></span>
            <span role="cell" className="c-team"><TeamLink id={r.id} className="c-link"><Crest id={r.id} size={28} /><strong><TeamName name={T(r.id).name} out={T(r.id).out} /></strong></TeamLink></span>
            <span role="cell">{r.pj}</span><span role="cell">{r.gf}</span><span role="cell">{r.gc}</span><span role="cell">{r.dg > 0 ? "+" + r.dg : r.dg}</span><span role="cell" className="c-pts"><b>{r.pts}</b></span>
          </div>))}
      </div>
      <div className="legend"><span><i className="dot gold" />{t("Fase Oro", "Urrezko fasea", "Phase Or")}</span><span><i className="dot silver" />{t("Fase Plata", "Zilarrezko fasea", "Phase Argent")}</span>{done && <span className="done"><Icon name="check" size={14} />{t("Grupo cerrado", "Multzoa itxita", "Groupe terminé")}</span>}{adorno}</div>
    </>
  );
}
