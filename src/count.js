/* ================= CONTATORE DELLE VISITE (GoatCounter) =================
   Solo sul sito pubblicato. Manda il nome di una funzione, mai dati di ottiche o foto. Nessun codice esterno: una sola immagine da 1 pixel.
   Ogni voce parte al massimo una volta per apertura. Per non contare se stessi: aprire il sito una volta con #non-contare */
const CNT='@@CNT@@',HITS=new Set();
const canCount=()=>CNT&&!SHARE&&location.protocol==='https:'&&location.origin+'/'===new URL(SITE).origin+'/'&&(location.origin+location.pathname).startsWith('@@HOME@@')&&!navigator.webdriver&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&!S.set.nocnt;
function hit(p,ev=true){try{if(location.hash==='#non-contare'){S.set.nocnt=1;keep()}if(location.hash==='#conta'){delete S.set.nocnt;keep()}if(HITS.has(p)||!canCount())return;HITS.add(p);const r=!ev&&document.referrer&&new URL(document.referrer).origin!==location.origin?new URL(document.referrer).origin:'';new Image().src=`https://${CNT}.goatcounter.com/count?p=${encodeURIComponent(p)}&t=${encodeURIComponent(ev?p:'Lens Lab')}&e=${ev}${r?'&r='+encodeURIComponent(r):''}&rnd=${Math.random().toString(36).slice(2,8)}`}catch(e){}}
