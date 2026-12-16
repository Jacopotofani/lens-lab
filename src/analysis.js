/* ================= ANALISI ================= */
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const mean=a=>{let s=0;for(const v of a)s+=v;return s/a.length};
const av=a=>{a=a.filter(x=>x!=null&&isFinite(x));return a.length?mean(a):null};
const med=a=>{const s=Array.from(a).sort((x,y)=>x-y);return s[s.length>>1]};
class PhotoError extends Error{}
async function load(f){let b;try{b=await createImageBitmap(f)}catch(e){throw new PhotoError('formato non leggibile dal browser: usa JPEG o PNG (i RAW vanno prima convertiti)')}
 const[c,x]=mk(b.width,b.height);x.drawImage(b,0,0);b.close?.();return{c,x,w:c.width,h:c.height}}

/* dati di scatto dall'EXIF (JPEG) */
async function exif(f){const o={};try{const b=new DataView(await f.slice(0,262144).arrayBuffer());if(b.getUint16(0)!==0xFFD8)return o;let p=2;
 while(p<b.byteLength-4){const m=b.getUint16(p),l=b.getUint16(p+2);if((m&0xFF00)!==0xFF00||m===0xFFDA)break;
  if(m===0xFFE0&&b.getUint32(p+4)===0x4A464946&&b.getUint8(p+11)===1)o.dpi=b.getUint16(p+12);
  if(m===0xFFE1&&b.getUint32(p+4)===0x45786966){const t=p+10,le=b.getUint16(t)===0x4949,u2=q=>b.getUint16(q,le),u4=q=>b.getUint32(q,le);
   const ifd=(q,cb)=>{const n=u2(q);for(let i=0;i<n;i++){const e=q+2+i*12;cb(u2(e),u2(e+2),u4(e+4),e+8)}},rat=e=>{const q=t+u4(e),d=u4(q+4);return d?u4(q)/d:null},str=(n,e)=>{let s='',q=n>4?t+u4(e):e;for(let i=0;i<n;i++){const c=b.getUint8(q+i);if(!c)break;s+=String.fromCharCode(c)}return s.trim()};
   let sub=0;ifd(t+u4(t+4),(g,ty,n,e)=>{if(g===0x010F)o.make=str(n,e);if(g===0x0110)o.cam=str(n,e);if(g===0x011A)o.dpi=Math.round(rat(e))||o.dpi;if(g===0x8769)sub=u4(e)});
   if(sub)ifd(t+sub,(g,ty,n,e)=>{if(g===0x829D)o.ap=rat(e);if(g===0x829A)o.t=rat(e);if(g===0x8827)o.iso=u2(e);if(g===0x920A)o.fl=rat(e);if(g===0xA434)o.lens=str(n,e);if(g===0xA435)o.lsn=str(n,e);if(g===0xA431)o.bsn=str(n,e);if(g===0x9003)o.date=str(n,e);if(g===0xA403)o.wb=u2(e)})}
  p+=2+l}}catch(e){}if(o.ap!=null)o.ap=Math.round(o.ap*10)/10;if(!(o.ap>=.7&&o.ap<=64))delete o.ap;return o}
/* f2.8, f_2.8, f-11, F8: la f deve essere isolata, così DSCF1234 non viene scambiato per un diaframma */
const apName=n=>{const m=n.match(/(?:^|[^a-z0-9])[ft][\s_\-]?(\d{1,2}(?:[.,]\d{1,2})?)(?!\d)/i),v=m?parseFloat(m[1].replace(',','.')):NaN;return v>=.7&&v<=64?v:null};

/* ---- algebra ---- */
function solve(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];if(Math.abs(M[i][i])<1e-14)return null;
  for(let r=0;r<n;r++)if(r!==i){const f=M[r][i]/M[i][i];for(let c=i;c<=n;c++)M[r][c]-=f*M[i][c]}}return M.map((r,i)=>r[n]/r[i])}
function lsq(rows,y){const n=rows[0].length,A=Array.from({length:n},()=>Array(n).fill(0)),b=Array(n).fill(0);rows.forEach((r,k)=>{for(let i=0;i<n;i++){b[i]+=r[i]*y[k];for(let j=0;j<n;j++)A[i][j]+=r[i]*r[j]}});return solve(A,b)}
/* omografia su coordinate centrate e normalizzate */
const nU=(x,y)=>[(x-CX)/350,(y-CY)/350];
const ap8=(h,u,v)=>{const d=h[6]*u+h[7]*v+1;return[(h[0]*u+h[1]*v+h[2])/d,(h[3]*u+h[4]*v+h[5])/d]};
function homog(src,dst){const R=[],y=[];src.forEach((s,i)=>{const[u,v]=nU(...s),[X,Y]=dst[i];R.push([u,v,1,0,0,0,-u*X,-v*X]);y.push(X);R.push([0,0,0,u,v,1,-u*Y,-v*Y]);y.push(Y)});return lsq(R,y)}
const hmap=h=>(x,y)=>ap8(h,...nU(x,y));
function hinv(h){const[a,b,c,d,e,f,g,i]=h,m=[e-f*i,c*i-b,b*f-c*e,f*g-d,a-c*g,c*d-a*f,d*i-e*g,b*g-a*i,a*e-b*d];return(X,Y)=>{const w=m[6]*X+m[7]*Y+m[8];return[(m[0]*X+m[1]*Y+m[2])/w*350+CX,(m[3]*X+m[4]*Y+m[5])/w*350+CY]}}

