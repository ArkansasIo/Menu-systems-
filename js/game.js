/* Lanterns of Aelmoor — engine: input, saves, items, combat, enemies, bosses, zones, windows */
{
const $=s=>document.querySelector(s);
const wrap=$('#wrap');
function resize(){const k=Math.min(innerWidth/VW,innerHeight/VH);wrap.style.width=VW*k+'px';wrap.style.height=VH*k+'px';wrap.style.setProperty('--k',k)}
resize();addEventListener('resize',resize);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let RUN=null,TZ=0,ALLIES=[];
const ARMS=['offhand','helm','shoulders','chest','hands','belt','legs','boots','ring','amulet'];function invCap(){return 48+8*((D&&D.bags)||0)}const randGear=()=>Math.random()<.18?'weapon':pick(ARMS);
const GS=Object.assign({snd:1,shake:1,mini:1,nums:1},store.get('aelmoor.game.v1',{}));

/* ================= save data ================= */
const slot=store.get('aelmoor.play',{slot:-1}).slot;
const SAVES=store.get('aelmoor.saves.v1',null);
const SV=(SAVES&&SAVES[slot])||{name:'Wanderer',o:0,lv:9,loc:'',time:0,saved:Date.now(),keep:5};
const CL=CLASSES[SV.o]||CLASSES[0];
let D=SV.g;
const sum=a=>a.reduce((x,y)=>x+y,0);
if(!D||D.v!==2){const old=D||{},st=CL.st.slice(),base=sum(st)-79;let extra=Math.max(0,(SV.lv||base)-base),i=0;const ord=[0,3,2,4,1,5,6,7];while(extra-->0){st[ord[i%8]]++;i++}
 D={v:2,st,zone:0,unl:old.boss?1:0,sh:{},lit:{},done:old.boss?[0]:[],inv:[],eq:{},gold:250,embers:old.embers||0,sp:2,skills:{},hot:[null,null,null,null,null],fl:3,flm:2,pouch:0,ng:0,drop:null,seen:{},uid:1,fin:0};
 SV.g=D;D.skills[CL.start]=1;const s0=SK.find(s=>s.id===CL.start);if(s0.t==='spell')D.hot[0]=s0.id;
 D.eq.weapon=genItem('weapon',0,0);D.eq.chest=genItem('chest',0,0);addItem(genUse('hp',2));addItem(genUse('bomb',3));addItem(genUse('mp',1))}
for(const [k,v] of Object.entries({tower:0,marks:0,dng:{},raid:{},trial:{},ach:{},title:null,party:[],hired:[],bounty:null,kills:0,quick:[null,null,null,null,null],story:{a:0,c:0,p:0},sq:{},wl:1,wlMax:1,found:0,prof:{},bags:0}))if(D[k]==null)D[k]=JSON.parse(JSON.stringify(v));
const wlH=()=>1+(D.wl-1)*.6,wlD=()=>1+(D.wl-1)*.35;
const ST=k=>D.st[STATS.findIndex(s=>s.k===k)];
const lvl=()=>clamp(sum(D.st)-79,1,LV_CAP);
const cost=()=>Math.round(60+SV.lv*12+SV.lv*SV.lv*.55);
const has=id=>!!D.skills[id];
const tier=()=>(RUN?RUN.tier:D.zone)+D.ng*7;
function aff(k){let s=0;for(const sl in D.eq){const it=D.eq[sl];if(it&&it.af)for(const a of it.af)if(a.k===k)s+=a.v}return s}
const maxHP=()=>Math.round((80+ST('vig')*10+SV.lv*1.5)*(1+aff('hp')/100));
const maxMP=()=>Math.round((30+ST('mind')*5+(has('a2')?20:0))*(CL.mpMul||1)*(1+aff('mp')/100));
const maxST=()=>Math.round(60+ST('end')*3);
const wAtk=()=>{const w=D.eq.weapon;return w?w.atk*(1+(w.up||0)*.08):6};
const power=()=>(wAtk()+ST(SCALE[CL.wpn])*1.1)*CL.mul*(1+aff('atk')/100+(has('f2')?.12:0))*(P&&P.buff>0?1.25:1);
const spellPow=p=>(12+(p===1||p===2?ST('fai'):ST('int'))*1.5+SV.lv*.15)*(CL.spMul||1)*(1+aff('spell')/100)*(P&&P.buff>0?1.25:1);
const defense=()=>{let d=CL.def+aff('def');for(const sl in D.eq){const it=D.eq[sl];if(it&&it.def)d+=it.def}return d};
const critC=()=>.05+(CL.crit||0)+ST('luk')*.0025+aff('crit')/100+(has('s4')?.12:0);
const steal=()=>(CL.steal||0)+aff('steal')/100+(has('s2')?.04:0);
const find=()=>(1+ST('luk')*.004+aff('find')/100)*(1+(D.wl-1)*.5);
SV.lv=lvl();
let tSave=performance.now();
function persist(){SV.lv=lvl();SV.loc=ZONES[D.zone].n;SV.time=(SV.time||0)+Math.floor((performance.now()-tSave)/1000);tSave=performance.now();SV.saved=Date.now();if(slot<0)return;const all=store.get('aelmoor.saves.v1',null)||[null,null,null];while(all.length<3)all.push(null);all[slot]=SV;store.set('aelmoor.saves.v1',all)}

/* ================= items ================= */
function rollR(t,bonus=0){const wb=1+(D.wl-1)*.35,w=[Math.max(10,60-t*5-(D.wl-1)*4),24,(9+t*1.2)*wb,(4+t*.9)*wb,(1+t*.5)*wb,(t>=3?(t-2)*.35:0)+(D.wl-1)*.25];let x=Math.random()*sum(w),r=0;while(r<5&&x>w[r]){x-=w[r];r++}r=Math.min(5,r+bonus);if(r>=5){const ch=.03+(D.wl-1)*.035+t*.005;while(r<18&&Math.random()<ch)r++}return r}
function genItem(kind,t,r){const it={id:D.uid++,kind,r,t};
 if(kind==='weapon'){it.wt=CL.wpn;it.atk=Math.round((10+t*7)*(1+r*.32));it.up=0;it.n=(r>5?RAR[r].n+' ':'')+WPN[CL.wpn].names[Math.min(r,5)]}
 else{it.slot=kind;it.n=(r>5?RAR[r].n+' ':'')+ARM[kind].n[Math.min(r,5)];if(ARM[kind].def)it.def=Math.round((3+t*2.4)*(1+r*.32)*ARM[kind].def)}
 const na=Math.min(8,[0,0,1,2,3,4][Math.min(r,5)]+Math.max(0,(r-5)>>1))+(kind==='ring'||kind==='amulet'?1:0),pool=AFFIX.slice();it.af=[];
 for(let i=0;i<na&&pool.length;i++){const a=pool.splice(Math.random()*pool.length|0,1)[0];it.af.push({k:a.k,v:Math.round((a.lo+Math.random()*(a.hi-a.lo))*(1+t*.12))})}
 return it}
function genUse(u,q=1){return{id:D.uid++,kind:'use',u,q,r:u==='bf'?2:u==='bomb'||u==='sp'?1:0}}
function genEtc(e,q=1){return{id:D.uid++,kind:'etc',e,q,r:ETC[e].v>=60?2:ETC[e].v>=18?1:0}}
function icon(it){if(it.kind==='weapon')return WPN[it.wt].ic(Math.min(it.r,5));if(it.kind==='use')return USE[it.u].ic(it.r);if(it.kind==='etc')return ETC[it.e].ic;if(it.kind==='key')return SIGILS[it.z];return ARM[it.slot].ic(Math.min(it.r,5))}
function iname(it){if(it.kind==='use')return USE[it.u].n;if(it.kind==='etc')return ETC[it.e].n;if(it.kind==='key')return `Sigil of ${BOSSES[ZONES[it.z].boss].n}`;return it.n+(it.up?` +${it.up}`:'')}
function ivalue(it){if(it.kind==='use')return USE[it.u].v;if(it.kind==='etc')return ETC[it.e].v;if(it.kind==='key')return 0;return Math.round((20+it.t*30)*(1+it.r*it.r*.8))}
function addItem(it){if(it.kind==='use'||it.kind==='etc'){const ex=D.inv.find(o=>o.kind===it.kind&&(it.kind==='use'?o.u===it.u:o.e===it.e));if(ex){ex.q+=it.q;return true}}if(D.inv.length>=invCap()){toast('Inventory full','#e07070');return false}D.inv.push(it);return true}
const EQS=[['weapon','Weapon'],['offhand','Off-hand'],['helm','Helm'],['shoulders','Shoulders'],['chest','Chest'],['hands','Gauntlets'],['belt','Belt'],['legs','Legs'],['boots','Boots'],['ring1','Ring'],['ring2','Ring'],['amulet','Amulet']];
function slotFor(it){if(it.kind==='weapon')return'weapon';if(it.slot==='ring')return D.eq.ring1&&!D.eq.ring2?'ring2':'ring1';return it.slot}
function equip(it){const s=slotFor(it);const old=D.eq[s];D.inv.splice(D.inv.indexOf(it),1);D.eq[s]=it;if(old)D.inv.push(old);P.hp=Math.min(P.hp,maxHP());P.mp=Math.min(P.mp,maxMP());S.equip()}
function unequip(s){if(!D.eq[s])return;if(D.inv.length>=invCap()){toast('Inventory full','#e07070');return}D.inv.push(D.eq[s]);delete D.eq[s];P.hp=Math.min(P.hp,maxHP());S.equip()}
function consume(it){if(!it||it.kind!=='use'||P.state==='dead')return false;const u=it.u;
 if(u==='hp'){P.hp=Math.min(maxHP(),P.hp+maxHP()*.4);burst(P.x,P.y-12,'#ff6a6a',14,1)}else if(u==='mp'){P.mp=Math.min(maxMP(),P.mp+maxMP()*.5);burst(P.x,P.y-12,'#6aa0ff',14,1)}
 else if(u==='sp')P.tonic=1800;else if(u==='bf'){P.buff=1800;burst(P.x,P.y-12,'#b07aff',14,1)}else if(u==='food')P.regen=600;else if(u==='oil')P.flask=Math.min(D.fl,P.flask+1);
 else if(u==='bomb'){PPR.push({k:'bomb',x:P.x+P.face*6,y:P.y-16,vx:P.face*2.6,vy:-3,g:.18,life:200,dmg:spellPow(1)*2.2,hit:new Set()})}
 S.heal();it.q--;if(it.q<=0)D.inv.splice(D.inv.indexOf(it),1);return true}
const pouchList=()=>{const q=(D.quick||[]).filter(Boolean).map(u=>D.inv.find(i=>i.kind==='use'&&i.u===u)).filter(Boolean);return q.length?q:D.inv.filter(i=>i.kind==='use')};

/* ================= audio ================= */
let AC=null,drG=null;
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const g1=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=300;g1.gain.value=GS.snd?.03:0;[55,55.4,82.4].forEach(fr=>{const o=AC.createOscillator();o.type=fr===82.4?'sine':'sawtooth';o.frequency.value=fr;o.connect(f);o.start()});f.connect(g1).connect(AC.destination);drG=g1}catch(e){AC=null}}
function tone(f1,f2,d,ty,v,dl=0){if(!AC||!GS.snd)return;const t=AC.currentTime+dl,o=AC.createOscillator(),n=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(v,t+.01);n.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(n).connect(AC.destination);o.start(t);o.stop(t+d+.05)}
let NB=null;function noise(d,fr,q,v,ty='bandpass'){if(!AC||!GS.snd)return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=AC.createBufferSource(),f=AC.createBiquadFilter(),n=AC.createGain(),t=AC.currentTime;s.buffer=NB;f.type=ty;f.frequency.value=fr;f.Q.value=q;n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(n).connect(AC.destination);s.start(t);s.stop(t+d)}
const S={swing(){noise(.12,1700,1.2,.18)},heavy(){noise(.22,900,1,.25)},hit(){tone(150,60,.14,'square',.09);noise(.08,700,.8,.25)},crit(){tone(900,300,.2,'square',.07);noise(.1,2000,.8,.2)},clang(){tone(1400,1300,.25,'triangle',.06);noise(.06,4000,2,.1)},hurt(){tone(220,80,.25,'sawtooth',.09)},roll(){noise(.16,380,.7,.15)},jump(){tone(300,520,.08,'square',.025)},heal(){tone(520,1040,.6,'sine',.06);tone(780,1560,.6,'sine',.04,.1)},coin(){tone(1600,2400,.08,'square',.03)},loot(r){[660,880,1100,1320].slice(0,1+Math.min(3,r)).forEach((f,i)=>tone(f,f*1.01,.5,'sine',.05,i*.07))},kill(){tone(500,1100,.45,'sine',.05)},died(){tone(110,55,2.6,'sawtooth',.1);tone(165,82,2.6,'sine',.08)},lit(){[523,659,784,1047].forEach((f,i)=>tone(f,f,1.6,'sine',.05,i*.12))},roar(){noise(1.3,180,.4,.5,'lowpass');tone(90,40,1.3,'sawtooth',.18)},slam(){noise(.5,140,.5,.55,'lowpass');tone(70,35,.5,'sine',.25)},bow(){noise(.07,3200,2,.08)},step(){noise(.04,250,1,.04)},magic(){tone(400,900,.3,'sine',.06)},bolt(){tone(1800,200,.3,'sawtooth',.05);noise(.3,3000,.6,.18)},equip(){noise(.1,1200,1,.12);tone(300,320,.1,'triangle',.05)},ui(){tone(1500,1150,.06,'sine',.04)}};

/* ================= input ================= */
const KM={ArrowLeft:'L',a:'L',A:'L',ArrowRight:'R',d:'R',D:'R',ArrowUp:'U',w:'U',W:'U',ArrowDown:'Dn',s:'Dn',S:'Dn',' ':'jump',j:'atk',J:'atk',z:'atk',Z:'atk',k:'heavy',K:'heavy',x:'heavy',X:'heavy',l:'roll',L:'roll',c:'roll',C:'roll',Shift:'roll',r:'heal',R:'heal',q:'heal',Q:'heal',t:'mana',T:'mana',e:'use',E:'use',f:'use',F:'use',Escape:'menu',p:'menu',P:'menu',Enter:'ok',1:'s1',2:'s2',3:'s3',4:'s4',5:'s5',g:'cast',G:'cast',Tab:'cyc',b:'pouch',B:'pouch',v:'pcyc',V:'pcyc',i:'inv',I:'inv',Backspace:'back',Delete:'alt'};
const INACTS=['L','R','U','Dn','jump','atk','heavy','roll','heal','mana','use','menu','ok','s1','s2','s3','s4','s5','cast','cyc','pouch','pcyc','inv','back','alt'];
const kb={},tc={},gp={},held={},prev={},pr={},latch={};
addEventListener('keydown',e=>{const a=KM[e.key];if(a){if(!e.repeat||['U','Dn','L','R'].includes(a))latch[a]=1;kb[a]=1;e.preventDefault();audio()}});
addEventListener('keyup',e=>{const a=KM[e.key];if(a)kb[a]=0});
addEventListener('blur',()=>{for(const k in kb)kb[k]=0});
cv.addEventListener('mousedown',e=>{audio();if(e.button===0){kb.atk=1;latch.atk=1}if(e.button===2){kb.heavy=1;latch.heavy=1}});
addEventListener('mouseup',()=>{kb.atk=0;kb.heavy=0});cv.addEventListener('contextmenu',e=>e.preventDefault());
document.querySelectorAll('.tb').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.setPointerCapture(e.pointerId);tc[b.dataset.a]=1;latch[b.dataset.a]=1;b.classList.add('dn')});const up=()=>{tc[b.dataset.a]=0;b.classList.remove('dn')};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)});
addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true});if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
function readInput(){for(const k in gp)gp[k]=0;const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=pads[0];
 if(p){const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed),ax=p.axes[0]||0,ay=p.axes[1]||0;gp.L=b(14)||ax<-.4;gp.R=b(15)||ax>.4;gp.U=b(12)||ay<-.6;gp.Dn=b(13)||ay>.6;gp.jump=b(0);gp.roll=b(1);gp.heal=b(2);gp.use=b(3);gp.cast=b(4);gp.atk=b(5);gp.cyc=b(6);gp.heavy=b(7);gp.mana=b(8);gp.menu=b(9);gp.pouch=b(10);gp.inv=b(11);if(gp.jump||gp.atk)audio()}
 for(const a of INACTS){held[a]=!!(kb[a]||tc[a]||gp[a]);pr[a]=(held[a]&&!prev[a])||!!latch[a];latch[a]=0;prev[a]=held[a]}}

/* ================= level ================= */
let LV=null,ART=null;
function genLevel(z){const r=rng(1000+z*7919),Z=ZONES[z],L=2400+z*110,SEG=[],SOL=[],deco=[],spawns=[],shr=[{x:150}],flats=[];let x=-60,y=170;
 const flat=(w,yy)=>{SEG.push([x,w,yy]);const s={x,w,y:yy};x+=w;flats.push(s);return s};
 flat(330,y);
 while(x<L-700){const k=r();
  if(k<.3)flat(140+r()*160|0,y);
  else if(k<.48){y=clamp(y+(r()<.5?-20:18),132,184);flat(120+r()*120|0,y)}
  else if(k<.62){x+=36+r()*12|0;flat(140+r()*100|0,y)}
  else if(k<.76){const s=flat(190+r()*70|0,y);s.plat={x:s.x+50+r()*50|0,y:y-40,w:70,h:6,plat:1};SOL.push(s.plat)}
  else if(k<.9){const s=flat(210,y);s.block={x:s.x+70,y:y-30,w:60,h:40};SOL.push(s.block)}
  else{SOL.push({x:x+30,y:y-4,w:30,h:6,plat:1});x+=90;flat(160,y)}
  if(shr.length<2&&x>L*.48){const s=flat(220,y);s.shrine=1;shr.push({x:s.x+110})}}
 if(y!==170){flat(80,y)}y=170;const pre=flat(280,y);pre.calm=1;const gateX=x-24,arenaL=x;flat(620,y).arena=1;const arenaR=x-24,endX=x+70;flat(340,y).calm=1;const W=x;
 SEG.forEach(([sx,w,t])=>SOL.push({x:sx,y:t,w,h:400,g:1}));SOL.push({x:-90,y:-400,w:30,h:800,wall:1},{x:W,y:-400,w:30,h:800,wall:1});
 const pool=Z.pool;flats.forEach(f=>{if(f.x<300||f.calm||f.arena||f.shrine)return;const n=Math.max(1,Math.round(f.w/150));for(let k=0;k<n;k++){const ty=pool[r()*pool.length|0],d=EN[ty];
  if(d.ai==='ranged'&&!d.crawl&&(f.plat||f.block)&&k===0){const b=f.plat||f.block;spawns.push([ty,b.x+b.w/2,b.y,0]);continue}
  spawns.push([ty,f.x+30+r()*(f.w-60),d.fly?f.y-46-r()*28:f.y,0])}});
 const cand=flats.filter(f=>f.x>400&&!f.calm&&!f.arena&&!f.shrine);if(cand.length){const a=cand[cand.length*.4|0],b=cand[cand.length-1];spawns.push([Z.elite,a.x+a.w/2,a.y,1]);if(b!==a)spawns.push([Z.elite,b.x+b.w/2,b.y,1])}
 for(let dx=0;dx<W;dx+=46+r()*70|0)deco.push([Z.deco[r()*Z.deco.length|0],dx]);deco.push(['gate',arenaL+310]);
 const msgs=[{x:420,t:pick(['Try rolling. The blade cannot follow you through the roll.','Rest at wayshrines. The dead will rise, but so will you.','Hidden treasure ahead. Look for the light of rare things.'])},{x:gateX-60,t:'Beware: great foe ahead. Rest, mend, and prepare.'}];
 return{SOL,shr,msgs,spawns,deco,gateX,arenaL,arenaR,endX,W}}
function topAt(x){let t=999;for(const s of LV.SOL)if(s.g&&x>=s.x&&x<=s.x+s.w&&s.y<t)t=s.y;return t}
const bossDone=()=>RUN?!!RUN.bossDead:D.done.includes(D.zone);
const GATE=()=>({x:LV.gateX,y:-300,w:6,h:470}),RWALL=()=>({x:LV.arenaR,y:-300,w:8,h:470});
function solids(){const s=LV.SOL.slice();if(!bossDone()&&!LV.arena)s.push(GATE(),RWALL());return s}
function groundUnder(x,y){return solids().some(s=>!s.wall&&x>=s.x&&x<=s.x+s.w&&s.y>=y-1&&s.y<=y+12)}

/* ================= state ================= */
let P,E=[],EPR=[],PPR=[],HZ=[],PHZ=[],WAVES=[],FIRE=[],PART=[],AMB=[],PICK=[],NUMS=[],boss=null,fight=false,mode='play',stop=0,shk=0,camX=0,camY=0,frame=0,helpT=600,bigT=0,areaT=0;
const SCD={};
function newPlayer(x){const h=maxHP();return{x,y:topAt(x),vx:0,vy:0,w:8,h:22,face:1,onG:true,hp:h,st:maxST(),stT:0,mp:maxMP(),flask:D.fl,mana:D.flm,state:'idle',t:0,inv:0,combo:0,buf:{},hitIds:new Set(),safe:{x,y:topAt(x)},lp:[x,0],sel:0,buff:0,tonic:0,regen:0,aegis:0,blades:0,slow:0}}
function mkE(type,x,y,elite){const d=EN[type],t=tier(),hm=(1+t*.7)*(elite?3:1)*wlH(),dm=(1+t*.45)*(elite?1.3:1)*wlD(),sc=elite?1.3:1;
 return{type,d,x,y,hx:x,hy:y,vx:0,vy:0,w:d.w*sc,h:d.h*sc,face:-1,hp:Math.round(d.hp*hm),max:Math.round(d.hp*hm),ps:d.ps*(elite?2:1),poise:d.ps*(elite?2:1),dmg:Math.round(d.dmg*dm),ember:Math.round(d.ember*(1+t*.8)*(elite?4:1)),state:'idle',t:Math.random()*60|0,cd:(d.cd||100)*Math.random(),elite,sc}}
function mkBoss(bi=ZONES[D.zone].boss,x=LV.arenaL+430,hm=1){const b=BOSSES[bi],t=tier(),hp=Math.round(1000*(1+t*.85)*hm*wlH());return{type:'boss',b,bi,boss:1,x,y:topAt(x),hx:x,vx:0,vy:0,w:b.w,h:b.h,face:-1,hp,max:hp,ps:120,poise:120,dmg:Math.round(32*(1+t*.42)*wlD()*(hm>1?1+(hm-1)*.3:1)),ember:Math.round(3000*(1+t*1.1)*hm),state:'wait',t:0,ph:1,cd:40,hits:0,vis:1,sc:1}}
function spawnAll(){E=LV.spawns.map(([t,x,y,el])=>mkE(t,x,y,el));EPR=[];PPR=[];HZ=[];PHZ=[];WAVES=[];FIRE=[];boss=null;if(!LV.arena&&!bossDone())boss=RUN?mkBoss(RUN.bi,LV.arenaL+430,RUN.hm):mkBoss();if(boss)E.push(boss);fight=false;$('#boss').style.display='none';spawnAllies()}
function loadZone(z,si){RUN=null;TZ=z;NPCS=[];D.zone=z;D.lit[z]=D.lit[z]||[1,0];D.sh[z]=si!=null?si:(D.sh[z]||0);LV=genLevel(z);ART=buildZone(z);P=newPlayer(LV.shr[D.sh[z]].x+12);addNodes();spawnAll();camX=P.x-VW/2;PICK=[];$('#fade').style.opacity=0;setTimeout(()=>area(ZONES[z].n,ZONES[z].sub),700);rollBounties();storyEv('reach',{z});persist()}

/* ================= HUD ================= */
const hpb=$('#hpb'),stb=$('#stb'),mpb=$('#mpb');
function hotHTML(){$('#hot').innerHTML=D.hot.map((id,i)=>{const s=id&&SK.find(k=>k.id===id);return `<button class="sk ${s?'':'no'}" data-s="${i}" aria-label="${s?s.n:'Empty slot'}">${s?`<img src="${s.ic}" alt="">`:''}<kbd>${i+1}</kbd></button>`}).join('')}
$('#hot').addEventListener('pointerdown',e=>{const b=e.target.closest('.sk');if(!b||mode!=='play')return;e.preventDefault();e.stopPropagation();audio();P.sel=+b.dataset.s;S.ui()});
function mini(c,full){const x=c.getContext('2d'),w=c.width,h=c.height,X=v=>(v+60)/(LV.W+120)*w,Y=v=>(v-70)/130*h;x.fillStyle='rgba(20,16,26,.92)';x.fillRect(0,0,w,h);
 for(const so of LV.SOL){if(so.wall)continue;x.fillStyle=so.plat?'#8a7aa0':'#4e455e';x.fillRect(X(so.x)|0,Y(so.y)|0,Math.max(1,so.w/(LV.W+120)*w)|0,so.plat?1:h);x.fillStyle='#7d8a5a';x.fillRect(X(so.x)|0,Y(so.y)|0,Math.max(1,so.w/(LV.W+120)*w)|0,1)}
 LV.shr.forEach((sh,i)=>{x.fillStyle=litArr()[i]?'#ffd27a':'#6a5a40';x.fillRect(X(sh.x)-1|0,Y(topAt(sh.x))-3|0,3,3)});
 if(boss&&!boss.dead){x.fillStyle='#ff3a3a';x.fillRect(X(boss.x)-1|0,Y(boss.y)-4|0,3,3)}x.fillStyle='#c9a24a';x.fillRect(X(LV.endX)|0,Y(170)-4|0,2,4);
 if(D.drop&&D.drop.z===D.zone){x.fillStyle='#7fe0c0';x.fillRect(X(D.drop.x)-1|0,Y(D.drop.y)-3|0,2,2)}
 for(const p of PICK)if(p.it){x.fillStyle=RAR[p.it.r].c;x.fillRect(X(p.x)|0,Y(p.y)-2|0,1,1)}
 if(full)for(const e of E)if(!e.dead&&!e.boss){x.fillStyle=e.elite?'#ff8a3a':'#b04a4a';x.fillRect(X(e.x)|0,Y(e.y)-2|0,1,1)}
 if(frame%40<30||full){x.fillStyle='#fff';x.fillRect(X(P.x)-1|0,Y(P.y)-3|0,2,3)}}
function hud(){const pc=v=>Math.max(0,Math.min(100,v))+'%';hpb.style.setProperty('--w',Math.min(150,maxHP()*.07+40).toFixed(1));mpb.style.setProperty('--w',Math.min(150,maxMP()*.25+20).toFixed(1));stb.style.setProperty('--w',Math.min(150,maxST()*.35+20).toFixed(1));
 hpb.querySelector('i').style.width=pc(P.hp/maxHP()*100);hpb.querySelector('b').style.width=pc(P.hp/maxHP()*100);mpb.querySelector('i').style.width=pc(P.mp/maxMP()*100);stb.querySelector('i').style.width=pc(P.st/maxST()*100);
 $('#lv').textContent='Lv '+SV.lv;$('#fn').textContent=P.flask;$('#fh').classList.toggle('empty',!P.flask);$('#fmn').textContent=P.mana;$('#fm').classList.toggle('empty',!P.mana);
 const pl=pouchList(),pi=pl[D.pouch%Math.max(1,pl.length)];$('#fpn').textContent=pi?pi.q:0;if(pi){const src=icon(pi);if($('#fpi').getAttribute('src')!==src)$('#fpi').setAttribute('src',src)}$('#fp').classList.toggle('empty',!pi);
 $('#en').textContent=D.embers.toLocaleString();$('#gd').textContent=D.gold.toLocaleString();
 document.querySelectorAll('.sk').forEach((b,i)=>{const id=D.hot[i],s=id&&SK.find(k=>k.id===id);b.classList.toggle('sel',P.sel===i);if(s){b.classList.toggle('lo',P.mp<s.c);b.style.setProperty('--cd',((SCD[id]||0)/s.cd).toFixed(2))}});
 $('#mm').style.display=GS.mini?'':'none';if(GS.mini&&frame%6===0)mini($('#mmc'));$('#mmn').textContent=(RUN?RUN.name.split(' · ')[0]:ZONES[D.zone].n)+` · WL ${D.wl}`;runHUD();document.querySelectorAll('#party i').forEach(el=>{const a=ALLIES[+el.dataset.a];if(a)el.style.width=(a.down?0:a.hp/a.max*100)+'%'});
 if(boss&&fight){const bb=$('#boss .bar');bb.querySelector('i').style.width=pc(boss.hp/boss.max*100);bb.querySelector('b').style.width=pc(boss.hp/boss.max*100)}}
