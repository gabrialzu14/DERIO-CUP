"use client";
import { scrollToTop } from "./lib/scroll";
import { useEffect, useState } from "react";
import { Icon } from "./components/icons";
import { Landing } from "./components/Landing";
import { Splash, SPLASH_MS, SPLASH_NAVIDAD_MS } from "./components/Welcome";
import { esNavidad, introLista } from "./lib/navidad";
import { TournamentApp } from "./components/TournamentApp";
import { TOURNAMENTS, dayFamily, getTournament, siblingsOf } from "./lib/editions";
import { daysOf, isListed, madridNow, type Tournament } from "./lib/tournament";
import { useTheme } from "./lib/useTheme";
import { Onboarding } from "./components/Onboarding";
import { LangProvider } from "./lib/i18n";
import { revealAboveFold } from "./lib/reveal";
import { smooth } from "./lib/smooth";
import { adelantaResultados, preloadImages } from "./lib/preload";
import { ONBOARDED_KEY, isInstalled } from "./lib/platform";
import { isWeb, markWeb, webTournaments } from "./lib/web";

const TOURNAMENT_KEY = "derio-cup-tournament";
/** La app se monta debajo de la pantalla de carga cuando esta ya está quieta: al terminar solo se desvanece la intro, sin congelarse ni verse a medio pintar. */
const MONTA_ANTES_MS = 600, SALIDA_MS = 420;

export default function Root() { return <LangProvider><App /></LangProvider>; }

