'use strict';
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d',{alpha:false});
const {sin,cos,PI,pow,exp,sqrt,abs,min,max,floor} = Math, TAU=PI*2;
const clamp = x=>max(0,min(1,x));
function ease(a,b,x){ const v=clamp((x-a)/(b-a)); return v*v*(3-2*v); }
let seed=1225;
function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296; }
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function layer(w,h=w){const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d');}
const bg=new Image(); bg.src='winter.jpg';
let W,H,unit,scale;
function resize(){
  const {width:w,height:h}=canvas.getBoundingClientRect();
  const d=min(devicePixelRatio,2,2200/max(w,h));
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  unit=canvas.height/720; H=720; W=canvas.width/unit;
  scale=min(1,W/470);
  canvas.parentElement.style.setProperty('--hint-y',((370+172*scale)/H*100)+'%');
}
resize();

// Soft radial sprites share a premultiplied additive pass with the sparkles.
function halo(rgb){
  const c=layer(160),g=c.createRadialGradient(80,80,0,80,80,80);
  for(const [p,a] of [[0,1],[.08,.84],[.2,.48],[.45,.18],[.72,.05],[1,0]])g.addColorStop(p,'rgba('+rgb+','+a+')');
  c.fillStyle=g;c.fillRect(0,0,160,160);return c.canvas;
}
const blush=halo('255,149,191'), pearl=halo('255,235,232'), blue=halo('141,170,255');
function glow(x,y,r,a,im=blush,ry=r){
  if(a<=0||r<=0)return;
  ctx.globalAlpha=min(1,a);ctx.drawImage(im,x-r,y-ry,r*2,ry*2);
}
function star(x,y,s,a){
  glow(x,y,s*1.25,a*.72,pearl);glow(x,y,s*1.5,a,pearl,s*.085);glow(x,y,s*.085,a,pearl,s*1.5);
  glow(x,y,s*.28,a,pearl);
}
function path(points,color,width,alpha){
  ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.stroke();
}
const stars=list(680,()=>[rand(),rand()*390,rand()**4*1.5+.45,rand()*TAU]);
const curtain=layer(900,260);
function sky(t){
  const out=ease(.65,4.7,t),w=max(W,1280)*(1.05+.36*(1-out)),h=720*(1.04+.42*(1-out));
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#050920';ctx.fillRect(-W/2,0,W,H);
  if(bg.naturalWidth)ctx.drawImage(bg,-w/2+sin(t*.088)*w*.023,440-h*.58-160*(1-out),w,h);
  ctx.fillStyle='rgba(10,4,27,.30)';ctx.fillRect(-W/2,0,W,H);
  ctx.globalCompositeOperation='lighter';
  const c=curtain;c.clearRect(0,0,900,260);
  for(let k=0;k<2;k++){
    const g=c.createLinearGradient(0,-190,0,36);
    const col=k?'159,112,255':'49,243,199';
    for(const [y,a] of [[0,0],[.5,.25],[.77,.7],[.84,1],[.88,.52],[1,0]])g.addColorStop(y,'rgba('+col+','+a+')');
    c.fillStyle=g;
    for(let i=0;i<900;i++){
      const u=i/900, v=9*u+k*2.5+t*.14;
      const y=89+34*sin(v)+12*sin(1.9*v+t*.11)+7*sin(4*v)+k*18;
      c.globalAlpha=(.22+.09*cos(v*2)+.035*sin(67*v)+.021*cos(i*1.6))*(k?.59:1);
      c.save();c.transform(1,0,.15*sin(v)+.08,1+.24*sin(v*3),i,y);c.fillRect(0,-190,1.4,226);c.restore();
    }
  }
  ctx.globalAlpha=.78*out;ctx.drawImage(c.canvas,-W*.5,0,W,Math.min(340,W*.32+125));
  for(const [u,y,r,p] of stars){
    const a=(.48+.34*sin(p+t*1.35))*out;
    ctx.globalAlpha=a;ctx.fillStyle='#d7ecff';ctx.fillRect((u-.5)*W,y,r,r);
    if(r>1.78)glow((u-.5)*W,y,r*3,a*.62,blue);
  }
}
function iceCrystal(){
  const c=layer(100);c.translate(50,50);c.lineWidth=2.4;c.strokeStyle='#dfedff';c.lineCap='round';
  for(let j=0;j<6;j++){
    c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,45);
    for(let d of [-1,1])for(let l of [13,26,34]){
      c.moveTo(0,l);c.lineTo(d*(l>30?6:10),l+8);
    }
    c.moveTo(0,17);c.lineTo(8.5,14.7);c.lineTo(14.7,8.5);c.stroke();
  }
  return c.canvas;
}
const ice=iceCrystal(), flakes=list(380,()=>[rand(),rand(),rand()**3,rand()*6]);
function snow(t){
  for(let i=0;i<flakes.length;i++){
    const [u,v,z,p]=flakes[i],x=(u-.5)*(W+80)+25*sin(p+t*.42),y=(v*800+t*(12+34*z))%800-40;
    const r=1+z*2;
    ctx.globalAlpha=(.26+.36*z)*ease(0,3,t);
    if(i<28*min(1,W/1024)){
      ctx.save();ctx.translate(x,y);ctx.rotate(p+t*.24);const s=11+z*24;
      ctx.drawImage(ice,-s/2,-s/2,s,s);ctx.restore();
    }else{ctx.fillStyle='#ecf5ff';ctx.beginPath();ctx.arc(x,y,r*.53,0,TAU);ctx.fill();}
  }
}
const bursts=[],colors=['#ffcbab','#ffaedb','#9cf2fa','#e2c9ff'];
function fire(x,y,time,r){
  bursts.push({x,y,time,r,color:colors[floor(rand()*4)],seeds:list(88,()=>[TAU*rand(),sqrt(rand()),rand()])});
}
let nextFire=6,side=1;
function fireworks(t){
  if(t>=nextFire){
    side*=-1;
    fire(side*W*(.26+rand()*.136),68+rand()*93,t,min(125,W*.15)*(.67+rand()*.4));
    nextFire=t+1.7+rand()*2.5;
  }
  for(let i=bursts.length-1;i>=0;i--){
    const {x,y,time,r,color,seeds}=bursts[i],age=t-time;
    if(age<0||age>2.65){bursts.splice(i,1);continue;}
    glow(x,y,r*1.45,.25*exp(-age*3));star(x,y,r*.32,.75*exp(-age*7));
    for(const [p,m,f] of seeds){
      const at=a=>[x+cos(p)*m*r*(1-exp(-a*2.5)),y+sin(p)*m*r*(1-exp(-a*2.5))+a*a*15];
      const a=clamp(1-age/(1.45+f*1.2))*(.58+.25*sin(15*age+p));
      if(!a)continue;
      const head=at(age);path([at(max(0,age-.14)),head],color,1,a*.7);
      ctx.fillStyle=color;ctx.globalAlpha=a;ctx.fillRect(...head,1.7,1.7);
    }
  }
}