function big(t,cls,dur=3200){const b=$('#big');b.className='u '+cls;b.querySelector('b').textContent=t;void b.offsetWidth;b.classList.add('on');clearTimeout(bigT);bigT=setTimeout(()=>b.classList.remove('on'),dur)}
function area(n,sub){const a=$('#area');a.innerHTML=esc(n)+(sub?`<small>${esc(sub)}</small>`:'');a.classList.add('on');clearTimeout(areaT);areaT=setTimeout(()=>a.classList.remove('on'),3000)}
function prompt(t){const p=$('#prompt');if(t){p.innerHTML=`<kbd>${document.body.classList.contains('touch')?'Use':'E'}</kbd>${t}`;p.style.display='block'}else p.style.display='none'}
function toast(t,c='#ddd3bf',ic){const d=document.createElement('div');d.style.color=c;d.innerHTML=(ic?`<img src="${ic}" alt="">`:'')+esc(t);$('#toasts').appendChild(d);setTimeout(()=>d.remove(),3700);while($('#toasts').children.length>6)$('#toasts').firstChild.remove()}
function bossCard(b){const c=$('#bcard');c.querySelector('img').src=b.art||'a/por0.jpg';c.querySelector('img').style.display=b.art?'':'none';c.querySelector('b').textContent=b.n;c.querySelector('span').textContent=b.t;c.classList.add('on');setTimeout(()=>c.classList.remove('on'),2800)}

/* ================= particles & numbers ================= */
function part(x,y,vx,vy,life,c,s=1,gr=0,add=0){PART.push({x,y,vx,vy,life,max:life,c,s,gr,add})}
function burst(x,y,c,n,sp=1.5,gr=.05){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=Math.random()*sp;part(x,y,Math.cos(a)*v,Math.sin(a)*v-.5,30+Math.random()*30,c,1+(Math.random()<.3),gr,1)}}
function dissolve(e){for(let i=0;i<40*(e.boss?3:1);i++)part(e.x+(Math.random()-.5)*e.w,e.y-Math.random()*e.h,(Math.random()-.5)*.4,-.3-Math.random()*.8,50+Math.random()*50,Math.random()<.5?'#ffd27a':'#ffb050',1,-.005,1)}
const DIG=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function num(x,y,v,c){const s=String(v);let cx=Math.round(x-s.length*2);y=Math.round(y);for(const ch of s){const p=DIG[+ch];if(!p){cx+=4;continue}for(let i=0;i<15;i++)if(p[i]==='1'){g.fillStyle='#000';g.fillRect(cx+i%3+1,y+(i/3|0)+1,1,1);g.fillStyle=c;g.fillRect(cx+i%3,y+(i/3|0),1,1)}cx+=4}}

/* ================= physics ================= */
function ov(e,s){return e.x-e.w/2<s.x+s.w&&e.x+e.w/2>s.x&&e.y-e.h<s.y+s.h&&e.y>s.y}
function move(e){const sol=solids();e.x+=e.vx;for(const s of sol){if(s.plat)continue;if(ov(e,s)){if(e.vx>0)e.x=s.x-e.w/2-.01;else if(e.vx<0)e.x=s.x+s.w+e.w/2+.01;else e.x+=e.x<s.x+s.w/2?-1:1;e.vx=0}}
 const oy=e.y;e.vy=Math.min(e.vy+.35,7);e.y+=e.vy;e.onG=false;for(const s of sol){if(s.plat){if(e.vy>=0&&oy<=s.y+.01&&e.y>=s.y&&e.x+e.w/2>s.x&&e.x-e.w/2<s.x+s.w){e.y=s.y;e.vy=0;e.onG=true}continue}if(ov(e,s)){if(e.vy>0){e.y=s.y;e.vy=0;e.onG=true}else if(e.vy<0){e.y=s.y+s.h+e.h;e.vy=0}}}}
const box=(x,y,w,h)=>({x,y,w,h});
const hitE=(b,e)=>b.x<e.x+e.w/2&&b.x+b.w>e.x-e.w/2&&b.y<e.y&&b.y+b.h>e.y-e.h;

/* ================= player ================= */
const FREE=['idle','run','air'];
function useSt(n){P.st-=n;P.stT=36}
function hurtP(dmg,from,stagger=true){if(P.inv>0||P.aegis>0||P.state==='dead'||P.state==='fog')return;dmg=Math.round(dmg*100/(100+defense()*1.6)*(has('h2')?.88:1));if(RUN&&RUN.mods.glass)dmg=Math.ceil(P.hp);P.hp-=dmg;S.hurt();shk=Math.max(shk,4);stop=Math.max(stop,3);burst(P.x,P.y-12,'#9a1a20',8,1.6,.12);if(GS.nums)NUMS.push({x:P.x,y:P.y-26,v:dmg,c:'#ff5a5a',t:40});
 if(P.hp<=0){die();return}if(stagger&&P.state!=='cast'||dmg>maxHP()*.15){P.state='hurt';P.t=0;P.vx=(P.x<from?-1:1)*2.2;P.vy=-2}P.inv=22}
function die(){if(RUN){P.hp=0;P.state='dead';P.t=0;P.vx=0;mode='dead';S.died();log(`Fell in ${RUN.name}`,'combat');setTimeout(()=>big('YOU DIED','red',3200),700);setTimeout(()=>{$('#fade').style.opacity=1},3600);setTimeout(()=>{endRun(false)},4600);return}P.hp=0;P.state='dead';P.t=0;P.vx=0;mode='dead';D.drop=D.embers>0?{z:D.zone,x:P.safe.x,y:P.safe.y,n:D.embers}:D.drop;D.embers=0;persist();S.died();
 setTimeout(()=>big('YOU DIED','red',3600),700);setTimeout(()=>{$('#fade').style.opacity=1},3900);setTimeout(()=>{loadZone(D.zone);mode='play'},5200)}
function attack(heavy){const p=P;p.hitIds.clear();p.t=0;
 if(CL.ranged){p.state='shoot';p.heavyShot=heavy;useSt(heavy?28:10);return}
 if(heavy){p.state=CL.shield?'bash':'heavy';useSt(CL.shield?22:30);return}
 p.state='atk';p.combo=1;useSt(13);S.swing()}
function updP(){const p=P;p.t++;for(const k of ['inv','buff','tonic','aegis','blades','slow'])if(p[k]>0)p[k]--;if(p.regen>0){p.regen--;p.hp=Math.min(maxHP(),p.hp+maxHP()*.3/600)}
 if(p.stT>0)p.stT--;else if(!['atk','heavy','roll','bash','dash'].includes(p.state))p.st=Math.min(maxST(),p.st+1.15*(1+aff('regen')/100)*(p.tonic>0?2:1));
 if(frame%(has('a2')?7:12)===0&&p.state!=='dead')p.mp=Math.min(maxMP(),p.mp+1);
 for(const a of ['atk','heavy','roll','jump'])if(pr[a])p.buf[a]=9;else if(p.buf[a])p.buf[a]--;
 const dir=(held.R?1:0)-(held.L?1:0),spd=p.slow>0?.9:1.8,dur=Math.max(14,22+CL.spd);
 if(FREE.includes(p.state)){p.vx=dir*spd;if(dir)p.face=dir;p.state=!p.onG?'air':dir?'run':'idle';if(p.state==='run'&&frame%16===0)S.step();
  if(p.buf.jump&&p.onG&&p.st>0){p.vy=-6.3;useSt(6);p.buf.jump=0;S.jump()}
  else if(p.buf.roll&&p.onG&&p.st>0){p.state='roll';p.t=0;p.rd=dir||p.face;p.face=p.rd;useSt(18);p.buf.roll=0;S.roll()}
  else if(p.buf.atk&&p.st>0){p.buf.atk=0;attack(false)}
  else if(p.buf.heavy&&p.st>0&&p.onG){p.buf.heavy=0;attack(true)}
  else if(pr.heal&&p.onG){if(RUN&&RUN.mods.noFlask)S.clang();else if(p.flask>0){p.state='heal';p.kind='hp';p.t=0}else S.clang()}
  else if(pr.mana&&p.onG){if(RUN&&RUN.mods.noFlask)S.clang();else if(p.mana>0){p.state='heal';p.kind='mp';p.t=0}else S.clang()}
  else if(pr.pouch){const pl=pouchList();if(pl.length){consume(pl[D.pouch%pl.length])}else S.clang()}
  else if(pr.pcyc){const pl=pouchList();if(pl.length){D.pouch=(D.pouch+1)%pl.length;S.ui();toast(iname(pl[D.pouch]),'#ddd3bf',icon(pl[D.pouch]))}}
  else if(pr.cyc){p.sel=(p.sel+1)%5;S.ui()}
  else if(['s1','s2','s3','s4','s5'].some(k=>pr[k]))tryCast(['s1','s2','s3','s4','s5'].findIndex(k=>pr[k]));
  else if(pr.cast)tryCast(p.sel);
  else if((pr.use||pr.U)&&p.onG)interact()}
 else if(p.state==='atk'){const T=p.t,a0=Math.round(6*dur/22),a1=Math.round(11*dur/22),last=CL.wpn==='dagger'?4:3;if(p.onG)p.vx=T>=a0-1&&T<=a1-2?p.face*.9:0;
  const R=CL.reach,tall=CL.wpn==='scythe'?30:26;if(T>=a0&&T<=a1)strike(box(p.face>0?p.x+2:p.x-2-R,p.y-tall,R,tall-4),power()*(p.combo===last?1.4:1),p.combo===last?14:8,3);
  if(T>=a1+1&&p.buf.atk&&p.combo<last&&p.st>0){p.combo++;p.t=0;useSt(13);p.buf.atk=0;p.hitIds.clear();S.swing();if(dir)p.face=dir}
  else if(T>=a1+3&&p.buf.roll&&p.st>0&&p.onG){p.state='roll';p.t=0;p.rd=dir||p.face;p.face=p.rd;useSt(18);p.buf.roll=0;S.roll()}
  else if(T>=dur+(p.combo===last?6:0))p.state='idle'}
 else if(p.state==='heavy'){const T=p.t;p.vx=T>=19&&T<=23?p.face*1.6:0;if(T===18)S.heavy();if(T>=20&&T<=26)strike(box(p.face>0?p.x:p.x-CL.reach-6,p.y-32,CL.reach+6,30),power()*2.3,32,6);if(T>=44)p.state='idle'}
 else if(p.state==='bash'){const T=p.t;p.vx=T>=8&&T<=12?p.face*2.4:0;if(T>=10&&T<=14)strike(box(p.face>0?p.x:p.x-20,p.y-24,20,22),power()*1.3,70,5);if(T>=30)p.state='idle'}
 else if(p.state==='shoot'){const H=p.heavyShot,rel=CL.ranged==='bolt'?(H?18:6):(H?24:7),end=H?(CL.ranged==='bolt'?34:40):(CL.ranged==='bolt'?18:16);p.vx=0;if(dir&&p.t<3)p.face=dir;
  if(p.t===rel){const pw=power();if(CL.ranged==='bolt'){PPR.push({k:'bolt',x:p.x+p.face*8,y:p.y-15,vx:p.face*(H?3.4:4),vy:0,life:90,dmg:pw*(H?2.6:.95),hit:new Set(),pierce:H,big:H});S.magic()}else{PPR.push({k:'arrow',x:p.x+p.face*7,y:p.y-15,vx:p.face*(H?6:5),vy:H?0:-.25,g:H?0:.03,life:120,dmg:pw*(H?2.6:1),hit:new Set(),pierce:H});S.bow()}}
  if(p.t>=end)p.state='idle'}
 else if(p.state==='roll'){const T=p.t;p.vx=p.rd*3.1*(CL.roll||1)*Math.max(0,1-T/26);p.inv=T>=2&&T<=14?2:p.inv;if(T>=24)p.state='idle'}
 else if(p.state==='dash'){p.vx=p.face*6.5;p.inv=2;for(const e of E)if(!e.dead&&!p.hitIds.has(e)&&hitE(box(p.x-10,p.y-24,20,24),e)){p.hitIds.add(e);dmgE(e,spellPow(3)*1.8,20,2)}if(frame%2===0)part(p.x,p.y-12,0,0,16,'#7a8aff',2,0,1);if(p.t>=14){p.state='idle';p.vx=0}}
 else if(p.state==='heal'){p.vx=0;if(p.t===22){if(p.kind==='mp'){p.mana--;p.mp=Math.min(maxMP(),p.mp+maxMP()*.6);burst(p.lp[0],p.lp[1],'#6aa0ff',18,1)}else{p.flask--;p.hp=Math.min(maxHP(),p.hp+Math.max(60,maxHP()*.45));burst(p.lp[0],p.lp[1],'#ffd27a',18,1)}S.heal()}if(p.t>=42)p.state='idle'}
 else if(p.state==='gather'){p.vx=0;if(p.t%12===0)burst(p.node.x,p.node.y-6,'#d8d0b0',3,1,.1);if(p.t>=40){p.state='idle';finishGather()}}
 else if(p.state==='cast'){p.vx=0;if(p.t===10)release(p.ci);if(p.t>=26)p.state='idle'}
 else if(p.state==='hurt'){p.vx*=.88;if(p.t>=18)p.state='idle'}
 else if(p.state==='fog'){p.face=1;if(p.t>50){p.state='idle';startFight()}else{p.x+=.6;p.vy=0;return}}
 else if(p.state==='dead'||p.state==='rest')p.vx=0;
 move(p);if(p.onG&&groundUnder(p.x-3,p.y)&&groundUnder(p.x+3,p.y))p.safe={x:p.x,y:p.y};
 if(p.y>330&&p.state!=='dead'){p.y=330;die()}
 if(p.blades>0)for(let i=0;i<3;i++){const a=frame*.12+i*2.09,bx=p.x+Math.cos(a)*20,by=p.y-12+Math.sin(a)*12;for(const e of E)if(!e.dead&&(!e.bt||e.bt<frame)&&Math.abs(e.x-bx)<e.w/2+3&&by>e.y-e.h&&by<e.y){e.bt=frame+20;dmgE(e,spellPow(3)*.9,6,1)}}}
function strike(b,dmg,pd,hs){for(const e of E){if(e.dead||P.hitIds.has(e)||e.vis===0)continue;if(hitE(b,e)){P.hitIds.add(e);dmgE(e,dmg,pd,hs,true)}}}
function dmgE(e,dmg,pd,hs,melee){if(e.dead)return;let c=false;if(Math.random()<critC()){dmg*=1.8;c=true}if(has('s4')&&e.hp<e.max*.3)dmg*=1.3;
 if(e.d&&e.d.block&&melee&&pd<20&&(e.face>0)===(P.x>e.x)&&!['strike','hurt'].includes(e.state)){dmg*=.3;S.clang();burst(e.x+e.face*5,e.y-14,'#ffe0a0',6,1.2,0)}else{c?S.crit():S.hit()}
 dmg=Math.max(1,Math.round(dmg*(.9+Math.random()*.2)));e.hp-=dmg;e.poise-=pd;stop=Math.max(stop,hs);shk=Math.max(shk,hs*.7);
 const st=steal();if(st>0)P.hp=Math.min(maxHP(),P.hp+dmg*st);
 if(GS.nums)NUMS.push({x:e.x+rnd(-4,4),y:e.y-e.h-6,v:dmg,c:c?'#ffd040':'#ffffff',t:40});
 for(let i=0;i<6;i++)part(e.x,e.y-e.h*.6,P.face*Math.random()*2,(Math.random()-.7)*2,20,i%2?'#ffe0a0':'#9a1a20',1,.1,i%2);
 if(e.boss){e.hits+=dmg;$('#bdm').textContent=e.hits;clearTimeout(e.hT);e.hT=setTimeout(()=>{e.hits=0;$('#bdm').textContent=''},2200)}
 if(e.hp<=0){killE(e);return}
 if(e.poise<=0){e.poise=e.ps;e.state=e.boss?'stag':'hurt';e.t=0;e.air=0;e.vx=(e.x<P.x?-1:1)*(e.boss?.5:1.6);if(e.boss)S.roar()}
 else if(!e.boss&&e.state!=='strike'&&e.d.ai!=='float')e.vx=(e.x<P.x?-1:1)*.8}
function killE(e){e.dead=1;e.t=0;dissolve(e);S.kill();const gain=Math.round(e.ember*find());D.embers+=gain;D.seen[e.boss?'b'+e.bi:e.type]=1;loot(e);D.kills++;bump('kill',e.type);if(['wolf','hound','spider','bat','drake'].includes(e.type)){const req=Math.min(90,Math.floor(tier()*12));if(pskill('skin')>=req){const q=1+(Math.random()<.4?1:0)+Math.floor(pskill('skin')/40);addItem(genEtc(E_('Rough Hide'),q));if(Math.random()<.5)addItem(genEtc(E_('Raw Meat'),1));if(Math.random()<.15+tier()*.03)addItem(genEtc(E_(tier()>=3?'Shadow Scale':'Beast Horn'),1));pgain('skin',req)}}else if(e.d&&e.d.spr==='hum'&&Math.random()<.3)PICK.push({x:e.x,y:e.y-8,vx:rnd(-.8,.8),vy:-2.5,it:genEtc(E_('Linen Cloth'),1+(Math.random()<.3?1:0))});storyEv('kill',{ty:e.type});log(`Defeated ${e.boss?e.b.n:EN[e.type].n} (+${gain} embers)`,'combat');
 if(e.boss){bump('boss');if(D.wl===D.wlMax&&D.wlMax<9){D.wlMax++;toast(`World Level ${D.wlMax} unlocked`,'#ffd27a');log(`World Level ${D.wlMax} unlocked`,'sys')}}
 if(e.boss&&RUN){runBossDown();persist();return}
 if(e.boss){if(!D.done.includes(D.zone))D.done.push(D.zone);storyEv('boss');D.unl=Math.max(D.unl,Math.min(6,D.zone+1));fight=false;$('#boss').style.display='none';shk=12;S.roar();E.forEach(o=>{if(o.add){o.dead=1;dissolve(o)}});setTimeout(()=>{big('GREAT FOE VANQUISHED','gold',4200);S.lit()},900);persist()}}
function loot(e){const t=tier(),f=find();const gold=Math.round((4+t*6)*(e.elite?4:1)*(e.boss?25:1)*f*rnd(.6,1.4));PICK.push({x:e.x,y:e.y-e.h/2,vx:rnd(-.6,.6),vy:-2.5,gold});
 const n=e.boss?3:e.elite?2:Math.random()<.28*f?1:0;for(let i=0;i<n;i++){let it;const k=Math.random();
  if(e.boss&&i===0)it=genItem(Math.random()<.5?'weapon':pick(ARMS),t,Math.random()<.2+t*.03?5:4);
  else if(k<.38)it=genUse(pick(['hp','hp','mp','sp','bf','bomb','food']),1);
  else if(k<.6)it=genEtc(Math.random()<.5?clamp(Math.floor(Math.random()*5+t*1.4),0,11):pick([12,15,16,20,23,24,25,28,31]));
  else if(k<.84)it=genItem(pick(ARMS),t,rollR(t,e.elite?1:0));
  else it=genItem('weapon',t,rollR(t,e.elite?1:0));
  PICK.push({x:e.x,y:e.y-e.h/2,vx:rnd(-1.2,1.2),vy:-3,it})}
 if(e.boss)PICK.push({x:e.x,y:e.y-e.h/2,vx:0,vy:-3.5,it:{id:D.uid++,kind:'key',z:D.zone,r:4}})}

/* ================= spells ================= */
function tryCast(i){if(RUN&&RUN.mods.noSpell){toast('Spells are sealed in this trial','#e07070');S.clang();return}const id=D.hot[i];P.sel=i;if(!id){S.clang();return}const s=SK.find(k=>k.id===id);if((SCD[id]||0)>0||P.mp<s.c){S.clang();return}P.mp-=s.c;SCD[id]=s.cd;useSt(4);
 if(id==='s1'){P.state='dash';P.t=0;P.hitIds.clear();S.roll();return}P.state='cast';P.t=0;P.ci=id}
function nearestE(r,ahead){let best=null,bd=r;for(const e of E){if(e.dead||e.vis===0)continue;const dx=(e.x-P.x)*(ahead?P.face:1),d=ahead?dx:Math.hypot(e.x-P.x,e.y-P.y);if((!ahead||dx>0)&&Math.abs(e.y-P.y)<80&&Math.abs(d)<bd){bd=Math.abs(d);best=e}}return best}
function release(id){const f=P.face;
 if(id==='a1'){PPR.push({k:'orb',x:P.x+f*8,y:P.y-18,vx:f*1.3,vy:0,life:240,dmg:spellPow(0)*2.1,hit:new Set()});S.magic()}
 else if(id==='a3'){const e=nearestE(170,true),tx=e?e.x:P.x+f*160,ty=e?e.y-e.h/2:P.y-14,pts=[];for(let k=0;k<=8;k++)pts.push([P.x+(tx-P.x)*k/8,P.y-16+(ty-P.y+16)*k/8+(k%8?rnd(-4,4):0)]);BOLT.push({pts,life:14});if(e)dmgE(e,spellPow(0)*2.6,24,5);S.bolt();shk=4}
 else if(id==='a4'){for(let k=0;k<7;k++)PHZ.push({x:P.x+f*(30+k*18)+rnd(-6,6),y:topAt(P.x+f*(30+k*18)),t:-k*6,delay:30,r:16,dmg:spellPow(0)*1.6,k:'star'});S.magic()}
 else if(id==='f1'){PPR.push({k:'flame',x:P.x+f*8,y:P.y-12,vx:f*3.4,vy:0,life:70,dmg:spellPow(1)*1.6,hit:new Set(),pierce:1});S.heavy()}
 else if(id==='f3'){for(const e of E)if(!e.dead&&Math.abs(e.x-P.x)<48&&Math.abs(e.y-P.y)<42)dmgE(e,spellPow(1)*2.3,26,5);for(let k=0;k<50;k++){const a=k/50*6.28;part(P.x+Math.cos(a)*6,P.y-10+Math.sin(a)*4,Math.cos(a)*2.2,Math.sin(a)*1.2-.6,30,k%2?'#ff6a2a':'#ffc060',2,.02,1)}S.slam();shk=6}
 else if(id==='f4'){const e=nearestE(220);const tx=e?e.x:P.x+f*80;PHZ.push({x:tx,y:topAt(tx),t:0,delay:40,r:34,dmg:spellPow(1)*4.2,k:'meteor'});S.magic()}
 else if(id==='h1'){P.hp=Math.min(maxHP(),P.hp+maxHP()*.33);P.inv=30;S.heal();burst(P.x,P.y-12,'#ffd27a',36,1.6,-.02)}
 else if(id==='h3'){const e=nearestE(200);const tx=e?e.x:P.x+f*60;PHZ.push({x:tx,y:e?e.y:topAt(tx),t:0,delay:14,r:14,dmg:spellPow(2)*3,k:'smite'});S.magic()}
 else if(id==='h4'){P.aegis=180;S.lit();burst(P.x,P.y-12,'#fff2c0',40,2,-.02)}
 else if(id==='s3'){P.blades=360;S.magic()}}
let BOLT=[];
function updSpells(){for(const k in SCD)if(SCD[k]>0)SCD[k]--;
 for(const o of PPR){o.life--;if(o.g)o.vy+=o.g;
  if(o.k==='orb'){const e=nearestE(220);if(e){const ax=e.x-o.x,ay=e.y-e.h/2-o.y,d=Math.hypot(ax,ay)||1;o.vx+=ax/d*.08;o.vy+=ay/d*.08;const sp=Math.hypot(o.vx,o.vy);if(sp>1.8){o.vx*=1.8/sp;o.vy*=1.8/sp}}if(frame%2===0)part(o.x,o.y,rnd(-.15,.15),rnd(-.15,.15),18,'#b07aff',1,0,1)}
  else if(o.k==='flame')part(o.x-o.vx,o.y+rnd(-4,4),-o.vx*.2,-.3,14,Math.random()<.5?'#ff6a2a':'#ffd060',1,0,1);
  else if(o.k==='bolt'&&frame%2===0)part(o.x,o.y,0,0,10,'#c07aff',o.big?2:1,0,1);
  o.x+=o.vx;o.y+=o.vy;
  if(solids().some(s=>!s.plat&&o.x>s.x&&o.x<s.x+s.w&&o.y>s.y&&o.y<s.y+s.h)){if(o.k==='bomb')boom(o);o.life=0}
  for(const e of E){if(e.dead||o.hit.has(e)||e.vis===0||o.life<=0)continue;if(Math.abs(e.x-o.x)<e.w/2+4&&o.y>e.y-e.h-3&&o.y<e.y+3){o.hit.add(e);if(o.k==='bomb'){boom(o);o.life=0;break}dmgE(e,o.dmg,o.k==='orb'?20:10,2);if(!o.pierce){o.life=0;if(o.k==='orb')burst(o.x,o.y,'#b07aff',16,1.4,0)}}}}
 PPR=PPR.filter(o=>o.life>0);
 for(const h of PHZ){h.t++;if(h.t===h.delay){for(const e of E)if(!e.dead&&Math.abs(e.x-h.x)<h.r+e.w/2&&Math.abs(e.y-h.y)<40)dmgE(e,h.dmg,30,4);shk=Math.max(shk,h.k==='meteor'?9:3);
  const col=h.k==='smite'?'#fff2c0':h.k==='star'?'#c8a0ff':'#ff7a2a';burst(h.x,h.y-6,col,h.k==='meteor'?50:16,h.k==='meteor'?3:1.6,.04);if(h.k==='meteor')S.slam();else S.bolt()}}PHZ=PHZ.filter(h=>h.t<h.delay+12);
 for(const b of BOLT)b.life--;BOLT=BOLT.filter(b=>b.life>0)}
function boom(o){for(const e of E)if(!e.dead&&Math.abs(e.x-o.x)<30&&Math.abs(e.y-o.y)<34)dmgE(e,o.dmg,24,4);burst(o.x,o.y,'#ff7a2a',40,2.4,.03);S.slam();shk=6}

/* ================= interaction ================= */
function near(){if(RUN&&RUN.safe){for(const o of NPCS)if(Math.abs(P.x-o.x)<14)return{k:'npc',o,t:o.board?'Read the bounty board':`Talk to ${o.n}`}}
 if(RUN&&LV.arena&&!RUN.safe){if(RUN.cleared&&Math.abs(P.x-LV.endX)<22)return{k:'portal',t:RUN.next||'Continue'};return null}
 for(const nd of LV.nodes||[])if(!nd.used&&Math.abs(P.x-nd.x)<12){const K=NODE_KINDS[nd.k];return{k:'node',o:nd,t:`${nd.k==='fish'?'Fish':nd.k==='wood'?'Chop':nd.k==='herb'?'Pick':nd.k==='wisp'?'Catch':'Mine'} ${K.n} (${PROFS.find(p=>p.id===K.p).n} ${nodeReq(nd)})`}}
 for(let i=0;i<LV.shr.length;i++)if(Math.abs(P.x-LV.shr[i].x)<18)return{k:'shrine',i,t:litArr()[i]?'Rest at wayshrine':'Light the wayshrine'};
 for(const m of LV.msgs)if(Math.abs(P.x-m.x)<14)return{k:'msg',m,t:'Read message'};
 if(!bossDone()&&!fight&&P.x>LV.gateX-26&&P.x<LV.gateX)return{k:'fog',t:'Traverse the fog'};
 if(bossDone()&&Math.abs(P.x-LV.endX)<20)return{k:'end',t:RUN?'Claim rewards and leave':D.zone<6?`Journey to ${ZONES[D.zone+1].n}`:'Rekindle the last lantern'};return null}