/* ---- riconoscimento: 4 mirini concentrici, poi codice ---- */
function detect(im){const s=Math.min(1,1800/Math.max(im.w,im.h)),w=Math.round(im.w*s),h=Math.round(im.h*s),[c,x]=mk(w,h);x.imageSmoothingQuality='high';x.drawImage(im.c,0,0,w,h);
 const d=x.getImageData(0,0,w,h).data,N=w*h,Y=new Float32Array(N);for(let i=0;i<N;i++)Y[i]=(.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2])/255;
 const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let r=0;for(let k=0;k<w;k++){r+=Y[y*w+k];I[(y+1)*(w+1)+k+1]=I[y*(w+1)+k+1]+r}}
 const R=Math.round(Math.max(w,h)/13),M=new Uint8Array(N);           // soglia locale: regge vignettatura e luce irregolare
 for(let y=0;y<h;y++){const a=Math.max(0,y-R),b=Math.min(h,y+R+1);for(let k=0;k<w;k++){const l=Math.max(0,k-R),r=Math.min(w,k+R+1),m=(I[b*(w+1)+r]-I[a*(w+1)+r]-I[b*(w+1)+l]+I[a*(w+1)+l])/((b-a)*(r-l));M[y*w+k]=Y[y*w+k]<.72*m?1:0}}
 const lab=new Int32Array(N),B=[null],st=new Int32Array(N);
 for(let i=0;i<N;i++){if(!M[i]||lab[i])continue;const id=B.length;let sp=0;st[sp++]=i;lab[i]=id;let a=0,sx=0,sy=0,x0=w,x1=0,y0=h,y1=0;
  while(sp){const p=st[--sp],X=p%w,V=(p-X)/w;a++;sx+=X;sy+=V;if(X<x0)x0=X;if(X>x1)x1=X;if(V<y0)y0=V;if(V>y1)y1=V;
   if(X>0&&M[p-1]&&!lab[p-1]){lab[p-1]=id;st[sp++]=p-1}if(X<w-1&&M[p+1]&&!lab[p+1]){lab[p+1]=id;st[sp++]=p+1}if(V>0&&M[p-w]&&!lab[p-w]){lab[p-w]=id;st[sp++]=p-w}if(V<h-1&&M[p+w]&&!lab[p+w]){lab[p+w]=id;st[sp++]=p+w}}
  B.push({id,a,cx:sx/a,cy:sy/a,bw:x1-x0+1,bh:y1-y0+1})}
 const big=B.filter(b=>b&&b.a>40&&b.bw<w/8&&b.bh<h/5&&b.bw/b.bh>.6&&b.bw/b.bh<1.67),cand=[];
 for(const o of big){if(o.a>.8*o.bw*o.bh)continue;for(const i of big){const q=o.bw/i.bw;if(i!==o&&q>2.2&&q<4.6&&Math.hypot(o.cx-i.cx,o.cy-i.cy)<.08*o.bw){cand.push({x:(o.cx*.5+i.cx*.5+.5)/s,y:(o.cy*.5+i.cy*.5+.5)/s,r:o.bw/s});break}}}
 if(cand.length<4)throw new PhotoError(`carta non riconosciuta: trovati ${cand.length} mirini su 4. Inquadra tutta la carta, senza riflessi, e controlla che sia una carta Lens Lab 2`);
 /* scelta dei 4 mirini: prova le combinazioni e le 4 rotazioni, vince quella con i quadrati neri al posto giusto */
 cand.sort((a,b)=>b.r-a.r);const C=cand.slice(0,8),lum=(X,V)=>{X=Math.round(X*s-.5);V=Math.round(V*s-.5);return X<0||V<0||X>=w||V>=h?null:M[V*w+X]};let best=null;
 for(let a=0;a<C.length;a++)for(let b=a+1;b<C.length;b++)for(let e=b+1;e<C.length;e++)for(let f=e+1;f<C.length;f++){const Q=[C[a],C[b],C[e],C[f]],mx=av(Q.map(p=>p.x)),my=av(Q.map(p=>p.y));Q.sort((p,q)=>Math.atan2(p.y-my,p.x-mx)-Math.atan2(q.y-my,q.x-mx));
  for(let r=0;r<4;r++){const H=homog(MARKS,[0,1,2,3].map(k=>{const p=Q[(k+r)%4];return[p.x,p.y]}));if(!H)continue;const m=hmap(H);let g=0;
   for(const q of SQUARES)g+=lum(...m(q.x+9,q.y+3))===1?1:0;for(let i=0;i<6;i++)for(const y of YS)g+=lum(...m((XS[i]+XS[i+1])/2,y))===0?.5:0;
   /* il codice ha due celle nere finali: distingue la carta dritta da quella capovolta */
   g+=(lum(...m(cell(8.5),CODE[1]))===1?4:0)+(lum(...m(cell(1),CODE[1]))===0?1:0);if(!best||g>best.g)best={g,H}}}
 if(!best||best.g<28)throw new PhotoError('trovati i mirini ma non i quadrati: la carta è troppo inclinata, piegata o coperta');
 return{H:best.H,lab,B,w,h,s}}
function patch(im,m,x,y,hw,hh=hw){const P=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([a,b])=>m(x+a,y+b)),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.ceil(Math.min(...X)),y0=Math.ceil(Math.min(...Y)),w=Math.max(1,Math.floor(Math.max(...X))-x0),h=Math.max(1,Math.floor(Math.max(...Y))-y0);
 if(x0<0||y0<0||x0+w>im.w||y0+h>im.h)return null;const d=im.x.getImageData(x0,y0,w,h).data,n=w*h,r=[0,0,0];for(let i=0;i<n;i++)for(let c=0;c<3;c++)r[c]+=DEC[d[i*4+c]];return r.map(v=>v/n)}
let DEC=new Float32Array(256);
function readCode(im,m){const dec=DEC;DEC=Float32Array.from({length:256},(_,i)=>i/255);const v=Array.from({length:10},(_,k)=>{const p=patch(im,m,cell(k),CODE[1],CW*.25,1.6);return p?p[1]:1});const W=patch(im,m,CODE[0],CODE[1]-8,12,1);DEC=dec;
 const w=W?W[1]:Math.max(...v),lo=Math.min(...v);if(w-lo<.08)return null;const b=v.map(x=>x<(w+lo)/2?1:0);if(b[0]!==1||b[1]!==0||b[8]!==1||b[9]!==1)return null;for(let i=2;i<5;i++)if(b[i]===b[i+3])return null;
 return{type:b[2]?'col':'bn',fmt:FK[b[3]*2+b[4]]}}

