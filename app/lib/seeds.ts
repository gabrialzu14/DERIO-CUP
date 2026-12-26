import { makeEngine } from "./engine";
import { getTournament } from "./editions";
import { byTime, type Match, type ResultRow, type Tournament } from "./tournament";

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
    return { ...t, name: real.name, crest: real.crest ?? real.name, pick: real.pick, out: real.out || tn.retired?.includes(id), from: id };
  });
  return changed ? { ...tn, teams } : tn;
}

/** Dónde juega un equipo la fase final que sale de este torneo (2016: 27 o 28 de diciembre), en cuanto su grupo ha terminado:
    el torneo de ese día (con las plazas ya resueltas), su plaza, su grupo nuevo y sus partidos. Sin grupo terminado, null. */
export function finalSpot(tn: Tournament, teamId: string, ms: Match[]) {
  if (!tn.finals) return null;
  const e = makeEngine(tn), g = tn.teams.find(t => t.id === teamId)?.group;
  if (!g || !e.complete(g, ms)) return null;
  const pos = e.table(g, ms).findIndex(r => r.id === teamId) + 1, code = g + pos;
  for (const id of tn.finals) {
    const d = getTournament(id), slot = d?.teams.find(t => t.seed === code);
    if (!d || !slot) continue;
    const day = resolveSeeds(d, ms), engine = makeEngine(day);
    const matches = engine.matches.filter(m => m.home === slot.id || m.away === slot.id).sort(byTime);
    return { tn: day, engine, slot: slot.id, group: slot.group, pos, from: g, matches };
  }
  return null;
}
