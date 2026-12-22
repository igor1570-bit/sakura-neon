/* Crônicas do Reino: tower defense medieval em pixel art. Jogo original do Sakura Neon. */
(()=>{
const root=document.getElementById('rkRoot');if(!root)return;
const $=id=>document.getElementById(id);
const ls={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const W=320,H=180,T=20,CO=16,RO=9;
const rr=(a,b)=>a+Math.random()*(b-a);
const rngS=seed=>{let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}};
const D2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

/* ================= dados ================= */
const LAY=[
 [[[-1,2],[5,2],[5,6],[11,6],[11,3],[16,3]]],
 [[[-1,6],[3,6],[3,2],[8,2],[8,7],[13,7],[13,4],[16,4]]],
 [[[8,-1],[8,2],[3,2],[3,5],[12,5],[12,9]]],
 [[[-1,1],[6,1],[6,4],[16,4]],[[-1,7],[6,7],[6,4],[16,4]]],
 [[[-1,1],[13,1],[13,4],[2,4],[2,7],[16,7]]],
 [[[-1,7],[13,7],[13,1],[2,1],[2,4],[10,4]]],
 [[[4,-1],[4,5],[16,5]],[[-1,2],[10,2],[10,5],[16,5]]],
 [[[2,-1],[2,6],[7,6],[7,2],[12,2],[12,9]]],
 [[[-1,2],[4,2],[4,6],[9,6],[9,2],[14,2],[14,6],[16,6]]],
 [[[-1,1],[14,1],[14,3],[2,3],[2,5],[14,5],[14,7],[-1,7]]]
];
const ACTS=['Floresta de Elvar','Desfiladeiro Rubro','Terras Geladas'];
const NAMES=['Vila do Moinho','Bosque dos Lobos','Ponte Velha','Encruzilhada','Rio Sinuoso','Clareira do Rei','Duas Trilhas','Vale Profundo','Serpente Verde','Portão de Elvar',
 'Desfiladeiro','Mina Abandonada','Torre Caída','Passo Duplo','Cânion Rubro','Forte do Deserto','Oásis Seco','Garganta Rubra','Ruínas Antigas','Ninho do Dragão',
 'Vila Congelada','Lago de Gelo','Floresta Branca','Passagem Norte','Fortaleza Gélida','Cemitério','Catacumbas','Abismo Frio','Muralha Final','Trono do Lich'];
const PAL=[
 {g:['#4f8f3a','#5b9e42','#447f33','#68ad4b'],p:['#b98552','#a77446','#c99460'],e:'#7d5531',tr:['#24561f','#2e6b2b','#3d8535'],tk:'#6b4428',fl:['#e9e36a','#f08bb5','#ffffff'],rk:['#8a8f94','#a8adb2'],tree:'round'},
 {g:['#b99a5a','#c7a866','#a8894c','#d3b574'],p:['#8e5f3c','#7f5434','#9c6a44'],e:'#5e3b22',tr:['#4f6a2a','#6f8a3a','#86a24a'],tk:'#5a3a22',fl:['#e05a3a','#f0c040','#ffffff'],rk:['#9a6a4a','#b88462'],tree:'cactus'},
 {g:['#dfe8f0','#eef4f8','#cdd9e4','#ffffff'],p:['#8f9db0','#7f8da2','#a0aec0'],e:'#5d6a7d',tr:['#22403a','#2c4f45','#386355'],tk:'#4a3a30',fl:['#9fd3ff','#ffffff','#c8e6ff'],rk:['#6f7b88','#8d99a6'],tree:'pine'}
];
const H_=(o)=>Object.assign({k:'hum'},o);
const EN={
 gob:{n:'Goblin',hp:20,sp:22,g:4,dm:[1,3],rt:1,cost:1,d:'Fraco, mas vem em bando.',spr:H_({skin:'#6fbf4a',body:'#7a5a3a',legs:'#4a3a2a',head:'ears',wp:'club',wc:'#8a6a4a'})},
 lobo:{n:'Lobo',hp:28,sp:42,g:5,dm:[2,4],rt:.8,cost:1.3,d:'Muito rápido.',spr:{k:'quad',c:'#8a8f99',c2:'#5d626b'}},
 band:{n:'Bandido',hp:45,sp:28,ar:.1,g:7,dm:[3,6],rt:1,dodge:.3,cost:2,d:'Desvia de 30% das flechas e virotes.',spr:H_({skin:'#e0b48a',body:'#3a3a4a',legs:'#2a2a33',head:'hood',hc:'#2a2a33',wp:'sword',wc:'#c0c8d0'})},
 orc:{n:'Orc',hp:90,sp:20,ar:.35,g:10,dm:[4,8],rt:1.1,cost:3.5,d:'Blindado: resiste a dano físico.',spr:H_({skin:'#4f7a3a',body:'#6b4a2a',legs:'#3a2a1a',head:'helm',hc:'#7a7f88',wp:'axe',wc:'#aab0b8',sh:'#6b4a2a'})},
 xama:{n:'Xamã goblin',hp:50,sp:22,mr:.5,g:10,dm:[1,2],rt:1,heal:15,cost:4,d:'Cura os inimigos por perto.',spr:H_({skin:'#6fbf4a',body:'#6a3a8a',legs:'#3a2a4a',head:'ears',wp:'staff',wc:'#c08aff'})},
 morc:{n:'Morcego',hp:32,sp:36,fly:1,g:6,cost:2.6,d:'Voa: ignora as tropas, e a artilharia não acerta.',spr:{k:'fly',c:'#5a3a6a',c2:'#3a2a4a'}},
 esq:{n:'Esqueleto',hp:60,sp:22,ar:.25,g:6,dm:[3,5],rt:1,cost:2,d:'Ossos duros: magia funciona melhor.',spr:H_({skin:'#e8e4d8',body:'#d8d4c8',legs:'#c8c4b8',head:'skull',wp:'sword',wc:'#9aa0a8',sh:'#7a5a3a'})},
 aran:{n:'Aranha gigante',hp:80,sp:30,g:9,dm:[3,6],rt:.9,split:'filh',cost:4,d:'Ao morrer, solta 3 filhotes.',spr:{k:'spider',c:'#3a2a3a',c2:'#d04a3a'}},
 filh:{n:'Filhote de aranha',hp:14,sp:40,g:1,dm:[1,2],rt:.8,cost:.5,d:'Pequeno e rápido.',spr:{k:'spider',c:'#4a3a4a',c2:'#d04a3a',sm:1}},
 ogro:{n:'Ogro',hp:420,sp:14,g:30,dm:[14,24],rt:1.5,lives:2,cost:10,d:'Enorme e resistente.',spr:H_({s:2,skin:'#9a8a5a',body:'#6b4a2a',legs:'#4a3a2a',head:'none',wp:'club',wc:'#6b4428'})},
 troll:{n:'Troll',hp:260,sp:18,ar:.2,rg:4,g:22,dm:[10,16],rt:1.2,lives:2,cost:8,d:'Regenera a vida rapidamente.',spr:H_({s:2,skin:'#5a8a8a',body:'#4a5a4a',legs:'#3a4a3a',head:'ears',wp:'club',wc:'#8a8f94'})},
 cav:{n:'Cavaleiro negro',hp:260,sp:18,ar:.6,mr:.1,g:25,dm:[10,18],rt:1,lives:2,cost:9,d:'Armadura pesada: use magia.',spr:H_({skin:'#2a2a33',body:'#2a2a33',legs:'#1a1a22',head:'helm',hc:'#44445a',wp:'sword',wc:'#d04a3a',sh:'#44445a'})},
 garg:{n:'Gárgula',hp:140,sp:26,fly:1,ar:.5,g:18,lives:2,cost:8,d:'Voadora e blindada.',spr:{k:'fly',c:'#7a7f88',c2:'#5a5f68',horn:1}},
 necro:{n:'Necromante',hp:180,sp:18,mr:.6,g:25,dm:[4,8],rt:1,summon:'esq',scd:10,cost:12,d:'Invoca esqueletos pelo caminho.',spr:H_({skin:'#c8d0c0',body:'#2a1a3a',legs:'#1a1a2a',head:'hood',hc:'#2a1a3a',wp:'staff',wc:'#7aff9a'})},
 golem:{n:'Golem de pedra',hp:700,sp:12,ar:.7,g:60,dm:[20,35],rt:1.8,lives:3,cost:20,d:'Quase imune a dano físico.',spr:{k:'golem',c:'#8a8f94',c2:'#5d626b',s:2}},
 wyv:{n:'Serpe',hp:260,sp:30,fly:1,ar:.2,mr:.2,g:30,lives:2,cost:13,d:'Pequeno dragão voador.',spr:{k:'fly',c:'#3a8a5a',c2:'#2a6a4a',s:2,tail:1}},
 bOgro:{n:'Ogro Chefe',boss:1,hp:1600,sp:12,ar:.1,g:200,dm:[25,40],rt:1.5,lives:10,d:'Chefe: um ogro gigante com muita vida.',spr:H_({s:3,skin:'#9a8a5a',body:'#7a3a2a',legs:'#4a3a2a',head:'crown',wp:'club',wc:'#5a3a22'})},
 bGob:{n:'Rei Goblin',boss:1,hp:3200,sp:13,ar:.3,g:400,dm:[20,35],rt:1.2,lives:15,summon:'gob',scd:5,d:'Chefe: chama goblins enquanto avança.',spr:H_({s:3,skin:'#6fbf4a',body:'#a83a3a',legs:'#4a3a2a',head:'crown',wp:'axe',wc:'#e0c060'})},
 bGig:{n:'Gigante de Pedra',boss:1,hp:4000,sp:10,ar:.75,g:400,dm:[40,60],rt:2,lives:15,d:'Chefe: armadura quase total. Use magia.',spr:{k:'golem',c:'#a0806a',c2:'#6a5040',s:3}},
 bDrag:{n:'Dragão Vermelho',boss:1,hp:3800,sp:14,fly:1,ar:.3,mr:.3,g:600,lives:12,d:'Chefe voador: só torres que miram o céu o atingem.',spr:{k:'fly',c:'#c0302a',c2:'#8a1a1a',s:3,tail:1,horn:1}},
 bMorte:{n:'Cavaleiro da Morte',boss:1,hp:4200,sp:12,ar:.6,mr:.3,g:600,dm:[40,60],rt:1.2,lives:12,summon:'esq',scd:6,d:'Chefe: blindado e invoca esqueletos.',spr:H_({s:3,skin:'#1a1a22',body:'#2a2a3a',legs:'#1a1a22',head:'helm',hc:'#5a2a5a',wp:'sword',wc:'#9a5aff',sh:'#2a2a3a'})},
 bLich:{n:'Rei Lich',boss:1,hp:7500,sp:10,ar:.3,mr:.7,g:1000,dm:[30,50],rt:1,lives:12,summon:'esq',scd:5,heal:60,d:'Chefe final: invoca mortos e cura os aliados.',spr:H_({s:3,skin:'#e8e4d8',body:'#4a2a6a',legs:'#2a1a3a',head:'crownskull',wp:'staff',wc:'#7aff9a'})}
};
const INTRO={0:'gob',1:'lobo',2:'band',3:'orc',4:'xama',5:'morc',6:'esq',7:'aran',8:'ogro',10:'troll',11:'cav',12:'garg',13:'necro',15:'golem',16:'wyv'};
const BOSS={4:'bOgro',9:'bGob',14:'bGig',19:'bDrag',24:'bMorte',29:'bLich'};
const TW={
 arch:{n:'Torre de Arqueiros',ic:'弓',c:'#d8b060',cost:70,up:[110,160],d:'Flechas rápidas. Acerta inimigos voadores.',
  lv:[{dm:[4,7],r:46,f:.8},{dm:[6,10],r:50,f:.7},{dm:[9,14],r:54,f:.6}],
  sp:[{n:'Patrulheiros',cost:230,d:'Disparos muito rápidos com veneno.',m:{dm:[10,15],r:58,f:.38,poi:5}},{n:'Besteiros',cost:250,d:'Virotes pesados que perfuram armadura.',m:{dm:[30,45],r:70,f:1.3,ap:.6}}]},
 barr:{n:'Quartel',ic:'兵',c:'#6a9ae0',cost:70,up:[110,160],d:'Treina 3 soldados que bloqueiam o caminho.',
  lv:[{hp:50,dm:[1,3],ar:0,r:60},{hp:80,dm:[3,4],ar:.15,r:62},{hp:120,dm:[5,7],ar:.3,r:64}],
  sp:[{n:'Paladinos',cost:260,d:'Muita armadura e se curam em combate.',m:{hp:220,dm:[8,12],ar:.5,heal:6}},{n:'Bárbaros',cost:260,d:'Golpes fortíssimos com machado.',m:{hp:170,dm:[16,24],ar:.2}}]},
 mage:{n:'Torre de Magos',ic:'魔',c:'#b48aea',cost:100,up:[160,240],d:'Raios mágicos que atravessam armadura.',
  lv:[{dm:[9,17],r:50,f:1.5},{dm:[15,28],r:52,f:1.5},{dm:[24,42],r:56,f:1.5}],
  sp:[{n:'Arquimago',cost:300,d:'Raio arcano devastador.',m:{dm:[70,110],r:62,f:2}},{n:'Feiticeiro',cost:300,d:'Amaldiçoa: o alvo perde metade da armadura.',m:{dm:[36,58],f:1.3,cur:3}}]},
 art:{n:'Artilharia',ic:'砲',c:'#b0b0b8',cost:125,up:[220,320],d:'Bombas com dano em área. Não acerta voadores.',
  lv:[{dm:[8,15],r:56,f:3,ar:14},{dm:[20,40],r:58,f:3,ar:15},{dm:[30,60],r:60,f:3,ar:16}],
  sp:[{n:'Canhão de Fogo',cost:350,d:'Explosões que deixam os inimigos em chamas.',m:{dm:[60,100],ar:20,burn:10}},{n:'Trabuco',cost:380,d:'Alcance enorme e pedras gigantes.',m:{dm:[120,180],r:84,f:4.5,ar:18}}]},
 bal:{n:'Balista',ic:'弩',c:'#c89060',cost:150,up:[180,260],d:'Virote de longo alcance, +50% de dano em voadores.',
  lv:[{dm:[25,35],r:70,f:2},{dm:[40,55],r:74,f:1.9},{dm:[60,80],r:78,f:1.8}],
  sp:[{n:'Perfurante',cost:340,d:'Atravessa todos em linha e ignora armadura.',m:{dm:[110,140],ap:1,pierce:1}},{n:'Balista Gêmea',cost:320,d:'Dois virotes por vez, mais rápida.',m:{dm:[70,90],f:1.1,multi:2}}]},
 temp:{n:'Santuário',ic:'鐘',c:'#ecd070',cost:110,up:[150,220],d:'Aura que deixa lentos os inimigos e cura as tropas.',
  lv:[{r:42,slow:.2,heal:2},{r:46,slow:.3,heal:4},{r:50,slow:.4,heal:6}],
  sp:[{n:'Catedral',cost:300,d:'Cura forte e +30% de dano das tropas na aura.',m:{heal:14,buff:.3}},{n:'Sino do Juízo',cost:300,d:'Lentidão máxima e inimigos levam +20% de dano.',m:{slow:.55,vuln:1}}]}
};
const TK=Object.keys(TW),UNLT={arch:0,barr:0,mage:1,art:2,bal:6,temp:11};
const HER={
 aldo:{n:'Sir Aldo',cl:'Cavaleiro',d:'Muita vida e armadura. Segura a linha de frente.',hp:230,dm:[8,14],ar:.4,rt:1,rng:0,sp:34,un:0,spr:H_({skin:'#e0b48a',body:'#c0c8d0',legs:'#7a8290',head:'helm',hc:'#e0c060',wp:'sword',wc:'#e8eef4',sh:'#a83a3a',cape:'#a83a3a'})},
 mira:{n:'Mira',cl:'Arqueira',d:'Ataca de longe, inclusive voadores.',hp:150,dm:[7,12],ar:.1,rt:.85,rng:56,sp:40,un:5,spr:H_({skin:'#e0b48a',body:'#3f7a3a',legs:'#5a4a2a',head:'hood',hc:'#2e5a2a',wp:'bow',wc:'#8a5a32',cape:'#2e5a2a'})},
 vesna:{n:'Vesna',cl:'Maga',d:'Magia em área que atravessa armadura.',hp:130,dm:[14,22],ar:0,rt:1.6,rng:50,sp:32,un:12,spr:H_({skin:'#f0c8a0',body:'#6a3aa0',legs:'#4a2a7a',head:'hat',hc:'#4a2a7a',wp:'staff',wc:'#7ad7ff',cape:'#4a2a7a'})}
};
const DIF={normal:{n:'Normal',hp:1,lv:20,g:1},vet:{n:'Veterano',hp:1.2,lv:12,g:.95}};

/* ================= estado ================= */
let sv=ls.get('sn-rk',{u:1,s:{}});const save=()=>ls.set('sn-rk',sv);
const menu={hero:'aldo',dif:'normal',sel:0};
let G=null,bgC=null,cx=null,raf=0,last=0,run=false,mouse=null,uiT=0;

/* ================= interface base ================= */
root.innerHTML=`<div class="rk-menu" id="rkMenu"></div>
<div class="rk-game" id="rkGame" hidden>
 <div class="rk-hud"><span class="rk-st">🪙 <b id="rkGold">0</b></span><span class="rk-st">❤ <b id="rkLives">0</b></span><span class="rk-st">Onda <b id="rkWave">0</b></span><span class="rk-fill"></span>
  <button class="rk-btn rk-go" id="rkNext">Chamar onda</button><button class="rk-btn" id="rkSpd">1x</button><button class="rk-btn" id="rkPause">Pausar</button><button class="rk-btn" id="rkBack">Mapa</button></div>
 <div class="rk-wrap"><canvas id="rkCv" width="${W}" height="${H}" aria-label="Campo de batalha"></canvas><div class="rk-ban" id="rkBan" hidden></div><div class="rk-toast" id="rkToast"></div><div class="rk-res" id="rkRes" hidden></div></div>
 <div class="rk-bar" id="rkBar"></div>
 <div class="rk-info" id="rkInfo"></div>
</div>
<details class="rk-help"><summary>Como jogar</summary>
 <p><b>Objetivo:</b> impeça que os inimigos cheguem ao castelo. Cada um que passa tira vidas (chefes tiram muitas). Vença todas as ondas para conquistar até 3 estrelas.</p>
 <p><b>Construir:</b> toque numa base de pedra vazia e escolha a torre. Toque numa torre para melhorar (3 níveis), escolher uma de 2 especializações ou vender.</p>
 <p><b>Torres:</b> Arqueiros (rápidos, acertam voadores), Quartel (3 soldados que bloqueiam o caminho; dá para mudar o ponto de encontro), Magos (ignoram armadura), Artilharia (área, não acerta voadores), Balista (longo alcance, forte contra voadores) e Santuário (deixa os inimigos lentos e cura as tropas).</p>
 <p><b>Herói:</b> escolha Sir Aldo, Mira ou Vesna antes da batalha. Toque no botão do herói e depois no mapa para movê-lo. Ele sobe de nível ao derrotar inimigos e volta depois de cair.</p>
 <p><b>Poderes:</b> Reforços (2 milicianos onde você tocar) e Chuva de Fogo (meteoros numa área, liberada no nível 3). Chamar a onda antes da hora dá ouro extra.</p>
 <p><b>Atalhos:</b> Espaço chama a onda, Esc cancela, P pausa. O progresso fica salvo neste navegador. Personagens, mapas e arte são originais do Sakura Neon.</p>
</details>`;
const cv=$('rkCv');cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;

/* ================= desenho de pixels ================= */
const R=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),w,h)};
function blob(x,y,r,c){cx.fillStyle=c;for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy+r*.8));cx.fillRect(Math.round(x-w),Math.round(y+dy),w*2+1,1)}}
function hum(x,y,o,fr,face,sz){const s=sz||o.s||1,f=face||1;x=Math.round(x);y=Math.round(y);
 const P=(dx,dy,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+(f>0?dx:-dx-w)*s,y+dy*s,w*s,h*s)};
 cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(x-3*s,y-s,6*s,2*s);
 if(o.cape)P(-3,-7,2,5,o.cape);
 const a=fr?1:0;P(-2,-3,1,3-a,o.legs);P(1,-3,1,2+a,o.legs);
 P(-2,-7,4,4,o.body);P(-2,-4,4,1,'rgba(0,0,0,.25)');
 const hc=o.hc||o.skin;P(-1,-10,3,3,o.skin);
 if(o.head==='helm'){P(-1,-11,3,2,hc);P(-2,-10,1,2,hc)}
 else if(o.head==='hood'){P(-2,-11,4,2,hc);P(-2,-9,1,2,hc)}
 else if(o.head==='hat'){P(-2,-11,5,1,hc);P(-1,-13,3,2,hc);P(0,-14,1,1,hc)}
 else if(o.head==='ears'){P(-2,-9,1,1,o.skin);P(2,-10,1,1,o.skin)}
 else if(o.head==='skull'){P(0,-9,1,1,'#2a2a2a')}
 else if(o.head==='crown'){P(-1,-12,3,1,'#f0c040');P(-1,-13,1,1,'#f0c040');P(1,-13,1,1,'#f0c040')}
 else if(o.head==='crownskull'){P(0,-9,1,1,'#2a2a2a');P(-1,-12,3,1,'#f0c040');P(-1,-13,1,1,'#f0c040');P(1,-13,1,1,'#f0c040')}
 if(o.head!=='skull'&&o.head!=='crownskull')P(1,-9,1,1,'#1a1a22');
 const wc=o.wc||'#ccc',sw=fr?0:1;
 if(o.wp==='sword'){P(2,-8-sw,1,5,wc);P(1,-5-sw,3,1,'#6b4428')}
 else if(o.wp==='axe'){P(2,-9,1,6,'#6b4428');P(3,-10,2,3,wc)}
 else if(o.wp==='club'){P(2,-9,2,6,wc)}
 else if(o.wp==='staff'){P(2,-11,1,9,'#6b4428');P(2,-12,1,1,wc);P(1,-12,3,1,wc)}
 else if(o.wp==='bow'){P(3,-10,1,1,wc);P(4,-9,1,4,wc);P(3,-5,1,1,wc);P(3,-9,1,4,'#e8e0c8')}
 if(o.sh)P(-3,-7,2,3,o.sh)}
