import pathlib
VERSIONE='2.6.0'   # da alzare a ogni pubblicazione: il pulsante Verifica aggiornamenti legge questa
CONTATORE='lenslab'   # codice GoatCounter, vuoto = nessun conteggio
SITO='https://jacopotofani.github.io/lens-lab/'   # indirizzo della pagina online, per le copie non scaricate dal sito
s=pathlib.Path(__file__).parent/'src';r=lambda n:(s/n).read_text()
h='<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="lenslab-version" content="@@VER@@">\n<title>Lens Lab</title>\n<meta name="description" content="Prova le ottiche fotografiche con una carta stampabile: nitidezza, aberrazioni, distorsione e diaframma migliore.">\n<meta property="og:title" content="Lens Lab">\n<meta property="og:description" content="Organise, compare and rate your lenses like a pro.">\n<meta property="og:image" content="@@HOME@@immagini/copertina.png">\n<meta property="og:url" content="@@HOME@@">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" type="image/svg+xml" href="@@SVG@@">\n<link rel="alternate icon" type="image/png" href="@@PNG@@">\n<link rel="apple-touch-icon" href="@@APP@@">\n<meta name="theme-color" content="#1a1b1d">\n<style>\n'+r('style.css')+'</style>\n</head>\n<body>\n<div id="app"><div class="boot">@@BOOT@@</div></div>\n<script>\n'+'\n'.join(r(n) for n in('head.js','chart.js','cameras.js','analysis.js','viewer.js','breath.js','breathloop.js','i18n.js','logo.js','voti.js','kit.js','gallery.js','mycams.js','media.js','filtri.js','disk.js','share.js','update.js','theft.js','count.js','ui.js'))+'</script>\n</body>\n</html>\n'
assert '`' not in r('en.txt')
import base64,re as _re
L=s.parent/'logo';b6=lambda n,m:f'data:{m};base64,'+base64.b64encode((L/n).read_bytes()).decode()
h=h.replace('@@SVG@@',b6('favicon.svg','image/svg+xml')).replace('@@PNG@@',b6('favicon-48.png','image/png')).replace('@@APP@@',b6('icona-180.png','image/png'))
_d=_re.search(r"LD='([^']+)'",r('logo.js')).group(1)
h=h.replace('@@BOOT@@',f'<svg class="mk go" viewBox="0 0 100 100" role="img" aria-label="Lens Lab"><g class="la"><path transform="translate(-3 3)" fill="#e4b66c" d="{_d}"/></g><g class="lb"><path transform="translate(3 -3) rotate(180 50 50)" fill="#edebe7" d="{_d}"/></g></svg>')
f=s/'unbounded.woff'
h=h.replace('@@FONT@@',base64.b64encode(f.read_bytes()).decode())
h=h.replace('@@EN@@',r('en.txt').strip())
h=h.replace('@@VER@@',VERSIONE).replace('@@HOME@@',SITO).replace('@@CNT@@',CONTATORE)
(s.parent/'index.html').write_text(h)
