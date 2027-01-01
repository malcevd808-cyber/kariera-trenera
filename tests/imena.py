"""Имена в игре общие для всех файлов. Ищет имя, объявленное в двух файлах через const, let или class: такая игра не запустится.
И кнопки: если новый файл пишет ACT.имя поверх чужого и не зовёт старое, чужая кнопка молча перестаёт работать
(так в 5.3 пролёт над стадионом сломал «Следующий вопрос» на пресс-конференции)."""
import os, re, sys
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'game', 'src'); h = open(os.path.join(R, 'index.html'), encoding='utf-8').read()
seen, bad = {}, []
for f in re.findall(r'<script src="([^"/]+\.js)"', h):
    if f in ('db.js', 'trx.js'): continue
    t, n = open(os.path.join(R, f), encoding='utf-8').read(), set(); k = None
    for line in t.split('\n'):
        m = re.match(r'(const|let|class|(?:async )?function\*?)\s+([\w$]+)', line)
        if m: n.add((m[2], 'f' if 'function' in m[1] else 'c')); k = m[1]
        elif re.match(r'\S', line): k = None
        elif k in ('const', 'let'):
            m = re.match(r'  ([\w$]+)\s*(=[^=]|,\s*$|;\s*$)', line)
            if m: n.add((m[1], 'c'))
    for x, kind in n:
        if x in seen and seen[x][0] != f and 'c' in (kind, seen[x][1]): bad.append(f'{x}: {seen[x][0]} и {f}')
        seen.setdefault(x, (f, kind))
# кнопки, заменённые нарочно: новый вид старой страницы
OK = set('adv advStop epA psR simM tab trOk'.split())
B, FL = {}, [f for f in re.findall(r'<script src="([^"/]+\.js)"', h) if f not in ('db.js', 'trx.js', 'trm.js')]
for f in FL:
    t = open(os.path.join(R, f), encoding='utf-8').read(); W = [(m[1], m.start()) for m in re.finditer(r'(?<![\w.])ACT\.(\w+)\s*=(?!=)', t)]
    for o in re.finditer(r'Object\.assign\(ACT,\s*\{', t):
        d, j = 1, o.end()
        while d and j < len(t): d += (t[j] in '{[(') - (t[j] in '}])'); j += 1
        b = t[o.end():j]; i = re.match(r'\n(\s*)', b)
        if i: W += [(m[1], o.end() + m.start()) for m in re.finditer(r'\n' + i[1] + r'(?:async )?(\w+)\s*(?:\(|:)', b)]
    for x, at in W:
        old = any(m.start() < at for m in re.finditer(r'(?<![\w.])ACT\.' + x + r'\b(?!\s*=[^=])', t))
        if x in B and B[x] != f and not old and x not in OK: bad.append(f'кнопка {x}: {B[x]} и {f}')
        B[x] = f
print('ОШИБКИ одно имя в двух файлах\n    ' + '\n    '.join(bad) if bad else 'OK     имена не повторяются'); sys.exit(bool(bad))