function quad(x,y,o,fr,f){x=Math.round(x);y=Math.round(y);const P=(dx,dy,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+(f>0?dx:-dx-w),y+dy,w,h)};
 cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(x-4,y-1,8,2);const a=fr?1:0;
 P(-3,-3,1,3-a,o.c2);P(-1,-3,1,2+a,o.c2);P(1,-3,1,3-a,o.c2);P(3,-3,1,2+a,o.c2);
 P(-4,-6,8,3,o.c);P(3,-8,3,3,o.c);P(5,-7,1,1,'#ffe066');P(3,-9,1,1,o.c);P(-5,-6,1,1,o.c);P(-6,-7,1,1,o.c)}
function spider(x,y,o,fr,f){x=Math.round(x);y=Math.round(y);const s=o.sm?1:2,P=(dx,dy,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+(f>0?dx:-dx-w),y+dy,w,h)};
 cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(x-2*s,y-1,4*s,2);
 for(let i=0;i<4;i++){const lx=-2*s+i*s+(i>1?1:0),u=(i+(fr?1:0))%2;P(lx-1,-2-u,1,2+u,o.c)}
 P(-2*s+1,-2-2*s,2*s+1,2*s,o.c);P(s,-2-s,s+1,s,o.c);P(s+s,-2-s,1,1,o.c2)}
