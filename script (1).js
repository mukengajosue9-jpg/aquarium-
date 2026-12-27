const HASH="683cc998221342ef46c24c8a885f26c33658b9ad0ea5e981e8af07fa56e53053",$=i=>document.getElementById(i),x=$("c").getContext("2d");
let done={},unlocked={},G="fish";
const key=n=>G=="fish"?n:G+n,GAMES={fish:["Aquarium","Suis les poissons roses, puis touche-les."],cups:["Gobelets","Suis le gobelet qui cache la bille."],cards:["Cartes","Suis l’as de cœur."],lamps:["Lumières","Retiens l’ordre des lumières. Aux niveaux 10, 20, 30… répète à l’envers."]};try{done=JSON.parse(localStorage.getItem("luc")||"{}")}catch(e){}
const NAMES=["Eau calme","Tourbillon","Nuage d’encre","Algues","Courants","Minuscules","Faux éclats","Monde à l'envers","Demi-tours","Tempête"];
function cfg(n){const k=(n-1)%10,d=Math.floor((n-1)/10),m=new Set();
 if(k==9){m.add(1);m.add(2+d%7)}else if(k){m.add(k)}
 if(d>2&&k)m.add(1+(k+d)%8);if(d>6)m.add(1+(k+d*3)%8);
 if(n==100)for(let i=1;i<9;i++)m.add(i);
 return{n,m,name:n==100?"Les abysses":NAMES[k],count:15+Math.floor(n/20),t:n==100?5:1+Math.floor((n-1)/25),speed:66+n*1.5,time:6+n*.07}}
let AC,mute=false;try{mute=localStorage.getItem("mute")=="1"}catch(e){}
function beep(f,d=.12,at=0){if(mute)return;try{AC=AC||new AudioContext();AC.resume();const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+at;o.frequency.value=f;g.gain.setValueAtTime(.15,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+d)}catch(e){}}
let music=true,step=0;try{music=localStorage.getItem("music")!="0"}catch(e){}
const TUNE=[262,330,392,440,392,330,294,0,349,440,523,440,392,330,294,0];
function note(){if(!music||!AC||document.hidden)return;const f=TUNE[step++%TUNE.length];if(!f)return;const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime;o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.04,s);g.gain.exponentialRampToValueAtTime(.001,s+.5);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+.5)}
function musicLabel(){$("music").textContent=music?"🎵 Musique activée":"🎵 Musique coupée"}
function label(){$("mute").textContent=mute?"🔇 Son coupé":"🔊 Son activé"}
function show(id){for(const s of["home","menu","lock","game"])$(s).hidden=s!=id}
function menu(){L=null;show("menu");[$("title").textContent,$("rule").textContent]=GAMES[G];$("rule").textContent+=` Réussis : ${[...Array(100)].filter((_,i)=>done[key(i+1)]).length}/100.`;const g=$("grid");g.innerHTML="";
 for(let n=1;n<=100;n++){const b=document.createElement("button");b.textContent=n==100&&!unlocked[G]?"🔒100":n;
  if(done[key(n)])b.className="done";b.disabled=n<100&&n>1&&!done[key(n-1)];
  b.onclick=()=>n==100&&!unlocked[G]?show("lock"):start(n);g.append(b)}}
$("open").onclick=async()=>{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode($("code").value.trim().toUpperCase()));
 if([...new Uint8Array(h)].map(v=>v.toString(16).padStart(2,"0")).join("")==HASH){unlocked[G]=true;$("code").value="";$("err").textContent="";start(100)}
 else $("err").textContent="Code incorrect. Vérifie les lettres et les chiffres."};
let L,B,phase,t,last,picked,R;
function start(n){if(G!="fish")return other(n);L=cfg(n);show("game");R=L.m.has(5)?9:13;B=[];
 for(let i=0;i<L.count;i++){let p,j=0;do{p={x:30+Math.random()*300,y:30+Math.random()*380}}while(j++<200&&B.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<40));
  p.a=Math.random()*7;p.target=i<L.t;B.push(p)}
 phase="show";t=0;picked=0;$("act").hidden=true;
 $("info").textContent=`Niveau ${n} : ${L.name}. ${L.t} à suivre.`;$("msg").textContent="Mémorise les poissons roses."}
