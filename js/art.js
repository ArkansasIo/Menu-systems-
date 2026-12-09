/* Lanterns of Aelmoor — pixel art: characters, monsters, bosses, backgrounds, props */
const VW=384,VH=216;
const cv=document.getElementById('c'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
function rng(s){s=s%2147483647||7;return()=>(s=(s*16807)%2147483647)/2147483647}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};

const PAL={
 hollow:{legs:'#2a2730',armor:'#4a4656',armorHi:'#5d5868',skin:'#8f897e',eye:'#ff3a3a',hunch:1,blade:11,bladeC:'#8a6a4a',hilt:'#5a4a3a',cape:'#3a3440',capeD:'#2a2430'},
 skel:{legs:'#d8d0bf',armor:'#c8c0ae',armorHi:'#ebe4d4',skin:'#e0d8c6',eye:'#ff3a3a',blade:12,bladeC:'#a8acb4',hilt:'#6a5a3a',belt:'#5a4a3a',shield:1,shieldC:'#5a4a3a'},
 archer:{legs:'#cfc8b8',armor:'#3a3344',armorHi:'#4a4256',skin:'#d8d0bf',eye:'#ff6a3a',hood:'#2e2838',weapon:'bow'},
 dknight:{legs:'#1e1e26',armor:'#2a2a34',armorHi:'#4a4a58',helm:'#24242c',eye:'#ff3a3a',horns:1,blade:14,bladeC:'#8a8e98',hilt:'#6a5a3a',cape:'#3a0e14',capeD:'#24080c',shield:1,shieldC:'#2a2a34'},
 demon:{legs:'#4a1010',armor:'#6a1a14',armorHi:'#9a2a1a',skin:'#8a2018',eye:'#ffd040',horns:1,hunch:1,blade:8,bladeC:'#ff8a3a',hilt:'#4a1010',claws:1},
 warden:{sc:1.75,cape:'#1e1a22',capeD:'#121015',legs:'#3a3640',armor:'#5a5560',armorHi:'#7d7884',helm:'#4a4650',eye:'#ffb050',horns:1,blade:24,bw:3,bladeC:'#8d8f99',hilt:'#7a5a2a',glow:'#ff8a3a',boot:'#1c1a20'},
 lich:{sc:1.8,robe:'#1a1024',robeHi:'#3a2050',armor:'#2a1a3a',armorHi:'#c9a24a',skin:'#d8d0c0',eye:'#c07aff',crown:1,blade:26,bw:1,bladeC:'#3a2a20',glow:'#c07aff',staff:1,float:1},
 angel:{sc:1.85,cape:'#e8e0d0',capeD:'#b8ac98',legs:'#c8bca8',armor:'#d8ccb4',armorHi:'#f0d890',helm:'#d8ccb4',eye:'#fff2c0',halo:1,wings:'#f0ece0',blade:24,bw:3,bladeC:'#f0e8d0',glow:'#ffe08a',hilt:'#e8c46a'},
 demonlord:{sc:2,cape:'#2a0808',capeD:'#180404',legs:'#3a0c0c',armor:'#5a1410',armorHi:'#c04a20',helm:'#4a1010',eye:'#ffd040',horns:1,wings:'#4a0e10',blade:26,bw:3,bladeC:'#3a2a2a',glow:'#ff5a2a',hilt:'#c9a24a'}};

