/* Torneos de la app. Para añadir uno nuevo: copia un bloque, cambia los datos y
   (si hay escudos nuevos) deja los PNG en /public. Pasada su fecha, el torneo
   desaparece solo de la pantalla de inicio. */
import type { GroupMatchDef, InfoSpec, Team, Tournament } from "./tournament";

const MAPS = "https://maps.app.goo.gl/q2zy9gfVQ1dPcaqS6";
const VENUE = "Campo de Fútbol de Ibaiondo", VENUE_EU = "Ibaiondoko Futbol Zelaia", VENUE_FR = "Terrain de football d’Ibaiondo";
const T = (id: string, name: string, group: Team["group"], extra: Partial<Team> = {}): Team => ({ id, name, group, ...extra });
const SANSE = { crest: "Arrupe Chaminade", pick: "Arrupe Chaminade • Sanse" }, SANSE_B = { crest: "Arrupe Chaminade", pick: "Arrupe Chaminade B • Sanse B" };
/** Genera la lista de partidos de grupos a partir de filas «hora, campo, grupo, local, visitante». */
const rows = (r: [string, 1 | 2, Team["group"], string, string][]): GroupMatchDef[] => r.map(([time, field, group, home, away]) => ({ time, field, group, home, away }));

/* ------------------------------------------------------------------ 2015 */
const TEAMS_2015: Team[] = [
  T("leioa", "Leioa", "A"), T("bermeo", "Bermeo", "A"), T("gernika", "Gernika", "A"), T("ermua", "Ermua Blues", "A"),
  T("ariznabarra", "Ariznabarra", "B"), T("sestao", "Sestao River", "B"), T("portugalete", "Portugalete", "B"), T("lagun-artea", "Lagun Artea", "B"),
  T("bge-aiboa", "BGE Aiboa", "C"), T("durango-b", "Cultural Durango B", "C"), T("derio", "Derio", "C"), T("arrupe", "Sanse", "C", SANSE),
  T("arrupe-b", "Sanse B", "D", SANSE_B), T("etxebarri", "Etxebarri", "D"), T("durango", "Cultural Durango", "D"), T("abadino", "Abadiño", "D"),
];

const SCHEDULE_2015 = rows([
  // Jornada 1
  ["10:15", 1, "A", "leioa", "bermeo"], ["10:15", 2, "A", "gernika", "ermua"],
  ["10:40", 1, "B", "ariznabarra", "sestao"], ["10:40", 2, "B", "portugalete", "lagun-artea"],
  ["11:05", 1, "C", "bge-aiboa", "durango-b"], ["11:05", 2, "C", "derio", "arrupe"],
  ["11:30", 1, "D", "arrupe-b", "etxebarri"], ["11:30", 2, "D", "durango", "abadino"],
  // Jornada 2
  ["11:55", 1, "A", "leioa", "gernika"], ["11:55", 2, "A", "bermeo", "ermua"],
  ["12:20", 1, "B", "ariznabarra", "portugalete"], ["12:20", 2, "B", "sestao", "lagun-artea"],
  ["12:45", 1, "C", "bge-aiboa", "derio"], ["12:45", 2, "C", "durango-b", "arrupe"],
  ["13:10", 1, "D", "arrupe-b", "durango"], ["13:10", 2, "D", "etxebarri", "abadino"],
  // Jornada 3
  ["13:35", 1, "A", "leioa", "ermua"], ["13:35", 2, "A", "bermeo", "gernika"],
  ["14:00", 1, "B", "ariznabarra", "lagun-artea"], ["14:00", 2, "B", "sestao", "portugalete"],
  ["14:25", 1, "C", "bge-aiboa", "arrupe"], ["14:25", 2, "C", "durango-b", "derio"],
  ["14:50", 1, "D", "arrupe-b", "abadino"], ["14:50", 2, "D", "etxebarri", "durango"],
]);

const INFO_2015: InfoSpec = {
  intro: "Derio Cup es un torneo de fútbol base organizado por el CD Derio, que se lleva a cabo en el Campo de Fútbol de Ibaiondo (Derio). Lo forman 16 equipos, divididos en 4 grupos de 4 equipos, con Fase de grupos y dos Fases finales (Fase Oro y Fase Plata).",
  minutes: 20,
  penaltyRule: "En la fase final, si el partido termina en empate, se lanzarán 3 penaltis por equipo para decidir el desempate. Solo podrán lanzar los 7 jugadores que hayan finalizado el partido y es obligatorio mantener el portero que haya acabado el partido. En caso de seguir empatados podrán lanzar los jugadores que estaban en el banquillo.",
  tiebreaks: ["Puntos totales", "Puntos en partidos directos", "Diferencia de goles en partidos directos", "Goles a favor en partidos directos", "Diferencia de goles total", "Goles a favor total", "Si sigue el empate, se lanzará una moneda al aire para determinar la clasificación"],
  rules: [
    "Es obligatorio que cada equipo acuda con una segunda equipación, siendo el equipo que se asigne como visitante el que deba cambiar su indumentaria habitual.",
    "Fuera de juego a partir de la línea de 13 m. El área de penalti será la delimitada en el campo (área pequeña).",
    "La cesión al portero será castigada como falta directa desde la línea de 13 m sin barrera (perpendicular al lugar de la infracción). Todas las faltas serán directas.",
    "Cada equipo tendrá que traer sus propios balones para calentar antes de los partidos, ya que la organización no proporcionará ninguno.",
  ],
  ruleItems: [
    { icon: "shirt", title: "Segunda equipación", text: "Obligatoria. El equipo visitante es el que cambia de camiseta." },
    { icon: "flag", title: "Fuera de juego: 13 m", text: "Se señala desde la línea de 13 m. El área de penalti es el área pequeña delimitada en el campo." },
    { icon: "hand", title: "Cesión al portero", text: "Falta directa desde la línea de 13 m, sin barrera (perpendicular al lugar de la infracción). Todas las faltas son directas." },
    { icon: "ball", title: "Balones propios", text: "Cada equipo trae los suyos para calentar antes de los partidos; la organización no proporciona ninguno." },
  ],
  warning: "Cualquier conducta antideportiva por parte de algún equipo se penalizará con la eliminación por decisión de la organización.",
  meals: { price: "8 €", includes: "Hamaiketako, plato de pasta (blancos, con tomate o carne con tomate), pan, agua y postre.", contact: "Si estáis interesados, contactad con el responsable del torneo para gestionar el número de comensales." },
  bar: "Para las familias habrá servicio de bar con variedad de pintxos y bocadillos durante todo el torneo.",
  parking: [
    { src: "/aparcamiento-1.webp", title: "Aparcamiento", alt: "Plano de aparcamiento junto al campo de Ibaiondo" },
    { src: "/aparcamiento-2.webp", title: "Aparcamiento alternativo", alt: "Plano del aparcamiento alternativo cercano a Ibaiondo" },
  ],
};