// Coordinates are in a 720-unit-high stage. The viewer looks slightly down on the tree.
function rings(t){
  for(let j=0;j<9;j++){
    const r=184+j*27+j*j*1.93, a=ease(7.3+j*.13,8.8+j*.13,t);
    if(!a)continue;
    ctx.strokeStyle='#ffcbde';ctx.globalAlpha=a*(.57-.048*j);ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(0,559+j*3,r,r*.144,0,0,TAU);ctx.stroke();
    const p=t*(j%2?.46:-.51)+j*12.44;
    star(r*cos(p),559+j*3+r*.144*sin(p),6,a*.76);
  }
}
function heartShape(c,x,y,s){
  c.beginPath();c.moveTo(x,y+s);
  for(let d of [-1,1]){
    c.bezierCurveTo(x+d*s*2,y-s*.36,x+d*s*.54,y-s*1.4,x,y-s*.4);
    if(d===-1)c.moveTo(x,y+s);
  }
  c.fill();
}
function gift(t){
  const z=1-ease(10,11.6,t)*.42;
  const open=ease(1.06,2.12,t);
  ctx.save();ctx.scale(z,z);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  const white=['#fff2f1','#dbacc0','#fff8f3'],ribbon=['#d04471','#ffb3be','#ad264e'];
  function paint(x,w,col){
    const g=ctx.createLinearGradient(x,0,x+w,0);col.forEach((s,i)=>g.addColorStop(i/2,s));return g;
  }
  function box(w,h,y,lid){
    ctx.save();ctx.translate(0,y);
    const a=.27+.17*sin(t*1.42),b=sin(a),f=cos(a);
    for(let i=0;i<2;i++){
      ctx.save();
      if(!i)ctx.transform(f,b*.21,0,1,-(b+f)*w/2,(f-b)*w*.105);
      else ctx.transform(b,-f*.21,0,1,(f-b)*w/2,(b+f)*w*.105);
      ctx.fillStyle=paint(0,w,i?['#d395aa','#f5c3d4','#bb7d9d']:white);ctx.fillRect(0,0,w,h);
      if(!lid){
        ctx.fillStyle='#bc2a50';
        for(let j=0;j<5;j++)for(let k=0;k<6;k++)heartShape(ctx,w*(k+.5)/6,h*(j+.46)/5,w*.037);
      }
      ctx.fillStyle=paint(w*.41,w*.18,ribbon);ctx.fillRect(w*.41,0,w*.18,h);
      ctx.restore();
    }
    ctx.transform(f,b*.21,b,-f*.21,0,0);
    ctx.fillStyle=lid?'#ffeff3':'#fffefa';ctx.fillRect(-w/2,-w/2,w,w);
    if(lid){ctx.fillStyle='#f693a7';ctx.fillRect(-w*.09,-w/2,w*.18,w);ctx.fillRect(-w/2,-w*.09,w,w*.18);}
    ctx.restore();
  }
  box(44,36,-16,false);
  if(t<4.5){
    const drop=ease(2.05,3.85,t);
    ctx.save();ctx.translate(-open*27-drop*40,-24-open*63+drop*98-abs(sin(t*5))*(1-open)*2);
    ctx.rotate(-open*.83-drop*.31);ctx.globalAlpha=1-ease(3.7,4.5,t);
    box(48,9,0,true);
    for(let d of [-1,1]){
      ctx.save();ctx.scale(d,1);ctx.lineWidth=3;
      ctx.strokeStyle=paint(0,18,['#d06984','#fff5f3','#f89db3']);
      ctx.beginPath();ctx.moveTo(0,-1);ctx.bezierCurveTo(19,-25,26,-1,0,-1);ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }
  ctx.globalCompositeOperation='lighter';glow(0,-18,48,.35+open*.6);glow(0,-18,27,.29+.65*open,pearl,10);
  star(1,-18,17+open*7,.4+open*.6);ctx.restore();
}
function coil(t){
  if(t<1.56||t>10.8)return;
  const rise=clamp((t-1.56)/4.08),fade=1-ease(8.6,10.8,t),trail=[];
  for(let i=0;i<=rise*810;i++){
    const u=i/810,a=u*TAU*5.35+t*.68,r=min(1,u*23)*(1-u)*213;
    const x=cos(a)*r,y=517-u*360+r*sin(a)*.13;
    trail.push([x,y]);
    const lit=ease(5.25+(1-u)*2.88,6.1+(1-u)*2.88,t);
    if(lit>0){
      glow(x,y,42,lit*.087*fade*(1.15-u));glow(x,y,9,lit*.48*fade*(1.25-u),pearl);
    }
    if(i%5===0)glow(x,y,5,fade*.34);
    if(i%9===0)glow(x+sin(i*25+t)*7,y+cos(i*34+t)*7,2,fade*.82,pearl);
  }
  path(trail,'#ffe2ef',1.25,fade);
  const [x,y]=trail[trail.length-1], pulse=exp(-((t-5.7)**2)/.16);
  const intensity=1-ease(5.8,6.45,t);
  glow(x,y,112+145*pulse,intensity);glow(x,y,49+92*pulse,intensity,pearl);
  star(x,y,52+54*pulse,intensity);
}

// Each bough is a fan of filaments, with a common bend and sweeping tips.
const cloud=[], gems=[], lights=[], twigs=[];
function mote(r,a,y,l){
  cloud.push({x:r*cos(a),z:r*sin(a),y,l,p:rand()*TAU,scatter:rand()});
}
for(let tier=0;tier<8;tier++){
  const u=(tier+1)/8, n=7+tier*3, radius=7+171*u, base=183+326*u;
  for(let j=0;j<n;j++){
    const p=(j+rand()*.27)*TAU/n+tier*2.4, reach=radius*(.97+rand()*.075), dip=rand()*6;
    for(let b=0;b<12;b++){
      const offset=(b-5.5)*.102, len=1-abs(offset)*.24-rand()*.07;
      for(let k=0;k<40;k++){
        const v=rand()**.78, a=p+offset*TAU/n*v+.24*(1-v), r=reach*(.21+.86*v*len);
        const y=base-(1-v)**1.55*(45+u*34)-pow(v,7)*(6+u*7)+dip+abs(offset)*12;
        mote(r+rand()*2,a,y+(rand()-.5)*(1+7*(1-v)),(.115+.87*v**3)*(.32+rand()*.96));
      }
    }
    twigs.push([reach,p,base+dip]);
    lights.push([reach*cos(p),reach*sin(p),base-6+dip,rand()*TAU]);
    if(j%3===1&&tier>0)gems.push([reach*.93*cos(p),reach*.93*sin(p),base+3+dip,rand()]);
  }
}
// Slender garlands around the branches and a fine mist inside the silhouette.
for(let i=0;i<36500;i++){
  const u=sqrt(rand()),a=rand()*TAU;
  mote((3+153*u)*(.3+rand()*.72),a,181+334*u,.061+rand()*.18);
}
for(let i=0;i<13500;i++){
  const u=rand(),a=TAU*5.5*u,r=(4+165*u)+rand()*4;
  mote(r,a,185+330*u+sin(a*7)*5+rand()*4,rand()*.39+.12);
}

// Rasterize subpixel points in an additive light buffer, then bloom at two scales.
const dots=layer(1000,900), frame=dots.createImageData(1000,900), pixels=frame.data;
const energy=new Float32Array(900000), small=layer(250,225), haze=layer(125,113);
function tree(t){
  if(t<7.65)return;
  const turn=t*.37,s=sin(turn),c=cos(turn);
  const build=ease(7.65,11.45,t);
  energy.fill(0);
  for(const m of cloud){
    let x=m.x*c+m.z*s,z=m.z*c-m.x*s,y=m.y;
    if(build<1){
      const a=ease(0,.41,build-.49*(515-y)/340-.1*m.scatter);
      if(!a)continue;
      const off=1-a,spin=off*4,r=off*219*m.scatter;
      x=x*cos(spin)+z*sin(spin)+cos(m.p+spin)*r;
      y=y*a+off*(515+sin(m.p)*47*m.scatter);
    }
    const X=500+x*2,Y=(y+z*.094-130)*2;
    if(X<0||X>998||Y<0||Y>898)continue;
    const ix=floor(X),iy=floor(Y),dx=X-ix,dy=Y-iy,i=ix+iy*1000;
    const e=m.l*(.89+z*.0032)*(.74+.26*sin(t*3+m.p))*1.72;
    energy[i]+=e*(1-dx)*(1-dy);energy[i+1]+=e*dx*(1-dy);
    energy[i+1000]+=e*(1-dx)*dy;energy[i+1001]+=e*dx*dy;
  }
  for(let i=0;i<energy.length;i++){
    const v=energy[i],k=4*i;
    pixels[k]=255*v;pixels[k+1]=181*v;pixels[k+2]=190*v;pixels[k+3]=255;
  }
  dots.putImageData(frame,0,0);
  small.drawImage(dots.canvas,0,0,250,225);haze.drawImage(small.canvas,0,0,125,113);
  ctx.globalAlpha=.86;ctx.drawImage(dots.canvas,-250,130,500,450);
  ctx.globalAlpha=.61;ctx.drawImage(small.canvas,-250,130,500,450);
  ctx.globalAlpha=.45;ctx.drawImage(haze.canvas,-250,130,500,450);
  glow(0,389,236,build*.23,blush,298);
  for(let i=0;i<11;i++){
    const y=205+i*31,r=40+i*18;
    glow(0,y,r,build*.093,pearl,65);
    glow(sin(i*4+t)*r*.46,y,r*.76,build*.07,blush,76);
  }
  // Fine upward curls taper away from the denser knots of light.
  for(const [reach,p,base] of twigs){
    const a=p-turn, strength=ease(.58,1,build)*(.51+.29*sin(a));
    if(!strength)continue;
    for(let j=0;j<3;j++){
      const pts=[];
      for(let k=0;k<=10;k++){
        const v=k*.1,u=a+.13*(1-v)+j*.031,r=reach*(.57+.51*v-.021*j);
        pts.push([cos(u)*r,base-3-(1-v)**1.55*23-v**6*(10+4*sin(p*8+j))+j*1.5+sin(u)*r*.094]);
      }
      path(pts,'#ffe5e5',.77,strength*(.73-j*.17));
      if(j===0)star(...pts[10],4+3*cos(p*3+t),strength*.68);
    }
  }
  for(const [X,Z,Y,p] of lights){
    const x=X*c+Z*s,z=Z*c-X*s,y=Y+z*.094;
    const a=ease(.45,.99,build)*clamp(.6+z*.005),k=(.5+.5*sin(p*8+t*3))**8;
    glow(x,y,35,a*(.22+k*.39));glow(x,y,9,a*.59,pearl);
    star(x,y,5+18*k,a);
  }
  for(const [X,Z,Y,p] of gems){
    const x=X*c+Z*s,z=Z*c-X*s,y=Y+z*.094;
    const a=ease(13+p*2,15.6+p*2,t)*ease(-50,18,z);
    if(!a)continue;
    ctx.save();ctx.translate(x,y);ctx.scale(a*.9,a*.9);ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=.81;ctx.fillStyle='#f3bc81';ctx.fillRect(-2,-10,4,5);
    if(p<.21){
      ctx.rotate(.14*sin(t+p*8));ctx.fillStyle='#c53f50';ctx.fillRect(-8,-7,16,14);
      ctx.fillStyle='#ffd79d';ctx.fillRect(-8,-4,16,2);ctx.fillRect(-2,-7,4,14);
    }else{
      const g=ctx.createRadialGradient(-3,-4,.3,0,0,8);
      const colors=p<.82?['#fff9df','#fa7885','#ad1539','#690e2b','#ff909d']:['#fff','#fffaa9','#e99b4c','#ab5636','#fff3c7'];
      colors.forEach((v,i)=>g.addColorStop(i/4,v));
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,7.7,0,TAU);ctx.fill();
    }
    ctx.restore();glow(x,y,22,a*.23);glow(x-3,y-4,4,a,pearl);
  }
}