/* generic humanoid; origin at feet, faces right before flip */
function hum(x,y,face,o,p){g.save();g.translate(Math.round(x),Math.round(y));const sc=o.sc||1;g.scale(face*sc,sc);
 const F=p.flash,c=v=>F?'#ffffff':v,b=Math.round(p.bob||0)+(o.float?Math.round(Math.sin((p.t||0)*.06)*2)-3:0),hx=o.hunch||0,l=Math.round(p.leg||0),T=p.t||0;
 if(o.halo){g.strokeStyle=F?'#fff':'#ffe08a';g.lineWidth=1;g.beginPath();g.ellipse(1+hx,-29+b,5,2,0,0,7);g.stroke()}
 if(o.wings){const fl=Math.sin(T*.08)*2+(p.wf||0);g.fillStyle=c(o.wings);for(let i=0;i<9;i++){g.fillRect(-4-i-Math.round(fl*i/9),-20+b-i+Math.round(i*i*.08),3,5+i)}g.fillStyle=c('rgba(0,0,0,.25)');for(let i=2;i<9;i+=2)g.fillRect(-4-i-Math.round(fl*i/9),-16+b-i+Math.round(i*i*.08),1,4+i)}
 if(o.cape)for(let i=0;i<15;i++){const w=3+(i*.45|0),sx=-2-Math.round((p.cape||0)*i/14)-w+hx;if(i>10&&(i+((T/6)|0)+(sx&1))%3===0)continue;g.fillStyle=c(i%4===0?o.capeD:o.cape);g.fillRect(sx,-19+i+b,w+2,1)}
 if(o.robe){g.fillStyle=c(o.robe);for(let i=0;i<12;i++){const w=7+(i*.5|0);g.fillRect(-3-(i*.25|0)+hx,-10+b+i,w,1)}g.fillStyle=c(o.robeHi);g.fillRect(0+hx,-10+b,1,12);if(o.float){for(let i=0;i<4;i++){g.fillStyle=`rgba(176,122,255,${.4-i*.1})`;g.fillRect(-4+hx+Math.round(Math.sin(T*.2+i)*2),2+b+i*2,9,1)}}}
 else{g.fillStyle=c(o.legs);g.fillRect(-3-l,-8,3,8);g.fillRect(l,-8,3,8);g.fillStyle=c(o.boot||'#17151c');g.fillRect(-3-l,-2,4,2);g.fillRect(l,-2,4,2)}
 if(o.shield&&!p.bash){g.fillStyle=c(o.shieldC||o.armorHi);g.fillRect(-6+hx,-17+b,4,9);g.fillStyle=c(o.armor);g.fillRect(-5+hx,-15+b,2,5)}
 g.fillStyle=c(o.armor);g.fillRect(-3+hx,-18+b,7,10);g.fillStyle=c(o.armorHi);g.fillRect(-2+hx,-17+b,2,7);g.fillRect(1+hx,-18+b,4,3);
 g.fillStyle=c(o.belt||'#3e2c1c');g.fillRect(-3+hx,-10+b,7,2);g.fillStyle=c('#c9a24a');g.fillRect(1+hx,-10+b,1,1);
 if(o.helm){g.fillStyle=c(o.helm);g.fillRect(-2+hx,-25+b,7,7);g.fillStyle=o.eye||'#111';g.fillRect(2+hx,-22+b,3,1);if(o.horns){g.fillStyle=c(o.helm);g.fillRect(-3+hx,-28+b,2,4);g.fillRect(4+hx,-28+b,2,4);g.fillRect(-4+hx,-30+b,1,3);g.fillRect(5+hx,-30+b,1,3)}}
 else{g.fillStyle=c(o.skin||'#d9c3a5');g.fillRect(-1+hx,-24+b,5,6);g.fillStyle=o.eye||'#2a2026';g.fillRect(3+hx,-22+b,1,1);
  if(o.hair){g.fillStyle=c(o.hair);g.fillRect(-2+hx,-25+b,6,2);g.fillRect(-2+hx,-24+b,2,5);for(let i=0;i<8;i++)g.fillRect(-3-i*.6-Math.round((p.cape||0)*.35*i/8)+hx|0,-23+b+i,2,1)}
  if(o.hood){g.fillStyle=c(o.hood);g.fillRect(-2+hx,-26+b,7,3);g.fillRect(-2+hx,-24+b,2,6)}
  if(o.horns){g.fillStyle=c('#2a0a08');g.fillRect(-2+hx,-27+b,2,3);g.fillRect(3+hx,-27+b,2,3)}}
 if(o.crown){g.fillStyle=c('#c9a24a');g.fillRect(-2+hx,-26+b,7,1);for(let i=0;i<4;i++)g.fillRect(-2+hx+i*2,-28+b,1,2)}
 if(o.lantern){const lx=-5+hx,ly=-9+b+Math.round(Math.sin(T*.12));g.fillStyle=c('#8a6a32');g.fillRect(lx-1,ly,3,4);g.fillStyle=c('#ffd27a');g.fillRect(lx,ly+1,1,2);p.lp=[x+face*lx*sc,y+(ly+2)*sc]}
 if(o.blade===0){}else if(o.weapon==='bow'){g.fillStyle=c(o.bowC||'#6a4a2a');const dr=p.draw||0;for(let i=-6;i<=6;i++)g.fillRect(5+Math.round(2.4*Math.cos(i/6*1.2)),-15+b+i,1,1);g.fillStyle=c('#cfc8b8');g.fillRect(5-Math.round(dr*4),-21+b,1,12);g.fillStyle=c(o.skin||'#d8c0a8');g.fillRect(2+hx,-16+b,4,2)}
 else{g.save();g.translate(2+hx,-16+b);g.rotate(p.arm==null?1.05:p.arm);g.fillStyle=c(o.armor);g.fillRect(0,-1,5,2);
  const L=o.blade||13,W=o.bw||1;
  if(o.staff){g.fillStyle=c(o.bladeC);g.fillRect(-6,-1,L+6,1);g.fillStyle=c(o.glow);g.fillRect(L-1,-2,3,3);g.fillStyle='#fff';g.fillRect(L,-1,1,1)}
  else if(o.scythe){g.fillStyle=c(o.bladeC);g.fillRect(-4,-1,L+4,1);g.fillStyle=c('#c8ccd4');for(let i=0;i<9;i++)g.fillRect(L-i*.6|0,-1-i,2,1);g.fillStyle=c(o.glow);g.fillRect(L-5,-9,1,2)}
  else if(o.claws){g.fillStyle=c(o.bladeC);g.fillRect(5,-1,4,1);g.fillRect(5,1,4,1);g.fillRect(6,-2,3,1)}
  else{g.fillStyle=c(o.hilt||'#c9a24a');g.fillRect(5,-2,1,4);g.fillStyle=c(o.bladeC||'#cfd3dc');g.fillRect(6,-(W>>1),L,W);if(o.glow){g.fillStyle=c(p.hot||o.glow);g.fillRect(6,-(W>>1),L,1)}g.fillStyle=c('#ffffff');g.fillRect(6+L-2,-(W>>1),2,1)}
  g.restore();
  if(o.dual){g.save();g.translate(-2+hx,-15+b);g.rotate((p.arm2==null?1.3:p.arm2));g.fillStyle=c(o.bladeC);g.fillRect(4,0,L,1);g.restore()}}
 g.restore()}

