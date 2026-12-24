"use client";
import { useId, useState, type CSSProperties } from "react";
import { CupMark } from "./ui";
import { LangToggle } from "./LanguageScreen";
import { Apoya, EguberriPortada, RepartoNavidad } from "./Navidad";
import { Icon } from "./icons";
import { SPONSORS, sponsorAsset } from "../lib/sponsors";
import { pick, useLang, type Lang } from "../lib/i18n";
import { BRAND, dateParts, daysOf, daysUntil, madridNow, tournamentTag, type Tournament } from "../lib/tournament";
import { siblingsOf } from "../lib/editions";

const when = (iso: string, lang: Lang) => { const d = daysUntil(iso); if (d < 0) return pick(lang, "Finalizado", "Amaituta", "Terminé"); return pick(lang, d <= 0 ? "Hoy" : d === 1 ? "Mañana" : `En ${d} días`, d <= 0 ? "Gaur" : d === 1 ? "Bihar" : `${d} egun barru`, d <= 0 ? "Aujourd'hui" : d === 1 ? "Demain" : `Dans ${d} jours`); };

/** Pantalla previa: logo grande y la lista de próximos torneos (uno por día). */
export function Landing({ tournaments, onSelect, themeButton }: { tournaments: Tournament[]; onSelect: (id: string) => void; themeButton: React.ReactNode }) {
  const uid = useId(), { t: tr, lang, locale } = useLang();
  const [sitio] = useState(() => Math.floor(Math.random() * 60)); // Navidad: tarjeta en cuya base se apoya el adorno
  return (
    <main className="landing">
      <div className="landing-theme"><LangToggle /></div>
      <header className="landing-head">
        <CupMark size={150} className="landing-cup brand-grad" />
        <h1 className="wordmark"><b>DERIO</b><span>CUP</span></h1>
        <EguberriPortada />
        <p>{tr("Organizado por el CD Derio", "CD Deriok antolatua", "Organisée par le CD Derio")}</p>
      </header>

      <section aria-labelledby={uid + "-t"} className="landing-list">
        <h2 id={uid + "-t"} className="list-title">{tr("Torneos", "Txapelketak", "Tournois")}</h2>
        {tournaments.length === 0 && (
          <div className="empty"><Icon name="calendar" size={28} /><b>{tr("No hay torneos próximos", "Oraingoz ez dago txapelketarik", "Aucun tournoi à venir")}</b><p>{tr("Cuando se publique el siguiente aparecerá aquí.", "Hurrengoa argitaratzen denean hemen agertuko da.", "Le prochain apparaîtra ici dès sa publication.")}</p></div>
        )}
        {tournaments.map((t, i) => {
          const ds = siblingsOf(t).flatMap(daysOf), p = dateParts(ds[0], locale), next = ds.find(d => d >= madridNow().date) ?? ds[ds.length - 1];
          return (
            <button key={t.id} type="button" className={"tourney-card" + (daysUntil(ds[ds.length - 1]) < 0 ? " is-finished" : "")} onClick={() => onSelect(t.id)} aria-label={`${BRAND} ${tournamentTag({ ...t, date: ds[0], dates: ds }, locale)}`}>
              <span className={"date-tile" + (ds.length > 1 ? " multi" : "") + (lang === "eu" ? " month-first" : "")}><b>{ds.length > 1 ? ds.map(d => dateParts(d, locale).day).join("·") : p.day}</b><small>{p.monthShort}</small></span>
              <span className="tourney-text">
                <b>{t.category}</b>
                <span className="when-pill"><i aria-hidden="true" />{when(next, lang)}</span>
              </span>
              <Icon name="chevron" size={20} className="icon" />
              {i === sitio % tournaments.length && <RepartoNavidad visita="portada"><Apoya /></RepartoNavidad>}
            </button>
          );
        })}
      </section>
      <section className="sponsors" aria-labelledby={uid + "-s"}>
        <span className="sponsors-rule" aria-hidden="true" />
        <h2 id={uid + "-s"} className="sponsors-label">{tr("Colaboradores", "Laguntzaileak", "Collaborateurs")}</h2>
        <ul className="sponsors-list">
          {SPONSORS.map(s => {
            const asset = sponsorAsset(s.id);
            return (
              <li key={s.id}>
                {s.text || !asset
                  ? <span className="sponsor-text" style={{ "--h": s.height + "px" } as CSSProperties}>{s.text?.small && <small>{s.text.small}</small>}<b>{s.text?.main ?? s.name}</b></span>
                  : <span className="sponsor-logo" role="img" aria-label={s.name} style={{ "--h": s.height + "px", "--ar": asset.w / asset.h, "--src": `url(/patrocinadores/${s.id}.webp)` } as CSSProperties} />}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
