/* ================= CARTA: un'unica definizione per PDF, monitor e riferimento =================
   Unità di disegno: 700 x 495 (proporzione dei fogli A). Origine in alto a sinistra, y verso il basso. */
const UW=700,UH=495,SQ=40;
const TYPES={bn:'Bianco e nero',col:'Colori'};
const FMT={a4:{n:'A4',w:297,h:210},a3:{n:'A3',w:420,h:297},'50x70':{n:'50×70 cm',w:700,h:500},mon:{n:'Monitor'}};
const FK=Object.keys(FMT);
const scaleOf=f=>Math.min(FMT[f].w/UW,FMT[f].h/UH);            // mm per unità
const XS=[0,1,2,3,4,5,6].map(i=>43+i*614/6),YS=[0,1,2,3,4].map(j=>43+j*409/4);
const CX=UW/2,CY=UH/2;
/* quadrati orientati verso il centro: due lati misurano la direzione radiale, due la tangenziale.
   Gli angoli vicini a rapporti semplici (1/3, 1/2, 2/3, 1/1...) ripetono sempre gli stessi campioni e rovinano la misura:
   si usa il più vicino tra quelli sicuri. */
const SAFE=[6,11,22.5,30,40,50,60,67.5,79,84];
function angle(x,y){const a=Math.hypot(x-CX,y-CY)<1?6:((Math.atan2(y-CY,x-CX)*180/Math.PI)%90+90)%90;return SAFE.reduce((p,q)=>Math.abs(q-a)<Math.abs(p-a)?q:p)}
const SQUARES=[];for(const y of YS)for(const x of XS)SQUARES.push({x,y,a:angle(x,y)*Math.PI/180});
const corners=q=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const h=SQ/2,c=Math.cos(q.a),s=Math.sin(q.a);return[q.x+h*(a*c-b*s),q.y+h*(a*s+b*c)]});
const gap=(i,j)=>[(XS[i]+XS[i+1])/2,(YS[j]+YS[j+1])/2];
const MARKS=[gap(0,0),gap(5,0),gap(5,3),gap(0,3)];             // mirini, in senso orario
const GRAYS=[.95,.85,.72,.60,.48,.36,.24,.12].map((v,k)=>({p:gap(1+k%4,1+(k>>2)),c:[v,v,v],g:1}));
const FREE=[[1,0],[2,0],[3,0],[4,0],[0,1],[5,1],[0,2],[5,2],[1,3],[2,3],[3,3],[4,3]].map(q=>gap(...q));
const COLN=['Rosso','Verde','Blu','Giallo','Magenta','Ciano','Arancio','Viola','Pelle chiara','Pelle scura','Cielo','Foglia'];
const COLV=[[196,48,50],[62,146,72],[48,66,150],[236,200,40],[190,72,140],[30,140,170],[222,124,44],[98,62,122],[226,178,154],[126,82,64],[104,142,184],[96,118,58]];
const COLORS=FREE.map((p,k)=>({p,c:COLV[k].map(v=>v/255),n:COLN[k]}));
/* codice: 1 0 | tipo, formato (2 bit) | complemento | 1 1 */
const CODE=[350,393],CW=4.6;
const bits=(t,f)=>{const a=[t==='col'?1:0,FK.indexOf(f)>>1,FK.indexOf(f)&1];return[1,0,...a,...a.map(b=>1-b),1,1]};
const cell=k=>CODE[0]+(k-4.5)*CW;
const box=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const disc=(x,y,r,n=120)=>Array.from({length:n},(_,k)=>[x+r*Math.cos(2*Math.PI*k/n),y+r*Math.sin(2*Math.PI*k/n)]);
function elements(type,fmt,note){const E=[],add=(pts,c)=>E.push({pts,c}),B=[0,0,0],W=[1,1,1];
 for(const q of SQUARES)add(corners(q),B);
 add(box(CX,CY,7,1),W);add(box(CX,CY,1,7),W);                  // croce di mira, al centro esatto del foglio
 for(const[x,y]of MARKS){add(disc(x,y,16),B);add(disc(x,y,10),W);add(disc(x,y,5),B)}
 for(const g of GRAYS)add(box(...g.p,30,30),g.c);
 if(type==='col')for(const c of COLORS)add(box(...c.p,30,30),c.c);
 else for(const[x,y]of FREE){const n=24;for(let k=0;k<n;k++){const a=2*Math.PI*(k+.1)/n,b=a+Math.PI/n;add([[x,y],[x+18*Math.cos(a),y+18*Math.sin(a)],[x+18*Math.cos((a+b)/2),y+18*Math.sin((a+b)/2)],[x+18*Math.cos(b),y+18*Math.sin(b)]],B)}}
 bits(type,fmt).forEach((b,k)=>{if(b)add(box(cell(k),CODE[1],CW+.02,7),B)});
 const d=MARKS[1][0]-MARKS[0][0];
 E.push({text:'LENS LAB 2 - '+(type==='col'?'COLORI':'B/N')+' '+(fmt==='mon'?'MONITOR':FMT[fmt].n.replace('×','x')),x:350,y:405,s:3.9});
 if(fmt!=='mon')E.push({text:'mirini: '+(d*scaleOf(fmt)).toFixed(1)+' mm',x:350,y:411.5,s:3.9});
 return E}