function wolf(x,y,f,o,p){g.save();g.translate(Math.round(x),Math.round(y));const s=o.big?1.35:1;g.scale(f*s,s);const c=v=>p.flash?'#fff':v,T=p.t||0,run=p.run?Math.sin(T*.4)*2:0,cr=p.crouch?2:0;
 const fur=o.big?'#2a2018':'#24222a',hi=o.big?'#4a3a28':'#3a3844';
 R(-8,-9+cr,14,5,c(fur));R(-6,-10+cr,10,2,c(hi));R(4,-11+cr,6,5,c(fur));R(9,-9+cr,3,2,c(fur));R(5,-13+cr,2,2,c(fur));R(7,-10+cr,1,1,o.big?'#ff8a2a':'#ff3a3a');
 R(-10,-10+cr,3,2,c(fur));R(-12,-12+cr,2,2,c(fur));
 R(-7+Math.round(run),-4,2,4,c(fur));R(-4-Math.round(run),-4,2,4,c(fur));R(2+Math.round(run),-4,2,4,c(fur));R(4-Math.round(run),-4,2,4,c(fur));
 if(o.big){R(-6,-12+cr,1,2,c('#c9a24a'));R(-2,-12+cr,1,2,c('#c9a24a'))}g.restore()}
function spider(x,y,f,s,p,col){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f*s,s);const c=v=>p.flash?'#fff':v,T=p.t||0;
 for(let i=0;i<4;i++){const ph=Math.sin(T*.3+i*1.6)*1.5;R(-6+i*3,-6,1,1,c('#2a1a2a'));R(-8+i*3+ph|0,-4,1,4,c('#2a1a2a'));R(-5+i*3-ph|0,-4,1,4,c('#3a2438'))}
 R(-7,-8,8,5,c('#2a1a30'));R(-6,-9,6,2,c(col||'#5a2a6a'));R(1,-7,5,4,c('#3a2240'));R(5,-6,1,1,'#ff3a3a');R(4,-7,1,1,'#ff3a3a');g.restore()}
function ghost(x,y,f,p){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f,1);const T=p.t||0,a=p.flash?1:.55+.2*Math.sin(T*.1);g.globalAlpha=a;
 R(-4,-16,8,8,'#b090ff');R(-3,-17,6,1,'#d0b8ff');for(let i=0;i<8;i++)R(-4+Math.round(Math.sin(T*.15+i)*1)-i*.3|0,-8+i,8-i,1,'#8a6ad8');R(1,-14,2,2,'#2a1040');R(-2,-14,2,2,'#2a1040');R(4,-11,3,1,'#b090ff');g.globalAlpha=1;g.restore()}