/* ---- bordo inclinato a qualsiasi angolo (metodo ISO 12233) ---- */
const NF=101;                                                   // frequenze 0..1 cicli/pixel, passo 0.01
const SMP=(g,W,H,x,y)=>{const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=W-1||j>=H-1)return NaN;const a=x-i,b=y-j,k=j*W+i;return(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+W]*(1-a)+g[k+W+1]*a)*b};
/* p,q: estremi del lato; n: normale verso la carta bianca; pos: solo la posizione (per l'aberrazione cromatica) */
function edge(g,W,H,p,q,D,pos){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),tx=(q[0]-p[0])/L,ty=(q[1]-p[1])/L,nx=ty,ny=-tx,mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,T=.32*L,nd=4*D+1;
 let lo=0,hi=0,n=0;for(let t=-T;t<=T;t+=2)for(let k=0;k<4;k++){const d=D*(.75+.08*k),a=SMP(g,W,H,mx+tx*t-nx*d,my+ty*t-ny*d),b=SMP(g,W,H,mx+tx*t+nx*d,my+ty*t+ny*d);if(a===a&&b===b){lo+=a;hi+=b;n++}}
 if(n<40)return null;lo/=n;hi/=n;if(hi-lo<.004||hi<lo*1.5)return null;const mid=(lo+hi)/2;let Ts=[],Ds=[];const pr=new Float32Array(nd);
 for(let t=-T;t<=T;t++){for(let k=0;k<nd;k++){const d=-D+k*.5;pr[k]=SMP(g,W,H,mx+tx*t+nx*d,my+ty*t+ny*d)}
  let b=null,pv=null;for(let k=2;k<nd-2;k++){const v=(pr[k-2]+pr[k-1]+pr[k]+pr[k+1]+pr[k+2])/5;if(pv!=null&&pv<mid&&v>=mid){const d=-D+(k-1+(mid-pv)/(v-pv))*.5;if(b==null||Math.abs(d)<Math.abs(b))b=d}pv=v}
  if(b!=null){Ts.push(t/T);Ds.push(b)}}
 if(Ts.length<T)return null;let F;for(let it=0;it<3;it++){F=lsq(Ts.map(t=>[1,t,t*t]),Ds);if(!F)return null;const r=Ts.map((t,i)=>Math.abs(Ds[i]-F[0]-F[1]*t-F[2]*t*t)),lim=.25+3.5*med(r),k=r.map(v=>v<=lim);if(k.every(Boolean))break;Ts=Ts.filter((_,i)=>k[i]);Ds=Ds.filter((_,i)=>k[i]);if(Ts.length<T*.8)return null}
 const off=F[0]+F[2]/3;if(Math.abs(off)>D*.6)return null;if(pos)return{off};
 const NB=8*D+1,S=new Float64Array(NB),K=new Float64Array(NB),ex=Math.abs(tx)*T+Math.abs(nx)*D+2,ey=Math.abs(ty)*T+Math.abs(ny)*D+2;
 for(let y=Math.max(0,Math.floor(my-ey));y<=Math.min(H-1,my+ey);y++)for(let x=Math.max(0,Math.floor(mx-ex));x<=Math.min(W-1,mx+ex);x++){const a=x-mx,b=y-my,t=a*tx+b*ty;if(t<-T||t>T)continue;const u=t/T,d=a*nx+b*ny-(F[0]+F[1]*u+F[2]*u*u),k=Math.round((d+D)*4);if(k<0||k>=NB)continue;S[k]+=g[y*W+x];K[k]++}
 const e=new Float64Array(NB),m=Math.round(4*Math.abs(off))+6;let em=0,pk=-1;for(let k=0;k<NB;k++)if(K[k]){e[k]=S[k]/K[k];for(let j=pk+1;j<k;j++){e[j]=pk<0?e[k]:e[pk]+(e[k]-e[pk])*(j-pk)/(k-pk);if(j>=m&&j<NB-m)em++}pk=k}for(let j=pk+1;j<NB;j++)e[j]=e[pk];if(pk<0||em>NB*.15)return null;
 const A=m,Z=NB-1-m,sm=k=>(e[k-1]+e[k]+e[k+1])/3;let a10=A,a90=Z;for(let k=A+1;k<Z;k++)if(sm(k)>lo+.1*(hi-lo)){a10=k;break}for(let k=Z-1;k>A;k--)if(sm(k)<lo+.9*(hi-lo)){a90=k;break}
 const wd=Math.max(1,(a90-a10)/4),c0=4*D,hw=4*clamp(3*wd,7,D-m/4);let mxv=-1;for(let k=A+2;k<Z-2;k++)mxv=Math.max(mxv,(e[k-1]+e[k]+e[k+1])/3);
 const re=new Float64Array(NF),im=new Float64Array(NF);for(let k=A;k<Z;k++){const r=(k+.5-c0)/hw;if(Math.abs(r)>=1)continue;const ar=Math.abs(r),w=ar<.5?1:.5+.5*Math.cos(Math.PI*(ar-.5)*2),v=(e[k+1]-e[k])*w;for(let f=0;f<NF;f++){const ph=2*Math.PI*f*.01*(k-c0)/4;re[f]+=v*Math.cos(ph);im[f]+=v*Math.sin(ph)}}
 const m0=Math.hypot(re[0],im[0]);if(!m0)return null;const cv=new Float64Array(NF);for(let f=0;f<NF;f++){const z=Math.PI*f*.01/4,sc=f?Math.sin(z)/z:1;cv[f]=Math.hypot(re[f],im[f])/m0/(sc*sc)}
 return{off,lo,hi,cv,over:(mxv-hi)/(hi-lo)}}
const mtf50=cv=>{for(let f=1;f<NF;f++)if(cv[f]<.5)return .01*(f-1+(cv[f-1]-.5)/(cv[f-1]-cv[f]));return null};
/* i 4 lati di un quadrato in pixel del ritaglio; 0 e 2: normale tangenziale, 1 e 3: normale radiale */
function sides(q,m,sx,sy){const P=corners(q).map(p=>{const r=m(...p);return[r[0]+sx,r[1]+sy]});return[0,1,2,3].map(i=>[P[i],P[(i+1)%4]])}
const bandOf=px=>Math.max(8,Math.min(36,Math.floor(.34*px)));

