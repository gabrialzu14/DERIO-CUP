import { makeEngine } from "./engine";
import { getTournament } from "./editions";
import type { Match, ResultRow, Tournament } from "./tournament";

/** Partidos de grupos de un torneo con los resultados que haya entre `rows` (todas las filas de resultados). */
export function groupMatchesOf(tn: Tournament, rows: ResultRow[]): Match[] {
  const e = makeEngine(tn), by = new Map(rows.filter(r => e.owns(r.match_id) && e.isGroupId(r.match_id)).map(r => [r.match_id, r]));
  return e.matches.map(m => { const r = by.get(m.id); return r ? { ...m, hs: r.home_score, as: r.away_score } : m; });
}

/** Rellena las plazas (`seed`) de un torneo con los equipos de la clasificación de su torneo de origen.
    Los ids no cambian (resultados y afición quedan ligados a la plaza); el nombre, el escudo y el nombre largo pasan a ser los del equipo.
    Una plaza cuyo grupo de origen aún no ha terminado se queda como está («1.º Grupo A»). */
export function resolveSeeds(tn: Tournament, parentMatches: Match[]): Tournament {
  const parent = tn.seedsFrom ? getTournament(tn.seedsFrom) : null;
  if (!parent) return tn;
  const e = makeEngine(parent);
  let changed = false;
  const teams = tn.teams.map(t => {
    const id = t.seed ? e.seed(t.seed, parentMatches) : null;
    if (!id) return t;
    const real = e.T(id);
    changed = true;
    return { ...t, name: real.name, crest: real.crest ?? real.name, pick: real.pick };
  });
  return changed ? { ...tn, teams } : tn;
}