function blob(x,y,f,p){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f,1);const T=p.t||0,c=v=>p.flash?'#fff':v;
 R(-6,-10,12,10,c('#24103a'));R(-5,-12,10,2,c('#3a1a5a'));for(let i=0;i<5;i++){const a=T*.08+i*1.3;R(Math.round(Math.cos(a)*8),-6+Math.round(Math.sin(a)*5),2,2,c('#7a3ad0'))}R(2,-8,2,2,'#e0b0ff');R(-2,-8,1,1,'#e0b0ff');g.restore()}
function bat(x,y,f,p,col){const w=Math.sin((p.t||0)*.5)>0;g.save();g.translate(Math.round(x),Math.round(y-3));const c=v=>p.flash?'#fff':v;R(-2,-2,4,4,c('#2a1420'));g.fillStyle=c(col||'#6a1a26');if(w){g.fillRect(-7,-4,5,2);g.fillRect(2,-4,5,2);g.fillRect(-9,-6,2,2);g.fillRect(7,-6,2,2)}else{g.fillRect(-7,0,5,2);g.fillRect(2,0,5,2);g.fillRect(-9,2,2,2);g.fillRect(7,2,2,2)}R(f>0?0:-1,-1,1,1,'#ff4a4a');g.restore()}
function imp(x,y,f,p){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f,1);const T=p.t||0,c=v=>p.flash?'#fff':v,w=Math.sin(T*.4)*2;
 R(-6,-10+w|0,4,2,c('#5a1010'));R(-8,-12+w|0,3,2,c('#5a1010'));R(-2,-10,5,7,c('#8a2018'));R(-1,-13,4,3,c('#8a2018'));R(-1,-15,1,2,c('#2a0a08'));R(2,-15,1,2,c('#2a0a08'));R(2,-12,1,1,'#ffd040');R(0,-3,1,2,c('#5a1010'));R(2,-3,1,2,c('#5a1010'));g.restore()}
function drake(x,y,f,p){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f,1);const T=p.t||0,c=v=>p.flash?'#fff':v,w=Math.round(Math.sin(T*.25)*3);
 R(-8,-7,14,5,c('#1e1028'));R(5,-9,6,4,c('#2a1438'));R(10,-8,2,2,c('#2a1438'));R(8,-8,1,1,'#ff3a6a');R(-14,-6,7,2,c('#1e1028'));
 g.fillStyle=c('#3a1a50');for(let i=0;i<7;i++)g.fillRect(-4+i,-8-i+w*(i/7)|0,2,1+i);g.fillStyle=c('#6a1a30');for(let i=0;i<5;i++)g.fillRect(-3+i,-6-i+w*(i/7)|0,1,i);g.restore()}
function golem(x,y,f,s,p,crys){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f*s,s);const c=v=>p.flash?'#fff':v,b=Math.round(p.bob||0),T=p.t||0,arm=p.arm==null?0:p.arm,l=Math.round(p.leg||0);
 const st='#3a3440',hi='#5a5466',cr=crys||'#9a6aff';
 R(-6-l,-8,5,8,c(st));R(1+l,-8,5,8,c(st));R(-8,-22+b,16,15,c(st));R(-7,-21+b,5,12,c(hi));R(-4,-27+b,8,6,c(st));R(1,-25+b,3,1,'#ffb050');
 R(-6,-26+b,2,3,c(cr));R(3,-29+b,2,4,c(cr));R(-9,-24+b,2,5,c(cr));R(7,-20+b,2,4,c(cr));R(-2,-18+b,4,4,c(cr));
 g.save();g.translate(7,-19+b);g.rotate(arm);R(0,-3,4,13,c(st));R(-1,9,6,5,c(hi));R(1,1,1,3,c(cr));g.restore();
 g.save();g.translate(-8,-19+b);g.rotate(-arm*.4);R(-4,-3,4,12,c(st));R(-5,8,6,5,c(hi));g.restore();
 if(T%40<20){g.fillStyle='rgba(176,122,255,.25)';g.fillRect(-2,-18+b,4,4)}g.restore()}
function spiderQueen(x,y,f,p){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f*1.6,1.6);const c=v=>p.flash?'#fff':v,T=p.t||0;
 for(let i=0;i<4;i++){const ph=Math.sin(T*.25+i*1.5)*2;g.fillStyle=c('#3a0a14');g.fillRect(-10+i*4,-10,1,2);g.fillRect(-13+i*4+ph|0,-8,1,8);g.fillRect(-12+i*4+ph|0,-9,3,1);g.fillStyle=c('#5a1420');g.fillRect(-8+i*4-ph|0,-8,1,8)}
 R(-13,-15,13,8,c('#2a0610'));R(-12,-16,10,2,c('#7a1424'));R(-9,-13,3,2,'#ff3a4a');
 hum(1/1.6,-9,1,{legs:'#2a0610',armor:'#7a1424',armorHi:'#c9a24a',skin:'#c86a6a',hair:'#1a0408',crown:1,eye:'#ffd040',blade:8,bladeC:'#ff6a6a',claws:1,wings:'#5a0e18'},{...p,leg:0});g.restore()}
