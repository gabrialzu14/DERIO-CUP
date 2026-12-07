"use client";
import { scrollToTop } from "./lib/scroll";
import { useEffect, useState } from "react";
import { Icon } from "./components/icons";
import { Landing } from "./components/Landing";
import { Splash, SPLASH_MS } from "./components/Welcome";
import { TournamentApp } from "./components/TournamentApp";
import { TOURNAMENTS, getTournament } from "./lib/editions";
import { isUpcoming } from "./lib/tournament";
import { useTheme } from "./lib/useTheme";
import { Onboarding } from "./components/Onboarding";
import { LangProvider } from "./lib/i18n";
import { smooth } from "./lib/smooth";
import { preloadImages } from "./lib/preload";
import { ONBOARDED_KEY, isInstalled } from "./lib/platform";
import { isWeb, markWeb, pickWebTournament, webTournaments } from "./lib/web";

const TOURNAMENT_KEY = "derio-cup-tournament";

export default function Root() { return <LangProvider><App /></LangProvider>; }

function App() {
  const [ready, setReady] = useState(false), [splash, setSplash] = useState(true);
  const [current, setCurrent] = useState<string | null>(null), [onboarding, setOnboarding] = useState(false);
  const themeCtl = useTheme();

  useEffect(() => {
    // Modo web (solo con ?web=1, incrustada en cdderio.com): sin pantalla de carga ni guion de instalación; entra directa al torneo de hoy, al próximo o al último.
    if (isWeb()) { markWeb(); setCurrent(pickWebTournament().id); setOnboarding(false); setSplash(false); setReady(true); return; }
    // Recuerda el torneo elegido mientras siga vigente; si ya pasó, vuelve a la lista.
    let id: string | null = null;
    try { id = localStorage.getItem(TOURNAMENT_KEY); } catch {}
    const tn = getTournament(id);
    setCurrent(tn && isUpcoming(tn) ? tn.id : null);
    // Guion de instalación: solo en el navegador, la primera vez y si aún no ha elegido torneo.
    let done = false; try { done = !!localStorage.getItem(ONBOARDED_KEY); } catch {}
    setOnboarding(!isInstalled() && !done && !(tn && isUpcoming(tn)));
    setReady(true);
    const imgs = preloadImages(TOURNAMENTS.filter(isUpcoming), tn && isUpcoming(tn) ? tn.id : null); // durante la pantalla de carga
    let seen = false;
    try { seen = !!sessionStorage.getItem("derio-cup-splash"); sessionStorage.setItem("derio-cup-splash", "1"); } catch {}
    if (seen) { setSplash(false); return; }
    let off = false;
    const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
    // al menos lo que dura la animación, y las imágenes del primer nivel ya decodificadas (como mucho 1,5 s más)
    void Promise.all([wait(SPLASH_MS), Promise.race([imgs, wait(SPLASH_MS + 1500)])]).then(() => { if (!off) smooth(() => setSplash(false)); });
    return () => { off = true; };
  }, []);

  const choose = (id: string | null) => {
    smooth(() => setCurrent(id));
    try { id ? localStorage.setItem(TOURNAMENT_KEY, id) : localStorage.removeItem(TOURNAMENT_KEY); } catch {}
    scrollToTop();
  };

  const finishOnboarding = () => { try { localStorage.setItem(ONBOARDED_KEY, "1"); } catch {} smooth(() => setOnboarding(false)); scrollToTop(); };
  if (!ready || splash) return <Splash />;
  if (onboarding) return <Onboarding onDone={finishOnboarding} onSkip={finishOnboarding} themeCtl={themeCtl} />;
  const tn = getTournament(current);
  if (tn && isWeb()) return <TournamentApp key={tn.id} tn={tn} onExit={() => {}} themeCtl={themeCtl} web={{ tournaments: webTournaments(tn), onSwitch: id => { smooth(() => setCurrent(id)); scrollToTop(); } }} />;
  if (tn) return <TournamentApp key={tn.id} tn={tn} onExit={() => choose(null)} themeCtl={themeCtl} />;

  const upcoming = TOURNAMENTS.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <Landing
      tournaments={upcoming}
      onSelect={choose}
      themeButton={<button type="button" className="icon-btn" aria-label={themeCtl.resolved === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"} onClick={themeCtl.toggle}><Icon name={themeCtl.resolved === "dark" ? "sun" : "moon"} size={20} /></button>}
    />
  );
}
