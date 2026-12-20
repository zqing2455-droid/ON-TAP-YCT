"use strict";
/* ÔN TẬP YCT — Vòng xoay khủng long (trò chơi trên lớp, cô điều khiển).
   Trang #/vong-xoay. Câu hỏi lấy từ data/yct1/bai1..bai5.json: từ, cụm từ, câu bài khoá, số đếm (chỉ chữ Hán + phiên âm).
   Xoay vòng → ô dừng lại hiện to trên thẻ → con đọc / trả lời → cô bấm "Đúng rồi" → khủng long mẹ đẻ một quả trứng
   → cô bấm vào trứng để gõ vỡ (2 lần) → khủng long con nở ra, chạy về chuồng của đội.
   Dùng các hàm chung của app.js: go, crumb, shell, esc, speak, shuffle, $, MAN. */
(function(){
const LEVEL="yct1", BAI=[1,2,3,4,5], SO_O=8;
const DOI=[{t:"Đội Xanh",m:"#5FB8E6",d:"#2F8FC4"},{t:"Đội Hồng",m:"#FF9EB5",d:"#E0607F"},{t:"Đội Vàng",m:"#F7C84B",d:"#D9A000"}];
const MAU_CON=["#8BD47A","#F9A8C9","#7CC7F0","#FFD166","#C3A6F2","#FFB380"];
const MAU_O=["#FFD166","#8BD47A","#7CC7F0","#F9A8C9","#C3A6F2","#FFB380","#A8E6CF","#FF8B94"];
const LOAI={tu:"Từ · cụm từ",cau:"Câu",so:"Số đếm"};
let KHO=null;                                   // {tu:[{h,p,bai}], cau:[...], so:[...]}
let G=null;                                     // ván đang chơi

/* ---------- hình vẽ ---------- */
function dinoMe(){
 return '<svg class="dino-me" viewBox="0 0 220 180" aria-hidden="true">'+
  '<ellipse cx="128" cy="166" rx="70" ry="9" fill="rgba(0,0,0,.08)"/>'+
  '<path d="M196 118 q26 -8 20 -30 q-18 10 -34 14z" fill="#6BBF59"/>'+                      // đuôi
  '<ellipse cx="120" cy="112" rx="62" ry="48" fill="#6BBF59"/>'+                              // thân
  '<ellipse cx="112" cy="124" rx="40" ry="30" fill="#BDE9A4"/>'+                              // bụng
  [[70,70],[92,56],[116,50],[140,56]].map(([x,y])=>'<path d="M'+(x-10)+' '+(y+14)+' L'+x+' '+(y-6)+' L'+(x+10)+' '+(y+14)+'z" fill="#3E8E41"/>').join("")+ // gai
  '<rect x="78" y="146" width="22" height="26" rx="10" fill="#6BBF59"/><rect x="128" y="146" width="22" height="26" rx="10" fill="#6BBF59"/>'+ // chân
  '<g class="dau"><circle cx="58" cy="78" r="36" fill="#6BBF59"/>'+                           // đầu
  '<ellipse cx="34" cy="90" rx="18" ry="12" fill="#BDE9A4"/>'+                                // mõm
  '<circle cx="62" cy="68" r="11" fill="#fff"/><circle cx="64" cy="70" r="6" fill="#2F3A4A"/><circle cx="66" cy="67" r="2.2" fill="#fff"/>'+
  '<circle cx="38" cy="74" r="9" fill="#fff"/><circle cx="39" cy="76" r="5" fill="#2F3A4A"/><circle cx="41" cy="74" r="1.8" fill="#fff"/>'+
  '<path d="M26 96 q10 8 22 2" stroke="#2F3A4A" stroke-width="2.5" fill="none" stroke-linecap="round"/>'+      // miệng
  '<circle cx="72" cy="88" r="6" fill="#F9A8C9" opacity=".8"/><circle cx="26" cy="84" r="2" fill="#2F3A4A"/>'+   // má, mũi
  '<path d="M44 48 q6 -14 14 -4" stroke="#3E8E41" stroke-width="4" fill="none" stroke-linecap="round"/></g>'+   // chỏm
  '</svg>';
}
function dinoCon(mau,cls){
 const dam=tim(mau,-40);
 return '<svg class="dino-con '+(cls||"")+'" viewBox="0 0 100 90" aria-hidden="true">'+
  '<path d="M84 60 q16 -4 12 -18 q-10 6 -20 8z" fill="'+mau+'"/>'+
  '<ellipse cx="54" cy="58" rx="30" ry="24" fill="'+mau+'"/><ellipse cx="50" cy="64" rx="18" ry="13" fill="rgba(255,255,255,.55)"/>'+
  [[36,36],[50,30],[64,33]].map(([x,y])=>'<path d="M'+(x-6)+' '+(y+9)+' L'+x+' '+(y-4)+' L'+(x+6)+' '+(y+9)+'z" fill="'+dam+'"/>').join("")+
  '<rect x="34" y="74" width="12" height="14" rx="6" fill="'+mau+'"/><rect x="58" y="74" width="12" height="14" rx="6" fill="'+mau+'"/>'+
  '<circle cx="28" cy="40" r="20" fill="'+mau+'"/><ellipse cx="14" cy="47" rx="10" ry="7" fill="rgba(255,255,255,.55)"/>'+
  '<circle cx="31" cy="35" r="7" fill="#fff"/><circle cx="32" cy="36" r="4" fill="#2F3A4A"/><circle cx="33.5" cy="34.5" r="1.4" fill="#fff"/>'+
  '<circle cx="16" cy="39" r="5.5" fill="#fff"/><circle cx="17" cy="40" r="3.2" fill="#2F3A4A"/><circle cx="18" cy="38.8" r="1.1" fill="#fff"/>'+
  '<path d="M10 51 q6 5 13 1" stroke="#2F3A4A" stroke-width="2" fill="none" stroke-linecap="round"/>'+
  '<circle cx="38" cy="46" r="3.5" fill="#F9A8C9" opacity=".8"/>'+
  '<path d="M20 22 q4 -9 10 -3" stroke="'+dam+'" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
}
function trung(tt,mau){                           // tt: 0 nguyên · 1 nứt · 2 nở
 const vo='<ellipse cx="60" cy="70" rx="42" ry="54" fill="#FFF6DF" stroke="#E8D6AE" stroke-width="3"/>'+
  [[44,40,7],[76,52,5],[52,92,6],[78,96,4],[60,66,4]].map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#CFE8B8"/>').join("");
 if(tt===0)return '<svg class="trung t0" viewBox="0 0 120 130" aria-hidden="true">'+vo+'</svg>';
 if(tt===1)return '<svg class="trung t1" viewBox="0 0 120 130" aria-hidden="true">'+vo+
  '<path d="M38 60 l10 8 l-6 10 l12 6 l-4 12 l14 4" stroke="#8C7A55" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+
  '<path d="M80 44 l-8 9 l9 7 l-6 9" stroke="#8C7A55" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 return '<div class="trung t2"><svg viewBox="0 0 120 130" aria-hidden="true">'+
  '<path d="M18 78 l14 -10 l12 10 l14 -10 l14 10 l12 -10 l14 10 v22 q0 24 -40 24 q-40 0 -40 -24z" fill="#FFF6DF" stroke="#E8D6AE" stroke-width="3" stroke-linejoin="round"/>'+
  '<circle cx="44" cy="100" r="5" fill="#CFE8B8"/><circle cx="78" cy="106" r="4" fill="#CFE8B8"/></svg>'+
  '<div class="no-vo"><svg viewBox="0 0 120 130" aria-hidden="true"><path d="M22 60 q0 -44 38 -44 q38 0 38 44 l-12 8 l-14 -10 l-12 10 l-14 -10 l-12 10 l-12 -8z" fill="#FFF6DF" stroke="#E8D6AE" stroke-width="3" stroke-linejoin="round"/><circle cx="48" cy="34" r="6" fill="#CFE8B8"/><circle cx="74" cy="46" r="4" fill="#CFE8B8"/></svg></div>'+
  dinoCon(mau,"no")+'</div>';
}
function tim(hex,d){const n=parseInt(hex.slice(1),16);const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,v+d)));return "#"+c.map(v=>v.toString(16).padStart(2,"0")).join("");}

