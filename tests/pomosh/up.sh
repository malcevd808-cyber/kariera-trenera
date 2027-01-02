cd /home/claude/igra/coach-career && npx esbuild game/lib3/trx.entry.js --bundle --minify --format=iife --target=chrome84 --define:import.meta.url=location.href --legal-comments=none --outfile=game/src/trx.js 2>&1 | grep -i error; mkdir -p /tmp/d6; cp -ru game/dist/. /tmp/d6/; cp game/src/*.js game/src/*.css game/src/index.html /tmp/d6/
mkdir -p /tmp/d6/img/cv; cp -u /home/claude/igra/coach-career/game/img/cv/*.webp /tmp/d6/img/cv/
mkdir -p /tmp/d6/img/mayka; cp -u /home/claude/igra/coach-career/game/img/mayka/* /tmp/d6/img/mayka/
