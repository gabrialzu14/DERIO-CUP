"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { getTournament } from "../lib/editions";
import { fieldInitial } from "../lib/labels";
import { useLang } from "../lib/i18n";
import { daysOf, type Tournament } from "../lib/tournament";

/* Esquema «Así funciona el torneo» para los torneos con fases finales en otros días (2016):
   fase de grupos → segunda fase de grupos → fase final. Se despliega hacia abajo, paso a paso, al abrir «Formato del torneo». */

const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const hhmm = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const range = (times: string[], minutes: number) => {
  const ms = times.map(toMin);
  return `${hhmm(Math.min(...ms))} – ${hhmm(Math.max(...ms) + minutes)}`;
};

/** El torneo de la fase de grupos del que salen los días finales (el propio, o el de origen de un día final). */
export function schemeRoot(tn: Tournament) {
  if (tn.finals) return tn;
  const p = tn.seedsFrom ? getTournament(tn.seedsFrom) : null;
  return p?.finals ? p : null;
}

/** Recuadro de un paso con su borde dibujado: dos trazos que salen del centro de arriba y se cierran abajo. */
function Step({ d, children }: { d: number; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null), [box, setBox] = useState<[number, number] | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setBox([el.offsetWidth, el.offsetHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  let paths: string[] = [];
  if (box) {
    const [w, h] = box, s = .75, r = 18 - s, x0 = s, y0 = s, x1 = w - s, y1 = h - s, cx = w / 2;
    paths = [
      `M${cx} ${y0}H${x0 + r}A${r} ${r} 0 0 0 ${x0} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 0 ${x0 + r} ${y1}H${cx}`,
      `M${cx} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${cx}`,
    ];
  }
  return (
    <section ref={ref} className="fs-step" data-drawn={box ? "" : undefined} style={{ "--d": `${d}ms` } as CSSProperties}>
      {box && <svg className="fs-frame" width={box[0]} height={box[1]} aria-hidden="true">{paths.map(p => <path key={p.slice(-12) + p.length} d={p} pathLength={1} />)}</svg>}
      {children}
    </section>
  );
}

export function FormatScheme({ root, minutes }: { root: Tournament; minutes: number }) {
  const { t, locale, lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  // Cada paso se despliega a su turno; si aún queda por debajo, espera a que se baje hasta él.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { el?.classList.add("fs-all"); return; }
    const t0 = performance.now();
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const n = e.target as HTMLElement, planned = parseFloat(n.style.getPropertyValue("--d")) || 0;
      n.style.setProperty("--d", `${Math.max(0, planned - (performance.now() - t0))}ms`);
      n.classList.add("fs-in"); io.unobserve(n);
    }), { threshold: 0.15 });
    el.querySelectorAll(".fs-step, .fs-arrows").forEach(n => io.observe(n));
    return () => io.disconnect();
  }, []);
  const at = (iso: string) => new Date(iso + "T12:00:00");
  const weekday = (iso: string) => { const s = at(iso).toLocaleDateString(locale, { weekday: "long" }); return s.charAt(0).toUpperCase() + s.slice(1); };
  const dayLabel = (iso: string) => `${weekday(iso)} ${at(iso).getDate()}`;
  const dayFull = (iso: string) => `${dayLabel(iso)} ${at(iso).toLocaleDateString(locale, { month: "short" }).replace(".", "")}`;
  const ord = (n: number) => t(`${n}.º`, `${n}.a`, n === 1 ? "1er" : `${n}e`);

  const phase1 = daysOf(root).map(d => {
    const ms = root.schedule.filter(m => (m.date ?? root.date) === d);
    return { date: d, groups: [...new Set(ms.map(m => m.group))].sort(), time: range(ms.map(m => m.time), minutes) };
  });
  const per = Math.round(root.teams.length / new Set(root.teams.map(x => x.group)).size);
  const days = (root.finals ?? []).map(getTournament).filter((x): x is Tournament => !!x).map(d => {
    const groups = [...new Set(d.teams.map(x => x.group))].sort().map(g => ({ g, seeds: d.teams.filter(x => x.group === g).map(x => x.seed ?? "") }));
    const pos = [...new Set(d.teams.map(x => Number(x.seed?.slice(1))))].filter(Boolean).sort();
    const ko = d.ko ? [...(d.ko.cf ?? []), ...d.ko.sf, d.ko.final] : [];
    return { tn: d, groups, pos, time: range(d.schedule.map(m => m.time), minutes), koTime: ko.length ? range(ko, minutes) : "", cf: !!d.ko?.cf };
  });
  const posLabel = (pos: number[]) => pos.map(ord).join(t(" y ", " eta ", " et "));

  const flow = (cf: boolean) => (
    <div className="fs-flow">
      {cf && <><span>{t("Cuartos", "Laurdenak", "Quarts")}</span><i aria-hidden="true" /></>}
      <span>{t("Semis", "Erdiak", "Demies")}</span><i aria-hidden="true" />
      <span className="fin">{t("Final", "Finala", "Finale")}</span>
    </div>
  );

  return (
    <div ref={ref} className="fs" aria-label={t("Así funciona el torneo", "Horrela doa txapelketa", "Comment se déroule le tournoi")}>
      <Step d={180}>
        <header><span className="fs-n">1</span><div><b>{t("Fase de grupos", "Multzo-fasea", "Phase de groupes")}</b><small>{t(`${phase1.reduce((n, d) => n + d.groups.length, 0)} grupos de ${per} · todos contra todos`, `${per} taldeko ${phase1.reduce((n, d) => n + d.groups.length, 0)} multzo · guztiak guztien aurka`, `${phase1.reduce((n, d) => n + d.groups.length, 0)} groupes de ${per} · chacun contre tous`)}</small></div></header>
        <div className="fs-cols">
          {phase1.map(d => (
            <div key={d.date} className="fs-day">
              <p className="fs-dh"><b>{dayFull(d.date)}</b><span>{d.time}</span></p>
              <div className="fs-g1">{d.groups.map(g => <span key={g}>{g}</span>)}</div>
            </div>
          ))}
        </div>
      </Step>

      <div className="fs-arrows" style={{ "--d": "3150ms" } as CSSProperties} aria-hidden="true">
        {days.map(d => <span key={d.tn.id}><b>{posLabel(d.pos)}</b></span>)}
      </div>

      <Step d={4400}>
        <header><span className="fs-n">2</span><div><b>{t("Segunda fase de grupos", "Bigarren multzo-fasea", "Deuxième phase de groupes")}</b></div></header>
        <div className="fs-cols">
          {days.map(d => (
            <div key={d.tn.id} className="fs-day">
              <p className="fs-dh"><b>{dayFull(d.tn.date)}</b><span>{posLabel(d.pos)}</span></p>
              <div className="fs-g2">
                {d.groups.map(({ g, seeds }) => (
                  <div key={g}><b>{t("Grupo", "Multzoa", "Groupe")} {g}</b>
                    <ul>{seeds.map(s => <li key={s}><i>{ord(Number(s.slice(1)))}</i>{s[0]}</li>)}</ul></div>
                ))}
              </div>
              <p className="fs-tm">{d.time}</p>
            </div>
          ))}
        </div>
      </Step>

      <div className="fs-arrows" style={{ "--d": "7400ms" } as CSSProperties} aria-hidden="true">
        {days.map(d => <span key={d.tn.id}><b>{dayLabel(d.tn.date)}</b></span>)}
      </div>

      <Step d={8650}>
        <header><span className="fs-n">3</span><div><b>{t("Fase final", "Azken fasea", "Phase finale")}</b></div></header>
        <div className="fs-cols">
          {days.map(d => (
            <div key={d.tn.id} className="fs-day">
              <p className="fs-dh"><b>{dayFull(d.tn.date)}</b><span>{d.koTime}</span></p>
              <div className="fs-br oro"><p><i /><b>{t("Fase Oro", "Urrezko fasea", "Phase Or")}</b><span className="fs-c">{fieldInitial(lang)}1</span></p><small>{t("1.º y 2.º de cada grupo", "Multzo bakoitzeko 1.a eta 2.a", "1er et 2e de chaque groupe")}</small>{flow(d.cf)}</div>
              <div className="fs-br plata"><p><i /><b>{t("Fase Plata", "Zilarrezko fasea", "Phase Argent")}</b><span className="fs-c">{fieldInitial(lang)}2</span></p><small>{t("3.º y 4.º de cada grupo", "Multzo bakoitzeko 3.a eta 4.a", "3e et 4e de chaque groupe")}</small>{flow(d.cf)}</div>
            </div>
          ))}
        </div>
      </Step>
    </div>
  );
}