function flyer(x,y,o,fr,f){const s=o.s||1;x=Math.round(x);y=Math.round(y);const P=(dx,dy,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+(f>0?dx:-dx-w)*s,y+dy*s,w*s,h*s)};
 cx.fillStyle='rgba(0,0,0,.2)';cx.fillRect(x-3*s,y+6,6*s,2);
 const up=fr?-2:1;P(-1,-2,3,3,o.c);P(2,-3,2,2,o.c);P(3,-3,1,1,'#ffe066');
 P(-4,-2+up,3,1,o.c2);P(-5,-3+up*1.5,2,1,o.c2);P(2,-2+up,0,0,o.c2);P(-1,-3+up,1,1,o.c2);
 P(1,-2+up,3,1,o.c2);
 if(o.tail){P(-3,0,2,1,o.c);P(-5,1,2,1,o.c)}if(o.horn){P(2,-4,1,1,'#e8e0c8')}}
function golem(x,y,o,fr,f){const s=o.s||2;x=Math.round(x);y=Math.round(y);const P=(dx,dy,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+(f>0?dx:-dx-w)*s,y+dy*s,w*s,h*s)};
 cx.fillStyle='rgba(0,0,0,.3)';cx.fillRect(x-4*s,y-s,8*s,2*s);const a=fr?1:0;
 P(-3,-3,2,3-a,o.c2);P(1,-3,2,2+a,o.c2);P(-3,-8,6,5,o.c);P(-4,-8,1,4,o.c2);P(3,-8,1,4,o.c2);P(-2,-11,4,3,o.c);P(0,-10,1,1,'#7ad7ff');P(-2,-6,2,1,o.c2)}
function drawSpr(spr,x,y,fr,f,sz){if(spr.k==='hum')hum(x,y,spr,fr,f,sz);else if(spr.k==='quad')quad(x,y,spr,fr,f);else if(spr.k==='spider')spider(x,y,spr,fr,f);else if(spr.k==='fly')flyer(x,y,spr,fr,f);else golem(x,y,spr,fr,f)}
function tree(c,x,y,P,R2){const tp=P.tree,pv=cx;cx=c;
 if(tp==='round'){R(x-1,y-4,2,5,P.tk);blob(x,y-8,5,P.tr[0]);blob(x-1,y-9,4,P.tr[1]);R(x-2,y-11,2,1,P.tr[2]);R(x+1,y-10,1,1,P.tr[2])}
 else if(tp==='pine'){R(x-1,y-3,2,4,P.tk);for(let i=0;i<9;i++){const w=Math.floor(i*.6)+1;R(x-w,y-12+i,w*2,1,i%3===0?'#f4f8fb':P.tr[1])}R(x-1,y-13,2,1,'#ffffff')}
 else{R(x-1,y-10,3,11,P.tr[1]);R(x,y-10,1,11,P.tr[2]);R(x-4,y-7,2,1,P.tr[1]);R(x-4,y-9,1,2,P.tr[1]);R(x+3,y-6,2,1,P.tr[1]);R(x+4,y-8,1,2,P.tr[1]);if(R2()<.3)R(x,y-11,1,1,'#f05a7a')}
 cx=pv}

/* ================= níveis ================= */
function level(n){const act=Math.floor(n/10),lay=LAY[n%10];
 const tf=([c,r])=>act===1?[15-c,r]:act===2?[c,8-r]:[c,r];
 const tpaths=lay.map(p=>p.map(tf));const paths=tpaths.map(p=>p.map(([c,r])=>[(c+.5)*T,(r+.5)*T]));
 const tiles=new Set();tpaths.forEach(pl=>{for(let i=1;i<pl.length;i++){const[a,b]=pl[i-1],[c,d]=pl[i],k=Math.max(Math.abs(c-a),Math.abs(d-b));for(let j=0;j<=k;j++){const x=a+Math.sign(c-a)*j,y=b+Math.sign(d-b)*j;if(x>=0&&x<CO&&y>=0&&y<RO)tiles.add(x+','+y)}}});
 const ex=tpaths[0].at(-1),exitT=[Math.min(CO-1,Math.max(0,ex[0])),Math.min(RO-1,Math.max(0,ex[1]))];
 const cand=[];for(let x=0;x<CO;x++)for(let y=0;y<RO;y++){if(tiles.has(x+','+y))continue;if(Math.abs(x-exitT[0])<=1&&Math.abs(y-exitT[1])<=1)continue;
  let adj=0,near=0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(tiles.has((x+dx)+','+(y+dy)))adj++;if(!adj)continue;
  for(const t of tiles){const[a,b]=t.split(',').map(Number);if(Math.hypot(a-x,b-y)<=2.6)near++}cand.push({x,y,s:near+adj*.5})}
 cand.sort((a,b)=>b.s-a.s||a.x-b.x||a.y-b.y);const spots=[];
 for(const c of cand){if(spots.length>=13)break;if(spots.some(s=>Math.abs(s.tx-c.x)<2&&Math.abs(s.ty-c.y)<2))continue;spots.push({tx:c.x,ty:c.y,x:(c.x+.5)*T,y:(c.y+.5)*T+2,tw:null})}
 const EX=[(exitT[0]+.5)*T,(exitT[1]+.5)*T];paths.forEach(p=>{const l=p.at(-1);if(l[0]<0||l[0]>W||l[1]<0||l[1]>H)p[p.length-1]=EX.slice()});
 return{n,act,name:NAMES[n],waves:8+Math.floor(n/4),paths,tiles,spots,exit:[(exitT[0]+.5)*T,(exitT[1]+.5)*T],entries:paths.map(p=>p[0])}}
function buildBg(L){const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d'),P=PAL[L.act],Rn=rngS(L.n*977+13);const prev=cx;cx=c;
 R(0,0,W,H,P.g[0]);for(let i=0;i<3200;i++)R(Rn()*W,Rn()*H,1+(Rn()<.3?1:0),1,P.g[1+Math.floor(Rn()*3)]);
 const segs=[];for(const p of L.paths)for(let i=1;i<p.length;i++)segs.push([p[i-1],p[i]]);
 const rect=(a,b,hw,col)=>{const x1=Math.min(a[0],b[0])-hw,y1=Math.min(a[1],b[1])-hw,x2=Math.max(a[0],b[0])+hw,y2=Math.max(a[1],b[1])+hw;R(x1,y1,x2-x1,y2-y1,col)};
 for(const[a,b]of segs)rect(a,b,9,P.e);for(const[a,b]of segs)rect(a,b,7,P.p[0]);
 for(const[a,b]of segs){const x1=Math.min(a[0],b[0])-7,y1=Math.min(a[1],b[1])-7,w=Math.abs(a[0]-b[0])+14,h=Math.abs(a[1]-b[1])+14;for(let i=0;i<w*h/14;i++)R(x1+Rn()*w,y1+Rn()*h,1,1,P.p[1+Math.floor(Rn()*2)])}
 const nearPath=(x,y,m)=>segs.some(([a,b])=>x>=Math.min(a[0],b[0])-m&&x<=Math.max(a[0],b[0])+m&&y>=Math.min(a[1],b[1])-m&&y<=Math.max(a[1],b[1])+m);
 const deco=[];for(let i=0;i<220;i++){const x=Rn()*W,y=Rn()*H;if(nearPath(x,y,13))continue;if(L.spots.some(s=>Math.abs(s.x-x)<13&&Math.abs(s.y-y)<14))continue;if(Math.hypot(x-L.exit[0],y-L.exit[1])<24)continue;deco.push({x,y,t:Rn()})}
 deco.sort((a,b)=>a.y-b.y);
 for(const d of deco){if(d.t<.33)tree(c,d.x|0,d.y|0,P,Rn);else if(d.t<.5){blob(d.x,d.y-2,2,P.tr[1]);R(d.x-1,d.y-4,1,1,P.tr[2])}else if(d.t<.62){R(d.x,d.y,3,2,P.rk[0]);R(d.x,d.y,2,1,P.rk[1])}else if(d.t<.8)R(d.x,d.y,1,1,P.fl[Math.floor(Rn()*3)]);else R(d.x,d.y,2,1,P.g[2])}
 for(const s of L.spots){cx=c;R(s.x-8,s.y-1,16,7,'#5d626b');R(s.x-7,s.y-2,14,7,'#8a8f94');R(s.x-6,s.y-2,12,1,'#a8adb2');R(s.x-3,s.y+1,1,1,'#6f747b');R(s.x+3,s.y+2,1,1,'#6f747b')}
 for(const e of L.entries){const x=Math.min(Math.max(e[0],6),W-6),y=Math.min(Math.max(e[1],6),H-6);R(x-5,y-7,10,9,'#3a2a22');R(x-4,y-6,8,8,'#140c0a');R(x-5,y-8,10,1,'#5a4a3a')}
 {const[x,y]=L.exit;R(x-12,y-14,24,16,'#8a8f94');R(x-12,y-14,24,2,'#a8adb2');for(let i=0;i<6;i++)R(x-12+i*4,y-16,2,2,'#8a8f94');R(x-14,y-20,6,22,'#7a7f86');R(x+8,y-20,6,22,'#7a7f86');
  R(x-14,y-22,2,2,'#7a7f86');R(x-10,y-22,2,2,'#7a7f86');R(x+8,y-22,2,2,'#7a7f86');R(x+12,y-22,2,2,'#7a7f86');R(x-4,y-8,8,10,'#3a2a22');R(x-3,y-7,6,9,'#5a3a22');R(x-1,y-28,1,8,'#5a4a3a');R(x,y-28,6,4,'#e8508a')}
 cx=prev;bgC=o}

