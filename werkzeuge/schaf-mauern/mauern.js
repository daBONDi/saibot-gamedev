// node mauern.js <kartenNr> : sucht Wände, die die Karte weniger offen machen
const fs=require('fs'),vm=require('vm');const nr=+process.argv[2];
const KARTEN=vm.runInNewContext(fs.readFileSync(process.argv[3]||'/workspace/spiele/schafspelz/karten.js','utf8')+';KARTEN',{console});
const K=KARTEN[nr],B=K.breite,H=K.hoehe,R=21,Z=25,nx=B/Z,ny=H/Z;
let sd=nr*977+13;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const drin=(W,x,y,r)=>W.some(w=>x>w.x-r&&x<w.x+w.b+r&&y>w.y-r&&y<w.y+w.h+r);
function nav(W){const f=new Uint8Array(nx*ny);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const cx=(x+.5)*Z,cy=(y+.5)*Z;f[y*nx+x]=cx>50&&cx<B-50&&cy>60&&cy<H-50&&!drin(W,cx,cy,R)?1:0;}return f;}
const zelle=(f,p)=>{const x0=p.x/Z|0,y0=p.y/Z|0;for(let r=0;r<6;r++)for(let y=y0-r;y<=y0+r;y++)for(let x=x0-r;x<=x0+r;x++)if(x>=0&&y>=0&&x<nx&&y<ny&&f[y*nx+x])return y*nx+x;return -1;};
function flut(f,p){const d=new Float32Array(nx*ny).fill(1e9),q=[zelle(f,p)];if(q[0]<0)return d;d[q[0]]=0;for(let i=0;i<q.length;i++){const c=q[i],x=c%nx,y=c/nx|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=nx||Y>=ny)continue;const n=Y*nx+X;if(f[n]&&d[n]>1e8){d[n]=d[c]+1;q.push(n);}}}return d;}
const PROBEN=[];for(let y=90;y<H;y+=70)for(let x=80;x<B;x+=70)PROBEN.push([x,y]);
const RI=[...Array(20)].map((_,i)=>[Math.cos(i/20*6.2832),Math.sin(i/20*6.2832)]);
const MAX=700;
function strahl(x,y,dx,dy,W){let t=MAX;for(const w of W){let a,b,lo=0,hi=t;if(Math.abs(dx)<1e-9){if(x<w.x||x>w.x+w.b)continue;}else{a=(w.x-x)/dx;b=(w.x+w.b-x)/dx;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);}if(Math.abs(dy)<1e-9){if(y<w.y||y>w.y+w.h)continue;}else{a=(w.y-y)/dy;b=(w.y+w.h-y)/dy;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);}if(lo<hi&&lo>0)t=lo;}return t;}
const fest=W=>W.filter(w=>!w.wasser);
function offen(W){const F=fest(W);let s=0,n=0;for(const[x,y]of PROBEN){if(drin(W,x,y,5))continue;for(const[a,b]of RI)s+=strahl(x,y,a,b,F),n++;}return s/n;}
const segR=(p,a,b)=>{const l=(b.x-a.x)**2+(b.y-a.y)**2,t=l?Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/l)):0;return Math.hypot(p.x-a.x-t*(b.x-a.x),p.y-a.y-t*(b.y-a.y));};
const rP=(w,p)=>Math.hypot(Math.max(w.x-p.x,0,p.x-w.x-w.b),Math.max(w.y-p.y,0,p.y-w.y-w.h));
const rr=(a,b)=>Math.hypot(Math.max(a.x-b.x-b.b,0,b.x-a.x-a.b),Math.max(a.y-b.y-b.h,0,b.y-a.y-a.h));
function naheWeg(w){for(const l of K.wege||[])for(let i=1;i<l.length;i++){const a={x:l[i-1][0],y:l[i-1][1]},b={x:l[i][0],y:l[i][1]},n=Math.ceil(D(a,b)/15)||1;for(let k=0;k<=n;k++)if(rP(w,{x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n})<42)return true;}return false;}
const W0=K.waende,DICK=[46,48,50,60,50,44,52][nr];
const ok=(w,W)=>{
 if(w.x<0||w.y<0||w.x+w.b>B||w.y+w.h>H)return false;
 if(rP(w,K.treffpunkt)<215||rP(w,K.laterne)<85||rP(w,K.gatter)<170)return false;
 if(K.gruben.some(g=>rP(w,g)<85))return false;
 for(const o of K.orte){if(rr(w,{x:o.x-175,y:o.y+Math.min(o.labelY,-200)-20,b:350,h:-Math.min(o.labelY,-200)+20})<8||rP(w,o)<100)return false;}
 if(naheWeg(w))return false;
 const q=w.b>w.h;if(q?(w.y<150||w.y+w.h>H-150):(w.x<130||w.x+w.b>B-130))return false;
 for(const v of W){if(rr(w,v)>0)continue;const vq=v.b>v.h;if(vq===q&&(q?Math.min(w.x+w.b,v.x+v.b)-Math.max(w.x,v.x)>0||w.y!==v.y&&v.h<65:Math.min(w.y+w.h,v.y+v.h)-Math.max(w.y,v.y)>0||w.x!==v.x&&v.b<65))return false;}
 for(const v of W){const d=rr(w,v);if(d>0&&d<115)return false;}
 if((w.x>0&&w.x<110)||(w.y>0&&w.y<125)||(w.x+w.b<B&&w.x+w.b>B-110)||(w.y+w.h<H&&w.y+w.h>H-110))return false;
 return true;};
