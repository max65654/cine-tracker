# Les logos et les génériques des sagas de NOCTA (demandé le 22/12/2026).
# Pour chaque saga de nocta/sagas.json : lg = son logo (TMDB), lb = 1 s'il faut le passer en blanc, co = [haut, bas] les deux couleurs de sa tuile
# (tirées de son image, assez loin de celles du logo pour qu'on le lise), v = une ou deux vidéos YouTube à lancer derrière quand on passe dessus.
#   python scripts/sagas-logos.py CLE_TMDB [sortie.json]     (sans sortie : écrit dans nocta/sagas.json)
# À relancer après scripts/sagas.mjs. Demande Pillow.
import sys, json, io, re, os, colorsys, time, unicodedata, urllib.request, urllib.parse, urllib.error
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLE, SRC = sys.argv[1], os.path.join(ICI, 'nocta', 'sagas.json')
OUT = sys.argv[2] if len(sys.argv) > 2 else SRC
IMG = 'https://image.tmdb.org/t/p/'
# les univers ont déjà leur logo dans nocta/app.mjs : le même ici
FIXE = {'marvel-mcu': '/837VMM4wOkODc1idNxGT0KQJlej.png', 'Star Wars': '/i5rgisc3ZfygkrJaFXmv7ABLY10.png', 'Harry Potter et Les Animaux fantastiques': '/yca5BCwAnHm7hJfJx8QVbMMaTLR.png',
        'Jurassic Park et Jurassic World': '/h0QaOA4GFGXs5zRvKXqOM4wqjHu.png', 'Le Seigneur des anneaux et Le Hobbit': '/wl2E5Abwf5AJ6fEW2VVdLHPwTZp.png', 'The Walking Dead': '/x4i0Rjy5J2VLyEiKQKtWAayeXWM.png',
        'DC : Justice League et compagnie': '/4Y00XuSMuP1gimd0jP6JT57QbCI.png',
        # choisis à la main : le premier venu était illisible ou portait le nom d'une suite
        'James Bond': '/ph1YtBhCXrmVA4Be8wvxHladeud.png', 'Saw': '/13rAAMcYMfBt8VugNE80QMIfWRB.png', 'Dragon Ball': '/bfGb8uMRWCglNSukoCC43rJHAYw.png', 'Dragons': '/sSOVATjGATVSWpjCab3kd6tuRy2.png', 'Les Tortues Ninja': '/xMZqCT1X4TKDywD086TPDLv36U9.png', 'Alien et Predator': '/2njBNSXXUHxOywC1P6AYv6irrDc.png', 'Hannibal Lecter': '/2J6u7Etd2DSKmbqV9EQfOCLj22r.png', 'Flash, Arrow et toute la bande': '/qBoFSpPuUpcIuGazbEau7DDDK8N.png'}
COUL = {'Jurassic Park et Jurassic World': ['#4d7034', '#0a1207']}
VIDEO = {'marvel-mcu': ['UhVjp48U2Oc', 'lEmIYhVCGvg'], 'Star Wars': ['tGsKzZtRwxw', 'zpuqzwGL0KU'], 'Harry Potter et Les Animaux fantastiques': ['7NWGSY68Uu8', 'bh1thPzU844'], 'Jurassic Park et Jurassic World': ['CWWrpGPKZlk', 'NSNXn81wMMU'],
         'Le Seigneur des anneaux et Le Hobbit': ['0r6wU198-NY', 'DGNRnqOXUho'], 'The Walking Dead': ['of-Bqmlgj98', 'Ks_lG4RSg9c'], 'DC : Justice League et compagnie': ['uZr8Dsbpcro', 'PD5X38fJKTw']}


def lit(u, n=3):
    for i in range(n):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=20) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 404): return None
            time.sleep(1 + 2 * i)
        except Exception: time.sleep(1 + 2 * i)
    return None


def js(chemin, **p):
    p['api_key'] = CLE; b = lit('https://api.themoviedb.org/3/' + chemin + '?' + urllib.parse.urlencode(p))
    try: return json.loads(b) if b else {}
    except Exception: return {}