/* ================= jogo ================= */
function hpMul(w){return(1+.016*Math.min(G.n,18))*(1+.06*w)*DIF[G.dif].hp}
function makeWave(w){const n=G.n,Rn=rngS(n*1000+w*31+7),pool=Object.entries(INTRO).filter(([i])=>+i<=n).map(([,k])=>k),recent=pool.slice(-3);
 const budget=(4+w*2.5+Math.min(n,20)*.3)*(1+Math.min(n,20)*.01),types=[];
 const iH=INTRO[n]&&EN[INTRO[n]].cost>=8;if(INTRO[n]&&(iH?(w===3||w===4):w<=1))types.push(INTRO[n]);
 const nt=Math.min(3,1+Math.floor((w+1)/2));let tries=0;
 while(types.length<nt&&tries<20){tries++;const cands=pool.filter(k=>!types.includes(k)&&(EN[k].cost<8||w>=4));if(!cands.length)break;
  const wts=cands.map(k=>recent.includes(k)?3:1),sum=wts.reduce((a,b)=>a+b,0);let r=Rn()*sum,i=0;while(r>wts[i]){r-=wts[i];i++}types.push(cands[i])}
 const q=[],np=G.L.paths.length;let pi=Math.floor(Rn()*np);
 types.forEach(k=>{const d=EN[k],cnt=Math.max(1,Math.round(budget/types.length/d.cost)),gap=d.cost>=8?2.6:d.sp>35?.6:.9;
  for(let i=0;i<cnt;i++)q.push({k,g:gap,p:(pi++)%np,m:hpMul(w)});q[q.length-1].g+=2});
 if(w===G.W-1&&BOSS[n])q.push({k:BOSS[n],g:3,p:0,m:(1+.03*n)*DIF[G.dif].hp});
 return q}
function start(n){const L=level(n);
 G={n,L,dif:menu.dif,hero:menu.hero,gold:Math.round((260+28*n)*DIF[menu.dif].g),lives:DIF[menu.dif].lv,ml:DIF[menu.dif].lv,wave:0,W:L.waves,
  en:[],tr:[],tw:[],pr:[],fx:[],q:[],sq:0,open:false,t:0,spd:1,paused:false,over:false,sel:null,arm:null,cd:{reinf:0,fire:0},kills:0,heroU:null};
 buildBg(L);
 const hd=HER[G.hero],hs=L.exit;G.heroU=mkTroop({x:hs[0]-14,y:hs[1]+4,hp:hd.hp,dm:hd.dm,ar:hd.ar,rt:hd.rt,eng:30,sp:hd.sp,spr:hd.spr,hero:1,rng:hd.rng,home:(()=>{const p=L.paths[0],a=p.at(-2),b=p.at(-1);return[Math.min(Math.max(a[0]+(b[0]-a[0])*.5,6),W-6),Math.min(Math.max(a[1]+(b[1]-a[1])*.5,10),H-4)]})()});
 G.heroU.lvl=1;G.heroU.xp=0;
 $('rkMenu').hidden=true;$('rkGame').hidden=false;$('rkRes').hidden=true;
 const intro=INTRO[n]?EN[INTRO[n]]:null,nt=TK.filter(k=>UNLT[k]===n&&n>0);
 banner(`${n+1}. ${L.name}`,[nt.length?'Nova torre: '+nt.map(k=>TW[k].n).join(', '):'',intro?'Novo inimigo: '+intro.n+'. '+intro.d:'',n===2?'Novo poder: Chuva de Fogo':'',BOSS[n]?'Chefe na última onda: '+EN[BOSS[n]].n:''].filter(Boolean).join(' · ')||`${L.waves} ondas`);
 bar();info();resume()}
function mkTroop(o){const u=Object.assign({mx:o.hp,cd:0,tgt:null,dead:false,rs:0,fr:0,face:1,t:Math.random()},o);u.hp=o.hp;G.tr.push(u);return u}
function spawn(it,x,y,seg,pi,prog){const d=EN[it.k],path=G.L.paths[it.p??pi];
 const e={k:it.k,d,hp:d.hp*it.m,mx:d.hp*it.m,m:it.m,pi:it.p??pi,seg:seg||1,bx:x??path[0][0],by:y??path[0][1],x:0,y:0,off:d.boss?0:rr(-4,4),prog:prog||0,blk:null,cd:0,slow:0,burn:0,bt:0,poi:0,pt:0,cur:0,vuln:0,hit:0,t:Math.random()*9,face:1,scd:d.scd||0,hcd:3,dead:false};
 e.x=e.bx;e.y=e.by;G.en.push(e);return e}
function nextWave(){if(!G||G.over||G.q.length||G.wave>=G.W)return;
 if(G.en.length&&G.wave>0){const b=10+3*G.wave;G.gold+=b;flt(`+${b} ouro (antecipado)`)}
 G.q=makeWave(G.wave);G.sq=0;G.wave++;G.open=true;
 if(G.q.some(x=>EN[x.k].boss))banner('Chefe à vista!',EN[G.q.find(x=>EN[x.k].boss).k].n);ui()}
function flt(s){const el=$('rkToast');el.textContent=s;el.classList.add('on');clearTimeout(flt.t);flt.t=setTimeout(()=>el.classList.remove('on'),1800)}
function banner(a,b){const el=$('rkBan');el.innerHTML=`<b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}`;el.hidden=false;clearTimeout(banner.t);banner.t=setTimeout(()=>el.hidden=true,4200)}
function tst(tw){const D=TW[tw.t],s={...D.lv[tw.lv]};if(tw.sp>=0)Object.assign(s,D.sp[tw.sp].m);return s}
function dmgE(e,d,typ,o={}){if(e.dead)return;
 if(o.dodgeable&&e.d.dodge&&Math.random()<e.d.dodge){G.fx.push({k:'miss',x:e.x,y:e.y-10,t:0,life:.5});return}
 let ar=e.d.ar||0;if(e.cur>0)ar*=.5;
 if(typ==='p')d*=1-ar*(1-(o.ap||0));else if(typ==='m')d*=1-(e.d.mr||0);
 if(e.vuln>0)d*=1.2;if(o.air&&e.d.fly)d*=1.5;e.hp-=d;e.hit=.08;if(e.hp<=0)kill(e,o.by)}
function kill(e,by){e.dead=true;G.gold+=Math.round(e.d.g*(1+.03*G.n));G.kills++;if(e.blk&&e.blk.tgt===e)e.blk.tgt=null;
 G.fx.push({k:'poof',x:e.x,y:e.y-4,c:e.d.boss?'#ffd040':'#e8e0d0',n:e.d.boss?40:8,t:0,life:e.d.boss?1:.45});G.fx.push({k:'coin',x:e.x,y:e.y-8,t:0,life:.7});
 if(by&&by.hero){by.xp+=e.d.g;while(by.lvl<10&&by.xp>=by.lvl*40){by.xp-=by.lvl*40;by.lvl++;by.mx=Math.round(by.mx*1.12);by.hp=by.mx;by.dm=by.dm.map(v=>v*1.12);G.fx.push({k:'lvl',x:by.x,y:by.y-14,t:0,life:1.2})}}
 if(e.d.split)for(let i=0;i<3;i++){const s=spawn({k:e.d.split,m:e.m,p:e.pi},e.bx,e.by,e.seg,e.pi,e.prog);s.off=rr(-5,5)}}
function fireAt(tw,s){const D=TW[tw.t],tg=targets(tw,s.r,tw.t==='art');if(!tg.length)return false;const e=tg[0];tw.face=e.x<tw.x?-1:1;const dm=()=>rr(s.dm[0],s.dm[1]);
 if(tw.t==='arch')G.pr.push({k:'arrow',x:tw.x,y:tw.y-14,e,sp:170,dm:dm(),typ:'p',o:{ap:s.ap||0,dodgeable:1},poi:s.poi||0,heavy:!!s.ap});
 else if(tw.t==='mage')G.pr.push({k:'magic',x:tw.x,y:tw.y-18,e,sp:130,dm:dm(),typ:'m',o:{},cur:s.cur||0});
 else if(tw.t==='art'){const ld=e.blk?0:e.d.sp*(1-e.slow)*.9;G.pr.push({k:'bomb',x0:tw.x,y0:tw.y-10,tx:e.x+(e.dx||0)*ld,ty:e.y+(e.dy||0)*ld,t:0,T:.9,dm:dm(),ar:s.ar,burn:s.burn||0,big:tw.sp===1})}
 else if(tw.t==='bal'){if(s.pierce){const ang=Math.atan2(e.y-tw.y+12,e.x-tw.x),ux=Math.cos(ang),uy=Math.sin(ang),L=s.r+10;
   for(const o of G.en){if(o.dead)continue;const rx=o.x-tw.x,ry=o.y-(tw.y-12),pr=rx*ux+ry*uy;if(pr<0||pr>L)continue;if(Math.abs(rx*uy-ry*ux)<6)dmgE(o,dm(),'p',{ap:1,air:1})}
   G.fx.push({k:'line',x1:tw.x,y1:tw.y-12,x2:tw.x+ux*L,y2:tw.y-12+uy*L,t:0,life:.25})}
  else for(const t of tg.slice(0,s.multi||1))G.pr.push({k:'bolt',x:tw.x,y:tw.y-12,e:t,sp:240,dm:dm(),typ:'p',o:{ap:s.ap||0,dodgeable:1,air:1}})}
 return true}