/* ------------------------------------------------------------------ 2018 (6 de diciembre) */
const S1 = { crest: "Arrupe Chaminade", pick: "Arrupe Chaminade 1 • Sanse 1" }, S2 = { crest: "Arrupe Chaminade", pick: "Arrupe Chaminade 2 • Sanse 2" };
const BGE = { crest: "BGE Aiboa" };
const TEAMS_2018: Team[] = [
  T("santutxu-b", "Santutxu B", "A", { crest: "Santutxu" }), T("arrupe-1", "Sanse 1", "A", S1), T("derio", "Derio", "A"), T("portugalete", "Portugalete", "A"),
  T("baskauri", "Baskauri", "B"), T("durango", "Cultural Durango", "B"), T("danok-a", "Danok Bat A", "B"), T("bermeo", "Bermeo", "B"),
  T("danok-b", "Danok Bat B", "C"), T("abadino", "Abadiño", "C"), T("bge-algorta", "BGE Algorta", "C", BGE), T("santutxu-a", "Santutxu A", "C", { crest: "Santutxu" }),
  T("romo", "Romo", "D"), T("arrupe-2", "Sanse 2", "D", S2), T("bge-arrigunaga", "BGE Arrigunaga", "D", BGE), T("athletic", "Athletic Academy", "D"),
];
const SCHEDULE_2018 = rows([
  // Jornada 1
  ["10:15", 1, "A", "santutxu-b", "arrupe-1"], ["10:15", 2, "A", "derio", "portugalete"],
  ["10:40", 1, "B", "baskauri", "durango"], ["10:40", 2, "B", "danok-a", "bermeo"],
  ["11:05", 1, "C", "danok-b", "abadino"], ["11:05", 2, "C", "bge-algorta", "santutxu-a"],
  ["11:30", 1, "D", "romo", "arrupe-2"], ["11:30", 2, "D", "bge-arrigunaga", "athletic"],
  // Jornada 2
  ["11:55", 1, "A", "santutxu-b", "derio"], ["11:55", 2, "A", "arrupe-1", "portugalete"],
  ["12:20", 1, "B", "baskauri", "danok-a"], ["12:20", 2, "B", "durango", "bermeo"],
  ["12:45", 1, "C", "danok-b", "bge-algorta"], ["12:45", 2, "C", "abadino", "santutxu-a"],
  ["13:10", 1, "D", "romo", "bge-arrigunaga"], ["13:10", 2, "D", "arrupe-2", "athletic"],
  // Jornada 3
  ["13:35", 1, "A", "santutxu-b", "portugalete"], ["13:35", 2, "A", "arrupe-1", "derio"],
  ["14:00", 1, "B", "baskauri", "bermeo"], ["14:00", 2, "B", "durango", "danok-a"],
  ["14:25", 1, "C", "danok-b", "santutxu-a"], ["14:25", 2, "C", "abadino", "bge-algorta"],
  ["14:50", 1, "D", "romo", "athletic"], ["14:50", 2, "D", "arrupe-2", "bge-arrigunaga"],
]);

/* ------------------------------------------------------------------ 2017 (edición anterior) */
const TEAMS_2017: Team[] = [
  T("danok-a", "Danok Bat A", "A"), T("portugalete", "Portugalete", "A"), T("ermua", "Ermua Blues", "A"), T("urduliz", "Urduliz", "A"),
  T("leioa", "Leioa", "B"), T("indautxu", "Indautxu", "B"), T("deusto", "Deusto", "B"), T("etorkizuna", "Etorkizuna", "B"),
  T("santutxu", "Santutxu", "C"), T("durango", "Cultural Durango", "C"), T("arrupe", "Sanse", "C", SANSE), T("derio", "Derio", "C"),
  T("danok-b", "Danok Bat B", "D"), T("retuerto", "Retuerto", "D"), T("ariznabarra", "Ariznabarra", "D"), T("trapagaran", "Trapagaran", "D"),
];
const SCHEDULE_2017 = rows([
  ["12:00", 1, "A", "danok-a", "portugalete"], ["12:00", 2, "A", "ermua", "urduliz"], ["12:25", 1, "B", "leioa", "indautxu"], ["12:25", 2, "B", "deusto", "etorkizuna"],
  ["12:50", 1, "C", "derio", "santutxu"], ["12:50", 2, "C", "durango", "arrupe"], ["13:15", 1, "D", "trapagaran", "ariznabarra"], ["13:15", 2, "D", "danok-b", "retuerto"],
  ["13:40", 1, "A", "danok-a", "ermua"], ["13:40", 2, "A", "portugalete", "urduliz"], ["14:05", 1, "B", "leioa", "deusto"], ["14:05", 2, "B", "indautxu", "etorkizuna"],
  ["14:30", 1, "C", "derio", "arrupe"], ["14:30", 2, "C", "durango", "santutxu"], ["14:55", 1, "D", "retuerto", "ariznabarra"], ["14:55", 2, "D", "danok-b", "trapagaran"],
  ["15:20", 1, "A", "ermua", "portugalete"], ["15:20", 2, "A", "danok-a", "urduliz"], ["15:45", 1, "B", "leioa", "etorkizuna"], ["15:45", 2, "B", "indautxu", "deusto"],
  ["16:10", 1, "C", "derio", "durango"], ["16:10", 2, "C", "santutxu", "arrupe"], ["16:35", 1, "D", "retuerto", "trapagaran"], ["16:35", 2, "D", "danok-b", "ariznabarra"],
]);
const INFO_2017: InfoSpec = {
  intro: "Derio Cup es un torneo de fútbol base organizado por el CD Derio para la categoría Benjamín 2017, temporada 2026/27.",
  minutes: 20,
  penaltyRule: "En las fases finales, si hay empate se lanzan 3 penaltis por equipo. Solo pueden lanzar inicialmente los 7 jugadores que hayan terminado el encuentro y debe mantenerse el portero que lo haya finalizado. Si continúa el empate, podrán lanzar los jugadores del banquillo.",
  tiebreaks: ["Puntos totales", "Puntos en partidos directos", "Diferencia de goles en partidos directos", "Goles a favor en partidos directos", "Diferencia de goles total", "Goles a favor total", "Tanda de penaltis"],
  rules: [
    "El equipo designado como visitante deberá cambiar de equipación si existe coincidencia. Es obligatorio acudir con segunda equipación.",
    "Fuera de juego desde la línea de 13 m. El área de penalti es el área pequeña delimitada.",
    "La cesión al portero se sanciona con falta directa desde la línea de 13 m, sin barrera. Todas las faltas son directas.",
    "Cada equipo debe traer sus propios balones para calentar.",
  ],
  warning: "Las conductas antideportivas pueden suponer la eliminación por decisión de la organización.",
  meals: { price: "8 €", includes: "Hamaiketako, plato de pasta, pan, agua y postre." },
  bar: "Para las familias habrá servicio de bar con pintxos y bocadillos durante todo el torneo.",
  wc: "Los baños / WC están ubicados en la parte trasera de la grada.",
  venueImage: { src: "/ibaiondo-campo.jpg", alt: "Plano aéreo de los campos de Ibaiondo" },
};