function interact(){const n=near();if(!n)return;
 if(n.k==='shrine'){if(!litArr()[n.i]){litArr()[n.i]=1;D.sh[D.zone]=n.i;persist();S.lit();big('LANTERN LIT','gold',2600);burst(LV.shr[n.i].x,topAt(LV.shr[n.i].x)-24,'#ffd27a',30,1.8);refill();return}shrineMenu(n.i)}
 else if(n.k==='msg'){mode='note';const el=$('#note');el.innerHTML=`${esc(n.m.t)}<small>Press any button</small>`;el.style.display='block'}
 else if(n.k==='fog'){P.state='fog';P.t=0;P.x=LV.gateX-10}
 else if(n.k==='npc')talkNPC(n.o);else if(n.k==='node')startGather(n.o);else if(n.k==='portal')portalMenu();else if(n.k==='end'&&RUN)runClear();else if(n.k==='end'){if(D.zone<6){$('#fade').style.opacity=1;mode='menu';setTimeout(()=>{mode='play';loadZone(D.zone+1,0)},1100)}else ending()}}
function refill(){P.hp=maxHP();P.mp=maxMP();P.st=maxST();P.flask=D.fl;P.mana=D.flm}
function startFight(){fight=true;boss.state='intro';boss.t=0;$('#boss').style.display='block';$('#boss .nm').textContent=`${boss.b.n}, ${boss.b.t}`;bossCard(boss.b);S.roar();shk=6}
function ending(){D.fin=(D.fin||0)+1;persist();S.lit();burst(LV.endX,topAt(LV.endX)-40,'#ffd27a',90,2.5,-.01);mode='menu';setTimeout(()=>big('THE LIGHT RETURNS','gold',5000),500);
 setTimeout(()=>listWin('Journey’s End',`All seven lanterns burn. ${esc(SV.name)} · Level ${SV.lv}`,[{t:'Begin a new journey',r:`Journey ${D.ng+2}: foes grow far stronger`,f:()=>{D.ng++;D.done=[];D.unl=0;D.lit={};D.sh={};closeWin();loadZone(0,0)}},{t:'Keep exploring',f:closeWin},{t:'Return to Title',f:quit}],closeWin,`<p class="sub">You keep your level, gear and skills.</p><p class="sub">Lanterns of Aelmoor — created by ArkansasIo</p>`),4200)}

/* ================= enemies ================= */
function eShoot(e,k,dmg,sp=3,spread=0){const sx=e.x+e.face*8,sy=e.y-e.h*.6,tx=P.x,ty=P.y-12;
 if(k==='arrow'||k==='rock'){const g2=k==='rock'?.12:.06,tm=Math.max(12,Math.abs(tx-sx)/sp);EPR.push({k,x:sx,y:sy,vx:Math.sign(tx-sx)*sp,vy:(ty-sy)/tm-g2*tm/2+spread,g:g2,dmg,life:220})}
 else{const a=Math.atan2(ty-sy,tx-sx)+spread;EPR.push({k,x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:0,dmg,life:200,home:k==='orb'?60:0})}}
function updE(e){e.t++;if(e.dead)return;const d=e.d,T=e.boss?P:tgt(e),dx=T.x-e.x,adx=Math.abs(dx),pv=(T===P?P.state!=='dead':!T.down)&&Math.abs(T.y-e.y)<60;
 if(!e.seen&&adx<200){e.seen=1;D.seen[e.type]=1}
 if(e.boss){updBoss(e,dx,adx);return}
 if(d.ai==='swoop'){updSwoop(e,dx);return}
 if(d.ai==='float'){if(adx<170&&P.state!=='dead'){const ty=P.y-10,dy=ty-(e.y-8),dd=Math.hypot(dx,dy)||1;e.x+=dx/dd*d.sp;e.y+=dy/dd*d.sp*.8;e.face=Math.sign(dx)||1;if((!e.cdT||e.cdT<frame)&&Math.abs(dx)<8&&Math.abs(dy)<14){e.cdT=frame+50;hurtP(e.dmg,e.x)}}else{e.y+=Math.sin(e.t/20)*.2}if(e.state==='hurt'&&e.t>12)e.state='idle';return}
 if(d.ai==='flyshoot'){e.face=Math.sign(dx)||1;const want=P.x-e.face*90;e.x+=clamp((want-e.x)*.02,-1,1);e.y=e.hy+Math.sin(e.t/18)*5;e.cd--;if(adx<200&&pv&&e.cd<=0){e.cd=d.cd+rnd(0,40);eShoot(e,d.proj,e.dmg,2.4)}return}
 if(d.ai==='melee'){
  if(e.state==='idle'){e.vx=Math.sin(e.t/70)*.3;if(e.vx)e.face=Math.sign(e.vx);if(!groundUnder(e.x+e.face*6,e.y))e.vx=0;if(adx<130&&pv)e.state='chase'}
  else if(e.state==='chase'){e.face=Math.sign(dx)||1;const R=d.reach*e.sc;e.vx=adx>R-2?e.face*d.sp:0;if(!groundUnder(e.x+e.face*6,e.y))e.vx=0;if(adx<=R&&pv){e.state='wind';e.t=0}if(adx>240||Math.abs(e.x-e.hx)>340)e.state='home'}
  else if(e.state==='home'){e.face=Math.sign(e.hx-e.x)||1;e.vx=e.face*.7;if(Math.abs(e.x-e.hx)<4)e.state='idle';if(adx<90&&pv)e.state='chase'}
  else if(e.state==='wind'){e.vx=0;if(e.t>=d.wind){e.state='strike';e.t=0;S.swing()}}
  else if(e.state==='strike'){const R=d.reach*e.sc;e.vx=e.t<5?e.face*1.4:0;if(e.t>=2&&e.t<=7&&!e.hit&&hitE(box(e.face>0?e.x:e.x-R,e.y-e.h,R,e.h-2),T)){e.hit=1;hurtT(T,e.dmg,e.x)}if(e.t>=34){e.state='chase';e.hit=0}}
  else if(e.state==='hurt'){e.vx*=.85;if(e.t>=18)e.state='chase'}}
 else if(d.ai==='ranged'){e.vx=0;if(adx<230&&pv){e.face=Math.sign(dx)||1;if(adx<34&&groundUnder(e.x-e.face*8,e.y)&&e.state!=='draw')e.vx=-e.face*.6;e.cd--;if(e.state==='idle'&&e.cd<=0){e.state='draw';e.t=0}}
  if(e.state==='draw'&&e.t>=40){eShoot(e,d.proj,e.dmg,d.proj==='web'?2.4:3.2);S.bow();e.state='idle';e.cd=d.cd+rnd(0,40)}if(e.state==='hurt'){e.vx*=.85;if(e.t>=18)e.state='idle'}}
 else if(d.ai==='lunge'){
  if(e.state==='idle'){e.vx=0;if(adx<150&&pv)e.state='chase'}
  else if(e.state==='chase'){e.face=Math.sign(dx)||1;e.vx=adx>56?e.face*d.sp:0;if(!groundUnder(e.x+e.face*8,e.y))e.vx=0;if(adx<=60&&pv){e.state='crouch';e.t=0}}
  else if(e.state==='crouch'){e.vx=0;if(e.t>=22){e.state='leap';e.t=0;e.vx=e.face*3.3;e.vy=-3.6;e.hit=0}}
  else if(e.state==='leap'){if(!e.hit&&hitE(box(e.x-e.w/2,e.y-e.h,e.w,e.h),T)){e.hit=1;hurtT(T,e.dmg,e.x)}if(e.onG&&e.t>4){e.vx=0;e.state='rec';e.t=0}}
  else if(e.state==='rec'){e.vx*=.8;if(e.t>=40)e.state='chase'}
  else if(e.state==='hurt'){e.vx*=.85;if(e.t>=16)e.state='chase'}}
 move(e);if(e.y>330)e.dead=1}
function updSwoop(e,dx){const dy=P.y-14-e.y;
 if(e.state==='idle'){e.x+=Math.sin(e.t/40)*.5;e.y=e.hy+Math.sin(e.t/13)*4;e.face=dx>0?1:-1;if(Math.abs(dx)<150&&Math.abs(dy)<100&&P.state!=='dead'&&e.t>90){e.state='swoop';e.t=0;const dd=Math.hypot(dx,dy)||1;e.vx=dx/dd*2.6;e.vy=dy/dd*2.6;S.bow()}}
 else if(e.state==='swoop'){e.x+=e.vx;e.y+=e.vy;if(!e.hit&&Math.abs(P.x-e.x)<7&&e.y>P.y-P.h&&e.y-e.h<P.y){e.hit=1;hurtP(e.dmg,e.x)}if(e.t>42){e.state='back';e.t=0;e.hit=0}}
 else{const bx=e.hx-e.x,by=e.hy-e.y,d=Math.hypot(bx,by);if(d<3){e.state='idle';e.t=0}else{e.x+=bx/d*1.3;e.y+=by/d*1.3}}}

/* ================= bosses ================= */
const MV={slash:[0,80],charge:[40,240],leap:[60,420],volley:[60,420],rain:[0,420],pillars:[0,420],spikes:[30,280],summon:[0,420],teleport:[90,420],breath:[0,130],dive:[0,420],nova:[0,90]};
function updBoss(e,dx,adx){const b=e.b,sp=e.ph===2?.72:1,T=e.t,reach=e.w/2+26;
 if(e.state==='wait'){e.vx=0;move(e);return}
 if(e.state==='intro'){e.vx=0;if(T>70){e.state='idle';e.t=0}move(e);return}
 if(e.ph===1&&e.hp<e.max*.5&&!e.air){e.ph=2;e.state='roar';e.t=0;e.vis=1;S.roar();shk=8}
 const go=st=>{e.state=st;e.t=0;e.hit=0;e.combo=0;e.n=0};
 switch(e.state){
 case 'roar':e.vx=0;if(T===40){if(adx<80)hurtP(e.dmg*.4,e.x);burst(e.x,e.y-e.h/2,b.col,50,3,.02);shk=10}if(T>=80)go('idle');break;
 case 'stag':e.vx*=.9;if(T>=60)go('idle');break;
 case 'idle':{e.face=Math.sign(dx)||1;e.vx=adx>reach?e.face*(b.spr==='golem'?.5:.8):0;if(T>=e.cd*sp){const set=(e.ph===2?b.p2:b.moves).filter(m=>adx>=MV[m][0]&&adx<=MV[m][1]&&!(m==='summon'&&E.filter(o=>o.add&&!o.dead).length>=3));go(set.length?pick(set):(b.moves.includes('leap')?'leap':b.moves.includes('teleport')?'teleport':'charge'))}break}
 case 'slash':{const W=(e.combo?16:30)*sp;e.vx=0;if(T===Math.round(W)){S.heavy();e.face=Math.sign(dx)||e.face}if(T>W&&T<W+8){e.vx=e.face*1.2;if(!e.hit&&hitE(box(e.face>0?e.x:e.x-reach,e.y-e.h,reach,e.h),P)){e.hit=1;hurtP(e.dmg,e.x)}}
  if(T>=W+14){if(e.combo<(e.ph===2?2:1)&&Math.random()<.7){e.combo++;e.t=0;e.hit=0;e.face=Math.sign(dx)||1}else rec(e)}break}
 case 'charge':{const W=34*sp;if(T<W){e.vx=0;e.face=Math.sign(dx)||1;if(T%4===0)part(e.x+e.face*e.w/2,e.y-e.h*.6,0,0,10,b.col,1,0,1)}else if(T<W+20){e.vx=e.face*5.2;if(!e.hit&&hitE(box(e.x-e.w/2-4,e.y-e.h,e.w+8,e.h),P)){e.hit=1;hurtP(e.dmg*1.15,e.x)}}else rec(e);break}
 case 'leap':e.vx=0;if(T>=20*sp){e.vy=-7.4;e.vx=clamp((P.x-e.x)/42,-4,4);e.state='air';e.t=0;e.air=0;S.jump()}break;
 case 'air':if(e.onG&&T>4){land(e);rec(e)}break;
 case 'volley':{e.vx=0;e.face=Math.sign(dx)||1;const W=28*sp,n=e.ph===2?5:3;if(T>=W&&(T-W)%8===0&&e.n<n){e.n++;eShoot(e,b.proj||'orb',e.dmg*.6,b.proj==='rock'?3:2.6,(e.n-(n+1)/2)*.12);S.magic()}if(T>W+n*8+20)rec(e);break}
 case 'rain':{e.vx=0;const W=24*sp,n=e.ph===2?9:6;if(T>=W&&(T-W)%6===0&&e.n<n){e.n++;const x=P.x+rnd(-80,80);HZ.push({k:'rain',x,y:topAt(x),t:0,delay:42,dmg:e.dmg*.55,col:b.col,rk:b.rainK||'void',w:10})}if(T>W+n*6+30)rec(e);break}
 case 'pillars':{e.vx=0;const n=e.ph===2?6:4;if(T>=20&&(T-20)%16===0&&e.n<n){e.n++;HZ.push({k:'pillar',x:P.x,y:topAt(P.x),t:0,delay:30,dmg:e.dmg*.7,col:b.pill||b.col,w:14})}if(T>20+n*16+30)rec(e);break}
 case 'spikes':{e.vx=0;const W=24*sp;if(T===1)e.face=Math.sign(dx)||1;if(T>=W&&(T-W)%5===0&&e.n<12){e.n++;const x=e.x+e.face*(e.w/2+8+e.n*14);HZ.push({k:'spike',x,y:topAt(x),t:0,delay:6,dmg:e.dmg*.6,col:b.spike||b.col,w:10})}if(T>W+70)rec(e);break}
 case 'summon':{e.vx=0;if(T===40){const n=e.ph===2?3:2;for(let i=0;i<n;i++){const x=clamp(e.x+rnd(-90,90),LV.arenaL+20,LV.arenaR-20),a=mkE(b.add,x,EN[b.add].fly?150:topAt(x),0);a.add=1;a.state=EN[b.add].ai==='melee'?'chase':'idle';E.push(a);burst(x,topAt(x)-8,b.col,20,1.5,-.02)}S.roar()}if(T>=70)rec(e);break}
 case 'teleport':{e.vx=0;if(T<18){e.vis=T%4<2?1:.3;if(T%2===0)part(e.x+rnd(-8,8),e.y-rnd(0,e.h),0,-.5,20,b.col,1,0,1)}else if(T===18){e.vis=0;e.x=clamp(P.x-P.face*36,LV.arenaL+20,LV.arenaR-20);e.face=Math.sign(P.x-e.x)||1}else if(T===30){e.vis=1;burst(e.x,e.y-e.h/2,b.col,24,1.6,0)}else if(T>30){const W=30+12*sp;if(T>W&&T<W+8&&!e.hit&&hitE(box(e.face>0?e.x:e.x-reach,e.y-e.h,reach,e.h),P)){e.hit=1;hurtP(e.dmg,e.x)}if(T>=W+16)rec(e)}break}
 case 'breath':{e.vx=0;const W=30*sp;if(T===1)e.face=Math.sign(dx)||1;if(T>W&&T<W+70){const mx=e.x+e.face*42,my=e.y-26;for(let i=0;i<3;i++)part(mx,my,e.face*rnd(2,4),rnd(-.6,.9),26,pick(['#b07aff','#7a3ad0','#e0b0ff']),2,0,1);if((T-W)%12===0&&hitE(box(e.face>0?mx:mx-100,my-14,100,30),P))hurtP(e.dmg*.45,e.x,false)}if(T>=W+80)rec(e);break}
 case 'dive':{if(T===1){e.air=1;e.vy=-6}if(T<30){e.y+=e.vy;e.vx=0}else if(T<60){e.y=-120;e.x+=clamp(P.x-e.x,-4,4)}else if(T===60){e.vy=9;S.roar()}else{e.y+=9;const g0=topAt(e.x);if(e.y>=g0){e.y=g0;e.air=0;e.vy=0;land(e);rec(e)}}return}
 case 'nova':{e.vx=0;const W=44*sp;e.novaR=T<W?T/W:0;if(T===Math.round(W)){if(Math.hypot(P.x-e.x,P.y-e.y)<80)hurtP(e.dmg*.9,e.x);hurtAlliesNear(e.x,e.y,80,e.dmg*.8);burst(e.x,e.y-e.h/2,b.col,70,3.4,0);shk=9;S.slam()}if(T>=W+24){e.novaR=0;rec(e)}break}
 case 'rec':e.vx*=.8;if(T>=38*sp){go('idle');e.cd=20+Math.random()*30}break}
 move(e)}
function rec(e){e.state='rec';e.t=0;e.vis=1}
function land(e){S.slam();shk=10;stop=4;const c=e.b.col;for(const d of [-1,1])WAVES.push({x:e.x+d*e.w/2,y:e.y,d,life:70,col:c});if(e.ph===2&&e.b.fire)for(let i=-3;i<=3;i++)FIRE.push({x:e.x+i*12,y:e.y,life:160});if(Math.abs(P.x-e.x)<e.w/2+12&&Math.abs(P.y-e.y)<30)hurtP(e.dmg*1.1,e.x)}
function updMisc(){
 for(const a of EPR){a.x+=a.vx;a.y+=a.vy;a.vy+=a.g||0;a.life--;if(a.home>0){a.home--;const ax=P.x-a.x,ay=P.y-12-a.y,d=Math.hypot(ax,ay)||1;a.vx+=ax/d*.05;a.vy+=ay/d*.05}
  if(a.k==='fire'||a.k==='orb')if(frame%2===0)part(a.x,a.y,0,0,12,a.k==='fire'?'#ff8a3a':'#b07aff',1,0,1);
  if(solids().some(s=>!s.plat&&a.x>s.x&&a.x<s.x+s.w&&a.y>s.y&&a.y<s.y+s.h)){a.life=0;continue}
  for(const al of ALLIES)if(!al.down&&Math.abs(a.x-al.x)<5&&a.y>al.y-22&&a.y<al.y){hurtAlly(al,a.dmg);a.life=0}if(a.life<=0)continue;if(Math.abs(a.x-P.x)<5&&a.y>P.y-P.h&&a.y<P.y&&P.inv<=0&&P.aegis<=0){hurtP(a.dmg,a.x-a.vx,a.k!=='web');if(a.k==='web')P.slow=120;a.life=0}}EPR=EPR.filter(a=>a.life>0);
 for(const h of HZ){h.t++;if(h.t>=h.delay&&h.t<h.delay+8&&!h.hit&&Math.abs(P.x-h.x)<h.w/2+3&&P.y>h.y-34&&P.y<=h.y+2){h.hit=1;hurtP(h.dmg,h.x)}if(h.t===h.delay){hurtAlliesNear(h.x,h.y,h.w/2+3,h.dmg);burst(h.x,h.y-4,h.col,h.k==='rain'?8:14,1.6,.05);if(h.k!=='spike')S.hit()}}HZ=HZ.filter(h=>h.t<h.delay+20);
 for(const w of WAVES){w.x+=w.d*2.6;w.life--;if(frame%2===0)part(w.x,w.y-2,0,-.6-Math.random(),18,w.col||'#ffb050',1,0,1);if(!w.ah&&ALLIES.some(al=>!al.down&&Math.abs(w.x-al.x)<6)){w.ah=1;hurtAlliesNear(w.x,w.y,6,20*(1+tier()*.4))}if(!w.hit&&Math.abs(w.x-P.x)<6&&P.y>w.y-10&&P.y<=w.y+2){w.hit=1;hurtP(24*(1+tier()*.4),w.x-w.d*4)}}WAVES=WAVES.filter(w=>w.life>0);
 for(const f of FIRE){f.life--;if(frame%3===0)part(f.x+rnd(-4,4),f.y-1,0,-.5-Math.random()*.6,22,Math.random()<.5?'#ff6a2a':'#ffc060',1,0,1);if(frame%20===0&&Math.abs(f.x-P.x)<7&&Math.abs(f.y-P.y)<4&&P.inv<=0)hurtP(5*(1+tier()*.3),f.x,false)}FIRE=FIRE.filter(f=>f.life>0);
 for(const p of PICK){p.vy=Math.min(p.vy+.2,4);p.x+=p.vx;p.y+=p.vy;p.vx*=.96;const gy=topAt(p.x);if(p.y>=gy){p.y=gy;p.vy=0;p.vx=0}const dx=P.x-p.x,dy=P.y-10-p.y;if(Math.abs(dx)<22&&Math.abs(dy)<26&&p.t>20){p.x+=dx*.15;p.y+=dy*.15}p.t=(p.t||0)+1;
  if(p.t>20&&Math.abs(dx)<7&&Math.abs(dy)<14){if(p.gold){D.gold+=p.gold;bump('gold',null,p.gold);S.coin();p.done=1}else if(addItem(p.it)){p.done=1;D.found=Math.max(D.found||0,p.it.r);log(`Obtained ${RAR[p.it.r].n} ${iname(p.it)}`,'loot');S.loot(p.it.r);toast(iname(p.it)+(p.it.q>1?` x${p.it.q}`:''),RAR[p.it.r].c,icon(p.it))}}}PICK=PICK.filter(p=>!p.done);
 if(D.drop&&D.drop.z===D.zone&&Math.abs(P.x-D.drop.x)<10&&Math.abs(P.y-D.drop.y)<20){D.embers+=D.drop.n;toast(`Recovered ${D.drop.n.toLocaleString()} embers`,'#7fe0c0');D.drop=null;S.loot(2)}
 for(const p of PART){p.x+=p.vx;p.y+=p.vy;p.vy+=p.gr;p.life--}PART=PART.filter(p=>p.life>0);if(PART.length>600)PART.splice(0,PART.length-600);
 for(const n of NUMS){n.t--;n.y-=.35}NUMS=NUMS.filter(n=>n.t>0)}

/* ================= drawing ================= */
function drawPlayer(){const p=P,T=p.t,fl=p.inv>0&&p.state==='hurt'&&(T>>1)%2;const pose={t:frame,bob:0,leg:0,cape:2+Math.sin(frame*.08),arm:1.05,flash:fl};const pal=Object.assign({lantern:1},CL.pal);if(CL.wpn==='dagger')pal.dual=1;
 if(p.state==='run'){pose.leg=Math.sin(frame*.35)*2;pose.bob=Math.abs(Math.sin(frame*.35))>.7?-1:0;pose.cape=4+Math.sin(frame*.2)*1.5}
 else if(p.state==='air'){pose.leg=1.5;pose.cape=p.vy<0?1:5;pose.arm=.4}
 else if(p.state==='atk'){const dur=Math.max(14,22+CL.spd),a=p.combo%2===0?[1.3,-1.6]:[-2.1,1.3],k=clamp((T-dur*.2)/(dur*.32),0,1);pose.arm=a[0]+(a[1]-a[0])*k;pose.arm2=-pose.arm;pose.leg=1;pose.cape=3}
 else if(p.state==='heavy'){pose.arm=T<18?-2.6:Math.min(1.5,-2.6+(T-18)*.6);pose.bob=T<18?1:0;pose.leg=2;pose.cape=T<18?1:5}
 else if(p.state==='bash'){pose.bash=T>=8&&T<=16;pose.arm=.2;pose.leg=2}
 else if(p.state==='shoot'){pose.draw=Math.min(1,T/8);pose.arm=CL.ranged==='bolt'?(T<6?-.8:0):0}
 else if(p.state==='gather'){pose.arm=T%20<10?-1.6:.9;pose.bob=1}
 else if(p.state==='heal'||p.state==='rest'){pose.arm=1.3;pose.bob=p.state==='rest'?4:1}
 else if(p.state==='hurt'){pose.arm=-.5;pose.cape=6}
 else if(p.state==='cast'){pose.arm=T<10?-1.2:-.2;pose.cape=5;if(T<12&&frame%2===0)part(p.x+p.face*6,p.y-18,rnd(-1,1),-Math.random(),14,PATHS[SK.find(s=>s.id===p.ci).p].c,1,0,1)}
 if(p.state==='roll'||p.state==='dash'){g.save();g.translate(Math.round(p.x),Math.round(p.y-7));if(p.state==='roll')g.rotate(T*.42*p.rd);g.globalAlpha=p.state==='dash'?.5:1;R(-6,-6,12,12,pal.cape||pal.armor);R(-4,-4,8,8,pal.armor);R(2,-6,4,3,pal.hair||pal.helm||'#ccc');g.restore();P.lp=[p.x,p.y-7];return}
 if(p.state==='dead'){g.save();g.translate(Math.round(p.x),Math.round(p.y));g.rotate(-p.face*Math.min(1.45,T*.08));hum(0,0,p.face,pal,pose);g.restore();return}
 if(p.aegis>0){g.strokeStyle=`rgba(255,240,180,${.5+.3*Math.sin(frame*.3)})`;g.beginPath();g.arc(p.x,p.y-12,16,0,7);g.stroke()}
 hum(p.x,p.y,p.face,pal,pose);if(pose.lp)P.lp=pose.lp;
 if(p.state==='atk'){const dur=Math.max(14,22+CL.spd);if(T>=dur*.27&&T<=dur*.5){g.strokeStyle='rgba(255,240,210,.55)';g.lineWidth=1;g.beginPath();g.arc(p.x+p.face*2,p.y-16,CL.reach*.7,p.face>0?-1.2:Math.PI-1.3,p.face>0?1.3:Math.PI+1.2);g.stroke()}}
 if(p.blades>0)for(let i=0;i<3;i++){const a=frame*.12+i*2.09;R(p.x+Math.cos(a)*20-1|0,p.y-12+Math.sin(a)*12-3|0,2,6,'#a0b0ff')}}
function drawE(e){if(e.dead||e.vis===0)return;const d=e.d,T=e.t,f=(e.state==='hurt'||e.state==='stag')&&T<4;const pose={t:frame,flash:f,cape:2+Math.sin(frame*.06),leg:Math.abs(e.vx)>.2?Math.sin(frame*.25)*2:0,bob:0,arm:1};
 if(e.boss){drawBoss(e,pose);return}
 g.save();if(e.elite){g.translate(e.x,e.y);g.scale(1.3,1.3);g.translate(-e.x,-e.y)}
 if(d.spr==='hum'){const pal=PAL[d.pal];if(e.state==='wind'){pose.arm=-2.3;if(T>d.wind-8&&T%4<2)R(e.x+e.face*4|0,e.y-23|0,1,1,'#fff')}else if(e.state==='strike')pose.arm=T<6?-1.8+T*.5:1.3;if(d.ai==='ranged')pose.draw=e.state==='draw'?Math.min(1,T/30):0;hum(e.x,e.y,e.face,pal,pose)}
 else if(d.spr==='wolf')wolf(e.x,e.y,e.face,d,{t:frame,flash:f,run:Math.abs(e.vx)>.3||e.state==='leap',crouch:e.state==='crouch'});
 else if(d.spr==='spider')spider(e.x,e.y,e.face,1,{t:frame,flash:f},'#5a2a6a');
 else if(d.spr==='ghost')ghost(e.x,e.y,e.face,{t:frame,flash:f});
 else if(d.spr==='blob')blob(e.x,e.y,e.face,{t:frame,flash:f});
 else if(d.spr==='bat')bat(e.x,e.y,e.face,{t:frame,flash:f});
 else if(d.spr==='imp')imp(e.x,e.y,e.face,{t:frame,flash:f});
 else if(d.spr==='drake')drake(e.x,e.y,e.face,{t:frame,flash:f});
 else if(d.spr==='golem'){if(e.state==='wind')pose.arm=-2.2;else if(e.state==='strike')pose.arm=T<6?-1.6+T*.5:1.2;golem(e.x,e.y,e.face,1,pose)}
 g.restore();
 if(e.hp<e.max){const w=Math.max(12,e.w*e.sc+4)|0;R(e.x-w/2|0,e.y-e.h*(e.elite?1:1)-6|0,w,2,'#000');R(e.x-w/2|0,e.y-e.h-6|0,Math.max(0,w*e.hp/e.max)|0,2,e.elite?'#ff8a3a':'#c0303a')}
 if(e.elite&&!e.dead)R(e.x-1|0,e.y-e.h-10|0,3,3,'#ff8a3a')}