function targets(tw,r,ground){return G.en.filter(e=>!e.dead&&!(ground&&e.d.fly)&&Math.hypot(e.x-tw.x,e.y-tw.y)<=r).sort((a,b)=>b.prog-a.prog)}
function barrSync(tw){const s=tst(tw);while(tw.troops.length<3){const i=tw.troops.length;tw.troops.push(mkTroop({x:tw.x,y:tw.y,hp:s.hp,dm:s.dm,ar:s.ar,rt:1,eng:24,sp:32,owner:tw,slot:i,spr:null}))}
 tw.troops.forEach((u,i)=>{u.mx=s.hp;if(!u.dead)u.hp=s.hp;u.dm=s.dm;u.ar=s.ar;u.healS=s.heal||0;u.home=[tw.rally[0]+[0,-6,6][i],tw.rally[1]+[0,4,4][i]]})}
function rallyDefault(tw){let best=null,bd=1e9;for(const p of G.L.paths)for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]];for(let k=0;k<=20;k++){const x=a[0]+(b[0]-a[0])*k/20,y=a[1]+(b[1]-a[1])*k/20,d=Math.hypot(x-tw.x,y-tw.y);if(d<bd&&d>8){bd=d;best=[x,y]}}}return best||[tw.x,tw.y+16]}
function onPath(x,y){return G.L.paths.some(p=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(x>=Math.min(a[0],b[0])-9&&x<=Math.max(a[0],b[0])+9&&y>=Math.min(a[1],b[1])-9&&y<=Math.max(a[1],b[1])+9)return true}return false})}
function build(spot,k){const D=TW[k];if(G.gold<D.cost||spot.tw)return;G.gold-=D.cost;const tw={t:k,spot,x:spot.x,y:spot.y,lv:0,sp:-1,cd:.5,spent:D.cost,face:1,troops:[],rally:null,anim:0};
 spot.tw=tw;G.tw.push(tw);if(k==='barr'){tw.rally=rallyDefault(tw);barrSync(tw)}G.fx.push({k:'dust',x:tw.x,y:tw.y,t:0,life:.5});G.sel={type:'tw',o:tw};info();ui()}
function sell(tw){G.gold+=Math.round(tw.spent*.6);tw.spot.tw=null;G.tw=G.tw.filter(t=>t!==tw);tw.troops.forEach(u=>{u.gone=1;if(u.tgt&&u.tgt.blk===u)u.tgt.blk=null});G.tr=G.tr.filter(u=>!u.gone);G.sel=null;G.fx.push({k:'dust',x:tw.x,y:tw.y,t:0,life:.5});info();ui()}
function heroMove(x,y){const h=G.heroU;h.home=[Math.min(Math.max(x,4),W-4),Math.min(Math.max(y,8),H-2)];h.order=true;if(h.tgt&&h.tgt.blk===h)h.tgt.blk=null;h.tgt=null;G.fx.push({k:'mark',x:h.home[0],y:h.home[1],t:0,life:.6})}
function power(k,x,y){if(k==='reinf'){if(G.cd.reinf>0)return;G.cd.reinf=20;const m=1+G.n*.06;
  for(let i=0;i<2;i++)mkTroop({x:x+(i?5:-5),y,hp:Math.round(60*m),dm:[3*m,6*m],ar:.1,rt:1,eng:26,sp:30,life:18,home:[x+(i?5:-5),y],spr:H_({skin:'#e0b48a',body:'#8a6a3a',legs:'#5a4a2a',head:'none',wp:'spear',wc:'#c0c8d0'})});
  G.fx.push({k:'dust',x,y,t:0,life:.5})}
 else if(k==='fire'){if(G.cd.fire>0)return;G.cd.fire=60;for(let i=0;i<4;i++)G.pr.push({k:'meteor',tx:x+rr(-14,14),ty:y+rr(-10,10),t:-i*.25,T:.7,dm:35+9*G.n})}
 G.arm=null;bar();ui()}
/* ---------- passo ---------- */
function step(dt){G.t+=dt;for(const k in G.cd)G.cd[k]=Math.max(0,G.cd[k]-dt);
 if(G.q.length){G.sq-=dt;while(G.sq<=0&&G.q.length){const it=G.q.shift();spawn(it);G.sq+=it.g}}
 for(const e of G.en){e.slow=0;e.vuln=Math.max(0,e.vuln-dt);e.hit=Math.max(0,e.hit-dt);e.cur=Math.max(0,e.cur-dt)}
 for(const u of G.tr)u.buff=0;
 for(const tw of G.tw)if(tw.t==='temp'){const s=tst(tw);for(const e of G.en)if(!e.dead&&Math.hypot(e.x-tw.x,e.y-tw.y)<=s.r){e.slow=Math.max(e.slow,s.slow);if(s.vuln)e.vuln=.3}
  for(const u of G.tr)if(!u.dead&&Math.hypot(u.x-tw.x,u.y-tw.y)<=s.r){u.hp=Math.min(u.mx,u.hp+s.heal*dt);if(s.buff)u.buff=Math.max(u.buff,s.buff)}}
 /* inimigos */
 for(const e of G.en){if(e.dead)continue;e.t+=dt;
  if(e.burn>0){e.burn-=dt;dmgE(e,e.bt*dt,'t')}if(e.poi>0){e.poi-=dt;dmgE(e,e.pt*dt,'t')}if(e.dead)continue;
  if(e.d.rg&&e.burn<=0)e.hp=Math.min(e.mx,e.hp+e.d.rg*e.m*dt);
  if(e.d.summon){e.scd-=dt;if(e.scd<=0){e.scd=e.d.scd;for(let i=0;i<(e.d.boss?2:1);i++){const s=spawn({k:e.d.summon,m:e.m*(e.d.boss?.4:.7),p:e.pi},e.bx,e.by,e.seg,e.pi,e.prog-4);s.off=rr(-6,6)}G.fx.push({k:'poof',x:e.x,y:e.y-6,c:'#7aff9a',n:10,t:0,life:.5})}}
  if(e.d.heal){e.hcd-=dt;if(e.hcd<=0){e.hcd=3;for(const o of G.en)if(!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<34)o.hp=Math.min(o.mx,o.hp+e.d.heal*e.m*(e.d.boss?.2:1));G.fx.push({k:'heal',x:e.x,y:e.y,t:0,life:.6})}}
  const b=e.blk;
  if(b&&(b.dead||b.gone||b.tgt!==e))e.blk=null;
  if(e.blk&&Math.hypot(e.blk.x-e.x,e.blk.y-e.y)<=11){e.face=e.blk.x<e.x?-1:1;e.cd-=dt;if(e.cd<=0){e.cd=e.d.rt||1;const u=e.blk;u.hp-=rr(e.d.dm[0],e.d.dm[1])*(1+G.n*.03)*(1-u.ar);u.hit=.08;if(u.hp<=0)troopDie(u)}continue}
  let v=e.d.sp*(1-e.slow)*dt;e.prog+=v;const p=G.L.paths[e.pi];
  while(v>0&&e.seg<p.length){const[tx,ty]=p[e.seg],dx=tx-e.bx,dy=ty-e.by,dd=Math.hypot(dx,dy);if(dd<=v){e.bx=tx;e.by=ty;e.seg++;v-=dd}else{e.bx+=dx/dd*v;e.by+=dy/dd*v;v=0;e.dx=dx/dd;e.dy=dy/dd}}
  if(e.dx!=null){e.x=e.bx-e.dy*e.off;e.y=e.by+e.dx*e.off;if(Math.abs(e.dx)>.3)e.face=e.dx<0?-1:1}else{e.x=e.bx;e.y=e.by}
  if(e.seg>=p.length){e.dead=true;e.leak=1;G.lives-=e.d.lives||1;G.fx.push({k:'flash',t:0,life:.3})}}
 /* tropas */
 for(const u of G.tr){if(u.gone)continue;
  if(u.dead){if(u.owner||u.hero){u.rs-=dt;if(u.rs<=0){u.dead=false;u.hp=u.mx;const o=u.owner;u.x=o?o.x:G.L.exit[0];u.y=o?o.y:G.L.exit[1]}}continue}
  u.t+=dt;u.hit=Math.max(0,(u.hit||0)-dt);
  if(u.life!=null){u.life-=dt;if(u.life<=0){u.gone=1;if(u.tgt&&u.tgt.blk===u)u.tgt.blk=null;continue}}
  if(u.tgt&&(u.tgt.dead||u.tgt.d.fly||Math.hypot(u.tgt.x-u.home[0],u.tgt.y-u.home[1])>u.eng*1.8)){if(u.tgt.blk===u)u.tgt.blk=null;u.tgt=null}
  if(u.order){const d=Math.hypot(u.home[0]-u.x,u.home[1]-u.y);if(d<3)u.order=false}
  if(!u.tgt&&!u.order){let best=null,bs=1e9;for(const e of G.en){if(e.dead||e.d.fly)continue;const d=Math.hypot(e.x-u.home[0],e.y-u.home[1]);if(d>u.eng)continue;const sc=d+(e.blk&&e.blk!==u?30:0);if(sc<bs){bs=sc;best=e}}
   if(best){u.tgt=best;if(!best.blk)best.blk=u}}
  if(u.tgt&&!u.tgt.blk)u.tgt.blk=u;
  if(u.hp<u.mx&&u.healS)u.hp=Math.min(u.mx,u.hp+u.healS*dt);
  if(!u.tgt&&u.hp<u.mx)u.hp=Math.min(u.mx,u.hp+u.mx*.05*dt);
  if(u.rng){u.cd-=dt;if(u.cd<=0&&!u.order){let tg=null,bd=u.rng;for(const e of G.en){if(e.dead)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;tg=e}}
    if(tg&&(!u.tgt||Math.hypot(u.tgt.x-u.x,u.tgt.y-u.y)>9)){u.cd=u.rt;u.face=tg.x<u.x?-1:1;const dm=rr(u.dm[0],u.dm[1]);
     if(G.hero==='vesna')G.pr.push({k:'magic',x:u.x,y:u.y-10,e:tg,sp:130,dm,typ:'m',o:{by:u},splash:12,by:u});else G.pr.push({k:'arrow',x:u.x,y:u.y-10,e:tg,sp:180,dm,typ:'p',o:{by:u,dodgeable:1},by:u})}}}
  let gx,gy;if(u.tgt&&!u.order){const e=u.tgt,side=u.x<e.x?-1:1;gx=e.x+side*6;gy=e.y}else{gx=u.home[0];gy=u.home[1]}
  const dx=gx-u.x,dy=gy-u.y,d=Math.hypot(dx,dy);
  if(d>1.5){const v=Math.min(d,u.sp*dt);u.x+=dx/d*v;u.y+=dy/d*v;u.face=dx<0?-1:1;u.mv=1}else u.mv=0;
  if(u.tgt&&!u.order&&Math.hypot(u.tgt.x-u.x,u.tgt.y-u.y)<=10){u.face=u.tgt.x<u.x?-1:1;u.cd-=dt;if(u.cd<=0){u.cd=u.rt;const tg=u.tgt;dmgE(tg,rr(u.dm[0],u.dm[1])*(1+(u.buff||0)),u.hero&&G.hero==='vesna'?'m':'p',{by:u});G.fx.push({k:'slash',x:(u.x+tg.x)/2,y:u.y-6,t:0,life:.15})}}}
 G.tr=G.tr.filter(u=>!u.gone);
 /* torres */
 for(const tw of G.tw){if(tw.t==='barr'||tw.t==='temp'){tw.anim+=dt;continue}const s=tst(tw);tw.cd-=dt;if(tw.cd<=0&&fireAt(tw,s))tw.cd=s.f}
 /* projéteis */
 for(const p of G.pr){
  if(p.k==='bomb'||p.k==='meteor'){p.t+=dt;if(p.t>=p.T){p.done=1;const r=p.k==='meteor'?16:p.ar;for(const e of G.en)if(!e.dead&&!(p.k==='bomb'&&e.d.fly)&&Math.hypot(e.x-p.tx,e.y-p.ty)<=r){dmgE(e,p.k==='meteor'?p.dm:p.dm*(1-.4*Math.hypot(e.x-p.tx,e.y-p.ty)/r),p.k==='meteor'?'t':'p');if(p.burn){e.burn=3;e.bt=p.burn}}
    G.fx.push({k:'boom',x:p.tx,y:p.ty,r:r,fire:p.k==='meteor'||!!p.burn,t:0,life:.45})}continue}
  const e=p.e;if(e.dead){p.done=1;continue}const ty=e.y-(e.d.fly?10:5),dx=e.x-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),v=p.sp*dt;p.ang=Math.atan2(dy,dx);
  if(d<=v+1){p.done=1;dmgE(e,p.dm,p.typ,p.o||{});if(p.poi&&!e.dead){e.poi=3;e.pt=p.poi}if(p.cur)e.cur=p.cur;
   if(p.splash)for(const o of G.en)if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=p.splash)dmgE(o,p.dm*.6,'m',{by:p.by});
   if(p.k==='magic')G.fx.push({k:'spark',x:e.x,y:ty,c:'#c8a0ff',t:0,life:.3})}else{p.x+=dx/d*v;p.y+=dy/d*v}}
 G.pr=G.pr.filter(p=>!p.done);G.en=G.en.filter(e=>!e.dead);
 for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.life);
 if(G.lives<=0){G.lives=0;return end(false)}
 if(G.open&&!G.q.length&&!G.en.length){G.open=false;const b=12+4*G.wave;G.gold+=b;flt(`Onda ${G.wave} vencida! +${b}`);if(G.wave>=G.W)return end(true)}}