/* ---- immagine di riferimento: stessa grandezza in pixel della foto, stessa inquadratura, ottica perfetta ---- */
function refROI(els,m,x0,y0,W,H){const[c,x]=mk(W,H);draw(x,els,(a,b)=>{const p=m(a,b);return[p[0]-x0,p[1]-y0]},{linear:true});const d=x.getImageData(0,0,W,H).data,g=new Float32Array(W*H);for(let i=0;i<g.length;i++)g[i]=d[i*4+1]/255;return{g,c}}
function roiBox(q,m,im,sx=0,sy=0){const P=corners(q).map(p=>m(...p)),X=P.map(p=>p[0]+sx),Y=P.map(p=>p[1]+sy),pad=.4*Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),x0=Math.max(0,Math.floor(Math.min(...X)-pad)),y0=Math.max(0,Math.floor(Math.min(...Y)-pad)),x1=Math.min(im.w,Math.ceil(Math.max(...X)+pad)),y1=Math.min(im.h,Math.ceil(Math.max(...Y)+pad));return{x0,y0,W:x1-x0,H:y1-y0}}
function measureRef(q,els,m,im,mon){const b=roiBox(q,m,im),S=Math.hypot(...[0,1].map(i=>m(...corners(q)[1])[i]-m(...corners(q)[0])[i])),D=bandOf(S);let g;
 if(!mon)g=refROI(els,m,b.x0,b.y0,b.W,b.H).g;
 else{g=new Float32Array(b.W*b.H);const n=4;for(let y=0;y<b.H;y++)for(let x=0;x<b.W;x++){let s=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const[u,v]=mon.inv(b.x0+x+(i+.5)/n,b.y0+y+(j+.5)/n),X=Math.floor(u*mon.k),Y=Math.floor(v*mon.k);s+=X<0||Y<0||X>=mon.w||Y>=mon.h?1:mon.d[(Y*mon.w+X)*4+1]/255}g[y*b.W+x]=s/(n*n)}}
 return sides(q,m,-b.x0-.5,-b.y0-.5).map(([p,r])=>edge(g,b.W,b.H,p,r,D))}
const avgCurves=L=>{L=L.filter(Boolean);if(!L.length)return null;const o=new Float64Array(NF);for(const l of L)for(let f=0;f<NF;f++)o[f]+=l.cv[f]/L.length;return o};
/* riferimento completo da scaricare: JPEG con gli stessi pixel e gli stessi DPI della foto */
async function refJPEG(r){const[c,x]=mk(r.w,r.h);draw(x,elements(r.chart.type,r.chart.fmt),hmap(r.H),{linear:true});encodeCanvas(c,x);const b=await new Promise(k=>c.toBlob(k,'image/jpeg',.95));if(!b)throw Error('immagine troppo grande per questo browser');const u=new Uint8Array(await b.arrayBuffer());if(u[6]===0x4A&&u[7]===0x46){const d=r.dpi||72;u[13]=1;u[14]=u[16]=d>>8;u[15]=u[17]=d&255}return new Blob([u],{type:'image/jpeg'})}

/* ---- colore ---- */
function lab(c){const[r,g,b]=c,f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=f((.4124564*r+.3575761*g+.1804375*b)/.95047),Y=f(.2126729*r+.7151522*g+.072175*b),Z=f((.0193339*r+.119192*g+.9503041*b)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]}
function dE(p,q){const R=Math.PI/180,[L1,a1,b1]=p,[L2,a2,b2]=q,Cm=(Math.hypot(a1,b1)+Math.hypot(a2,b2))/2,G=.5*(1-Math.sqrt(Cm**7/(Cm**7+25**7))),A1=a1*(1+G),A2=a2*(1+G),C1=Math.hypot(A1,b1),C2=Math.hypot(A2,b2),h=(a,b)=>a||b?(Math.atan2(b,a)/R+360)%360:0,h1=h(A1,b1),h2=h(A2,b2);
 let dh=C1*C2?h2-h1:0;if(dh>180)dh-=360;if(dh<-180)dh+=360;const dH=2*Math.sqrt(C1*C2)*Math.sin(dh/2*R),Lm=(L1+L2)/2,C=(C1+C2)/2;let hm=C1*C2?(h1+h2)/2:h1+h2;if(C1*C2&&Math.abs(h1-h2)>180)hm+=hm<180?180:-180;
 const T=1-.17*Math.cos((hm-30)*R)+.24*Math.cos(2*hm*R)+.32*Math.cos((3*hm+6)*R)-.2*Math.cos((4*hm-63)*R),Sl=1+.015*(Lm-50)**2/Math.sqrt(20+(Lm-50)**2),Sc=1+.045*C,Sh=1+.015*C*T,Rt=-2*Math.sqrt(C**7/(C**7+25**7))*Math.sin(60*Math.exp(-(((hm-275)/25)**2))*R);
 return Math.sqrt(((L2-L1)/Sl)**2+((C2-C1)/Sc)**2+(dH/Sh)**2+Rt*((C2-C1)/Sc)*(dH/Sh))}

/* ---- analisi completa di una foto ----
   opt: {chart:'auto'|'bn/a4'..., curve:'srgb'|'lin'|'grigi', mon:{w,h,diag}} */
