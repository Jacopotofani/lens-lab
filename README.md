<p align="center"><a href="https://jacopotofani.github.io/lens-lab/"><img src="immagini/copertina.png" alt="Lens Lab: organise, compare and rate your lenses like a pro" width="100%"></a></p>

<p align="center"><b><a href="https://jacopotofani.github.io/lens-lab/">Open Lens Lab</a></b> &nbsp;|&nbsp; <b><a href="https://jacopotofani.github.io/lens-lab/demo.html">See the demo</a></b> &nbsp;|&nbsp; <a href="README.it.md">Italiano</a></p>

Print a chart, photograph it at every aperture and see how your lens really behaves. All you need is your camera and a copy shop. Lens Lab runs in your browser, in English or Italian, with nothing to install and no account.

## Your bag
All your lenses in one place: photo, serial number, tags, mount, condition and score.

![Lens gallery with score and best aperture](immagini/zaino.png)

## The best aperture
Sharpness in the centre, edges and corners, chromatic aberration, distortion and vignetting. Each photo is measured against a perfect version of the same chart, with the same pixels.

![Lens page with the score at each aperture](immagini/scheda.png)

## Compare
Several lenses together, with a chart, a ranking and photos side by side at the same aperture.

![Three lenses compared](immagini/confronto.png)

![Two photos side by side, enlarged on the same spot](immagini/zoom.png)

## Build a set
Pick the lenses for a job and see whether they match: bokeh, flare, sharpness and colour. Then export the sheet as a PDF, or share everything with whoever has to choose.

![Set sheet comparing bokeh and flare](immagini/set.png)

## Breathing
How much the framing changes when you pull focus, from 0 to 100%, with an animation you can download.

![Breathing of a lens](immagini/breathing.png)

<sub>Images come from the demo: lenses and results are invented.</sub>

## Getting started
1. Print a chart from the [`carte`](carte) folder: A4, A3 or 50×70 cm, black and white (`bianco-nero`) or colour (`colori`). A monitor works too.
2. Photograph it at every aperture, keeping the same framing.
3. Open [Lens Lab](https://jacopotofani.github.io/lens-lab/) and load the photos.

![The printable charts](immagini/carte.png)

## Your photos stay yours
Photos and results live in your browser or, with Chrome and Edge, in a folder on your computer. They are not sent to us and we have no copy, so keep a backup.

## Where we are
This is a trial version. Measurements have been checked on simulated photos, not yet on an optical bench, and the scoring scale is provisional. If something looks wrong, tell us from the Guide page in the app.

<details><summary>For developers</summary>

Sources are in `src`. `python3 build.py` rebuilds `index.html`, a single file with no libraries. Raise `VERSIONE` in `build.py` at each release. Project notes are in `HANDOFF.md` (in Italian).

Unbounded typeface, SIL Open Font License (`src/licenze/Unbounded-OFL.txt`).

</details>