function move(dt){const m=L.m;let v=L.speed*(m.has(4)&&t%2>1.3?2:1);
 for(const b of B){b.a+=(Math.random()-.5)*dt*4;
  if(m.has(8)&&Math.floor(t/2.2)!=Math.floor((t-dt)/2.2))b.a+=Math.PI;
  b.x+=Math.cos(b.a)*v*dt;b.y+=Math.sin(b.a)*v*dt;
  if(m.has(1)){const r=dt*.5*Math.sin(t*.7),X=b.x-180,Y=b.y-220;b.x=180+X*Math.cos(r)-Y*Math.sin(r);b.y=220+X*Math.sin(r)+Y*Math.cos(r)}
  if(b.x<R||b.x>360-R){b.a=Math.PI-b.a;b.x=Math.max(R,Math.min(360-R,b.x))}
  if(b.y<R||b.y>440-R){b.a=-b.a;b.y=Math.max(R,Math.min(440-R,b.y))}}}
function draw(){x.clearRect(0,0,360,440);x.save();
 if(phase=="move"&&L.m.has(7)){const p=t/L.time;x.translate(180,220);const s=1-.37*Math.min(1,Math.sin(Math.PI*p)*3);x.rotate(Math.PI*2*p);x.scale(s,s);x.translate(-180,-220);x.strokeStyle="#35586b";x.strokeRect(0,0,360,440)}
 B.forEach((b,i)=>{let c="#ff9f45";
  if(phase=="show"&&b.target||phase=="end"&&b.target||b.sel)c="#ff4fa3";
  else if(phase=="move"&&L.m.has(6)&&Math.sin(t*5+i*2.4)>.93)c="#ff4fa3";
  x.save();x.translate(b.x,b.y);x.rotate(b.a);if(Math.cos(b.a)<0)x.scale(1,-1);x.scale(R/13,R/13);
   x.fillStyle=c;x.beginPath();x.ellipse(2,0,14,9,0,0,7);x.moveTo(-9,0);x.lineTo(-20,-9);x.lineTo(-20,9);x.fill();
   x.fillStyle="#fff";x.beginPath();x.arc(9,-2,3,0,7);x.fill();x.fillStyle="#000";x.beginPath();x.arc(10,-2,1.5,0,7);x.fill();x.restore()});
 x.shadowBlur=0;
 if(phase=="move"){if(L.m.has(3)){x.fillStyle="#24453a";x.fillRect(0,130,360,34);x.fillRect(0,290,360,34)}
  if(L.m.has(2)&&t%2.4>2){x.fillStyle="#000";x.fillRect(-90,-90,540,620)}}
 x.restore()}
function end(win){phase="end";const a=$("act");a.hidden=false;(win?[523,659,784]:[220,160]).forEach((f,i)=>beep(f,.18,.1+i*.13));
 if(win){done[key(L.n)]=1;try{localStorage.setItem("luc",JSON.stringify(done))}catch(e){}}
 $("msg").textContent=win?(L.n==100?"Incroyable, tu as vaincu les 100 niveaux !":"Bravo, niveau réussi !"):G=="fish"?"Raté. Les bons poissons sont en rose.":"Raté !";
 const next=win&&L.n<99;a.textContent=next?"Niveau suivant":win?"Voir les niveaux":"Réessayer";
 const n=L.n;a.onclick=()=>next?start(n+1):win?menu():start(n)}
$("c").onpointerdown=e=>{if(phase!="pick")return;const r=$("c").getBoundingClientRect(),px=(e.clientX-r.left)*360/r.width,py=(e.clientY-r.top)*440/r.height;
 if(G!="fish")return tap(px,py);
 let best,d=R+14;for(const b of B){const q=Math.hypot(b.x-px,b.y-py);if(q<d&&!b.sel){d=q;best=b}}
 if(!best)return;if(!best.target)return end(false);best.sel=true;beep(700);if(++picked==L.t)end(true)};
function loop(now){const dt=Math.min(.033,(now-(last||now))/1000);last=now;
 if(L&&G!="fish"){t+=dt;play()}else if(L){t+=dt;if(phase=="show"&&t>2.2){phase="move";t=0;$("msg").textContent="Suis-les…"}
  else if(phase=="move"){move(dt);if(t>L.time){phase="pick";$("msg").textContent="Touche les poissons marqués."}}
  draw()}requestAnimationFrame(loop)}