function App() {
  const [dentro, setDentro] = useState(false), [intro, setIntro] = useState<"ve" | "sale" | null>("ve");
  const [current, setCurrent] = useState<string | null>(null), [onboarding, setOnboarding] = useState(false);
  const themeCtl = useTheme();

  useEffect(() => {
    // Modo web (solo con ?web=1, incrustada en cdderio.com): cada visita empieza de cero en la pantalla de elegir día.
    // Sin pantalla de carga ni guion de instalación, y sin leer el torneo ni el equipo guardados: la elección vive solo en memoria.
    if (isWeb()) { markWeb(); setCurrent(null); setOnboarding(false); setIntro(null); setDentro(true); return; }
    // Recuerda el torneo elegido mientras siga vigente; si ya pasó, vuelve a la lista.
    let id: string | null = null;
    try { id = localStorage.getItem(TOURNAMENT_KEY); } catch {}
    const tn = getTournament(id);
    setCurrent(tn && openable(tn) ? tn.id : null);
    // Guion de instalación: solo en el navegador, la primera vez y si aún no ha elegido torneo.
    let done = false; try { done = !!localStorage.getItem(ONBOARDED_KEY); } catch {}
    setOnboarding(!isInstalled() && !done && !(tn && openable(tn)));
    const imgs = preloadImages(TOURNAMENTS.filter(isListed), tn && openable(tn) ? tn.id : null); // durante la pantalla de carga
    let seen = false;
    try { seen = !!sessionStorage.getItem("derio-cup-splash"); sessionStorage.setItem("derio-cup-splash", "1"); } catch {}
    if (seen) { setIntro(null); setDentro(true); return; }
    if (tn && openable(tn)) adelantaResultados();
    let off = false;
    const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
    void introLista().then(() => {
      if (off) return;
      // Los tiempos se cuentan desde que se ve la intro, no desde que arranca la app: dura lo mismo en un móvil lento que en uno rápido.
      const visto = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now(), hasta = (ms: number) => wait(Math.max(0, visto + ms - performance.now()));
      // al menos lo que dura la animación, y las imágenes del primer nivel ya decodificadas (como mucho 1,5 s más)
      const dura = esNavidad() ? SPLASH_NAVIDAD_MS : SPLASH_MS;
      void hasta(Math.max(dura - MONTA_ANTES_MS, 3150) /* 3150: acaba el brillo del logo */).then(() => { if (!off) { revealAboveFold(2500); setDentro(true); } });
      void Promise.all([hasta(dura), Promise.race([imgs, hasta(dura + 1500)])]).then(() => { if (!off) { setIntro("sale"); return wait(SALIDA_MS); } }).then(() => { if (!off) setIntro(null); });
    });
    return () => { off = true; };
  }, []);

  const choose = (id: string | null) => {
    smooth(() => { setCurrent(id); scrollToTop(); }); // arriba dentro del mismo cambio: sin un instante desplazado (difuminado de iOS)
    const tn = getTournament(id);
    if (tn && !openable(tn)) return scrollToTop(); // consulta de un día ya pasado (2016: 21-22): al reabrir se vuelve al último día vigente
    try { id ? localStorage.setItem(TOURNAMENT_KEY, id) : localStorage.removeItem(TOURNAMENT_KEY); } catch {}
    scrollToTop();
  };

  const finishOnboarding = () => { try { localStorage.setItem(ONBOARDED_KEY, "1"); } catch {} smooth(() => setOnboarding(false)); scrollToTop(); };
  /** La pantalla que toca: guion de instalación, torneo elegido o lista de torneos. */
  const pantalla = () => {
    if (onboarding) return <Onboarding onDone={finishOnboarding} onSkip={finishOnboarding} themeCtl={themeCtl} />;
    const tn = getTournament(current);
    // Modo web: la elección del día no se guarda (solo estado de React).
    const chooseWeb = (id: string | null) => { smooth(() => setCurrent(id)); scrollToTop(); };
    if (tn && isWeb()) return <TournamentApp key={tn.id} tn={tn} onExit={() => {}} themeCtl={themeCtl} web={{ tournaments: webTournaments(tn), onSwitch: chooseWeb, onChooser: () => chooseWeb(null) }} />;
    if (tn) return <TournamentApp key={tn.id} tn={tn} onExit={() => choose(null)} themeCtl={themeCtl} days={dayFamily(tn).length > 1 ? { tournaments: dayFamily(tn), onSwitch: choose } : undefined} />;

    // Los días de unas fases finales comparten tarjeta: se deja solo el primero que siga en la lista.
    // Fase de grupos con fases finales en otros días (2016): pasados sus días, la tarjeta ya es la de las fases finales (27·28), aunque desde los botones de día se pueda volver a los grupos.
    const upcoming = TOURNAMENTS.filter(isListed).filter(t => !(t.finals && madridNow().date > daysOf(t).at(-1)!)).filter(t => !t.siblings || siblingsOf(t).find(isListed)?.id === t.id).sort((a, b) => a.date.localeCompare(b.date));
    if (isWeb() && !upcoming.length) upcoming.push([...TOURNAMENTS].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!); // modo web: si ya han pasado todos, se ofrece el último
    return (
      <Landing
        tournaments={upcoming}
        onSelect={id => (isWeb() ? chooseWeb : choose)(dayToOpen(id))}
        themeButton={<button type="button" className="icon-btn" aria-label={themeCtl.resolved === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"} onClick={themeCtl.toggle}><Icon name={themeCtl.resolved === "dark" ? "sun" : "moon"} size={20} /></button>}
      />
    );
  };
  return <>{dentro && pantalla()}{intro && <Splash sale={intro === "sale"} />}</>;
}

/** ¿Se puede abrir (o volver a) este torneo? Los días de fases finales, también mientras siga en la lista su fase de grupos
    (2016: el 22, al acabar los grupos, ya se puede pasar al 27 o al 28 desde los botones de día). */
function openable(tn: Tournament) {
  const parent = tn.seedsFrom ? getTournament(tn.seedsFrom) : null;
  return isListed(tn) || (!!parent && isListed(parent));
}

/** Al tocar una tarjeta de varios días (fases finales): el día en que está su equipo, si ya lo eligió; si no, hoy o el siguiente. */
function dayToOpen(id: string) {
  const tn = getTournament(id);
  if (!tn?.siblings || isWeb()) return id;
  const ds = siblingsOf(tn).filter(isListed), today = madridNow().date;
  let mine: Tournament | undefined;
  try { mine = ds.find(x => { const v = localStorage.getItem("derio-cup-team:" + x.id); return !!v && v !== "neutral"; }); } catch {}
  return (mine ?? ds.find(x => daysOf(x).at(-1)! >= today) ?? ds.at(-1) ?? tn).id;
}