/* ------------------------------------------------------------------ 2017 (23 de diciembre · 8 equipos) */
const TEAMS_2017B: Team[] = [
  T("derio", "Derio", "A"), T("abanto", "Abanto", "A"), T("arenas", "Arenas", "A"), T("zuazo", "Zuazo", "A"),
  T("pauldarrak", "Pauldarrak", "B"), T("colegio-vizcaya", "Colegio Vizcaya", "B"), T("amistad-sniace", "Amistad Sniace", "B"), T("portugalete", "Portugalete", "B"),
];
/* Dos grupos de 4: cada jornada se juega en los dos campos a la vez (3 jornadas × 2 horas). */
const SCHEDULE_2017B = rows([
  // Jornada 1
  ["16:30", 1, "A", "derio", "abanto"], ["16:30", 2, "A", "arenas", "zuazo"],
  ["16:55", 1, "B", "pauldarrak", "colegio-vizcaya"], ["16:55", 2, "B", "amistad-sniace", "portugalete"],
  // Jornada 2
  ["17:20", 1, "A", "derio", "arenas"], ["17:20", 2, "A", "abanto", "zuazo"],
  ["17:45", 1, "B", "pauldarrak", "amistad-sniace"], ["17:45", 2, "B", "colegio-vizcaya", "portugalete"],
  // Jornada 3
  ["18:10", 1, "A", "derio", "zuazo"], ["18:10", 2, "A", "abanto", "arenas"],
  ["18:35", 1, "B", "pauldarrak", "portugalete"], ["18:35", 2, "B", "colegio-vizcaya", "amistad-sniace"],
]);

/* ------------------------------------------------------------------ textos en euskera */
const TIEBREAKS_EU_2017 = ["Puntuak, guztira", "Elkarren arteko partidetako puntuak", "Elkarren arteko partidetako gol-diferentzia", "Elkarren arteko partidetako aldeko golak", "Gol-diferentzia orokorra", "Aldeko golak, guztira", "Penalti-txanda"];
const INFO_2015_EU: InfoSpec = {
  intro: "Derio Cup CD Deriok antolatzen duen oinarrizko futbol txapelketa da, eta Ibaiondoko Futbol Zelaian (Derio) jokatzen da. 16 taldek hartzen dute parte, 4 taldeko 4 multzotan banatuta. Multzo-fasea eta bi azken fase ditu: Urrezko fasea eta Zilarrezko fasea.",
  minutes: 20,
  penaltyRule: "Azken faseetan, partida berdinduta amaitzen bada, talde bakoitzak 3 penalti jaurtiko ditu berdinketa hausteko. Partida amaitu duten 7 jokalariek bakarrik jaurti ahal izango dute, eta partida amaitu duen atezainak jarraitu behar du atean. Berdinketak jarraitzen badu, aulkian zeuden jokalariek ere jaurti ahal izango dute.",
  tiebreaks: ["Puntuak, guztira", "Elkarren arteko partidetako puntuak", "Elkarren arteko partidetako gol-diferentzia", "Elkarren arteko partidetako aldeko golak", "Gol-diferentzia orokorra", "Aldeko golak, guztira", "Berdinketak jarraitzen badu, txanpona airera botako da sailkapena zehazteko"],
  rules: [
    "Talde bakoitzak bigarren jantzia ekarri behar du derrigorrez; kanpoko talde gisa izendatutakoak aldatu beharko du ohiko jantzia.",
    "Jokoz kanpo egotea 13 metroko lerrotik aurrera zigortuko da. Penalti-area zelaian markatuta dagoena izango da (area txikia).",
    "Baloia atezainari ematea jaurtiketa libre zuzenarekin zigortuko da, 13 metroko lerrotik eta hesirik gabe (arau-haustea gertatu den lekuaren parean). Falta guztiak zuzenak izango dira.",
    "Talde bakoitzak bere baloiak ekarri behar ditu partidak hasi aurretik berotzeko, antolakuntzak ez baitu bat ere emango.",
  ],
  ruleItems: [
    { icon: "shirt", title: "Bigarren jantzia", text: "Derrigorrezkoa. Kanpoko talde gisa izendatutakoak aldatu behar du jantzia." },
    { icon: "flag", title: "Jokoz kanpo: 13 metro", text: "13 metroko lerrotik aurrera zigortzen da. Penalti-area zelaian markatuta dagoena da (area txikia)." },
    { icon: "hand", title: "Baloia atezainari ematea", text: "Jaurtiketa libre zuzena, 13 metroko lerrotik eta hesirik gabe (arau-haustea gertatu den lekuaren parean). Falta guztiak zuzenak dira." },
    { icon: "ball", title: "Baloi propioak", text: "Talde bakoitzak berea ekarri behar du partidak hasi aurretik berotzeko; antolakuntzak ez du bat ere emango." },
  ],
  warning: "Talde batek kirol-legearen kontrako portaerarik izanez gero, antolakuntzak txapelketatik kanporatuko du.",
  meals: { price: "8 €", includes: "Hamaiketakoa, pasta-platera (saltsarik gabe, tomatearekin edo haragi eta tomatearekin), ogia, ura eta postrea.", contact: "Interesatuta bazaudete, jarri harremanetan txapelketaren arduradunarekin mahaikide kopurua zehazteko." },
  bar: "Txapelketa osoan zehar taberna-zerbitzua egongo da familientzat, era askotako pintxo eta ogitartekoekin.",
  parking: [
    { src: "/aparcamiento-1.webp", title: "Aparkalekua", alt: "Ibaiondo zelaiaren ondoko aparkalekuaren planoa" },
    { src: "/aparcamiento-2.webp", title: "Ordezko aparkalekua", alt: "Ibaiondotik gertu dagoen ordezko aparkalekuaren planoa" },
  ],
};
const INFO_2017_EU: InfoSpec = {
  intro: "Derio Cup CD Deriok antolatzen duen oinarrizko futbol txapelketa da, 2026/27 denboraldiko Benjamin 2017 kategoriarentzat.",
  minutes: 20,
  penaltyRule: "Azken faseetan, berdinketa badago, talde bakoitzak 3 penalti jaurtiko ditu. Hasieran, partida amaitu duten 7 jokalariek bakarrik jaurti dezakete, eta partida amaitu duen atezainak jarraitu behar du atean. Berdinketak jarraitzen badu, aulkiko jokalariek ere jaurti ahal izango dute.",
  tiebreaks: TIEBREAKS_EU_2017,
  rules: [
    "Bi taldeen jantziak kolore berekoak badira, kanpoko talde gisa izendatutakoak aldatu beharko du jantzia. Bigarren jantzia ekartzea derrigorrezkoa da.",
    "Jokoz kanpo egotea 13 metroko lerrotik aurrera zigortzen da. Penalti-area markatuta dagoen area txikia da.",
    "Baloia atezainari ematea jaurtiketa libre zuzenarekin zigortzen da, 13 metroko lerrotik eta hesirik gabe. Falta guztiak zuzenak dira.",
    "Talde bakoitzak bere baloiak ekarri behar ditu berotzeko.",
  ],
  warning: "Kirol-legearen kontrako portaerek kanporatzea ekar dezakete, antolakuntzak hala erabakitzen badu.",
  meals: { price: "8 €", includes: "Hamaiketakoa, pasta-platera, ogia, ura eta postrea." },
  bar: "Txapelketa osoan zehar taberna-zerbitzua egongo da familientzat, pintxo eta ogitartekoekin.",
  wc: "Komunak harmailaren atzeko aldean daude.",
  venueImage: { src: "/ibaiondo-campo.jpg", alt: "Ibaiondoko zelaien aireko ikuspegia" },
};