function troopDie(u){u.dead=true;u.rs=u.hero?15:10;if(u.tgt&&u.tgt.blk===u)u.tgt.blk=null;u.tgt=null;if(u.life!=null)u.gone=1;G.fx.push({k:'poof',x:u.x,y:u.y-4,c:'#c8c8c8',n:6,t:0,life:.4})}
function end(win){G.over=true;run=false;cancelAnimationFrame(raf);G.sel=null;G.arm=null;draw();let h;
 if(win){const r=G.lives/G.ml,s=r>=.9?3:r>=.5?2:1;sv.s[G.n]=Math.max(sv.s[G.n]||0,s);sv.u=Math.max(sv.u,Math.min(30,G.n+2));save();
  h=`<h3>${G.n===29?'O reino está salvo!':'Vitória!'}</h3><p class="rk-stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</p><p>${esc(G.L.name)} defendida com ${G.lives} de ${G.ml} vidas.</p>`}
 else h=`<h3>O castelo caiu</h3><p>Você chegou à onda ${G.wave} de ${G.W}.</p>`;
 const nx=win&&G.n<29?`<button class="rk-btn rk-go" data-r="next">Próximo nível</button>`:'';
 const el=$('rkRes');el.innerHTML=h+`<div class="rk-rb">${nx}<button class="rk-btn ${nx?'':'rk-go'}" data-r="again">Jogar de novo</button><button class="rk-btn" data-r="menu">Mapa</button></div>`;el.hidden=false;info();ui()}

/* ---------- desenho ---------- */
function drawTower(tw){const x=Math.round(tw.x),y=Math.round(tw.y),lv=tw.lv,sp=tw.sp,t=G.t;
 R(x-8,y+4,16,2,'rgba(0,0,0,.25)');R(x-7,y-2,14,7,'#7a7f86');R(x-7,y-2,14,1,'#a8adb2');
 const pip=(c)=>{for(let i=0;i<=lv;i++)R(x-4+i*3,y+2,2,1,c)};
 if(tw.t==='arch'){const wood=lv?'#9aa0a6':'#8a5a32',dk=lv?'#6f747b':'#6b4428';R(x-5,y-12,10,10,wood);R(x-5,y-9,10,1,dk);R(x-5,y-6,10,1,dk);R(x-6,y-14,12,2,'#6b4428');
  if(lv>=2){R(x-6,y-17,12,1,'#a83a3a');R(x-5,y-18,10,1,'#a83a3a');R(x-3,y-19,6,1,'#a83a3a')}
  const hc=sp===0?'#3f7a3a':sp===1?'#6a6f78':'#c8a070';R(x-3,y-16,2,2,hc);R(x+1,y-16,2,2,hc);pip('#f0c040')}
 else if(tw.t==='barr'){R(x-7,y-9,14,8,'#c8b48a');R(x-7,y-9,14,1,'#a8946a');const rc=sp===0?'#e8e0c0':sp===1?'#8a2a2a':'#a8432f';for(let i=0;i<4;i++)R(x-8+i,y-10-i,16-i*2,1,rc);R(x-2,y-6,4,5,'#4a3a2a');
  R(x+5,y-19,1,9,'#5a4a3a');R(x+6,y-19,4,3,sp===0?'#f0f0f0':sp===1?'#c03a3a':'#4a7ad0');pip('#6a9ae0')}
 else if(tw.t==='mage'){R(x-4,y-15,8,13,'#7a6a9a');R(x-4,y-15,1,13,'#9a8aba');R(x-1,y-9,2,3,'#2a2040');for(let i=0;i<5;i++)R(x-5+i,y-16-i,10-i*2,1,'#5a3a8a');
  const cc=sp===0?'#7ad7ff':sp===1?'#7aff9a':'#c08aff',gl=Math.sin(t*5)>0;R(x-1,y-23,2,2,gl?'#ffffff':cc);R(x-2,y-22,4,1,cc);pip('#c08aff')}
 else if(tw.t==='art'){R(x-6,y-6,12,4,'#8a5a32');R(x-6,y-6,12,1,'#a87444');
  if(sp===1){R(x-1,y-16,2,10,'#6b4428');R(x-1,y-16,8,2,'#6b4428');R(x+5,y-15,3,3,'#5d626b')}
  else{const bc=sp===0?'#8a2a2a':'#3a3a42';R(x-4,y-10,8,4,bc);R(tw.face>0?x+3:x-6,y-11,3,5,bc);R(x-2,y-8,1,1,'#6f747b')}pip('#f0c040')}
 else if(tw.t==='bal'){R(x-6,y-6,12,4,'#8a5a32');R(x-1,y-10,2,4,'#6b4428');R(x-7,y-12,14,2,'#a87444');R(x-7,y-13,1,1,'#a87444');R(x+6,y-13,1,1,'#a87444');R(tw.face>0?x-2:x-6,y-12,8,1,'#d8d8d8');if(sp===1)R(x-7,y-15,14,2,'#a87444');pip('#c89060')}
 else if(tw.t==='temp'){R(x-6,y-9,12,7,'#e8e0d0');R(x-6,y-9,1,7,'#ffffff');R(x-1,y-6,2,4,'#8a6a3a');for(let i=0;i<4;i++)R(x-7+i,y-10-i,14-i*2,1,sp===1?'#7a5aa8':'#d0a030');
  const sw=Math.round(Math.sin(tw.anim*3));R(x-1+sw,y-16,3,3,'#f0c040');R(x,y-13+0,1,1,'#a87a20');
  const s=tst(tw);if(Math.floor(t*2)%2===0){cx.globalAlpha=.25;ring(x,y,s.r,'#f0e090');cx.globalAlpha=1}pip('#f0c040')}}