/* ---------- tiếng động nhỏ ---------- */
let AC=null;
function am(kieu){
 try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
  const seq=kieu==="tick"?[[1200,.03,.02]]:kieu==="nut"?[[180,.08,.06],[140,.08,.05]]:kieu==="no"?[[520,.1,.08],[780,.1,.1],[1040,.18,.1]]:[[660,.12,.08],[880,.2,.08]];
  seq.forEach(([f,dur,vol],k)=>{const o=AC.createOscillator(),v=AC.createGain();o.type=kieu==="nut"?"square":"sine";o.frequency.value=f;
   const s=t+k*dur;v.gain.setValueAtTime(.0001,s);v.gain.exponentialRampToValueAtTime(vol,s+.01);v.gain.exponentialRampToValueAtTime(.0001,s+dur);
   o.connect(v);v.connect(AC.destination);o.start(s);o.stop(s+dur+.02);});}catch(e){}
}

/* ---------- dữ liệu ---------- */
async function napKho(){
 if(KHO)return KHO;
 const kho={tu:[],cau:[],so:[]},co={};
 const them=(loai,h,p,bai)=>{h=String(h).trim();if(!h||co[h])return;co[h]=1;kho[loai].push({h,p:String(p||"").trim(),bai});};
 for(const n of BAI){
  const r=await fetch("data/"+LEVEL+"/bai"+n+".json",{cache:"no-cache"});if(!r.ok)continue;
  const d=await r.json();
  (d.words||[]).forEach(w=>them("tu",w.h,w.p,n));
  (d.phrases||[]).forEach(w=>them("tu",w.h,w.p,n));
  (d.sentences||[]).forEach(s=>them("cau",s.h,s.p,n));
  (d.numbers||[]).forEach(x=>them("so",x[0],x[1],n));
 }
 return KHO=kho;
}