/* disegna su canvas. map: unità -> pixel. linear: scrive valori lineari (per sfumare i bordi nel modo fisicamente corretto) */
const s2l=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),l2s=v=>v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055;
function draw(ctx,els,map,{linear=false,bg=true,tone}={}){const col=c=>'rgb('+c.map(v=>Math.round(255*(tone?tone(linear?s2l(v):v):linear?s2l(v):v))).join(',')+')';
 if(bg){ctx.fillStyle=col([1,1,1]);ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)}
 for(const e of els){if(e.text){const o=map(e.x,e.y),a=map(e.x+1,e.y),b=map(e.x,e.y+1);ctx.save();ctx.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1]);ctx.fillStyle=col([0,0,0]);ctx.font=e.s+'px Helvetica,Arial,sans-serif';ctx.textAlign='center';ctx.fillText(e.text,0,0);ctx.restore();continue}
  ctx.fillStyle=col(e.c);ctx.beginPath();e.pts.forEach((p,i)=>{const q=map(p[0],p[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fill()}}
const LUT=(()=>{const t=new Uint8ClampedArray(256);for(let i=0;i<256;i++)t[i]=Math.round(255*l2s(i/255));return t})();
function encodeCanvas(c,x){for(let y=0;y<c.height;y+=512){const h=Math.min(512,c.height-y),d=x.getImageData(0,y,c.width,h),a=d.data;for(let i=0;i<a.length;i+=4){a[i]=LUT[a[i]];a[i+1]=LUT[a[i+1]];a[i+2]=LUT[a[i+2]]}x.putImageData(d,0,y)}}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
/* PDF vettoriale scritto a mano: nessuna libreria. Il nero e i grigi usano solo l'inchiostro nero (DeviceGray),
   così in stampa a colori i bordi non hanno frange dovute al fuori registro. */
function makePDF(type,fmt){const F=FMT[fmt],k=scaleOf(fmt)*72/25.4,W=F.w*72/25.4,H=F.h*72/25.4,ox=(W-UW*k)/2,oy=(H-UH*k)/2,n=v=>v.toFixed(3);let s='';
 const pt=p=>n(ox+p[0]*k)+' '+n(H-oy-p[1]*k);
 for(const e of elements(type,fmt)){if(e.text){const w=[...e.text].reduce((a,c)=>a+(/[ .:ilI]/.test(c)?.278:/[-/]/.test(c)?.31:/[m]/.test(c)?.833:/[A-Z]/.test(c)?.69:.556),0)*e.s;s+=`0 g BT /F1 ${n(e.s*k)} Tf ${pt([e.x-w/2,e.y])} Td (${e.text.replace(/[()\\]/g,'\\$&')}) Tj ET\n`;continue}
  const g=e.c[0]===e.c[1]&&e.c[1]===e.c[2];s+=(g?n(e.c[0])+' g ':e.c.map(n).join(' ')+' rg ')+e.pts.map((p,i)=>pt(p)+(i?' l':' m')).join(' ')+' h f\n'}
 const O=['<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>','<</Type/Pages/Kids[3 0 R]/Count 1>>',`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(W)} ${n(H)}]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>`,`<</Length ${s.length}>>\nstream\n${s}endstream`,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',`<</Title(Lens Lab 2 - ${type} ${fmt})>>`];
 let o='%PDF-1.4\n';const at=[];O.forEach((b,i)=>{at.push(o.length);o+=`${i+1} 0 obj\n${b}\nendobj\n`});const x=o.length;
 return o+`xref\n0 ${O.length+1}\n0000000000 65535 f \n${at.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${O.length+1}/Root 1 0 R/Info 6 0 R>>\nstartxref\n${x}\n%%EOF`}
/* immagine per monitor: un pixel dell'immagine = un pixel del pannello */
const monScale=(w,h)=>Math.min(w/UW,h/UH);
function monitorCanvas(type,w,h){const[c,x]=mk(w,h),k=monScale(w,h);draw(x,elements(type,'mon'),(a,b)=>[(w-UW*k)/2+a*k,(h-UH*k)/2+b*k],{linear:true});encodeCanvas(c,x);return c}
