"use strict";
/* ÔN TẬP YCT — Bảng pinyin: thanh mẫu, vận mẫu, ghép âm.
   Trang #/pinyin, #/pinyin/van-mau, #/pinyin/ghep.
   Bảng ghép đọc data/pinyin.json (dựng bằng cong-cu/dung-bang-pinyin.py).
   Mỗi âm tiết + thanh có một chữ Hán để giọng máy zh-CN đọc đúng thanh. */
(function(){
const TABS=[["","Thanh mẫu","声母"],["van-mau","Vận mẫu","韵母"],["ghep","Ghép âm","拼音表"]];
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

window.Pinyin={view,say,open,close,all,
 ghep(ini){curIni=ini;fullView=false;if(location.hash==="#/pinyin/ghep")viewGhep();else go("/pinyin/ghep");},
 full(v){fullView=v;viewGhep();}};
})();