simple = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode().lower()).strip()
lum = lambda c: sum(k * ((v / 12.92) if v <= .03928 else ((v + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), [x / 255 for x in c]))
contraste = lambda a, b: (max(lum(a), lum(b)) + .05) / (min(lum(a), lum(b)) + .05)
hexa = lambda c: '#%02x%02x%02x' % tuple(int(max(0, min(255, x))) for x in c)
tsl = lambda h, s, l: tuple(x * 255 for x in colorsys.hls_to_rgb(h, l, s))


def teinte(chemin):
    b = chemin and lit(IMG + 'w300' + chemin)
    if not b: return None
    m = Image.open(io.BytesIO(b)).convert('RGB').resize((60, 34)); B = [0] * 24
    for p in m.get_flattened_data():
        h, l, s = colorsys.rgb_to_hls(*[x / 255 for x in p])
        if s > .2 and .1 < l < .9: B[int(h * 24) % 24] += s * (1 - abs(l - .5))
    if sum(B) < 12: return None
    k = max(range(24), key=lambda i: B[i] + .4 * (B[(i + 1) % 24] + B[i - 1])); return (k + .5) / 24


def mesure(chemin):
    b = lit(IMG + 'w300' + chemin)
    if not b: return None
    m = Image.open(io.BytesIO(b)).convert('RGBA'); L, H = m.size; m = m.resize((90, max(1, round(90 * H / L)))); P = [p for p in m.get_flattened_data() if p[3] > 140]
    if len(P) < 60: return None
    # presque tout est opaque : c'est un pavé, pas un logo détouré
    lu = [lum(p[:3]) for p in P]; mo = sum(lu) / len(lu); ton = (sum((x - mo) ** 2 for x in lu) / len(lu)) ** .5   # ton : 0 = d'une seule couleur
    return {'ton': ton, 'r': L / H, 'plein': len(P) / (m.size[0] * m.size[1]), 'c': tuple(sum(p[i] for p in P) / len(P) for i in range(3)), 'clair': sum(1 for p in P if lum(p[:3]) > .25) / len(P)}


def logos(mt, i):
    L = [x for x in js(f'{mt}/{i}/images', include_image_language='fr,en,null').get('logos', []) if not x['file_path'].endswith('.svg') and x.get('aspect_ratio', 1) > .8]
    return sorted(L, key=lambda x: ({'fr': 0, 'en': 1}.get(x.get('iso_639_1'), 2), -x.get('vote_average', 0), -x.get('vote_count', 0)))[:3]


def videos(mt, i):
    V = [v for v in js(f'{mt}/{i}/videos', language='fr-FR', include_video_language='fr,en').get('results', []) if v.get('site') == 'YouTube']
    rang = lambda v: ((0 if v['type'] == 'Opening Credits' else 1), (0 if v.get('iso_639_1') == 'fr' else 1), {'Trailer': 0, 'Teaser': 1, 'Clip': 2}.get(v['type'], 3))
    return [v['key'] for v in sorted([v for v in V if v['type'] in ('Opening Credits', 'Trailer', 'Teaser', 'Clip')], key=rang)]


ouvre = lambda k: bool(lit('https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote('https://www.youtube.com/watch?v=' + k), 2))


def une(s):
    n, R = simple(re.split(r' et | : | \(', s['n'])[0]), {}
    T = [(('tv' if x[0] else 'movie'), x[1], simple(x[2]), x[3] or '9999') for x in s['l'] if x[3]]
    # le titre qui porte le nom de la saga, puis ceux qui commencent par ce nom, puis l'ordre de sortie
    T.sort(key=lambda t: (t[2] != n, not t[2].startswith(n), t[3])); T = T[:4]
    fixe = FIXE.get(s['i']) or FIXE.get(s['n']); h = teinte(s.get('f') or (s['l'][0][5] if s['l'] else ''))
    fonds = ([tsl(h, .55, .23), tsl((h + .5) % 1, .4, .2)] if h is not None else []) + [(38, 40, 52), (12, 12, 16)]
    # le premier logo qui se lit tel quel sur un fond sombre ; sinon un logo d'une seule couleur, passé en blanc ; sinon un fond clair
    bon, blanc, clair = None, None, None
    for t in ([None] if fixe else T):
        for c in ([fixe] if fixe else [x['file_path'] for x in logos(t[0], t[1])]):
            m = mesure(c)
            if not m or (m['plein'] > .93 and not fixe): continue
            f = next((x for x in fonds if contraste(m['c'], x) >= 3), None)
            if f and m['clair'] >= .12: bon = (c, m, f); break
            if m['ton'] < .07 and not fixe: blanc = blanc or (c, m, fonds[0])
            else: clair = clair or (c, m, fonds[0] if fixe else tsl(h if h is not None else .6, .35, .74))
        if bon or blanc or clair: break
    c = bon or blanc or clair
    if c:
        R['lg'] = c[0]; R['co'] = COUL.get(s['n']) or [hexa(c[2]), hexa(tuple(x * (.22 if c[2] in fonds else .62) for x in c[2]))]
        if c[1]['r'] < 1.5: R['lh'] = 1
        if not bon and blanc: R['lb'] = 1
    V = VIDEO.get(s['i']) or VIDEO.get(s['n']) or []
    if not V:
        for t in T[:3]:
            for k in videos(t[0], t[1])[:4]:
                if k not in V and ouvre(k): V.append(k)
                if len(V) > 1: break
            if V: break
    if V: R['v'] = V[:2]
    return s['i'], R


if __name__ == '__main__':
    J = json.load(open(SRC, encoding='utf8')); t0 = time.time(); fait = 0
    def suivi(s):
        global fait
        try: r = une(s)
        except Exception as e: r = (s['i'], {}); print('!', s['n'], e, flush=True)
        fait += 1
        if fait % 100 == 0: print(fait, round(time.time() - t0), 's', flush=True)
        return r
    with ThreadPoolExecutor(8) as ex: A = dict(ex.map(suivi, J['s']))
    for s in J['s']:
        for k in ('lg', 'lb', 'lh', 'co', 'v'): s.pop(k, None)
        s.update(A.get(s['i'], {}))
    json.dump(J, open(OUT, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
    print(len(J['s']), 'sagas ·', sum('lg' in s for s in J['s']), 'logos ·', sum('lb' in s for s in J['s']), 'passés en blanc ·', sum('v' in s for s in J['s']), 'vidéos ·', round(time.time() - t0), 's')
