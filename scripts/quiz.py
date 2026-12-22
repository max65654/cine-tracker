# Fabrique nocta/quiz.json à partir de scripts/quiz.txt (les questions, écrites à la main) + l'image de fond et le logo de chaque titre (TMDB).
# python -B scripts/quiz.py CLE_TMDB
import json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

ici = os.path.dirname(os.path.abspath(__file__))
T = []
for n, l in enumerate(open(os.path.join(ici, 'quiz.txt'), encoding='utf8').read().splitlines(), 1):
    l = l.strip()
    if not l or l[0] == '#':
        continue
    if l.startswith('=='):
        nom, ids = l[2:].split('|')
        T.append({'n': nom.strip(), 'k': ids.split(), 'q': []})
        continue
    p = [x.strip() for x in l.split('|')]
    assert len(p) == 7 and p[0] in '123' and all(p[:6]), (n, l[:80])
    assert len(set(x.lower() for x in p[2:6])) == 4, ('deux réponses pareilles', n, l[:80])
    T[-1]['q'].append([int(p[0])] + p[1:])
assert len({x['n'] for x in T}) == len(T), 'un titre en double'
Q = [q[1] for t in T for q in t['q']]
assert len(set(Q)) == len(Q), 'une question en double'


def images(t):
    mt, i = t['k'][0].split('_')
    with urllib.request.urlopen(f'https://api.themoviedb.org/3/{mt}/{i}?api_key={sys.argv[1]}&language=fr-FR&append_to_response=images&include_image_language=fr,en,null', timeout=40) as r:
        d = json.loads(r.read().decode('utf8'))
    L = [x for x in d['images']['logos'] if not x['file_path'].endswith('.svg')]
    g = [x for x in L if x['iso_639_1'] == 'fr'] or [x for x in L if x['iso_639_1'] == 'en']
    t['b'] = d.get('backdrop_path') or ''
    t['l'] = g[0]['file_path'] if g else ''
    t['tm'] = d.get('title') or d.get('name')
    return t


with ThreadPoolExecutor(8) as ex:
    T = list(ex.map(images, T))
for t in T:
    print(t['n'], '=', t.pop('tm'), '|', [sum(q[0] == v for q in t['q']) for v in (1, 2, 3)], '' if t['b'] and t['l'] else 'IMAGE MANQUANTE')
json.dump(T, open(os.path.join(ici, '..', 'nocta', 'quiz.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(T), 'titres,', len(Q), 'questions')
