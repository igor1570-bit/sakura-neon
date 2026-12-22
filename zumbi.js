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
try{THREE=await import('three')}catch(e){$('zbNote').textContent='Não foi possível carregar o motor 3D. Verifique a conexão e recarregue a página.';return}
let SKU=null;const AS={};
try{const[{GLTFLoader},su]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/SkeletonUtils.js')]);SKU=su;const LD=new GLTFLoader(),base=new URL('models/',document.baseURI).href;
 await Promise.all(['zumbi-a','zumbi-b','arma-pistol','arma-smg','arma-shot','arma-sniper','arma-revolver'].map(n=>LD.loadAsync(base+n+'.glb').then(g=>{AS[n]=g}).catch(()=>{})))}catch(e){}
const cv=$('zbCv'),wrap=$('zbWrap');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!TOUCH,powerPreference:'high-performance'})}catch(e){$('zbNote').textContent='Seu navegador não suporta WebGL, necessário para este jogo.';return}
renderer.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1:1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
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
 rifle:{n:'Magnum',dmg:160,rpm:200,auto:0,mag:6,res:48,rel:2.6,sp:.012,pel:1,kick:.035,cost:2000},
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
scene.add(new THREE.AmbientLight('#4a5468',1.4));scene.add(new THREE.HemisphereLight('#5a6a90','#2a1a14',.9));
const moon=new THREE.DirectionalLight('#7a8ac0',.6);moon.position.set(-10,20,5);scene.add(moon);
const flashL=new THREE.SpotLight('#fff1d8',22,26,.52,.6,1.3);flashL.position.set(.15,-.1,0);camera.add(flashL);const ft=new THREE.Object3D();ft.position.set(.1,-.1,-3);camera.add(ft);flashL.target=ft;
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
const IMP='Impact,"Arial Black","Franklin Gothic Heavy",sans-serif',CHALK='"Segoe Print","Bradley Hand","Comic Sans MS",cursive';
const AN=renderer.capabilities.getMaxAnisotropy();
const hi=(w,h,draw)=>{const t=tex(w,h,draw);t.anisotropy=AN;return t};
function chalk(g,pts,lw){for(let p=0;p<3;p++){g.strokeStyle=`rgba(240,238,228,${p?0.35:.8})`;g.lineWidth=lw*(p?1.6:1);g.beginPath();pts.forEach(([x,y],i)=>{const jx=x+rnd(-2,2)*p,jy=y+rnd(-2,2)*p;i?g.lineTo(jx,jy):g.moveTo(jx,jy)});g.closePath();g.stroke()}}
const SIL={smg:[[0,40],[230,40],[230,30],[330,30],[330,60],[250,60],[250,80],[200,80],[190,170],[160,170],[165,80],[120,80],[110,150],[80,150],[90,80],[0,75]],
 shot:[[0,50],[120,30],[200,30],[200,20],[560,20],[560,45],[420,45],[420,60],[260,60],[250,75],[215,150],[185,150],[205,75],[140,70],[0,90]],
 rifle:[[0,40],[260,40],[260,25],[330,25],[330,55],[150,55],[140,80],[120,85],[110,160],[60,160],[80,80],[0,70]],
 sniper:[[0,50],[160,40],[190,30],[190,5],[330,5],[330,30],[600,30],[600,45],[420,50],[260,60],[230,120],[205,120],[215,62],[0,90]]};
/* portas */
const doors=[];{let i=0;for(let r=0;r<MH;r++)for(let c=0;c<MW;c++){if(grid[r][c]!=='D')continue;const cost=DOORC[i++]||1000;
 const t=hi(512,512,(g,w,h)=>{grain(g,w,h,'#55585e',14000,.1);stains(g,w,h,22,'#6a3a14');g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#2a2c30';for(const[x,y]of[[30,30],[w-30,30],[30,h-30],[w-30,h-30],[w/2,30],[w/2,h-30]]){g.beginPath();g.arc(x,y,7,0,7);g.fill()}
  g.save();g.beginPath();g.rect(14,h*.66,w-28,h*.16);g.clip();for(let k=-6;k<14;k++){g.fillStyle=k%2?'#e0b018':'#111';g.beginPath();g.moveTo(k*44,h*.66);g.lineTo(k*44+44,h*.66);g.lineTo(k*44+44+80,h*.82);g.lineTo(k*44+80,h*.82);g.fill()}g.restore();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1a1a1a';g.fillRect(70,92,w-140,92);g.fillStyle='#f0f0ea';g.font=`86px ${IMP}`;g.fillText('ABRIR',w/2,140);
  g.fillStyle='#ffd23a';g.font=`130px ${IMP}`;g.shadowColor='#000';g.shadowBlur=8;g.fillText(cost,w/2,268);g.shadowBlur=0;g.fillStyle='#d8d8d0';g.font=`38px ${IMP}`;g.fillText('PONTOS',w/2,350);stains(g,w,h,6,'#2a1408')});
 const m=new THREE.Mesh(box(S*.98,WH,S*.98),new MSM({map:t,roughness:.55,metalness:.45}));m.position.set(ctr(c),WH/2,ctr(r));scene.add(m);doors.push({c,r,cost,m,open:false})}}