function ring(x,y,r,c){cx.fillStyle=c;const n=Math.max(24,Math.floor(r*1.2));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;cx.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*.75),1,1)}}
function bar2(x,y,w,f,c){R(x-w/2,y,w,2,'#1a1a1a');R(x-w/2,y,Math.max(0,Math.round(w*f)),2,c)}
function draw(){if(!G||!bgC)return;cx.drawImage(bgC,0,0);const t=G.t;
 if(G.sel&&G.sel.type==='spot'){const s=G.sel.o;ring(s.x,s.y+2,10,'#ffe066')}
 if(G.sel&&G.sel.type==='tw'){const tw=G.sel.o,s=tst(tw);ring(tw.x,tw.y,s.r,'#ffffff');if(tw.t==='barr'){const[rx,ry]=tw.rally;R(rx,ry-8,1,8,'#5a4a3a');R(rx+1,ry-8,4,3,'#4a7ad0')}}
 if(G.sel&&G.sel.type==='rally'){const tw=G.sel.o;ring(tw.x,tw.y,tst(tw).r,'#7ad7ff')}
 const objs=[];for(const tw of G.tw)objs.push({y:tw.y,f:()=>drawTower(tw)});
 for(const e of G.en)objs.push({y:e.y,f:()=>drawEnemy(e)});
 for(const u of G.tr)if(!u.dead)objs.push({y:u.y,f:()=>drawTroop(u)});
 objs.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
 for(const e of G.en)if(e.d.fly)drawEnemy(e,true);
 for(const p of G.pr){
  if(p.k==='arrow'||p.k==='bolt'){const ux=Math.cos(p.ang||0),uy=Math.sin(p.ang||0),L=p.k==='bolt'?5:p.heavy?4:3;for(let i=0;i<L;i++)R(p.x-ux*i,p.y-uy*i,1,1,i===0?'#e8eef4':'#c8a070')}
  else if(p.k==='magic'){R(p.x-1,p.y-1,2,2,'#e0c8ff');R(p.x-2,p.y,1,1,'#a878e0');R(p.x+1,p.y-2,1,1,'#a878e0')}
  else if(p.k==='bomb'){const k=Math.max(0,p.t/p.T),x=p.x0+(p.tx-p.x0)*k,y=p.y0+(p.ty-p.y0)*k-Math.sin(Math.PI*k)*(p.big?40:28);R(x-1,y-1,p.big?3:2,p.big?3:2,p.big?'#7a6a5a':'#2a2a2a');R(p.tx,p.ty,1,1,'rgba(0,0,0,.2)')}
  else if(p.k==='meteor'&&p.t>0){const k=p.t/p.T,x=p.tx-30*(1-k),y=p.ty-120*(1-k);R(x-2,y-2,4,4,'#ff8a2a');R(x-1,y-1,2,2,'#ffe066');R(x-4,y-5,2,2,'#c8502a')}}
 for(const f of G.fx){const k=f.t/f.life;
  if(f.k==='boom'){const r=Math.round(f.r*(.3+.7*k));ring(f.x,f.y,r,f.fire?'#ff8a2a':'#e8d8b0');ring(f.x,f.y,Math.max(1,r-2),f.fire?'#ffe066':'#a8a090')}
  else if(f.k==='poof'){for(let i=0;i<f.n;i++){const a=i/f.n*6.28,d=k*10;R(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.7,1,1,f.c)}}
  else if(f.k==='coin'){R(f.x,f.y-k*10,2,2,'#f0c040')}
  else if(f.k==='spark'){for(let i=0;i<5;i++)R(f.x+Math.cos(i*1.3)*k*5,f.y+Math.sin(i*1.3)*k*5,1,1,f.c)}
  else if(f.k==='slash'){if(k<.6)R(f.x-1,f.y-1,3,1,'#ffffff')}
  else if(f.k==='line'){cx.globalAlpha=1-k;for(let i=0;i<=40;i++)R(f.x1+(f.x2-f.x1)*i/40,f.y1+(f.y2-f.y1)*i/40,1,1,'#ffe8b0');cx.globalAlpha=1}
  else if(f.k==='heal'){for(let i=0;i<4;i++)R(f.x-6+i*4,f.y-6-k*10,1,3,'#7aff9a')}
  else if(f.k==='lvl'){R(f.x-1,f.y-k*8,3,1,'#ffe066');R(f.x,f.y-1-k*8,1,3,'#ffe066')}
  else if(f.k==='mark'){ring(f.x,f.y,4+k*4,'#ffe066')}
  else if(f.k==='dust'){for(let i=0;i<10;i++)R(f.x+Math.cos(i)*k*12,f.y+Math.sin(i)*k*5,1,1,'#c8b490')}
  else if(f.k==='miss'){R(f.x-2,f.y-k*6,5,1,'#e8eef4')}
  else if(f.k==='flash'){cx.fillStyle=`rgba(220,40,40,${.3*(1-k)})`;cx.fillRect(0,0,W,H)}}
 if(G.arm&&mouse){ring(mouse[0],mouse[1],G.arm==='fire'?18:8,G.arm==='fire'?'#ff8a2a':'#7ad7ff')}
 if(G.sel&&G.sel.type==='hero'&&!G.heroU.dead)ring(G.heroU.x,G.heroU.y,6,'#ffe066');

 if(G.paused&&!G.over){cx.fillStyle='rgba(10,10,20,.55)';cx.fillRect(0,0,W,H)}
}
function drawEnemy(e,air){if(e.d.fly&&!air)return;const fr=Math.floor(e.t*6)%2,y=e.y-(e.d.fly?10:0);
 if(e.hit>0)cx.globalAlpha=.6;drawSpr(e.d.spr,e.x,y,fr,e.face);cx.globalAlpha=1;
 if(e.slow>0)R(e.x-3,e.y,6,1,'#9fd3ff');if(e.burn>0&&Math.floor(G.t*10)%2)R(e.x,y-8,1,2,'#ff8a2a');if(e.poi>0)R(e.x+2,y-9,1,1,'#7aff4a');if(e.cur>0)R(e.x-3,y-9,1,1,'#b48aea');
 const s=e.d.spr.s||1,hh=e.d.spr.k==='hum'?11*s:e.d.spr.k==='golem'?12*s:e.d.spr.k==='fly'?6*s:9;
 if(e.hp<e.mx||e.d.boss)bar2(e.x,y-hh-4,e.d.boss?28:10,e.hp/e.mx,e.d.boss?'#e04a4a':'#5ad04a')}
const SOLD=[H_({skin:'#e0b48a',body:'#4a6ab0',legs:'#2a3a6a',head:'helm',hc:'#a8adb2',wp:'sword',wc:'#e8eef4',sh:'#c0a040'}),H_({skin:'#e0b48a',body:'#7a8290',legs:'#4a5260',head:'helm',hc:'#c0c8d0',wp:'sword',wc:'#e8eef4',sh:'#4a6ab0'}),H_({skin:'#e0b48a',body:'#a8b0bc',legs:'#6a7280',head:'helm',hc:'#d8dee6',wp:'spear',wc:'#e8eef4',sh:'#4a6ab0'})];
const PAL_SP=[H_({skin:'#e0b48a',body:'#e8e8f0',legs:'#b0b0c0',head:'helm',hc:'#f0c040',wp:'sword',wc:'#ffffff',sh:'#f0c040',cape:'#f0f0f0'}),H_({skin:'#d0a080',body:'#8a2a2a',legs:'#5a3a2a',head:'horns',hc:'#8a2a2a',wp:'axe',wc:'#c0c8d0'})];
function drawTroop(u){const fr=u.mv?Math.floor(u.t*8)%2:0;let spr=u.spr;
 if(!spr){const tw=u.owner;spr=tw.sp>=0?PAL_SP[tw.sp]:SOLD[tw.lv]}
 if(u.hit>0)cx.globalAlpha=.6;drawSpr(spr,u.x,u.y,fr,u.face);cx.globalAlpha=1;
 if(spr.head==='horns'){R(u.x-2,u.y-12,1,1,'#e8e0c8');R(u.x+2,u.y-12,1,1,'#e8e0c8')}
 if(u.hp<u.mx)bar2(u.x,u.y-15,8,u.hp/u.mx,'#5ab0f0');
 if(u.hero){R(u.x-1,u.y-17,3,1,'#ffe066')}}

/* ---------- interface ---------- */
function bar(){if(!G)return;const h=HER[G.hero],u=G.heroU;
 $('rkBar').innerHTML=`<button class="rk-pw rk-hero" data-p="hero"><canvas width="16" height="18" id="rkHeroIc"></canvas><span><b>${esc(h.n)}</b><small id="rkHeroSt"></small></span></button>
 <button class="rk-pw" data-p="reinf"><span class="rk-ic">⚔</span><span><b>Reforços</b><small id="rkCdR"></small></span></button>
 <button class="rk-pw" data-p="fire" ${G.n>=2?'':'disabled'}><span class="rk-ic">☄</span><span><b>Chuva de Fogo</b><small id="rkCdF">${G.n>=2?'':'Nível 3'}</small></span></button>`;
 icon($('rkHeroIc'),h.spr)}
function icon(c,spr,sc){const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);const p=cx;cx=g;drawSpr(spr,c.width/2,c.height-2,0,1);cx=p}
function info(){const el=$('rkInfo');if(!G)return;
 if(G.over){el.innerHTML='<p class="rk-tip">Batalha encerrada.</p>';return}
 const s=G.sel;
 if(!s){el.innerHTML=`<p class="rk-tip">Toque numa base de pedra para construir. Toque numa torre para melhorar ou vender. Toque no herói (ou no botão dele) e depois no mapa para movê-lo. Toque num inimigo para ver detalhes.</p>`;return}
 if(s.type==='spot'){el.innerHTML=`<p class="rk-h">Construir torre</p><div class="rk-grid">${TK.map(k=>{const D=TW[k],lock=UNLT[k]>G.n;return `<button class="rk-opt" data-b="${k}" data-cost="${lock?99999:D.cost}" ${lock?'disabled':''}><span class="rk-ic" style="color:${D.c}">${D.ic}</span><b>${esc(D.n)}</b><em>${lock?'Nível '+(UNLT[k]+1):D.cost+' 🪙'}</em><small>${esc(D.d)}</small></button>`}).join('')}</div>`;ui();return}
 if(s.type==='hero'){const u=G.heroU,h=HER[G.hero];el.innerHTML=`<p class="rk-h">${esc(h.n)} · ${h.cl} · Nível ${u.lvl}</p><p>${esc(h.d)}</p><p>Vida ${Math.round(u.hp)}/${u.mx} · Dano ${Math.round(u.dm[0])}–${Math.round(u.dm[1])}${u.dead?' · Volta em '+Math.ceil(u.rs)+' s':''}</p><p class="rk-tip">Toque no mapa para mover o herói.</p>`;return}
 if(s.type==='enemy'){const e=s.o,d=e.d;el.innerHTML=`<p class="rk-h">${esc(d.n)}${d.boss?' · Chefe':''}</p><p>${esc(d.d)}</p><p>Vida ${Math.max(0,Math.round(e.hp))}/${Math.round(e.mx)} · Armadura ${Math.round((d.ar||0)*100)}% · Resist. mágica ${Math.round((d.mr||0)*100)}% · Tira ${d.lives||1} vida(s)</p>`;return}
 if(s.type==='rally'){el.innerHTML='<p class="rk-h">Ponto de encontro</p><p class="rk-tip">Toque no caminho, dentro do círculo azul, para mover os soldados. Esc cancela.</p>';return}
 const tw=s.o,D=TW[tw.t],st=tst(tw);
 const stats=tw.t==='barr'?`Soldados: vida ${st.hp}, dano ${st.dm[0]}–${st.dm[1]}, armadura ${Math.round(st.ar*100)}%`:tw.t==='temp'?`Lentidão ${Math.round(st.slow*100)}% · Cura ${st.heal}/s${st.buff?' · +30% dano das tropas':''}`:`Dano ${st.dm[0]}–${st.dm[1]} · Alcance ${Math.round(st.r/T*10)/10} · Ataques ${(1/st.f).toFixed(1)}/s`;
 let up;if(tw.lv<2)up=`<button class="rk-btn rk-go" data-a="up" data-cost="${D.up[tw.lv]}">Melhorar (nível ${tw.lv+2}) · ${D.up[tw.lv]} 🪙</button>`;
 else if(tw.sp<0)up=`<p class="rk-tip">Escolha uma especialização:</p><div class="rk-grid">${D.sp.map((p,i)=>`<button class="rk-opt" data-a="sp${i}" data-cost="${p.cost}"><b>${esc(p.n)}</b><em>${p.cost} 🪙</em><small>${esc(p.d)}</small></button>`).join('')}</div>`;
 else up=`<p class="rk-tip">Especialização: <b>${esc(D.sp[tw.sp].n)}</b> (nível máximo)</p>`;
 el.innerHTML=`<p class="rk-h" style="color:${D.c}">${D.ic} ${esc(tw.sp>=0?D.sp[tw.sp].n:D.n)} · Nível ${tw.lv+1}</p><p>${stats}</p><div class="rk-acts">${up}${tw.t==='barr'?'<button class="rk-btn" data-a="rally">Mover soldados</button>':''}<button class="rk-btn" data-a="sell">Vender · ${Math.round(tw.spent*.6)} 🪙</button></div>`;ui()}