/* ------------------------------------------------------------------ textos en francés */
const INFO_2015_FR: InfoSpec = {
  intro: "La Derio Cup est un tournoi de football des jeunes organisé par le CD Derio au terrain de football d’Ibaiondo (Derio). Il réunit 16 équipes, réparties en 4 groupes de 4, avec une phase de groupes et deux phases finales (Phase Or et Phase Argent).",
  minutes: 20,
  penaltyRule: "En phase finale, en cas d’égalité à la fin du match, les équipes sont départagées par une séance de tirs au but (3 tirs par équipe). Seuls les 7 joueurs présents sur le terrain à la fin du match peuvent tirer, et le gardien qui a terminé le match doit obligatoirement rester dans les buts. En cas de nouvelle égalité, les joueurs restés sur le banc peuvent également tirer.",
  tiebreaks: ["Total des points", "Points en confrontations directes", "Différence de buts en confrontations directes", "Buts marqués en confrontations directes", "Différence de buts générale", "Total des buts marqués", "Si l’égalité persiste, le classement se décide à pile ou face"],
  rules: [
    "Chaque équipe doit obligatoirement venir avec un deuxième jeu de maillots : c’est l’équipe désignée comme visiteuse qui devra changer de tenue.",
    "Hors-jeu à partir de la ligne des 13 m. La surface de réparation est celle tracée sur le terrain (petite surface).",
    "La passe en retrait au gardien sera sanctionnée d’un coup franc direct sur la ligne des 13 m, sans mur (ramené perpendiculairement au lieu de la faute). Tous les coups francs seront directs.",
    "Chaque équipe doit apporter ses propres ballons pour s’échauffer avant les matchs : l’organisation n’en fournira aucun.",
  ],
  ruleItems: [
    { icon: "shirt", title: "Deuxième jeu de maillots", text: "Obligatoire. L’équipe visiteuse est celle qui change de tenue." },
    { icon: "flag", title: "Hors-jeu : 13 m", text: "À partir de la ligne des 13 m. La surface de réparation est la petite surface tracée sur le terrain." },
    { icon: "hand", title: "Passe en retrait au gardien", text: "Coup franc direct sur la ligne des 13 m, sans mur (ramené perpendiculairement au lieu de la faute). Tous les coups francs sont directs." },
    { icon: "ball", title: "Ballons personnels", text: "Chaque équipe apporte les siens pour s’échauffer avant les matchs ; l’organisation n’en fournit aucun." },
  ],
  warning: "Tout comportement antisportif d’une équipe sera sanctionné par son exclusion du tournoi, sur décision de l’organisation.",
  meals: { price: "8 €", includes: "Hamaiketako (en-cas de 11 h), assiette de pâtes (nature, à la tomate ou à la bolognaise), pain, eau et dessert.", contact: "Si cela vous intéresse, contactez le responsable du tournoi pour indiquer le nombre de repas." },
  bar: "Pour les familles, une buvette proposera un large choix de pintxos et de sandwichs pendant tout le tournoi.",
  parking: [
    { src: "/aparcamiento-1.webp", title: "Parking", alt: "Plan du parking à côté du stade d’Ibaiondo" },
    { src: "/aparcamiento-2.webp", title: "Parking de délestage", alt: "Plan du parking de délestage près d’Ibaiondo" },
  ],
};
const INFO_2017_FR: InfoSpec = {
  intro: "La Derio Cup est un tournoi de football des jeunes organisé par le CD Derio pour la catégorie Benjamín 2017 (enfants nés en 2017), saison 2026/27.",
  minutes: 20,
  penaltyRule: "En phases finales, en cas d’égalité, chaque équipe tente 3 tirs au but. Dans un premier temps, seuls les 7 joueurs qui ont terminé le match peuvent tirer, et le gardien qui l’a terminé doit rester dans les buts. Si l’égalité persiste, les joueurs du banc peuvent aussi tirer.",
  tiebreaks: ["Total des points", "Points en confrontations directes", "Différence de buts en confrontations directes", "Buts marqués en confrontations directes", "Différence de buts générale", "Total des buts marqués", "Séance de tirs au but"],
  rules: [
    "En cas de couleurs identiques, l’équipe désignée comme visiteuse devra changer de maillots. Chaque équipe doit obligatoirement venir avec un deuxième jeu de maillots.",
    "Hors-jeu à partir de la ligne des 13 m. La surface de réparation correspond à la petite surface tracée.",
    "La passe en retrait au gardien est sanctionnée d’un coup franc direct sur la ligne des 13 m, sans mur. Tous les coups francs sont directs.",
    "Chaque équipe doit apporter ses propres ballons pour s’échauffer.",
  ],
  warning: "Tout comportement antisportif peut entraîner l’exclusion du tournoi, sur décision de l’organisation.",
  meals: { price: "8 €", includes: "Hamaiketako (en-cas de 11 h), assiette de pâtes, pain, eau et dessert." },
  bar: "Pour les familles, une buvette proposera des pintxos et des sandwichs pendant tout le tournoi.",
  wc: "Les toilettes se trouvent à l’arrière de la tribune.",
  venueImage: { src: "/ibaiondo-campo.jpg", alt: "Vue aérienne des terrains d’Ibaiondo" },
};