/* armas na parede (giz) */
const wallGuns=[];{let i=0;for(let r=0;r<MH;r++)for(let c=0;c<MW;c++){if(grid[r][c]!=='G')continue;const k=GUNC[i++],d=GUNS[k],dir=faceDir(c,r);
 const t=hi(1024,512,(g,w,h)=>{g.clearRect(0,0,w,h);const s=SIL[k],mx=Math.max(...s.map(p=>p[0])),sc=Math.min(1.35,700/mx),ox=(w-mx*sc)/2,oy=170;chalk(g,s.map(([x,y])=>[ox+x*sc,oy+y*sc]),5);
  g.textAlign='center';g.fillStyle='rgba(245,243,232,.95)';g.font=`bold 70px ${CHALK}`;g.fillText(d.n,w/2,100);g.fillStyle='#ffe04a';g.font=`bold 84px ${CHALK}`;g.fillText(d.cost,w/2,h-28);
  g.globalCompositeOperation='destination-out';for(let n=0;n<4000;n++){g.fillStyle=`rgba(0,0,0,${Math.random()*.6})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.globalCompositeOperation='source-over'});
 onFace(new THREE.Mesh(new THREE.PlaneGeometry(1.9,.95),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:1,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.18})),c,r,dir,1.6);wallGuns.push({c,r,k})}}
/* máquinas de vantagens */
const perkMs=[];{let i=0;for(let r=0;r<MH;r++)for(let c=0;c<MW;c++){if(grid[r][c]!=='P')continue;const k=PERKC[i++],p=PERK[k],dir=faceDir(c,r);
 const t=hi(512,1024,(g,w,h)=>{grain(g,w,h,'#17171d',9000,.06);g.fillStyle=p.c;g.fillRect(0,0,w,140);g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<140;y+=8)g.fillRect(0,y,w,3);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#0c0c10';g.font=`92px ${IMP}`;g.fillText(p.n.toUpperCase(),w/2,74);
  const gr=g.createRadialGradient(w/2,380,20,w/2,380,190);gr.addColorStop(0,p.c);gr.addColorStop(.55,p.c+'88');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,180,w,400);
  g.fillStyle='#0c0c10';g.beginPath();g.arc(w/2,380,120,0,7);g.fill();g.strokeStyle=p.c;g.lineWidth=10;g.stroke();g.fillStyle=p.c;g.font=`200px ${IMP}`;g.fillText(p.i,w/2,392);
  g.fillStyle='#e8e8e8';g.font=`bold 40px sans-serif`;const words=p.d.split(' ');let line='',y=630;for(const wd of words){if(g.measureText(line+wd).width>w-60){g.fillText(line,w/2,y);line='';y+=50}line+=wd+' '}g.fillText(line,w/2,y);
  g.fillStyle='#ffd23a';g.font=`120px ${IMP}`;g.fillText(p.cost,w/2,860);g.fillStyle=p.c;g.fillRect(0,950,w,74);g.fillStyle='#0c0c10';g.font=`44px ${IMP}`;g.fillText('VANTAGEM',w/2,988)});
 const mat=new MSM({map:tMetal,color:'#5a5a66',roughness:.45,metalness:.6}),front=new MSM({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.6,roughness:.35});
 const m=new THREE.Mesh(box(1.3,2.5,1.1),[mat,mat,mat,mat,front,mat]);m.position.set(ctr(c),1.25,ctr(r));m.rotation.y=Math.atan2(dir[0],dir[1]);scene.add(m);
 const lt=new THREE.Mesh(box(1.34,.08,1.14),new THREE.MeshBasicMaterial({color:p.c,toneMapped:false}));lt.position.copy(m.position);lt.position.y=2.52;lt.rotation.y=m.rotation.y;scene.add(lt);perkMs.push({c,r,k})}}
/* caixa de suprimentos */
let crate=null;{for(let r=0;r<MH;r++)for(let c=0;c<MW;c++)if(grid[r][c]==='B'){
 const t=hi(512,256,(g,w,h)=>{g.fillStyle='#4a2e18';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle=i%2?'#6b4a2e':'#5c3e24';g.fillRect(0,i*h/4+2,w,h/4-4);for(let k=0;k<20;k++){g.strokeStyle='rgba(30,15,0,.3)';g.beginPath();const y=i*h/4+rnd(4,h/4-4);g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd(-3,3),w*.6,y+rnd(-3,3),w,y);g.stroke()}}
  g.fillStyle='#3a3c40';for(const x of[0,w-26])g.fillRect(x,0,26,h);g.fillStyle='#22242a';for(const x of[13,w-13])for(const y of[20,h-20]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}
  g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ff2d95';g.shadowBlur=26;g.fillStyle='#ff7ac0';g.font=`190px ${IMP}`;g.fillText('?',w*.3,h/2+8);g.shadowColor='#ffd23a';g.fillStyle='#ffe066';g.font=`100px ${IMP}`;g.fillText('950',w*.66,h/2+6)});
 const mat=new MSM({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35,roughness:.8});const m=new THREE.Mesh(box(1.7,.95,1),mat);m.position.set(ctr(c),.48,ctr(r));scene.add(m);
 const lid=new THREE.Mesh(box(1.74,.1,1.04),woodMat);lid.position.set(ctr(c),1,ctr(r));scene.add(lid);
 const glow=new THREE.PointLight('#ff2d95',6,5,1.5);glow.position.set(ctr(c),1.6,ctr(r));scene.add(glow);crate={c,r,lid,st:'idle',t:0,k:null,show:null}}}
/* barris */
for(let r=0;r<MH;r++)for(let c=0;c<MW;c++)if(grid[r][c]==='o'){const m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.2,18),new MSM({color:Math.random()<.5?'#9a3a2a':'#3a6a4a',roughness:.55,metalness:.5,map:tMetal}));m.position.set(ctr(c),.6,ctr(r));scene.add(m)}

/* ---------- modelos de arma ---------- */
const tGunM=hi(256,256,(g,w,h)=>{grain(g,w,h,'#4a4e56',9000,.06);g.lineWidth=1;for(let i=0;i<60;i++){g.strokeStyle=`rgba(210,215,225,${rnd(.08,.3)})`;const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-24,24),y+rnd(-5,5));g.stroke()}g.fillStyle='rgba(190,195,205,.3)';g.fillRect(0,0,w,4);g.fillRect(0,h-4,w,4);g.fillRect(0,0,4,h);g.fillRect(w-4,0,4,h)});
const tPoly=hi(128,128,(g,w,h)=>{grain(g,w,h,'#26272b',6000,.09)});
const tWoodG=hi(256,128,(g,w,h)=>{g.fillStyle='#6a3c1c';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=`rgba(${Math.random()<.5?30:170},${Math.random()<.5?12:90},0,${rnd(.1,.35)})`;g.lineWidth=rnd(.5,2.2);g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd(-10,10),w*.6,y+rnd(-10,10),w,y+rnd(-5,5));g.stroke()}});
const tGlove=hi(64,64,(g,w,h)=>{grain(g,w,h,'#2e2620',900,.12);g.strokeStyle='rgba(0,0,0,.4)';g.strokeRect(4,4,w-8,h-8)});
const tSleeve=hi(128,128,(g,w,h)=>{grain(g,w,h,'#262a22',3000,.1);for(let i=0;i<16;i++){g.fillStyle=pick(['#1a1e16','#33382c','#22261c','#3a3a2c']);g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(8,22),rnd(5,14),Math.random()*3,0,7);g.fill()}});
/* reflexos para o metal */
const gunEnv=(()=>{const es=new THREE.Scene(),eg=tex(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffffff');gr.addColorStop(.45,'#8a94a8');gr.addColorStop(.55,'#3a3a40');gr.addColorStop(1,'#101014');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 es.add(new THREE.Mesh(new THREE.SphereGeometry(5,24,16),new THREE.MeshBasicMaterial({map:eg,side:THREE.BackSide})));const pl=new THREE.Mesh(new THREE.PlaneGeometry(3,1),new THREE.MeshBasicMaterial({color:'#ffffff'}));pl.position.set(2,2,-1);pl.lookAt(0,0,0);es.add(pl);
 const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(es,.03).texture;pm.dispose();return t})();
const GMAT={metal:new MSM({map:tGunM,roughness:.32,metalness:.8,color:'#d0d4dc'}),dark:new MSM({map:tGunM,roughness:.42,metalness:.7,color:'#7a7e88'}),poly:new MSM({map:tPoly,roughness:.72,metalness:.05,color:'#b0b2ba'}),
 wood:new MSM({map:tWoodG,roughness:.5,metalness:0}),olive:new MSM({map:tPoly,roughness:.7,color:'#9aaa70'}),tan:new MSM({map:tPoly,roughness:.7,color:'#d8c090'}),
 lens:new MSM({color:'#1a3a7a',roughness:.05,metalness:1,emissive:'#081a40'}),neon:new THREE.MeshBasicMaterial({color:'#ff2d95',toneMapped:false}),cyan:new THREE.MeshBasicMaterial({color:'#2de1ff',toneMapped:false}),
 glove:new MSM({map:tGlove,roughness:.85}),sleeve:new MSM({map:tSleeve,roughness:.9}),black:new MSM({color:'#121216',roughness:.5,metalness:.3}),white:new MSM({map:tGunM,color:'#f0f2f8',roughness:.3,metalness:.4})};
const GLBG={pistol:['arma-pistol',.21],smg:['arma-smg',.4],shot:['arma-shot',.5],sniper:['arma-sniper',.82],rifle:['arma-revolver',.27]};
for(const k in GLBG){const a=AS[GLBG[k][0]];if(a)a.scene.traverse(o=>{if(o.isMesh){const m=o.material,n=m.name||'';if(/glass/i.test(n)){m.metalness=1;m.roughness=.05}else if(/metal/i.test(n)){m.metalness=.85;m.roughness=.32}else if(/wood/i.test(n)){m.metalness=0;m.roughness=.55}else{m.metalness=.3;m.roughness=.5}}})}
function glbGun(k){const c=GLBG[k],a=c&&AS[c[0]];if(!a)return null;const src=a.scene.clone(true);src.updateMatrixWorld(true);
 const bx=new THREE.Box3().setFromObject(src),sz=bx.getSize(new V3()),ct=bx.getCenter(new V3()),ax=sz.x>=sz.z?'x':'z';let lo=null;const v=new V3();
 src.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(!lo||v.y<lo.y)lo=v.clone()}}});
 const rearPlus=lo[ax]>ct[ax],s=c[1]/sz[ax],hold=new THREE.Group();hold.position.copy(ct).negate();hold.add(src);
 const rot=new THREE.Group();rot.add(hold);rot.rotation.y=ax==='x'?(rearPlus?-Math.PI/2:Math.PI/2):(rearPlus?0:Math.PI);
 const w=new THREE.Group();rot.scale.setScalar(s);rot.position.set(0,.01,-c[1]*.3);w.add(rot);w.userData.muz=new V3(0,.01+sz.y*s*.28,-c[1]*.8);return w}
function gunModel(k,hands){const g=new THREE.Group(),M=GMAT;
 const B=(w,h,d,mt,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(box(w,h,d),mt);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);g.add(o);return o};
 const C=(r1,r2,l,mt,x,y,z,seg,ax)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,l,seg||14),mt);if(ax==='x')o.rotation.z=Math.PI/2;else o.rotation.x=Math.PI/2;o.position.set(x,y,z);g.add(o);return o};
 const rail=(y,z0,len)=>{B(.026,.01,len,M.black,0,y,z0-len/2);for(let i=0;i<len/.016;i++)B(.03,.006,.006,M.black,0,y+.007,z0-.008-i*.016)};
 const guard=(y,z0,len)=>{B(.01,.006,len,M.black,0,y-.048,z0-len/2);B(.01,.05,.006,M.black,0,y-.024,z0-len);B(.005,.022,.005,M.black,0,y-.022,z0-len*.45)};
 const grip=(z,mt)=>B(.04,.11,.052,mt||M.poly,0,-.07,z,.28);
 const vents=(y,z0,len,x)=>{for(let i=0;i<5;i++)B(.003,.016,.022,M.black,x,y,z0-.03-i*(len/5))};
 let muz,rh=[0,-.075,.012],lh=[0,-.06,-.25];
 if(k==='pistol'){B(.046,.044,.2,M.metal,0,.034,-.08);for(let i=0;i<6;i++)B(.048,.03,.004,M.black,0,.036,.012-i*.009);B(.044,.032,.18,M.poly,0,-.004,-.075);grip(.004);
  B(.008,.012,.006,M.black,0,.062,-.17);B(.022,.012,.008,M.black,0,.062,.008);C(.009,.009,.02,M.black,0,.034,-.186,10);guard(-.004,-.03,.065);B(.047,.004,.09,M.neon,0,.014,-.1);B(.002,.014,.05,M.black,.024,.04,-.05);
  muz=new V3(0,.034,-.2);lh=[0,-.085,-.01,1]}
 else if(k==='smg'){B(.054,.07,.26,M.dark,0,.012,-.1);rail(.052,.02,.22);C(.022,.022,.09,M.poly,0,.012,-.27);C(.012,.012,.05,M.black,0,.012,-.335);B(.034,.16,.044,M.dark,0,-.1,-.12,.06);grip(.02);guard(.0,-.0,.06);
  for(const y of[0,-.04])for(const x of[-.02,.02])B(.008,.008,.2,M.black,x,y,.12);B(.05,.075,.014,M.poly,0,-.02,.225);B(.056,.006,.2,M.neon,0,-.012,-.1);vents(.012,-.22,.1,.028);B(.01,.018,.01,M.black,0,.068,-.2);
  muz=new V3(0,.012,-.36);lh=[0,-.04,-.25]}
 else if(k==='rifle'){B(.05,.06,.18,M.dark,0,-.005,-.05);B(.052,.05,.22,M.dark,0,.045,-.07);rail(.075,.04,.36);B(.062,.062,.2,M.olive,0,.022,-.27);vents(.03,-.18,.18,.032);vents(.03,-.18,.18,-.032);
  C(.011,.011,.16,M.dark,0,.025,-.45);C(.018,.018,.05,M.black,0,.025,-.545);B(.008,.04,.01,M.black,0,.07,-.36);B(.035,.09,.06,M.dark,0,-.075,-.085,.15);B(.034,.08,.054,M.dark,0,-.15,-.07,.38);grip(.03);guard(-.005,.0,.06);
  B(.046,.07,.2,M.poly,0,.0,.17);B(.05,.09,.02,M.black,0,-.005,.27);B(.03,.012,.02,M.black,0,.072,.045);B(.002,.02,.05,M.black,.027,.045,-.05);B(.002,.006,.18,M.neon,.032,.045,-.27);B(.002,.006,.18,M.neon,-.032,.045,-.27);
  muz=new V3(0,.025,-.575);lh=[0,-.03,-.29]}
 else if(k==='shot'){B(.056,.07,.2,M.metal,0,.012,-.04);C(.016,.016,.5,M.metal,0,.032,-.39);C(.014,.014,.42,M.dark,0,-.004,-.35);B(.052,.046,.14,M.wood,0,-.004,-.3);for(let i=0;i<5;i++)B(.054,.004,.008,M.black,0,-.004,-.25-i*.025);
  C(.005,.005,.008,M.white,0,.05,-.635,8);B(.046,.085,.25,M.wood,0,-.025,.18,.08);B(.05,.1,.02,M.black,0,-.04,.3,.08);B(.04,.1,.05,M.wood,0,-.07,.04,.32);guard(.0,.0,.07);B(.058,.005,.12,M.neon,0,.035,-.04);
  muz=new V3(0,.032,-.645);lh=[0,-.04,-.3]}
 else if(k==='sniper'){B(.06,.06,.5,M.olive,0,-.012,-.12);B(.046,.05,.18,M.metal,0,.034,-.02);C(.012,.014,.42,M.dark,0,.04,-.5);C(.02,.02,.06,M.black,0,.04,-.74);
  C(.022,.022,.26,M.black,0,.112,-.04);C(.034,.024,.07,M.black,0,.112,-.2);C(.03,.022,.05,M.black,0,.112,.11);C(.031,.031,.004,M.lens,0,.112,-.236);C(.027,.027,.004,M.lens,0,.112,.136);
  for(const z of[-.1,.04])B(.02,.03,.022,M.black,0,.075,z);C(.007,.007,.06,M.metal,.04,.04,.04,8,'x');const kn=new THREE.Mesh(new THREE.SphereGeometry(.013,10,8),M.black);kn.position.set(.072,.04,.04);g.add(kn);
  B(.052,.095,.25,M.olive,0,-.025,.2);B(.044,.03,.12,M.olive,0,.025,.18);B(.054,.1,.02,M.black,0,-.03,.33);B(.036,.04,.06,M.black,0,-.06,-.03);B(.062,.005,.3,M.neon,0,.02,-.15);guard(-.01,.02,.07);
  muz=new V3(0,.04,-.775);lh=[0,-.05,-.3]}
 else if(k==='lmg'){B(.07,.09,.3,M.dark,0,.02,-.08);B(.072,.02,.2,M.metal,0,.075,-.06);B(.012,.04,.012,M.black,0,.1,-.06);B(.012,.04,.012,M.black,0,.1,-.18);B(.012,.012,.13,M.black,0,.12,-.12);
  C(.016,.016,.36,M.dark,0,.025,-.41);C(.028,.028,.2,M.poly,0,.025,-.36,10);C(.02,.02,.05,M.black,0,.025,-.615);B(.08,.1,.12,M.olive,-.075,-.04,-.08);B(.06,.05,.12,M.poly,0,-.03,-.27);
  for(const x of[-.015,.015])B(.006,.006,.2,M.black,x,-.012,-.44);grip(.04);guard(-.01,.02,.06);B(.05,.08,.22,M.poly,0,0,.18);B(.074,.005,.24,M.neon,0,.032,-.08);
  muz=new V3(0,.025,-.645);lh=[0,-.07,-.27]}
 else if(k==='ashot'){B(.07,.09,.3,M.poly,0,.012,-.08);rail(.06,.04,.26);C(.018,.018,.18,M.dark,0,.032,-.32);C(.026,.026,.04,M.black,0,.032,-.42);C(.07,.07,.06,M.dark,0,-.1,-.1,20,'x');
  grip(.04);guard(-.01,.02,.06);B(.055,.085,.2,M.poly,0,0,.17);B(.076,.06,.12,M.tan,0,-.008,-.25);B(.072,.006,.26,M.neon,0,.03,-.08);
  muz=new V3(0,.032,-.44);lh=[0,-.05,-.25]}
 else{B(.08,.1,.28,M.white,0,.015,-.08);B(.082,.03,.2,M.poly,0,.07,-.06);for(const z of[-.24,-.28,-.32]){const tr=new THREE.Mesh(new THREE.TorusGeometry(.045,.01,8,20),M.cyan);tr.position.set(0,.02,z);g.add(tr)}
  C(.02,.02,.2,M.dark,0,.02,-.3);C(.034,.016,.06,M.cyan,0,.02,-.42);C(.024,.024,.11,M.cyan,.05,.04,-.05);B(.084,.006,.2,M.cyan,0,.045,-.08);grip(.02,M.white);guard(-.01,.0,.06);
  muz=new V3(0,.02,-.45);lh=[0,-.06,-.2]}
 const gl=glbGun(k);if(gl){while(g.children.length)g.remove(g.children[0]);g.add(gl);muz=gl.userData.muz;if(k==='rifle')lh=[0,-.085,-.01,1]}
 if(hands){const arm=(p,dir,left)=>{const a=new THREE.Group();a.position.set(p[0],p[1],p[2]);g.add(a);const palm=new THREE.Mesh(box(.055,.075,.09),M.glove);a.add(palm);
   for(let i=0;i<4;i++){const f=new THREE.Mesh(box(.012,.02,.05),M.glove);f.position.set(left?.028:-.028,.03-i*.02,-.02);f.rotation.y=left?-.3:.3;a.add(f)}const th=new THREE.Mesh(box(.016,.016,.05),M.glove);th.position.set(left?-.03:.03,.025,-.03);a.add(th);
   const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.036,.038,.05,10),M.glove),sl=new THREE.Mesh(new THREE.CylinderGeometry(.034,.042,.7,12),M.sleeve);const d=new V3(...dir).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d);
   cuff.quaternion.copy(q);cuff.position.copy(d.clone().multiplyScalar(.05));sl.quaternion.copy(q);sl.position.copy(d.clone().multiplyScalar(.4));a.add(cuff,sl)};
  arm(rh,[.3,-.5,.8],false);if(lh[3])arm([lh[0]-.01,lh[1],lh[2]],[-.35,-.6,.7],true);else arm(lh,[-.55,-.45,.7],true)}
 g.userData.muz=muz;return g}
const gunScene=new THREE.Scene(),gunCam=new THREE.PerspectiveCamera(55,16/9,.01,10);gunScene.environment=gunEnv;gunScene.add(new THREE.AmbientLight('#8090a8',1.2));const gd=new THREE.DirectionalLight('#fff4e8',2.6);gd.position.set(1,2,1.5);gunScene.add(gd);const gr2=new THREE.DirectionalLight('#7ab0ff',1.4);gr2.position.set(-2,.5,-1);gunScene.add(gr2);
const gunFlashL=new THREE.PointLight('#ffb050',0,3,1);gunScene.add(gunFlashL);const vm=new THREE.Group();gunScene.add(vm);const VMS={};for(const k in GUNS){VMS[k]=gunModel(k,true);VMS[k].visible=false;vm.add(VMS[k])}
const flashSpr=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),new THREE.MeshBasicMaterial({color:'#ffd080',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));flashSpr.visible=false;vm.add(flashSpr);
const knife=new THREE.Group();{const bl=new THREE.Mesh(box(.006,.03,.2),GMAT.metal);bl.position.z=-.1;const hd=new THREE.Mesh(box(.022,.03,.1),GMAT.poly);hd.position.z=.04;knife.add(bl,hd)}knife.visible=false;gunScene.add(knife);
const BOXG={};for(const k in GUNS){if(k==='pistol')continue;const g=gunModel(k,false);g.scale.setScalar(2.2);g.visible=false;g.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial)o.material=o.material});scene.add(g);BOXG[k]=g}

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
/* pele, rosto e roupas dos zumbis (texturas geradas uma vez) */
const SKINC=[['#7f8a6c','#5d6a4e'],['#8e8f7e','#6a6b5a'],['#6e7c70','#4e5c52'],['#9a8b78','#76665a'],['#7c7468','#5a5248']];
function rotSkin(g,w,h,c){grain(g,w,h,c[0],w*h/18,.09);for(let i=0;i<w*h/900;i++){g.fillStyle=Math.random()<.5?c[1]:'#5a3a4a';g.globalAlpha=rnd(.12,.35);g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(4,26),rnd(3,18),Math.random()*3,0,7);g.fill()}g.globalAlpha=1;
 g.strokeStyle='rgba(60,20,60,.45)';g.lineWidth=1.2;for(let i=0;i<w*h/6000;i++){let x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=rnd(-9,9);y+=rnd(-9,9);g.lineTo(x,y)}g.stroke()}}
function wound(g,x,y,r){g.fillStyle='#3a0606';g.beginPath();g.ellipse(x,y,r,r*.6,Math.random()*3,0,7);g.fill();g.fillStyle='#8a1a14';g.beginPath();g.ellipse(x,y,r*.6,r*.35,Math.random()*3,0,7);g.fill();g.fillStyle='rgba(120,10,10,.7)';for(let i=0;i<3;i++)g.fillRect(x+rnd(-r,r),y,rnd(1,3),rnd(r,r*3))}
const SKINT=SKINC.map(c=>tex(256,256,(g,w,h)=>{rotSkin(g,w,h,c);for(let i=0;i<3;i++)wound(g,Math.random()*w,Math.random()*h,rnd(5,12))}));
const FACET=SKINC.map((c,vi)=>tex(512,256,(g,w,h)=>{rotSkin(g,w,h,c);const fx=128,fy=128;
 g.fillStyle='#1c1612';for(let i=0;i<260;i++){g.globalAlpha=rnd(.4,.9);g.fillRect(Math.random()*w,rnd(0,48),rnd(1,3),rnd(8,26))}g.globalAlpha=1;if(vi%2){g.fillStyle=c[0];g.fillRect(fx-30,0,90,40)}
 const sock=(x)=>{const gr=g.createRadialGradient(x,fy-14,2,x,fy-14,22);gr.addColorStop(0,'#000');gr.addColorStop(.6,'#1a0808');gr.addColorStop(1,'rgba(30,10,10,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,fy-14,22,16,0,0,7);g.fill()};sock(fx-24);sock(fx+24);
 g.fillStyle='#1a0a0a';g.beginPath();g.moveTo(fx-5,fy+4);g.lineTo(fx+5,fy+4);g.lineTo(fx,fy-8);g.fill();
 g.fillStyle='#120404';g.beginPath();g.ellipse(fx,fy+34,30,vi%3?13:18,0,0,7);g.fill();g.fillStyle='#4a0a0a';g.beginPath();g.ellipse(fx,fy+38,20,7,0,0,7);g.fill();
 g.fillStyle='#d8ccb0';for(let i=-4;i<=4;i++){if(Math.random()<.2)continue;g.fillRect(fx+i*6-2,fy+22+Math.random()*2,4,rnd(5,8));if(Math.random()<.7)g.fillRect(fx+i*6-2,fy+44-rnd(5,8),4,rnd(4,7))}
 g.fillStyle='rgba(110,8,8,.85)';for(let i=0;i<6;i++)g.fillRect(fx+rnd(-24,24),fy+44,rnd(2,4),rnd(10,40));wound(g,fx+rnd(30,50),fy+rnd(-10,20),rnd(6,10));
 g.strokeStyle='rgba(40,10,10,.7)';g.lineWidth=2;g.beginPath();g.moveTo(fx-40,fy-40);g.lineTo(fx-18,fy+10);g.stroke()}));
const CLOTH=['#3b4a63','#6a2e2e','#4a4a38','#2a2a2e','#6a6a72','#2f4a3a','#7a6a50','#4a4a44'];
function torn(g,w,h,skin,n){for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=rnd(10,26);g.fillStyle='#14100c';g.beginPath();for(let k=0;k<9;k++){const a=k/9*6.28,rr=r*rnd(.5,1.15);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.8)}g.fill();g.fillStyle=skin;g.beginPath();for(let k=0;k<9;k++){const a=k/9*6.28,rr=r*rnd(.4,.9);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.7)}g.fill()}}
function blood(g,w,h,n){for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h;g.fillStyle=`rgba(${rnd(70,110)|0},6,6,${rnd(.5,.9)})`;g.beginPath();g.ellipse(x,y,rnd(6,24),rnd(5,18),Math.random()*3,0,7);g.fill();for(let k=0;k<6;k++){g.beginPath();g.arc(x+rnd(-30,30),y+rnd(-30,30),rnd(1,4),0,7);g.fill()}g.fillRect(x-1,y,rnd(2,4),rnd(10,50))}}
const SHIRTT=CLOTH.map((c,i)=>tex(256,256,(g,w,h)=>{grain(g,w,h,c,6000,.1);g.strokeStyle='rgba(0,0,0,.18)';for(let y=0;y<h;y+=3){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}if(i%3===0){g.fillStyle='rgba(0,0,0,.25)';for(let x=0;x<w;x+=32)g.fillRect(x,0,10,h)}
 stains(g,w,h,14,'#1a120a');torn(g,w,h,SKINC[i%5][0],5);blood(g,w,h,4)}));
const PANTT=['#2a3348','#3a3328','#232323','#3c4250','#4a3a2a'].map(c=>tex(128,256,(g,w,h)=>{grain(g,w,h,c,4000,.12);stains(g,w,h,10,'#120c08');torn(g,w,h,'#7a7a66',2);blood(g,w,h,2)}));
const gHead=new THREE.SphereGeometry(.165,20,14),gTorso=new THREE.CapsuleGeometry(.2,.3,6,14),gArm=new THREE.CapsuleGeometry(.052,.5,4,10),gLeg=new THREE.CapsuleGeometry(.085,.72,4,10),gNeck=new THREE.CylinderGeometry(.06,.07,.14,8),gHand=new THREE.SphereGeometry(.065,8,6),gShoe=box(.13,.08,.24),gEye=new THREE.SphereGeometry(.018,8,6);
const eyeMat=new THREE.MeshBasicMaterial({color:'#ffb030',toneMapped:false}),shoeMat=new MSM({color:'#1a1614',roughness:.8});
let hitParts=[];const tmpH=new V3();
function makeZombie(){const v=Math.floor(Math.random()*5),skin=new MSM({map:SKINT[v],roughness:.75}),face=new MSM({map:FACET[v],roughness:.7}),shirt=new MSM({map:pick(SHIRTT),roughness:.95}),pants=new MSM({map:pick(PANTT),roughness:.95});
 const sleeve=Math.random()<.5?shirt:skin;
 const g=new THREE.Group(),hip=new THREE.Group();hip.position.y=.95;g.add(hip);
 const torso=new THREE.Mesh(gTorso,shirt);torso.scale.set(1.25,1,.72);torso.position.y=.36;hip.add(torso);
 const neck=new THREE.Mesh(gNeck,skin);neck.position.y=.7;hip.add(neck);
 const head=new THREE.Mesh(gHead,face);head.scale.set(1,1.12,1.05);head.position.y=.88;hip.add(head);
 for(const s of[-1,1]){const e=new THREE.Mesh(gEye,eyeMat);e.position.set(s*.048,.025,.158);head.add(e)}
 const arm=s=>{const a=new THREE.Group();a.position.set(s*.31,.6,0);hip.add(a);const m=new THREE.Mesh(gArm,s<0?skin:sleeve);m.position.y=-.3;a.add(m);const hd=new THREE.Mesh(gHand,skin);hd.scale.set(.8,1.2,.6);hd.position.y=-.62;a.add(hd);return[a,m]};
 const leg=s=>{const a=new THREE.Group();a.position.set(s*.12,.95,0);g.add(a);const m=new THREE.Mesh(gLeg,pants);m.position.y=-.47;a.add(m);const sh=new THREE.Mesh(gShoe,shoeMat);sh.position.set(0,-.91,.04);a.add(sh);return[a,m]};
 const[aL,aLm]=arm(-1),[aR,aRm]=arm(1),[lL,lLm]=leg(-1),[lR,lRm]=leg(1);
 return{g,hip,head,torso,aL,aR,lL,lR,parts:[torso,head,aLm,aRm,lLm,lRm],mats:[skin,shirt,pants,face]}}
/* zumbis 3D (Quaternius, CC0) */
const ZM=[];{const tB=new THREE.Box3(),tS=new V3();for(const n of['zumbi-a','zumbi-b']){const g=AS[n];if(!g||!SKU)continue;const acts={};
 for(const c of g.animations){const k=c.name.split('|').pop().toLowerCase();if(!acts[k])acts[k]=c}
 g.scene.updateMatrixWorld(true);tB.setFromObject(g.scene);tB.getSize(tS);let hb=null;g.scene.traverse(o=>{if(o.isBone&&!hb&&/^head$/i.test(o.name))hb=o});if(!hb)g.scene.traverse(o=>{if(o.isBone&&!hb&&/head/i.test(o.name))hb=o});
 const pk=(...a)=>{for(const x of a)if(acts[x])return acts[x];return null};
 ZM.push({scene:g.scene,sc:1.8/Math.max(.01,tS.y),y0:-tB.min.y,hbName:hb&&hb.name,walk:pk('walk'),run:pk('run'),atk:pk('attack','punch','idle_attack','run_attack'),die:pk('death'),hit:pk('hitrecieve','hitreact'),crawl:pk('crawl')})}}
const proxM=new THREE.MeshBasicMaterial({visible:false});
const gBodyP=new THREE.BoxGeometry(.62,1.45,.5),gHeadP=new THREE.BoxGeometry(.36,.38,.36);
function makeZombieGLB(){const d=pick(ZM),root=SKU.clone(d.scene),g=new THREE.Group(),inner=new THREE.Group();inner.scale.setScalar(d.sc*rnd(.92,1.08));inner.position.y=d.y0*inner.scale.x;inner.add(root);g.add(inner);
 const mats=[],tint=new THREE.Color().setHSL(rnd(.18,.32),rnd(.05,.25),rnd(.55,.85));
 root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;const m=o.material.clone();m.color.multiply(tint);if('roughness'in m){m.roughness=.85;m.metalness=0}o.material=m;mats.push(m)}});
 let hb=null;if(d.hbName)root.traverse(o=>{if(!hb&&o.name===d.hbName)hb=o});
 const mixer=new THREE.AnimationMixer(root),A={};for(const k of['walk','run','atk','die','hit'])if(d[k])A[k]=mixer.clipAction(d[k]);
 if(A.die){A.die.setLoop(THREE.LoopOnce,1);A.die.clampWhenFinished=true}if(A.hit){A.hit.setLoop(THREE.LoopOnce,1)}
 const body=new THREE.Mesh(gBodyP,proxM);body.position.y=.75;const head=new THREE.Mesh(gHeadP,proxM);head.position.y=1.62;g.add(body,head);
 return{g,glb:true,mixer,A,cur:null,hb,head,parts:[body,head],mats}}
function zPlay(z,k,fade){const a=z.A[k];if(!a||z.cur===a)return;a.reset().play();if(z.cur)a.crossFadeFrom(z.cur,fade==null?.25:fade,false);z.cur=a}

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
 const m=ZM.length?makeZombieGLB():makeZombie(),runF=Math.max(0,Math.min(.85,(G.round-2)*.14)),run=Math.random()<runF,lat=rnd(-2.5,2.5),dd=rnd(5,9);
 const z=Object.assign(m,{w,st:'out',x:w.x+w.nx*dd+(w.nz?lat:0),z:w.z+w.nz*dd+(w.nx?lat:0),hp:zHp(G.round),sp:run?rnd(2.6,3.3):rnd(.9,1.3),run,t:Math.random()*9,bt:1.1,atk:.4,gt:rnd(1,6),dead:false,dT:0,hitT:0,face:0,swing:0});
 z.mx=z.hp;z.parts.forEach(p=>{p.userData.z=z;p.userData.head=p===z.head});hitParts.push(...z.parts);z.g.position.set(z.x,0,z.z);scene.add(z.g);zs.push(z);G.alive++;G.toSpawn--}
function addPts(n,silent){n*=G.x2>0?2:1;G.pts+=n;if(!silent){const s=document.createElement('span');s.textContent='+'+n;$('zbPop').appendChild(s);setTimeout(()=>s.remove(),800)}}
function hurtZ(z,d,head,pt,melee){if(z.dead)return;if(G.insta>0)d=1e9;z.hp-=d;z.hitT=.07;burst(pt,head?14:7,'#7a0a0a',2,.6);(head?sfx.head:sfx.hit)();hitm(head);
 if(z.hp<=0){killZ(z,head,melee)}else addPts(10)}
function killZ(z,head,melee,nuke){z.dead=true;z.dT=0;G.alive--;G.kills++;if(z.glb)zPlay(z,'die',.15);if(head){G.heads++;z.head.visible=false;if(z.hb)z.hb.scale.setScalar(.001);burst(z.head.getWorldPosition(new V3()),30,'#5a0606',3,.9)}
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
  if(z.dead){z.dT+=dt;if(z.glb&&z.A.die)z.mixer.update(dt);else z.g.rotation.x=Math.max(-Math.PI/2,-z.dT*5);if(z.dT>2.2)z.g.position.y=-(z.dT-2.2)*.6;continue}
  z.t+=dt;z.hitT=Math.max(0,z.hitT-dt);const fl=z.hitT>0;z.mats.forEach(m=>m.emissive&&m.emissive.set(fl?'#600':'#000'));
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
  if(z.glb){const atk=z.st==='break'||z.atk<.3;zPlay(z,atk?'atk':z.run?'run':'walk');const c=z.cur;if(c)c.timeScale=c===z.A.walk?z.sp*1.1:c===z.A.run?z.sp/2.6:1;z.mixer.update(dt);if(z.hb){z.g.updateMatrixWorld();z.hb.getWorldPosition(tmpH);z.g.worldToLocal(tmpH);z.head.position.set(tmpH.x,tmpH.y+.1,tmpH.z)}continue}
  const ph=z.t*z.sp*4.2,sw=z.st==='break'||z.atk<.3?Math.sin(z.t*12)*.5:0;z.lL.rotation.x=Math.sin(ph)*.55;z.lR.rotation.x=-Math.sin(ph)*.55;z.hip.rotation.x=z.run?.35:.14;z.hip.rotation.z=Math.sin(ph*.5)*.06;
  z.aL.rotation.x=-1.35+Math.sin(z.t*2.3)*.12+sw;z.aR.rotation.x=-1.25+Math.cos(z.t*2.1)*.12-sw;z.head.rotation.z=Math.sin(z.t*1.3)*.2}
 zs=zs.filter(z=>{if(z.dead&&z.dT>3.8){scene.remove(z.g);z.mats.forEach(m=>m.dispose());return false}return true});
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
