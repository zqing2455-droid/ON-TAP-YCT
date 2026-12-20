"use strict";
/* ÔN TẬP YCT — Bảng pinyin: thanh mẫu, vận mẫu, ghép âm.
   Trang #/pinyin, #/pinyin/van-mau, #/pinyin/ghep.
   Bảng ghép đọc data/pinyin.json (dựng bằng cong-cu/dung-bang-pinyin.py).
   Mỗi âm tiết + thanh có một chữ Hán để giọng máy zh-CN đọc đúng thanh. */
(function(){
const TABS=[["","Thanh mẫu","声母"],["van-mau","Vận mẫu","韵母"],["ghep","Ghép âm","拼音表"],["vong-xoay","Vòng xoay","转盘"]];
const TONE_MARK=["ˉ","ˊ","ˇ","ˋ"];
const MARKS={a:"āáǎà",o:"ōóǒò",e:"ēéěè",i:"īíǐì",u:"ūúǔù","ü":"ǖǘǚǜ"};
function mark(s,t){let v;
 if(s.includes("a"))v=s.indexOf("a");else if(s.includes("o"))v=s.indexOf("o");
 else if(s.includes("e"))v=s.indexOf("e");else if(s.includes("iu"))v=s.indexOf("iu")+1;
 else if(s.includes("ui"))v=s.indexOf("ui")+1;else v=Math.max(s.lastIndexOf("i"),s.lastIndexOf("u"),s.lastIndexOf("ü"));
 return s.slice(0,v)+MARKS[s[v]][t-1]+s.slice(v+1);}

/* ---------- thanh mẫu: âm đọc (呼读音) + gợi ý cho học sinh Việt ---------- */
const SM=[
 ["Hai môi",[["b","bō","玻","như “p” nhẹ, không bật hơi"],["p","pō","坡","bật hơi mạnh (để tay trước miệng thấy gió)"],["m","mō","摸","như “m”"]]],
 ["Môi – răng",[["f","fó","佛","như “ph”"]]],
 ["Đầu lưỡi",[["d","dé","德","như “t”, không bật hơi"],["t","tè","特","như “th”, bật hơi"],["n","nè","讷","như “n”"],["l","lè","勒","như “l”"]]],
 ["Cuống lưỡi",[["g","gē","哥","như “c / k”, không bật hơi"],["k","kē","科","như “c / k” nhưng bật hơi"],["h","hē","喝","gần giống “kh”"]]],
 ["Mặt lưỡi",[["j","jī","鸡","gần giống “ch”, không bật hơi"],["q","qī","七","như j nhưng bật hơi"],["x","xī","西","gần giống “x”, mặt lưỡi áp lên"]]],
 ["Uốn lưỡi",[["zh","zhī","知","gần “tr”, uốn lưỡi, không bật hơi"],["ch","chī","吃","như zh nhưng bật hơi"],["sh","shī","诗","gần “s”, uốn lưỡi"],["r","rì","日","uốn lưỡi, gần “r” nhẹ"]]],
 ["Đầu lưỡi thẳng",[["z","zī","资","“tz”, không bật hơi"],["c","cī","疵","như z nhưng bật hơi"],["s","sī","丝","như “x”"]]],
 ["Đứng đầu thay i, u, ü",[["y","yī","衣","đứng trước i, ü: yi, ya, yu…"],["w","wū","乌","đứng trước u: wu, wa…"]]],
];

/* ---------- vận mẫu: f = cách viết, s = âm tiết đem đọc, n = ghi chú ---------- */
const YM=[
 ["Vận mẫu đơn","单韵母","dan",[["a","a"],["o","o"],["e","e"],["i","yi","đứng một mình viết yi"],["u","wu","đứng một mình viết wu"],["ü","yu","đứng một mình viết yu"]]],
 ["Vận mẫu kép","复韵母","fu",[["ai","ai"],["ei","ei"],["ui","wei","đứng một mình viết wei"],["ao","ao"],["ou","ou"],["iu","you","đứng một mình viết you"],["ie","ye","đứng một mình viết ye"],["üe","yue","đứng một mình viết yue"],["er","er","vận mẫu đặc biệt, không ghép với thanh mẫu"]]],
 ["Vận mẫu mũi trước","前鼻韵母","qian",[["an","an"],["en","en"],["in","yin","đứng một mình viết yin"],["un","wen","đứng một mình viết wen"],["ün","yun","đứng một mình viết yun"]]],
 ["Vận mẫu mũi sau","后鼻韵母","hou",[["ang","ang"],["eng","feng","nghe trong feng"],["ing","ying","đứng một mình viết ying"],["ong","tong","không đứng một mình; nghe trong tong"]]],
];
const ZT=["zhi","chi","shi","ri","zi","ci","si","yi","wu","yu","ye","yue","yuan","yin","yun","ying"];
const GROUP_NAME={"开口呼":"với a o e…","齐齿呼":"với i…","合口呼":"với u…","撮口呼":"với ü…"};

let DATA=null, BYSYL={}, curIni="b", fullView=false;

async function loadData(){
 if(DATA)return DATA;
 const r=await fetch("data/pinyin.json",{cache:"no-cache"});
 if(!r.ok)throw new Error(r.status);
 DATA=await r.json();
 Object.keys(DATA.cells).forEach(k=>{const c=DATA.cells[k];BYSYL[c.s]=c;});
 return DATA;
}

/* ---------- đọc ---------- */
function hasVoice(){return !!(zhVoice&&window.speechSynthesis);}
function say(ch,rate){if(ch)speak(ch,rate||0.75);}
function sayList(chs){
 if(!hasVoice())return;
 speechSynthesis.cancel();
 chs.filter(Boolean).forEach(ch=>{const u=new SpeechSynthesisUtterance(ch);
  u.lang="zh-CN";u.voice=zhVoice;u.rate=0.7;speechSynthesis.speak(u);});
}
function noVoiceNote(){return hasVoice()?"":
 '<div class="warn" style="margin-bottom:12px">Máy này chưa có giọng đọc tiếng Trung nên bấm sẽ không có tiếng. '+
 'Con mở bằng điện thoại / Chrome, hoặc cài thêm giọng đọc tiếng Trung (zh-CN) cho máy nhé.</div>';}

/* ---------- khung trang ---------- */
function frame(tab,body){
 const tabs=TABS.map(([k,t,z])=>'<button class="py-tab'+(k===tab?' on':'')+'" onclick="go(\'/pinyin'+(k?'/'+k:'')+'\')">'+
   t+'<small class="zh">'+z+'</small></button>').join("");
 return crumb([["Trang chủ","/"],["Bảng pinyin",null]])+
  '<div class="card py"><h2>🔤 Bảng pinyin <span class="zh" style="color:var(--muted);font-weight:400">拼音</span></h2>'+
  '<p class="lead">Bấm vào ô để nghe. Đọc to theo máy nhé!</p>'+noVoiceNote()+
  '<div class="py-tabs">'+tabs+'</div>'+body+'</div>';
}

function view(tab){
 tab=tab||"";
 if(tab==="van-mau")return viewYM();
 if(tab==="ghep")return viewGhep();
 if(tab==="vong-xoay")return viewXoay();
 return viewSM();
}

function viewSM(){
 let h='<p class="py-note">21 thanh mẫu, thêm <b>y</b> và <b>w</b>. Thanh mẫu đọc kèm một nguyên âm cho dễ nghe '+
  '(b đọc <i>bō</i>…). Bấm “Ghép” để xem thanh mẫu đó ghép được với vận mẫu nào.</p>';
 h+='<div class="py-flow">';
 SM.forEach(([g,list])=>{
  h+='<div class="py-group"><h3>'+g+'</h3><div class="py-cards">';
  list.forEach(([l,p,ch,tip])=>{
   h+='<div class="py-card sm"><button class="py-big" onclick="Pinyin.say(\''+ch+'\')">'+l+'</button>'+
    '<div class="py-read">'+p+' <span class="zh">'+ch+'</span></div>'+
    '<div class="py-tip">'+esc(tip)+'</div>'+
    '<button class="py-mini" onclick="Pinyin.ghep(\''+(l==="y"||l==="w"?"0":l)+'\')">Ghép ▸</button></div>';});
  h+='</div></div>';});
 h+='</div>';
 shell(frame("",h));
}

function viewYM(){
 loadData().then(()=>{
  let h='<p class="py-note">24 vận mẫu. Bấm vào vận mẫu để nghe và xem 4 thanh. '+
   'Dấu thanh đặt trên <b>a</b>; không có a thì đặt trên <b>o</b> hoặc <b>e</b>; '+
   '<b>iu</b> đặt trên u, <b>ui</b> đặt trên i.</p>';
  h+='<div class="py-flow">';
  YM.forEach(([t,z,cls,list])=>{
   h+='<div class="py-group"><h3>'+t+' <span class="zh">'+z+'</span></h3><div class="py-cards">';
   list.forEach(([f,s,n])=>{
    h+='<div class="py-card ym '+cls+'"><button class="py-big" onclick="Pinyin.open(\''+s+'\',\''+f+'\')">'+f+'</button>'+
     '<div class="py-read">'+[1,2,3,4].map(t=>mark(f,t)).join(" ")+'</div>'+
     (n?'<div class="py-tip">'+esc(n)+'</div>':'')+'</div>';});
   h+='</div></div>';});
  h+='</div><div class="py-group"><h3>Âm tiết đọc nguyên <span class="zh">整体认读音节</span></h3>'+
   '<p class="py-note">16 âm tiết này đọc liền cả khối, không đánh vần.</p><div class="py-syls">'+
   ZT.map(s=>'<button class="py-syl zt" onclick="Pinyin.open(\''+s+'\')">'+s+'</button>').join("")+'</div></div>';
  shell(frame("van-mau",h));
 }).catch(failed);
}

function failed(){shell(frame("ghep",'<div class="warn">Chưa đọc được bảng ghép âm. Con mở trang qua đường link web nhé.</div>'));}

function viewGhep(){
 loadData().then(()=>{
  const rows=DATA.rows;
  let h='<p class="py-note">Ghép <b>thanh mẫu + vận mẫu</b> thành âm tiết. Ô trống là không ghép được. '+
   'Bấm vào âm tiết để nghe đủ 4 thanh.</p>'+
   '<div class="py-switch"><button class="'+(fullView?'':'on')+'" onclick="Pinyin.full(false)">Theo từng thanh mẫu</button>'+
   '<button class="'+(fullView?'on':'')+'" onclick="Pinyin.full(true)">Cả bảng</button></div>';
  if(!fullView){
   h+='<div class="py-inis">'+rows.map(r=>'<button class="'+((r||"0")===curIni?'on':'')+
     '" onclick="Pinyin.ghep(\''+(r||"0")+'\')">'+(r||"y w")+'</button>').join("")+'</div>';
   const ini=curIni;
   h+='<div class="py-pick"><span class="py-bigini">'+(ini==="0"?"y w":ini)+'</span>'+
    (ini==="0"?'<span>Âm tiết không có thanh mẫu (viết thêm y, w)</span>':
     '<button class="py-mini" onclick="Pinyin.say(\''+iniChar(ini)+'\')">🔊 '+ini+'</button>')+'</div>';
   let groups={};
   DATA.cols.forEach(c=>{const cell=DATA.cells[ini+"|"+c.f];if(!cell)return;
    (groups[c.g]=groups[c.g]||[]).push([c,cell]);});
   Object.keys(GROUP_NAME).forEach(g=>{if(!groups[g])return;
    h+='<div class="py-group"><h3>'+GROUP_NAME[g]+'</h3><div class="py-syls">'+
     groups[g].map(([c,cell])=>'<button class="py-syl" onclick="Pinyin.open(\''+cell.s+'\')">'+cell.s+
       '<small>'+(ini==="0"?"":ini+" + ")+c.show+'</small></button>').join("")+'</div></div>';});
  }else{
   h+='<div class="py-scroll"><table class="py-table"><thead><tr><th class="corner"></th>'+
    DATA.cols.map(c=>'<th class="g-'+c.g+'">'+c.show+'</th>').join("")+'</tr></thead><tbody>'+
    rows.map(r=>{const k=r||"0";
     return '<tr><th>'+(r||"y w")+'</th>'+DATA.cols.map(c=>{const cell=DATA.cells[k+"|"+c.f];
      return cell?'<td><button onclick="Pinyin.open(\''+cell.s+'\')">'+cell.s+'</button></td>':'<td class="x"></td>';}).join("")+'</tr>';}).join("")+
    '</tbody></table></div><p class="py-note">Kéo ngang bảng để xem hết các vận mẫu.</p>';
  }
  shell(frame("ghep",h));
 }).catch(failed);
}
function iniChar(ini){for(const [,l] of SM)for(const x of l)if(x[0]===ini)return x[2];return "";}

/* ---------- bảng 4 thanh ---------- */
function open(s,label){
 const cell=BYSYL[s];if(!cell)return;
 const title=label||s;
 const showTones=label?[1,2,3,4].map(t=>mark(label,t)):cell.t;
 let m=document.getElementById("pyModal");
 if(!m){m=document.createElement("div");m.id="pyModal";m.className="py-modal";document.body.appendChild(m);
  m.addEventListener("click",e=>{if(e.target===m)close();});}
 m.innerHTML='<div class="py-sheet" role="dialog" aria-label="Bốn thanh của '+esc(title)+'">'+
  '<button class="py-x" onclick="Pinyin.close()" aria-label="Đóng">✕</button>'+
  '<div class="py-title">'+esc(title)+'</div>'+
  (label&&label!==s?'<div class="py-sub">đọc: '+cell.t.map((t,k)=>cell.c[k]?t:null).filter(Boolean).join(" ")+'</div>':'')+
  '<div class="py-tones">'+[0,1,2,3].map(k=>{const ch=cell.c[k];
   return '<button class="t'+(k+1)+(ch?'':' off')+'" '+(ch?'onclick="Pinyin.say(\''+ch+'\')"':'disabled')+'>'+
    '<span class="tm">'+TONE_MARK[k]+'</span><b>'+showTones[k]+'</b>'+
    '<small>'+(ch?'<span class="zh">'+ch+'</span>':'không có')+'</small></button>';}).join("")+'</div>'+
  '<div class="row"><button class="btn-main" onclick="Pinyin.all()">🔊 Cả 4 thanh</button>'+
  '<button class="btn-ghost" onclick="Pinyin.close()">Đóng</button></div></div>';
 m.dataset.s=s;m.classList.add("show");
 const first=cell.c.find(Boolean);say(first);
}
function close(){const m=document.getElementById("pyModal");if(m)m.classList.remove("show");}
function all(){const m=document.getElementById("pyModal");const c=m&&BYSYL[m.dataset.s];if(c)sayList(c.c);}
document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
window.addEventListener("hashchange",close);

/* ---------- vòng xoay đọc pinyin: cô xoay, con đọc to, bấm "Đọc đúng" được một sao ---------- */
const SO_O=8, MAU_O=["#FFD166","#8BD47A","#7CC7F0","#F9A8C9","#C3A6F2","#FFB380","#A8E6CF","#FF8B94"];
const PHAM={sm:"Thanh mẫu",ym:"Vận mẫu",ini:"Âm tiết của một thanh mẫu",all:"Cả bảng ghép âm"};
let VX={pham:"ini",ini:"b",tone:0,o:[],goc:0,quay:false,hien:null,sao:0,con:[]};
function khoXoay(){
 const items=[];
 if(VX.pham==="sm"){SM.forEach(([g,list])=>list.forEach(([l,p,ch])=>items.push({show:l,doc:p,ch})));return items;}
 if(VX.pham==="ym"){YM.forEach(([tn,z,cls,list])=>list.forEach(([f,s])=>{const cell=BYSYL[s];if(cell)items.push({show:f,cell});}));return items;}
 let cells=Object.values(DATA.cells);
 if(VX.pham==="ini"){const ini=VX.ini==="0"?"":VX.ini;cells=Object.keys(DATA.cells).filter(k=>k.split("|")[0]===ini).map(k=>DATA.cells[k]);}
 cells.forEach(cell=>items.push({show:cell.s,cell}));
 return items;
}
function chonThanh(it){                  // gắn thanh cho một mục: cố định theo VX.tone, hay ngẫu nhiên trong các thanh có chữ
 if(!it.cell)return it;
 const co=[0,1,2,3].filter(k=>it.cell.c[k]);
 const k=VX.tone&&it.cell.c[VX.tone-1]?VX.tone-1:co[Math.floor(Math.random()*co.length)];
 return Object.assign({},it,{doc:it.cell.t[k],ch:it.cell.c[k]});
}
function layO(){
 if(!VX.con.length)VX.con=shuffle(khoXoay().filter(x=>!VX.o.some(o=>o.show===x.show)));
 return chonThanh(VX.con.pop());
}
function viewXoay(){
 loadData().then(()=>{
  VX.o=[];VX.con=[];VX.goc=0;VX.quay=false;VX.hien=null;
  for(let k=0;k<SO_O;k++)VX.o.push(layO());
  let h='<p class="py-note">Cô xoay vòng, con đọc to âm dừng lại ở mũi tên. Bấm 🔊 để so với máy, đọc đúng thì được một ⭐.</p>'+
   '<div class="pyx-chon"><div class="row">'+Object.keys(PHAM).map(k=>'<button class="chip'+(k===VX.pham?' on':'')+'" onclick="Pinyin.xoayPham(\''+k+'\')">'+PHAM[k]+'</button>').join("")+'</div>'+
   (VX.pham==="ini"?'<div class="py-inis pyx-inis">'+DATA.rows.map(r=>'<button class="'+((r||"0")===VX.ini?'on':'')+'" onclick="Pinyin.xoayIni(\''+(r||"0")+'\')">'+(r||"y w")+'</button>').join("")+'</div>':'')+
   (VX.pham!=="sm"?'<div class="row"><span class="pyx-lab">Thanh:</span>'+[0,1,2,3,4].map(k=>'<button class="chip'+(k===VX.tone?' on':'')+'" onclick="Pinyin.xoayTone('+k+')">'+(k?TONE_MARK[k-1]+' thanh '+k:'ngẫu nhiên')+'</button>').join("")+'</div>':'')+'</div>'+
   '<div class="pyx-ban"><div class="pyx-trai"><div class="vx-wheel-wrap"><div class="vx-kim"></div><div class="vx-wheel" id="pyxWheel"></div>'+
    '<button class="vx-hub" id="pyxHub" onclick="Pinyin.xoay()">XOAY</button></div></div>'+
    '<div class="pyx-phai"><div class="pyx-the" id="pyxThe"><div class="vx-cho">🎡 Xoay vòng để lấy âm đầu tiên nhé!</div></div>'+
    '<div class="pyx-sao">⭐ Sao đọc đúng lượt này: <b id="pyxSao">'+VX.sao+'</b></div></div></div>';
  shell(frame("vong-xoay",h));
  veWheelPY();
 }).catch(failed);
}
function veWheelPY(){
 const R=150,c=160,goc=360/SO_O;
 const toa=(a,r)=>{const t=(a-90)*Math.PI/180;return [c+r*Math.cos(t),c+r*Math.sin(t)];};
 let s='<svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="160" r="156" fill="#fff" stroke="#D9E6F0" stroke-width="4"/>';
 VX.o.forEach((it,k)=>{
  const a0=k*goc,a1=(k+1)*goc,[x0,y0]=toa(a0,R),[x1,y1]=toa(a1,R);
  s+='<path d="M'+c+' '+c+' L'+x0+' '+y0+' A'+R+' '+R+' 0 0 1 '+x1+' '+y1+'z" fill="'+MAU_O[k]+'" stroke="#fff" stroke-width="3" class="o'+(VX.hien===k?' on':'')+'"/>';
  const txt=it.doc||it.show,am=a0+goc/2,[tx,ty]=toa(am,R*0.64),xoayChu=(am>90&&am<270)?am+180:am;
  s+='<text x="'+tx+'" y="'+ty+'" transform="rotate('+xoayChu+' '+tx+' '+ty+')" text-anchor="middle" dominant-baseline="middle" font-size="'+(txt.length<=3?26:txt.length<=5?21:17)+'" font-weight="800" fill="#2F3A4A" font-family="Segoe UI,Arial,system-ui,sans-serif">'+esc(txt)+'</text>';
 });
 s+='<circle cx="160" cy="160" r="40" fill="#fff" stroke="#D9E6F0" stroke-width="4"/></svg>';
 const w=document.getElementById("pyxWheel");if(!w)return;
 w.innerHTML=s;w.style.transition="none";w.style.transform="rotate("+VX.goc+"deg)";
}
function xoay(){
 if(VX.quay)return;
 if(VX.hien!==null){VX.o[VX.hien]=layO();VX.hien=null;}
 VX.quay=true;veWheelPY();
 const hub=document.getElementById("pyxHub");hub.disabled=true;
 document.getElementById("pyxThe").innerHTML='<div class="vx-cho">Vòng đang xoay…</div>';
 const goc=360/SO_O,t=Math.floor(Math.random()*SO_O),jit=(Math.random()-0.5)*goc*0.7,vong=4+Math.floor(Math.random()*2);
 const dich=VX.goc-(VX.goc%360)+vong*360+(360-(t*goc+goc/2+jit));
 const w=document.getElementById("pyxWheel");w.style.transition="transform 4.2s cubic-bezier(.12,.75,.1,1)";
 requestAnimationFrame(()=>{w.style.transform="rotate("+dich+"deg)";});
 setTimeout(()=>{if(!document.getElementById("pyxWheel"))return;VX.goc=dich;VX.quay=false;VX.hien=t;veWheelPY();hienAm(VX.o[t]);hub.disabled=false;},4300);
}
function hienAm(it){
 const txt=it.doc||it.show;
 document.getElementById("pyxThe").innerHTML='<div class="pyx-loai">'+PHAM[VX.pham]+'</div><div class="pyx-am">'+esc(txt)+'</div>'+
  (it.ch?'<div class="pyx-chu">như trong chữ <span class="zh">'+esc(it.ch)+'</span></div>':'')+
  '<div class="row pyx-nut"><button class="btn-ghost" onclick="Pinyin.say(\''+it.ch+'\')">🔊 Nghe</button>'+
  '<button class="btn-main" onclick="Pinyin.xoayDung()">✅ Đọc đúng ⭐</button><button class="btn-ghost" onclick="Pinyin.xoay()">Xoay tiếp</button></div>';
}
function xoayDung(){
 VX.sao++;if(window.addStar)addStar(1);
 const e=document.getElementById("pyxSao");if(e)e.textContent=VX.sao;
 const nut=document.querySelector("#pyxThe .pyx-nut");if(nut)nut.innerHTML='<span class="pyx-khen">⭐ Giỏi quá! Xoay tiếp nào.</span><button class="btn-main" onclick="Pinyin.xoay()">Xoay tiếp</button>';
}

window.Pinyin={view,say,open,close,all,
 xoay,xoayDung,xoayPham(k){VX.pham=k;viewXoay();},xoayIni(i){VX.ini=i;viewXoay();},xoayTone(k){VX.tone=k;viewXoay();},
 ghep(ini){curIni=ini;fullView=false;if(location.hash==="#/pinyin/ghep")viewGhep();else go("/pinyin/ghep");},
 full(v){fullView=v;viewGhep();}};
})();
