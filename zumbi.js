/* Noite Sem Fim: sobrevivência zumbi em 3D, por rodadas. Jogo original do Sakura Neon. */
(()=>{
const root=document.getElementById('zbRoot');if(!root)return;
const $=id=>document.getElementById(id);
const ls={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;

root.innerHTML=`<div class="zb-wrap" id="zbWrap">
 <canvas id="zbCv" class="zb-cv"></canvas>
 <div class="zb-hud" id="zbHud" hidden>
  <div class="zb-cross" id="zbCross"><i></i><i></i><i></i><i></i></div>
  <div class="zb-hitm" id="zbHitm"></div>
  <div class="zb-scope" id="zbScope" hidden></div>
  <div class="zb-blood" id="zbBlood"></div>
  <div class="zb-round" id="zbRound">1</div>
  <div class="zb-score"><b id="zbPts">500</b><div id="zbPop"></div></div>
  <div class="zb-ammo"><span id="zbGun">Pistola</span><b id="zbAmmo">8</b><small id="zbRes">/ 80</small></div>
  <div class="zb-perks" id="zbPerks"></div>
  <div class="zb-pu" id="zbPu"></div>
  <div class="zb-hint" id="zbHint"></div>
  <div class="zb-msg" id="zbMsg"></div>
  <div class="zb-touch" id="zbTouch" hidden>
   <button data-k="fire" class="zb-tb zb-fire">ATIRAR</button><button data-k="ads" class="zb-tb zb-ads">MIRA</button>
   <button data-k="reload" class="zb-tb zb-rel">R</button><button data-k="use" class="zb-tb zb-use">USAR</button>
   <button data-k="swap" class="zb-tb zb-swap">⇄</button><button data-k="melee" class="zb-tb zb-mel">FACA</button>
   <button data-k="pause" class="zb-tb zb-pz">II</button>
  </div>
 </div>
 <div class="zb-menu" id="zbMenu">
  <h3 class="zb-title">Noite Sem Fim</h3>
  <p>Sobreviva às hordas de zumbis pelo máximo de rodadas. Ganhe pontos, compre armas, abra portas e use as máquinas de vantagens.</p>
  <p class="zb-best" id="zbBest"></p>
  <button class="zb-btn" id="zbPlay" disabled>Jogar</button>
  <p class="zb-note" id="zbNote">Carregando o motor 3D...</p>
 </div>
 <div class="zb-over" id="zbOver" hidden></div>
 <div class="zb-pause" id="zbPause" hidden><b>Pausado</b><span>${TOUCH?'Toque para continuar':'Clique para continuar'}</span><button class="zb-btn zb-sm" id="zbQuit">Sair da partida</button></div>
 <button class="zb-fs" id="zbFs" aria-label="Tela cheia" title="Tela cheia">⛶</button>
</div>
<details class="zb-help"><summary>Controles e dicas</summary>
<p><b>Computador:</b> clique na tela para jogar. W A S D andam, Shift corre, o mouse mira, clique esquerdo atira, clique direito mira com precisão, R recarrega, E compra e usa (segure E perto de uma janela para pregar tábuas), 1, 2 ou Q trocam de arma, V ataca com a faca e Esc pausa.</p>
<p><b>Celular:</b> arraste o lado esquerdo da tela para andar e o direito para mirar. Use os botões para atirar, mirar, recarregar, usar, trocar de arma e atacar com a faca.</p>
<p><b>Dicas:</b> tiros na cabeça valem mais pontos. Os zumbis arrancam as tábuas das janelas: pregue de novo para ganhar pontos e tempo. As portas abrem novas áreas com armas e máquinas. A caixa de suprimentos (950) sorteia uma arma, inclusive armas exclusivas. Itens que brilham no chão: munição cheia, pontos em dobro, bomba e golpe fatal.</p>
<p>Jogo original do Sakura Neon, inspirado no gênero de sobrevivência por rodadas. Precisa de um navegador com WebGL.</p>
</details>`;

/* ---------- arte do card (2D, sem depender do 3D) ---------- */
(()=>{const c=$('zbCardArt');if(!c)return;const g=c.getContext('2d'),W=c.width,H=c.height;
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#14060a');bg.addColorStop(1,'#3a0a10');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(255,60,60,.25)';g.beginPath();g.arc(W*.78,H*.28,16,0,7);g.fill();g.fillStyle='#e8d8c8';g.beginPath();g.arc(W*.78,H*.28,9,0,7);g.fill();
 g.fillStyle='#0a0406';g.fillRect(0,H*.78,W,H);
 const zb=(x,s)=>{g.fillStyle='#0a0406';g.fillRect(x-4*s,H*.78-30*s,8*s,18*s);g.fillRect(x-3*s,H*.78-12*s,2.5*s,12*s);g.fillRect(x+.5*s,H*.78-12*s,2.5*s,12*s);
  g.beginPath();g.arc(x,H*.78-34*s,4.5*s,0,7);g.fill();g.fillRect(x,H*.78-28*s,13*s,2.5*s);g.fillRect(x,H*.78-24*s,12*s,2.5*s);
  g.fillStyle='#ff3a1a';g.fillRect(x+1*s,H*.78-35*s,1.4*s,1.4*s);g.fillRect(x+3*s,H*.78-35*s,1.4*s,1.4*s)};
 zb(30,1.1);zb(62,.8);zb(95,1.3);zb(128,.9);
 g.fillStyle='rgba(255,45,149,.18)';g.fillRect(0,0,W,H)})();

const best=()=>ls.get('sn-zb',{r:0,k:0});
$('zbBest').textContent=best().r?`Recorde: rodada ${best().r} · ${best().k} abates`:'Ainda sem recorde.';

/* ---------- motor ---------- */
(async()=>{
let THREE;
try{THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')}catch(e){$('zbNote').textContent='Não foi possível carregar o motor 3D. Verifique a conexão e recarregue a página.';return}
const cv=$('zbCv'),wrap=$('zbWrap');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!TOUCH,powerPreference:'high-performance'})}catch(e){$('zbNote').textContent='Seu navegador não suporta WebGL, necessário para este jogo.';return}
renderer.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1:1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const V3=THREE.Vector3,MSM=THREE.MeshStandardMaterial,box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);

/* ---------- mapa ---------- */
const MAP=[
"##G#W#######W###G###",
"#.......#.........o#",
"#..S....#....P.....W",
"W.......D..........#",
"#.......#....B.....#",
"#.......#..........#",
"###D#########D######",
"#........#......o..#",
"W...P....#....P....W",
"#........D.........#",
"G........#.........G",
"#.o......#.........#",
"#####W#######W######"];
const S=2,WH=3.2,MW=MAP[0].length,MH=MAP.length;
let grid=MAP.map(r=>r.split(''));
const inb=(c,r)=>c>=0&&r>=0&&c<MW&&r<MH;
const cell=(c,r)=>inb(c,r)?grid[r][c]:' ';
const isFloor=ch=>ch==='.'||ch==='S'||ch==='O';
const blockP=ch=>!isFloor(ch);
const blockZ=ch=>!(isFloor(ch)||ch==='W'||ch===' ');
const blockB=ch=>ch==='#'||ch==='G'||ch==='D'||ch==='P'||ch==='B'||ch==='o';
const ctr=v=>(v+.5)*S,cOf=v=>Math.floor(v/S);
const D4=[[1,0],[-1,0],[0,1],[0,-1]],D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const GUNS={
 pistol:{n:'Pistola',dmg:35,rpm:330,auto:0,mag:8,res:104,rel:1.4,sp:.012,pel:1,kick:.012},
 smg:{n:'Submetralhadora',dmg:24,rpm:780,auto:1,mag:32,res:224,rel:2,sp:.035,pel:1,kick:.008,cost:1000},
 shot:{n:'Escopeta',dmg:24,rpm:75,auto:0,mag:6,res:54,rel:2.6,sp:.085,pel:8,kick:.05,cost:1500},
 rifle:{n:'Fuzil',dmg:50,rpm:540,auto:1,mag:30,res:240,rel:2.2,sp:.02,pel:1,kick:.012,cost:2000},
 sniper:{n:'Rifle de precisão',dmg:340,rpm:52,auto:0,mag:5,res:45,rel:3,sp:.002,pel:1,kick:.06,cost:2500,pierce:4,scope:1},
 lmg:{n:'Metralhadora',dmg:46,rpm:660,auto:1,mag:100,res:400,rel:4,sp:.04,pel:1,kick:.01,box:1},
 ashot:{n:'Escopeta automática',dmg:28,rpm:240,auto:1,mag:20,res:140,rel:3,sp:.08,pel:7,kick:.03,box:1},
 plasma:{n:'Canhão de plasma',dmg:260,rpm:200,auto:0,mag:20,res:180,rel:2.6,sp:.008,pel:1,kick:.03,box:1,splash:2.6}
};
const PERK={vigor:{n:'Vigor',d:'vida máxima 200',cost:2500,c:'#ff3a3a',i:'V'},fast:{n:'Mãos Ágeis',d:'recarga 2x mais rápida',cost:3000,c:'#3ad0ff',i:'M'},rate:{n:'Cadência',d:'atira 33% mais rápido',cost:2000,c:'#ffd23a',i:'C'}};
const PU={ammo:{n:'Munição cheia',c:'#4aff6a',t:'MUN'},x2:{n:'Pontos em dobro',c:'#ffd23a',t:'2X'},nuke:{n:'Bomba',c:'#ff5a2a',t:'BUM'},insta:{n:'Golpe fatal',c:'#d04aff',t:'1HIT'}};
const DOORC=[750,1000,1250,1000],GUNC=['smg','shot','rifle','sniper'],PERKC=['vigor','fast','rate'];

/* ---------- texturas ---------- */
function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t}
function grain(g,w,h,base,n,amp){g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=Math.random()*amp*2-amp;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3)}}
function stains(g,w,h,n,col){for(let i=0;i<n;i++){g.fillStyle=col;g.globalAlpha=Math.random()*.25;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(8,50),rnd(6,30),Math.random()*3,0,7);g.fill()}g.globalAlpha=1}
const FW=MW*S+70,FH=MH*S+70;
const tFloor=tex(512,512,(g,w,h)=>{grain(g,w,h,'#3c3d40',9000,.08);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke();g.beginPath();g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke()}stains(g,w,h,30,'#120a08');
 g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.5;for(let i=0;i<6;i++){let x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd(-25,25);y+=rnd(-25,25);g.lineTo(x,y)}g.stroke()}
 g.fillStyle='rgba(90,10,10,.5)';for(let i=0;i<5;i++){g.beginPath();g.arc(Math.random()*w,Math.random()*h,rnd(3,10),0,7);g.fill()}},[FW/4,FH/4]);