async function analyzeChart(file,opt){const im=await load(file),warn=[],bad=[];if(Math.max(im.w,im.h)<1900||/whatsapp/i.test(file.name||''))bad.push(`Foto rimpicciolita o ricompressa (${im.w}×${im.h} pixel): i punti non sarebbero veri. Usa il file originale della macchina, passato via cavo, scheda o AirDrop, non WhatsApp o social.`);
 DEC=Float32Array.from({length:256},(_,i)=>opt.curve==='lin'?i/255:s2l(i/255));
 const det=detect(im);let H=det.H,m=hmap(H);
 const code=readCode(im,m);let chart;if(opt.chart!=='auto'){const[t,f]=opt.chart.split('/');chart={type:t,fmt:f};if(code&&(code.type!==t||code.fmt!==f)){warn.push(`Avevi scelto ${TYPES[t]} ${FMT[f].n}, ma il codice sulla carta dice ${TYPES[code.type]} ${FMT[code.fmt].n}: ho usato il codice.`);chart=code}}
 else{if(!code)throw new PhotoError('codice della carta non leggibile: scegli a mano tipo e formato in “Carta usata”');chart=code}
 const els=elements(chart.type,chart.fmt);

 /* curva tonale ricavata dalla scala di grigi della carta */
 if(opt.curve==='grigi'){const raw=DEC;DEC=Float32Array.from({length:256},(_,i)=>i/255);const wh=(x,y)=>{const a=patch(im,m,x,y-25,9,2.5),b=patch(im,m,x,y+25,9,2.5);return av([a&&a[1],b&&b[1]])};const w0=av(GRAYS.map(g=>wh(...g.p)));
  const P=GRAYS.map(g=>{const p=patch(im,m,...g.p,11);return[p[1]*w0/wh(...g.p),s2l(g.c[0])]});P.push([w0,1]);P.sort((a,b)=>a[0]-b[0]);let okc=true;for(let i=1;i<P.length;i++)if(P[i][1]<=P[i-1][1]||P[i][0]-P[i-1][0]<.004)okc=false;
  if(okc){const wl=s2l(w0);DEC=Float32Array.from({length:256},(_,i)=>{const v=i/255;if(v<=P[0][0])return wl*P[0][1]*Math.pow(v/P[0][0],2.2);for(let k=1;k<P.length;k++)if(v<=P[k][0]){const a=(v-P[k-1][0])/(P[k][0]-P[k-1][0]),l0=Math.log(P[k-1][1]),l1=Math.log(P[k][1]);return wl*Math.exp(l0+a*(l1-l0))}return wl*Math.pow(v/w0,2.2)})}
  else{DEC=raw;warn.push('La scala di grigi non è leggibile (stampa o esposizione): ho usato la curva JPEG standard.')}}

 /* quadrati: posizione fine dai componenti trovati, poi i 4 lati */
 const Q=SQUARES.map(q=>({q})),hd=Math.hypot(im.w,im.h)/2;
 for(const o of Q){const p=m(o.q.x,o.q.y);o.p=p;let id=0;for(const[a,b]of[[9,3],[-9,-3],[3,-9],[-3,9]]){const t=m(o.q.x+a,o.q.y+b),X=Math.round(t[0]*det.s-.5),Y=Math.round(t[1]*det.s-.5);if(X>=0&&Y>=0&&X<det.w&&Y<det.h&&det.lab[Y*det.w+X]){id=det.lab[Y*det.w+X];break}}
  const b=det.B[id],C=corners(o.q).map(c=>m(...c));o.S=(Math.hypot(C[1][0]-C[0][0],C[1][1]-C[0][1])+Math.hypot(C[2][0]-C[1][0],C[2][1]-C[1][1]))/2;const ea=(o.S*det.s)**2;if(b&&b.a>.65*ea&&b.a<1.45*ea)o.p=[(b.cx+.5)/det.s,(b.cy+.5)/det.s];else o.miss=1;
  o.r=Math.hypot(o.p[0]-im.w/2,o.p[1]-im.h/2)/hd}
 const Smin=Math.min(...Q.map(o=>o.S));if(Smin<45)throw new PhotoError('carta troppo piccola nella foto: avvicinati o usa un’immagine con più pixel');
 let clip=0,wn=0;const ov=[];
 for(const o of Q){if(o.miss)continue;const e=m(o.q.x,o.q.y),sx=o.p[0]-e[0],sy=o.p[1]-e[1],b=roiBox(o.q,m,im,sx,sy),d=im.x.getImageData(b.x0,b.y0,b.W,b.H).data,n=b.W*b.H,ch=[0,1,2].map(c=>{const g=new Float32Array(n);for(let i=0;i<n;i++)g[i]=DEC[d[i*4+c]];return g});
  const D=bandOf(o.S),sd=sides(o.q,m,sx-b.x0-.5,sy-b.y0-.5);o.e=sd.map(([p,q])=>edge(ch[1],b.W,b.H,p,q,D));const ok=o.e.filter(Boolean);if(!ok.length){o.miss=1;continue}
  const wl=o.white=mean(ok.map(z=>z.hi));o.black=mean(ok.map(z=>z.lo));for(const z of ok)ov.push(z.over);
  for(let i=0;i<n;i+=3)if(ch[1][i]>.85*wl){wn++;if(d[i*4]>=254||d[i*4+1]>=254||d[i*4+2]>=254)clip++}
  /* spostamento di rosso e blu rispetto al verde: differenza di posizione dei lati opposti */
  o.ca=[0,2].map(c=>{const z=sd.map(([p,q],i)=>o.e[i]?edge(ch[c],b.W,b.H,p,q,D,true):null);let R=[],y=[];z.forEach((v,i)=>{if(!v)return;const[p,q]=sd[i],L=Math.hypot(q[0]-p[0],q[1]-p[1]);R.push([(q[1]-p[1])/L,-(q[0]-p[0])/L]);y.push(v.off-o.e[i].off)});return R.length>=3?lsq(R,y):null});
  /* centro preciso dai lati */
  const R=[],y=[];o.e.forEach((z,i)=>{if(!z)return;const[p,q]=sd[i],L=Math.hypot(q[0]-p[0],q[1]-p[1]);R.push([(q[1]-p[1])/L,-(q[0]-p[0])/L]);y.push(z.off)});if(R.length===4){const c=lsq(R,y);o.c=[o.p[0]+c[0],o.p[1]+c[1]]}}
 const good=Q.filter(o=>!o.miss);if(good.length<12)throw new PhotoError(`solo ${good.length} quadrati misurabili su 35: foto troppo scura, troppo chiara o molto sfocata`);

 /* geometria: omografia + distorsione radiale k (frazione del raggio all'angolo del fotogramma) */
 let k1=null,rms=null;const G=good.filter(o=>o.c);if(G.length>=20){const ic=[im.w/2,im.h/2],f=h=>{const o=[];for(const g of G){const[u,v]=ap8(h,...nU(g.q.x,g.q.y)),a=(u-ic[0])/hd,b=(v-ic[1])/hd,s=1+h[8]*(a*a+b*b);o.push(a*s*hd+ic[0]-g.c[0],b*s*hd+ic[1]-g.c[1])}return o};
  let h=[...homog(G.map(g=>[g.q.x,g.q.y]),G.map(g=>g.c)),0];const step=[1,1,1,1,1,1,1e-5,1e-5,1e-5];for(let it=0;it<8;it++){const r=f(h),J=step.map((s,i)=>{const t=[...h];t[i]+=s;return f(t).map((v,j)=>(v-r[j])/s)});const dl=lsq(r.map((_,j)=>J.map(c=>c[j])),r.map(v=>-v));if(!dl)break;h=h.map((v,i)=>v+dl[i])}
  const r=f(h);rms=Math.sqrt(mean(r.map(v=>v*v)));k1=h[8];H=h.slice(0,8);m=hmap(H)}
 const ux=m(CX+1,CY),u0=m(CX,CY),uy=m(CX,CY+1),pu=(Math.hypot(ux[0]-u0[0],ux[1]-u0[1])+Math.hypot(uy[0]-u0[0],uy[1]-u0[1]))/2;
 const Lq=[0,1,2,3].map(i=>{const a=m(...MARKS[i]),b=m(...MARKS[(i+1)%4]);return Math.hypot(a[0]-b[0],a[1]-b[1])}),tilt=Math.max(Math.abs(Lq[0]-Lq[2])/((Lq[0]+Lq[2])/2),Math.abs(Lq[1]-Lq[3])/((Lq[1]+Lq[3])/2));
 let mmu=null,mon=null;if(chart.fmt==='mon'){if(opt.mon?.w&&opt.mon?.h&&opt.mon?.diag){const k=monScale(opt.mon.w,opt.mon.h);mmu=k*opt.mon.diag*25.4/Math.hypot(opt.mon.w,opt.mon.h);const w=Math.ceil(UW*k),h=Math.ceil(UH*k),[c,x]=mk(w,h);draw(x,els,(a,b)=>[a*k,b*k],{linear:true});mon={k,w,h,d:x.getImageData(0,0,w,h).data,inv:hinv(H),ratio:pu/k}}else throw new PhotoError('per la carta a monitor servono diagonale e risoluzione del monitor (nella pagina “Carte da stampare”)')}else mmu=scaleOf(chart.fmt);

 /* confronto con il riferimento */
 const samp=[17,0,6,28,34,14,20].map(i=>SQUARES[i]),idl=avgCurves(samp.flatMap(q=>measureRef(q,els,m,im)));const ref50=idl?mtf50(idl):null;let fac=null,lim=false;
 if(mon){const mc=avgCurves(samp.slice(0,5).flatMap(q=>measureRef(q,els,m,im,mon)));if(!mc)throw new PhotoError('pixel del monitor troppo grandi nella foto: allontanati o usa un monitor più definito');fac=Array.from(mc,(v,f)=>v/Math.max(idl[f],.02))}
 for(const o of good){o.v=o.e.map(z=>{if(!z)return null;if(!fac)return mtf50(z.cv);for(let f=1;f<NF;f++){if(fac[f]<.3){lim=true;return null}const a=z.cv[f]/fac[f];if(a<.5){const p=z.cv[f-1]/fac[f-1];return .01*(f-1+(p-.5)/(p-a))}}return null});o.mt=av([o.v[0],o.v[2]]);o.mr=av([o.v[1],o.v[3]]);o.m=o.mt!=null&&o.mr!=null?(o.mt+o.mr)/2:null}
 const nx=o=>(o.p[0]-im.w/2)/(im.w/2),ny=o=>(o.p[1]-im.h/2)/(im.h/2);
 /* angolo = solo i quattro quadrati più esterni: mediarli con i vicini farebbe sembrare migliori le ottiche che calano alla fine */
 const CQ=[0,6,28,34].map(i=>SQUARES[i]);for(const o of Q)o.z=o.r<.3?'centro':o.r>=.62&&CQ.includes(o.q)?'angolo':'bordo';
 const zone=z=>{const a=Q.filter(o=>o.z===z),b=a.filter(o=>o.m!=null);return a.length&&b.length>=.6*a.length?mean(b.map(o=>o.m)):null};
 const qd=(a,b)=>av(good.filter(o=>o.z==='angolo'&&Math.sign(nx(o))===a&&Math.sign(ny(o))===b).map(o=>o.m)),ang={as:qd(-1,-1),ad:qd(1,-1),bs:qd(-1,1),bd:qd(1,1)},av4=Object.values(ang);
 const M={centro:zone('centro'),bordo:zone('bordo'),angolo:zone('angolo'),ang,ref:ref50,nq:good.filter(o=>o.m!=null).length};
 M.dec=av4.every(v=>v!=null)?(Math.max(...av4)-Math.min(...av4))/mean(av4):null;
 const out=good.filter(o=>o.r>.45&&o.mr!=null&&o.mt!=null);M.ast=av(out.map(o=>Math.abs(o.mr-o.mt)/((o.mr+o.mt)/2)));
 /* aberrazione laterale: componente radiale che cresce dal centro; lo scarto costante (es. subpixel del monitor) viene escluso */
 const rad=c=>{const L=good.filter(o=>o.ca[c]);if(L.length<10)return null;const R=[],y=[];for(const o of L){const a=(o.p[0]-im.w/2)/hd,b=(o.p[1]-im.h/2)/hd;R.push([1,0,a]);y.push(o.ca[c][0]);R.push([0,1,b]);y.push(o.ca[c][1])}return lsq(R,y)[2]};
 M.caR=rad(0);M.caB=rad(1);M.ca=M.caR!=null&&M.caB!=null?Math.max(Math.abs(M.caR),Math.abs(M.caB),Math.abs(M.caR-M.caB)):null;
 /* quanto vicino all'angolo estremo è arrivata la misura, e quanto si potrebbe con questo formato */
 M.cov=av(Q.filter(o=>CQ.includes(o.q)).map(o=>o.r));{const A=im.w/im.h,P=Math.abs(m(CX+9,CY)[0]-m(CX,CY)[0])<Math.abs(m(CX+9,CY)[1]-m(CX,CY)[1])?1/A:A,h=Math.max(335,232*P)*1.03;M.covMax=Math.hypot(307,204.5)/Math.hypot(h,h/P)}
 M.dist=k1;M.rms=rms;M.tilt=tilt;

 /* esposizione, luce, contrasto, colore */
 const W0=av(good.filter(o=>o.r<.3).map(o=>o.white))??mean(good.map(o=>o.white)),E=o=>Math.log2(o.white/W0),pf=lsq(good.map(o=>[1,nx(o),ny(o),o.r*o.r]),good.map(E));M.white=W0;M.clip=clip/wn;M.luce=pf?Math.max(Math.abs(pf[1]),Math.abs(pf[2]))*2*.8:null;M.vig=av(good.filter(o=>o.z==='angolo').map(E));
 M.con=av(good.filter(o=>o.r<.5).map(o=>(o.white-o.black)/(o.white+o.black)));M.over=med(ov);
 const wp=(x,y)=>{const a=patch(im,m,x,y-25,9,2.5),b=patch(im,m,x,y+25,9,2.5);return a&&b?a.map((v,i)=>(v+b[i])/2):a||b};
 const w3=GRAYS.map(g=>wp(...g.p)).filter(Boolean);if(w3.length){const t=[0,1,2].map(i=>mean(w3.map(v=>v[i]))),mx=Math.max(...t),l=lab(t.map(v=>v/mx*.85));M.cast=[l[1],l[2]]}
 /* curva tonale: grigi misurati contro grigi della carta, in stop; e bilanciamento del bianco */
 {const d=GRAYS.slice(0,6).map(g=>{const p=patch(im,m,...g.p,11),w=wp(...g.p);return p&&w&&p[1]>0?Math.abs(Math.log2(p[1]/w[1]/s2l(g.c[0]))):null});M.tone=av(d)}
 if(M.tone>.7&&M.clip<=.02)warn.push('I grigi non corrispondono a un profilo standard: controlla che non ci siano LUT, preset, profili log o curve. Se il profilo è già standard, può essere la stampa.');
 if(M.cast&&Math.hypot(...M.cast)>14)warn.push(`Bilanciamento del bianco da correggere: il foglio risulta ${Math.abs(M.cast[1])>=Math.abs(M.cast[0])?(M.cast[1]>0?'giallo':'blu'):(M.cast[0]>0?'magenta':'verde')}. Impostalo in base alla luce usata.`);
 if(chart.type==='col'){M.pat=COLORS.map(c=>{const p=patch(im,m,...c.p,11),w=wp(...c.p);return p&&w?lab(p.map((v,i)=>v/w[i])).map(v=>+v.toFixed(2)):null});const d=M.pat.map((p,i)=>p?dE(p,lab(COLORS[i].c.map(s2l))):null);M.dE=av(d)}
 const ev=Math.log2(.7/W0),lv=Math.round(255*(opt.curve==='lin'?W0:l2s(Math.min(1,W0))));M.lev=lv;
 M.exp='ok';
 if(M.clip>.02){M.exp='over';bad.push(`Sovraesposta: il bianco della carta è bruciato (${(M.clip*100).toFixed(0)}% dei punti). Riscatta con almeno 1 stop in meno.`)}
 else if(W0>.88){M.exp='hi';warn.push(`Quasi sovraesposta (bianco a ${lv} su 255): togli circa ${Math.max(.3,-ev).toFixed(1)} stop.`)}
 else if(W0<.04){M.exp='under';bad.push(`Sottoesposta: il bianco della carta è solo a ${lv} su 255. Aggiungi circa ${ev.toFixed(1)} stop.`)}
 else if(W0<.2){M.exp='lo';warn.push(`Un po’ scura (bianco a ${lv} su 255): aggiungi circa ${ev.toFixed(1)} stop.`)}
 if(M.angolo==null){if(Math.max(...Q.map(o=>o.r))<.62)bad.push('La carta occupa una parte troppo piccola del fotogramma: gli angoli dell’ottica non sono misurabili. Avvicinati finché la carta riempie l’altezza.');else bad.push('Angoli non misurabili: troppo sfocati, coperti o fuori dal fotogramma.')}
 if(M.centro==null||M.bordo==null)bad.push('Nitidezza non misurabile al centro o ai bordi.');
 if(lim)bad.push('I pixel del monitor limitano la misura: allontana la fotocamera, usa una focale più corta o un monitor più definito.');
 if(M.angolo!=null&&M.cov<.93*M.covMax)warn.push(`Inquadratura larga: gli angoli sono misurati al ${Math.round(M.cov*100)}% della distanza dal centro, si può arrivare al ${Math.round(M.covMax*100)}%. Avvicinati finché i quadrati esterni quasi toccano il bordo della foto.`);
 if(tilt>.02)warn.push(`Carta non parallela al sensore (${(tilt*100).toFixed(1)}%): può falsare il confronto tra gli angoli.`);
 if(M.luce>.5)warn.push(`Luce non uniforme: ${M.luce.toFixed(1)} stop da un lato all’altro.`);
 if(M.over>.04)warn.push('Nitidezza artificiale rilevata (aloni sui bordi): azzerala nella fotocamera o nel convertitore, altrimenti l’MTF50 è gonfiato.');
 if(M.con<.75)warn.push('Contrasto basso: riflessi sulla carta, stampa sbiadita, profilo log o velo.');
 if(rms>Math.max(2.5,hd*8e-4))warn.push('I quadrati non sono dove dovrebbero: la carta non è piana.');
 const pm=pu/mmu;if(chart.fmt!=='mon'&&pm>14)warn.push(`La foto ha ${pm.toFixed(0)} pixel per mm di carta: a questo dettaglio può pesare la qualità della stampa. ${chart.fmt==='50x70'?'':'Per questa fotocamera è meglio un formato più grande.'}`);
 const S=scoreOf(M,im.w);

 /* mappa e ritagli affiancati */
 const ms=Math.min(1,1000/im.w),[mc,mx]=mk(Math.round(im.w*ms),Math.round(im.h*ms));mx.drawImage(im.c,0,0,mc.width,mc.height);const top=Math.max(...good.map(o=>o.m??0))||1;mx.font='600 15px system-ui,sans-serif';mx.textAlign='center';
 for(const o of Q){const C=corners(o.q).map(c=>m(...c)),e=m(o.q.x,o.q.y),s=o.p;mx.beginPath();C.forEach((c,i)=>{const X=(c[0]-e[0]+s[0])*ms,Y=(c[1]-e[1]+s[1])*ms;i?mx.lineTo(X,Y):mx.moveTo(X,Y)});mx.closePath();mx.fillStyle=o.m==null?'#b3261e':`hsl(${Math.round(120*clamp(o.m/top*1.25-.25,0,1))} 70% 30%)`;mx.fill();mx.fillStyle='#fff';mx.fillText(o.m==null?'–':o.m.toFixed(2).replace(/^0/,''),s[0]*ms,s[1]*ms+5)}
 const pairs=[],pair=(n,px,py,rx,ry,lo,hi)=>{const z=160,x0=Math.round(clamp(px-z/2,0,im.w-z)),y0=Math.round(clamp(py-z/2,0,im.h-z)),[a,ax]=mk(z,z);ax.drawImage(im.c,x0,y0,z,z,0,0,z,z);const[b,bx]=mk(z,z),ox=px-rx,oy=py-ry;
   draw(bx,els,(u,v)=>{const p=m(u,v);return[p[0]+ox-x0,p[1]+oy-y0]},{linear:true});const d=bx.getImageData(0,0,z,z),A=d.data,enc=opt.curve==='lin'?(v=>v):l2s;for(let i=0;i<A.length;i++)if(i%4!==3)A[i]=Math.round(255*enc(clamp(lo+(hi-lo)*A[i]/255,0,1)));bx.putImageData(d,0,0);pairs.push({n,f:a.toDataURL('image/jpeg',.92),r:b.toDataURL('image/jpeg',.92)})};
 const pk=(n,f)=>{const L=good.filter(f);if(!L.length)return;const o=L.sort((a,b)=>b.r-a.r)[0],c=corners(o.q),e=m(o.q.x,o.q.y),j=[0,1,2,3].map(i=>m(...c[i])).sort((a,b)=>Math.hypot(b[0]-im.w/2,b[1]-im.h/2)-Math.hypot(a[0]-im.w/2,a[1]-im.h/2))[0];pair(n,j[0]-e[0]+o.p[0],j[1]-e[1]+o.p[1],j[0],j[1],o.black,o.white)};
 const c0=good.slice().sort((a,b)=>a.r-b.r)[0].r;pk('Centro',o=>o.r<=c0);for(const[n,a,b]of[['Angolo alto sinistra',-1,-1],['Angolo alto destra',1,-1],['Angolo basso sinistra',-1,1],['Angolo basso destra',1,1]])pk(n,o=>Math.sign(nx(o))===a&&Math.sign(ny(o))===b&&o.r>.5);
 if(chart.type==='bn'){const p=m(...FREE[1]);pair('Stella, a metà campo',...p,...p,good[0].black,W0)}
 return{chart,m:M,score:bad.length?null:S,warn,bad,w:im.w,h:im.h,H,ppm:pm,mon:mon?{...opt.mon,ratio:mon.ratio}:null,curve:opt.curve,map:mc.toDataURL('image/jpeg',.82),pairs}}