function dragon(x,y,f,p){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f,1);const c=v=>p.flash?'#fff':v,T=p.t||0,b=Math.round(p.bob||0),wf=Math.round(Math.sin(T*.07)*4+(p.wf||0)),nk=p.neck||0,mo=p.mouth||0;
 const sc='#1e1028',hi='#3a1a50',gl='#b07aff';
 g.fillStyle=c(hi);for(let i=0;i<22;i++)g.fillRect(-16+i,-30+b-i-wf*(i/22)|0,2,6+i);g.fillStyle=c('#5a1a40');for(let i=4;i<22;i+=4)g.fillRect(-16+i,-26+b-i-wf*(i/22)|0,1,4+i);
 for(let i=0;i<20;i++)R(-40+i*1.4|0,-14+b+Math.round(Math.sin(T*.05+i*.4)*2)+Math.round(i*.2),3,4-(i/7|0),c(sc));
 R(-20,-26+b,34,16,c(sc));R(-18,-27+b,28,3,c(hi));for(let i=0;i<6;i++)R(-16+i*5,-30+b,2,3,c(gl));
 R(-16,-10,5,10,c(sc));R(-4,-10,5,10,c(sc));R(6,-10,5,10,c(sc));R(-18,-2,8,2,c(hi));R(4,-2,9,2,c(hi));
 g.save();g.translate(12,-22+b);g.rotate(-.4+nk);R(0,-4,14,7,c(sc));R(2,-5,10,2,c(hi));g.translate(14,0);g.rotate(.3-nk*.5);R(0,-5,12,8,c(sc));R(10,-2,4,4+mo,c(sc));R(4,-3,2,2,'#ff3aff');R(0,-8,2,4,c(gl));R(4,-9,2,4,c(gl));if(mo>1){R(10,2,6,mo,'#2a0a3a');R(11,2,1,mo,'#e0b0ff')}g.restore();
 g.fillStyle=c(hi);for(let i=0;i<18;i++)g.fillRect(-4+i,-30+b-i-wf*(i/18)*1.3|0,2,5+i*.8|0);g.restore()}

/* backgrounds per zone */
function buildZone(z){const Z=ZONES[z],r=rng(z*97+5);
 const [sky,sk]=mk(VW,VH);const gr=sk.createLinearGradient(0,0,0,VH);Z.sky.forEach((c,i)=>gr.addColorStop(i/(Z.sky.length-1),c));sk.fillStyle=gr;sk.fillRect(0,0,VW,VH);
 if(!Z.cave)for(let i=0;i<70;i++){sk.fillStyle=`rgba(230,220,255,${.2+r()*.5})`;sk.fillRect(r()*VW|0,r()*110|0,1,1)}
 if(Z.moon){const mg=sk.createRadialGradient(330,44,8,330,44,60);mg.addColorStop(0,Z.moon+'66');mg.addColorStop(1,Z.moon+'00');sk.fillStyle=mg;sk.fillRect(250,0,134,120);sk.strokeStyle=Z.moon;sk.lineWidth=1.5;sk.beginPath();sk.arc(330,44,22,0,7);sk.stroke()}
 let tree=null;if(Z.tree){const [t,tr]=mk(300,200);tr.strokeStyle='rgba(255,214,130,.9)';tr.shadowColor='#ffbf55';tr.shadowBlur=6;tr.lineCap='round';const q=rng(42);
  const br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;tr.lineWidth=w;tr.beginPath();tr.moveTo(x,y);tr.lineTo(x2,y2);tr.stroke();if(d>0){const n=2+(q()<.4);for(let i=0;i<n;i++)br(x2,y2,a+(q()-.5)*1.3,l*(.68+q()*.12),w*.68,d-1)}else if(q()<.5){tr.lineWidth=.5;tr.beginPath();tr.moveTo(x2,y2);tr.lineTo(x2,y2+10+q()*30);tr.stroke()}};
  br(150,200,-Math.PI/2,46,7,7);br(150,190,-Math.PI/2-.9,30,4,5);br(150,190,-Math.PI/2+.9,30,4,5);tree=t}
 const far=layer(Z.farT,Z.far,r,140),mid=layer(Z.midT,Z.mid,r,168);
 let paint=null;if(Z.paint){paint=new Image();paint.src=Z.paint}
 const [stone,st]=mk(64,64);st.fillStyle='#352f3e';st.fillRect(0,0,64,64);for(let row=0;row<8;row++){const off=row%2?5:0;for(let col=-1;col<6;col++){const bx=col*12+off,by=row*8;st.fillStyle=['#3c3546','#332d3c','#403a4b'][r()*3|0];st.fillRect(bx+1,by+1,10,6);st.fillStyle='#4a4455';st.fillRect(bx+1,by+1,10,1)}}st.fillStyle='#211c27';for(let row=0;row<8;row++)st.fillRect(0,row*8,64,1);
 st.globalCompositeOperation='multiply';st.fillStyle=Z.ground;st.globalAlpha=.55;st.fillRect(0,0,64,64);
 return{sky,tree,far,mid,paint,pat:g.createPattern(stone,'repeat')}}
