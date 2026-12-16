# Lens Lab 2: stato del progetto

## File
- `lens-lab.html`: l'app intera, un solo file senza librerie. Si pubblica così su GitHub Pages.
- 6 PDF delle carte (bianco e nero e colori, in A4, A3, 50x70). L'app genera gli stessi file.
- Lo script Python della vecchia carta non serve più: la geometria sta solo nell'app, usata per PDF, monitor e riferimento.

## Scelte fatte
- **Quadrati neri pieni, non grigi.** Un grigio da copisteria è un retino di punti che rovina i bordi; il nero pieno no. In cambio l'esposizione va controllata, e l'app lo fa.
- **Quadrati orientati verso il centro**, per misurare l'astigmatismo in tutto il campo. Gli angoli 18, 27, 34, 45 gradi e simili sono evitati (campionamento ripetitivo).
- **4 mirini e un codice** per trovare la carta, l'orientamento, il tipo e il formato.
- **Riferimento:** la carta vettoriale viene ridisegnata con gli stessi pixel, la stessa inquadratura e gli stessi DPI della foto, poi misurata con lo stesso metodo.
- **Monitor:** l'effetto dei pixel del pannello viene calcolato e tolto. Sotto il 30% di segnale la misura è rifiutata.
- MTF sul canale verde. Aberrazione dalla posizione dei bordi, senza il vecchio limite di 4 px.
- Foto bruciata, troppo scura o con zone non misurabili: nessun punteggio.
- Tolta la scheda "Chart EIA". La vecchia carta 700x500 non è più riconosciuta.
- Schede JSON importate: solo campi noti e controllati.