/* Textos del torneo de 8 equipos (23 de diciembre): mismas normas que la edición de 16, con otra comida. */
const INFO_2017B: InfoSpec = {
  ...INFO_2015,
  intro: "Derio Cup es un torneo de fútbol base organizado por el CD Derio, que se lleva a cabo en el Campo de Fútbol de Ibaiondo (Derio). Lo forman 8 equipos, divididos en 2 grupos de 4 equipos, con Fase de grupos y dos Fases finales (Fase Oro y Fase Plata).",
  meals: { price: "7 €", includes: "Merienda/cena: un bocadillo (tortilla de jamón y queso, tortilla, bacon y queso, lomo y queso o jamón serrano), botellín de agua y una pieza de fruta.", contact: "Si estáis interesados, contactad con el responsable del torneo para gestionar el número de comensales." },
  venueImage: { src: "/ibaiondo-campo.jpg", alt: "Plano aéreo de los campos de Ibaiondo" },
};
const INFO_2017B_EU: InfoSpec = {
  ...INFO_2015_EU,
  intro: "Derio Cup CD Deriok antolatzen duen oinarrizko futbol txapelketa da, eta Ibaiondoko Futbol Zelaian (Derio) jokatzen da. 8 taldek hartzen dute parte, 4 taldeko 2 multzotan banatuta. Multzo-fasea eta bi azken fase ditu: Urrezko fasea eta Zilarrezko fasea.",
  meals: { price: "7 €", includes: "Askaria/afaria: ogitarteko bat (urdaiazpiko eta gazta tortila, tortila, hirugiharra eta gazta, solomoa eta gazta edo Serrano urdaiazpikoa), ur-botila eta fruta bat.", contact: "Interesatuta bazaudete, jarri harremanetan txapelketaren arduradunarekin mahaikide kopurua zehazteko." },
  venueImage: { src: "/ibaiondo-campo.jpg", alt: "Ibaiondoko zelaien ikuspegi aireko planoa" },
};
const INFO_2017B_FR: InfoSpec = {
  ...INFO_2015_FR,
  intro: "La Derio Cup est un tournoi de football des jeunes organisé par le CD Derio au terrain de football d’Ibaiondo (Derio). Il réunit 8 équipes, réparties en 2 groupes de 4, avec une phase de groupes et deux phases finales (Phase Or et Phase Argent).",
  meals: { price: "7 €", includes: "Goûter/dîner : un sandwich (omelette au jambon et fromage, omelette nature, bacon et fromage, filet de porc et fromage ou jambon serrano), une petite bouteille d’eau et un fruit.", contact: "Si cela vous intéresse, contactez le responsable du tournoi pour indiquer le nombre de repas." },
  venueImage: { src: "/ibaiondo-campo.jpg", alt: "Vue aérienne des terrains d’Ibaiondo" },
};

/* ------------------------------------------------------------------ 2015 B (26 de diciembre · 16 equipos, un solo día)
   Mismas normas, comida y fases finales que el 2015 del 8 de diciembre; cambian equipos y horarios (11:30–19:00). */
const TEAMS_2015B: Team[] = [
  T("santurtzi", "Santurtzi", "A"), T("gazteak", "Gazteak", "A"), T("aranguren", "Aranguren", "A"), T("ariz", "Ariz", "A"),
  T("zuazo", "Zuazo", "B"), T("ermua", "Ermua Blues", "B"), T("athletic", "Athletic Academy", "B"), T("derio", "Derio", "B"),
  T("mungia", "Mungia", "C"), T("zorrotza", "Zorrotza", "C"), T("galdakao", "Galdakao", "C"), T("basurto", "Basurto", "C"),
  T("betolatza", "Betolatza", "D"), T("arratia", "Arratia", "D"), T("baskauri", "Baskauri", "D"), T("gernika", "Gernika", "D"),
];
const SCHEDULE_2015B = rows([
  // Jornada 1
  ["11:30", 1, "A", "santurtzi", "gazteak"], ["11:30", 2, "A", "aranguren", "ariz"],
  ["11:55", 1, "B", "zuazo", "ermua"], ["11:55", 2, "B", "athletic", "derio"],
  ["12:20", 1, "C", "mungia", "zorrotza"], ["12:20", 2, "C", "galdakao", "basurto"],
  ["12:45", 1, "D", "betolatza", "arratia"], ["12:45", 2, "D", "baskauri", "gernika"],
  // Jornada 2
  ["13:10", 1, "A", "santurtzi", "aranguren"], ["13:10", 2, "A", "gazteak", "ariz"],
  ["13:35", 1, "B", "zuazo", "athletic"], ["13:35", 2, "B", "ermua", "derio"],
  ["14:00", 1, "C", "mungia", "galdakao"], ["14:00", 2, "C", "zorrotza", "basurto"],
  ["14:25", 1, "D", "betolatza", "baskauri"], ["14:25", 2, "D", "arratia", "gernika"],
  // Jornada 3
  ["14:50", 1, "A", "santurtzi", "ariz"], ["14:50", 2, "A", "gazteak", "aranguren"],
  ["15:15", 1, "B", "zuazo", "derio"], ["15:15", 2, "B", "ermua", "athletic"],
  ["15:40", 1, "C", "mungia", "basurto"], ["15:40", 2, "C", "zorrotza", "galdakao"],
  ["16:05", 1, "D", "betolatza", "gernika"], ["16:05", 2, "D", "arratia", "baskauri"],
]);

/* ------------------------------------------------------------------ 2016 (21 y 22 de diciembre · un solo torneo, fase de grupos en dos días)
   Un torneo de 32 equipos (grupos A–D el 21 y E–H el 22). Sus fases finales (27 y 28 de diciembre) son dos torneos aparte,
   más abajo («2016 · fases finales»), cuyos equipos salen de esta clasificación. */