let S;
function other(n){show("game");phase="show";t=0;$("act").hidden=true;L={n};
 if(G=="lamps"){S={seq:Array.from({length:3+Math.floor(n/8)},()=>Math.floor(Math.random()*9)),d:.75-n*.0045,i:0,rev:n%10==0,hit:-1};
  $("info").textContent=`Niveau ${n} : ${S.seq.length} lumières${S.rev?", à l’envers":""}`;$("msg").textContent="Regarde bien.";return}
 const k=n<25?3:n<60?4:n<90?5:6,at=Math.floor(Math.random()*k);
 S={k,at,pos:[...Array(k).keys()],left:4+Math.floor(n/3),d:Math.max(.17,.65-n*.005),a:[],pick:-1};
 $("info").textContent=`Niveau ${n} : ${k} ${G=="cups"?"gobelets":"cartes"}, ${S.left} échanges`;$("msg").textContent="Regarde bien où il est."}
function pair(){const free=[...Array(S.k).keys()],take=()=>free.splice(Math.floor(Math.random()*free.length),1)[0];
 S.a=[[take(),take()]];if(S.k>3&&L.n%3==0)S.a.push([take(),take()])}
function play(){x.clearRect(0,0,360,440);
 if(G=="lamps"){let on=-1;
  if(phase=="show"){const u=(t-1)/S.d,i=Math.floor(u);if(u>=0&&u%1<.7&&i<S.seq.length)on=S.seq[i];if(on>=0&&S.last!==i){S.last=i;beep(300+on*60)}if(i>=S.seq.length){phase="pick";$("msg").textContent=S.rev?"Répète à l’envers.":"À toi."}}
  else if(phase=="pick"&&t<S.until)on=S.hit;
  for(let i=0;i<9;i++){x.fillStyle=i==on?"#d6ff5c":"#1d5272";x.fillRect(20+i%3*110,60+Math.floor(i/3)*110,100,100)}return}
 if(phase=="show"&&t>1.8){phase="move";t=0;pair();$("msg").textContent="Suis-le…"}
 if(phase=="move"&&t>=S.d){for(const[i,j]of S.a){S.pos=S.pos.map(q=>q==i?j:q==j?i:q)}t=0;beep(180,.05);if(--S.left)pair();else{phase="pick";S.a=[];$("msg").textContent="Où est-il ?"}}
 const w=360/S.k;S.pos.forEach((q,id)=>{let X=(q+.5)*w,Y=220;
  if(phase=="move")for(const[i,j]of S.a)if(q==i||q==j){const u=t/S.d,o=q==i?j:i;X+=(o-q)*w*u;Y+=Math.sin(Math.PI*u)*(q==i?-70:70)}
  const open=phase=="show"||phase=="end",has=id==S.at,W=w*.8;
  if(G=="cups"){const up=open&&(has||id==S.pick)?-70:0;if(has&&open){x.fillStyle="#ff4fa3";x.beginPath();x.arc(X,Y+28,W*.22,0,7);x.fill()}
   x.fillStyle="#ff9f45";x.beginPath();x.moveTo(X-W/2,Y+40+up);x.lineTo(X-W/3,Y-40+up);x.lineTo(X+W/3,Y-40+up);x.lineTo(X+W/2,Y+40+up);x.fill()}
  else{const face=open&&(has||id==S.pick);x.fillStyle=face?"#fff":"#b8324f";x.fillRect(X-W/2,Y-55,W,110);x.fillStyle=face?(has?"#d11":"#111"):"#ffd9df";x.font=W*.55+"px serif";x.textAlign="center";x.fillText(face?(has?"A♥":"K♠"):"✦",X,Y+10)}})}
function tap(px,py){if(G=="lamps"){const c=Math.floor((px-15)/110),r=Math.floor((py-55)/110);if(c<0||c>2||r<0||r>2)return;const v=r*3+c,l=S.seq.length;S.hit=v;S.until=t+.25;beep(300+v*60);
  if(v!=S.seq[S.rev?l-1-S.i:S.i])return end(false);if(++S.i==l)end(true);return}
 if(py<140||py>300)return;const q=Math.floor(px/(360/S.k));S.pick=S.pos.indexOf(q);if(S.pick>=0)end(S.pick==S.at)}
document.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{G=b.dataset.g;menu()});$("mute").onclick=()=>{mute=!mute;try{localStorage.setItem("mute",mute?"1":"0")}catch(e){}label();beep(600)};label();
$("music").onclick=()=>{music=!music;try{localStorage.setItem("music",music?"1":"0")}catch(e){}musicLabel()};musicLabel();
document.onpointerdown=()=>{try{AC=AC||new AudioContext();AC.resume()}catch(e){}};setInterval(note,420);
$("home2").onclick=()=>{show("home")};
document.querySelectorAll(".back").forEach(b=>b.onclick=menu);show("home");requestAnimationFrame(loop);