function drawBoss(e,pose){const b=e.b,T=e.t,sp=e.ph===2?.72:1;g.save();g.globalAlpha=e.vis==null?1:e.vis;
 const st=e.state;if(st==='slash'){const W=(e.combo?16:30)*sp;pose.arm=T<W?-2.4:Math.min(1.4,-2.4+(T-W)*.7);pose.wf=T<W?2:-3}else if(st==='charge'){pose.arm=T<34*sp?Math.PI-.2:0;pose.bob=T<34*sp?1:0}else if(st==='leap'){pose.bob=2;pose.arm=-2}else if(st==='air'||st==='dive'){pose.arm=-2.6;pose.cape=6;pose.wf=Math.sin(frame*.4)*4}else if(st==='stag'){pose.bob=4;pose.arm=1.6}else if(st==='roar'||st==='nova'||st==='summon'){pose.arm=-1.2;pose.bob=T%6<3?0:1}else if(st==='volley'||st==='rain'||st==='pillars'||st==='spikes'){pose.arm=-1.6}
 pose.hot=e.ph===2?'#ff3a2a':null;
 if(b.spr==='hum')hum(e.x,e.y,e.face,PAL.warden,pose);
 else if(b.spr==='lich'){hum(e.x,e.y,e.face,PAL.lich,pose);for(let i=0;i<3;i++){const a=frame*.05+i*2.1;R(e.x+Math.cos(a)*24|0,e.y-50+Math.sin(a)*8|0,4,4,'#d8d0c0');R(e.x+Math.cos(a)*24+1|0,e.y-49+Math.sin(a)*8|0,1,1,'#c07aff')}}
 else if(b.spr==='angel')hum(e.x,e.y,e.face,PAL.angel,pose);
 else if(b.spr==='demonlord')hum(e.x,e.y,e.face,PAL.demonlord,pose);
 else if(b.spr==='golem'){if(st==='slash')pose.arm=T<30*sp?-2.4:1.2;golem(e.x,e.y,e.face,2.6,pose,'#b07aff')}
 else if(b.spr==='spiderq')spiderQueen(e.x,e.y,e.face,pose);
 else if(b.spr==='dragon'){pose.mouth=st==='breath'&&T>20?4:st==='roar'?3:0;pose.neck=st==='slash'?(T<30*sp?-.4:.3):0;dragon(e.x,e.y,e.face,pose)}
 g.restore();
 if(e.novaR){g.strokeStyle=b.col;g.globalAlpha=.6;g.beginPath();g.arc(e.x,e.y-e.h/2,80*e.novaR,0,7);g.stroke();g.globalAlpha=1}}
function drawWorld(){const sol=LV.SOL;for(const s of sol){if(s.wall||s.x>camX+VW+10||s.x+s.w<camX-10)continue;g.fillStyle=ART.pat;g.fillRect(s.x,s.y,s.w,Math.min(s.h,260));
 g.fillStyle=ZONES[TZ].ground;g.fillRect(s.x,s.y,s.w,2);for(let gx=Math.max(s.x,camX-4|0);gx<Math.min(s.x+s.w,camX+VW+4);gx++){const h=Math.abs(Math.sin(gx*12.9898)*43758.5453)%1;if(h>.6){g.fillStyle=shade(ZONES[TZ].ground,20);g.fillRect(gx,s.y-1,1,1)}if(h>.95&&!ZONES[TZ].lava){g.fillStyle='#e8e4f0';g.fillRect(gx,s.y-2,1,1)}}}
 if(!bossDone()&&!LV.arena){const gx=LV.gateX,gy=topAt(gx+4);for(let y=-60;y<0;y+=2){g.fillStyle=`rgba(235,225,255,${.25+.2*Math.sin(frame*.05+y*.3)})`;g.fillRect(gx+Math.round(Math.sin(frame*.07+y*.2)*1.5),gy+y,4,2)}}
 if(LV.arena)drawPortal();else{const ex=LV.endX,ey=topAt(ex);R(ex-2,ey-60,4,60,'#2e2a34');R(ex-10,ey-60,20,3,'#2e2a34');R(ex-7,ey-56,14,16,'#8a6a32');R(ex-5,ey-53,10,11,bossDone()?'#ffd27a':'#2a2220');}
 for(const m of LV.msgs){const y=topAt(m.x);g.fillStyle=`rgba(255,150,60,${.5+.3*Math.sin(frame*.08+m.x)})`;g.fillRect(m.x-6,y-1,12,1);g.fillRect(m.x-3,y-2,6,1)}
 LV.shr.forEach((s,i)=>{const y=topAt(s.x),x=s.x,lit=litArr()[i];R(x-4,y-22,8,22,'#4a4455');R(x-6,y-3,12,3,'#4a4455');R(x-4,y-22,2,19,'#5a5466');R(x-4,y-30,8,8,'#8a6a32');R(x-2,y-28,4,5,lit?'#ffd27a':'#3a3030');if(lit){R(x-1,y-27,2,3,'#fff2c0');if(frame%6===0)part(x+rnd(-5,5),y-28,rnd(-.1,.1),-.3,60,'#ffd27a',1,0,1)}});
 if(D.drop&&D.drop.z===D.zone){g.fillStyle=`rgba(127,224,192,${.6+.3*Math.sin(frame*.1)})`;g.fillRect(D.drop.x-2|0,D.drop.y-6|0,4,4);if(frame%5===0)part(D.drop.x,D.drop.y-6,rnd(-.15,.15),-.4,40,'#7fe0c0',1,0,1)}
 for(const p of PICK){if(p.gold){R(p.x-1|0,p.y-3|0,3,3,'#e8c040');R(p.x|0,p.y-3|0,1,1,'#fff2a0')}else{const c=RAR[p.it.r].c;R(p.x-2|0,p.y-4|0,4,4,c);R(p.x-1|0,p.y-3|0,2,2,'#fff');if(p.it.r>=2){g.globalAlpha=.25+.1*Math.sin(frame*.1);R(p.x-1|0,p.y-40|0,2,36,c);g.globalAlpha=1}}}}
function drawHaz(){for(const h of HZ){if(h.t<h.delay){const a=.3+.4*((h.t>>2)%2);g.fillStyle=h.col;g.globalAlpha=a;g.fillRect(h.x-h.w/2|0,h.y-1,h.w,1);if(h.k==='rain'){const k=h.t/h.delay,yy=h.y-140+140*k;g.globalAlpha=.9;R(h.x-1|0,yy|0,h.rk==='spear'?2:3,h.rk==='spear'?10:4,h.rk==='blood'?'#c01a2a':h.rk==='crystal'?'#9a7aff':h.rk==='spear'?'#fff2c0':'#b07aff')}g.globalAlpha=1}
  else{const k=1-(h.t-h.delay)/20;g.globalAlpha=k;if(h.k==='pillar'){R(h.x-h.w/2|0,h.y-70,h.w,70,h.col);R(h.x-2|0,h.y-70,4,70,'#fff')}else if(h.k==='spike'){g.fillStyle=h.col;g.beginPath();g.moveTo(h.x-5,h.y);g.lineTo(h.x,h.y-22*Math.min(1,(h.t-h.delay+2)/4));g.lineTo(h.x+5,h.y);g.fill()}g.globalAlpha=1}}
 for(const h of PHZ){if(h.t<0)continue;if(h.t<h.delay){if(h.k==='meteor'){const k=h.t/h.delay;R(h.x-60+60*k-3|0,h.y-150+150*k-3|0,7,7,'#ff7a2a');R(h.x-60+60*k-1|0,h.y-150+150*k-1|0,3,3,'#ffe08a')}else if(h.k==='star'){const k=h.t/h.delay;R(h.x-1|0,h.y-120+120*k|0,2,4,'#e0c8ff')}g.fillStyle='rgba(255,220,150,.4)';g.fillRect(h.x-h.r|0,h.y-1,h.r*2,1)}else if(h.k==='smite'){g.globalAlpha=1-(h.t-h.delay)/12;R(h.x-5|0,h.y-90,10,90,'#fff2c0');g.globalAlpha=1}}
 for(const w of WAVES)R(w.x-2|0,w.y-6,4,6,w.col||'#ffb050');
 for(const a of EPR){if(a.k==='arrow'){const an=Math.atan2(a.vy,a.vx);for(let i=0;i<3;i++)R(a.x-Math.cos(an)*i*2|0,a.y-Math.sin(an)*i*2|0,1,1,'#cfc8b8')}else if(a.k==='web'){R(a.x-2|0,a.y-2|0,4,4,'rgba(230,230,240,.8)')}else if(a.k==='rock'){R(a.x-3|0,a.y-3|0,6,6,'#5a4a6a');R(a.x-1|0,a.y-2|0,2,2,'#9a7aff')}else{R(a.x-2|0,a.y-2|0,4,4,a.k==='fire'?'#ff8a3a':'#b07aff');R(a.x-1|0,a.y-1|0,2,2,'#fff')}}
 for(const o of PPR){if(o.k==='flame'){for(let k=-5;k<=5;k++)R(o.x+Math.sign(o.vx)*(3-Math.abs(k)*.5)|0,o.y+k|0,2,1,'#ffd060')}else if(o.k==='orb'){R(o.x-2|0,o.y-2|0,4,4,'#d8b8ff');R(o.x-3|0,o.y-1|0,6,2,'#8a4aff')}else if(o.k==='bolt'){const s=o.big?3:2;R(o.x-s|0,o.y-1|0,s*2,2,'#c07aff');R(o.x-1|0,o.y-1|0,2,2,'#fff')}else if(o.k==='arrow'){R(o.x-Math.sign(o.vx)*5|0,o.y|0,6,1,o.pierce?'#c0a0ff':'#cfc8b8');R(o.x|0,o.y-1|0,1,3,'#fff')}else if(o.k==='bomb'){R(o.x-2|0,o.y-2|0,4,4,'#3a2a2a');R(o.x|0,o.y-3|0,1,1,'#ffb050')}}
 for(const b of BOLT){g.strokeStyle=`rgba(170,210,255,${b.life/14})`;g.lineWidth=b.life>8?2:1;g.beginPath();b.pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}}