const D = { crest: "Danok Bat A" }, BGE16 = { crest: "BGE Aiboa" }, SESTAO = { crest: "Sestao River" };
const TEAMS_2016_D1: Team[] = [
  T("santutxu", "Santutxu", "A"), T("gernika", "Gernika", "A"), T("bge-arrigunaga", "BGE Arrigunaga", "A", BGE16), T("leioa", "Leioa", "A"),
  T("danok-bat", "Danok Bat", "B", D), T("aurrera-vitoria", "Aurrera de Vitoria", "B", { out: true }), T("bge-ereaga", "BGE Ereaga", "B", BGE16), T("baskauri", "Baskauri", "B"),
  T("romo", "Romo", "C"), T("deusto-c", "Deusto", "C", { pick: "Deusto (grupo C)" }), T("castro", "Castro", "C"), T("athletic", "Athletic Academy", "C"),
  T("galdakao", "Galdakao", "D"), T("barakaldo", "Barakaldo", "D"), T("portugalete", "Portugalete", "D"), T("sodupe", "Sodupe", "D"),
];
const SCHEDULE_2016_D1 = rows([
  // Jornada 1
  ["17:00", 1, "A", "santutxu", "gernika"], ["17:00", 2, "A", "bge-arrigunaga", "leioa"],
  ["17:25", 1, "B", "danok-bat", "aurrera-vitoria"], ["17:25", 2, "B", "bge-ereaga", "baskauri"],
  ["17:50", 1, "C", "romo", "deusto-c"], ["17:50", 2, "C", "castro", "athletic"],
  ["18:15", 1, "D", "galdakao", "barakaldo"], ["18:15", 2, "D", "portugalete", "sodupe"],
  // Jornada 2
  ["18:40", 1, "A", "santutxu", "bge-arrigunaga"], ["18:40", 2, "A", "gernika", "leioa"],
  ["19:05", 1, "B", "danok-bat", "bge-ereaga"], ["19:05", 2, "B", "aurrera-vitoria", "baskauri"],
  ["19:30", 1, "C", "romo", "castro"], ["19:30", 2, "C", "deusto-c", "athletic"],
  ["19:55", 1, "D", "galdakao", "portugalete"], ["19:55", 2, "D", "barakaldo", "sodupe"],
  // Jornada 3
  ["20:20", 1, "A", "santutxu", "leioa"], ["20:20", 2, "A", "gernika", "bge-arrigunaga"],
  ["20:45", 1, "B", "danok-bat", "baskauri"], ["20:45", 2, "B", "aurrera-vitoria", "bge-ereaga"],
  ["21:10", 1, "C", "romo", "athletic"], ["21:10", 2, "C", "deusto-c", "castro"],
  ["21:35", 1, "D", "galdakao", "sodupe"], ["21:35", 2, "D", "barakaldo", "portugalete"],
]);
const TEAMS_2016_D2: Team[] = [
  T("derio", "Derio", "E"), T("sestao", "Sestao", "E", SESTAO), T("gaztelueta", "Gaztelueta", "E"), T("deusto-e", "Deusto", "E", { pick: "Deusto (grupo E)" }),
  T("loiola-indauchu", "Loiola Indauchu", "F"), T("bermeo", "Bermeo", "F"), T("arenas", "Arenas", "F"), T("trapagaran", "Trapagaran", "F"),
  T("indartsu", "Indartsu", "G"), T("gurutzeta-berdea", "Gurutzeta Berdea", "G"), T("arrupe", "Sanse", "G", SANSE), T("lakua-arriaga", "Lakua Arriaga", "G"),
  T("laudio", "Laudio", "H"), T("indautxu", "Indautxu", "H"), T("salesianos", "Salesianos", "H"), T("karabigane", "Karabigane", "H"),
];
const SCHEDULE_2016_D2 = rows([
  // Jornada 1
  ["17:00", 1, "E", "derio", "sestao"], ["17:00", 2, "E", "gaztelueta", "deusto-e"],
  ["17:25", 1, "F", "loiola-indauchu", "bermeo"], ["17:25", 2, "F", "arenas", "trapagaran"],
  ["17:50", 1, "G", "indartsu", "gurutzeta-berdea"], ["17:50", 2, "G", "arrupe", "lakua-arriaga"],
  ["18:15", 1, "H", "laudio", "indautxu"], ["18:15", 2, "H", "salesianos", "karabigane"],
  // Jornada 2
  ["18:40", 1, "E", "derio", "gaztelueta"], ["18:40", 2, "E", "sestao", "deusto-e"],
  ["19:05", 1, "F", "loiola-indauchu", "arenas"], ["19:05", 2, "F", "bermeo", "trapagaran"],
  ["19:30", 1, "G", "indartsu", "arrupe"], ["19:30", 2, "G", "gurutzeta-berdea", "lakua-arriaga"],
  ["19:55", 1, "H", "laudio", "salesianos"], ["19:55", 2, "H", "indautxu", "karabigane"],
  // Jornada 3
  ["20:20", 1, "E", "derio", "deusto-e"], ["20:20", 2, "E", "sestao", "gaztelueta"],
  ["20:45", 1, "F", "loiola-indauchu", "trapagaran"], ["20:45", 2, "F", "bermeo", "arenas"],
  ["21:10", 1, "G", "indartsu", "lakua-arriaga"], ["21:10", 2, "G", "gurutzeta-berdea", "arrupe"],
  ["21:35", 1, "H", "laudio", "karabigane"], ["21:35", 2, "H", "indautxu", "salesianos"],
]);
const DAY1 = "2026-12-21", DAY2 = "2026-12-22";
const TEAMS_2016: Team[] = [...TEAMS_2016_D1, ...TEAMS_2016_D2];
const SCHEDULE_2016: GroupMatchDef[] = [...SCHEDULE_2016_D1.map(m => ({ ...m, date: DAY1 })), ...SCHEDULE_2016_D2.map(m => ({ ...m, date: DAY2 }))];
/* Mismas normas que 2015; comida de 7 € (bocadillo) y calendario de fases finales según el dossier de grupos. */
const INFO_2016: InfoSpec = {
  ...INFO_2017B,
  intro: "Derio Cup es un torneo de fútbol base organizado por el CD Derio, que se lleva a cabo en el Campo de Fútbol de Ibaiondo (Derio). Lo forman 32 equipos, divididos en 8 grupos de 4 equipos. La fase de grupos se juega en dos días: grupos A–D el 21 de diciembre y grupos E–H el 22 de diciembre. Las fases finales se jugarán el domingo 27 de diciembre (1.º y 2.º de cada grupo) y el lunes 28 de diciembre (3.º y 4.º de cada grupo).",
};
const INFO_2016_EU: InfoSpec = {
  ...INFO_2017B_EU,
  intro: "Derio Cup CD Deriok antolatzen duen oinarrizko futbol txapelketa da, eta Ibaiondoko Futbol Zelaian (Derio) jokatzen da. 32 taldek hartzen dute parte, 4 taldeko 8 multzotan banatuta. Multzo-fasea bi egunetan jokatzen da: A–D multzoak abenduaren 21ean eta E–H multzoak abenduaren 22an. Azken faseak abenduaren 27an, igandean (multzo bakoitzeko 1.a eta 2.a), eta abenduaren 28an, astelehenean (multzo bakoitzeko 3.a eta 4.a), jokatuko dira.",
};
const INFO_2016_FR: InfoSpec = {
  ...INFO_2017B_FR,
  intro: "La Derio Cup est un tournoi de football des jeunes organisé par le CD Derio au terrain de football d’Ibaiondo (Derio). Il réunit 32 équipes, réparties en 8 groupes de 4. La phase de groupes se joue en deux jours : groupes A–D le 21 décembre et groupes E–H le 22 décembre. Les phases finales se joueront le dimanche 27 décembre (1er et 2e de chaque groupe) et le lundi 28 décembre (3e et 4e de chaque groupe).",
};

