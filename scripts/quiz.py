# Fabrique nocta/quiz.json à partir de scripts/quiz.txt (les questions, écrites à la main) : UN QUIZ PAR FILM EXACT, avec l'image de fond et le logo de chacun (TMDB).
# python -B scripts/quiz.py CLE_TMDB
import json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

ici = os.path.dirname(os.path.abspath(__file__))
S, Q = [], []
for n, l in enumerate(open(os.path.join(ici, 'quiz.txt'), encoding='utf8').read().splitlines(), 1):
    l = l.strip()
    if not l or l[0] == '#':
        continue
    if l.startswith('=='):
        nom, ids = l[2:].split('|')
        S.append({'n': nom.strip(), 'k': ids.split(), 'q': []})
        continue
    p = [x.strip() for x in l.split('|')]
    niv, _, film = p[0].partition('@')
    assert len(p) == 7 and niv in ('1', '2', '3') and all(p[:6]), (n, l[:80])
    assert len(set(x.lower() for x in p[2:6])) == 4, ('deux réponses pareilles', n, l[:80])
    assert not film or 1 <= int(film) <= len(S[-1]['k']), ('ce film n’est pas dans la liste', n, l[:80])
    S[-1]['q'].append((int(film or 0), [int(niv)] + p[1:]))
    Q.append(p[1])
assert len(set(Q)) == len(Q), 'une question en double'
T = {}
for s in S:
    for i, k in enumerate(s['k'], 1):
        L = [q for f, q in s['q'] if f in (0, i)]
        if L:
            T.setdefault(k, {'k': k, 'q': []})['q'] += L


def images(t):
    mt, i = t['k'].split('_')
    with urllib.request.urlopen(f'https://api.themoviedb.org/3/{mt}/{i}?api_key={sys.argv[1]}&language=fr-FR&append_to_response=images&include_image_language=fr,en,null', timeout=40) as r:
        d = json.loads(r.read().decode('utf8'))
    L = [x for x in d['images']['logos'] if not x['file_path'].endswith('.svg')]
    g = [x for x in L if x['iso_639_1'] == 'fr'] or [x for x in L if x['iso_639_1'] == 'en']
    return {'k': t['k'], 'n': d.get('title') or d.get('name'), 'a': (d.get('release_date') or d.get('first_air_date') or '')[:4], 'b': d.get('backdrop_path') or '', 'l': g[0]['file_path'] if g else '', 'q': t['q']}


with ThreadPoolExecutor(8) as ex:
    T = list(ex.map(images, T.values()))
for t in T:
    print(t['k'], t['n'], '|', [sum(q[0] == v for q in t['q']) for v in (1, 2, 3)], '' if t['b'] and t['l'] else 'IMAGE MANQUANTE')
json.dump(T, open(os.path.join(ici, '..', 'nocta', 'quiz.json'), 'w', encoding='utf8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
print(len(T), 'quiz,', sum(len(t['q']) for t in T), 'questions')