function layer(type,col,r,base){const [c,x]=mk(768,VH);const hi=shade(col,18);x.fillStyle=col;
 const hill=(amp,f)=>{x.beginPath();x.moveTo(0,VH);for(let i=0;i<=768;i+=4)x.lineTo(i,base+Math.sin(i*f)*amp+Math.sin(i*f*3.1)*amp*.4);x.lineTo(768,VH);x.fill()};
 if(type==='castle'){hill(10,.012);for(const cx of [70,300,510,690]){const b=base+Math.sin(cx*.012)*10;x.fillRect(cx-40,b-24,80,26);for(let t=0;t<6;t++){const tx=cx-36+r()*72|0,th=20+r()*42|0,tw=4+r()*6|0;x.fillRect(tx,b-th,tw,th);x.beginPath();x.moveTo(tx-1,b-th);x.lineTo(tx+tw/2,b-th-8-r()*8);x.lineTo(tx+tw+1,b-th);x.fill();if(r()<.7){x.fillStyle='#e0b060';x.fillRect(tx+1,b-th+6,1,1);x.fillStyle=col}}}}
 else if(type==='trees'){hill(6,.02);for(let i=0;i<14;i++){const tx=r()*768|0,h=40+r()*50|0;x.fillRect(tx,base-h,4,h);for(let k=0;k<30;k++)x.fillRect(tx-14+r()*30|0,base-h-8+r()*22|0,5,4)}}
 else if(type==='crystals'){hill(14,.015);for(let i=0;i<26;i++){const tx=r()*768|0,h=16+r()*50|0,w=4+r()*8|0;x.beginPath();x.moveTo(tx,base+8);x.lineTo(tx+w/2,base-h);x.lineTo(tx+w,base+8);x.fill();x.fillStyle=`rgba(150,120,255,${.25+r()*.3})`;x.fillRect(tx+w/2|0,base-h+4,1,h-6);x.fillStyle=col}x.fillStyle=col;for(let i=0;i<20;i++){const tx=r()*768|0,h=10+r()*30|0;x.beginPath();x.moveTo(tx,0);x.lineTo(tx+4,h);x.lineTo(tx+8,0);x.fill()}}
 else if(type==='spires'){hill(6,.01);for(let i=0;i<9;i++){const tx=40+i*85+r()*20|0,h=50+r()*60|0;x.fillRect(tx,base-h,14,h);x.beginPath();x.moveTo(tx-2,base-h);x.lineTo(tx+7,base-h-26);x.lineTo(tx+16,base-h);x.fill();x.fillStyle='#ffd88a';x.fillRect(tx+6,base-h+10,2,4);x.fillStyle=col}}
 else if(type==='float'){for(let i=0;i<10;i++){const tx=r()*740|0,ty=60+r()*90|0,w=30+r()*50|0;x.fillRect(tx,ty,w,6);for(let k=0;k<w;k+=4)x.fillRect(tx+k,ty+6,4,4+r()*14|0);x.fillStyle='rgba(176,122,255,.35)';x.fillRect(tx,ty,w,1);x.fillStyle=col}hill(18,.01)}
 else if(type==='aqueduct'){hill(6,.02);x.fillStyle=hi;x.fillRect(20,base-50,360,6);for(let p=20;p<=380;p+=40)x.fillRect(p,base-44,8,52);x.fillStyle=col;for(let p=28;p<380;p+=40){x.beginPath();x.arc(p+16,base-32,16,Math.PI,0);x.lineTo(p+32,base+8);x.lineTo(p,base+8);x.fill()}pines(x,r,col,base,20)}
 else if(type==='graves'){hill(5,.02);x.fillStyle=hi;for(let i=0;i<60;i++){const tx=r()*768|0,h=5+r()*8|0;if(r()<.3){x.fillRect(tx,base-h-4,2,h+4);x.fillRect(tx-2,base-h-1,6,2)}else{x.fillRect(tx,base-h,5,h);x.fillRect(tx+1,base-h-1,3,1)}}x.fillStyle=col;for(let i=0;i<768;i+=3)x.fillRect(i,base-12,1,10);x.fillRect(0,base-10,768,1);pines(x,r,shade(col,-8),base,8)}
 else if(type==='walls'){hill(4,.01);x.fillStyle=hi;x.fillRect(0,base-60,768,60);for(let i=0;i<768;i+=12)x.fillRect(i,base-66,7,6);for(let i=0;i<14;i++){const tx=r()*768|0;x.fillRect(tx,base-100,24,100);for(let k=0;k<24;k+=8)x.fillRect(tx+k,base-106,5,6);x.fillStyle='#ff9a4a';x.fillRect(tx+10,base-80,3,5);x.fillStyle=hi}}
 else if(type==='pillars'){hill(4,.01);x.fillStyle=hi;x.fillRect(0,base-74,768,6);for(let i=0;i<768;i+=48){x.fillRect(i+4,base-68,10,76);x.fillRect(i+2,base-70,14,3)}}
 else if(type==='rocks'){hill(16,.018);for(let i=0;i<18;i++){const tx=r()*768|0,h=20+r()*50|0;x.beginPath();x.moveTo(tx,base+10);x.lineTo(tx+6,base-h);x.lineTo(tx+14,base-h+10);x.lineTo(tx+20,base+10);x.fill()}}
 return c}