/* ------------------------------------------------------------------ 2016 · fases finales (27 y 28 de diciembre)
   Cada día es un torneo de 16 equipos como el de 2015 (4 grupos + Fase Oro y Fase Plata). Sus equipos son plazas
   («1.º Grupo A»…) que se rellenan solas con la clasificación de la fase de grupos del 2016 (21 y 22 de diciembre).
   27: 1.º y 2.º de cada grupo · 28: 3.º y 4.º. Cruces y horarios según los dossiers de cada día. */
const FINALS_2016_GROUPS: [Team["group"], [string, string, string, string]][] = [["A", ["A", "B", "E", "F"]], ["B", ["B", "A", "F", "E"]], ["C", ["C", "D", "G", "H"]], ["D", ["D", "C", "H", "G"]]];
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** Equipos y partidos de grupos de un día de fases finales: `hi`/`lo` = puestos que juegan (1 y 2, o 3 y 4); `start` = minuto del primer partido. */
function finals2016(hi: number, lo: number, start: number) {
  const teams: Team[] = [], schedule: GroupMatchDef[] = [];
  FINALS_2016_GROUPS.forEach(([g, [p, q, u, v]]) => {
    const seeds = [p + hi, q + lo, u + hi, v + lo];
    seeds.forEach(sd => teams.push(T("p" + sd.toLowerCase(), `${sd[1]}.º Grupo ${sd[0]}`, g, { seed: sd })));
  });
  // Jornada 1: 1.º–2.º | 3.º–4.º · Jornada 2: 1.º–3.º | 2.º–4.º · Jornada 3: 1.º–4.º | 2.º–3.º (orden de la lista de cada grupo)
  [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].forEach((pairs, j) => FINALS_2016_GROUPS.forEach(([g], gi) => {
    const ids = teams.filter(t => t.group === g).map(t => t.id), time = hhmm(start + 25 * (j * 4 + gi));
    schedule.push({ time, field: 1, group: g, home: ids[pairs[0]], away: ids[pairs[1]] }, { time, field: 2, group: g, home: ids[pairs[2]], away: ids[pairs[3]] });
  }));
  return { teams, schedule };
}
const F27 = finals2016(1, 2, 12 * 60 + 30), F28 = finals2016(3, 4, 14 * 60);
/* 28 adelantado (dos retirados): la jornada 1 no cambia y desde las 15:40 se aprovechan los huecos. Hora y campo previstos → nuevos.
   La última fila es un partido de un retirado: no se juega, solo se anota el 3-0. */
const ADELANTO_28: Record<string, [string, 1 | 2]> = {
  "16:05-1": ["15:40", 2], "16:05-2": ["16:05", 1], "16:30-1": ["16:05", 2], "16:30-2": ["16:30", 1], "16:55-1": ["16:55", 1],
  "17:20-1": ["16:30", 2], "17:45-1": ["16:55", 2], "17:45-2": ["17:20", 1], "18:10-1": ["17:20", 2], "18:10-2": ["17:45", 1], "18:35-2": ["17:45", 2],
  "18:35-1": ["17:45", 1],
};
F28.schedule = F28.schedule.map(m => { const n = ADELANTO_28[m.time + "-" + m.field]; return n ? { ...m, time: n[0], field: n[1] } : m; }).sort((a, b) => a.time.localeCompare(b.time) || a.field - b.field);
const FINALS_2016 = ["2016-27", "2016-28"];
const finalsInfo = (base: InfoSpec, intro: string): InfoSpec => ({ ...base, intro, venueImage: { src: "/ibaiondo-campo.jpg", alt: base === INFO_2015_EU ? "Ibaiondoko zelaien ikuspegi aireko planoa" : base === INFO_2015_FR ? "Vue aérienne des terrains d’Ibaiondo" : "Plano aéreo de los campos de Ibaiondo" } });
const intro16 = (es: string, eu: string, fr: string) => [
  finalsInfo(INFO_2015, `Fases finales de la Derio Cup 2016, en el Campo de Fútbol de Ibaiondo (Derio). Juegan los 16 equipos que terminaron ${es} de su grupo en la primera fase (21 y 22 de diciembre), divididos en 4 grupos de 4 equipos, con Fase de grupos y dos Fases finales (Fase Oro y Fase Plata).`),
  finalsInfo(INFO_2015_EU, `Derio Cup 2016ko azken faseak, Ibaiondoko Futbol Zelaian (Derio). Lehen fasean (abenduaren 21ean eta 22an) beren multzoan ${eu} geratu ziren 16 taldeek jokatzen dute, 4 taldeko 4 multzotan banatuta. Multzo-fasea eta bi azken fase ditu: Urrezko fasea eta Zilarrezko fasea.`),
  finalsInfo(INFO_2015_FR, `Phases finales de la Derio Cup 2016, au terrain de football d’Ibaiondo (Derio). Y participent les 16 équipes classées ${fr} de leur groupe lors de la première phase (21 et 22 décembre), réparties en 4 groupes de 4, avec une phase de groupes et deux phases finales (Phase Or et Phase Argent).`),
] as const;
const [I27, I27_EU, I27_FR] = intro16("1.º y 2.º", "1.a eta 2.a", "1er et 2e");
const [I28, I28_EU, I28_FR] = intro16("3.º y 4.º", "3.a eta 4.a", "3e et 4e");

/* 28 de diciembre (juega por la tarde): merienda/cena en lugar de comida, como en el dosier de ese día. */
const MEALS_28 = { price: "7 €", includes: "Merienda/cena: un bocadillo (tortilla, bacon y queso, lomo y queso o jamón serrano), botellín de agua y pieza de fruta.", contact: INFO_2015.meals!.contact };
const MEALS_28_EU = { price: "7 €", includes: "Askaria/afaria: ogitarteko bat (tortila, hirugiharra eta gazta, solomoa eta gazta edo Serrano urdaiazpikoa), ur-botila eta fruta bat.", contact: INFO_2015_EU.meals!.contact };
const MEALS_28_FR = { price: "7 €", includes: "Goûter/dîner : un sandwich (omelette, bacon et fromage, filet de porc et fromage ou jambon serrano), une petite bouteille d’eau et un fruit.", contact: INFO_2015_FR.meals!.contact };