const dust=list(2200,()=>[rand()*TAU,rand(),rand(),rand()*TAU]);
function crown(t){
  if(t<11.2)return;
  const u=ease(11.2,14.2,t),b=ease(13.6,16.2,t),pulse=.5+.5*sin(t*2.75);
  for(let j=0;j<dust.length;j++){
    const [p,v,w,q]=dust[j];
    if(j<520){
      const r=18*(1-v)+3*w,a=TAU*v*1.45+t*1.9+p*.18;
      ctx.globalAlpha=u*(.25+.54*w);ctx.fillStyle='#ffd9e4';ctx.fillRect(r*sin(a),222-v*57+cos(a)*3,1,1);
    }else{
      const r=(j%4===0?sqrt(v):1-.12*v*v)*b*(2.26+.082*pulse);
      const x=16*sin(p)**3*r+cos(q+t)*w*3;
      const y=138-r*(13*cos(p)-5*cos(2*p)-2*cos(3*p)-cos(4*p))+sin(q+t)*w*3;
      ctx.globalAlpha=b*(.26+.23*cos(q+t*3));ctx.fillStyle='#ffc5d9';ctx.fillRect(x,y,w+ .42,w+.42);
      if(j%89===0)star(x,y,6,b*(.5+.5*sin(q+t*4)));
    }
  }
  const y=199-u*55;
  glow(0,y,78,u*(.34+pulse*.21));star(0,y,24+15*pulse,u*(1-b*.45));
  glow(0,y,42,exp(-((t-14.1)**2)/.29),pearl);
}
// Brush paths follow the centre of the Great Vibes strokes on a 320 x 80 card.
// Each new path lifts the pen. Use the original glyphs for the finished ink edges.
const strokes = [
  'M36 29 C49 26 34 53 24 40 C14 26 49 -2 52 18 Q53 27 41 52 C49 33 65 7 69 20 Q69 32 60 50 C69 34 83 14 88 19 C92 24 69 55 87 55',
  'M88 42 C103 39 99 26 89 40 C82 53 98 55 104 30 Q106 29 102 35 L109 35 C100 50 105 59 116 30 Q118 29 114 35 L121 35 C113 50 117 58 129 34 C117 54 128 56 139 34 C134 43 132 64 117 65 C109 65 113 56 121 55 C134 52 139 51 143 41',
  'M157 12 C152 43 187 39 188 23 C189 6 155 10 153 38 C151 58 177 60 185 41',
  'M201 21 L186 50 Q193 37 202 35 C190 56 202 54 209 30 Q211 29 207 35 L214 35 C205 51 209 56 221 34 Q212 52 221 49 L225 46',
  'M223 29 L224 28',
  'M224 47 C225 43 232 28 235 32 C226 29 240 50 228 49 C222 49 222 44 224 44 Q231 57 239 42 L247 25 Q231 55 244 49 L250 40',
  'M239 32 L249 32',
  'M254 34 L245 50 Q256 34 261 35 L254 50 Q265 34 270 35 C258 54 268 53 274 41',
  'M286 35 C281 28 269 45 273 49 Q277 53 286 37 C276 54 286 51 289 45',
  'M288 46 Q295 28 299 32 C289 29 303 50 292 49 C286 49 286 44 288 44 Q294 57 303 41'
].map(d=>{
  const curve=document.createElementNS('http://www.w3.org/2000/svg','path');
  curve.setAttribute('d',d);
  const length=curve.getTotalLength(), count=Math.ceil(length*2);
  return {length,points:list(count+1,i=>curve.getPointAtLength(i*length/count))};
});
const travel=strokes.reduce((sum,stroke)=>sum+stroke.length+5,0);
const writing=layer(960,240);
function greeting(t){
  const age=t-15.1, duration=4.8;
  if(age<=0)return;
  const ink=writing, finished=age>=duration;
  let remaining=travel*age/duration, tip=null;
  ink.save();
  ink.scale(3,3); ink.clearRect(0,0,320,80);
  if(!finished){
    ink.lineCap='round';ink.lineJoin='round';ink.lineWidth=6;
    for(const {points,length} of strokes){
      if(remaining<=0)break;
      const last=floor(clamp(remaining/length)*(points.length-1));
      ink.beginPath();
      for(let i=0;i<=last;i++)ink.lineTo(points[i].x,points[i].y);
      ink.stroke();
      tip=remaining<=length?points[last]:null;
      remaining-=length+5;
    }
    ink.globalCompositeOperation='source-in';
  }
  ink.font='48px Wish, cursive';ink.textAlign='center';ink.fillStyle='#ffe1e7';
  ink.fillText('Merry Christmas',160,50);
  ctx.save();ctx.translate(-160,587);ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';
  ctx.shadowColor='#fc7598';ctx.shadowBlur=6*unit*scale;
  ctx.drawImage(ink.canvas,0,0,320,80);
  ctx.globalCompositeOperation='lighter';ctx.shadowBlur=0;
  if(tip)star(tip.x,tip.y,7,.93);
  if(finished){
    // The moving highlight is confined to the lettering, with a softer outer halo.
    const phase=((age-duration)%3.25)/2.85;
    const x=-26+phase*374;
    if(phase<1){
      const light=ink.createLinearGradient(x-42,0,x+42,0);
      for(const [stop,a] of [[0,0],[.27,.32],[.5,1],[.73,.32],[1,0]])
        light.addColorStop(stop,'rgba(255,235,214,'+a+')');
      ink.globalCompositeOperation='source-in';
      ink.fillStyle=light;ink.fillRect(0,0,320,80);
      ctx.shadowColor='#ff9dba';
      for(const blur of [17,7,3]){
        ctx.shadowBlur=blur*unit*scale;ctx.drawImage(ink.canvas,0,0,320,80);
      }
      ctx.shadowBlur=0;
      glow(x,42,30,.28*ease(13,32,x)*ease(309,285,x),blush,22);
    }
  }
  ctx.restore();ink.restore();
}