const tuerFrei=[];// Türen: Lücken bleiben automatisch >=115 frei
const f0=nav(W0),orte=[...K.orte,K.laterne,K.gatter,...K.gruben,K.treffpunkt],d0=orte.map(o=>flut(f0,o));
const zahl0=d0.at(-1).filter((d,i)=>d<1e8).length;
function gueltig(W){const f=nav(W);const d=flut(f,K.treffpunkt);let n=0,fr=0;for(let i=0;i<d.length;i++){if(f[i])fr++;if(d[i]<1e8)n++;}
 if(n<fr-(f0.reduce((a,b)=>a+b)-zahl0))return false;
 for(let i=0;i<K.orte.length;i++){const e=flut(f,K.orte[i]);for(let j=0;j<orte.length;j++){const a=d0[i][zelle(f0,orte[j])],b=e[zelle(f,orte[j])];if(b>a*1.35+6)return false;}}return true;}
let W=[...W0],neu=[],o=offen(W);const o0=o;const t0=Date.now();
while(Date.now()-t0<48000&&neu.length<32){
 let best=null,geprueft=0;
 for(let v=0;v<9000&&geprueft<60;v++){
  const quer=rnd()<.5,l=130+Math.floor(rnd()*12)*20;let x,y;
  if(rnd()<.72){// an eine Wand anbauen
   const a=rnd()<.8||!neu.length?W[rnd()*W.length|0]:neu[rnd()*neu.length|0];if(a.wasser)continue;
   if(quer){x=rnd()<.5?a.x+a.b:a.x-l;y=a.y+Math.round(rnd()*(a.h-DICK)/10)*10;if(a.h<DICK)continue;}else{y=rnd()<.5?a.y+a.h:a.y-l;x=a.x+Math.round(rnd()*(a.b-DICK)/10)*10;if(a.b<DICK)continue;}
  }else{x=Math.round(rnd()*B/10)*10;y=Math.round(rnd()*H/10)*10;}
  const w={x,y,b:quer?l:DICK,h:quer?DICK:l};
  if(W.some(q=>!rr(w,q)&&w.x+w.b>q.x&&q.x+q.b>w.x&&w.y+w.h>q.y&&q.y+q.h>w.y))continue;
  if(!ok(w,W))continue;geprueft++;
  const n=offen([...W,w]);if((!best||n<best.n)&&gueltig([...W,w]))best={w,n};
 }
 if(!best||o-best.n<0.9)break;W.push(best.w);neu.push(best.w);o=best.n;
}
fs.writeFileSync('neu'+nr+'.json',JSON.stringify(neu));
console.log(K.name.padEnd(16),'offen',o0.toFixed(0),'->',o.toFixed(0),'(-'+(100-o/o0*100).toFixed(0)+'%)','neue Wände',neu.length,((Date.now()-t0)/1000|0)+'s');