function ui(){if(!G)return;$('rkGold').textContent=Math.floor(G.gold);$('rkLives').textContent=G.lives;$('rkWave').textContent=`${G.wave}/${G.W}`;
 const nb=$('rkNext');nb.disabled=G.over||G.q.length>0||G.wave>=G.W;nb.textContent=G.wave===0?'Iniciar batalha':G.en.length?'Chamar onda (+ouro)':'Próxima onda';
 $('rkSpd').textContent=G.spd+'x';$('rkPause').textContent=G.paused?'Continuar':'Pausar';
 const u=G.heroU,hs=$('rkHeroSt');if(hs)hs.textContent=u.dead?`Volta em ${Math.ceil(u.rs)} s`:`Nv ${u.lvl} · ${Math.round(u.hp)}/${u.mx}`;
 const cr=$('rkCdR');if(cr)cr.textContent=G.cd.reinf>0?Math.ceil(G.cd.reinf)+' s':G.arm==='reinf'?'Toque no mapa':'Pronto';
 const cf=$('rkCdF');if(cf&&G.n>=2)cf.textContent=G.cd.fire>0?Math.ceil(G.cd.fire)+' s':G.arm==='fire'?'Toque no mapa':'Pronto';
 $('rkBar').querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',(b.dataset.p==='hero'&&G.sel&&G.sel.type==='hero')||G.arm===b.dataset.p));
 $('rkInfo').querySelectorAll('[data-cost]').forEach(b=>{if(+b.dataset.cost<99999)b.disabled=G.gold<+b.dataset.cost})}
function showMenu(){pause();$('rkGame').hidden=true;const m=$('rkMenu');m.hidden=false;const n=menu.sel=Math.min(menu.sel,sv.u-1);
 const L=level(n),intro=INTRO[n]?EN[INTRO[n]]:null,boss=BOSS[n]?EN[BOSS[n]]:null;
 m.innerHTML=`<div class="rk-title"><h3>Crônicas do Reino</h3><p>Defenda o reino em 30 batalhas por três terras. Construa torres, comande soldados e lidere um herói.</p></div>
 <p class="rk-h">Herói</p><div class="rk-heroes">${Object.entries(HER).map(([k,h])=>{const lock=h.un>=sv.u;return `<button class="rk-hc" data-h="${k}" aria-pressed="${menu.hero===k}" ${lock?'disabled':''}><canvas width="16" height="18" data-ic="${k}"></canvas><span><b>${esc(h.n)}</b><small>${lock?'Libera no nível '+(h.un+1):esc(h.cl+': '+h.d)}</small></span></button>`}).join('')}</div>
 <div class="rk-opt2"><span class="rk-h">Dificuldade</span>${Object.entries(DIF).map(([k,d])=>`<button class="rk-btn" data-d="${k}" aria-pressed="${menu.dif===k}">${d.n}</button>`).join('')}<small>${menu.dif==='vet'?'Inimigos 20% mais fortes e só 12 vidas.':'20 vidas.'}</small></div>
 ${ACTS.map((a,ai)=>`<p class="rk-h">${ai+1}. ${a}</p><div class="rk-lv">${Array.from({length:10},(_,i)=>{const k=ai*10+i,lock=k>=sv.u,s=sv.s[k]||0;return `<button class="rk-l${BOSS[k]?' rk-boss':''}" data-l="${k}" aria-pressed="${k===n}" ${lock?'disabled':''}><b>${k+1}</b><small>${lock?'🔒':'★'.repeat(s)+'☆'.repeat(3-s)}</small></button>`}).join('')}</div>`).join('')}
 <div class="rk-detail"><canvas width="160" height="90" id="rkPrev"></canvas><div><p class="rk-h">${n+1}. ${esc(L.name)}</p><p>${ACTS[L.act]} · ${L.waves} ondas${L.paths.length>1?' · 2 entradas':''}</p>
 ${intro?`<p class="rk-new"><canvas width="16" height="18" id="rkNewIc"></canvas> Novo inimigo: <b>${esc(intro.n)}</b>. ${esc(intro.d)}</p>`:''}${boss?`<p class="rk-new">Chefe: <b>${esc(boss.n)}</b>. ${esc(boss.d)}</p>`:''}
 <button class="rk-btn rk-go" data-go="${n}">Jogar</button></div></div>`;
 m.querySelectorAll('canvas[data-ic]').forEach(c=>icon(c,HER[c.dataset.ic].spr));if(intro)icon($('rkNewIc'),intro.spr);
 const g=$('rkPrev').getContext('2d'),sv2=bgC;buildBg(L);g.imageSmoothingEnabled=false;g.drawImage(bgC,0,0,160,90);bgC=sv2}
function resume(){if(!G||G.over)return;run=true;G.paused=false;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);ui()}
function pause(){if(!run)return;run=false;cancelAnimationFrame(raf);if(G&&!G.over){G.paused=true;ui();draw()}}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!G.paused&&!G.over){let s=dt*G.spd;while(s>0&&!G.over){const h=Math.min(.033,s);step(h);s-=h}}
 if(G.over)return;draw();uiT-=dt;if(uiT<=0){ui();if(G.sel&&(G.sel.type==='hero'||G.sel.type==='enemy')){if(G.sel.type==='enemy'&&G.sel.o.dead)G.sel=null;info()}uiT=.2}if(run)raf=requestAnimationFrame(loop)}

/* ---------- eventos ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
cv.addEventListener('pointermove',e=>{mouse=pos(e);if(G&&!run&&!G.over)draw()});
cv.addEventListener('pointerleave',()=>{mouse=null});
cv.addEventListener('pointerdown',e=>{if(!G||G.over)return;const[x,y]=pos(e);mouse=[x,y];
 if(G.arm){power(G.arm,x,y);if(!run)draw();return}
 if(G.sel&&G.sel.type==='rally'){const tw=G.sel.o;if(onPath(x,y)&&Math.hypot(x-tw.x,y-tw.y)<=tst(tw).r){tw.rally=[x,y];barrSync(tw);tw.troops.forEach(u=>{if(u.tgt&&u.tgt.blk===u)u.tgt.blk=null;u.tgt=null});G.fx.push({k:'mark',x,y,t:0,life:.6})}G.sel={type:'tw',o:tw};info();if(!run)draw();return}
 if(G.sel&&G.sel.type==='hero'){const h=G.heroU;if(!h.dead&&Math.hypot(x-h.x,y-h.y+5)>7){heroMove(x,y);if(!run)draw();return}}
 const sp=G.L.spots.find(s=>Math.abs(s.x-x)<10&&y>s.y-22&&y<s.y+7);
 const h=G.heroU;
 if(!h.dead&&Math.hypot(x-h.x,y-(h.y-5))<7)G.sel={type:'hero'};
 else if(sp)G.sel=sp.tw?{type:'tw',o:sp.tw}:{type:'spot',o:sp};
 else{const en=G.en.find(o=>Math.hypot(o.x-x,(o.y-(o.d.fly?14:5))-y)<(o.d.boss?14:7));G.sel=en?{type:'enemy',o:en}:null}
 info();ui();if(!run)draw()});
$('rkInfo').onclick=e=>{const b=e.target.closest('button');if(!b||!G||G.over||!G.sel)return;
 if(b.dataset.b&&G.sel.type==='spot'){build(G.sel.o,b.dataset.b);if(!run)draw();return}
 const tw=G.sel.o,D=tw&&TW[tw.t],a=b.dataset.a;if(!a)return;
 if(a==='up'){const c=D.up[tw.lv];if(G.gold<c)return;G.gold-=c;tw.spent+=c;tw.lv++}
 else if(a.startsWith('sp')){const i=+a[2],c=D.sp[i].cost;if(G.gold<c)return;G.gold-=c;tw.spent+=c;tw.sp=i}
 else if(a==='sell')return sell(tw);
 else if(a==='rally'){G.sel={type:'rally',o:tw};info();if(!run)draw();return}
 if(tw.t==='barr')barrSync(tw);G.fx.push({k:'dust',x:tw.x,y:tw.y,t:0,life:.5});info();ui();if(!run)draw()};
$('rkBar').onclick=e=>{const b=e.target.closest('button');if(!b||!G||G.over)return;const p=b.dataset.p;
 if(p==='hero'){G.arm=null;G.sel=G.sel&&G.sel.type==='hero'?null:{type:'hero'}}
 else if(p==='reinf'&&G.cd.reinf<=0){G.arm=G.arm==='reinf'?null:'reinf';G.sel=null}
 else if(p==='fire'&&G.cd.fire<=0&&G.n>=2){G.arm=G.arm==='fire'?null:'fire';G.sel=null}
 info();ui();if(!run)draw()};
$('rkNext').onclick=()=>{nextWave();if(G&&G.paused)resume()};
$('rkSpd').onclick=()=>{if(G){G.spd=G.spd%3+1;ui()}};
$('rkPause').onclick=()=>{if(!G||G.over)return;if(G.paused)resume();else pause()};
$('rkBack').onclick=showMenu;
$('rkRes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.dataset.r;if(r==='next'){menu.sel=G.n+1;start(G.n+1)}else if(r==='again')start(G.n);else showMenu()};
$('rkMenu').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.h){menu.hero=b.dataset.h;showMenu()}else if(b.dataset.d){menu.dif=b.dataset.d;showMenu()}else if(b.dataset.l){menu.sel=+b.dataset.l;showMenu()}else if(b.dataset.go)start(+b.dataset.go)};
addEventListener('keydown',e=>{const p=$('mg-rk');if(!p||p.hidden||!G||G.over||$('rkGame').hidden)return;if(e.target.closest&&e.target.closest('input,select,textarea'))return;
 if(e.code==='Space'){e.preventDefault();$('rkNext').click()}else if(e.key==='Escape'){G.sel=null;G.arm=null;info();ui();if(!run)draw()}else if(e.key==='p'||e.key==='P')$('rkPause').click()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
{const c=$('rkCardArt');if(c){const g=c.getContext('2d'),b=bgC,pv=cx;buildBg(level(0));g.imageSmoothingEnabled=false;g.drawImage(bgC,40,10,160,90,0,0,160,90);bgC=b;cx=g;
 drawSpr(HER.aldo.spr,70,62,0,1);drawSpr(SOLD[0],84,60,1,1);drawSpr(EN.gob.spr,100,58,0,-1);drawSpr(EN.orc.spr,112,62,1,-1);drawSpr(EN.morc.spr,60,24,0,1);cx=pv}}
showMenu();
window.Reino={pause};
})();