/* ---------- màn chọn ---------- */
let CHON={bai:[1,2,3,4,5],loai:["tu","cau"],doi:2};
function view(){
 G=null;
 shell(crumb([["Trang chủ","/"],["Vòng xoay khủng long",null]])+'<div class="card">Đang tải từ của bài 1–5…</div>');
 napKho().then(()=>{
  const dem=l=>KHO[l].filter(x=>CHON.bai.indexOf(x.bai)>=0).length;
  shell(crumb([["Trang chủ","/"],["Vòng xoay khủng long",null]])+
   '<div class="card vx-intro"><h2>🦕 Vòng xoay khủng long</h2>'+
   '<p class="lead">Trò chơi trên lớp: cô xoay vòng, con đọc to và trả lời. Đúng thì khủng long mẹ đẻ một quả trứng, cô gõ vỡ trứng là khủng long con nở ra!</p>'+
   '<div class="vx-chon"><div class="lab">Lấy từ bài</div><div class="row" id="vxBai">'+BAI.map(n=>'<button class="chip'+(CHON.bai.indexOf(n)>=0?' on':'')+'" data-n="'+n+'">Bài '+n+'</button>').join("")+'</div>'+
   '<div class="lab">Loại câu hỏi</div><div class="row" id="vxLoai">'+Object.keys(LOAI).map(l=>'<button class="chip'+(CHON.loai.indexOf(l)>=0?' on':'')+'" data-l="'+l+'">'+LOAI[l]+' <small id="dem-'+l+'">'+dem(l)+'</small></button>').join("")+'</div>'+
   '<div class="lab">Số đội</div><div class="row" id="vxDoi">'+[1,2,3].map(n=>'<button class="chip'+(CHON.doi===n?' on':'')+'" data-d="'+n+'">'+n+' đội</button>').join("")+'</div></div>'+
   '<div class="row"><button class="btn-main" id="vxStart">🎡 Bắt đầu chơi</button><button class="btn-ghost" onclick="go(\'/\')">Về trang chủ</button></div></div>');
  const capNhat=()=>Object.keys(LOAI).forEach(l=>{const e=$("dem-"+l);if(e)e.textContent=dem(l);});
  document.querySelectorAll("#vxBai .chip").forEach(b=>b.onclick=()=>{const n=+b.dataset.n;const i=CHON.bai.indexOf(n);if(i>=0){if(CHON.bai.length>1)CHON.bai.splice(i,1);}else CHON.bai.push(n);b.classList.toggle("on",CHON.bai.indexOf(n)>=0);capNhat();});
  document.querySelectorAll("#vxLoai .chip").forEach(b=>b.onclick=()=>{const l=b.dataset.l;const i=CHON.loai.indexOf(l);if(i>=0){if(CHON.loai.length>1)CHON.loai.splice(i,1);}else CHON.loai.push(l);b.classList.toggle("on",CHON.loai.indexOf(l)>=0);});
  document.querySelectorAll("#vxDoi .chip").forEach(b=>b.onclick=()=>{CHON.doi=+b.dataset.d;document.querySelectorAll("#vxDoi .chip").forEach(x=>x.classList.toggle("on",+x.dataset.d===CHON.doi));});
  $("vxStart").onclick=batDau;
 }).catch(()=>shell(crumb([["Trang chủ","/"],["Vòng xoay khủng long",null]])+'<div class="card"><h2>Chưa tải được dữ liệu bài</h2><div class="warn">Hãy mở trang qua đường link web (GitHub Pages).</div></div>'));
}