## Interfaccia
- Tema solo scuro; il report resta chiaro perché si stampa. Un solo accento, ambra (`--ac`).
- Home = archivio: galleria 4:5 o elenco, ricerca, ordinamento, filtro per tag (più tag insieme = tutti presenti), selezione per il confronto.
- Ogni ottica ha `photo` (JPEG 800x1000, ritaglio centrale), `tags` (minuscoli, senza #) e `ts`. Senza foto si disegna la lente frontale, con il diaframma aperto secondo l'apertura massima.
- Confronto tra due o più ottiche: grafico, classifica, ritagli affiancati allo stesso diaframma. Per ogni ottica usa la serie scelta nella sua scheda, altrimenti l'ultima nell'elenco delle serie.

## Foto originali, vista affiancata, flare e bokeh
- IndexedDB versione 2: gli originali stanno nel deposito `files` (chiave = id del risultato), separati dai dati.
- `viewer.js`: fino a 4 foto, zoom e spostamento insieme. Le foto della carta sono allineate con l'omografia e la distorsione, quindi lo stesso punto resta affiancato anche con inquadrature o fotocamere diverse.
- Schede: Controluce (foto di flare, più misura facoltativa del velo sui neri) e Bokeh. La scheda “Foto d’esempio” compare solo per le ottiche che ne avevano già.
- Flare e bokeh: massimo 5 foto ciascuno per ottica, senza voto, con diaframma e nota.
- Copia di sicurezza: `.zip` non compresso con `scheda.json`, `report.html`, `risultati.csv` e `originali/`. È anche la struttura proposta per la cartella della versione desktop.
- Angoli: solo i 4 quadrati più esterni. Con inquadratura stretta 3:2 stanno all'86% della semidiagonale; l'estremo non è misurato. Prova con un'ottica che cala solo alla fine: a 0,86 vero 0,116, misurato 0,118; all'angolo estremo vero 0,078.

## Dati ottica, tag, diaframmi manuali, breathing, inglese
- Campi della scheda: elenco `FORM` in `ui.js`. Il tag della focale è calcolato (`focTag`), non salvato. Tag suggeriti: `PRE`.
- `own` = own/rent. `mfd` + `mfu` (m, cm, ft). I diaframmi si scrivono sempre col punto e separati da trattino; le virgole sono accettate.
- Lingua: quella del browser (italiano, altrimenti inglese). Niente ricerca per IP: manderebbe un dato a un servizio esterno. Altre lingue: un file come `en.txt` per ciascuna.
- `stop` = f o T: cambia solo come si scrive il diaframma.
- Diaframmi manuali (`seqAssign`): foto ordinate per ora di scatto e poi per nome, abbinate all'elenco dei diaframmi. Tempo x ISO verifica l'ordine, o abbina da solo se i numeri non coincidono. Se non ci riesce lascia vuoto, non indovina.
- Breathing (`breath.js`): da 2 a 7 foto lungo la corsa del fuoco, misurate a coppie. Prova simulata: veri -7,0 / 7,0 / 15,0 / -0,5%, misurati -7,04 / 7,06 / 15,09 / -0,52%. La barra va da 0% (invisibile) a 100% (cambio del 10% o più): scala provvisoria.
- Inglese: `en.txt` (italiano|inglese, {} = parte variabile) applicato da `i18n.js`. Ogni testo nuovo va aggiunto lì. I testi stampati sulle carte non cambiano.
- Ottiche anamorfiche: mai provate, nemmeno in simulazione.

## Una ottica, più macchine
- L'ottica è una sola. Ogni serie di test è identificata da macchina + carta (`gkey`). `L.grp` è la serie mostrata nello zaino.
- Nel confronto le voci di `S.cmp` sono `idOttica` oppure `idOttica@@serie`: la stessa ottica può comparire due volte con macchine diverse.

## Prepara il set, giro guidato, duplica, filmato
- `kit.js`: set salvati nel deposito `sets` (IndexedDB versione 3). Il foglio (`kitSheet`) è disegnato una volta su canvas, poi esportato in JPG o in PDF di una pagina. I set non sono ancora compresi nella copia .zip.
- Benvenuto (`welcome` in `logo.js`): finestra al centro alla prima apertura, si chiude con clic, rotella o tasto, poi parte il giro guidato.
- Logo (`logo.js`, cartella `logo/`): le due L in Unbounded Bold. `mark('go')` è il caricamento animato; icone e favicon sono incluse nel file.
- Giro guidato: `TOUR` in `kit.js`, 6 passi alla prima apertura e 3 alla prima scheda di un'ottica. Si salta, e si rivede dalla Guida.
- Doppioni: marca + modello + seriale devono essere unici (`idn`). Duplica copia i dati tecnici, la foto e i tag, non test, foto di prova e condizioni.
- `breathloop.js`: filmato in loop nella pagina e GIF scritta senza librerie. I fotogrammi intermedi sono ricostruiti con l'ingrandimento misurato.
- Carattere: Unbounded Medium, incluso nel file (`src/unbounded.woff`, ridotto da quello di Google Fonts). L'app va su internet per verificare gli aggiornamenti, inviare messaggi e, sul sito, leggere `furti.json` e contare le visite. Tenere `src/licenze/Unbounded-OFL.txt` nel repository.

## Archivio sul computer, condivisione, aggiornamenti (versione 2.2.0)
- `disk.js`: casella "Archivia sul computer" (solo Chrome ed Edge, API `showDirectoryPicker`). Il browser resta la copia di lavoro, la cartella è lo specchio: `Ottiche/<ottica>/{scheda.json, foto.jpg, report.html, risultati.csv, originali/}`, `Set/`, `Report/`, `Carte da stampare/`, `Condivisi/`, `Lens Lab.html`, `Icona Lens Lab.png`. Al collegamento vince la scheda con `mt` più recente; le foto si sommano, tranne quelle eliminate (`L.rmv`, `S.set.gone`).
- `share.js`: zip con `Apri Lens Lab.html` e `archivio/`. In modo `SHARE` non si modificano le ottiche; i set del destinatario stanno in localStorage e si rimandano con "Rimanda la scelta" (.json), da importare nello zaino. Senza la spunta su seriali e metadati vengono tolti seriali, condizioni, note ed EXIF. Restano nomi dei file e anteprime.
- Velo sui neri: `edSave` salva le zone e misura subito la foto tracciata (`L.roi.ref`), poi rimisura le altre. `retrace` riapre l'ultima foto dall'archivio. Una sola zona per tipo.
- Cartella su Google Drive: `mergeOut` rilegge la scheda prima di scriverla e unisce le foto aggiunte da un altro computer. Gli originali si cancellano dalla cartella solo se sono in `L.rmv`. Se un'ottica cambia nome, la vecchia cartella si toglie solo dopo aver ricopiato e confrontato ogni originale.
- `mycams.js`: macchine aggiunte a mano (`S.set.cams`, e `Macchine.json` nella cartella).
- `diskClean`: con la cartella collegata toglie gli originali dal browser, ma solo dopo averli riletti dal disco e confrontati byte per byte. Nel browser restano dati e anteprime.
- Foto sotto 1900 pixel di lato o passate da WhatsApp: niente punteggio.
- `gallery.js`: foto dell'ottica (record `gal`, massimo 12, mai nello zaino) e stato a più voci (`L.cos`, chiavi separate da spazio; le voci in contraddizione si escludono). Se si condivide senza seriali e condizioni, foto e stato restano fuori.
- `update.js`: versione, aggiornamenti, responsabilità.
- `count.js`: visite e funzioni usate, su lenslab.goatcounter.com. Solo dal sito pubblicato, mai dalle copie o dagli zip condivisi. `#non-contare` nell'indirizzo esclude quel browser, `#conta` lo riattiva.
- `theft.js`: messaggi e ottiche rubate. I messaggi partono dal browser con Web3Forms; la chiave sta in `modulo.json`, accanto a `index.html`, e l'indirizzo email non compare nel codice. `furti.json` è l'elenco pubblico: ogni segnalazione arriva per email con la riga già pronta da incollare tra le parentesi quadre, con una virgola tra una riga e l'altra. L'app scarica l'elenco e confronta marca e seriale sul computer di chi la usa.
- **Negli aggiornamenti non ricaricare `modulo.json` e `furti.json`**: si perderebbero chiave ed elenco.
- **Pubblicare una versione:** alza `VERSIONE` in `build.py`, lancia `python3 build.py`, carica il file sul sito come `index.html`. Il pulsante legge quella pagina e confronta il numero. Le copie create dal sito ne ricordano l'indirizzo; per un file distribuito in altro modo scrivi l'indirizzo in `SITO`.
- `Lens Lab.html` nella cartella è un collegamento al sito, non una copia: aperta dal disco, una copia ha nel browser un archivio separato (origine `file://`). In Safari e Firefox il collegamento invita a usare Chrome o Edge.
- Un sito non può impostare l'icona di file e cartelle su macOS: nella Guida c'è la procedura a mano.
- Prove: `test/disk.py`, `test/upd.py`, `test/en2.py` (finestra di scelta simulata, Chromium).

## Voti, manutenzione, upgrade, reference, filtri (versione 2.6.0)
- `voti.js`: cinque voti calcolati al volo dalle misure salvate (`voti(r)`), quindi valgono anche per i test vecchi. `r.score` resta quello salvato; i punti mostrati sono `pts(r)`, che toglie fino al 10% per la vignettatura solo se misurata rispetto alla foto più chiusa della stessa serie (`vigOf`).
- `media.js`: record `med` con `sec` = man, up, ref. Con `url` è un link o un video YouTube; senza `url` è un file video. Con la cartella collegata il file va direttamente su disco (resta in `MEM` solo durante la copia); senza cartella il limite è 200 MB. Lo zip dell'ottica salta i video oltre 200 MB, la condivisione salta tutti i file video e, senza la spunta, la manutenzione.
- Ricerche: `NEED` (cosa cercare) ed `ENG` (siti). Si aprono in una finestra accanto, perché quei siti non si lasciano incorporare. `FLG` = tiraggi, per avvisare quando un adattatore è improbabile.
- Il riproduttore (`stage`) sta fuori da `#app`, così `render` non lo interrompe. YouTube incorporato funziona solo dal sito, non da file aperti dal disco.
- `filtri.js`: deposito `filters` (IndexedDB versione 4) e cartella `Filtri/`. Compatibilità con le ottiche dal campo `fth` (filetto filtri). I filtri non entrano negli zip condivisi.
- Piè di pagina: `footHTML` nelle pagine e nel report, una riga in fondo al foglio del set. Le carte non ancora.
- Prova: `test/med.py`.

## Versione Mac (dopo il test con foto vere)
Stessa interfaccia dentro Tauri; da sostituire solo `save`, `rm`, `putFile`, `getFile`, `dl` con la scrittura in una cartella scelta dall'utente. La webapp resta.

## Collaudo (foto simulate, partendo dai PDF veri)
| Prova | Vero | Misurato |
|---|---|---|
| MTF50 | 0,408 / 0,220 / 0,093 / 0,053 | 0,406 / 0,220 / 0,093 / 0,053 |
| Distorsione | -2,0% | -2,0% |
| Aberrazione, rosso e blu | 4,33 px | 4,33 px |
| Monitor, pixel uniformi | 0,323 / 0,220 / 0,123 | 0,312 / 0,218 / 0,123 (centro) |
| Monitor, strisce RGB | 0,220 / 0,123 | 0,237 / 0,125 |

Provata in Chromium: PDF, caricamento, analisi, report, CSV, riferimento, confronto, controluce, esportazione e importazione.

## Da fare
1. **Foto vere.** Mai provata su stampa, luce e ottiche reali.
2. Confronto dell'MTF50 con MTF Mapper sulle stesse foto.
3. Tarare la scala dei punti (100 = due terzi del riferimento) e le soglie degli avvisi: sono provvisorie.
4. Limiti di megapixel per formato di stampa: sono stime, da verificare con una stampa di copisteria.
5. Elenco macchine: completare la verifica online di quelle senza segno di spunta (pagina Guida).
6. Provare Safari, Firefox, iPhone e iPad.
7. README, licenza e pubblicazione su GitHub.

## Aggiungere una macchina
Nel codice, blocco `CAMDB`: `nome|anno|sensore mm|pixel|sigla nei metadati|1 se verificata`.