function lights(){g.globalCompositeOperation='lighter';const L=(x,y,r,col,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col.replace('A',a));gr.addColorStop(1,col.replace('A',0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)};
 L(P.lp[0],P.lp[1],P.state==='heal'?90:62,'rgba(255,180,80,A)',.26+Math.random()*.04);
 LV.shr.forEach((s,i)=>{if(litArr()[i])L(s.x,topAt(s.x)-26,54,'rgba(255,190,90,A)',.3)});if(bossDone())L(LV.endX,topAt(LV.endX)-48,80,'rgba(255,200,110,A)',.35);
 for(const [d,x] of LV.deco){if(x<camX-40||x>camX+VW+40)continue;if(d==='lamp'||d==='brazier')L(x,topAt(x)-(d==='lamp'?32:16),34,'rgba(255,170,70,A)',.3);else if(d==='crystal')L(x,topAt(x)-12,26,'rgba(150,110,255,A)',.25)}
 if(boss&&!boss.dead&&boss.vis)L(boss.x,boss.y-boss.h/2,boss.ph===2?70:40,'rgba(255,90,60,A)'.replace('255,90,60',hexRGB(boss.b.col)),boss.ph===2?.28:.14);
 for(const f of FIRE)L(f.x,f.y-3,14,'rgba(255,110,40,A)',.25);for(const p of PICK)if(p.it&&p.it.r>=2)L(p.x,p.y-4,16,'rgba('+hexRGB(RAR[p.it.r].c)+',A)',.3);
 if(ZONES[TZ].lava){const gr=g.createLinearGradient(0,camY+VH-60,0,camY+VH);gr.addColorStop(0,'rgba(255,80,20,0)');gr.addColorStop(1,'rgba(255,80,20,.25)');g.fillStyle=gr;g.fillRect(camX,camY+VH-60,VW,60)}
 for(const p of PART)if(p.add){g.fillStyle=p.c;g.globalAlpha=p.life/p.max;g.fillRect(p.x|0,p.y|0,p.s,p.s)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function hexRGB(h){const n=parseInt(h.slice(1),16);return `${n>>16},${n>>8&255},${n&255}`}
function tile(img,f,y){const w=img.width,o=-((camX*f)%w+w)%w;for(let x=o;x<VW;x+=w)g.drawImage(img,x|0,y|0)}
function fogBand(y,a,s){const c=ZONES[D.zone].fog,gr=g.createLinearGradient(0,y-18,0,y+18);gr.addColorStop(0,`rgba(${c},0)`);gr.addColorStop(.5,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,y-18,VW,36)}
function render(){g.setTransform(1,0,0,1,0,0);g.drawImage(ART.sky,0,0);const Z=ZONES[TZ];
 if(ART.paint&&ART.paint.complete&&ART.paint.naturalWidth){const o=-((camX*.06)%768+768)%768;for(let x=o;x<VW;x+=768)g.drawImage(ART.paint,x|0,-camY*.05|0,768,216);g.fillStyle='rgba(10,6,16,.35)';g.fillRect(0,0,VW,VH)}
 if(ART.tree){g.globalCompositeOperation='lighter';g.globalAlpha=.42+.08*Math.sin(frame*.02);g.drawImage(ART.tree,(110-camX*.04)|0,(-6-camY*.05)|0,170,113);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 if(Z.storm&&Math.random()<.004){g.fillStyle='rgba(200,160,255,.25)';g.fillRect(0,0,VW,VH)}
 fogBand(120-camY*.1,.12);tile(ART.far,.15,-camY*.15);fogBand(150-camY*.2,.16);tile(ART.mid,.4,-camY*.4+6);fogBand(178-camY*.4,.14);
 const sx=GS.shake?(Math.random()-.5)*shk:0,sy=GS.shake?(Math.random()-.5)*shk:0;g.setTransform(1,0,0,1,Math.round(-camX+sx),Math.round(-camY+sy));
 for(const [d,x] of LV.deco)if(x>camX-60&&x<camX+VW+60){const y=topAt(x);if(y<999)prop(d,x,y,frame)}
 drawWorld();drawNodes();drawNPCs();for(const e of E)if(!e.boss)drawE(e);if(boss)drawE(boss);drawAllies();drawPlayer();drawHaz();
 for(const p of PART)if(!p.add){g.globalAlpha=Math.min(1,p.life/p.max*2);g.fillStyle=p.c;g.fillRect(p.x|0,p.y|0,p.s,p.s)}g.globalAlpha=1;
 lights();for(const n of NUMS)num(n.x,n.y,n.v,n.c);
 g.setTransform(1,0,0,1,0,0);if(Z.cave){g.fillStyle='#05070c';for(let x=0;x<VW;x+=6){const h=8+Math.abs(Math.sin((x+camX*.6|0)*.13))*16;g.fillRect(x,0,6,h)}}
 for(const a of AMB){g.fillStyle=a.c;g.globalAlpha=a.a;g.fillRect(a.x|0,a.y|0,a.s,a.s)}g.globalAlpha=1;
 const vg=g.createRadialGradient(VW/2,VH/2,VH*.35,VW/2,VH/2,VH*.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vg;g.fillRect(0,0,VW,VH)}
function ambient(){const Z=ZONES[TZ],leaf=Z.lava?'#ff7a2a':Z.cave?'#8a7aff':Z.storm?'#b07aff':'#9a2228';while(AMB.length<40){const l=Math.random()<.35;AMB.push({l,x:l?Math.random()*VW*.8:Math.random()*VW,y:l?-5:VH+5,vx:l?.2+Math.random()*.4:rnd(-.1,.1),vy:l?.3+Math.random()*.4:-.2-Math.random()*.4,s:l?2:1,c:l?leaf:'#ffcf80',a:l?.7:.3+Math.random()*.6,ph:Math.random()*6})}
 for(const a of AMB){a.ph+=.03;a.x+=a.vx+Math.sin(a.ph)*(a.l?.4:.1);a.y+=a.vy;if(a.y<-10||a.y>VH+10||a.x>VW+10)a.dead=1}for(let i=AMB.length-1;i>=0;i--)if(AMB[i].dead)AMB.splice(i,1)}

/* ================= windows ================= */
const menuEl=$('#menu');let WIN=null;
function openWin(w){WIN=w;mode='menu';menuEl.classList.add('on');document.body.classList.add('inmenu');prompt(null);w.draw()}
function closeWin(){WIN=null;menuEl.classList.remove('on');document.body.classList.remove('inmenu');menuEl.innerHTML='';mode='play';if(P.state==='rest')P.state='idle'}
function cmd(){if(pr.U)return'up';if(pr.Dn)return'down';if(pr.L)return'left';if(pr.R)return'right';if(pr.ok||pr.jump||pr.atk||pr.use)return'ok';if(pr.roll||pr.menu||pr.back)return'back';if(pr.heavy||pr.alt)return'alt';if(pr.heal)return'tabL';if(pr.mana)return'tabR';for(let i=1;i<=5;i++)if(pr['s'+i])return's'+i;return null}
function menuInput(){const c=cmd();if(c&&WIN){WIN.key(c)}}
menuEl.addEventListener('click',e=>{if(!WIN)return;const t=e.target.closest('[data-c]');if(t){WIN.click&&WIN.click(t.dataset.c,t);return}if(e.target===menuEl&&WIN.back)WIN.back()});
/* list window */
function listWin(title,sub,items,back,extra='',wide){let idx=0;const w={draw(){menuEl.innerHTML=`<div class="box ${wide?'wide':''}"><h3>${title}</h3>${sub?`<p class="sub">${sub}</p>`:''}${extra}<div>${items.map((it,i)=>`<button class="it ${i===idx?'on':''}" data-c="${i}" ${it.dis?'disabled':''}><span>${it.ic?`<img src="${it.ic}" alt="">`:''}${it.t}</span>${it.r?`<small>${it.r}</small>`:''}</button>`).join('')}</div></div>`},
 key(c){if(c==='up'){idx=(idx-1+items.length)%items.length;S.ui();this.draw()}else if(c==='down'){idx=(idx+1)%items.length;S.ui();this.draw()}else if(c==='ok'){const it=items[idx];if(it&&!it.dis){S.ui();it.f()}}else if(c==='back'&&back)back()},click(c){idx=+c;const it=items[idx];if(it&&!it.dis){S.ui();it.f()}},back};openWin(w);return w}
function shrineMenu(i){P.state='rest';P.vx=0;if(RUN&&!RUN.safe){listWin('Wayshrine',esc(RUN.name),[{t:'Rest',r:'Restore and refill',f:()=>{refill();S.heal();closeWin()}},{t:'Level Up',f:levelWin},{t:'Inventory',f:()=>invWin2()},{t:'Abandon run',f:()=>confirmBox('Abandon this run? Rewards from the final chamber will be lost.',()=>{closeWin();endRun(false)})},{t:'Leave',f:closeWin}],closeWin);return}if(!RUN)D.sh[D.zone]=i;const n=`Wayshrine ${i?'of the Deep':'of the Gate'} · ${ZONES[D.zone].n}`;
 listWin(n,`${esc(SV.name)} · ${CL.n} · Level ${SV.lv}`,[{t:'Rest',r:'Restore and refill. Foes return.',f:()=>{refill();spawnAll();persist();S.heal();burst(LV.shr[i].x,topAt(LV.shr[i].x)-24,'#ffd27a',24);closeWin()}},{t:'Level Up',r:`${cost().toLocaleString()} embers`,f:levelWin},{t:'Skill Tree',r:`${D.sp} points`,f:skillWin},{t:'Smith',r:'Upgrade your weapon',f:smithWin},{t:'Merchant',r:'Buy and sell',f:()=>shopWin(0)},{t:'Travel',r:`${D.unl+1} of 7 zones`,f:travelWin},{t:'Hubs',r:'Story towns',f:hubWin},{t:'Gateways',r:'Tower · dungeons · raids · trials',f:gatewaysWin},{t:'Bounties',f:bountyWin},{t:'Companions',f:partyWin},{t:'Vault',r:`${D.marks} marks`,f:vaultWin},{t:'World Level',r:`${D.wl} of 9`,f:wlWin},{t:'Professions',r:'Craft and refine',f:profWin},{t:'Inventory',f:()=>invWin2()},{t:'Quit to Title',f:quit},{t:'Leave',f:closeWin}],closeWin)}
function pauseMenu(){gameMenu()}
const backTo=()=>P.state==='rest'?shrineMenu(D.sh[D.zone]):pauseMenu();
function quit(){persist();closeWin();mode='menu';$('#fade').style.opacity=1;setTimeout(()=>{if(window.parent!==window)window.parent.postMessage({aelmoor:'quit'},'*');else location.href='index.html'},900)}
/* level up */
function levelWin(){let idx=0;const w={draw(){const c=cost(),ok=D.embers>=c&&SV.lv<LV_CAP;menuEl.innerHTML=`<div class="box wide"><h3>Level Up</h3><p class="sub">Level ${SV.lv} of ${LV_CAP} · Embers ${D.embers.toLocaleString()} · Next level ${SV.lv>=LV_CAP?'—':c.toLocaleString()}</p>
 <div class="cols"><div>${STATS.map((s,i)=>`<button class="it ${i===idx?'on':''}" data-c="${i}" ${!ok||D.st[i]>=ST_CAP?'disabled':''}><span>${s.n}</span><small>${D.st[i]}${D.st[i]>=ST_CAP?' (max)':''}</small></button>`).join('')}</div>
 <div class="stats2"><b style="color:var(--hi)">${STATS[idx].n}</b><br>${STATS[idx].d}<br><br><span>Health</span> ${maxHP()}<br><span>Mana</span> ${maxMP()}<br><span>Stamina</span> ${maxST()}<br><span>Weapon damage</span> ${Math.round(power())}<br><span>Arcane / Shadow power</span> ${Math.round(spellPow(0))}<br><span>Fire / Holy power</span> ${Math.round(spellPow(1))}<br><span>Critical chance</span> ${(critC()*100).toFixed(1)}%<br><span>Armour</span> ${defense()}<br><span>Skill points</span> ${D.sp}<br><br><span>Enter or → adds a point. Each level grants a skill point.</span></div></div></div>`},
 key(c){if(c==='up'){idx=(idx+7)%8;this.draw()}else if(c==='down'){idx=(idx+1)%8;this.draw()}else if(c==='ok'||c==='right')this.add(idx);else if(c==='back')backTo()},
 add(i){const c=cost();if(D.embers<c||D.st[i]>=ST_CAP||SV.lv>=LV_CAP){S.clang();return}D.embers-=c;D.st[i]++;SV.lv=lvl();D.sp++;refill();S.lit();persist();this.draw()},click(c){idx=+c;this.add(idx)},back:backTo};openWin(w)}
/* skill tree */
function skillWin(){let idx=0;const avail=s=>{const prev=SK.find(o=>o.p===s.p&&SK.indexOf(o)===SK.indexOf(s)-1);return !has(s.id)&&(s.id.endsWith('1')||(prev&&has(prev.id)))};
 const w={draw(){const s=SK[idx],st=has(s.id)?'Learned':avail(s)?(D.sp>0?'Enter: learn (1 point)':'Needs a skill point'):'Locked: learn the skill above first';
  menuEl.innerHTML=`<div class="box wide"><h3>Skill Tree</h3><p class="sub">${D.sp} skill point${D.sp===1?'':'s'} · earn one each level</p><div class="tree">${PATHS.map((p,pi)=>`<div class="path" style="--pc:${p.c}"><h5 style="color:${p.c}">${p.n}</h5>${SK.filter(k=>k.p===pi).map(k=>{const i=SK.indexOf(k);return `<button class="node ${k.t==='pass'?'pass':''} ${has(k.id)?'got':avail(k)?'av':''} ${i===idx?'on':''}" data-c="${i}" aria-label="${k.n}"><img src="${k.ic}" alt=""></button>`}).join('')}</div>`).join('')}</div>
  <div class="tip"><h4 style="color:${PATHS[s.p].c}">${s.n}</h4><div class="ty">${PATHS[s.p].n} · ${s.t==='spell'?`Spell · ${s.c} MP`:'Passive'}</div>${s.d}<div class="acts">${st}${has(s.id)&&s.t==='spell'?' · Press 1–5 to place on your hotbar':''}</div><div class="acts">Hotbar: ${D.hot.map((h,i)=>`${i+1} ${h?SK.find(k=>k.id===h).n:'—'}`).join(' · ')}</div></div></div>`},
  key(c){if(c==='left'){idx=(idx+12)%16;this.draw()}else if(c==='right'){idx=(idx+4)%16;this.draw()}else if(c==='up'){idx=idx%4?idx-1:idx+3;this.draw()}else if(c==='down'){idx=idx%4===3?idx-3:idx+1;this.draw()}else if(c==='ok')this.learn();else if(c[0]==='s'){const s=SK[idx];if(has(s.id)&&s.t==='spell'){const n=+c[1]-1;D.hot=D.hot.map(h=>h===s.id?null:h);D.hot[n]=s.id;hotHTML();S.equip();this.draw()}}else if(c==='back')backTo()},
  learn(){const s=SK[idx];if(has(s.id)){if(s.t==='spell'&&!D.hot.includes(s.id)){const e=D.hot.indexOf(null);D.hot[e<0?0:e]=s.id;hotHTML();S.equip();this.draw()}return}if(!avail(s)||D.sp<1){S.clang();return}D.sp--;D.skills[s.id]=1;if(s.t==='spell'){const e=D.hot.indexOf(null);if(e>=0)D.hot[e]=s.id;hotHTML()}if(s.id==='a2')P.mp=maxMP();S.lit();persist();this.draw()},click(c){if(idx===+c)this.learn();else{idx=+c;this.draw()}},back:backTo};openWin(w)}
/* inventory */
const TABS=[['All',()=>true],['Weapons',i=>i.kind==='weapon'],['Armor',i=>!!i.slot],['Use',i=>i.kind==='use'],['Materials',i=>i.kind==='etc'],['Key',i=>i.kind==='key']];
function statLines(it){const l=[];if(it.atk)l.push(`Attack ${Math.round(it.atk*(1+(it.up||0)*.08))}${it.up?` (+${it.up})`:''} · scales with ${STATS.find(s=>s.k===SCALE[it.wt]).n}`);if(it.def)l.push(`Armour ${it.def}`);(it.af||[]).forEach(a=>l.push(`+${a.v}${AFFIX.find(x=>x.k===a.k).n}`));if(it.kind==='use')l.push(USE[it.u].d);if(it.kind==='key')l.push('Proof of a great foe vanquished.');if(it.kind==='etc')l.push('Crafting material. Used by the smith or sold to the merchant.');return l}
function compare(it){if(!(it.kind==='weapon'||it.slot))return'';const cur=D.eq[slotFor(it)];if(!cur||cur===it)return'';const a=it.atk?Math.round(it.atk*(1+(it.up||0)*.08))-Math.round(cur.atk*(1+(cur.up||0)*.08)):(it.def||0)-(cur.def||0);if(!a)return'';return `<div class="${a>0?'up':'dn'}">${a>0?'▲':'▼'} ${Math.abs(a)} ${it.atk?'attack':'armour'} versus equipped</div>`}
function invWin(back){let tab=0,idx=0,arm=0;const list=()=>D.inv.filter(TABS[tab][1]);
 const cell=(it,c,on,extra='')=>`<button class="slot ${on?'on':''}" data-c="${c}" style="--rc:${it?RAR[it.r].c:'#3a2e1e'};--rg:${it&&it.r>=3?RAR[it.r].c+'55':'transparent'}">${it?`<img src="${icon(it)}" alt="">${it.q>1?`<b>${it.q}</b>`:''}${it.up?`<i>+${it.up}</i>`:''}`:extra}</button>`;
 const w={sel(){if(idx<7){const s=EQS[idx][0];return{it:D.eq[s],eq:s}}const L=list();return{it:L[idx-7]}},
 draw(){const L=list(),{it,eq}=this.sel();idx=Math.min(idx,6+Math.max(1,L.length));
  menuEl.innerHTML=`<div class="box wide"><h3>Inventory</h3><p class="sub">◉ ${D.gold.toLocaleString()} gold · ${D.inv.length}/${invCap()} slots · Q/T switch tabs</p><div class="cols"><div><div class="eqs">${EQS.map(([s,n],i)=>cell(D.eq[s],i,i===idx,`<span style="font:400 calc(var(--k)*3.4px) Cinzel;color:var(--dim)">${n}</span>`)).join('')}</div>
  <div class="stats2"><span>Attack</span> ${Math.round(power())}<br><span>Armour</span> ${defense()}<br><span>Crit</span> ${(critC()*100).toFixed(1)}%<br><span>Health</span> ${maxHP()}</div></div>
  <div><div class="tabs">${TABS.map((t,i)=>`<button class="tab ${i===tab?'act':''}" data-c="t${i}">${t[0]}</button>`).join('')}</div><div class="grid">${Array.from({length:Math.max(32,Math.ceil(L.length/8)*8)},(_,i)=>cell(L[i],7+i,7+i===idx)).join('')}</div></div></div>
  <div class="tip">${it?`<h4 style="color:${RAR[it.r].c}">${esc(iname(it))}${it.q>1?` x${it.q}`:''}</h4><div class="ty">${RAR[it.r].n} ${it.kind==='weapon'?'weapon':it.slot||it.kind==='use'&&'consumable'||it.kind==='etc'&&'material'||'key item'}${it.t!=null&&it.kind!=='use'&&it.kind!=='etc'?` · tier ${it.t+1}`:''} · worth ${ivalue(it)} gold</div>${statLines(it).map(l=>`<div>${l}</div>`).join('')}${eq?'':compare(it)}
  <div class="acts">${eq?'Enter: unequip':it.kind==='use'?'Enter: use · K/X: set as pouch item':it.kind==='weapon'||it.slot?'Enter: equip · K/X twice: discard':it.kind==='etc'?'K/X twice: discard':''}${arm?' · <span style="color:#e07070">press again to discard</span>':''}</div>`:'<div class="ty">Empty slot</div>'}</div></div>`},
 key(c){const L=list(),max=6+L.length;if(c!=='alt')arm=0;
  if(c==='tabL'||c==='tabR'){tab=(tab+(c==='tabL'?5:1))%6;idx=7;S.ui()}
  else if(c==='left'){if(idx<7)idx=idx%2?idx-1:idx;else if((idx-7)%8===0)idx=Math.min(6,(Math.floor((idx-7)/8))*2+1);else idx--}
  else if(c==='right'){if(idx<7){if(idx%2===0&&idx<6)idx++;else idx=7+Math.min(L.length-1,Math.floor(idx/2)*8)}else idx=Math.min(max,idx+1)}
  else if(c==='up'){if(idx<7)idx=Math.max(0,idx-2);else if(idx-8>=7)idx-=8}
  else if(c==='down'){if(idx<7)idx=Math.min(6,idx+2);else idx=Math.min(max,idx+8)}
  else if(c==='ok')this.act();else if(c==='alt')this.alt();else if(c==='back'){back()}
  idx=Math.max(0,Math.min(Math.max(7,max),idx));S.ui();this.draw()},
 act(){const{it,eq}=this.sel();if(!it)return;if(eq)unequip(eq);else if(it.kind==='weapon'||it.slot)equip(it);else if(it.kind==='use')consume(it);persist()},
 alt(){const{it,eq}=this.sel();if(!it||eq)return;if(it.kind==='use'){D.pouch=pouchList().indexOf(it);toast(`Pouch: ${iname(it)}`,'#ddd3bf',icon(it));return}if(it.kind==='key')return;if(!arm){arm=1;return}arm=0;D.inv.splice(D.inv.indexOf(it),1);S.clang();persist()},
 click(c){if(c[0]==='t'){tab=+c.slice(1);idx=7;this.draw();return}const n=+c;if(n===idx)this.act();else idx=n;this.draw()},back};openWin(w)}
/* smith */
function smithWin(){const w={draw(){const wp=D.eq.weapon;if(!wp){menuEl.innerHTML=`<div class="box"><h3>Smith</h3><p class="sub">Equip a weapon first.</p><button class="it on" data-c="b">Back</button></div>`;return}
  const up=wp.up||0,gold=Math.round(120*(up+1)*(1+wp.t*.6)),mat=up<4?0:up<7?1:11,mq=up<4?up+1:up<7?up-2:up-6,have=(D.inv.find(i=>i.kind==='etc'&&i.e===mat)||{q:0}).q,ok=up<10&&D.gold>=gold&&have>=mq;
  menuEl.innerHTML=`<div class="box"><h3>Smith</h3><p class="sub">Temper your weapon up to +10. Each level adds 8% attack.</p><div class="card" style="justify-content:center"><img src="${icon(wp)}" alt="" style="width:calc(var(--k)*20px);height:calc(var(--k)*20px);border-color:${RAR[wp.r].c}"><div><b style="color:${RAR[wp.r].c};font:400 calc(var(--k)*6.5px) Cinzel">${esc(iname(wp))}</b><br>Attack ${Math.round(wp.atk*(1+up*.08))}${up<10?` → ${Math.round(wp.atk*(1+(up+1)*.08))}`:' (max)'}</div></div>
  ${up<10?`<div class="info" style="margin-top:calc(var(--k)*3px)"><span>Gold</span><b style="color:${D.gold>=gold?'inherit':'#e07070'}">${gold} (have ${D.gold})</b><span>${ETC[mat].n}</span><b style="color:${have>=mq?'inherit':'#e07070'}">${mq} (have ${have})</b></div>`:''}
  <button class="it on" data-c="u" ${ok?'':'disabled'}>Upgrade to +${up+1}</button><button class="it" data-c="b">Back</button></div>`;this.ok=ok;this.cost=[gold,mat,mq]},
  key(c){if(c==='ok')this.click('u');else if(c==='back')backTo()},click(c){if(c==='b')return backTo();if(c==='u'&&this.ok){const[gold,mat,mq]=this.cost,m=D.inv.find(i=>i.kind==='etc'&&i.e===mat);D.gold-=gold;m.q-=mq;if(m.q<=0)D.inv.splice(D.inv.indexOf(m),1);D.eq.weapon.up=(D.eq.weapon.up||0)+1;S.lit();persist();this.draw()}},back:backTo};openWin(w)}
/* merchant */
function shopWin(tab){const BUY=[['hp',120],['mp',120],['sp',150],['bf',320],['bomb',90],['food',60]];let idx=0;
 const w={items(){if(tab===0){const fl=D.fl<9?[{t:'Flask of Crimson (+1 charge)',r:`${900*(D.fl-2)} gold`,ic:'assets/it_hpflask.png',f:()=>this.buy(null,900*(D.fl-2),'fl')}]:[];const fm=D.flm<6?[{t:'Flask of Azure (+1 charge)',r:`${900*(D.flm-1)} gold`,ic:'assets/it_blueflask.png',f:()=>this.buy(null,900*(D.flm-1),'flm')}]:[];return BUY.map(([u,p])=>({t:USE[u].n,r:`${p} gold`,ic:USE[u].ic(0),f:()=>this.buy(u,p)})).concat(fl,fm)}
  return D.inv.filter(i=>i.kind!=='key').map(i=>({t:iname(i)+(i.q>1?` x${i.q}`:''),r:`${ivalue(i)} gold`,ic:icon(i),col:RAR[i.r].c,f:()=>{D.gold+=ivalue(i);if(i.q>1)i.q--;else D.inv.splice(D.inv.indexOf(i),1);S.coin();persist();this.draw()}}))},
  buy(u,p,fl){if(D.gold<p){S.clang();return}D.gold-=p;if(fl){D[fl]++;refill()}else addItem(genUse(u,1));S.coin();persist();this.draw()},
  draw(){const L=this.items();idx=Math.min(idx,Math.max(0,L.length-1));menuEl.innerHTML=`<div class="box"><h3>Merchant</h3><p class="sub">◉ ${D.gold.toLocaleString()} gold · Q/T switch</p><div class="tabs" style="justify-content:center"><button class="tab ${tab===0?'act':''}" data-c="t0">Buy</button><button class="tab ${tab===1?'act':''}" data-c="t1">Sell</button></div><div style="max-height:calc(var(--k)*110px);overflow:auto">${L.map((it,i)=>`<button class="it ${i===idx?'on':''}" data-c="${i}"><span style="color:${it.col||'inherit'}"><img src="${it.ic}" alt="">${esc(it.t)}</span><small>${it.r}</small></button>`).join('')||'<p class="sub">Nothing to sell.</p>'}</div><button class="it" data-c="b">Back</button></div>`;const on=menuEl.querySelector('.it.on');if(on)on.scrollIntoView({block:'nearest'})},
  key(c){const L=this.items();if(c==='up'){idx=Math.max(0,idx-1);this.draw()}else if(c==='down'){idx=Math.min(L.length-1,idx+1);this.draw()}else if(c==='ok'&&L[idx])L[idx].f();else if(c==='tabL'||c==='tabR'||c==='left'||c==='right'){tab=1-tab;idx=0;this.draw()}else if(c==='back')backTo()},
  click(c){if(c==='b')return backTo();if(c[0]==='t'){tab=+c[1];idx=0;this.draw();return}idx=+c;const L=this.items();if(L[idx])L[idx].f()},back:backTo};openWin(w)}
/* travel */
function travelWin(){listWin('Travel','Journey between the zones you have reached',ZONES.map((z,i)=>({t:`${z.n}`,r:i>D.unl?'Locked':D.done.includes(i)?'Cleared':`Boss: ${BOSSES[z.boss].n}`,ic:BOSSES[z.boss].art||'a/por0.jpg',dis:i>D.unl,f:()=>{closeWin();$('#fade').style.opacity=1;mode='menu';setTimeout(()=>{mode='play';loadZone(i,0)},900)}})).concat([{t:'Back',f:backTo}]),backTo)}
/* info windows */
function charWin(){listWin('Character',`${esc(SV.name)} · ${CL.n}`,[{t:'Back',f:pauseMenu}],pauseMenu,`<div class="card"><img src="a/cls${SV.o}.jpg" alt="" style="width:calc(var(--k)*40px);height:calc(var(--k)*90px)"><div class="info" style="margin:0"><span>Level</span><b>${SV.lv} / ${LV_CAP}</b>${STATS.map((s,i)=>`<span>${s.n}</span><b>${D.st[i]}</b>`).join('')}<span>Health</span><b>${Math.ceil(P.hp)} / ${maxHP()}</b><span>Mana</span><b>${Math.floor(P.mp)} / ${maxMP()}</b><span>Attack</span><b>${Math.round(power())}</b><span>Armour</span><b>${defense()}</b><span>Critical</span><b>${(critC()*100).toFixed(1)}%</b><span>Journey</span><b>${D.ng+1}</b></div></div><p class="sub">${CL.desc}</p>`)}
function questWin(){const q=ZONES.map((z,i)=>[`Defeat ${BOSSES[z.boss].n}, ${BOSSES[z.boss].t} — ${z.n}`,D.done.includes(i)]);listWin('Quest',`Journey ${D.ng+1} · Rekindle the seven lanterns`,[{t:'Back',f:pauseMenu}],pauseMenu,`<div class="qst">${q.map(([t,ok])=>`<div class="${ok?'ok':''}">${ok?'✓':'○'} ${t}</div>`).join('')}</div>`,1)}
function mapWin(){listWin('Map',ZONES[D.zone].n,[{t:'Back',f:pauseMenu}],pauseMenu,`<canvas id="bigmap" width="320" height="84"></canvas><p class="sub">White: you · Gold: wayshrines · Red: foes · Orange: elites · Teal: lost embers</p>`,1);mini($('#bigmap'),1)}
const ART_OF={wolf:'a/mon0.jpg',skel:'a/mon1.jpg',archer:'a/mon1.jpg',hollow:'a/mon2.jpg',spider:'a/mon3.jpg',bat:'a/mon4.jpg',imp:'a/mon4.jpg',ghost:'a/mon5.jpg',knight:'a/mon6.jpg',demon:'a/mon7.jpg',voidling:'a/eli1.jpg',construct:'a/eli3.jpg',drake:'a/eli4.jpg',hound:'a/eli5.jpg'};
function codexWin(){const foes=Object.keys(EN).map(k=>`<div class="${D.seen[k]?'':'no'}"><img src="${ART_OF[k]}" alt="">${D.seen[k]?EN[k].n:'???'}</div>`).join(''),bs=BOSSES.map((b,i)=>`<div class="${D.seen['b'+i]?'':'no'}"><img src="${b.art||'a/por0.jpg'}" alt="">${D.seen['b'+i]?b.n:'???'}</div>`).join('');
 listWin('Codex','Foes you have faced',[{t:'Back',f:pauseMenu}],pauseMenu,`<div class="codex">${foes}</div><p class="sub" style="margin-top:calc(var(--k)*4px)">Great foes</p><div class="codex">${bs}</div>`,1)}
function setWin(){const o=v=>v?'On':'Off',T=k=>()=>{GS[k]=GS[k]?0:1;store.set('aelmoor.game.v1',GS);if(drG)drG.gain.value=GS.snd?.03:0;setWin()};listWin('Settings','',[{t:'Sound',r:o(GS.snd),f:T('snd')},{t:'Screen shake',r:o(GS.shake),f:T('shake')},{t:'Minimap',r:o(GS.mini),f:T('mini')},{t:'Damage numbers',r:o(GS.nums),f:T('nums')},{t:'Back',f:pauseMenu}],pauseMenu)}
function ctrlWin(){listWin('Controls','',[{t:'Back',f:pauseMenu}],pauseMenu,`<div class="keys"><span>Move</span><b>A D · ← → · stick</b><span>Jump</span><b>Space · A button</b><span>Attack</span><b>J · Z · click · RB</b><span>Heavy / class skill</span><b>K · X · right-click · RT</b><span>Roll</span><b>L · Shift · B button</b><span>Spells</span><b>1–5 · G active · Tab cycle · LB / LT</b><span>Crimson / Azure flask</span><b>R · T · X button</b><span>Pouch item / cycle</span><b>B · V</b><span>Interact</span><b>E · W · Y button</b><span>Inventory</span><b>I</b><span>Menu</span><b>Esc · Start</b></div>`)}


/* ================= in-game menu system ================= */
let gmTile=0;
const TILES=[
 {n:'Equipment',d:'Change your weapon, armour, talismans and quick items.',ic:()=>'assets/it_sword.png',f:()=>equipWin()},
 {n:'Inventory',d:'Use, register or discard the things you carry.',ic:()=>'a/key10.png',f:()=>invWin2()},
 {n:'Status',d:'Attributes, derived stats, attack and defence.',ic:()=>`a/por${SV.o}.jpg`,f:()=>statusWin()},
 {n:'Skills',d:'Learn spells and passives; arrange your hotbar.',ic:()=>'a/sp7.png',f:skillWin},
 {n:'Quest',d:'The seven lanterns and the great foes who guard them.',ic:()=>'a/key7.png',f:questWin},
 {n:'Map',d:'The lay of this zone, its wayshrines and its foes.',ic:()=>'a/key3.png',f:mapWin},
 {n:'Codex',d:'Every foe and great foe you have faced.',ic:()=>'a/mat19.png',f:codexWin},
 {n:'Settings',d:'Sound, screen shake, minimap and damage numbers.',ic:()=>'a/key11.png',f:setWin},
 {n:'Controls',d:'Keyboard, gamepad and touch controls.',ic:()=>'a/key0.png',f:ctrlWin},
 {n:'System',d:'Resume, world level, or return to the title screen.',ic:()=>'a/key13.png',f:()=>sysWin()},
 {n:'Story',d:'Twelve acts, fifty chapters and the side quests of every hub.',ic:()=>'a/key6.png',f:()=>storyWin()},
 {n:'Gateways',d:'The Tower of Aelmoor, dungeons, raids and trials.',ic:()=>'a/key4.png',f:gatewaysWin},
 {n:'Bounties',d:'Daily and weekly bounties for gold, embers and marks.',ic:()=>'a/key5.png',f:bountyWin},
 {n:'Companions',d:'Hire allies and choose who travels with you.',ic:()=>'a/por3.jpg',f:partyWin},
 {n:'Achievements',d:'Deeds, titles and the marks they earn.',ic:()=>'a/key9.png',f:achWin},
 {n:'Vault',d:'Spend marks on legendary and mythic gear.',ic:()=>'a/gem8.png',f:vaultWin},
 {n:'Journal',d:'A log of your recent battles, loot and deeds.',ic:()=>'a/fd5.png',f:()=>journalWin()},
 {n:'World Level',d:'Raise the danger of Aelmoor for richer rewards and rarer loot.',ic:()=>'a/key14.png',f:wlWin},
 {n:'Professions',d:'Six gathering and twelve crafting professions, each from 1 to 100.',ic:()=>'a/mat0.png',f:profWin}];
const hints=a=>`<div class="gm-hints">${a.map(([k,t])=>`<span><kbd>${k}</kbd>${t}</span>`).join('')}</div>`;
function statusCard(){const r=(a,b)=>`<div class="gm-row"><span>${a}</span><b>${b}</b></div>`;return `<div class="gm-card"><div class="top"><img src="a/por${SV.o}.jpg" alt=""><div><b>${esc(SV.name)}</b><span style="font-size:calc(var(--k)*4.6px);color:var(--dim)">${CL.n}</span></div></div>
 ${D.title?r('Title',`“${esc(D.title)}”`):''}${r('Level',SV.lv)}${r('Health',`${Math.ceil(P.hp)} / ${maxHP()}`)}${r('Mana',`${Math.floor(P.mp)} / ${maxMP()}`)}${r('Stamina',maxST())}${r('Embers',D.embers.toLocaleString())}${r('Next level',cost().toLocaleString())}${r('Gold',D.gold.toLocaleString())}${r('Zone',ZONES[D.zone].n.replace('The ',''))}${r('Journey',D.ng+1)}${r('World Level',`${D.wl} / 9`)}${r('Marks',D.marks.toLocaleString())}${r('Story',D.story.done?'Complete':`Act ${D.story.a+1} · Ch. ${chNum()}`)}</div>`}
function gameMenu(){P.vx=0;const w={draw(){const t=TILES[gmTile];menuEl.innerHTML=`<div class="gm"><div><div class="gm-h">Menu <small>${ZONES[D.zone].n}</small></div><div class="gm-grid">${TILES.map((x,i)=>`<button class="gm-tile ${i===gmTile?'on':''}" data-c="${i}" aria-label="${x.n}"><img src="${x.ic()}" alt=""></button>`).join('')}</div><div class="gm-name">${t.n}</div><div class="gm-desc">${t.d}</div></div>${statusCard()}</div>${hints([['← →','Select'],['Enter','Open'],['I','Inventory'],['Esc','Close']])}`},
 key(c){const N=TILES.length;if(c==='left')gmTile=(gmTile+N-1)%N;else if(c==='right')gmTile=(gmTile+1)%N;else if(c==='up')gmTile=(gmTile+N-6)%N;else if(c==='down')gmTile=(gmTile+6)%N;else if(c==='ok'){S.ui();TILES[gmTile].f();return}else if(c==='back'){closeWin();return}else return;S.ui();this.draw()},
 click(c){const i=+c;if(i===gmTile)TILES[i].f();else{gmTile=i;S.ui();this.draw()}},back:closeWin};openWin(w)}
const gmBack=()=>P.state==='rest'?shrineMenu(D.sh[D.zone]):gameMenu();
/* confirmation dialog layered over any screen */
function confirmBox(text,yes,no){let i=1;const prev=WIN,w={draw(){const old=menuEl.querySelector('.cfm');if(old)old.remove();const d=document.createElement('div');d.className='cfm';d.innerHTML=`<div class="box"><p style="font:400 calc(var(--k)*6.5px) Cinzel,serif;color:var(--hi);margin:calc(var(--k)*2px) 0 calc(var(--k)*5px)">${text}</p><button class="it ${i===0?'on':''}" data-c="y">Yes</button><button class="it ${i===1?'on':''}" data-c="n">No</button></div>`;menuEl.appendChild(d)},
 key(c){if(c==='up'||c==='down'||c==='left'||c==='right'){i=1-i;S.ui();this.draw()}else if(c==='ok')this.click(i===0?'y':'n');else if(c==='back')this.click('n')},
 click(c){menuEl.querySelector('.cfm')&&menuEl.querySelector('.cfm').remove();WIN=prev;if(c==='y')yes();else{no&&no();prev&&prev.draw()}},back(){this.click('n')}};WIN=w;w.draw()}
/* equipment */
const EQG=[['Armament',['weapon','offhand']],['Armour',['helm','shoulders','chest','hands','belt','legs','boots']],['Talismans',['ring1','ring2','amulet']],['Quick Items',['q0','q1','q2','q3','q4']]];
const SLOTN={offhand:'Off-hand',shoulders:'Shoulders',belt:'Belt',legs:'Legs',boots:'Boots',weapon:'Weapon',helm:'Helm',chest:'Chest',hands:'Gauntlets',ring1:'Ring',ring2:'Ring',amulet:'Amulet',q0:'Quick 1',q1:'Quick 2',q2:'Quick 3',q3:'Quick 4',q4:'Quick 5'};
function snap(){return[['Attack',Math.round(power())],['Armour',defense()],['Health',maxHP()],['Mana',maxMP()],['Stamina',maxST()],['Arcane power',Math.round(spellPow(0))],['Fire power',Math.round(spellPow(1))],['Critical %',+(critC()*100).toFixed(1)],['Life steal %',+(steal()*100).toFixed(1)],['Ember gain %',Math.round(find()*100)]]}
function preview(s,cand){const base=snap();if(cand===undefined)return base.map(([n,v])=>[n,v,v]);const old=D.eq[s];if(cand)D.eq[s]=cand;else delete D.eq[s];const nw=snap();if(old)D.eq[s]=old;else delete D.eq[s];return base.map(([n,v],i)=>[n,v,nw[i][1]])}
function pvHTML(rows){return `<div class="pv">${rows.map(([n,a,b])=>`<span>${n}</span><b>${a}</b><i>→</i><b class="${b>a?'up':b<a?'dn':''}">${b}</b>`).join('')}</div>`}
function itemDetail(it,big=true){if(!it)return '<div class="ty">Empty</div>';return `<div class="dt">${big?`<img class="big-ic" src="${icon(it)}" alt="" style="--rc:${RAR[it.r].c}">`:''}<h4 style="color:${RAR[it.r].c}">${esc(iname(it))}${it.q>1?` x${it.q}`:''}</h4><div class="ty">${RAR[it.r].n} ${it.kind==='weapon'?'weapon':it.slot?it.slot:it.kind==='use'?'consumable':it.kind==='etc'?'material':'key item'} · worth ${ivalue(it)} gold</div>${statLines(it).map(l=>`<div>${l}</div>`).join('')}</div>`}
function equipWin(){D.quick=D.quick||[null,null,null,null,null];const order=EQG.flatMap(g=>g[1]);let si=0,list=null,li=0;
 const cands=s=>{if(s[0]==='q')return Object.keys(USE).filter(u=>D.inv.some(i=>i.kind==='use'&&i.u===u));const kind=s==='weapon'?'weapon':s.startsWith('ring')?'ring':s;return D.inv.filter(i=>kind==='weapon'?i.kind==='weapon':i.slot===kind)};
 const cur=s=>s[0]==='q'?(D.quick[+s[1]]?D.inv.find(i=>i.kind==='use'&&i.u===D.quick[+s[1]])||{kind:'use',u:D.quick[+s[1]],q:0,r:0}:null):D.eq[s];
 const cell=(s,i)=>{const it=cur(s);return `<button class="slot ${i===si&&!list?'on':''} ${i===si&&list?'ph':''}" data-c="s${i}" style="--rc:${it?RAR[it.r].c:'#3a2e1e'}" aria-label="${SLOTN[s]}">${it?`<img src="${icon(it)}" alt="">${it.kind==='use'?`<b>${it.q}</b>`:''}${it.up?`<i>+${it.up}</i>`:''}`:`<span style="font:400 calc(var(--k)*3.2px) Cinzel;color:var(--dim)">${SLOTN[s]}</span>`}</button>`};
 const w={draw(){const s=order[si],L=list?[null].concat(cands(s)):null;let mid,pv;
  if(list){mid=`<h5>Choose ${SLOTN[s]}</h5>`+L.map((c,i)=>{if(c===null)return `<button class="row ${i===li?'on':''}" data-c="l${i}"><span class="n">— Remove —</span></button>`;if(typeof c==='string'){const it=D.inv.find(x=>x.kind==='use'&&x.u===c);return `<button class="row ${i===li?'on':''}" data-c="l${i}"><img src="${icon(it)}" alt="" style="--rc:${RAR[it.r].c}"><span class="n">${USE[c].n}</span><small>x${it.q}</small></button>`}return `<button class="row ${i===li?'on':''}" data-c="l${i}"><img src="${icon(c)}" alt="" style="--rc:${RAR[c.r].c}"><span class="n" style="color:${RAR[c.r].c}">${esc(iname(c))}</span><small>${c.atk?'Atk '+Math.round(c.atk*(1+(c.up||0)*.08)):c.def?'Arm '+c.def:(c.af||[]).length+' bonus'}</small></button>`}).join('')+(L.length===1?'<p class="ty" style="font-size:calc(var(--k)*4.8px)">Nothing to equip here yet.</p>':'');
   const c=L[li];pv=s[0]==='q'?'':pvHTML(preview(s,c===null?null:c));mid+=`<div style="margin-top:calc(var(--k)*3px)">${c&&typeof c!=='string'?itemDetail(c,false):''}</div>`}
  else{mid=`<h5>${SLOTN[s]}</h5>`+itemDetail(cur(s));pv=s[0]==='q'?'<div class="ty" style="font-size:calc(var(--k)*4.8px)">Quick items are used with B and cycled with V.</div>':pvHTML(preview(s))}
  menuEl.innerHTML=`<div class="gs"><div class="gm-h">Equipment <small>${CL.n} · Level ${SV.lv}</small></div><div class="gs-cols" style="grid-template-columns:auto minmax(0,1.2fr) minmax(0,1fr)"><div class="pnl">${EQG.map(([n,sl])=>`<h5>${n}</h5><div class="eqgrp">${sl.map(x=>cell(x,order.indexOf(x))).join('')}</div>`).join('')}</div><div class="pnl">${mid}</div><div class="pnl"><h5>Status preview</h5>${pv}</div></div>${hints(list?[['↑ ↓','Choose'],['Enter','Equip'],['Esc','Back']]:[['Arrows','Slot'],['Enter','Change'],['K/X','Remove'],['Esc','Back']])}</div>`;const on=menuEl.querySelector('.row.on');if(on)on.scrollIntoView({block:'nearest'})},
  key(c){const s=order[si];if(list){const n=cands(s).length+1;if(c==='up')li=(li+n-1)%n;else if(c==='down')li=(li+1)%n;else if(c==='ok'){this.pick();return}else if(c==='back'){list=null}else return}
   else{if(c==='right')si=(si+1)%order.length;else if(c==='left')si=(si+order.length-1)%order.length;else if(c==='down')si=Math.min(order.length-1,si+4);else if(c==='up')si=Math.max(0,si-4);else if(c==='ok'){list=1;li=0}else if(c==='alt'){this.remove(s)}else if(c==='back'){gmBack();return}else return}S.ui();this.draw()},
  pick(){const s=order[si],c=[null].concat(cands(s))[li];if(c===null)this.remove(s);else if(s[0]==='q')D.quick[+s[1]]=c;else{const old=D.eq[s];D.inv.splice(D.inv.indexOf(c),1);D.eq[s]=c;if(old)D.inv.push(old);P.hp=Math.min(P.hp,maxHP());P.mp=Math.min(P.mp,maxMP())}S.equip();list=null;persist();this.draw()},
  remove(s){if(s[0]==='q')D.quick[+s[1]]=null;else unequip(s);S.equip();list=null;persist();this.draw()},
  click(c){if(c[0]==='s'){const i=+c.slice(1);if(i===si&&!list){list=1;li=0}else{si=i;list=null}this.draw()}else if(c[0]==='l'){const i=+c.slice(1);if(i===li)this.pick();else{li=i;this.draw()}}},back:gmBack};openWin(w)}
/* inventory */
const ITABS=[['Consumables','a/p_hp0.png',i=>i.kind==='use'],['Materials','a/mat5.png',i=>i.kind==='etc'],['Key Items','a/key3.png',i=>i.kind==='key'],['Weapons','assets/it_sword.png',i=>i.kind==='weapon'],['Armour','assets/it_helm.png',i=>['offhand','helm','shoulders','chest','hands','belt','legs','boots'].includes(i.slot)],['Talismans','a/rg0.png',i=>['ring','amulet'].includes(i.slot)]];
function invWin2(direct){let tab=0,idx=0,pop=null,pi=0;const back=direct?closeWin:gmBack;
 const list=()=>D.inv.filter(ITABS[tab][2]);
 const acts=it=>{const a=[];if(it.kind==='use'){a.push(['Use',()=>{consume(it)}]);a.push(['Register to quick slot',()=>{D.quick=D.quick||[null,null,null,null,null];if(!D.quick.includes(it.u)){const e=D.quick.indexOf(null);D.quick[e<0?0:e]=it.u}toast(`Quick item: ${iname(it)}`,'#ddd3bf',icon(it))}])}
  if(it.kind==='weapon'||it.slot)a.push(['Equip',()=>equip(it)]);if(it.kind!=='key')a.push(['Discard',()=>confirmBox(`Discard ${esc(iname(it))}${it.q>1?' (all)':''}?`,()=>{D.inv.splice(D.inv.indexOf(it),1);S.clang();persist();w.draw()})]);a.push(['Cancel',()=>{}]);return a};
 const w={draw(){const L=list();idx=Math.min(idx,Math.max(0,L.length-1));const it=L[idx];
  menuEl.innerHTML=`<div class="gs"><div class="gm-h">Inventory <small>${D.inv.length}/${invCap()} · ◉ ${D.gold.toLocaleString()} · Q/T change tab</small></div><div class="gtabs">${ITABS.map((t,i)=>`<button class="gtab ${i===tab?'act':''}" data-c="t${i}"><img src="${t[1]}" alt="">${t[0]}</button>`).join('')}</div>
  <div class="gs-cols" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="pnl">${L.length?L.map((x,i)=>`<button class="row ${i===idx?'on':''}" data-c="${i}"><img src="${icon(x)}" alt="" style="--rc:${RAR[x.r].c}"><span class="n" style="color:${x.kind==='use'||x.kind==='etc'?'inherit':RAR[x.r].c}">${esc(iname(x))}</span><small>${x.q>1?'x'+x.q:(D.quick||[]).includes(x.u)?'Quick':''}</small></button>`).join(''):'<p class="ty" style="font-size:calc(var(--k)*5px)">Nothing here yet.</p>'}</div>
  <div class="pnl">${itemDetail(it)}${it&&(it.kind==='weapon'||it.slot)?compare(it):''}${pop?`<div class="pop">${pop.map((a,i)=>`<button class="it ${i===pi?'on':''}" data-c="p${i}">${a[0]}</button>`).join('')}</div>`:''}</div></div>${hints([['↑ ↓','Select'],['Q / T','Tab'],['Enter','Actions'],['Esc','Back']])}</div>`;const on=menuEl.querySelector('.row.on');if(on)on.scrollIntoView({block:'nearest'})},
  key(c){const L=list();if(pop){if(c==='up')pi=(pi+pop.length-1)%pop.length;else if(c==='down')pi=(pi+1)%pop.length;else if(c==='ok'){const f=pop[pi][1];pop=null;f();persist()}else if(c==='back')pop=null;else return;S.ui();if(WIN===this)this.draw();return}
   if(c==='up')idx=Math.max(0,idx-1);else if(c==='down')idx=Math.min(L.length-1,idx+1);else if(c==='tabL'||c==='left'){tab=(tab+5)%6;idx=0}else if(c==='tabR'||c==='right'){tab=(tab+1)%6;idx=0}else if(c==='ok'){if(L[idx]){pop=acts(L[idx]);pi=0}}else if(c==='back'){back();return}else return;S.ui();this.draw()},
  click(c){if(c[0]==='t'){tab=+c.slice(1);idx=0;pop=null}else if(c[0]==='p'){const f=pop[+c.slice(1)][1];pop=null;f();persist();if(WIN!==this)return}else{const i=+c;if(i===idx&&list()[i]){pop=acts(list()[i]);pi=0}else{idx=i;pop=null}}this.draw()},back};openWin(w)}
/* status */
function statusWin(){const r=(a,b)=>`<div class="gm-row"><span>${a}</span><b>${b}</b></div>`;const w={draw(){menuEl.innerHTML=`<div class="gs"><div class="gm-h">Status <small>${esc(SV.name)} · ${CL.n}</small></div><div class="gs-cols st3">
 <div class="pnl"><h5>Attributes</h5>${r('Level',`${SV.lv} / ${LV_CAP}`)}${r('Embers held',D.embers.toLocaleString())}${r('Next level',cost().toLocaleString())}${STATS.map((s,i)=>r(s.n,D.st[i])).join('')}${r('Skill points',D.sp)}</div>
 <div class="pnl"><h5>Vitals</h5>${r('Health',`${Math.ceil(P.hp)} / ${maxHP()}`)}${r('Mana',`${Math.floor(P.mp)} / ${maxMP()}`)}${r('Stamina',maxST())}${r('Crimson flask',`${P.flask} / ${D.fl}`)}${r('Azure flask',`${P.mana} / ${D.flm}`)}${r('Journey',D.ng+1)}${r('Great foes felled',`${D.done.length} / 7`)}${r('Gold',D.gold.toLocaleString())}</div>
 <div class="pnl"><h5>Attack and defence</h5>${r('Weapon',D.eq.weapon?esc(iname(D.eq.weapon)):'Unarmed')}${r('Weapon attack',Math.round(power()))}${r('Scales with',STATS.find(s=>s.k===SCALE[CL.wpn]).n)}${r('Arcane / Shadow power',Math.round(spellPow(0)))}${r('Fire / Holy power',Math.round(spellPow(1)))}${r('Armour',defense())}${r('Damage taken',Math.round(100/(100+defense()*1.6)*(has('h2')?.88:1)*100)+'%')}${r('Critical chance',(critC()*100).toFixed(1)+'%')}${r('Life steal',(steal()*100).toFixed(1)+'%')}${r('Ember gain',Math.round(find()*100)+'%')}</div></div>${hints([['Esc','Back']])}</div>`},
 key(c){if(c==='back'||c==='ok')gmBack()},click(){},back:gmBack};openWin(w)}
/* credits */
function creditsWin(){const roles=['Created by','Game Director','Design','World and Story','Art','Programming','Music and Sound','Quality Assurance'];listWin('Credits','Lanterns of Aelmoor · Go-Quest',[{t:'Back',f:sysWin}],sysWin,`<div class="info">${roles.map(r=>`<span>${r}</span><b>ArkansasIo</b>`).join('')}</div><p class="sub">© 2026 ArkansasIo</p>`)}
/* system */
function sysWin(){listWin('System',`${esc(SV.name)} · last saved at the wayshrine`,[{t:'Resume',f:closeWin},{t:'World Level',r:`${D.wl} of 9`,f:wlWin},...(RUN&&!RUN.safe?[{t:'Abandon run',f:()=>confirmBox('Abandon this run?',()=>{closeWin();endRun(false)})}]:[]),{t:'Settings',f:setWin},{t:'Controls',f:ctrlWin},{t:'Credits',r:'ArkansasIo',f:creditsWin},{t:'Return to Title',f:()=>confirmBox('Return to the title screen? Progress is saved.',quit)}],gameMenu)}


/* ================= runs: tower, dungeons, raids, trials ================= */
function genArena(theme,hub){const r=rng(theme*31+(RUN&&RUN.floor||0)*7+(hub?999:0)),SOL=[{x:-60,y:170,w:860,h:400,g:1},{x:-10,y:-400,w:30,h:800,wall:1},{x:740,y:-400,w:30,h:800,wall:1}];
 if(!hub)SOL.push({x:150,y:130,w:70,h:6,plat:1},{x:520,y:130,w:70,h:6,plat:1},{x:335,y:98,w:70,h:6,plat:1});
 const Z=ZONES[theme],deco=[];if(hub){[['house',90],['tree',190],['stall',300],['house',420],['well',505],['banner',560],['house',650],['lamp',240],['lamp',470],['lamp',610]].forEach(d=>deco.push(d))}else for(let x=40;x<720;x+=60+r()*40|0)deco.push([Z.deco[r()*Z.deco.length|0],x]);
 return{arena:1,hub:!!hub,SOL,shr:hub?[{x:120}]:[],msgs:[],spawns:[],deco,gateX:-999,arenaL:20,arenaR:720,endX:690,W:740}}
const towerTier=f=>(f-1)/10,towerTheme=f=>Math.floor((f-1)/15)%7;
function towerWaves(f){if(f%10===0)return[{boss:(f/10-1)%7,hm:1+f/70}];const n=1+(f%10>=4?1:0)+(f%10>=8?1:0),c=3+Math.floor(f/12);return Array.from({length:n},(_,i)=>({count:c+i,elite:f%5===0&&i===n-1?1:0}))}
function runSpec(kind,a,b){const ng=D.ng*7;
 if(kind==='tower')return{kind,floor:a,name:`Tower of Aelmoor · Floor ${a}`,tier:towerTier(a),theme:towerTheme(a),waves:towerWaves(a),mods:{}};
 if(kind==='dungeon'){const dg=DUNGEONS[a],df=DIFFS[b];return{kind,i:a,diff:b,name:`${dg.n} · ${df.n}`,theme:dg.z,tier:dg.z+df.t,bi:ZONES[dg.z].boss,hm:df.hm,mods:{}}}
 if(kind==='raid'){const rd=RAIDS[a];return{kind,i:a,name:rd.n,theme:rd.theme,tier:rd.tier,bosses:rd.bosses,ri:0,hm:2.4,waves:[{boss:rd.bosses[0],hm:2.4}],mods:{}}}
 if(kind==='trial'){const tr=TRIALS[a],bz=ZONES[Math.min(6,D.unl)].boss,w=tr.kind==='boss'?[{boss:bz,hm:1.3}]:Array.from({length:tr.waves},(_,i)=>({count:3+i}));if(tr.boss)w.push({boss:bz,hm:1.2});return{kind,i:a,name:tr.n,theme:Math.min(6,D.unl),tier:D.unl+2,waves:w,mods:Object.assign({},tr.mods),timer:tr.mods.timer||null}}
 if(kind==='hub'){const h=HUBS[a];return{kind,i:a,name:h.n,theme:h.theme,tier:0,waves:[],mods:{},safe:1}}}
function startRun(spec,keepHP){if(fight){toast('You cannot leave a fight with a great foe','#e07070');return}closeWin();RUN=spec;RUN.lit=[1,0];$('#fade').style.opacity=1;mode='menu';setTimeout(()=>{buildRun(keepHP);mode='play'},700)}
function buildRun(keep){const s=RUN,carry=keep&&P?{hp:P.hp,mp:P.mp,flask:P.flask,mana:P.mana}:null;TZ=s.theme;
 if(s.kind==='dungeon'){LV=genLevel(s.theme,7+s.i*3+s.diff,1.45);const fl=LV.spawns.filter(p=>!p[3]);for(let k=0;k<3&&fl.length;k++){const p=fl[(fl.length*(k+1)/4)|0];LV.spawns.push([ZONES[s.theme].elite,p[1]+20,p[2],1])}LV.shr=[LV.shr[0]]}
 else LV=genArena(s.theme,s.kind==='hub');
 ART=buildZone(s.theme);P=newPlayer(s.kind==='hub'?LV.shr[0].x+30:70);if(carry)Object.assign(P,carry);s.wave=0;s.cleared=0;s.bossDead=0;s.wt=s.kind==='hub'?0:100;spawnAll();addNodes();if(s.kind==='hub')spawnNPCs(s.i);else NPCS=[];
 camX=0;PICK=[];$('#fade').style.opacity=0;area(s.name,s.kind==='hub'?HUBS[s.i].sub:s.kind==='tower'?`Tier ${Math.floor(s.tier)+1}`:s.kind==='dungeon'?'Dungeon':s.kind==='raid'?'Raid':TRIALS[s.i].d);log(`Entered ${s.name}`,'sys')}
function spawnWave(w){if(w.boss!=null){const b=mkBoss(w.boss,430,w.hm||1);b.state='intro';b.t=0;E.push(b);boss=b;fight=true;$('#boss').style.display='block';$('#boss .nm').textContent=`${b.b.n}, ${b.b.t}`;bossCard(b.b);S.roar();return}
 const pool=ZONES[RUN.theme].pool;for(let i=0;i<w.count;i++){const ty=pick(pool),d=EN[ty];let x=rnd(LV.arenaL+60,LV.arenaR-60);if(Math.abs(x-P.x)<70)x=clamp(x+(x<P.x?-90:90),LV.arenaL+40,LV.arenaR-40);const e=mkE(ty,x,d.fly?120:topAt(x),i<(w.elite||0));e.state=d.ai==='melee'||d.ai==='lunge'?'chase':'idle';E.push(e);burst(x,(d.fly?120:topAt(x))-8,'#b07aff',14,1.4,-.02)}}
function runTick(){if(RUN.timer!=null&&mode==='play'&&P.state!=='dead'){RUN.timer--;if(RUN.timer<=0){toast('Time has run out','#e07070');die();return}}
 if(!LV.arena||RUN.cleared||RUN.safe)return;if(E.some(e=>!e.dead))return;if(RUN.wt>0){RUN.wt--;return}
 if(RUN.wave<RUN.waves.length){spawnWave(RUN.waves[RUN.wave++]);RUN.wt=70;if(RUN.waves.length>1)toast(`Wave ${RUN.wave} of ${RUN.waves.length}`,'#f2deaa')}else roomClear()}
function roomClear(){const s=RUN;s.cleared=1;fight=false;boss=null;$('#boss').style.display='none';S.lit();
 if(s.kind==='tower'){const f=s.floor,t=tier();D.tower=Math.max(D.tower,f);const g=Math.round(30*f*(1+D.ng)),em=Math.round(160*(1+t*1.2)*find()),mk=2+(f/10|0);D.gold+=g;D.embers+=em;D.marks+=mk;log(`Floor ${f} cleared: ${em} embers, ${g} gold, ${mk} marks`,'loot');
  if(f%10===0){D.marks+=25+f;PICK.push({x:360,y:120,vx:0,vy:-2,it:genItem(randGear(),t,f>=50?5:4)});big(`FLOOR ${f} CONQUERED`,'gold',2600)}else big('FLOOR CLEARED','gold',1800);bump('tower');storyEv('tower');s.next=f<100?`Ascend to floor ${f+1}`:'Claim the summit'}
 else if(s.kind==='raid'){big(s.ri<s.bosses.length-1?'CHAMBER CLEARED':'RAID CLEARED','gold',2400);s.next=s.ri<s.bosses.length-1?'Advance to the next chamber':'Claim raid rewards'}
 else{big('TRIAL COMPLETE','gold',2400);s.next='Claim trial rewards'}persist()}
function portalMenu(){const s=RUN;if(s.kind==='tower'){if(s.floor>=100)return runClear();listWin(s.name,`Highest floor ${D.tower}`,[{t:`Ascend to floor ${s.floor+1}`,r:`Tier ${Math.floor(towerTier(s.floor+1))+1}${(s.floor+1)%10===0?' · Great foe':''}`,f:()=>{closeWin();const n=runSpec('tower',s.floor+1);if((s.floor+1)%10===1){startRun(n,false)}else startRun(n,true)}},{t:'Leave the tower',r:'Your rewards are kept',f:()=>{closeWin();endRun(true)}}],closeWin)}
 else if(s.kind==='raid'&&s.ri<s.bosses.length-1){s.ri++;s.waves=[{boss:s.bosses[s.ri],hm:s.hm}];refill();startRun(s,false)}else runClear()}
function runClear(){const s=RUN,t=tier(),lines=[];let em=0,g=0,mk=0;const items=[];
 if(s.kind==='dungeon'){em=Math.round(3000*(1+t)*find());g=Math.round(500*(1+t));mk=DIFFS[s.diff].mk;const first=(D.dng[s.i]==null||D.dng[s.i]<s.diff);if(first){mk*=2;lines.push('First clear at this difficulty: double marks')}D.dng[s.i]=Math.max(D.dng[s.i]==null?-1:D.dng[s.i],s.diff);D.dngClears=(D.dngClears||0)+1;for(let k=0;k<2;k++)items.push(genItem(randGear(),t,rollR(t,1+s.diff)));bump('dungeon');storyEv('dungeon')}
 else if(s.kind==='raid'){em=Math.round(8000*(1+t)*find());g=Math.round(1500*(1+t));mk=120*(s.i+1);D.raid[s.i]=1;for(let k=0;k<2;k++)items.push(genItem(randGear(),t,Math.random()<.35?5:4));bump('raid');storyEv('raid')}
 else if(s.kind==='trial'){em=Math.round(4000*(1+t)*find());g=Math.round(800*(1+t));mk=60;D.trial[s.i]=1;items.push(genItem(pick(['weapon','ring','amulet']),t,rollR(t,2)));bump('trial');storyEv('trial')}
 else if(s.kind==='tower'){mk=500;lines.push('You stand atop the hundredth floor.');items.push(genItem('weapon',t,5))}
 D.embers+=em;D.gold+=g;D.marks+=mk;items.forEach(it=>{addItem(it);D.found=Math.max(D.found||0,it.r)});persist();checkAch();
 const rl=[`✦ ${em.toLocaleString()} embers`,`◉ ${g.toLocaleString()} gold`,`◆ ${mk} marks`].concat(items.map(it=>`<span style="color:${RAR[it.r].c}">${esc(iname(it))}</span>`)).concat(lines);
 listWin(`${s.kind==='dungeon'?'Dungeon':s.kind==='raid'?'Raid':s.kind==='trial'?'Trial':'Tower'} Complete`,esc(s.name),[{t:`Return to ${ZONES[D.zone].n}`,f:()=>{closeWin();endRun(true)}}],()=>{closeWin();endRun(true)},`<div class="qst">${rl.map(l=>`<div>${l}</div>`).join('')}</div>`)}
function endRun(ok){RUN=null;fight=false;boss=null;NPCS=[];$('#boss').style.display='none';$('#fade').style.opacity=1;mode='menu';setTimeout(()=>{mode='play';loadZone(D.zone,D.sh[D.zone])},700)}
function runBossDown(){RUN.bossDead=1;fight=false;$('#boss').style.display='none';setTimeout(()=>{big('GREAT FOE VANQUISHED','gold',3200);S.lit()},700)}
function drawPortal(){if(!RUN||!RUN.cleared)return;const x=LV.endX,y=topAt(x);for(let i=0;i<24;i++){const a=frame*.06+i*.26,rx=10,ry=22;R(x+Math.cos(a)*rx|0,y-26+Math.sin(a)*ry|0,2,2,i%2?'#b07aff':'#ffd27a')}g.globalAlpha=.35;R(x-6,y-44,12,40,'#c8a0ff');g.globalAlpha=1}

/* ================= companions ================= */
function spawnAllies(){ALLIES=(D.party||[]).filter(i=>D.hired.includes(i)).slice(0,2).map((i,k)=>{const c=CLASSES[ALLY_DEF[i].c],m=Math.round(maxHP()*.8);return{i,k,c,n:ALLY_DEF[i].n,x:P.x-16-k*14,y:P.y,vx:0,vy:0,w:8,h:22,face:1,onG:true,hp:m,max:m,cd:0,hcd:0,t:99,down:0}});partyHTML()}
function tgt(e){if(!ALLIES.length)return P;if(!e.tgT||e.tgT<frame){e.tgT=frame+45;let best=P,bd=P.state==='dead'?1e9:Math.abs(P.x-e.x);for(const a of ALLIES)if(!a.down){const d=Math.abs(a.x-e.x);if(d<bd){bd=d;best=a}}e.tg=best}if(e.tg!==P&&e.tg.down)e.tg=P;return e.tg}
function hurtT(T,dmg,from){if(T===P)hurtP(dmg,from);else hurtAlly(T,dmg)}
function hurtAlly(a,dmg){if(a.down)return;a.hp-=dmg*100/(100+defense()*1.3);burst(a.x,a.y-12,'#9a1a20',6,1.4,.12);if(a.hp<=0){a.hp=0;a.down=600;log(`${a.n} has fallen`,'combat');toast(`${a.n} has fallen`,'#e07070')}}
function hurtAlliesNear(x,y,r,dmg){for(const a of ALLIES)if(!a.down&&Math.abs(a.x-x)<r&&Math.abs(a.y-y)<34)hurtAlly(a,dmg)}
function updAllies(){for(const a of ALLIES){a.t++;if(a.down>0){a.down--;if(a.down===0){a.hp=a.max*.5;burst(a.x,a.y-12,'#ffd27a',16);log(`${a.n} rises again`,'combat')}continue}
 if(a.cd>0)a.cd--;if(a.hcd>0)a.hcd--;let tg=null,bd=170;for(const e of E){if(e.dead||e.vis===0)continue;const d=Math.abs(e.x-a.x);if(d<bd&&Math.abs(e.y-a.y)<70){bd=d;tg=e}}
 const c=a.c,ranged=!!c.ranged,reach=ranged?130:(c.reach||22)*.85;
 if(ALLY_DEF[a.i].c===3&&a.hcd<=0&&P.state!=='dead'){const low=[P,...ALLIES].find(o=>o!==a&&!o.down&&(o===P?P.hp<maxHP()*.55:o.hp<o.max*.5));if(low){if(low===P)P.hp=Math.min(maxHP(),P.hp+maxHP()*.22);else low.hp=Math.min(low.max,low.hp+low.max*.4);burst(low.x,low.y-12,'#ffd27a',20,1.4,-.02);a.hcd=420;log(`${a.n} heals ${low===P?'you':low.n}`,'combat')}}
 if(tg){a.face=Math.sign(tg.x-a.x)||1;const d=Math.abs(tg.x-a.x);a.vx=d>reach?a.face*1.5:0;if(d<=reach+4&&a.cd<=0){a.t=0;a.cd=ranged?50:c.spd<0?26:42;const dmg=power()*.4*(c.mul||1)*(1+tier()*.1);
  if(ranged)PPR.push({k:c.ranged==='bolt'?'bolt':'arrow',x:a.x+a.face*6,y:a.y-15,vx:a.face*4,vy:c.ranged==='bolt'?0:-.2,g:c.ranged==='bolt'?0:.03,life:90,dmg,hit:new Set(),ally:1});else{dmgE(tg,dmg,10,0,false);S.swing()}}}
 else if(P){const fx=P.x-P.face*(18+a.k*14),d=fx-a.x;a.vx=Math.abs(d)>6?Math.sign(d)*Math.min(1.9,Math.abs(d)*.08+.6):0;if(a.vx)a.face=Math.sign(a.vx)}
 const ox=a.x;move(a);if(a.onG&&Math.abs(a.vx)>.1&&Math.abs(a.x-ox)<.05)a.vy=-6.2;
 if(Math.hypot(a.x-P.x,a.y-P.y)>260||a.y>320){a.x=P.x-P.face*14;a.y=P.y;a.vy=0}}}
function drawAllies(){for(const a of ALLIES){const pal=Object.assign({},a.c.pal);if(a.c.wpn==='dagger')pal.dual=1;const pose={t:frame,leg:Math.abs(a.vx)>.2?Math.sin(frame*.3+a.k)*2:0,cape:2+Math.sin(frame*.08),arm:a.t<12?-2+a.t*.3:1.05,draw:a.c.ranged?Math.min(1,a.t/8):0};
 if(a.down){g.save();g.globalAlpha=.45;g.translate(Math.round(a.x),Math.round(a.y));g.rotate(-a.face*1.4);hum(0,0,a.face,pal,pose);g.restore();continue}
 hum(a.x,a.y,a.face,pal,pose);R(a.x-6|0,a.y-30|0,12,2,'#000');R(a.x-6|0,a.y-30|0,Math.max(0,12*a.hp/a.max)|0,2,'#5fc06a');R(a.x-1|0,a.y-34|0,2,2,'#7fe0c0')}}
function partyHTML(){$('#party').innerHTML=ALLIES.map(a=>`<div class="pm"><img src="a/por${ALLY_DEF[a.i].c}.jpg" alt=""><div><b>${a.n}</b><span class="pb"><i data-a="${a.k}"></i></span></div></div>`).join('')}

/* ================= hubs & NPCs ================= */
let NPCS=[];
function spawnNPCs(h){const act=ACTS.findIndex(a=>a.hub===h),list=[];if(act>=0)list.push({k:'story',n:ACTS[act].giver,pal:ACTS[act].pal,x:230,act});
 SIDE.filter(q=>q.h===h).forEach((q,i)=>list.push({k:'side',n:q.giver,pal:q.pal,x:i?520:370,q}));
 list.push({k:'board',n:'Bounty Board',x:300,board:1},{k:'gate',n:'Gatekeeper',pal:'npcGate',x:610},{k:'party',n:'Captain of Companions',pal:'npcKnight',x:460},{k:'vault',n:'Vault-Keeper',pal:'npcVendor',x:670});
 NPCS=list.map(o=>Object.assign(o,{y:topAt(o.x),face:o.x<P.x?1:-1}))}
function npcMark(o){if(o.k==='story'){const st=D.story;if(st.a===o.act&&ACTS[st.a].ch[st.c].o.k==='talk')return '!';return ''}if(o.k==='side'){const s=D.sq[o.q.id];if(!s)return storyAct()>=o.q.h?'!':'';if(s.st==='active'&&sqDone(o.q))return '?';return ''}if(o.k==='board')return bountyReady()?'?':'';return ''}
function drawNPCs(){for(const o of NPCS){if(o.board){R(o.x-9,o.y-22,18,14,'#5a3a20');R(o.x-8,o.y-21,16,12,'#8a6a3a');R(o.x-6,o.y-19,5,4,'#e8e0d0');R(o.x+1,o.y-18,5,5,'#e8e0d0');R(o.x-7,o.y-8,2,8,'#3a2410');R(o.x+5,o.y-8,2,8,'#3a2410')}else{o.face=P.x<o.x?-1:1;hum(o.x,o.y,o.face,PAL[o.pal],{t:frame+o.x,bob:0,leg:0,cape:2+Math.sin(frame*.05),arm:1.2})}
 const m=npcMark(o);if(m){const y=o.y-38+Math.round(Math.sin(frame*.1)*1.5),c=m==='!'?'#ffd040':'#7fe0ff';if(m==='!'){R(o.x-1,y,2,5,c);R(o.x-1,y+6,2,2,c)}else{R(o.x-2,y,4,1,c);R(o.x+1,y+1,1,2,c);R(o.x-1,y+3,2,1,c);R(o.x-1,y+6,2,2,c)}}}}
function dialog(name,lines,opts,portrait){let i=0;const w={draw(){const last=i>=lines.length-1;menuEl.innerHTML=`<div class="dlg"><div class="dlg-in">${portrait?`<img src="${portrait}" alt="">`:''}<div><b>${esc(name)}</b><p>${lines[i]}</p>${last&&opts?opts.map((o,k)=>`<button class="it ${k===w.k?'on':''}" data-c="o${k}">${o.t}</button>`).join(''):`<small>Enter to continue</small>`}</div></div></div>`},k:0,
 key(c){const last=i>=lines.length-1;if(!last){if(c==='ok'){i++;S.ui();this.draw()}else if(c==='back')closeWin();return}if(!opts){if(c==='ok'||c==='back')closeWin();return}if(c==='up'||c==='down'){this.k=(this.k+(c==='up'?opts.length-1:1))%opts.length;S.ui();this.draw()}else if(c==='ok'){S.ui();opts[this.k].f()}else if(c==='back')closeWin()},
 click(c){if(c[0]==='o')opts[+c.slice(1)].f();else this.key('ok')},back:closeWin};menuEl.onclick=null;openWin(w);menuEl.querySelector('.dlg')&&menuEl.querySelector('.dlg').addEventListener('click',e=>{if(!e.target.closest('[data-c]'))w.key('ok')})}
function talkNPC(o){if(o.k==='story'){const st=D.story,act=ACTS[o.act],ch=act.ch[st.c];
  if(st.done&&o.act===11)return dialog(o.n,EPILOGUE,null);
  if(st.a===o.act&&ch.o.k==='talk'){const lines=st.c===0?act.intro:EPILOGUE;dialog(o.n,lines,[{t:st.c===0?`Accept: Act ${roman(o.act+1)} · ${act.n}`:'Complete the story',f:()=>{closeWin();completeChapter()}},{t:'Not yet',f:closeWin}])}
  else dialog(o.n,[st.a===o.act?`${ch.d} Return to me when it is done… or when you need a friendly face.`:st.a>o.act?'You have already done more for this place than anyone. Go on.':'Come back when you are further along your road.'],null)}
 else if(o.k==='side'){const q=o.q,s=D.sq[q.id];if(storyAct()<q.h)return dialog(o.n,['I have nothing for you yet.'],null);
  if(!s)dialog(o.n,q.lines,[{t:`Accept: ${q.n}`,f:()=>{D.sq[q.id]={st:'active',p:0};log(`Side quest accepted: ${q.n}`,'sys');toast(`Side quest: ${q.n}`,'#f2deaa');persist();closeWin()}},{t:'Not now',f:closeWin}]);
  else if(s.st==='done')dialog(o.n,['Thank you again. Aelmoor owes you.'],null);
  else if(sqDone(q))dialog(o.n,['You did it. Here, take this.'],[{t:'Claim reward',f:()=>{claimSide(q);closeWin()}}]);
  else dialog(o.n,[`${q.d} (${sqProg(q)})`],null)}
 else if(o.k==='board')bountyWin();else if(o.k==='gate')gatewaysWin();else if(o.k==='party')partyWin();else if(o.k==='vault')vaultWin()}
const roman=n=>['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n-1];

/* ================= story & quests ================= */
const storyAct=()=>D.story.done?11:D.story.a;
function objDone(o,p){if(o.k==='lit')return(D.lit[o.z]||[]).every(Boolean)&&(D.lit[o.z]||[]).length>=2;if(o.k==='boss')return D.done.includes(o.z);if(o.k==='dungeon')return o.i!=null?(D.dng[o.i]!=null&&D.dng[o.i]>=o.d):Object.values(D.dng).some(v=>v>=o.d);if(o.k==='raid')return !!D.raid[o.i];if(o.k==='tower')return D.tower>=o.f;if(o.k==='trial')return Object.keys(D.trial).length>=o.n;if(o.k==='level')return SV.lv>=o.lv;if(o.k==='give')return((D.inv.find(i=>i.kind==='etc'&&i.e===o.e)||{q:0}).q)>=o.n;if(o.k==='pay')return D.gold>=o.n;return(p||0)>=(o.n||1)}
function objProg(o,p){if(o.k==='kill')return `${p||0}/${o.n}`;if(o.k==='tower')return `${Math.min(D.tower,o.f)}/${o.f}`;if(o.k==='trial')return `${Math.min(Object.keys(D.trial).length,o.n)}/${o.n}`;if(o.k==='level')return `${Math.min(SV.lv,o.lv)}/${o.lv}`;if(o.k==='give')return `${Math.min((D.inv.find(i=>i.kind==='etc'&&i.e===o.e)||{q:0}).q,o.n)}/${o.n}`;if(o.k==='pay')return `${Math.min(D.gold,o.n)}/${o.n} gold`;return objDone(o,p)?'Done':'In progress'}
const sqDone=q=>objDone(q.o,(D.sq[q.id]||{}).p),sqProg=q=>objProg(q.o,(D.sq[q.id]||{}).p);
function curCh(){const st=D.story;return st.done?null:ACTS[st.a].ch[st.c]}
function storyEv(k,data={}){const st=D.story,ch=curCh();if(ch){const o=ch.o;let hit=false;
  if(o.k==='kill'&&k==='kill'&&(!o.ty||o.ty===data.ty)&&(o.z==null||(!RUN&&D.zone===o.z))){st.p=(st.p||0)+1;hit=true}
  if(o.k==='reach'&&k==='reach'&&data.z===o.z)st.p=1;
  if(o.k!=='talk'&&objDone(o,st.p))completeChapter();else if(hit&&st.p%5===0)toast(`${ch.n}: ${objProg(o,st.p)}`,'#f2deaa')}
 for(const q of SIDE){const s=D.sq[q.id];if(!s||s.st!=='active')continue;if(q.o.k==='kill'&&k==='kill'&&(!q.o.ty||q.o.ty===data.ty)){s.p=(s.p||0)+1;if(s.p===q.o.n)toast(`${q.n}: return to ${q.giver}`,'#7fe0ff')}}}
function completeChapter(){const st=D.story,act=ACTS[st.a],ch=act.ch[st.c],a=st.a,last=st.c===act.ch.length-1;const em=Math.round(500*(a+1)*(1+a*.5)),g=200*(a+1);D.embers+=em;D.gold+=g;D.marks+=10;
 log(`Chapter complete: ${ch.n}`,'sys');toast(`Chapter complete: ${ch.n}`,'#ffd27a');
 if(last){if(a===11){st.done=1;big('THE STORY IS COMPLETE','gold',4000)}else{st.a++;st.c=0;D.sp++;addItem(genItem(randGear(),Math.max(tier(),a),4));big(`ACT ${roman(a+1)} COMPLETE`,'gold',3200);toast(`New hub: ${HUBS[ACTS[st.a].hub].n}`,'#7fe0ff')}}
 else{st.c++;if(!last&&chNum()%1===0)big(`CHAPTER ${chNum()}`,'gold',1800)}st.p=0;S.lit();persist();const n=curCh();if(n&&n.o.k!=='talk'&&objDone(n.o,0))setTimeout(completeChapter,600)}
function chNum(){let n=0;for(let i=0;i<D.story.a;i++)n+=ACTS[i].ch.length;return n+D.story.c+1}
function claimSide(q){const s=D.sq[q.id],rw=q.rw;if(q.o.k==='give'){const it=D.inv.find(i=>i.kind==='etc'&&i.e===q.o.e);it.q-=q.o.n;if(it.q<=0)D.inv.splice(D.inv.indexOf(it),1)}if(q.o.k==='pay')D.gold-=q.o.n;
 s.st='done';if(rw.gold)D.gold+=rw.gold;if(rw.embers)D.embers+=Math.round(rw.embers*(1+D.ng));if(rw.marks)D.marks+=rw.marks;if(rw.item){const it=genItem(randGear(),Math.max(tier(),q.h),rw.item);addItem(it);toast(iname(it),RAR[it.r].c,icon(it))}
 log(`Side quest complete: ${q.n}`,'sys');toast(`Side quest complete: ${q.n}`,'#ffd27a');S.lit();persist();checkAch()}
function storyWin(tab=0){let idx=0;const w={draw(){const st=D.story;let body='';
  if(tab===0){body=ACTS.map((a,ai)=>{const state=st.done||ai<st.a?'ok':ai===st.a?'cur':'lock';return `<div class="act ${state}"><b>Act ${roman(ai+1)} · ${a.n}</b><small>${HUBS[a.hub].n}</small>${state==='lock'?'':`<div>${a.ch.map((c,ci)=>{const done=st.done||ai<st.a||(ai===st.a&&ci<st.c),cur=ai===st.a&&ci===st.c&&!st.done;return `<div class="${done?'okc':cur?'curc':'lockc'}">${done?'✓':cur?'▸':'○'} ${c.n}${cur?` — <i>${c.d}</i> <em>${objProg(c.o,st.p)}</em>`:''}</div>`}).join('')}</div>`}</div>`}).join('')}
  else{body=SIDE.map(q=>{const s=D.sq[q.id];const st2=!s?(storyAct()>=q.h?'Available':'Locked'):s.st==='done'?'Complete':sqDone(q)?'Ready to turn in':sqProg(q);return `<div class="act ${s&&s.st==='done'?'ok':s?'cur':'lock'}"><b>${q.n}</b><small>${q.giver} · ${HUBS[q.h].n}</small><div>${q.d} <em>${st2}</em></div></div>`}).join('')}
  menuEl.innerHTML=`<div class="gs"><div class="gm-h">Story <small>Chapter ${st.done?50:chNum()} of 50 · ${D.story.done?'Complete':`Act ${roman(st.a+1)}`}</small></div><div class="gtabs"><button class="gtab ${tab===0?'act':''}" data-c="t0">Main story</button><button class="gtab ${tab===1?'act':''}" data-c="t1">Side quests</button><button class="gtab" data-c="hub">Travel to a hub</button></div><div class="pnl" style="flex:1">${body}</div>${hints([['Q / T','Tab'],['H','Hubs'],['Esc','Back']])}</div>`;const c=menuEl.querySelector('.act.cur');if(c&&tab===0)c.scrollIntoView({block:'nearest'})},
 key(c){if(c==='tabL'||c==='tabR'||c==='left'||c==='right'){tab=1-tab;S.ui();this.draw()}else if(c==='ok')hubWin();else if(c==='back')gmBack()},click(c){if(c==='hub')return hubWin();tab=+c[1];this.draw()},back:gmBack};openWin(w)}
function hubWin(){const n=storyAct();listWin('Hubs','Safe towns with quest-givers, a wayshrine and the gateways',HUBS.map((h,i)=>({t:h.n,r:i>ACTS[Math.min(n,11)].hub?'Locked':`Act ${roman(ACTS.findIndex(a=>a.hub===i)+1)}`,dis:i>ACTS[Math.min(n,11)].hub,f:()=>startRun(runSpec('hub',i))})).concat([{t:'Back',f:gmBack}]),gmBack)}

/* ================= gateways ================= */
const recLv=t=>Math.round(10+t*38);
function gatewaysWin(){if(RUN&&!RUN.safe){toast('Finish or abandon your current run first','#e07070');return}listWin('Gateways','Tower, dungeons, raids and trials',[
 {t:'Tower of Aelmoor',r:`Highest floor ${D.tower} / 100`,ic:'a/key4.png',f:towerWin},{t:'Dungeons',r:`${Object.keys(D.dng).length} of 7 cleared`,ic:'a/key2.png',f:dungeonWin},{t:'Raids',r:`${Object.keys(D.raid).length} of ${RAIDS.length} cleared`,ic:'a/key14.png',f:raidWin},{t:'Trials',r:`${Object.keys(D.trial).length} of ${TRIALS.length} complete`,ic:'a/key8.png',f:trialWin},{t:'Back',f:()=>RUN&&RUN.safe?closeWin():gmBack()}],()=>RUN&&RUN.safe?closeWin():gmBack())}
function towerWin(){const top=Math.min(100,D.tower+1),opts=[{t:`Continue at floor ${top}`,r:`Recommended level ${recLv(towerTier(top)+D.ng*7)}`,f:()=>startRun(runSpec('tower',top))}];for(let f=1;f<top;f+=10)opts.push({t:`Floor ${f}`,r:`Recommended level ${recLv(towerTier(f)+D.ng*7)}`,f:()=>startRun(runSpec('tower',f))});opts.push({t:'Back',f:gatewaysWin});listWin('Tower of Aelmoor','A hundred floors of waves. A great foe waits every tenth floor.',opts,gatewaysWin)}
function dungeonWin(){listWin('Dungeons','Long delves with elites and a great foe. Three difficulties.',DUNGEONS.map((d,i)=>({t:d.n,r:i>D.unl?'Locked: reach its zone':D.dng[i]!=null?`Best: ${DIFFS[D.dng[i]].n}`:'Not cleared',ic:BOSSES[ZONES[d.z].boss].art||'a/por0.jpg',dis:i>D.unl,f:()=>listWin(d.n,ZONES[d.z].n,DIFFS.map((df,k)=>({t:df.n,r:`Recommended level ${recLv(d.z+df.t+D.ng*7)} · ${df.mk} marks`,f:()=>startRun(runSpec('dungeon',i,k))})).concat([{t:'Back',f:dungeonWin}]),dungeonWin)})).concat([{t:'Back',f:gatewaysWin}]),gatewaysWin)}
function raidWin(){listWin('Raids','Chains of empowered great foes. Bring companions.',RAIDS.map((r,i)=>({t:r.n,r:D.unl<r.need-1&&!D.ng?`Locked: reach zone ${r.need}`:`${r.bosses.map(b=>BOSSES[b].n).join(', ')} · level ${recLv(r.tier+D.ng*7)}`,ic:BOSSES[r.bosses[r.bosses.length-1]].art||'a/por0.jpg',dis:D.unl<r.need-1&&!D.ng,f:()=>{refill();startRun(runSpec('raid',i))}})).concat([{t:'Back',f:gatewaysWin}]),gatewaysWin)}
function trialWin(){listWin('Trials','Challenges with special rules',TRIALS.map((t,i)=>({t:t.n,r:`${D.trial[i]?'✓ ':''}${t.d}`,f:()=>{refill();startRun(runSpec('trial',i))}})).concat([{t:'Back',f:gatewaysWin}]),gatewaysWin)}

/* ================= bounties ================= */
function hashS(s){let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483647;return h}
const dayKey=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`},weekKey=()=>{const d=new Date(),j=new Date(d.getFullYear(),0,1);return d.getFullYear()+'w'+Math.ceil(((d-j)/864e5+j.getDay()+1)/7)};
function mkB(k,n,ty,wk){const t=Math.max(D.unl,1),rw=wk?{gold:2500*t,embers:6000*t,marks:120}:{gold:500*t,embers:1500*t,marks:25};const nm={kill:ty?`Defeat ${n} ${EN[ty].n}${n>1?'s':''}`:`Defeat ${n} foes`,tower:`Clear ${n} tower floor${n>1?'s':''}`,dungeon:`Complete ${n} dungeon${n>1?'s':''}`,trial:`Complete ${n} trial${n>1?'s':''}`,raid:`Clear ${n} raid${n>1?'s':''}`,boss:`Defeat ${n} great foe${n>1?'s':''}`,gold:`Collect ${n} gold`}[k];return{k,n,ty,p:0,d:nm,rw,wk:!!wk}}
function rollBounties(){const b=D.bounty||(D.bounty={});const dk=dayKey(),wk=weekKey();if(b.day!==dk){const r=rng(hashS(dk)),pool=ZONES[Math.min(6,D.unl)].pool,ty=pool[r()*pool.length|0];b.day=dk;b.list=[mkB('kill',10,ty),mkB('kill',30),[mkB('tower',3),mkB('dungeon',1),mkB('trial',1),mkB('gold',800)][r()*4|0]]}
 if(b.week!==wk){const r=rng(hashS(wk));b.week=wk;b.wlist=[mkB('kill',200,null,1),mkB('boss',3,null,1),r()<.5?mkB('raid',1,null,1):mkB('tower',15,null,1)]}}
function bump(k,ty,amt=1){const b=D.bounty;if(!b)return;for(const q of[...(b.list||[]),...(b.wlist||[])]){if(q.claimed||q.k!==k)continue;if(q.ty&&q.ty!==ty)continue;q.p=Math.min(q.n,q.p+amt)}}
const bountyReady=()=>{const b=D.bounty;return b&&[...(b.list||[]),...(b.wlist||[])].some(q=>!q.claimed&&q.p>=q.n)};
function bountyWin(){rollBounties();const b=D.bounty,all=[...b.list,...b.wlist];listWin('Bounty Board','Daily bounties reset each day; weekly bounties each week',all.map(q=>({t:`${q.wk?'Weekly · ':'Daily · '}${q.d}`,r:q.claimed?'Claimed':q.p>=q.n?'Claim reward':`${q.p}/${q.n}`,dis:q.claimed||q.p<q.n,f:()=>{q.claimed=1;D.gold+=q.rw.gold;D.embers+=q.rw.embers;D.marks+=q.rw.marks;if(q.wk){const it=genItem(randGear(),tier(),4);addItem(it);toast(iname(it),RAR[it.r].c,icon(it))}log(`Bounty complete: ${q.d}`,'loot');S.coin();persist();bountyWin()}})).concat([{t:'Back',f:()=>RUN&&RUN.safe?closeWin():gmBack()}]),()=>RUN&&RUN.safe?closeWin():gmBack(),`<p class="sub">Daily reward: gold, embers and 25 marks · Weekly: a legendary item and 120 marks</p>`,1)}

/* ================= achievements & titles ================= */
const ACH=[['first','First Light','Defeat your first great foe.','Lantern-Bearer',()=>D.done.length>=1||D.ng>0],['seven','Seven Lanterns','Defeat all seven great foes.','Rekindler',()=>D.done.length>=7||D.ng>0],['story','Lightbringer','Complete the twelve-act story.','Lightbringer',()=>!!D.story.done],['act6','Halfway Home','Complete Act VI.','Pilgrim of Aelmoor',()=>D.story.a>=6||D.story.done],['side','Good Neighbour','Complete 10 side quests.','Good Neighbour',()=>Object.values(D.sq).filter(s=>s.st==='done').length>=10],['ng','Endless Journey','Begin a second journey.','Wanderer Eternal',()=>D.ng>=1],
 ['t10','Climber','Reach floor 10 of the tower.','Climber',()=>D.tower>=10],['t25','Spireborn','Reach floor 25.','Spireborn',()=>D.tower>=25],['t50','Skywalker','Reach floor 50.','Skywalker',()=>D.tower>=50],['t100','Summit','Conquer all 100 floors.','Master of the Tower',()=>D.tower>=100],
 ['dng','Delver','Clear any dungeon.','Delver',()=>Object.keys(D.dng).length>0],['dngN','Nightmare Delver','Clear a dungeon on Nightmare.','Nightmare Delver',()=>Object.values(D.dng).some(v=>v>=2)],['dngA','Deep Explorer','Clear all seven dungeons.','Deep Explorer',()=>Object.keys(D.dng).length>=7],
 ['raid','Raider','Clear a raid.','Raider',()=>Object.keys(D.raid).length>0],['raidA','Raid Legend','Clear every raid.','Raid Legend',()=>Object.keys(D.raid).length>=RAIDS.length],['trial','Tested','Complete a trial.','Tested',()=>Object.keys(D.trial).length>0],['trialA','Unbroken','Complete every trial.','Unbroken',()=>Object.keys(D.trial).length>=TRIALS.length],
 ['lv50','Seasoned','Reach level 50.','Seasoned',()=>SV.lv>=50],['lv100','Veteran','Reach level 100.','Veteran',()=>SV.lv>=100],['lv250','Champion','Reach level 250.','Champion',()=>SV.lv>=250],['lv500','Ascendant','Reach level 500.','Ascendant',()=>SV.lv>=500],['lv720','Paragon','Reach the level cap of 720.','Paragon',()=>SV.lv>=720],
 ['k100','Slayer','Defeat 100 foes.','Slayer',()=>D.kills>=100],['k1000','Reaper','Defeat 1,000 foes.','Reaper',()=>D.kills>=1000],['leg','Golden Light','Find a legendary item.','Fortunate',()=>(D.found||0)>=4],['myth','Crimson Light','Find a mythic item.','Fortune-Favoured',()=>(D.found||0)>=5],
 ['party','Fellowship','Travel with two companions.','Captain',()=>(D.party||[]).length>=2],['smith','Forgemaster','Temper a weapon to +10.','Forgemaster',()=>[D.eq.weapon,...D.inv].some(i=>i&&i.up>=10)],['rich','Hoarder','Hold 100,000 gold.','Hoarder',()=>D.gold>=100000],['bounty','Bounty Hunter','Claim a weekly bounty.','Bounty Hunter',()=>!!(D.bounty&&(D.bounty.wlist||[]).some(q=>q.claimed))]];
function checkAch(){for(const [id,n,,title,f] of ACH){if(D.ach[id])continue;let ok=false;try{ok=f()}catch(e){}if(ok){D.ach[id]=1;D.marks+=25;toast(`Achievement: ${n} · title “${title}”`,'#ffd27a','a/key9.png');log(`Achievement unlocked: ${n}`,'sys');S.loot(3)}}}
function achWin(){let idx=0;const w={draw(){const got=ACH.filter(a=>D.ach[a[0]]).length;menuEl.innerHTML=`<div class="gs"><div class="gm-h">Achievements <small>${got} of ${ACH.length} · Title: ${D.title?`“${esc(D.title)}”`:'none'}</small></div><div class="pnl" style="flex:1">${ACH.map(([id,n,d,t],i)=>`<button class="row ${i===idx?'on':''}" data-c="${i}" style="opacity:${D.ach[id]?1:.45}"><img src="a/key9.png" alt="" style="filter:${D.ach[id]?'none':'grayscale(1)'}"><span class="n">${n}</span><small>${d} · Title “${t}”${D.title===t?' (worn)':''}</small></button>`).join('')}</div>${hints([['↑ ↓','Select'],['Enter','Wear title'],['Esc','Back']])}</div>`;const on=menuEl.querySelector('.row.on');if(on)on.scrollIntoView({block:'nearest'})},
 key(c){if(c==='up')idx=(idx+ACH.length-1)%ACH.length;else if(c==='down')idx=(idx+1)%ACH.length;else if(c==='ok'){const a=ACH[idx];if(D.ach[a[0]]){D.title=D.title===a[3]?null:a[3];persist()}else S.clang()}else if(c==='back'){gmBack();return}else return;S.ui();this.draw()},click(c){if(+c===idx)this.key('ok');else{idx=+c;this.draw()}},back:gmBack};openWin(w)}

/* ================= party, vault, journal ================= */
function partyWin(){const back=()=>RUN&&RUN.safe?closeWin():gmBack();listWin('Companions','Hire allies and bring up to two with you',ALLY_DEF.map((a,i)=>{const hired=D.hired.includes(i),inP=D.party.includes(i),costg=800*(D.hired.length+1);return{t:`${a.n} · ${CLASSES[a.c].n}`,ic:`a/por${a.c}.jpg`,r:!hired?`Hire for ${costg.toLocaleString()} gold`:inP?'In your party':'Hired · add to party',f:()=>{if(!hired){if(D.gold<costg){S.clang();return}D.gold-=costg;D.hired.push(i);log(`${a.n} joins your company`,'sys')}else if(inP)D.party=D.party.filter(x=>x!==i);else{if(D.party.length>=2)D.party.shift();D.party.push(i)}spawnAllies();persist();checkAch();partyWin()}}}).concat([{t:'Back',f:back}]),back,`<p class="sub">${ALLY_DEF.map(a=>`${a.n}: ${a.role}`).join(' · ')}</p>`,1)}
function vaultWin(){const back=()=>RUN&&RUN.safe?closeWin():gmBack(),t=Math.max(D.unl,Math.floor(D.tower/10))+D.ng*7,buy=(c,f)=>()=>{if(D.marks<c){S.clang();return}D.marks-=c;f();S.coin();persist();vaultWin()},give=it=>{addItem(it);D.found=Math.max(D.found||0,it.r);toast(iname(it),RAR[it.r].c,icon(it))};
 listWin('The Vault',`◆ ${D.marks.toLocaleString()} marks · earned from bounties, dungeons, raids, trials, the tower and achievements`,[
 {t:'Legendary armament',r:'300 marks',ic:'a/w_gs4.png',f:buy(300,()=>give(genItem('weapon',t,4)))},{t:'Legendary armour',r:'300 marks',ic:'a/iv4.png',f:buy(300,()=>give(genItem(pick(ARMS.slice(1,8)),t,4)))},{t:'Legendary talisman',r:'350 marks',ic:'a/rg1.png',f:buy(350,()=>give(genItem(pick(['ring','amulet']),t,4)))},
 {t:'Mythic armament',r:'1,500 marks',ic:'a/w_gs5.png',f:buy(1500,()=>give(genItem('weapon',t,5)))},{t:'Mythic talisman',r:'1,200 marks',ic:'a/rg2.png',f:buy(1200,()=>give(genItem(pick(['ring','amulet']),t,5)))},
 {t:'Tome of Insight (+1 skill point)',r:'800 marks',ic:'a/key7.png',f:buy(800,()=>{D.sp++})},{t:'Tome of Forgetting (reset skills)',r:'200 marks',ic:'a/fd5.png',f:buy(200,()=>{const n=Object.keys(D.skills).length-1;D.skills={[CL.start]:1};D.sp+=Math.max(0,n);D.hot=[SK.find(s=>s.id===CL.start).t==='spell'?CL.start:null,null,null,null,null];hotHTML()})},
 {t:'Elixir bundle (3 Violet Elixirs)',r:'80 marks',ic:'a/p_bf3.png',f:buy(80,()=>addItem(genUse('bf',3)))},{t:'Back',f:back}],back)}
let LOGS=[];function log(t,cat='sys'){LOGS.push({t,cat,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});if(LOGS.length>200)LOGS.shift()}
function journalWin(tab=0){const T=['all','combat','loot','sys'],N=['All','Combat','Loot','System'];const w={draw(){const L=LOGS.filter(l=>tab===0||l.cat===T[tab]).slice(-80).reverse();menuEl.innerHTML=`<div class="gs"><div class="gm-h">Journal <small>Your recent deeds</small></div><div class="gtabs">${N.map((n,i)=>`<button class="gtab ${i===tab?'act':''}" data-c="${i}">${n}</button>`).join('')}</div><div class="pnl" style="flex:1;font-size:calc(var(--k)*5px)">${L.map(l=>`<div class="lg ${l.cat}"><span>[${l.time}]</span> ${esc(l.t)}</div>`).join('')||'<p class="ty">Nothing written yet.</p>'}</div>${hints([['Q / T','Tab'],['Esc','Back']])}</div>`},
 key(c){if(c==='tabL'||c==='left'){tab=(tab+3)%4;this.draw()}else if(c==='tabR'||c==='right'){tab=(tab+1)%4;this.draw()}else if(c==='back'||c==='ok')gmBack()},click(c){tab=+c;this.draw()},back:gmBack};openWin(w)}
function runHUD(){const h=$('#runhud');if(!RUN||RUN.safe){h.style.display='none';return}let s=esc(RUN.name);if(LV.arena&&RUN.waves&&RUN.waves.length>1)s+=` · Wave ${Math.min(RUN.wave,RUN.waves.length)}/${RUN.waves.length}`;if(RUN.kind==='raid')s+=` · Chamber ${RUN.ri+1}/${RUN.bosses.length}`;if(RUN.timer!=null){const t=Math.max(0,Math.ceil(RUN.timer/60));s+=` · ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`}const m=RUN.mods;if(m.glass)s+=' · Glass';if(m.noSpell)s+=' · Spells sealed';if(m.noFlask)s+=' · Flasks sealed';h.innerHTML=s;h.style.display='block'}

function litArr(){return RUN?RUN.lit:(D.lit[D.zone]||(D.lit[D.zone]=[1,0]))}
function wlWin(){const back=()=>P.state==='rest'?shrineMenu(D.sh[D.zone]):gameMenu();listWin('World Level','Higher levels: stronger foes, more embers and gold, rarer loot. Defeat a great foe to unlock the next.',Array.from({length:9},(_,i)=>({t:`World Level ${i+1}${D.wl===i+1?' (current)':''}`,r:i+1>D.wlMax?'Locked':`Foes ×${(1+i*.6).toFixed(1)} health · rewards ×${(1+i*.5).toFixed(1)}${i>=4?' · beyond-mythic loot':''}`,dis:i+1>D.wlMax,f:()=>{D.wl=i+1;spawnAll();persist();toast(`World Level ${D.wl}`,'#ffd27a');wlWin()}})).concat([{t:'Back',f:back}]),back,'',1)}


/* ================= professions: 6 gathering, 12 crafting ================= */
const PROFS=[
 {id:'mining',n:'Mining',g:1,ic:'a/mat0.png',d:'Break ore veins found in every zone. Higher zones hold richer ore.'},
 {id:'herb',n:'Herbalism',g:1,ic:'a/mat10.png',d:'Pick herbs that grow in the arches, graveyards, the red wood and the sanctum.'},
 {id:'skin',n:'Skinning',g:1,ic:'a/m_hide.png',d:'Skin wolves, hounds, spiders, bats and drakes as you defeat them for hide and meat.'},
 {id:'wood',n:'Woodcutting',g:1,ic:'a/m_timber.png',d:'Fell dead trees and old roots for timber.'},
 {id:'fish',n:'Fishing',g:1,ic:'a/m_fish.png',d:'Fish the ponds in every hub town.'},
 {id:'ess',n:'Essence Harvesting',g:1,ic:'a/mat21.png',d:'Catch drifting wisps for spirit, life, ember and sun dust.'},
 {id:'bs',n:'Blacksmithing',ic:'assets/it_sword.png',d:'Forge armaments for your class.'},
 {id:'as',n:'Armorsmithing',ic:'assets/it_helm.png',d:'Hammer plate helms, cuirasses, greaves and pauldrons.'},
 {id:'lw',n:'Leatherworking',ic:'a/ic_boots.png',d:'Stitch belts, boots, gauntlets and leggings from hide.'},
 {id:'tl',n:'Tailoring',ic:'a/m_cloth.png',d:'Sew bags that expand your inventory, and cloth armour.'},
 {id:'al',n:'Alchemy',ic:'a/p_hp2.png',d:'Brew draughts, tonics and elixirs from herbs.'},
 {id:'jc',n:'Jewelcrafting',ic:'a/rg1.png',d:'Set gems into rings and amulets.'},
 {id:'en',n:'Enchanting',ic:'a/mat20.png',d:'Disenchant gear into dust, add bonuses, and raise an item’s rarity.'},
 {id:'sc',n:'Scribing',ic:'a/fd5.png',d:'Write battle scrolls, rune blanks and tomes of insight.'},
 {id:'tk',n:'Tinkering',ic:'a/fd12.png',d:'Build fire bombs, clockwork pouches and lantern lenses.'},
 {id:'ck',n:'Cooking',ic:'a/fd0.png',d:'Cook meat and fish into food that heals over time.'},
 {id:'rc',n:'Runecarving',ic:'a/mat25.png',d:'Transmute ore and carve soul stones for the smith.'},
 {id:'lc',n:'Lanterncraft',ic:'a/key13.png',d:'Refine lantern oil and expand your flasks.'}];
const E_=n=>ETC.findIndex(e=>e.n===n);
const RECIPES=[
 {p:'bs',n:'Forged Armament',req:1,m:[['Iron Ore',4],['Timber',2]],out:{gear:'weapon'}},
 {p:'bs',n:'Gilded Armament',req:40,m:[['Gold Ore',4],['Silver Ore',3],['Timber',2]],out:{gear:'weapon',b:1}},
 {p:'bs',n:'Voidsteel Armament',req:75,m:[['Amethyst Ore',5],['Crimson Ore',3],['Soul Stone',1]],out:{gear:'weapon',b:2}},
 {p:'as',n:'Plate Helm',req:1,m:[['Iron Ore',5]],out:{gear:'helm'}},
 {p:'as',n:'Plate Cuirass',req:20,m:[['Iron Ore',6],['Silver Ore',2]],out:{gear:'chest'}},
 {p:'as',n:'Plate Greaves',req:35,m:[['Silver Ore',4],['Gold Ore',2]],out:{gear:'legs',b:1}},
 {p:'as',n:'Sunforged Pauldrons',req:60,m:[['Gold Ore',4],['Crimson Ore',2]],out:{gear:'shoulders',b:1}},
 {p:'as',n:'Bulwark Shield',req:45,m:[['Silver Ore',5],['Timber',3]],out:{gear:'offhand',b:1}},
 {p:'lw',n:'Leather Belt',req:1,m:[['Rough Hide',3]],out:{gear:'belt'}},
 {p:'lw',n:'Leather Boots',req:15,m:[['Rough Hide',4],['Bone Claw',1]],out:{gear:'boots'}},
 {p:'lw',n:'Hunter’s Gauntlets',req:30,m:[['Rough Hide',4],['Beast Horn',1]],out:{gear:'hands',b:1}},
 {p:'lw',n:'Shadowhide Leggings',req:60,m:[['Shadow Scale',2],['Rough Hide',5]],out:{gear:'legs',b:2}},
 {p:'tl',n:'Linen Bag (+8 slots)',req:1,m:[['Linen Cloth',6]],out:{bag:1}},
 {p:'tl',n:'Woven Mantle',req:20,m:[['Linen Cloth',5],['Violet Herb',1]],out:{gear:'shoulders'}},
 {p:'tl',n:'Embroidered Bag (+8 slots)',req:45,m:[['Linen Cloth',10],['Violet Dust',2]],out:{bag:1}},
 {p:'tl',n:'Runed Robe',req:70,m:[['Linen Cloth',8],['Spirit Dust',3]],out:{gear:'chest',b:2}},
 {p:'al',n:'Crimson Draught ×2',req:1,m:[['Green Herb',2]],out:{use:'hp',q:2}},
 {p:'al',n:'Azure Draught ×2',req:10,m:[['Violet Herb',2]],out:{use:'mp',q:2}},
 {p:'al',n:'Verdant Tonic',req:25,m:[['Green Herb',2],['Bloodcoral',1]],out:{use:'sp',q:1}},
 {p:'al',n:'Violet Elixir',req:45,m:[['Gloomcap',2],['Violet Dust',1]],out:{use:'bf',q:1}},
 {p:'al',n:'Grand Draught ×3',req:70,m:[['Goldleaf',2],['Green Herb',3]],out:{use:'hp',q:3}},
 {p:'jc',n:'Silver Band',req:1,m:[['Silver Ore',2],['Iron Ore',2]],out:{gear:'ring'}},
 {p:'jc',n:'Sapphire Amulet',req:30,m:[['Gold Ore',2],['Sapphire',1]],out:{gear:'amulet',b:1}},
 {p:'jc',n:'Ruby Signet',req:45,m:[['Gold Ore',3],['Ruby',1]],out:{gear:'ring',b:1}},
 {p:'jc',n:'Diamond Band',req:70,m:[['Gold Ore',3],['Diamond',1]],out:{gear:'ring',b:2}},
 {p:'en',n:'Disenchant gear',req:1,m:[],out:{salvage:1}},
 {p:'en',n:'Enchant Armament (+1 bonus)',req:20,m:[['Spirit Dust',3]],out:{ench:'weapon'}},
 {p:'en',n:'Enchant Armour (+1 bonus)',req:40,m:[['Life Dust',3]],out:{ench:'armour'}},
 {p:'en',n:'Ascend Armament (+1 rarity)',req:75,m:[['Sun Dust',3],['Soul Stone',1]],out:{asc:'weapon'}},
 {p:'sc',n:'Rune Blank ×2',req:1,m:[['Timber',2],['Spirit Dust',1]],out:{etc:'Rune Blank',q:2}},
 {p:'sc',n:'Scroll of Fury',req:15,m:[['Timber',1],['Violet Herb',1]],out:{use:'bf',q:1}},
 {p:'sc',n:'Tome of Insight (+1 skill point)',req:80,m:[['Rune Blank',5],['Sun Dust',3],['Soul Stone',2]],out:{tome:1}},
 {p:'tk',n:'Fire Bomb ×3',req:1,m:[['Iron Ore',1],['Ember Dust',1]],out:{use:'bomb',q:3}},
 {p:'tk',n:'Clockwork Pouch (+8 slots)',req:35,m:[['Iron Ore',4],['Gold Ore',2]],out:{bag:1}},
 {p:'tk',n:'Lantern Lens',req:60,m:[['Diamond',1],['Gold Ore',2]],out:{gear:'amulet',b:2}},
 {p:'ck',n:'Roast Haunch ×2',req:1,m:[['Raw Meat',2]],out:{use:'food',q:2}},
 {p:'ck',n:'Fish Stew ×2',req:15,m:[['Fish',2],['Green Herb',1]],out:{use:'food',q:2}},
 {p:'ck',n:'Glimmerfish Feast',req:50,m:[['Glimmerfish',1],['Goldleaf',1]],out:{use:'bf',q:2}},
 {p:'rc',n:'Transmute Gold Ore',req:1,m:[['Iron Ore',5]],out:{etc:'Gold Ore',q:1}},
 {p:'rc',n:'Transmute Silver Ore ×2',req:10,m:[['Iron Ore',3]],out:{etc:'Silver Ore',q:2}},
 {p:'rc',n:'Carve Soul Stone',req:40,m:[['Rune Blank',3],['Spirit Dust',2],['Violet Dust',2]],out:{etc:'Soul Stone',q:1}},
 {p:'lc',n:'Lantern Oil ×2',req:1,m:[['Timber',1],['Ember Dust',1]],out:{use:'oil',q:2}},
 {p:'lc',n:'Crimson Flask Expansion',req:50,m:[['Gold Ore',4],['Ember Dust',4],['Ruby',1]],out:{flask:'fl'}},
 {p:'lc',n:'Azure Flask Expansion',req:60,m:[['Silver Ore',4],['Spirit Dust',4],['Sapphire',1]],out:{flask:'flm'}}];
const pskill=id=>D.prof[id]||1;
function pgain(id,req,n=1){const s=pskill(id);if(s>=100)return;let g=s<req+10?2:s<req+20?1:s<req+35?(Math.random()<.5?1:0):0;g=Math.min(g*n,100-s);if(g>0){D.prof[id]=s+g;const P_=PROFS.find(p=>p.id===id);if(Math.floor((s+g)/10)>Math.floor(s/10))toast(`${P_.n} skill ${s+g}`,'#7fe0ff',P_.ic);log(`${P_.n} rose to ${s+g}`,'sys')}}
const haveE=n=>(D.inv.find(i=>i.kind==='etc'&&i.e===E_(n))||{q:0}).q;
function takeE(n,q){const it=D.inv.find(i=>i.kind==='etc'&&i.e===E_(n));it.q-=q;if(it.q<=0)D.inv.splice(D.inv.indexOf(it),1)}

/* resource nodes */
const NODE_KINDS={ore:{p:'mining',n:'Ore Vein'},herb:{p:'herb',n:'Herb Patch'},wood:{p:'wood',n:'Dead Tree'},wisp:{p:'ess',n:'Drifting Wisp'},fish:{p:'fish',n:'Fishing Pond'}};
function addNodes(){const t=tier(),z=TZ,r=rng(z*53+(RUN?99:0)+D.ng),set=LV.hub?[]:[['ore',3],['herb',[0,1,2,5].includes(z)?3:0],['wood',[0,1,2].includes(z)?2:0],['wisp',[4,5,6].includes(z)?3:1]];const tot=set.reduce((a,b)=>a+b[1],0);LV.nodes=[];
 if(LV.hub){LV.nodes=[{k:'fish',x:575,y:topAt(575),t:Math.max(0,storyAct()),used:0},{k:'ore',x:150,y:topAt(150),t:Math.max(0,storyAct()),used:0},{k:'herb',x:340,y:topAt(340),t:Math.max(0,storyAct()),used:0}];return}
 for(const s of LV.SOL){if(!s.g)continue;for(let x=s.x+60;x<s.x+s.w-40;x+=190+r()*80){if(LV.shr.some(h=>Math.abs(h.x-x)<40)||(LV.gateX>0&&x>LV.gateX-40))continue;if(r()<.55){let k=r()*tot,ki='ore';for(const [kk,w] of set){if(k<w){ki=kk;break}k-=w}LV.nodes.push({k:ki,x:x|0,y:s.y,t,used:0})}}}}
const ORE_BY=['Iron Ore','Silver Ore','Gold Ore','Crimson Ore','Amethyst Ore'],HERB_BY=['Green Herb','Violet Herb','Bloodcoral','Gloomcap','Goldleaf'],DUST_BY=['Spirit Dust','Life Dust','Ember Dust','Sun Dust','Violet Dust'];
function gatherYield(nd){const t=Math.min(4,Math.floor(nd.t/1.5)),bonus=Math.floor(pskill(NODE_KINDS[nd.k].p)/40),q=1+(Math.random()<.5?1:0)+bonus,out=[];
 if(nd.k==='ore'){out.push([ORE_BY[Math.min(4,Math.floor(Math.random()*(t+1)))],q]);if(Math.random()<.06+t*.02)out.push([pick(['Ruby','Sapphire','Emerald','Diamond']),1])}
 else if(nd.k==='herb')out.push([HERB_BY[Math.min(4,Math.floor(Math.random()*(t+1)))],q]);
 else if(nd.k==='wood')out.push(['Timber',q+1]);
 else if(nd.k==='wisp')out.push([DUST_BY[Math.floor(Math.random()*Math.min(5,t+2))],q]);
 else if(nd.k==='fish')out.push([Math.random()<.12+pskill('fish')/400?'Glimmerfish':'Fish',q]);return out}
function nodeReq(nd){return Math.min(90,Math.floor(nd.t*12))}
function startGather(nd){const K=NODE_KINDS[nd.k],req=nodeReq(nd);if(pskill(K.p)<req){toast(`Requires ${PROFS.find(p=>p.id===K.p).n} ${req}`,'#e07070');S.clang();return}P.state='gather';P.t=0;P.node=nd;S.step()}
function finishGather(){const nd=P.node;if(!nd||nd.used)return;nd.used=1;const K=NODE_KINDS[nd.k];for(const [n,q] of gatherYield(nd)){if(addItem(genEtc(E_(n),q)))toast(`${n} ×${q}`,'#c8e0a8',ETC[E_(n)].ic)}pgain(K.p,nodeReq(nd));persist()}
function drawNodes(){for(const nd of LV.nodes||[]){if(nd.x<camX-20||nd.x>camX+VW+20)continue;const x=nd.x,y=nd.y,u=nd.used;g.globalAlpha=u?.35:1;
 if(nd.k==='ore'){R(x-6,y-6,12,6,'#3a3440');R(x-4,y-9,8,3,'#4a4454');const c=['#c0c0c8','#e0e0f0','#e8c040','#d03a3a','#b07aff'][Math.min(4,Math.floor(nd.t/1.5))];R(x-3,y-6,2,2,c);R(x+2,y-8,2,2,c);R(x,y-4,1,1,c)}
 else if(nd.k==='herb'){R(x-1,y-7,1,7,'#3a6a2a');R(x-4,y-5,3,2,'#4a8a3a');R(x+1,y-6,3,2,'#4a8a3a');R(x-2,y-10,3,3,['#7ac04a','#b07aff','#ff5a6a','#3a3a4a','#e8c040'][Math.min(4,Math.floor(nd.t/1.5))])}
 else if(nd.k==='wood'){R(x-2,y-22,4,22,'#3a2a1a');R(x-8,y-18,6,2,'#3a2a1a');R(x+2,y-14,7,2,'#3a2a1a');R(x-3,y-3,6,3,'#4a3a24')}
 else if(nd.k==='wisp'&&!u){const yy=y-14+Math.sin(frame*.08+x)*3;R(x-2,yy-2|0,4,4,'#c8f0ff');R(x-1,yy-1|0,2,2,'#fff');if(frame%6===0)part(x,yy,rnd(-.2,.2),-.3,30,'#a0e0ff',1,0,1)}
 else if(nd.k==='fish'){g.fillStyle='#1a3a5a';g.beginPath();g.ellipse(x,y-1,22,4,0,0,7);g.fill();g.strokeStyle='rgba(120,180,230,.6)';g.beginPath();g.ellipse(x,y-1,8+(frame%40)/4,2,0,0,7);g.stroke()}
 g.globalAlpha=1}}
/* crafting UI */
let profIdx=0;function profWin(){let idx=profIdx;const back=()=>P.state==='rest'?shrineMenu(D.sh[D.zone]):gameMenu();const w={draw(){const p=PROFS[idx],s=pskill(p.id),rec=RECIPES.filter(r=>r.p===p.id);
  menuEl.innerHTML=`<div class="gs"><div class="gm-h">Professions <small>18 crafts · skill 1–100 each · ${D.inv.length}/${invCap()} slots</small></div><div class="gs-cols" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)"><div class="pnl"><h5>Gathering</h5>${PROFS.map((q,i)=>(i===6?'<h5 style="margin-top:calc(var(--k)*3px)">Crafting</h5>':'')+`<button class="row ${i===idx?'on':''}" data-c="${i}"><img src="${q.ic}" alt=""><span class="n">${q.n}</span><small>${pskill(q.id)}/100</small></button>`).join('')}</div>
  <div class="pnl"><div class="dt"><img class="big-ic" src="${p.ic}" alt=""><h4 style="color:var(--hi)">${p.n}</h4><div class="ty">${p.g?'Gathering':'Crafting'} · skill ${s} / 100</div><div class="pb" style="width:100%;height:calc(var(--k)*2px);margin:calc(var(--k)*1.5px) 0"><i style="width:${s}%;background:#7fe0ff"></i></div><p>${p.d}</p>
  ${p.g?`<p class="ty">${p.id==='skin'?'Skinning happens automatically when you defeat beasts.':`Find ${Object.values(NODE_KINDS).find(k=>k.p===p.id).n.toLowerCase()}s in the world and press E beside them. Each zone needs skill: Fallen Arches 0, Graveyard 12, Weald 24, Keep 36, Hollows 48, Sanctum 60, Void Peak 72.`}</p>`:`<p class="ty">${rec.length} recipes · Enter to open</p>${rec.map(r=>`<div style="color:${s>=r.req?'var(--ink)':'#6a6258'}">${s>=r.req?'◆':'○'} ${r.n} <span class="ty">(${r.req})</span></div>`).join('')}`}</div></div></div>${hints([['↑ ↓','Select'],['Enter','Recipes'],['Esc','Back']])}</div>`;const on=menuEl.querySelector('.row.on');if(on)on.scrollIntoView({block:'nearest'})},
 key(c){if(c==='up')idx=profIdx=(idx+17)%18;else if(c==='down')idx=profIdx=(idx+1)%18;else if(c==='ok'){if(!PROFS[idx].g)recipeWin(PROFS[idx].id);return}else if(c==='back'){back();return}else return;S.ui();this.draw()},click(c){const i=+c;if(i===idx&&!PROFS[i].g)recipeWin(PROFS[i].id);else{idx=profIdx=i;this.draw()}},back};openWin(w)}
function recipeWin(pid){const rec=RECIPES.filter(r=>r.p===pid),pr_=PROFS.find(p=>p.id===pid);let idx=0;const w={draw(){const s=pskill(pid),r=rec[idx];const can=x=>s>=x.req&&x.m.every(([n,q])=>haveE(n)>=q);
  menuEl.innerHTML=`<div class="gs"><div class="gm-h">${pr_.n} <small>skill ${s} / 100</small></div><div class="gs-cols" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="pnl">${rec.map((x,i)=>`<button class="row ${i===idx?'on':''}" data-c="${i}" style="opacity:${s>=x.req?1:.45}"><span class="n">${x.n}</span><small>${can(x)?'Ready':s<x.req?`Needs ${x.req}`:'Missing materials'}</small></button>`).join('')}</div>
  <div class="pnl"><div class="dt"><h4 style="color:var(--hi)">${r.n}</h4><div class="ty">Requires ${pr_.n} ${r.req} · ${s<r.req+10?'skill-up likely':s<r.req+20?'skill-up possible':s<r.req+35?'skill-up rare':'no skill-up'}</div>${r.m.length?r.m.map(([n,q])=>`<div style="color:${haveE(n)>=q?'#7fe07f':'#e86a6a'}"><img src="${ETC[E_(n)].ic}" alt="" style="width:calc(var(--k)*8px);height:calc(var(--k)*8px);vertical-align:middle"> ${n} ${haveE(n)}/${q}</div>`).join(''):'<p>Choose an unequipped piece of gear to break into dust.</p>'}<p class="ty">${r.out.gear?`Creates a ${r.out.gear==='weapon'?'class armament':r.out.gear}; rarity rises with your skill.`:r.out.bag?`Adds 8 inventory slots (bags owned: ${D.bags||0}/4).`:r.out.flask?'Adds one permanent flask charge.':r.out.tome?'Grants one skill point.':r.out.ench?'Adds one random bonus to an equipped item (up to 8).':r.out.asc?'Raises your equipped armament’s rarity by one tier.':''}</p></div></div></div>${hints([['↑ ↓','Select'],['Enter','Craft'],['Esc','Back']])}</div>`;const on=menuEl.querySelector('.row.on');if(on)on.scrollIntoView({block:'nearest'})},
 key(c){if(c==='up')idx=(idx+rec.length-1)%rec.length;else if(c==='down')idx=(idx+1)%rec.length;else if(c==='ok'){this.craft();return}else if(c==='back'){profWin();return}else return;S.ui();this.draw()},
 craft(){const r=rec[idx],s=pskill(pid);if(s<r.req||!r.m.every(([n,q])=>haveE(n)>=q)){S.clang();return}const o=r.out,t=Math.max(tier(),Math.floor(s/15)+D.ng*7);
  if(o.salvage)return salvageWin(pid);
  if(o.bag&&(D.bags||0)>=4){toast('You already carry four bags','#e07070');return}
  if(o.flask&&D[o.flask]>=(o.flask==='fl'?12:8)){toast('That flask is at its limit','#e07070');return}
  if(o.ench||o.asc){const it=o.ench==='armour'?pick(Object.keys(D.eq).filter(k=>k!=='weapon').map(k=>D.eq[k]).filter(Boolean)):D.eq.weapon;if(!it){toast('Equip something first','#e07070');return}
   if(o.ench){if((it.af||[]).length>=8){toast('That item cannot hold more bonuses','#e07070');return}const pool=AFFIX.filter(a=>!(it.af||[]).some(b=>b.k===a.k)),a=pick(pool);it.af=it.af||[];it.af.push({k:a.k,v:Math.round((a.lo+Math.random()*(a.hi-a.lo))*(1+t*.12))});toast(`${iname(it)}: +${it.af[it.af.length-1].v}${a.n}`,'#c8a0ff')}
   else{if(it.r>=18){toast('Already Godforged','#e07070');return}it.r++;it.atk=Math.round(it.atk*1.25);it.n=(it.r>5?RAR[it.r].n+' ':'')+WPN[CL.wpn].names[Math.min(it.r,5)];toast(`${iname(it)} is now ${RAR[it.r].n}`,RAR[it.r].c,icon(it))}}
  r.m.forEach(([n,q])=>takeE(n,q));
  if(o.gear){const it=genItem(o.gear,t,Math.min(18,rollR(t,(o.b||0)+Math.floor(s/34))));addItem(it);D.found=Math.max(D.found||0,it.r);toast(`Crafted ${iname(it)}`,RAR[it.r].c,icon(it))}
  else if(o.use){addItem(genUse(o.use,o.q));toast(`Crafted ${USE[o.use].n} ×${o.q}`,'#ddd3bf',USE[o.use].ic(0))}
  else if(o.etc){addItem(genEtc(E_(o.etc),o.q));toast(`Crafted ${o.etc} ×${o.q}`,'#ddd3bf',ETC[E_(o.etc)].ic)}
  else if(o.bag){D.bags=(D.bags||0)+1;toast(`Inventory: ${invCap()} slots`,'#ffd27a')}
  else if(o.flask){D[o.flask]++;refill();toast(o.flask==='fl'?`Crimson flask: ${D.fl} charges`:`Azure flask: ${D.flm} charges`,'#ffd27a')}
  else if(o.tome){D.sp++;toast('+1 skill point','#ffd27a')}
  pgain(pid,r.req);S.equip();log(`Crafted ${r.n}`,'loot');persist();checkAch();this.draw()},
 click(c){const i=+c;if(i===idx)this.craft();else{idx=i;this.draw()}},back:profWin};openWin(w)}
function salvageWin(pid){const L=D.inv.filter(i=>i.kind==='weapon'||i.slot);listWin('Disenchant','Break gear into dust. Rarer gear gives more and better dust.',L.map(it=>({t:esc(iname(it)),r:RAR[it.r].n,ic:icon(it),f:()=>confirmBox(`Disenchant ${esc(iname(it))}?`,()=>{D.inv.splice(D.inv.indexOf(it),1);const n=1+Math.floor(it.r/2),d=DUST_BY[Math.min(4,Math.floor(it.r*.7))];addItem(genEtc(E_(d),n));if(it.r>=4)addItem(genEtc(E_('Soul Stone'),1));toast(`${d} ×${n}`,'#c8a0ff',ETC[E_(d)].ic);pgain('en',Math.min(90,it.r*15));persist();salvageWin(pid)})})).concat([{t:'Back',f:()=>recipeWin(pid)}]),()=>recipeWin(pid))}

/* ================= main loop ================= */
function step(){readInput();frame++;if(helpT>0&&--helpT===0)$('#help').classList.add('off');
 if(mode==='menu'){menuInput();ambient();return}
 if(mode==='note'){if(INACTS.some(a=>pr[a])){$('#note').style.display='none';mode='play'}return}
 if(mode==='play'&&P.state!=='dead'){if(pr.menu){pauseMenu();return}if(pr.inv){invWin2(true);return}}
 shk*=.86;if(shk<.2)shk=0;ambient();if(stop>0){stop--;return}
 updP();for(const e of E)updE(e);updAllies();if(RUN)runTick();updSpells();updMisc();if(frame%120===0)checkAch();
 if(mode==='play'){const n=FREE.includes(P.state)&&P.onG?near():null;prompt(n&&n.t)}else prompt(null);
 let tx=P.x-VW/2+P.face*36,lo=-30,hi=LV.W-VW+10;if(fight&&!LV.arena){lo=LV.gateX-4;hi=LV.arenaR+8-VW}tx=clamp(tx,lo,hi);camX+=(tx-camX)*.08;camX=clamp(camX,lo-2,hi+2);
 camY+=(clamp(P.y-150,-60,40)-camY)*.06}
let last=performance.now(),acc=0;
function loop(t){acc+=Math.min(100,t-last);last=t;while(acc>=1000/60){step();acc-=1000/60}render();hud();requestAnimationFrame(loop)}
$('#pimg').src=`a/por${SV.o}.jpg`;hotHTML();
loadZone(D.zone,D.sh[D.zone]||0);requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&P.state!=='dead')pauseMenu()});
window.__dbg={get RUN(){return RUN},startRun,runSpec,get NPCS(){return NPCS},get ALLIES(){return ALLIES},completeChapter,get P(){return P},get E(){return E},D,get mode(){return mode},get LV(){return LV},loadZone,get boss(){return boss},SV};
}