/* ---------- ván chơi ---------- */
function batDau(){
 const pool=[];Object.keys(LOAI).forEach(l=>{if(CHON.loai.indexOf(l)>=0)KHO[l].forEach(x=>{if(CHON.bai.indexOf(x.bai)>=0)pool.push(Object.assign({loai:l},x));});});
 if(pool.length<SO_O){alert("Bộ này mới có "+pool.length+" mục, cô chọn thêm bài hoặc loại câu hỏi nhé.");return;}
 const g=G={pool,con:shuffle(pool),o:[],goc:0,quay:false,hien:null,luot:0,doi:[],doiHien:0,trung:[],mau:0,soDoi:CHON.doi};
 for(let k=0;k<g.soDoi;k++)g.doi.push({con:[]});
 for(let k=0;k<SO_O;k++)g.o.push(lay(g));
 shell(crumb([["Trang chủ","/"],["Vòng xoay khủng long",null]])+
  '<div class="vx-ban">'+
   '<div class="card vx-trai"><div class="vx-doi" id="vxDoiBox"></div>'+
    '<div class="vx-wheel-wrap"><div class="vx-kim"></div><div class="vx-wheel" id="vxWheel"></div>'+
    '<button class="vx-hub" id="vxHub">XOAY</button></div>'+
    '<p class="vx-note" id="vxNote">Bấm <b>XOAY</b> giữa vòng. Mỗi lượt một đội trả lời.</p></div>'+
   '<div class="vx-phai"><div class="card vx-the" id="vxThe"><div class="vx-cho">🎡 Xoay vòng để lấy câu hỏi đầu tiên nhé!</div></div>'+
    '<div class="card vx-to"><div class="vx-canh"><div class="vx-nen"></div><div class="vx-me" id="vxMe">'+dinoMe()+'</div>'+
     '<div class="vx-trung-box" id="vxTrung"></div></div>'+
    '<p class="vx-note" id="vxNoteTrung">Trả lời đúng, khủng long mẹ sẽ đẻ trứng ở đây. Cô bấm vào trứng để gõ vỡ.</p></div></div>'+
  '</div>'+
  '<div class="card"><div class="row"><button class="btn-ghost pybtn" onclick="togglePY()"></button>'+
   '<button class="btn-ghost" onclick="VongXoay.lai()">Chơi ván mới</button><button class="btn-ghost" onclick="go(\'/\')">Về trang chủ</button></div></div>');
 veWheel(g);veDoi(g);
 $("vxHub").onclick=()=>xoay(g);
 applyPY();
}
function lay(g){
 if(!g.con.length)g.con=shuffle(g.pool.filter(x=>g.o.indexOf(x)<0));
 return g.con.pop();
}
function veWheel(g){
 const R=150,c=160,n=SO_O,goc=360/n;
 const toa=(a,r)=>{const t=(a-90)*Math.PI/180;return [c+r*Math.cos(t),c+r*Math.sin(t)];};
 let s='<svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="160" r="156" fill="#fff" stroke="#D9E6F0" stroke-width="4"/>';
 g.o.forEach((it,k)=>{
  const a0=k*goc,a1=(k+1)*goc,[x0,y0]=toa(a0,R),[x1,y1]=toa(a1,R);
  s+='<path d="M'+c+' '+c+' L'+x0+' '+y0+' A'+R+' '+R+' 0 0 1 '+x1+' '+y1+'z" fill="'+MAU_O[k%MAU_O.length]+'" stroke="#fff" stroke-width="3" class="o'+(g.hien===k?' on':'')+'"/>';
  const len=[...it.h].length,fs=len<=2?26:len<=4?19:len<=6?14:11,am=a0+goc/2;
  const [tx,ty]=toa(am,R*0.62),xoayChu=(am>90&&am<270)?am+180:am;   // nửa dưới xoay thêm 180° cho chữ không bị ngược
  s+='<text x="'+tx+'" y="'+ty+'" transform="rotate('+xoayChu+' '+tx+' '+ty+')" text-anchor="middle" dominant-baseline="middle" font-size="'+fs+'" font-weight="700" fill="#2F3A4A" class="zh-wheel">'+esc(it.h)+'</text>';
 });
 s+='<circle cx="160" cy="160" r="40" fill="#fff" stroke="#D9E6F0" stroke-width="4"/></svg>';
 const w=$("vxWheel");w.innerHTML=s;w.style.transform="rotate("+g.goc+"deg)";
}
function veDoi(g){
 const box=$("vxDoiBox");if(!box)return;
 box.innerHTML=g.doi.map((d,k)=>'<div class="vx-d'+(k===g.doiHien?' on':'')+'" style="--m:'+DOI[k].m+';--d:'+DOI[k].d+'"><div class="ten">'+(g.soDoi>1?DOI[k].t:"Cả lớp")+' <b>'+d.con.length+'</b></div>'+
  '<div class="chuong">'+d.con.map(m=>dinoCon(m)).join("")+'</div></div>').join("");
}
function xoay(g){
 if(g.quay||G!==g)return;
 g.quay=true;g.hien=null;
 $("vxHub").disabled=true;
 $("vxThe").innerHTML='<div class="vx-cho">Vòng đang xoay…</div>';
 veWheel(g);
 const goc=360/SO_O,t=Math.floor(Math.random()*SO_O),jit=(Math.random()-0.5)*goc*0.7;
 const vong=4+Math.floor(Math.random()*2);
 const dich=g.goc-(g.goc%360)+vong*360+(360-(t*goc+goc/2+jit));
 const w=$("vxWheel");w.style.transition="transform 4.2s cubic-bezier(.12,.75,.1,1)";
 requestAnimationFrame(()=>{w.style.transform="rotate("+dich+"deg)";});
 let tk=0;const tick=setInterval(()=>{if(G!==g){clearInterval(tick);return;}am("tick");if(++tk>18)clearInterval(tick);},180);
 setTimeout(()=>{if(G!==g)return;clearInterval(tick);g.goc=dich;g.quay=false;g.hien=t;g.luot++;
  w.style.transition="none";veWheel(g);hienThe(g,g.o[t]);$("vxHub").disabled=false;},4300);
}
function hienThe(g,it){
 const d=g.doi[g.doiHien];
 $("vxThe").innerHTML='<div class="vx-loai">'+LOAI[it.loai]+' · bài '+it.bai+(g.soDoi>1?' · lượt của <b style="color:'+DOI[g.doiHien].d+'">'+DOI[g.doiHien].t+'</b>':'')+'</div>'+
  '<div class="vx-hz zh">'+esc(it.h)+'</div><div class="vx-py">'+esc(it.p)+'</div>'+
  '<div class="row vx-nut"><button class="btn-ghost" onclick="speak('+JSON.stringify(it.h).replace(/"/g,"&quot;")+')">🔊 Nghe</button>'+
  '<button class="btn-main vx-dung" id="vxDung">✅ Đúng rồi → đẻ trứng</button><button class="btn-ghost" id="vxSai">🔁 Chưa đúng</button></div>';
 $("vxDung").onclick=()=>deTrung(g,it);
 $("vxSai").onclick=()=>{$("vxThe").querySelector(".vx-nut").innerHTML='<span class="vx-nhac">Không sao, đội khác thử nhé!</span>';xong(g,it,false);};
}
function xong(g,it,dung){
 const k=g.o.indexOf(it);if(k>=0)g.o[k]=lay(g);
 g.hien=null;g.doiHien=(g.doiHien+1)%g.soDoi;
 veWheel(g);veDoi(g);
}
function deTrung(g,it){
 $("vxDung").disabled=true;$("vxSai").disabled=true;
 const doi=g.doiHien,mau=MAU_CON[g.mau++%MAU_CON.length];
 am("dung");
 const me=$("vxMe");me.classList.remove("de");void me.offsetWidth;me.classList.add("de");
 setTimeout(()=>{
  const id="tr"+Date.now(),box=$("vxTrung");if(!box)return;
  const e=document.createElement("button");e.className="vx-egg";e.id=id;e.dataset.tt="0";e.innerHTML=trung(0);
  e.title="Bấm để gõ vỡ trứng";
  e.onclick=()=>goTrung(g,e,doi,mau);
  box.appendChild(e);
  $("vxNoteTrung").innerHTML='🥚 Có trứng rồi! Cô bấm vào trứng <b>hai lần</b> để gõ vỡ nhé.';
 },700);
 $("vxThe").querySelector(".vx-nut").innerHTML='<span class="vx-nhac">⭐ Giỏi quá! Trứng đang ra… cô bấm vào trứng để gõ vỡ nhé.</span>';
 xong(g,it,true);
}
function goTrung(g,e,doi,mau){
 const tt=+e.dataset.tt;
 if(tt===0){e.dataset.tt="1";e.innerHTML=trung(1);e.classList.add("rung");am("nut");setTimeout(()=>e.classList.remove("rung"),500);return;}
 if(tt===1){e.dataset.tt="2";e.innerHTML=trung(2,mau);e.classList.add("no");am("no");e.onclick=null;
  $("vxNoteTrung").innerHTML='🎉 Khủng long con nở rồi! <b>'+(g.soDoi>1?DOI[doi].t:"Cả lớp")+'</b> có thêm một bạn mới.';
  setTimeout(()=>{if(G!==g)return;g.doi[doi].con.push(mau);veDoi(g);e.remove();
   $("vxNoteTrung").textContent="Khủng long con đã về chuồng. Xoay tiếp nào!";},2600);
 }
}
function lai(){if(confirm("Bắt đầu ván mới? Số khủng long con của các đội sẽ về 0."))view();}

window.VongXoay={view,lai};
})();