const tWall=tex(256,256,(g,w,h)=>{g.fillStyle='#1e1a19';g.fillRect(0,0,w,h);const rows=10,bh=h/rows;for(let r=0;r<rows;r++)for(let c=-1;c<5;c++){const x=c*w/4+(r%2?w/8:0);const v=Math.floor(rnd(-10,10));g.fillStyle=`rgb(${70+v},${52+v},${46+v})`;g.fillRect(x+2,r*bh+2,w/4-4,bh-4)}
 grain(g,0,0,'#000',0,0);for(let i=0;i<3000;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}const gr=g.createLinearGradient(0,h*.55,0,h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.65)');g.fillStyle=gr;g.fillRect(0,0,w,h);stains(g,w,h,8,'#000')},[1,1.6]);
const tCeil=tex(256,256,(g,w,h)=>{grain(g,w,h,'#222326',3000,.06);g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=4;g.strokeRect(0,0,w,h);g.strokeRect(w/2,0,0,h);stains(g,w,h,10,'#000')},[MW,MH]);
const tWood=tex(128,128,(g,w,h)=>{g.fillStyle='#6b4a2e';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:200},0,.12)`;g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w/3,y+rnd(-6,6),w*2/3,y+rnd(-6,6),w,y);g.stroke()}});
const tMetal=tex(128,128,(g,w,h)=>{grain(g,w,h,'#5a5c60',2500,.1);stains(g,w,h,12,'#6a3a1a')});
const wallMat=new MSM({map:tWall,roughness:.95}),woodMat=new MSM({map:tWood,roughness:.85}),metalMat=new MSM({map:tMetal,roughness:.6,metalness:.5});

/* ---------- cena ---------- */
const scene=new THREE.Scene();scene.background=new THREE.Color('#05060a');scene.fog=new THREE.FogExp2('#06070b',TOUCH?.085:.07);
const camera=new THREE.PerspectiveCamera(75,16/9,.05,90);camera.rotation.order='YXZ';scene.add(camera);
scene.add(new THREE.AmbientLight('#4a5468',.9));scene.add(new THREE.HemisphereLight('#3a4a70','#1a1210',.6));
const moon=new THREE.DirectionalLight('#7a8ac0',.6);moon.position.set(-10,20,5);scene.add(moon);
const flashL=new THREE.SpotLight('#fff1d8',40,26,.5,.55,1.3);flashL.position.set(.15,-.1,0);camera.add(flashL);const ft=new THREE.Object3D();ft.position.set(.1,-.1,-3);camera.add(ft);flashL.target=ft;
const muzL=new THREE.PointLight('#ffb050',0,10,1.6);camera.add(muzL);muzL.position.set(.2,-.1,-.8);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new MSM({map:tFloor,roughness:.95}));floor.rotation.x=-Math.PI/2;floor.position.set(MW*S/2,0,MH*S/2);scene.add(floor);
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(MW*S,MH*S),new MSM({map:tCeil,roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.set(MW*S/2,WH,MH*S/2);scene.add(ceil);
const wallCells=[];for(let r=0;r<MH;r++)for(let c=0;c<MW;c++)if(grid[r][c]==='#'||grid[r][c]==='G')wallCells.push([c,r]);
const walls=new THREE.InstancedMesh(box(S,WH,S),wallMat,wallCells.length);{const m=new THREE.Matrix4();wallCells.forEach(([c,r],i)=>{m.makeTranslation(ctr(c),WH/2,ctr(r));walls.setMatrixAt(i,m)})}scene.add(walls);
function faceDir(c,r){for(const[dc,dr]of D4)if(isFloor(cell(c+dc,r+dr)))return[dc,dr];return[0,1]}
function onFace(mesh,c,r,dir,y,off){const[dc,dr]=dir;mesh.position.set(ctr(c)+dc*(S/2+(off||.012)),y,ctr(r)+dr*(S/2+(off||.012)));mesh.rotation.y=Math.atan2(dc,dr);scene.add(mesh);return mesh}
const label=(w,h,draw)=>tex(w,h,draw);
/* lâmpadas */
const LAMPS=[[4,3],[13.5,3],[5,9.5],[14.5,9.5]].map(([c,r],i)=>{const x=c*S,z=r*S;const l=new THREE.PointLight(i%2?'#ffb070':'#c8d8ff',22,17,1.5);l.position.set(x,WH-.5,z);scene.add(l);
 const lm=new THREE.Mesh(box(.9,.08,.3),new THREE.MeshBasicMaterial({color:i%2?'#ffd8a0':'#e8f0ff'}));lm.position.set(x,WH-.05,z);scene.add(lm);return{l,lm,b:22,f:0}});
/* placas neon */
{const t=label(512,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='bold 92px serif';g.textBaseline='middle';g.shadowColor='#ff2d95';g.shadowBlur=24;g.fillStyle='#ff6ab5';g.fillText('桜',20,h/2+4);g.font='bold 64px sans-serif';g.fillText('SAKURA',130,h/2);g.shadowColor='#2de1ff';g.fillStyle='#8af0ff';g.font='bold 40px sans-serif';g.fillText('NEON',390,h/2+2)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));onFace(m,8,1,[-1,0],2.3);
 const t2=label(256,128,(g,w,h)=>{g.shadowColor='#ff3a3a';g.shadowBlur=20;g.fillStyle='#ff5a5a';g.font='bold 56px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('SAÍDA',w/2,h/2)});
 const m2=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:t2,transparent:true,toneMapped:false}));onFace(m2,9,7,[0,1],2.6)}
/* janelas */
const windows=[];
for(let r=0;r<MH;r++)for(let c=0;c<MW;c++){if(grid[r][c]!=='W')continue;const nx=c===0?-1:c===MW-1?1:0,nz=r===0?-1:r===MH-1?1:0;const x=ctr(c),z=ctr(r),alongX=nz!==0;
 const bot=new THREE.Mesh(box(S,1,S),wallMat);bot.position.set(x,.5,z);scene.add(bot);const top=new THREE.Mesh(box(S,WH-2.4,S),wallMat);top.position.set(x,2.4+(WH-2.4)/2,z);scene.add(top);
 const fr=(w,h,d,px,py,pz)=>{const m=new THREE.Mesh(box(w,h,d),woodMat);m.position.set(px,py,pz);scene.add(m)};
 if(alongX){fr(.15,1.4,S,x-S/2+.07,1.7,z);fr(.15,1.4,S,x+S/2-.07,1.7,z)}else{fr(S,1.4,.15,x,1.7,z-S/2+.07);fr(S,1.4,.15,x,1.7,z+S/2-.07)}
 const planks=[];for(let i=0;i<5;i++){const p=new THREE.Mesh(box(alongX?S*.95:.07,.17,alongX?.07:S*.95),woodMat);p.position.set(x-nx*(S/2-.15),1.15+i*.26,z-nz*(S/2-.15));p.rotation[alongX?'z':'x']=rnd(-.18,.18);scene.add(p);planks.push(p)}
 windows.push({c,r,nx,nz,x,z,boards:5,planks,active:false})}
const setPlanks=w=>w.planks.forEach((p,i)=>p.visible=i<w.boards);
/* portas */
const doors=[];{let i=0;for(let r=0;r<MH;r++)for(let c=0;c<MW;c++){if(grid[r][c]!=='D')continue;const cost=DOORC[i++]||1000;
 const t=label(256,256,(g,w,h)=>{grain(g,w,h,'#4a4c50',3000,.12);stains(g,w,h,10,'#6a3a1a');for(let k=-4;k<8;k++){g.fillStyle=k%2?'#d8b020':'#141414';g.beginPath();g.moveTo(k*40,h*.62);g.lineTo(k*40+40,h*.62);g.lineTo(k*40+80,h*.82);g.lineTo(k*40+40,h*.82);g.fill()}
  g.fillStyle='#e8e8e8';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('PORTA',w/2,h*.3);g.font='bold 54px sans-serif';g.fillStyle='#ffd23a';g.fillText(cost,w/2,h*.5)});
 const m=new THREE.Mesh(box(S*.98,WH,S*.98),new MSM({map:t,roughness:.6,metalness:.4}));m.position.set(ctr(c),WH/2,ctr(r));scene.add(m);doors.push({c,r,cost,m,open:false})}}
/* armas na parede */
const wallGuns=[];{let i=0;for(let r=0;r<MH;r++)for(let c=0;c<MW;c++){if(grid[r][c]!=='G')continue;const k=GUNC[i++],d=GUNS[k],dir=faceDir(c,r);
 const t=label(512,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(240,240,230,.85)';g.lineWidth=5;g.lineJoin='round';const L=k==='sniper'?380:k==='shot'?340:k==='rifle'?320:240,x0=(w-L)/2;
  g.strokeRect(x0,90,L*.62,40);g.strokeRect(x0+L*.62,98,L*.38,14);g.beginPath();g.moveTo(x0+L*.18,130);g.lineTo(x0+L*.13,185);g.lineTo(x0+L*.23,185);g.lineTo(x0+L*.27,130);g.stroke();if(k!=='shot')g.strokeRect(x0+L*.35,130,26,50);if(k!=='smg'){g.beginPath();g.moveTo(x0,95);g.lineTo(x0-60,110);g.lineTo(x0-60,135);g.lineTo(x0,128);g.stroke()}
  g.fillStyle='rgba(240,240,230,.9)';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText(d.n.toUpperCase(),w/2,45);g.fillStyle='#ffd23a';g.font='bold 34px sans-serif';g.fillText(d.cost,w/2,235)});
 onFace(new THREE.Mesh(new THREE.PlaneGeometry(1.8,.9),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:1})),c,r,dir,1.6);wallGuns.push({c,r,k})}}
/* máquinas de vantagens */
const perkMs=[];{let i=0;for(let r=0;r<MH;r++)for(let c=0;c<MW;c++){if(grid[r][c]!=='P')continue;const k=PERKC[i++],p=PERK[k],dir=faceDir(c,r);
 const t=label(256,512,(g,w,h)=>{g.fillStyle='#16161c';g.fillRect(0,0,w,h);g.fillStyle=p.c;g.globalAlpha=.85;g.fillRect(20,30,w-40,300);g.globalAlpha=1;g.fillStyle='#101014';g.beginPath();g.arc(w/2,150,70,0,7);g.fill();g.fillStyle=p.c;g.font='bold 90px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(p.i,w/2,154);
  g.fillStyle='#101014';g.font='bold 34px sans-serif';g.fillText(p.n.toUpperCase(),w/2,275);g.fillStyle='#e8e8e8';g.font='22px sans-serif';g.fillText(p.d,w/2,370);g.fillStyle='#ffd23a';g.font='bold 46px sans-serif';g.fillText(p.cost,w/2,430)});
 const mat=new MSM({color:'#2a2a32',roughness:.5,metalness:.5}),front=new MSM({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.55,roughness:.4});
 const m=new THREE.Mesh(box(1.3,2.5,1.1),[mat,mat,mat,mat,front,mat]);m.position.set(ctr(c),1.25,ctr(r));m.rotation.y=Math.atan2(dir[0],dir[1]);scene.add(m);perkMs.push({c,r,k})}}
/* caixa de suprimentos */
let crate=null;{for(let r=0;r<MH;r++)for(let c=0;c<MW;c++)if(grid[r][c]==='B'){
 const t=label(256,128,(g,w,h)=>{g.fillStyle='#5a3a22';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle=i%2?'#6b4a2e':'#5e4028';g.fillRect(0,i*h/4,w,h/4-3)}g.shadowColor='#ff2d95';g.shadowBlur=18;g.fillStyle='#ff6ab5';g.font='bold 80px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',w*.3,h/2);g.fillStyle='#ffd23a';g.shadowColor='#ffd23a';g.font='bold 48px sans-serif';g.fillText('950',w*.68,h/2)});
 const mat=new MSM({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35,roughness:.8});const m=new THREE.Mesh(box(1.7,.95,1),mat);m.position.set(ctr(c),.48,ctr(r));scene.add(m);
 const lid=new THREE.Mesh(box(1.74,.1,1.04),woodMat);lid.position.set(ctr(c),1,ctr(r));scene.add(lid);
 const glow=new THREE.PointLight('#ff2d95',6,5,1.5);glow.position.set(ctr(c),1.6,ctr(r));scene.add(glow);crate={c,r,lid,st:'idle',t:0,k:null,show:null}}}
/* barris */
for(let r=0;r<MH;r++)for(let c=0;c<MW;c++)if(grid[r][c]==='o'){const m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.2,14),new MSM({color:Math.random()<.5?'#7a2a20':'#2a5a3a',roughness:.6,metalness:.5,map:tMetal}));m.position.set(ctr(c),.6,ctr(r));scene.add(m)}

/* ---------- modelos de arma ---------- */
const GM={pistol:{L:.22,b:.05,mag:.1,st:0,c:'#6a6e78'},smg:{L:.34,b:.12,mag:.18,st:1,c:'#707680'},shot:{L:.5,b:.32,mag:0,st:1,c:'#8a6040'},rifle:{L:.5,b:.2,mag:.16,st:1,c:'#5a6a50'},sniper:{L:.6,b:.42,mag:.08,st:1,c:'#6a6a50',scope:1},lmg:{L:.58,b:.26,mag:0,st:1,c:'#5a5a60',drum:1},ashot:{L:.5,b:.22,mag:.18,st:1,c:'#7a4a44'},plasma:{L:.42,b:.14,mag:0,st:0,c:'#4a4a7a',glow:1}};
function gunModel(k){const m=GM[k],g=new THREE.Group(),mat=new MSM({color:m.c,roughness:.4,metalness:.35}),dk=new MSM({color:'#40444c',roughness:.45,metalness:.3}),acc=new THREE.MeshBasicMaterial({color:m.glow?'#2de1ff':'#ff2d95',toneMapped:false});
 const add=(geo,mt,x,y,z,rx)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);if(rx)o.rotation.x=rx;g.add(o);return o};
 add(box(.075,.1,m.L*.62),mat,0,0,.05-m.L*.31);const zf=.05-m.L*.62;add(new THREE.CylinderGeometry(.017,.017,m.b,10),dk,0,.02,zf-m.b/2,Math.PI/2);
 add(box(.05,.14,.06),dk,0,-.1,-.01,.28);if(m.mag)add(box(.045,m.mag,.07),dk,0,-.05-m.mag/2,-m.L*.32,.12);if(m.drum)add(new THREE.CylinderGeometry(.08,.08,.07,14),dk,.0,-.09,-m.L*.32);
 if(m.st)add(box(.05,.08,.22),mat,0,-.015,.16);add(box(.077,.012,m.L*.4),acc,0,.025,-m.L*.3);add(box(.02,.03,.03),dk,0,.065,-m.L*.45);
 if(m.scope)add(new THREE.CylinderGeometry(.028,.028,.26,12),dk,0,.1,-m.L*.3,Math.PI/2);if(m.glow)add(new THREE.TorusGeometry(.04,.012,8,16),acc,0,.02,zf-.03);
 g.userData.muz=new V3(0,.02,zf-m.b);return g}
const gunScene=new THREE.Scene(),gunCam=new THREE.PerspectiveCamera(55,16/9,.01,10);gunScene.add(new THREE.AmbientLight('#a0aec8',2.6));const gd=new THREE.DirectionalLight('#ffffff',3.2);gd.position.set(1,2,1);gunScene.add(gd);
const gunFlashL=new THREE.PointLight('#ffb050',0,3,1);gunScene.add(gunFlashL);const vm=new THREE.Group();gunScene.add(vm);const VMS={};for(const k in GUNS){VMS[k]=gunModel(k);VMS[k].visible=false;vm.add(VMS[k])}
const flashSpr=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),new THREE.MeshBasicMaterial({color:'#ffd080',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));flashSpr.visible=false;vm.add(flashSpr);
const knife=new THREE.Mesh(box(.03,.02,.3),new MSM({color:'#c8ccd4',metalness:.9,roughness:.2}));knife.visible=false;gunScene.add(knife);
const BOXG={};for(const k in GUNS){if(k==='pistol')continue;const g=gunModel(k);g.scale.setScalar(2.2);g.visible=false;scene.add(g);BOXG[k]=g}

/* ---------- partículas e traçantes ---------- */
const NP=500,pp=new Float32Array(NP*3).fill(-100),pv=new Float32Array(NP*3),pl=new Float32Array(NP),pc=new Float32Array(NP*3);let pi=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.07,vertexColors:true,sizeAttenuation:true}));pts.frustumCulled=false;scene.add(pts);
function burst(p,n,col,spd,life){const cc=new THREE.Color(col);for(let i=0;i<n;i++){const j=pi++%NP;pp[j*3]=p.x;pp[j*3+1]=p.y;pp[j*3+2]=p.z;pv[j*3]=rnd(-1,1)*spd;pv[j*3+1]=rnd(0,1.4)*spd;pv[j*3+2]=rnd(-1,1)*spd;pl[j]=life*rnd(.6,1);pc[j*3]=cc.r;pc[j*3+1]=cc.g;pc[j*3+2]=cc.b}}
const tracers=[];for(let i=0;i<10;i++){const g=new THREE.BufferGeometry().setFromPoints([new V3(),new V3()]);const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:'#ffe0a0',transparent:true,opacity:0,toneMapped:false}));l.frustumCulled=false;scene.add(l);tracers.push({l,t:0})}let ti=0;
function tracer(a,b,col){const tr=tracers[ti++%tracers.length];const p=tr.l.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true;tr.l.material.color.set(col||'#ffe0a0');tr.l.material.opacity=.8;tr.t=.06}

/* ---------- áudio ---------- */
let AC=null,NB=null,master=null;
function au(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.45;master.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function nz(dur,f,vol,type){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;fl.type=type||'lowpass';fl.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(g).connect(master);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
function tn(type,f0,f1,dur,vol,delay){if(!AC)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05)}
const sfx={
 shot(k){if(k==='shot'||k==='ashot'){nz(.4,1400,.9);tn('sine',110,40,.25,.5)}else if(k==='sniper'){nz(.6,1200,1);tn('sine',90,30,.4,.6)}else if(k==='plasma'){tn('square',1200,180,.28,.22);tn('sawtooth',300,60,.3,.15)}else if(k==='lmg'||k==='rifle'){nz(.16,2200,.6);tn('sine',120,50,.1,.3)}else if(k==='smg'){nz(.1,3200,.45)}else{nz(.16,2600,.55);tn('sine',150,60,.08,.25)}},
 empty(){tn('square',1500,1400,.03,.08)},reload(){tn('square',900,800,.03,.1);tn('square',1300,1200,.03,.1,.25)},hit(){tn('square',1900,1800,.025,.06)},head(){tn('triangle',2400,2200,.05,.1)},
 hurt(){tn('sawtooth',220,70,.3,.25);nz(.2,600,.3)},buy(){tn('triangle',660,990,.12,.2);tn('triangle',990,1320,.12,.2,.1)},deny(){tn('square',200,160,.18,.12)},
 round(){tn('sawtooth',110,100,1.4,.25);tn('sawtooth',82,78,1.6,.22,.2);tn('sine',55,50,1.8,.3,.1)},hammer(){nz(.08,900,.5,'bandpass')},board(){nz(.25,500,.6,'bandpass');tn('square',140,60,.15,.15)},
 pu(){[523,659,784,1046].forEach((f,i)=>tn('triangle',f,f,.12,.18,i*.07))},boom(){nz(1,500,1);tn('sine',70,25,.8,.6)},knife(){nz(.12,4000,.3,'highpass')},
 groan(vol){if(!AC||vol<.01)return;const t=AC.currentTime,o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';const b=rnd(65,110);o.frequency.value=b;l.frequency.value=rnd(4,9);lg.gain.value=b*.15;l.connect(lg).connect(o.frequency);f.type='lowpass';f.frequency.value=rnd(350,600);const d=rnd(.6,1.2);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.15);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(f).connect(g).connect(master);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05)}};

/* ---------- zumbis ---------- */
const SKIN=['#7d8a6a','#8f9480','#6c7a70','#9a8c7a','#7a6f66'],SHIRT=['#3b4a63','#5c3434','#4a4a38','#262628','#6a6a72','#2f4a3a','#7a6a50'],PANTS=['#2a2e38','#3a3328','#232323','#3c4250'];
const gTorso=box(.5,.7,.28),gHead=box(.3,.32,.3),gArm=box(.13,.62,.13),gLeg=box(.17,.95,.17),gEye=box(.06,.035,.02),eyeMat=new THREE.MeshBasicMaterial({color:'#ff5a1a',toneMapped:false});
let hitParts=[];
function makeZombie(){const skin=new MSM({color:pick(SKIN),roughness:.9}),shirt=new MSM({color:pick(SHIRT),roughness:.95}),pants=new MSM({color:pick(PANTS),roughness:.95});
 const g=new THREE.Group(),hip=new THREE.Group();hip.position.y=.95;g.add(hip);
 const torso=new THREE.Mesh(gTorso,shirt);torso.position.y=.35;hip.add(torso);
 const head=new THREE.Mesh(gHead,skin);head.position.y=.88;hip.add(head);for(const s of[-1,1]){const e=new THREE.Mesh(gEye,eyeMat);e.position.set(s*.07,.03,.152);head.add(e)}
 const arm=s=>{const a=new THREE.Group();a.position.set(s*.32,.62,0);hip.add(a);const m=new THREE.Mesh(gArm,s<0?skin:shirt);m.position.y=-.3;a.add(m);return[a,m]};
 const leg=s=>{const a=new THREE.Group();a.position.set(s*.13,0,0);g.add(a);a.position.y=.95;const m=new THREE.Mesh(gLeg,pants);m.position.y=-.47;a.add(m);return[a,m]};
 const[aL,aLm]=arm(-1),[aR,aRm]=arm(1),[lL,lLm]=leg(-1),[lR,lRm]=leg(1);
 return{g,hip,head,torso,aL,aR,lL,lR,parts:[torso,head,aLm,aRm,lLm,lRm],mats:[skin,shirt,pants]}}

/* ---------- estado ---------- */
const P={x:0,z:0,yaw:0,pitch:0,hp:100,max:100,inv:[],cur:0,perks:new Set(),ads:false,adsT:0,bob:0,kick:0,hurtT:9,fireCd:0,swapT:0,meleeT:0,repT:0,moving:0,fired:false};
let G={playing:false,paused:false,over:false},zs=[],pus=[],flow=new Int16Array(MW*MH),flowT=0,lastPC=-1;
const keys={},T={jx:0,jy:0,fire:false,use:false};let mouseDown=false,useHeld=false,locked=false;

function reach(){const s=new Set(),q=[];for(let r=0;r<MH;r++)for(let c=0;c<MW;c++)if(grid[r][c]==='S')q.push([c,r]);q.forEach(([c,r])=>s.add(c+r*MW));
 for(let i=0;i<q.length;i++){const[c,r]=q[i];for(const[dc,dr]of D4){const nc=c+dc,nr=r+dr,k=nc+nr*MW;if(!inb(nc,nr)||s.has(k)||!isFloor(grid[nr][nc]))continue;s.add(k);q.push([nc,nr])}}
 windows.forEach(w=>w.active=D4.some(([dc,dr])=>s.has((w.c+dc)+(w.r+dr)*MW)))}
function calcFlow(){flow.fill(-1);const pc=cOf(P.x),pr=cOf(P.z);if(!inb(pc,pr))return;const q=[pc+pr*MW];flow[q[0]]=0;
 for(let i=0;i<q.length;i++){const v=q[i],c=v%MW,r=(v/MW)|0;for(const[dc,dr]of D4){const nc=c+dc,nr=r+dr;if(!inb(nc,nr))continue;const ni=nc+nr*MW;if(flow[ni]>=0||blockZ(grid[nr][nc]))continue;flow[ni]=flow[v]+1;q.push(ni)}}}
const blockedAt=(x,z,r,fn)=>fn(cell(cOf(x-r),cOf(z-r)))||fn(cell(cOf(x+r),cOf(z-r)))||fn(cell(cOf(x-r),cOf(z+r)))||fn(cell(cOf(x+r),cOf(z+r)));
const zHp=r=>r<10?100+95*(r-1):950*Math.pow(1.1,r-10);
const zCount=r=>Math.round(5+r*2.2+(r>8?Math.pow(r-8,1.5):0));
const cur=()=>P.inv[P.cur],def=()=>GUNS[cur().k];

function newGame(){au();grid=MAP.map(r=>r.split(''));
 for(const d of doors){d.open=false;d.m.visible=true}windows.forEach(w=>{w.boards=5;setPlanks(w)});
 zs.forEach(z=>{scene.remove(z.g);z.mats.forEach(m=>m.dispose())});zs=[];hitParts=[];pus.forEach(p=>scene.remove(p.m));pus=[];
 for(let r=0;r<MH;r++)for(let c=0;c<MW;c++)if(grid[r][c]==='S'){P.x=ctr(c);P.z=ctr(r)}
 Object.assign(P,{yaw:Math.PI,pitch:0,hp:100,max:100,inv:[{k:'pistol',ammo:8,res:104,rel:0}],cur:0,perks:new Set(),ads:false,adsT:0,kick:0,hurtT:9,fireCd:0,swapT:0,meleeT:0});
 crate.st='idle';Object.values(BOXG).forEach(g=>g.visible=false);
 G={playing:true,paused:false,over:false,round:0,toSpawn:0,alive:0,spawnT:0,inter:2.5,pts:500,kills:0,heads:0,x2:0,insta:0,puRound:0,repPts:0,msgT:0,t:0};
 reach();calcFlow();$('zbMenu').hidden=true;$('zbOver').hidden=true;$('zbPause').hidden=true;$('zbHud').hidden=false;$('zbTouch').hidden=!TOUCH;
 showGun();hud(true);perksHud();lock();start()}
function nextRound(){G.round++;G.toSpawn=zCount(G.round);G.spawnT=1.5;G.puRound=0;G.repPts=0;sfx.round();roundHud(true);msg(`Rodada ${G.round}`)}
function spawnZ(){const act=windows.filter(w=>w.active);if(!act.length)return;
 const wts=act.map(w=>1/(2+Math.hypot(w.x-P.x,w.z-P.z)/S)),sum=wts.reduce((a,b)=>a+b,0);let rr=Math.random()*sum,i=0;while(rr>wts[i]&&i<wts.length-1){rr-=wts[i];i++}const w=act[i];
 const m=makeZombie(),runF=Math.max(0,Math.min(.85,(G.round-2)*.14)),run=Math.random()<runF,lat=rnd(-2.5,2.5),dd=rnd(5,9);
 const z=Object.assign(m,{w,st:'out',x:w.x+w.nx*dd+(w.nz?lat:0),z:w.z+w.nz*dd+(w.nx?lat:0),hp:zHp(G.round),sp:run?rnd(2.6,3.3):rnd(.9,1.3),run,t:Math.random()*9,bt:1.1,atk:.4,gt:rnd(1,6),dead:false,dT:0,hitT:0,face:0,swing:0});
 z.mx=z.hp;z.parts.forEach(p=>{p.userData.z=z;p.userData.head=p===z.head});hitParts.push(...z.parts);z.g.position.set(z.x,0,z.z);scene.add(z.g);zs.push(z);G.alive++;G.toSpawn--}
function addPts(n,silent){n*=G.x2>0?2:1;G.pts+=n;if(!silent){const s=document.createElement('span');s.textContent='+'+n;$('zbPop').appendChild(s);setTimeout(()=>s.remove(),800)}}
function hurtZ(z,d,head,pt,melee){if(z.dead)return;if(G.insta>0)d=1e9;z.hp-=d;z.hitT=.07;burst(pt,head?14:7,'#7a0a0a',2,.6);(head?sfx.head:sfx.hit)();hitm(head);
 if(z.hp<=0){killZ(z,head,melee)}else addPts(10)}
function killZ(z,head,melee,nuke){z.dead=true;z.dT=0;G.alive--;G.kills++;if(head){G.heads++;z.head.visible=false;burst(z.head.getWorldPosition(new V3()),30,'#5a0606',3,.9)}
 hitParts=hitParts.filter(p=>p.userData.z!==z);if(!nuke)addPts(melee?130:head?100:60);
 if(!nuke&&G.puRound<4&&Math.random()<.03){G.puRound++;dropPU(z.x,z.z)}}
function dropPU(x,z){if(!inb(cOf(x),cOf(z))||blockP(cell(cOf(x),cOf(z))))return;const k=pick(Object.keys(PU)),p=PU[k];
 const t=label(128,128,(g,w,h)=>{g.fillStyle=p.c;g.fillRect(0,0,w,h);g.fillStyle='#101014';g.fillRect(8,8,w-16,h-16);g.fillStyle=p.c;g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(p.t,w/2,h/2)});
 const m=new THREE.Mesh(box(.45,.45,.45),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,.9,z);scene.add(m);pus.push({k,m,t:25})}
function usePU(p){sfx.pu();msg(PU[p.k].n);if(p.k==='ammo')P.inv.forEach(w=>{w.res=GUNS[w.k].res;});else if(p.k==='x2')G.x2=30;else if(p.k==='insta')G.insta=30;
 else if(p.k==='nuke'){sfx.boom();zs.forEach(z=>{if(!z.dead){burst(new V3(z.x,1.2,z.z),12,'#ff7a2a',3,.7);killZ(z,false,false,true)}});addPts(400);flashScreen()}}
function hurtP(d){P.hp-=d;P.hurtT=0;sfx.hurt();if(P.hp<=0)gameOver()}

/* ---------- tiro ---------- */
const ray=new THREE.Raycaster(),fwd=new V3();
function wallDist(o,d,max){let t=0;while(t<max){t+=.1;const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<0||(y>WH&&inb(cOf(x),cOf(z))))return t;if(blockB(cell(cOf(x),cOf(z))))return t}return max}
function muzzleWorld(){return new V3(.2,-.15,-.7).applyMatrix4(camera.matrixWorld)}
function fire(){const w=cur(),d=GUNS[w.k];if(w.rel>0||P.swapT>0||P.meleeT>0)return;if(w.ammo<=0){if(w.res>0)reload();else sfx.empty();P.fired=true;return}
 placeCam();scene.updateMatrixWorld();w.ammo--;P.fireCd=60/(d.rpm*(P.perks.has('rate')?1.33:1));P.fired=true;sfx.shot(w.k);flashT=.05;
 const o=camera.position.clone();camera.getWorldDirection(fwd);const right=new V3().crossVectors(fwd,camera.up).normalize(),up=new V3().crossVectors(right,fwd);
 const spr=d.sp*(P.adsT>.6?.3:1)*(P.moving>.1?1.6:1)*(d.pel>1?1:1);
 for(let i=0;i<d.pel;i++){const a=Math.random()*Math.PI*2,r=spr*Math.sqrt(Math.random());const dir=fwd.clone().addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r).normalize();shootRay(o,dir,d,w.k)}
 P.kick+=d.kick;P.pitch=Math.min(1.45,P.pitch+d.kick*.6);P.yaw+=rnd(-1,1)*d.kick*.25;if(w.ammo===0&&w.res>0)setTimeout(()=>{if(G.playing&&cur()===w&&w.ammo===0)reload()},250)}
function shootRay(o,dir,d,k){const wd=wallDist(o,dir,70);ray.set(o,dir);ray.far=wd;const hits=ray.intersectObjects(hitParts,false);let pierce=d.pierce||1;const done=new Set();let end=o.clone().addScaledVector(dir,wd),hit=false;
 for(const h of hits){const z=h.object.userData.z;if(!z||z.dead||done.has(z))continue;done.add(z);const head=h.object.userData.head;hurtZ(z,d.dmg*(head?(d.scope?4:2.5):1),head,h.point);end=h.point;hit=true;if(--pierce<=0)break}
 if(d.splash){burst(end,30,'#2de1ff',3,.6);sfx.boom();zs.forEach(z=>{if(z.dead||done.has(z))return;const dd=Math.hypot(z.x-end.x,z.z-end.z);if(dd<d.splash)hurtZ(z,d.dmg*.7*(1-dd/d.splash*.5),false,new V3(z.x,1.2,z.z))})}
 else if(!hit)burst(end,5,'#9a9080',1.2,.4);tracer(muzzleWorld(),end,d.splash?'#2de1ff':null)}
function reload(){const w=cur(),d=GUNS[w.k];if(w.rel>0||w.ammo>=d.mag||w.res<=0||P.swapT>0)return;w.rel=d.rel*(P.perks.has('fast')?.5:1);w.relMax=w.rel;sfx.reload()}
function melee(){if(P.meleeT>0||P.swapT>0)return;P.meleeT=.55;sfx.knife();const o=camera.getWorldPosition(new V3());camera.getWorldDirection(fwd);ray.set(o,fwd);ray.far=1.8;placeCam();scene.updateMatrixWorld();const h=ray.intersectObjects(hitParts,false)[0];
 if(h){const z=h.object.userData.z;hurtZ(z,G.round<4?150:150+z.mx*.1,false,h.point,true)}else{for(const z of zs){if(z.dead)continue;if(Math.hypot(z.x-P.x,z.z-P.z)<1.3){hurtZ(z,150,false,new V3(z.x,1.2,z.z),true);break}}}}
function swap(i){if(P.inv.length<2||P.swapT>0)return;const n=i==null?(P.cur+1)%P.inv.length:i;if(n===P.cur||n>=P.inv.length)return;cur().rel=0;P.cur=n;P.swapT=.45;showGun()}
function showGun(){for(const k in VMS)VMS[k].visible=false;VMS[cur().k].visible=true;hud(true)}
function give(k){const ex=P.inv.findIndex(w=>w.k===k),d=GUNS[k];if(ex>=0){P.inv[ex].res=d.res;P.inv[ex].ammo=d.mag;P.cur=ex}else{const w={k,ammo:d.mag,res:d.res,rel:0};if(P.inv.length<2){P.inv.push(w);P.cur=P.inv.length-1}else P.inv[P.cur]=w}P.swapT=.45;showGun()}

/* ---------- interação ---------- */
const distCell=(c,r)=>Math.hypot(Math.max(Math.abs(P.x-ctr(c))-S/2,0),Math.max(Math.abs(P.z-ctr(r))-S/2,0));
function nearObj(){let b=null,bd=.95;const t=(o,d)=>{if(d<bd){bd=d;b=o}};
 windows.forEach(w=>{if(w.active&&w.boards<5)t({k:'win',w},distCell(w.c,w.r))});
 doors.forEach(d=>{if(!d.open)t({k:'door',d},distCell(d.c,d.r))});
 wallGuns.forEach(g=>t({k:'gun',g},distCell(g.c,g.r)));perkMs.forEach(p=>t({k:'perk',p},distCell(p.c,p.r)));
 if(crate&&crate.st!=='spin')t({k:'box'},distCell(crate.c,crate.r));return b}
function hintFor(o){if(!o)return'';const pre=TOUCH?'Toque em USAR':'E';
 if(o.k==='win')return`Segure ${pre} para pregar tábuas`;if(o.k==='door')return`${pre}: abrir porta [${o.d.cost}]`;
 if(o.k==='gun'){const d=GUNS[o.g.k],has=P.inv.some(w=>w.k===o.g.k);return has?`${pre}: munição de ${d.n} [${Math.round(d.cost/2)}]`:`${pre}: comprar ${d.n} [${d.cost}]`}
 if(o.k==='perk'){const p=PERK[o.p.k];return P.perks.has(o.p.k)?`${p.n}: você já tem`:`${pre}: ${p.n}, ${p.d} [${p.cost}]`}
 if(o.k==='box')return crate.st==='offer'?`${pre}: pegar ${GUNS[crate.k].n}`:`${pre}: caixa de suprimentos, arma aleatória [950]`;return''}
function pay(c){if(G.pts<c){sfx.deny();flashHint();return false}G.pts-=c;sfx.buy();return true}
function interact(){const o=nearObj();if(!o)return;
 if(o.k==='door'){if(!pay(o.d.cost))return;o.d.open=true;o.d.m.visible=false;grid[o.d.r][o.d.c]='O';reach();calcFlow();msg('Porta aberta')}
 else if(o.k==='gun'){const d=GUNS[o.g.k],has=P.inv.some(w=>w.k===o.g.k),c=has?Math.round(d.cost/2):d.cost;if(!pay(c))return;give(o.g.k)}
 else if(o.k==='perk'){if(P.perks.has(o.p.k))return;const p=PERK[o.p.k];if(!pay(p.cost))return;P.perks.add(o.p.k);if(o.p.k==='vigor'){P.max=200;P.hp=200}msg(p.n+': '+p.d);perksHud()}
 else if(o.k==='box'){if(crate.st==='offer'){Object.values(BOXG).forEach(g=>g.visible=false);give(crate.k);crate.st='idle';return}if(crate.st==='idle'){if(!pay(950))return;crate.st='spin';crate.t=2.6;crate.k=null}}}

/* ---------- atualização ---------- */
let flashT=0;
function update(dt){G.t+=dt;P.hurtT+=dt;G.x2=Math.max(0,G.x2-dt);G.insta=Math.max(0,G.insta-dt);
 if(P.hurtT>3.5&&P.hp<P.max)P.hp=Math.min(P.max,P.hp+70*dt);
 /* rodadas */
 if(G.inter>0){G.inter-=dt;if(G.inter<=0)nextRound()}
 else{if(G.toSpawn>0&&G.alive<24){G.spawnT-=dt;if(G.spawnT<=0){spawnZ();G.spawnT=Math.max(.35,1.8-.08*G.round)}}if(G.toSpawn<=0&&G.alive<=0){G.inter=9;msg(`Rodada ${G.round} sobrevivida!`)}}
 /* jogador */
 const kx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+T.jx,kz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+T.jy;let ml=Math.hypot(kx,kz);
 const sprint=(keys.ShiftLeft||keys.ShiftRight)&&kz<0&&!P.ads,spd=(P.ads?2.4:sprint?6.2:4.2);
 if(ml>.05){const mx=kx/Math.max(1,ml),mz=kz/Math.max(1,ml),s=Math.sin(P.yaw),c=Math.cos(P.yaw),vx=(mx*c+mz*s)*spd*dt,vz=(-mx*s+mz*c)*spd*dt;
  if(!blockedAt(P.x+vx,P.z,.32,blockP))P.x+=vx;if(!blockedAt(P.x,P.z+vz,.32,blockP))P.z+=vz;P.bob+=dt*(sprint?13:9)*Math.min(1,ml);P.moving=Math.min(1,ml)}else P.moving=0;
 for(const p of pus){p.t-=dt;p.m.rotation.y+=dt*2;p.m.position.y=.9+Math.sin(G.t*3)*.12;p.m.visible=p.t>5||Math.floor(p.t*6)%2===0;if(Math.hypot(p.m.position.x-P.x,p.m.position.z-P.z)<1.1){usePU(p);p.t=0}}
 pus=pus.filter(p=>{if(p.t<=0){scene.remove(p.m);return false}return true});
 const pcell=cOf(P.x)+cOf(P.z)*MW;flowT-=dt;if(pcell!==lastPC||flowT<=0){calcFlow();lastPC=pcell;flowT=.5}
 /* armas */
 const w=cur(),d=GUNS[w.k];P.fireCd-=dt;P.swapT=Math.max(0,P.swapT-dt);P.meleeT=Math.max(0,P.meleeT-dt);
 if(w.rel>0){w.rel-=dt;if(w.rel<=0){const n=Math.min(d.mag-w.ammo,w.res);w.ammo+=n;w.res-=n;w.rel=0}}
 const firing=mouseDown||T.fire;if(firing&&P.fireCd<=0&&(d.auto||!P.fired))fire();if(!firing)P.fired=false;
 P.ads=(keys.ads||T.ads)&&w.rel<=0&&P.swapT<=0;P.adsT+=(P.ads?1:-1)*dt*7;P.adsT=Math.max(0,Math.min(1,P.adsT));P.kick*=Math.pow(.0005,dt);
 /* interação */
 const o=nearObj();const hold=useHeld||T.use;
 if(o&&o.k==='win'&&hold){P.repT-=dt;if(P.repT<=0){P.repT=.7;o.w.boards++;setPlanks(o.w);sfx.hammer();if(G.repPts<600){addPts(10);G.repPts+=10}}}else P.repT=.25;
 setHint(hintFor(o));
 /* caixa */
 if(crate.st==='spin'){crate.t-=dt;crate.lid.position.y=Math.min(1.5,crate.lid.position.y+dt);const ks=Object.keys(BOXG),k=ks[Math.floor(G.t*9)%ks.length];
  for(const kk in BOXG)BOXG[kk].visible=kk===k;const g=BOXG[k];g.position.set(ctr(crate.c),1.3+(2.6-crate.t)*.25,ctr(crate.r));g.rotation.y=G.t*2;
  if(crate.t<=0){const opts=ks.filter(x=>!P.inv.some(w=>w.k===x));crate.k=pick(opts.length?opts:ks);for(const kk in BOXG)BOXG[kk].visible=kk===crate.k;crate.st='offer';crate.t=9;sfx.pu()}}
 else if(crate.st==='offer'){crate.t-=dt;const g=BOXG[crate.k];g.rotation.y=G.t;g.position.y=1.9-Math.max(0,(9-crate.t)-6)*.1;if(crate.t<=0){g.visible=false;crate.st='idle'}}
 else crate.lid.position.y=Math.max(1,crate.lid.position.y-dt);
 /* zumbis */
 const pc=cOf(P.x),pr=cOf(P.z);
 for(const z of zs){
  if(z.dead){z.dT+=dt;z.g.rotation.x=Math.max(-Math.PI/2,-z.dT*5);if(z.dT>1.5)z.g.position.y=-(z.dT-1.5)*.6;continue}
  z.t+=dt;z.hitT=Math.max(0,z.hitT-dt);const fl=z.hitT>0;z.mats[0].emissive.set(fl?'#600':'#000');z.mats[1].emissive.set(fl?'#600':'#000');
  z.gt-=dt;if(z.gt<=0){z.gt=rnd(3,8);const dd=Math.hypot(z.x-P.x,z.z-P.z);sfx.groan(Math.max(0,.22*(1-dd/22)))}
  let tx=null,tz=null,moving=true;const W=z.w,fx=W.x+W.nx*1.35,fz=W.z+W.nz*1.35;
  if(z.st==='out'){tx=fx;tz=fz;if(Math.hypot(z.x-fx,z.z-fz)<.15){z.st='break';z.x=fx;z.z=fz}}
  if(z.st==='break'){moving=false;z.face=Math.atan2(-W.nx,-W.nz);if(W.boards>0){z.bt-=dt;z.swing+=dt*6;if(z.bt<=0){z.bt=Math.max(.6,1.2-G.round*.03);W.boards--;setPlanks(W);sfx.board()}}else z.st='in'}
  if(z.st==='in'){const zc=cOf(z.x),zr=cOf(z.z);
   if(!inb(zc,zr)){if(W.boards>0){z.st='break'}else{tx=W.x-W.nx*.6;tz=W.z-W.nz*.6}}
   else if((zc===pc&&zr===pr)||flow[zc+zr*MW]<0){tx=P.x;tz=P.z}
   else{const own=flow[zc+zr*MW];let bv=own,bc=null;for(const[dc,dr]of D8){const nc=zc+dc,nr=zr+dr;if(!inb(nc,nr))continue;const f=flow[nc+nr*MW];if(f<0||f>=bv)continue;if(dc&&dr&&(blockZ(cell(zc+dc,zr))||blockZ(cell(zc,zr+dr))))continue;bv=f;bc=[nc,nr]}
    if(bc){tx=ctr(bc[0]);tz=ctr(bc[1])}else{tx=P.x;tz=P.z}}}
  const dP=Math.hypot(P.x-z.x,P.z-z.z);
  if((z.st==='in'&&dP<1.05)||(z.st==='break'&&dP<1.6)){if(z.st==='in'){moving=false;z.face=Math.atan2(P.x-z.x,P.z-z.z)}z.atk-=dt;if(z.atk<=0){z.atk=1.1;z.swing=0;hurtP(z.run?40:35)}}else z.atk=Math.max(z.atk,.45);
  if(tx!=null&&moving){const dx=tx-z.x,dz=tz-z.z,dd=Math.hypot(dx,dz)||1,st=Math.min(dd,z.sp*dt),vx=dx/dd*st,vz=dz/dd*st;
   if(z.st==='out'||!inb(cOf(z.x),cOf(z.z))){z.x+=vx;z.z+=vz}else{if(!blockedAt(z.x+vx,z.z,.28,blockZ))z.x+=vx;if(!blockedAt(z.x,z.z+vz,.28,blockZ))z.z+=vz}z.face=Math.atan2(dx,dz)}
  if(dP<.6&&z.st==='in'){const k=(.6-dP)/(dP||1);const nx2=z.x-(P.x-z.x)*k,nz2=z.z-(P.z-z.z)*k;if(!blockedAt(nx2,nz2,.28,blockZ)){z.x=nx2;z.z=nz2}}}
 for(let i=0;i<zs.length;i++){const a=zs[i];if(a.dead||a.st==='break')continue;for(let j=i+1;j<zs.length;j++){const b=zs[j];if(b.dead||b.st==='break')continue;const dx=b.x-a.x,dz=b.z-a.z,dd=Math.hypot(dx,dz);if(dd>0&&dd<.62){const p=(.62-dd)/2/dd;
   const ax=a.x-dx*p,az=a.z-dz*p,bx=b.x+dx*p,bz=b.z+dz*p;if(a.st==='out'||!blockedAt(ax,az,.28,blockZ)){a.x=ax;a.z=az}if(b.st==='out'||!blockedAt(bx,bz,.28,blockZ)){b.x=bx;b.z=bz}}}}
 for(const z of zs){if(z.dead)continue;z.g.position.set(z.x,0,z.z);let df=z.face-z.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));z.g.rotation.y+=df*Math.min(1,dt*8);
  const ph=z.t*z.sp*4.2,sw=z.st==='break'||z.atk<.3?Math.sin(z.t*12)*.5:0;z.lL.rotation.x=Math.sin(ph)*.55;z.lR.rotation.x=-Math.sin(ph)*.55;z.hip.rotation.x=z.run?.35:.14;z.hip.rotation.z=Math.sin(ph*.5)*.06;
  z.aL.rotation.x=-1.35+Math.sin(z.t*2.3)*.12+sw;z.aR.rotation.x=-1.25+Math.cos(z.t*2.1)*.12-sw;z.head.rotation.z=Math.sin(z.t*1.3)*.2}
 zs=zs.filter(z=>{if(z.dead&&z.dT>3){scene.remove(z.g);z.mats.forEach(m=>m.dispose());return false}return true});
 /* efeitos */
 for(let j=0;j<NP;j++){if(pl[j]<=0)continue;pl[j]-=dt;pv[j*3+1]-=9*dt;pp[j*3]+=pv[j*3]*dt;pp[j*3+1]+=pv[j*3+1]*dt;pp[j*3+2]+=pv[j*3+2]*dt;if(pp[j*3+1]<.02){pp[j*3+1]=.02;pv[j*3]*=.5;pv[j*3+2]*=.5}if(pl[j]<=0)pp[j*3+1]=-100}pg.attributes.position.needsUpdate=true;
 tracers.forEach(t=>{if(t.t>0){t.t-=dt;t.l.material.opacity=Math.max(0,t.t/.06)*.8}});
 LAMPS.forEach(L=>{L.f-=dt;if(L.f<=0)L.f=Math.random()<.04?rnd(.05,.2):rnd(.5,2);const off=L.f<.2&&Math.random()<.5;L.l.intensity=off?L.b*.15:L.b*(.92+Math.sin(G.t*17)*.08);L.lm.material.color.set(off?'#333':'#e8f0ff')});
 hud()}

/* ---------- desenho ---------- */
let hipP=new V3(.2,-.2,-.52),adsP=new V3(0,-.165,-.36);
function placeCam(){camera.position.set(P.x,1.62+(P.moving?Math.sin(P.bob*2)*.035:0),P.z);camera.rotation.set(P.pitch,P.yaw,0);camera.updateMatrixWorld()}
function render(){placeCam();
 const d=G.playing?def():GUNS.pistol,sc=d.scope&&P.adsT>.85;camera.fov=75-(d.scope?50:20)*P.adsT;camera.updateProjectionMatrix();$('zbScope').hidden=!sc;
 const w=G.playing?cur():null,relK=w&&w.rel>0?Math.sin(Math.PI*(1-w.rel/w.relMax)):0,swK=P.swapT>0?Math.sin(Math.PI*P.swapT/.45):0;
 vm.position.lerpVectors(hipP,adsP,P.adsT);vm.position.x+=Math.cos(P.bob)*.012*P.moving*(1-P.adsT);vm.position.y+=Math.abs(Math.sin(P.bob))*.012*P.moving*(1-P.adsT)-relK*.12-swK*.25;vm.position.z+=P.kick*1.2;
 vm.rotation.set(P.kick*3-relK*.7,0,relK*.4);vm.visible=!sc;
 const muz=w?VMS[w.k].userData.muz:new V3();flashSpr.position.copy(muz);flashSpr.visible=flashT>0;flashSpr.rotation.z=Math.random()*3;gunFlashL.position.copy(vm.position).add(muz);gunFlashL.intensity=flashT>0?6:0;muzL.intensity=flashT>0?18:0;
 if(P.meleeT>0){knife.visible=true;const k=1-P.meleeT/.55;knife.position.set(.25-k*.4,-.2+Math.sin(k*Math.PI)*.08,-.45);knife.rotation.set(0,.6-k*1.4,0)}else knife.visible=false;
 renderer.autoClear=false;renderer.clear();renderer.render(scene,camera);renderer.clearDepth();if(G.playing)renderer.render(gunScene,gunCam)}

/* ---------- HUD ---------- */
const hc={};const setT=(id,v)=>{if(hc[id]!==v){hc[id]=v;$(id).textContent=v}};
function hud(force){if(!G.playing)return;if(force)for(const k in hc)delete hc[k];const w=cur();setT('zbPts',G.pts);setT('zbGun',GUNS[w.k].n);setT('zbAmmo',w.rel>0?'...':w.ammo);setT('zbRes','/ '+w.res);
 $('zbAmmo').classList.toggle('low',w.ammo<=Math.ceil(GUNS[w.k].mag*.25));
 const pu=[G.x2>0?`Pontos em dobro ${Math.ceil(G.x2)}s`:'',G.insta>0?`Golpe fatal ${Math.ceil(G.insta)}s`:''].filter(Boolean).join(' · ');setT('zbPu',pu);
 const dmg=1-P.hp/P.max;$('zbBlood').style.opacity=Math.min(1,dmg*1.3);const gap=(GUNS[w.k].sp*(P.adsT>.6?.3:1)*(P.moving>.1?1.6:1))*500+6+P.kick*300;$('zbCross').style.setProperty('--g',gap.toFixed(1)+'px');$('zbCross').style.opacity=P.adsT>.6?.2:1;
 if(G.msgT>0){G.msgT-=1/60;if(G.msgT<=0)$('zbMsg').classList.remove('on')}}
function roundHud(pulse){setT('zbRound',G.round);if(pulse){const e=$('zbRound');e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse')}}
function perksHud(){$('zbPerks').innerHTML=[...P.perks].map(k=>`<i style="--c:${PERK[k].c}" title="${PERK[k].n}">${PERK[k].i}</i>`).join('')}
function msg(s){const e=$('zbMsg');e.textContent=s;e.classList.add('on');G.msgT=2.6}
let hintCur='';function setHint(s){if(s!==hintCur){hintCur=s;$('zbHint').textContent=s;$('zbHint').classList.toggle('on',!!s)}}
function flashHint(){const e=$('zbHint');e.classList.add('deny');setTimeout(()=>e.classList.remove('deny'),500)}
function hitm(head){const e=$('zbHitm');e.className='zb-hitm on'+(head?' head':'');clearTimeout(hitm.t);hitm.t=setTimeout(()=>e.className='zb-hitm',90)}
function flashScreen(){const e=$('zbBlood');e.style.background='rgba(255,220,180,.7)';setTimeout(()=>e.style.background='',140)}

/* ---------- ciclo ---------- */
let raf=0,last=0;
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(G.playing&&!G.paused&&!G.over){update(dt);flashT=Math.max(0,flashT-dt)}render()}
function start(){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop)}
function stop(){cancelAnimationFrame(raf);raf=0}
function pause(){if(!G.playing||G.over||G.paused)return;G.paused=true;mouseDown=false;$('zbPause').hidden=false;if(document.pointerLockElement===cv)document.exitPointerLock();stop();render()}
function resume(){if(!G.playing||G.over)return;G.paused=false;$('zbPause').hidden=true;lock();start()}
function lock(){if(TOUCH)return;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function gameOver(){G.over=true;mouseDown=false;if(document.pointerLockElement===cv)document.exitPointerLock();const b=best(),nb=G.round>b.r||(G.round===b.r&&G.kills>b.k);if(nb)ls.set('sn-zb',{r:G.round,k:G.kills});
 $('zbOver').innerHTML=`<h3 class="zb-title">Você caiu</h3><p>Sobreviveu até a <b>rodada ${G.round}</b>.</p><p>${G.kills} abates · ${G.heads} tiros na cabeça · ${G.pts} pontos</p>${nb?'<p class="zb-best">Novo recorde!</p>':`<p class="zb-best">Recorde: rodada ${b.r}</p>`}<div class="zb-row"><button class="zb-btn" data-o="again">Jogar de novo</button><button class="zb-btn zb-sm" data-o="menu">Menu</button></div>`;
 $('zbOver').hidden=false;$('zbHud').hidden=true;setTimeout(stop,100)}
function toMenu(){G={playing:false,paused:false,over:false};stop();$('zbOver').hidden=true;$('zbPause').hidden=true;$('zbHud').hidden=true;$('zbMenu').hidden=false;const b=best();$('zbBest').textContent=b.r?`Recorde: rodada ${b.r} · ${b.k} abates`:'Ainda sem recorde.';menuView()}
function menuView(){P.x=ctr(4);P.z=ctr(3);P.yaw=Math.PI*.75;P.pitch=-.05;resize();render()}

/* ---------- entrada ---------- */
function resize(){const r=wrap.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();gunCam.aspect=w/h;gunCam.updateProjectionMatrix();if(!raf)render()}
new ResizeObserver(resize).observe(wrap);
const playing=()=>G.playing&&!G.paused&&!G.over;
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(!locked&&playing())pause()});
cv.addEventListener('mousedown',e=>{if(TOUCH)return;if(!G.playing||G.over)return;if(G.paused){resume();return}if(!locked)lock();au();if(e.button===0)mouseDown=true;else if(e.button===2)keys.ads=true});
addEventListener('mouseup',e=>{if(e.button===0)mouseDown=false;else if(e.button===2)keys.ads=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!playing()||TOUCH)return;if(!locked&&e.target!==cv)return;const s=.0022*(1-P.adsT*.55);P.yaw-=e.movementX*s;P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch-e.movementY*s))});
addEventListener('keydown',e=>{if(!playing())return;const p=$('mg-zb');if(p&&p.hidden)return;keys[e.code]=true;
 if(['Space','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;
 if(e.code==='KeyR')reload();else if(e.code==='KeyE'){useHeld=true;interact()}else if(e.code==='Digit1')swap(0);else if(e.code==='Digit2')swap(1);else if(e.code==='KeyQ')swap();else if(e.code==='KeyV')melee();else if(e.code==='KeyP')pause()});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE')useHeld=false});
addEventListener('wheel',e=>{if(playing()&&locked)swap()},{passive:true});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseDown=false;useHeld=false});
/* toque */
let joy=null,look=null;const tz=$('zbTouch');
tz.addEventListener('touchstart',e=>{if(!playing())return;au();for(const t of e.changedTouches){const b=t.target.closest('[data-k]');if(b){const k=b.dataset.k;b.classList.add('on');
  if(k==='fire')T.fire=true;else if(k==='ads')T.ads=!T.ads;else if(k==='reload')reload();else if(k==='use'){T.use=true;interact()}else if(k==='swap')swap();else if(k==='melee')melee();else if(k==='pause')pause();b._id=t.identifier;continue}
  const r=wrap.getBoundingClientRect();if(t.clientX-r.left<r.width*.45&&!joy)joy={id:t.identifier,x:t.clientX,y:t.clientY};else if(!look)look={id:t.identifier,x:t.clientX,y:t.clientY}}e.preventDefault()},{passive:false});
tz.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(joy&&t.identifier===joy.id){T.jx=Math.max(-1,Math.min(1,(t.clientX-joy.x)/45));T.jy=Math.max(-1,Math.min(1,(t.clientY-joy.y)/45))}
  else if(look&&t.identifier===look.id){P.yaw-=(t.clientX-look.x)*.006*(1-P.adsT*.5);P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch-(t.clientY-look.y)*.006));look.x=t.clientX;look.y=t.clientY}}e.preventDefault()},{passive:false});
const tend=e=>{for(const t of e.changedTouches){if(joy&&t.identifier===joy.id){joy=null;T.jx=T.jy=0}if(look&&t.identifier===look.id)look=null;tz.querySelectorAll('[data-k]').forEach(b=>{if(b._id===t.identifier){b.classList.remove('on');b._id=null;if(b.dataset.k==='fire')T.fire=false;if(b.dataset.k==='use')T.use=false}})}};
tz.addEventListener('touchend',tend);tz.addEventListener('touchcancel',tend);
$('zbPause').addEventListener('click',e=>{if(e.target.id==='zbQuit'){toMenu();return}resume()});
$('zbOver').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;if(b.dataset.o==='again')newGame();else toMenu()});
$('zbPlay').onclick=()=>{if(TOUCH&&!document.fullscreenElement&&wrap.requestFullscreen)wrap.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{});newGame()};
$('zbFs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(wrap.requestFullscreen)wrap.requestFullscreen().catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.Zumbi={pause};
$('zbPlay').disabled=false;$('zbNote').textContent=TOUCH?'Dica: use o celular deitado e em tela cheia.':'Clique em Jogar. O mouse fica preso na tela; aperte Esc para pausar.';
menuView();
})();
})();
