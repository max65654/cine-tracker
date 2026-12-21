// Fabrique nocta/sagas.json : toutes les sagas (films, séries et dessins animés mélangés, dans l'ordre de sortie).
//   node scripts/sagas.mjs            (3-4 minutes, à relancer de temps en temps)
//   node scripts/sagas.mjs liste      ne fait que les sagas écrites à la main, et les affiche pour les vérifier
// 1. À la main : Nom | groupe | collections TMDB | séries | films. Un nom se cherche tout seul (« Titre@année »), un nombre = numéro TMDB, k123 = mot-clé.
// 2. Automatique : toutes les collections TMDB d'au moins 2 films parmi les films les plus connus.
import fs from 'node:fs';
const KEY = (fs.readFileSync(new URL('build-data.mjs', import.meta.url), 'utf8').match(/['"]([0-9a-f]{32})['"]/) || [])[1], SORTIE = new URL('../nocta/sagas.json', import.meta.url), SEUL = process.argv[2] === 'liste';
const MAIN = `
Marvel (MCU)|heros|86311 / 531241|k180547|k180547
Avengers|heros|86311||
Spider-Man|heros|556 / 125574 / 531241 / 573436|Spider-Man@1994 / The Spectacular Spider-Man@2008 / Your Friendly Neighborhood Spider-Man@2025 / Spider-Noir@2026|
X-Men et Deadpool|heros|748 / 453993 / 448150|X-Men@1992 / X-Men : Évolution@2000 / X-Men '97@2024 / Legion@2017 / The Gifted@2017|Les Nouveaux Mutants@2020
Batman|heros|120794 / 263 / 948485 / Joker|Batman@1966 / Batman@1992 / Gotham@2014 / The Penguin@2024|Batman : Le Film@1966
Superman|heros|8537|Smallville@2001 / Superman & Lois@2021 / Loïs et Clark@1993 / My Adventures with Superman@2023|Superman Returns@2006 / 49521 / 1061474
DC : Justice League et compagnie|heros||Peacemaker@2022|49521 / 209112 / 297761 / 297762 / 141052 / 297802 / 287947 / 495764 / 464052 / 436969 / 436270 / 298618 / 594767 / 565770 / 572802 / 791373
DC Universe (James Gunn)|heros|1540907|Creature Commandos@2024 / Peacemaker@2022 / Lanterns@2026|Supergirl@2026 / Clayface@2026
Flash, Arrow et toute la bande|heros||1412 / 60735 / 62688 / 62643 / 71663 / 89247 / 95057|
Daredevil et les Defenders|heros||Daredevil@2015 / Jessica Jones@2015 / Luke Cage@2016 / Iron Fist@2017 / The Defenders@2017 / The Punisher@2017 / Daredevil : Born Again@2025|
The Boys|heros||The Boys@2019 / Gen V@2023 / The Boys présentent : Les Diaboliques@2022|
Les Tortues Ninja|heros|Les Tortues Ninja / Ninja Turtles|Les Tortues Ninja@1987 / Les Tortues Ninja@2003 / Les Tortues Ninja@2012|Ninja Turtles : Teenage Years@2023
Star Wars|sf|10|The Mandalorian@2019 / Star Wars : The Clone Wars@2008 / Star Wars Rebels@2014 / Star Wars : The Bad Batch@2021 / Le Livre de Boba Fett@2021 / Obi-Wan Kenobi@2022 / Andor@2022 / Ahsoka@2023 / Star Wars : Skeleton Crew@2024 / The Acolyte@2024 / Star Wars : Visions@2021 / Star Wars : Tales of the Jedi@2022|330459 / 348350 / 12180 / 1228710
Star Trek|sf|151 / 115570 / 115575|Star Trek@1966 / Star Trek : The Next Generation@1987 / Star Trek : Deep Space Nine@1993 / Star Trek : Voyager@1995 / Star Trek : Enterprise@2001 / Star Trek : Discovery@2017 / Star Trek : Picard@2020 / Star Trek : Lower Decks@2020 / Star Trek : Prodigy@2021 / Star Trek : Strange New Worlds@2022 / Star Trek : Starfleet Academy@2026|Star Trek : Section 31@2025
Matrix|sf|2344||Animatrix@2003
Terminator|sf|528|Terminator : Les Chroniques de Sarah Connor@2008 / Terminator Zero@2024|
Alien et Predator|sf|8091 / 135416 / 399 / 115762|Alien : Earth@2025|Predator : Badlands@2025 / Predator : Killer of Killers@2025 / Prey@2022 / Alien : Romulus@2024
Retour vers le futur|sf|264|Retour vers le futur@1991|
Jurassic Park et Jurassic World|sf|328|93741 / Jurassic World : La Théorie du chaos@2024|
La Planète des singes|sf|173710 / 1709|La Planète des singes@1974|La Planète des singes@2001
Avatar|sf|87096||
Dune|sf|726871|Dune : Prophecy@2024|Dune@1984
Transformers|sf|8650|Transformers@1984 / Transformers : EarthSpark@2022|Bumblebee@2018 / Transformers : Le Commencement@2024
Men in Black|sf|86055|Men in Black@1997|
Godzilla et Kong (MonsterVerse)|sf|535313|Monarch : Legacy of Monsters@2023 / Skull Island@2023|
Stargate|sf||Stargate SG-1@1997 / Stargate : Atlantis@2004 / Stargate Universe@2009|Stargate, la porte des étoiles@1994 / Stargate : Continuum@2008 / Stargate : L'Arche de Vérité@2008
Doctor Who|sf||Doctor Who@1963 / Doctor Who@2005 / Doctor Who@2024 / Torchwood@2006 / The Sarah Jane Adventures@2007 / Class@2016|
Blade Runner|sf|422837|Blade Runner : Black Lotus@2021|
Tron|sf|63043|TRON : Uprising@2012|
RoboCop|sf|5547|RoboCop@1994|RoboCop@2014
Stranger Things|sf||Stranger Things@2016 / Stranger Things : Tales From '85@2026|
SOS Fantômes|sf|2980|The Real Ghostbusters@1986|SOS Fantômes@2016
Hunger Games|sf|131635||Hunger Games : La Ballade du serpent et de l'oiseau chanteur@2023 / Hunger Games : Lever de soleil sur la moisson@2026
Harry Potter et Les Animaux fantastiques|fanta|1241 / 435259|224377|
Le Seigneur des anneaux et Le Hobbit|fanta|119 / 121938|84773|839033
Game of Thrones|fanta||1399 / 94997 / A Knight of the Seven Kingdoms@2026|
The Witcher|fanta||71912 / The Witcher : L'Héritage du sang@2022|The Witcher : Le Cauchemar du loup@2021 / The Witcher : Les Sirènes des abysses@2025
Percy Jackson|fanta|179919|Percy Jackson et les Olympiens@2023|
Le Monde de Narnia|fanta|420||
Pirates des Caraïbes|fanta|295||
Indiana Jones|fanta|84|Les Aventures du jeune Indiana Jones@1992|
La Momie|fanta|1733|La Momie@2001|La Momie@2017 / Le Roi Scorpion@2002
Jumanji|fanta|495527|Jumanji@1996|Zathura : Une aventure spatiale@2005
Twilight|fanta|33514||
Vampire Diaries|fanta||18165 / 46896 / 79460|
Buffy et Angel|fanta||Buffy contre les vampires@1997 / Angel@1999|Buffy, tueuse de vampires@1992
Charmed|fanta||Charmed@1998 / Charmed@2018|
Supernatural|fanta||1622 / The Winchesters@2022|
Teen Wolf|fanta||Teen Wolf@2011 / Wolf Pack@2023|Teen Wolf : Le Film@2023
Avatar, le dernier maître de l'air|fanta||Avatar : Le Dernier Maître de l'air@2005 / La Légende de Korra@2012 / Avatar : Le Dernier Maître de l'air@2024|Le Dernier Maître de l'air@2010
La Famille Addams et Mercredi|fanta|La Famille Addams|Mercredi@2022 / La Famille Addams@1964|
James Bond|action|645||Casino Royale@1967 / Jamais plus jamais@1983
Mission impossible|action|87359|Mission : Impossible@1966|
John Wick|action|404609|The Continental@2023|Ballerina@2025
Fast & Furious|action|9485|Fast & Furious : Les Espions dans la course@2019|Fast & Furious : Hobbs & Shaw@2019
Jason Bourne|action|31562|Treadstone@2019|
Rocky et Creed|action|1575 / 553717||
Karaté Kid et Cobra Kai|action|8580|77169|Karaté Kid@2010 / Karate Kid : Legends@2025
Jack Ryan|action|192492|Jack Ryan@2018|The Ryan Initiative@2014
Jack Reacher|action|Jack Reacher|Reacher@2022|
Le Transporteur|action|9518|Transporter : The Series@2012|Le Transporteur : Héritage@2015
Taken|action|135483|Taken@2017|
L'Arme fatale|action|945|L'Arme fatale@2016|
24 heures chrono|action||24 Heures chrono@2001 / 24 Heures : Legacy@2017|24 : Redemption
Prison Break|action||2288|Prison Break : The Final Break@2009
Zorro|action|Zorro||
NCIS|police||NCIS : Enquêtes spéciales@2003 / NCIS : Los Angeles@2009 / NCIS : Nouvelle-Orléans@2014 / NCIS : Hawaï@2021 / NCIS : Sydney@2023 / NCIS : Origines@2024 / NCIS : Tony & Ziva@2025 / JAG@1995|
Les Experts|police||Les Experts@2000 / Les Experts : Miami@2002 / Les Experts : Manhattan@2004 / Les Experts : Cyber@2015 / CSI : Vegas@2021|
Esprits criminels|police||4057 / Esprits criminels : Unité sans frontières@2016 / Criminal Minds : Suspect Behavior@2011|
New York, police judiciaire|police||2734 / 549 / 106158 / 4601 / New York, section criminelle@2001|
Chicago|police||44006 / 58841 / 62650 / Chicago Justice@2017|
FBI|police||80748 / 94372 / 121658|
Breaking Bad et Better Call Saul|police||1396 / 60059|559969
Narcos|police||63351 / 80968|
Dexter|police||1405 / Dexter : New Blood@2021 / Dexter : Les Origines@2024 / Dexter : Resurrection@2025|
Power|police||Power@2014 / Power Book II : Ghost@2020 / Power Book III : Raising Kanan@2021 / Power Book IV : Force@2022|
Peaky Blinders|police||60574|Peaky Blinders : The Immortal Man@2026
Sons of Anarchy|police||1409 / Mayans M.C.@2018|
La Casa de Papel|police||71446 / Berlin@2023 / Money Heist : Korea - Joint Economic Area@2022|
Squid Game|police||93405 / Squid Game : Le défi@2023|
Hannibal Lecter|police|Hannibal Lecter|Hannibal@2013 / Clarice@2021|Le Sixième Sens@1986
Yellowstone|series||73586 / 1883@2021 / 1923@2022 / Marshals@2026|
The Walking Dead|series||1402 / 62286 / 211684 / 194583 / 206586 / 94305 / 136248|
Grey's Anatomy|series||1416 / Private Practice@2007 / Grey's Anatomy : Station 19@2018|
9-1-1|series||9-1-1@2018 / 9-1-1 : Lone Star@2020 / 9-1-1 : Nashville@2025|
Vikings|series||44217 / Vikings : Valhalla@2022|
Spartacus|series||Spartacus@2010 / Spartacus : House of Ashur@2025|
La Chronique des Bridgerton|series||91239 / La Reine Charlotte : Un chapitre Bridgerton@2023|
Downton Abbey|series|Downton Abbey|33907|
Sex and the City|series|Sex and the City|Sex and the City@1998 / And Just Like That…@2021 / The Carrie Diaries@2013|
Beverly Hills|series||Beverly Hills, 90210@1990 / Melrose Place@1992 / 90210 : Beverly Hills Nouvelle Génération@2008|
Gossip Girl|series||Gossip Girl@2007 / Gossip Girl@2021|
The Big Bang Theory|series||1418 / Young Sheldon@2017 / Georgie & Mandy's First Marriage@2024|
How I Met Your Mother|series||1100 / How I Met Your Father@2022|
Friends|series||1668 / Joey@2004|
Kaamelott|series|Kaamelott|Kaamelott@2005|
Kamen Rider|series||386762k / 383618k / 2661 / 262243 / 100659 / 77238|386762k / 383618k
Les Simpson|anim||456|35
South Park|anim||2190|South Park, le film@1999
Bob l'éponge|anim|Bob l'éponge|387 / Kamp Koral@2021 / The Patrick Star Show@2021|
La Pat' Patrouille|anim|La Pat' Patrouille|57532|
Miraculous|anim||65334|Miraculous, le film@2023
Les Schtroumpfs|anim|Les Schtroumpfs|Les Schtroumpfs@1981 / Les Schtroumpfs@2021|Les Schtroumpfs et le village perdu@2017 / Les Schtroumpfs, le film@2025
Toy Story|anim|10194||Buzz l'Éclair@2022
Shrek et Le Chat Potté|anim|2150 / Le Chat Potté|Les Aventures du Chat Potté@2015|
Dragons|anim|89137|Dragons : Cavaliers de Beurk@2012 / Dragons : Les Neuf Royaumes@2021 / Dragons : Par-delà les rives@2015|Dragons@2025
Kung Fu Panda|anim|77816|Kung Fu Panda : L'Incroyable Légende@2011 / Kung Fu Panda : Les Pattes du destin@2018 / Kung Fu Panda : Le Chevalier dragon@2022|
Madagascar|anim|14740|Les Pingouins de Madagascar@2008 / All Hail King Julien@2014|Les Pingouins de Madagascar@2014
Moi, moche et méchant et les Minions|anim|86066 / 544669||
L'Âge de glace|anim|8354||
Le Roi lion|anim|94032|La Garde du Roi lion@2016 / Timon et Pumbaa@1995|Le Roi lion@2019 / Mufasa : Le Roi lion@2024
La Reine des neiges|anim|386382||
Cars|anim|87118|Cars : Sur la route@2022|Planes@2013 / Planes 2@2014
Monstres & Cie|anim|137696|Monstres & Cie : Au travail@2021|
Vice-versa|anim|1022790|Dream Productions@2024|
Zootopie|anim|Zootopie|Zootopie+@2022|
Hôtel Transylvanie|anim|185103|Hôtel Transylvanie : La Série@2017|
Les Trolls|anim|Les Trolls|Trolls : The Beat Goes On!@2018|
Sonic|anim|720879|Sonic Prime@2022 / Knuckles@2024 / Sonic Boom@2014|
Astérix et Obélix|anim|Astérix / Astérix et Obélix|Astérix & Obélix : Le Combat des chefs@2025|
Tintin|anim||Les Aventures de Tintin@1991|Les Aventures de Tintin : Le Secret de la Licorne@2011 / Tintin et le lac aux requins@1972 / Tintin et le Temple du Soleil@1969
Scooby-Doo|anim|Scooby-Doo|Scooby-Doo, où es-tu ?@1969 / Scooby-Doo : Mystères associés@2010|Scooby !@2020
Dragon Ball|manga|Dragon Ball / Dragon Ball Z / Dragon Ball Super|Dragon Ball@1986 / Dragon Ball Z@1989 / Dragon Ball GT@1996 / Dragon Ball Z Kai@2009 / Dragon Ball Super@2015 / Dragon Ball Daima@2024|
One Piece|manga|One Piece|37854 / 111110|
Naruto et Boruto|manga|Naruto / Naruto Shippuden|46260 / 31910 / Boruto : Naruto Next Generations@2017|Boruto : Naruto, le film@2015
Bleach|manga|Bleach|Bleach@2004|Bleach@2018
Pokémon|manga|Pokémon*|60572 / Pokémon, les horizons@2023 / La Réceptionniste Pokémon@2023|Pokémon : Détective Pikachu@2019
Demon Slayer|manga|Demon Slayer|85937|635302 / 1311031
Jujutsu Kaisen|manga||95479|810693 / Jujutsu Kaisen : Exécution@2025
L'Attaque des Titans|manga|L'Attaque des Titans|1429|L'Attaque des Titans : La Dernière Attaque@2024
My Hero Academia|manga|My Hero Academia|65930 / My Hero Academia : Vigilantes@2025|
Hunter x Hunter|manga|Hunter x Hunter|46298 / Hunter x Hunter@1999|
Fullmetal Alchemist|manga|Fullmetal Alchemist*|31911 / Fullmetal Alchemist@2003|
Death Note|manga|Death Note*|13916|Death Note@2017
Les Chevaliers du Zodiaque|manga|Les Chevaliers du Zodiaque|Les Chevaliers du Zodiaque@1986 / Saint Seiya : The Lost Canvas@2009 / Saint Seiya Omega@2012 / Saint Seiya : Soul of Gold@2015 / Saint Seiya : Les Chevaliers du Zodiaque@2019|Les Chevaliers du Zodiaque@2023
Sailor Moon|manga|Sailor Moon|Sailor Moon@1992 / Sailor Moon Crystal@2014|
Digimon|manga|Digimon|Digimon@1999 / Digimon Tamers@2001|
Yu-Gi-Oh!|manga|Yu-Gi-Oh!|Yu-Gi-Oh! Duel Monsters@2000 / Yu-Gi-Oh! GX@2004 / Yu-Gi-Oh! 5D's@2008|
Fairy Tail|manga|Fairy Tail|46261 / Fairy Tail : 100 Years Quest@2024|
Détective Conan|manga|Détective Conan|30983|
Nicky Larson|manga|Nicky Larson*|Nicky Larson@1987|Nicky Larson et le parfum de Cupidon@2019 / City Hunter@2024
Ghost in the Shell|manga|Ghost in the Shell|Ghost in the Shell : Stand Alone Complex@2002 / Ghost in the Shell : SAC_2045@2020|Ghost in the Shell@2017
Evangelion|manga|Evangelion*|Neon Genesis Evangelion@1995|Neon Genesis Evangelion : The End of Evangelion@1997
Sword Art Online|manga|Sword Art Online|45782 / Sword Art Online Alternative : Gun Gale Online@2018|
Chainsaw Man|manga||114410|Chainsaw Man - Le film : L'Arc de Reze@2025
Spy x Family|manga||120089|SPY x FAMILY CODE : White@2023
Haikyu !!|manga|Haikyu!!|60863|
Black Clover|manga||73223|Black Clover : L'Épée de l'empereur-mage@2023
The Seven Deadly Sins|manga|The Seven Deadly Sins|62104 / The Seven Deadly Sins : Four Knights of the Apocalypse@2023|
Conjuring, Annabelle et La Nonne|horreur|313086 / 402074 / 968052||La Malédiction de la dame blanche@2019
Scream|horreur|2602|Scream@2015|
Saw|horreur|656||
Chucky|horreur|10455|Chucky@2021|Child's Play : La Poupée du mal@2019
Ça|horreur|477962|Ça : Bienvenue à Derry@2025|
Resident Evil|horreur|17255|Resident Evil@2022 / Resident Evil : Infinite Darkness@2021|Resident Evil : Bienvenue à Raccoon City@2021
L'Exorciste|horreur|12263|L'Exorciste@2016|L'Exorciste : Dévotion@2023
Evil Dead|horreur|1960|Ash vs Evil Dead@2015|Evil Dead@2013 / Evil Dead Rise@2023
American Nightmare (The Purge)|horreur|256322|The Purge@2018|
Souviens-toi… l'été dernier|horreur|3601|I Know What You Did Last Summer@2021|
Psychose et Bates Motel|horreur|119674|Bates Motel@2013|
`.trim().split('\n').map(l => { const [n, g, c, t, m] = l.split('|'), L = x => (x || '').split(' / ').map(s => s.trim()).filter(Boolean); return { n, g, c: L(c), t: L(t), m: L(m) }; });

/* ---------- la base TMDB ---------- */
let enCours = 0; const file = [], memo = new Map(), dors = ms => new Promise(ok => setTimeout(ok, ms));
const place = () => new Promise(ok => { const f = () => { if (enCours < 14) { enCours++; ok(); } else file.push(f); }; f(); });
async function api(c, p = {}) {
  const u = new URL('https://api.themoviedb.org/3/' + c); u.searchParams.set('api_key', KEY); u.searchParams.set('language', 'fr-FR'); for (const k in p) u.searchParams.set(k, p[k]);
  if (memo.has(u.href)) return memo.get(u.href);
  const pr = (async () => { await place(); try { for (let n = 0; n < 5; n++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (r.ok) return await r.json(); if (r.status === 404) return null; if (r.status === 429) await dors(1500); } catch { } await dors(500 * (n + 1)); } return null; } finally { enCours--; const f = file.shift(); if (f) f(); } })();
  memo.set(u.href, pr); return pr;
}
const nq = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), latin = s => !/[\u0370-\u03ff\u0400-\u04ff\u0590-\u06ff\u0900-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(s || '');
const auj = new Date().toISOString().slice(0, 10), DIT = [];
async function carte(mt, r) {
  let n = r.title || r.name; if (!latin(n)) { const e = await api(`${mt}/${r.id}`, { language: 'en-US' }); n = e && (e.title || e.name); if (!latin(n)) return null; }
  const G = r.genre_ids || (r.genres || []).map(g => g.id);
  return { k: mt + '_' + r.id, mt, id: r.id, n, d: r.release_date || r.first_air_date || '', a: r.poster_path || '', f: r.backdrop_path || '', an: G.includes(16) ? 1 : 0, v: r.vote_count || 0, g: G, adult: r.adult };
}
async function trouve(mt, x) {
  if (/^\d+$/.test(x)) { const r = await api(mt + '/' + x); return r ? [await carte(mt, r)] : (DIT.push(`   ?? ${mt} ${x} introuvable`), []); }
  const kw = /^(?:k(\d+)|(\d+)k)$/.exec(x);
  if (kw) { const L = [], k = kw[1] || kw[2]; for (let p = 1; p < 6; p++) { const j = await api('discover/' + mt, { with_keywords: k, page: p, sort_by: mt === 'tv' ? 'first_air_date.asc' : 'primary_release_date.asc', 'vote_count.gte': kw[1] ? (mt === 'tv' ? 60 : 300) : 0, ...(mt === 'movie' ? { 'with_runtime.gte': kw[1] ? 60 : 30 } : {}), without_genres: 99 }); L.push(...((j && j.results) || [])); if (!j || p >= j.total_pages) break; } return Promise.all(L.map(r => carte(mt, r))); }
  const [nom, an] = x.split('@'), q = { query: nom.replace(/ : /g, ' ').replace(/[&!…]/g, ' ') }; if (an) q[mt === 'tv' ? 'first_air_date_year' : 'primary_release_year'] = an;
  const R = ((await api('search/' + mt, q)) || {}).results || [], N = nq(nom), pareil = r => [r.title, r.name, r.original_title, r.original_name].some(y => nq(y) === N), r = R.filter(pareil).sort((a, b) => b.vote_count - a.vote_count)[0] || R[0];
  if (!r) { DIT.push(`   ?? ${mt} « ${x} » introuvable`); return []; } if (!pareil(r)) DIT.push(`   ~ ${mt} « ${x} » → ${r.title || r.name} (${(r.release_date || r.first_air_date || '').slice(0, 4)}) ${r.id}`);
  return [await carte(mt, r)];
}
async function collection(x) {
  if (/\*$/.test(x)) { const N = nq(x), R = ((await api('search/collection', { query: x.slice(0, -1) })) || {}).results || [], K = R.filter(r => nq(r.name).startsWith(N) || nq(r.name).includes(' ' + N)); DIT.push(`   . ${x} → ${K.map(r => r.name).join(', ')}`); return (await Promise.all(K.map(r => collection(String(r.id))))).flat(); }
  let id = x; if (!/^\d+$/.test(x)) { const R = ((await api('search/collection', { query: x })) || {}).results || [], N = nq(x), c = R.find(r => nq(nomC(r.name)) === N) || R.find(r => nq(r.name).startsWith(N)); if (!c) { DIT.push(`   ?? collection « ${x} » introuvable (${R.slice(0, 4).map(r => r.name).join(', ')})`); return []; } id = c.id; DIT.push(`   . collection « ${x} » → ${c.name} ${id}`); }
  const c = await api('collection/' + id); if (!c) { DIT.push(`   ?? collection ${id} introuvable`); return []; }
  prises.add(+id); if (/^\d+$/.test(x)) DIT.push(`   . ${x} = ${c.name}`); return Promise.all((c.parts || []).map(r => carte('movie', r)));
}
const prises = new Set(), nomC = n => String(n || '').replace(/\s*[-–:(\[]*\s*\(?(la |l['’])?(saga|collection|trilogie|anthologie|série|filmographie)\)?\]?\s*$/i, '').replace(/^(la )?(saga|collection|trilogie|anthologie)\s+/i, '').trim();
/* range : sans doublon, sans titre fantôme, dans l'ordre de sortie ; les titres pas encore datés à la fin */
const range = L => { const vu = new Set(); return L.filter(t => t && t.n && !t.adult && (t.a || t.f) && !vu.has(t.k) && vu.add(t.k)).sort((a, b) => (a.d || '9999').localeCompare(b.d || '9999')); };
const compact = s => { const f = s.L.filter(t => t.f).sort((a, b) => b.v - a.v)[0]; return { i: s.i, n: s.n, g: s.g, f: s.f || (f ? f.f : ''), p: Math.round(s.p), ...(s.c && s.c.length ? { c: s.c } : {}), l: s.L.map(t => [t.mt === 'tv' ? 1 : 0, t.id, t.n, t.d, t.a, t.f, t.an]) }; };
const poids = L => L.reduce((a, t) => a + t.v, 0), slug = n => nq(n).replace(/ /g, '-').slice(0, 40);

const T0 = Date.now(), S = [];
for (const s of MAIN) {
  DIT.length = 0; const avant = new Set(prises), A = (await Promise.all([...s.c.map(collection), ...s.t.map(x => trouve('tv', x)), ...s.m.map(x => trouve('movie', x))])).flat(), L = range(A);
  S.push({ i: slug(s.n), n: s.n, g: s.g, L, p: poids(L) * 1.2 + 4000, c: [...prises].filter(x => !avant.has(x)) });
  if (SEUL) console.log(`${s.n} : ${L.length} titres · ${L.map(t => `${t.mt === 'tv' ? '📺' : ''}${t.n} ${t.d.slice(0, 4)}`).join(', ').slice(0, 900)}\n${DIT.join('\n')}`); else if (DIT.some(x => /\?\?/.test(x))) console.log(s.n + '\n' + DIT.filter(x => /\?\?/.test(x)).join('\n'));
}
console.log(S.length + ' sagas à la main, ' + Math.round((Date.now() - T0) / 1000) + ' s');
if (SEUL) process.exit(0);

/* ---------- toutes les autres, automatiquement ---------- */
const ids = new Set(), pages = (n, p) => Promise.all(Array.from({ length: n }, (_, i) => api('discover/movie', { sort_by: 'vote_count.desc', include_adult: false, ...p, page: i + 1 }).then(j => ((j && j.results) || []).forEach(r => ids.add(r.id)))));
await pages(150, {}); await pages(30, { with_original_language: 'fr' }); await pages(25, { with_original_language: 'ja' }); await pages(35, { with_genres: 16 }); await pages(30, { with_genres: 27 }); await pages(20, { with_genres: 10751 }); await pages(20, { 'primary_release_date.gte': new Date(Date.now() - 900 * 864e5).toISOString().slice(0, 10) });
console.log(ids.size + ' films connus à regarder…');
const col = new Set(); await Promise.all([...ids].map(i => api('movie/' + i).then(d => { const c = d && d.belongs_to_collection; if (c && !prises.has(c.id)) col.add(c.id); })));
console.log(col.size + ' collections, ' + Math.round((Date.now() - T0) / 1000) + ' s');
const HEROS = /^(thor|iron man|captain america|ant man|venom|les gardiens de la galaxie|doctor strange|black panther|shazam|aquaman|wonder woman|suicide squad|kick ass|hellboy|blade$|les (4|quatre) fantastiques|ghost rider|the crow|the punisher|spider man|batman|superman|dc |marvel|justice league|wolverine|hulk|incassable|la ligue des justiciers|teen titans|captain marvel|catwoman|spawn|darkman|les nouveaux heros)/;
const GR = (L, nom) => { if (HEROS.test(nq(nom))) return 'heros';  const n = {}; L.forEach(t => t.g.forEach(g => { n[g] = (n[g] || 0) + 1; })); const a = g => (n[g] || 0) >= L.length / 2, ja = L.filter(t => t.an).length >= L.length / 2; return ja ? 'anim' : a(27) ? 'horreur' : a(878) ? 'sf' : a(14) ? 'fanta' : a(35) ? 'comedie' : a(28) || a(12) ? 'action' : a(80) || a(53) || a(9648) ? 'police' : a(10749) || a(18) ? 'drame' : 'autres'; };
const couvert = new Set(S.flatMap(s => s.L.map(t => t.k)));
await Promise.all([...col].map(async id => {
  const c = await api('collection/' + id); if (!c) return; const L = range(await Promise.all((c.parts || []).filter(r => r.release_date || r.vote_count).map(r => carte('movie', r)))); const sortis = L.filter(t => t.d && t.d <= auj);
  if (L.length < 2 || !sortis.length || poids(L) < 250) return; if (L.every(t => couvert.has(t.k)) && L.length < 3) return;
  let n = c.name; if (!latin(n)) { const e = await api('collection/' + id, { language: 'en-US' }); n = (e && e.name) || n; } n = nomC(n) || n; if (!latin(n)) return;
  S.push({ i: 'c' + id, n, g: GR(L, n), L, p: poids(L) / Math.sqrt(L.length), f: c.backdrop_path || '', c: [id] });
}));
S.sort((a, b) => b.p - a.p); fs.writeFileSync(SORTIE, JSON.stringify({ v: 1, d: auj, s: S.map(compact) }));
const c = {}; S.forEach(s => { c[s.g] = (c[s.g] || 0) + 1; }); console.log(`${S.length} sagas écrites (${Math.round(fs.statSync(SORTIE).size / 1024)} Ko), ${Math.round((Date.now() - T0) / 1000)} s`, c);
