/* ================= VOTI SEPARATI =================
   Cinque voti da 0 a 100 ricavati dalle misure gia' salvate, quindi valgono anche per i test vecchi. Il voto complessivo parte dalla nitidezza;
   aberrazioni, astigmatismo e vignettatura possono solo toglierne una parte: un'ottica morbida non si salva perche' non vignetta */
const VOTI=[['centro','Nitidezza al centro','Centro'],['bordo','Nitidezza ai bordi','Bordi'],['angolo','Nitidezza negli angoli','Angoli'],['ca','Aberrazioni','Aberrazioni'],['vig','Vignettatura','Vignettatura']];
/* la luce sulla carta scurisce gli angoli quanto l'ottica: si annulla confrontando con la foto piu' chiusa della stessa serie, se e' almeno due stop piu' in la' */
function vigOf(r){const v=r.m?.vig;if(v==null)return null;const G=testsOf(r.lens).filter(x=>!x.bad.length&&x.m.vig!=null&&gkey(x)===gkey(r)),z=G[G.length-1];return z&&z.ap>=G[0].ap*1.9&&r.ap<=z.ap?{v:v-z.m.vig,rel:true}:{v,rel:false}}
const vigV=r=>{const x=vigOf(r);return x?100*(1-clamp(-x.v/3,0,1)):null};
function voti(r){const M=r.m,a=sharp(M.angolo,M),w=a==null?null:sharp(Math.min(...Object.values(M.ang||{}).map(v=>v??M.angolo),M.angolo),M);return{centro:sharp(M.centro,M),bordo:sharp(M.bordo,M),angolo:a==null?null:(a+w)/2,ca:M.ca==null?null:100*(1-clamp(M.ca/r.w*6000/4,0,1)),vig:vigV(r)}}
/* punti di una foto: per la carta tolgono fino al 10% per la vignettatura, ma solo quando e' misurata senza la luce */
const pts=r=>r.score==null||r.type!=='carta'?r.score:Math.round(r.score*(vigOf(r)?.rel?1-.1*(1-vigV(r)/100):1));
const vBar=v=>`<span class="bb"><i style="width:${v==null?0:Math.round(v)}%"></i></span>`;
function votiBox(R,report){const A=byAp(R),b=bestOf(R);if(!b)return'';const s=A.find(a=>a.ap===S.vap)||A.find(a=>a.ap===b.ap),rel=s.L.every(r=>vigOf(r)?.rel!==false),n=v=>v==null?'–':Math.round(v);
 return`<div class="vt">${!report&&A.length>1?`<div class="tags" role="group" aria-label="Diaframma">${A.map(a=>`<button class="tag ${a===s?'on':''}" data-a="vap" data-id="${a.ap}" aria-pressed="${a===s}">${apT(a.ap)}</button>`).join('')}</div>`:''}<div class="vg"><div class="vo"><b>${Math.round(s.score)}</b><span>Voto complessivo a ${apT(s.ap)}</span></div><div class="vs">${VOTI.map(([k,t])=>{const v=s.v(k);return`<div><span>${t}</span>${vBar(v)}<b>${n(v)}${k==='vig'&&!rel?'*':''}</b></div>`}).join('')}</div></div>
 ${rel?'':'<p class="mu">* Vignettatura provvisoria: comprende anche la luce sulla carta e non entra nel voto complessivo. Per misurarla davvero aggiungi una foto almeno due stop più chiusa.</p>'}
 ${A.length>1?`<div class="sc"><table><tr><th>Diaframma</th>${VOTI.map(x=>`<th>${x[2]}</th>`).join('')}<th>Voto complessivo</th></tr>${A.map(a=>`<tr class="${a.ap===b.ap?'bst':''}"><td>${apT(a.ap)}</td>${VOTI.map(([k])=>`<td>${n(a.v(k))}</td>`).join('')}<td><b>${Math.round(a.score)}</b></td></tr>`).join('')}</table></div>`:''}</div>`}