function pines(x,r,col,base,n){x.fillStyle=shade(col,-10);for(let i=0;i<n;i++){const px=r()*768|0,h=16+r()*28|0;for(let k=0;k<h;k+=3){const w=Math.max(1,(h-k)*.35|0);x.fillRect(px-w,base-k,w*2+1,3)}}}
function shade(hex,a){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,v+a));return '#'+[f(n>>16),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}

/* world props */
function prop(d,x,y,fr){
 if(d==='tree'){R(x-2,y-40,5,40,'#2a1c1c');R(x-8,y-34,8,2,'#2a1c1c');R(x+2,y-30,9,2,'#2a1c1c');const r=rng(x);for(let i=0;i<26;i++){const a=r()*6.28,rr=r()*18;g.fillStyle=['#8e1f24','#b02a2a','#5a1218','#a32428'][r()*4|0];g.fillRect(x+Math.cos(a)*rr*1.4|0,y-44+Math.sin(a)*rr*.8|0,4,3)}}
 else if(d==='arch'){R(x-30,y-62,10,62,'#3e3848');R(x+20,y-50,10,50,'#3e3848');R(x-30,y-66,40,6,'#3e3848');R(x-30,y-66,14,2,'#2a3a22')}
 else if(d==='pillar'){R(x-5,y-34,10,34,'#3e3848');R(x-7,y-4,14,4,'#3e3848');R(x-5,y-34,3,34,'#4c4656');R(x-5,y-35,6,2,'#2a3a22')}
 else if(d==='banner'){R(x,y-58,2,58,'#2e2a34');R(x-8,y-58,18,2,'#2e2a34');const sw=Math.round(Math.sin(fr*.04+x));R(x-7,y-56,14,24,'#7a1a22');R(x-7+sw,y-32,5,4,'#7a1a22');R(x+2+sw,y-32,5,4,'#7a1a22');R(x-1,y-50,2,10,'#c9a24a');R(x-4,y-46,8,2,'#c9a24a')}
 else if(d==='statue'){R(x-8,y-8,16,8,'#4a4656');R(x-3,y-34,6,26,'#5a5666');R(x-2,y-40,4,6,'#5a5666');R(x-11,y-36,8,3,'#5a5666');R(x+3,y-36,8,3,'#5a5666');R(x-13,y-40,4,8,'#5a5666');R(x+9,y-40,4,8,'#5a5666');R(x-3,y-34,2,26,'#6a6676')}
 else if(d==='lamp'){R(x-1,y-30,2,30,'#2e2a34');R(x-3,y-36,6,7,'#8a6a32');R(x-2,y-35,4,5,'#ffc060')}
 else if(d==='grave'){R(x-4,y-11,8,11,'#4e4a58');R(x-3,y-12,6,1,'#5e5a68');R(x-2,y-8,4,1,'#3a3644');R(x-4,y-1,8,1,'#2a3a22')}
 else if(d==='cross'){R(x-1,y-18,3,18,'#4e4a58');R(x-5,y-14,11,3,'#4e4a58');R(x-3,y-15,7,1,'#5e5a68');R(x-2,y-16,5,5,'#4e4a58')}
 else if(d==='fence'){for(let i=-14;i<=14;i+=4){R(x+i,y-14,1,14,'#1e1c24');R(x+i,y-16,1,1,'#3a3644')}R(x-14,y-11,29,1,'#1e1c24');R(x-14,y-5,29,1,'#1e1c24')}
 else if(d==='brazier'){R(x-4,y-14,8,3,'#8a6a32');R(x-1,y-11,2,11,'#4a4455');R(x-4,y-2,8,2,'#4a4455');const h=3+Math.sin(fr*.3+x)*1.5;R(x-3,y-14-h|0,6,h|0,'#ff8a2a');R(x-1,y-16-h|0,2,3,'#ffe08a')}
 else if(d==='web'){g.strokeStyle='rgba(220,220,230,.35)';g.lineWidth=.5;g.beginPath();for(let i=0;i<6;i++){g.moveTo(x,y-40);g.lineTo(x+Math.cos(i)*16,y-40+Math.sin(i)*16)}for(let rr=4;rr<16;rr+=4){g.moveTo(x+rr,y-40);g.arc(x,y-40,rr,0,6.28)}g.stroke()}
 else if(d==='root'){for(let i=0;i<5;i++)R(x-20+i*8,y-30+i*5,6,30-i*5,'#2a1a16');R(x-14,y-24,1,18,'rgba(255,120,90,.35)')}
 else if(d==='rock'){R(x-9,y-8,18,8,'#3a3444');R(x-6,y-12,11,4,'#4a4454');R(x-5,y-11,4,2,'#5a5464')}
 else if(d==='crystal'){g.fillStyle='#6a4ad0';g.beginPath();g.moveTo(x-6,y);g.lineTo(x-2,y-22);g.lineTo(x+2,y);g.fill();g.fillStyle='#9a7aff';g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y-14);g.lineTo(x+7,y);g.fill();R(x-2,y-18,1,14,'#d0c0ff')}
 else if(d==='chain'){for(let i=0;i<14;i++)R(x+(i%2),y-80+i*4,2,3,'#2a2830')}
 else if(d==='house'){R(x-24,y-34,48,34,'#3a3040');R(x-24,y-34,48,2,'#4a4050');g.fillStyle='#2a1a1a';g.beginPath();g.moveTo(x-28,y-34);g.lineTo(x,y-54);g.lineTo(x+28,y-34);g.fill();R(x-5,y-16,10,16,'#2a1c14');R(x-16,y-26,7,7,'#ffc060');R(x+9,y-26,7,7,'#ffc060');R(x-13,y-26,1,7,'#3a3040');R(x+12,y-26,1,7,'#3a3040')}
 else if(d==='stall'){R(x-18,y-24,36,3,'#7a1a22');for(let i=0;i<6;i++)R(x-18+i*6,y-21,3,3,i%2?'#e8e0d0':'#7a1a22');R(x-16,y-21,2,21,'#3a2410');R(x+14,y-21,2,21,'#3a2410');R(x-16,y-10,32,3,'#5a3a20');R(x-10,y-13,4,3,'#c9a24a');R(x+2,y-13,5,3,'#6aa0ff')}
 else if(d==='well'){R(x-9,y-10,18,10,'#4a4455');R(x-9,y-11,18,2,'#5a5466');R(x-8,y-24,2,14,'#3a2410');R(x+6,y-24,2,14,'#3a2410');R(x-10,y-26,20,3,'#5a3a20');R(x,y-23,1,8,'#aaa')}
 else if(d==='gate'){R(x-40,y-80,12,80,'#3a3442');R(x+28,y-80,12,80,'#3a3442');R(x-40,y-90,80,10,'#3a3442');g.strokeStyle='#3a3442';g.lineWidth=6;g.beginPath();g.arc(x,y-80,34,Math.PI,0);g.stroke();for(let i=-26;i<=26;i+=6)R(x+i,y-78,1,78,'#22202a')}}
