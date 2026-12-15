<p align="center"><a href="https://jacopotofani.github.io/lens-lab/"><img src="immagini/copertina.png" alt="Lens Lab: organizza, confronta e valuta le tue lenti come un pro" width="100%"></a></p>

<p align="center"><b><a href="https://jacopotofani.github.io/lens-lab/">Apri Lens Lab</a></b> &nbsp;|&nbsp; <b><a href="https://jacopotofani.github.io/lens-lab/demo.html">Guarda la demo</a></b> &nbsp;|&nbsp; <a href="README.md">English</a></p>

Stampi una carta, la fotografi a ogni diaframma e scopri come si comporta davvero la tua ottica. Bastano la tua macchina e una copisteria. Lens Lab funziona nel browser, senza installare niente e senza account.

<sub>Le schermate sono in inglese: l'app si apre nella lingua del tuo browser, italiano o inglese.</sub>

## Il tuo zaino
Tutte le ottiche in un posto: foto, seriale, tag, innesto, condizioni e punteggio.

![Galleria delle ottiche con punteggio e diaframma migliore](immagini/zaino.png)

## Il diaframma migliore
Nitidezza al centro, ai bordi e agli angoli, aberrazione, distorsione e vignettatura. Ogni foto è misurata contro una versione perfetta della stessa carta, con gli stessi pixel.

![Scheda di un'ottica con il punteggio a ogni diaframma](immagini/scheda.png)

## Il confronto
Più ottiche insieme, con grafico, classifica e foto affiancate allo stesso diaframma.

![Confronto tra tre ottiche](immagini/confronto.png)

![Due foto affiancate, ingrandite sullo stesso punto](immagini/zoom.png)

## Il set
Scegli le ottiche per un lavoro e guarda se stanno bene insieme: bokeh, controluce, nitidezza e colore. Poi esporta il foglio in PDF o condividi tutto con chi deve decidere.

![Foglio di un set con bokeh e controluce a confronto](immagini/set.png)

## Il breathing
Quanto cambia l'inquadratura quando sposti il fuoco, da 0 a 100%, con un'animazione da scaricare.

![Breathing di un'ottica](immagini/breathing.png)

<sub>Le immagini vengono dalla demo: ottiche e risultati sono inventati.</sub>

## Come si comincia
1. Stampa una carta dalla cartella [`carte`](carte) in A4, A3 o 50×70, in bianco e nero o a colori. Va bene anche un monitor.
2. Fotografala a ogni diaframma, con lo stesso inquadramento.
3. Apri [Lens Lab](https://jacopotofani.github.io/lens-lab/) e carica le foto.

![Le carte da stampare](immagini/carte.png)

## Le tue foto restano tue
Foto e risultati stanno nel tuo browser o, con Chrome ed Edge, in una cartella del tuo computer. Non vengono inviati a noi e non ne abbiamo una copia: tienine una di riserva.

## A che punto siamo
È una versione di prova. Le misure sono state controllate con foto simulate, non ancora con un banco ottico, e la scala dei punteggi è provvisoria. Se qualcosa non torna, scrivilo dalla Guida dell'app.

<details><summary>Per chi modifica il codice</summary>

I sorgenti sono in `src`. `python3 build.py` ricrea `index.html`, un solo file senza librerie. A ogni pubblicazione alza `VERSIONE` in `build.py`. Le note di progetto sono in `HANDOFF.md`.

Carattere Unbounded, licenza SIL Open Font License (`src/licenze/Unbounded-OFL.txt`).

</details>