function render(t){
  ctx.setTransform(unit,0,0,unit,canvas.width/2,0);
  sky(t);fireworks(t);
  ctx.save();
  ctx.translate(0,370);ctx.scale(scale,scale);ctx.translate(0,-370);
  const pull=ease(.73,4.28,t);
  ctx.save();ctx.translate(0,405+130*pull);ctx.scale(3.32-2.32*pull,3.32-2.32*pull);
  glow(0,22,118,.54,blush,22);gift(t);ctx.restore();
  rings(t);coil(t);tree(t);crown(t);
  greeting(t);
  ctx.restore();snow(t);
}

// A quiet music-box arrangement of Silent Night. Audio starts only after a gesture.
let audio, timer;
const sound=document.querySelector('#sound');
const tune=[67,0,69,67,0,64,0,0,0,67,0,69,67,0,64,0,0,0,74,0,74,0,71,0,0,0,0,72,0,72,0,67,0,0,0,0,69,0,69,72,0,71,69,0,67,0,69,67,64,0,0,0,0,0,69,0,69,72,0,71,69,0,67,0,69,67,64,0,0,0,0,0,74,0,74,77,0,74,71,0,72,0,0,0,76,0,0,0,0,0,72,0,67,64,0,67,65,0,62,60,0,0,0,0,0,0,0,0];
function bell(note,when,volume){
  for(const [mult,a] of [[1,1],[2,.31],[3.01,.09]]){
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.value=mult*440*2**((note-69)/12);
    gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(a*volume,when+.025);
    gain.gain.exponentialRampToValueAtTime(.0001,when+2.6/mult);
    osc.connect(gain).connect(audio.destination);osc.start(when);osc.stop(when+2.7);
  }
}
sound.onclick=async()=>{
  if(audio){clearInterval(timer);audio.close();audio=null;sound.setAttribute('aria-pressed','false');return;}
  audio=new AudioContext();sound.setAttribute('aria-pressed','true');
  audio.resume();let i=0,next=audio.currentTime;
  function schedule(){
    next=max(next,audio.currentTime);
    while(next<audio.currentTime+.4){
      if(tune[i])bell(tune[i]+12,next,.052);
      if(i%9===0)bell([48,48,43,48,41,48,41,48,43,48,48,48][i/9],next,.048);
      next+=.32;i=(i+1)%tune.length;
    }
  }
  schedule();timer=setInterval(schedule,175);
};
const openGift=document.querySelector('#openGift'), again=document.querySelector('#again');
let elapsed=0,last,animation;
function redraw(){resize();render(elapsed);}
new ResizeObserver(redraw).observe(canvas);
function tick(now){
  if(last!==undefined)elapsed+=(now-last)/1000;
  last=now;render(elapsed);animation=requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',()=>{last=undefined;});
openGift.onclick=()=>{
  if(openGift.hidden)return;
  openGift.hidden=true;again.hidden=false;
  animation=requestAnimationFrame(tick);
};
again.onclick=()=>{
  cancelAnimationFrame(animation);
  elapsed=0;last=undefined;bursts.length=0;nextFire=6;side=1;
  again.hidden=true;openGift.hidden=false;
  render(0);
};
canvas.onclick=e=>{
  if(openGift.hidden)fire((e.clientX/innerWidth-.5)*W,e.clientY/canvas.clientHeight*H,elapsed,min(105,W*.19));
};
// Keep the first frame still, even if the background finishes loading after a click.
render(0);
bg.decode().then(()=>render(elapsed),()=>{});
document.fonts.load('48px Wish').catch(()=>{});