export const TOURNAMENTS: Tournament[] = [
  {
    id: "2018", name: "Derio Cup", category: "2018", season: "2026/27", date: "2026-12-06",
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "2018-",
    teams: TEAMS_2018, schedule: SCHEDULE_2018,
    ko: { cf: ["15:15", "15:40", "16:05", "16:30"], sf: ["16:55", "17:20"], final: "17:45" },
    info: { ...INFO_2015, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Plano aéreo de los campos de Ibaiondo" } },
    infoEu: { ...INFO_2015_EU, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Ibaiondoko zelaien ikuspegi aireko planoa" } },
    infoFr: { ...INFO_2015_FR, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Vue aérienne des terrains d’Ibaiondo" } },
  },
  {
    id: "2015", name: "Derio Cup", category: "2015", season: "2026/27", date: "2026-12-08",
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "2015-",
    teams: TEAMS_2015, schedule: SCHEDULE_2015,
    ko: { cf: ["15:15", "15:40", "16:05", "16:30"], sf: ["16:55", "17:20"], final: "17:45" },
    info: { ...INFO_2015, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Plano aéreo de los campos de Ibaiondo" } },
    infoEu: { ...INFO_2015_EU, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Ibaiondoko zelaien ikuspegi aireko planoa" } },
    infoFr: { ...INFO_2015_FR, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Vue aérienne des terrains d’Ibaiondo" } },
  },
  {
    id: "2015b", name: "Derio Cup", category: "2015", season: "2026/27", date: "2026-12-26",
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "2015b-",
    teams: TEAMS_2015B, schedule: SCHEDULE_2015B,
    ko: { cf: ["16:30", "16:55", "17:20", "17:45"], sf: ["18:10", "18:35"], final: "19:00" },
    info: { ...INFO_2015, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Plano aéreo de los campos de Ibaiondo" } },
    infoEu: { ...INFO_2015_EU, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Ibaiondoko zelaien ikuspegi aireko planoa" } },
    infoFr: { ...INFO_2015_FR, venueImage: { src: "/ibaiondo-campo.jpg", alt: "Vue aérienne des terrains d’Ibaiondo" } },
  },
  {
    id: "2016", name: "Derio Cup", category: "2016", season: "2026/27", date: DAY1, dates: [DAY1, DAY2],
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "2016-",
    teams: TEAMS_2016, schedule: SCHEDULE_2016,
    // Pasados los dos días de grupos deja su sitio en la lista a las fases finales (27 y 28).
    finals: FINALS_2016, listUntil: "2026-12-23", // fuera de la lista desde el 24; sus partidos siguen en el botón de día «21-22»
    info: INFO_2016, infoEu: INFO_2016_EU, infoFr: INFO_2016_FR,
  },
  {
    id: "2016-27", name: "Derio Cup", category: "2016", season: "2026/27", date: "2026-12-27",
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "2016f27-",
    teams: F27.teams, schedule: F27.schedule, seedsFrom: "2016", siblings: FINALS_2016, dayNote: ["1.º y 2.º", "1.a eta 2.a", "1er et 2e"], listFrom: "2026-12-23",
    ko: { cf: ["17:30", "17:55", "18:20", "18:45"], sf: ["19:10", "19:35"], final: "20:00" },
    info: I27, infoEu: I27_EU, infoFr: I27_FR,
  },
  {
    id: "2016-28", name: "Derio Cup", category: "2016", season: "2026/27", date: "2026-12-28",
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "2016f28-",
    teams: F28.teams, schedule: F28.schedule, seedsFrom: "2016", retired: ["arrupe"], koFields: { "oro-cf3": 2 }, // Plata CF3 no se juega (Sanse): su campo lo aprovecha Oro // Sanse no juega el 28 (sí jugó los grupos)
    siblings: FINALS_2016, dayNote: ["3.º y 4.º", "3.a eta 4.a", "3e et 4e"], listFrom: "2026-12-23",
    ko: { cf: ["18:10", "18:35", "18:35", "19:00"], sf: ["19:25", "19:50"], final: "20:15" },
    info: { ...I28, meals: MEALS_28 }, infoEu: { ...I28_EU, meals: MEALS_28_EU }, infoFr: { ...I28_FR, meals: MEALS_28_FR },
  },
  {
    id: "2017b", name: "Derio Cup", category: "2017", season: "2026/27", date: "2026-12-23",
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "2017b-",
    teams: TEAMS_2017B, schedule: SCHEDULE_2017B,
    // 8 equipos: no hay cuartos de final; las fases finales empiezan en semifinales.
    ko: { sf: ["19:00", "19:25"], final: "19:50" },
    info: INFO_2017B, infoEu: INFO_2017B_EU, infoFr: INFO_2017B_FR,
  },
  {
    id: "2017", name: "Derio Cup", category: "Benjamín 2017", season: "2026/27", date: "2026-09-20",
    venue: VENUE, venueEu: VENUE_EU, venueFr: VENUE_FR, venueShort: "Ibaiondo", mapsUrl: MAPS, matchMinutes: 25, idPrefix: "",
    teams: TEAMS_2017, schedule: SCHEDULE_2017,
    ko: { cf: ["17:00", "17:25", "17:50", "18:15"], sf: ["18:40", "19:05"], final: "19:30" },
    info: INFO_2017,
    infoEu: INFO_2017_EU,
    infoFr: INFO_2017_FR,
  },
];

export const getTournament = (id: string | null | undefined) => TOURNAMENTS.find(t => t.id === id) ?? null;
/** Torneos que comparten tarjeta con este (los días de unas fases finales); si no tiene, solo él. */
export const siblingsOf = (t: Tournament) => (t.siblings ?? [t.id]).map(getTournament).filter((x): x is Tournament => !!x);

/** Días de un mismo torneo para los botones de día de la cabecera: la fase de grupos (2016: 21-22 dic) y los días de sus fases finales.
    La tarjeta de la lista de torneos sigue usando `siblings`. */
export function dayFamily(t: Tournament): Tournament[] {
  const root = t.seedsFrom ? getTournament(t.seedsFrom) : t;
  if (!root?.finals) return siblingsOf(t);
  return [root, ...root.finals.map(getTournament).filter((x): x is Tournament => !!x)];
}

/** Torneo bajo el que se guardan las opiniones: los días de una misma edición (2016: 21-22, 27 y 28) comparten una sola valoración. */
export const feedbackId = (t: Tournament) => t.seedsFrom ?? t.id;
