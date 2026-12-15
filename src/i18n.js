/* ================= INGLESE =================
   L'app è scritta in italiano; in inglese ogni testo mostrato passa da questo elenco.
   {} sta per una parte variabile, tradotta a sua volta se è nell'elenco. */
const EN_SRC=String.raw`@@EN@@`;
const EN=new Map(),EN_P=[];for(const l of EN_SRC.split('\n')){const i=l.startsWith('{} | {}|')?7:l.indexOf('|');if(i<0)continue;const a=l.slice(0,i),b=l.slice(i+1);if(a.includes('{}')){const p=a.split('{}').map(x=>x.replace(/[.*+?^$()|[\]\\{}]/g,'\\$&'));EN_P.push([new RegExp('^'+p.join('(.+?)')+'$'),b,a.length-2*(p.length-1)])}else EN.set(a,b)}EN_P.sort((a,b)=>b[2]-a[2]);
const KEEP=/^(?:[\d\s.,×x%+\-–/:()#·]+|[fT]\/?[\d.,]+)$/;
function tr(t,deep=0){const s=t.replace(/\s+/g,' ').trim();if(!s)return t;const w=v=>t.match(/^\s*/)[0]+v+t.match(/\s*$/)[0];if(EN.has(s))return w(EN.get(s));if(KEEP.test(s))return w(s.replace(/(\d),(\d)/g,'$1.$2'));if(deep>4)return t;
 const m=/^Analizzate (\d+) foto su (\d+)\. Problemi: (.+)\.$/.exec(s);if(m)return w(`Photos analysed: ${m[1]} of ${m[2]}. Problems: ${m[3].split('; ').map(x=>{const i=x.indexOf(': ');return i<0?x:x.slice(0,i+2)+tr(x.slice(i+2),deep+1)}).join('; ')}.`);
 for(const[r,b]of EN_P){const g=r.exec(s);if(g&&!(b==='{} at {}'&&!/^\S+ a [fT]/.test(s))&&!(b==='{} of {}'&&!/^\d+ di \d+$/.test(s))&&!g.slice(1).some(x=>/\. [A-ZÀ-Ú0-9]/.test(x))){let i=1;return w(b.replace(/\{\}/g,()=>tr(g[i++],deep+1)))}}
 for(const sep of[' · ',', '])if(s.includes(sep)&&(sep===' · ')){return w(s.split(sep).map(x=>tr(x,deep+1)).join(sep))}
 /* più frasi di seguito: prende ogni volta il pezzo iniziale più lungo che conosce */
 const c=[...s.matchAll(/[.)] (?=[A-ZÀ-Ú0-9a-z])/g)].map(x=>x.index+1).reverse();for(const i of c){const a=s.slice(0,i),q=tr(a,9);const ok=EN.has(a)||EN_P.some(p=>p[0].test(a));if(ok)return w(tr(a,deep+1).trim()+' '+tr(s.slice(i+1),deep+1).trim())}
 return t}
const DONE=new WeakMap();
function localize(root){if(LANG!=='en')return;const w=document.createTreeWalker(root,5);let n=root;do{if(n.nodeType===3){const p=n.parentElement;if(!p||p.closest('script,style,textarea'))continue;if(DONE.get(n)===n.data)continue;const v=tr(n.data);DONE.set(n,v);if(v!==n.data)n.data=v}else if(n.nodeType===1)for(const a of['placeholder','aria-label','alt']){const o=n.getAttribute(a);if(o){const v=tr(o);if(v!==o)n.setAttribute(a,v)}}}while(n=w.nextNode())}
new MutationObserver(L=>{if(LANG!=='en')return;for(const m of L){if(m.type==='characterData')localize(m.target);else m.addedNodes.forEach(localize)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