/* punteggio: 100 = MTF50 pari a 2/3 di quello del riferimento perfetto (provvisorio, da tarare su foto vere) */
const sharp=(v,M)=>v==null||!M.ref?null:clamp(v/M.ref/(2/3)*100);
function scoreOf(M,w){const c=sharp(M.centro,M),b=sharp(M.bordo,M),a=sharp(M.angolo,M);if(c==null||b==null||a==null)return null;const wa=sharp(Math.min(...Object.values(M.ang).map(v=>v??M.angolo)),M);
 const s=.35*c+.3*b+.35*(a+wa)/2;return Math.round(s*(1-.15*clamp((M.ca??0)/w*6000/4,0,1))*(1-.1*clamp((M.ast??0)/.6,0,1)))}

/* ---- controluce: zone disegnate a mano ---- */
async function analyzeBack(file,rois,curve){const im=await load(file),dec=i=>curve==='lin'?i/255:s2l(i/255),A={ombra:[],chiaro:[]},crops=[];let clip=0,n=0;
 for(const r of rois){if(!A[r.k])continue;const x=Math.round(r.x*im.w),y=Math.round(r.y*im.h),w=Math.max(2,Math.round(r.w*im.w)),h=Math.max(2,Math.round(r.h*im.h)),d=im.x.getImageData(x,y,w,h).data;let s=0,c=0;for(let i=0;i<d.length;i+=4){s+=.2126*dec(d[i])+.7152*dec(d[i+1])+.0722*dec(d[i+2]);if(r.k==='chiaro'&&Math.max(d[i],d[i+1],d[i+2])>=254)c++}A[r.k].push(s/(d.length/4));if(r.k==='chiaro'){clip+=c;n+=d.length/4}}
 const s=Math.min(1,700/im.w),[c,x]=mk(Math.round(im.w*s),Math.round(im.h*s));x.drawImage(im.c,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data;let b=0;for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])>=253)b++;
 const o=av(A.ombra),k=av(A.chiaro),bad=[],warn=[];let ve=null;if(o==null||k==null)bad.push('Servono una zona Nero e una zona Bianco.');else if(clip/n>.02)bad.push('La zona Bianco è bruciata: riduci l’esposizione.');else if(k<.04)bad.push('La zona Bianco è troppo scura: aumenta l’esposizione.');else if(o>=k)bad.push('La zona Nero è più luminosa della zona Bianco: ritraccia le zone.');else ve=o/k;
 return{m:{velo:ve,sat:b/(d.length/4)},score:ve==null?null:Math.round(clamp(100*(1-ve/.2))),warn,bad,w:im.w,h:im.h,map:c.toDataURL('image/jpeg',.82),pairs:[]}}
