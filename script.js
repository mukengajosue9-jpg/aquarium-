const HASH="683cc998221342ef46c24c8a885f26c33658b9ad0ea5e981e8af07fa56e53053",$=i=>document.getElementById(i),x=$("c").getContext("2d");
let done={},unlocked=false;try{done=JSON.parse(localStorage.getItem("luc")||"{}")}catch(e){}
const NAMES=["Eau calme","Tourbillon","Nuage d’encre","Algues","Courants","Minuscules","Faux éclats","Monde à l'envers","Demi-tours","Tempête"];
function cfg(n){const k=(n-1)%10,d=Math.floor((n-1)/10),m=new Set();
 if(k==9){m.add(1);m.add(2+d%7)}else if(k){m.add(k)}
 if(d>2&&k)m.add(1+(k+d)%8);if(d>6)m.add(1+(k+d*3)%8);
 if(n==100)for(let i=1;i<9;i++)m.add(i);
 return{n,m,name:n==100?"Les abysses":NAMES[k],count:15+Math.floor(n/20),t:n==100?5:1+Math.floor((n-1)/25),speed:66+n*1.5,time:6+n*.07}}
function show(id){for(const s of["menu","lock","game"])$(s).hidden=s!=id}
function menu(){L=null;show("menu");const g=$("grid");g.innerHTML="";
 for(let n=1;n<=100;n++){const b=document.createElement("button");b.textContent=n==100&&!unlocked?"🔒100":n;
  if(done[n])b.className="done";b.disabled=n<100&&n>1&&!done[n-1];
  b.onclick=()=>n==100&&!unlocked?show("lock"):start(n);g.append(b)}}
$("open").onclick=async()=>{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode($("code").value.trim().toUpperCase()));
 if([...new Uint8Array(h)].map(v=>v.toString(16).padStart(2,"0")).join("")==HASH){unlocked=true;$("code").value="";$("err").textContent="";start(100)}
 else $("err").textContent="Code incorrect. Vérifie les lettres et les chiffres."};
let L,B,phase,t,last,picked,R;
function start(n){L=cfg(n);show("game");R=L.m.has(5)?9:13;B=[];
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
function end(win){phase="end";const a=$("act");a.hidden=false;
 if(win){done[L.n]=1;try{localStorage.setItem("luc",JSON.stringify(done))}catch(e){}}
 $("msg").textContent=win?(L.n==100?"Incroyable, tu as vaincu les 100 niveaux !":"Bravo, niveau réussi !"):"Raté. Les bons poissons sont en rose.";
 const next=win&&L.n<99;a.textContent=next?"Niveau suivant":win?"Voir les niveaux":"Réessayer";
 const n=L.n;a.onclick=()=>next?start(n+1):win?menu():start(n)}
$("c").onpointerdown=e=>{if(phase!="pick")return;const r=$("c").getBoundingClientRect(),px=(e.clientX-r.left)*360/r.width,py=(e.clientY-r.top)*440/r.height;
 let best,d=R+14;for(const b of B){const q=Math.hypot(b.x-px,b.y-py);if(q<d&&!b.sel){d=q;best=b}}
 if(!best)return;if(!best.target)return end(false);best.sel=true;if(++picked==L.t)end(true)};
function loop(now){const dt=Math.min(.033,(now-(last||now))/1000);last=now;
 if(L){t+=dt;if(phase=="show"&&t>2.2){phase="move";t=0;$("msg").textContent="Suis-les…"}
  else if(phase=="move"){move(dt);if(t>L.time){phase="pick";$("msg").textContent="Touche les poissons marqués."}}
  draw()}requestAnimationFrame(loop)}
document.querySelectorAll(".back").forEach(b=>b.onclick=menu);menu();requestAnimationFrame(loop);
