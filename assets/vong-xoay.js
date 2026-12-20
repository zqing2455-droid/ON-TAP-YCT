"use strict";
/* ÔN TẬP YCT — Vòng xoay khủng long (trò chơi trên lớp, cô điều khiển).
   Trang #/vong-xoay. Trên vòng là CÂU HỎI tiếng Trung (chữ Hán + phiên âm) soạn theo YCT1 bài 1–5, ở bảng CAU_HOI bên dưới;
   con nghe/đọc câu hỏi rồi trả lời bằng tiếng Trung; cô có nút "Gợi ý trả lời" để xem câu mẫu.
   Xoay vòng → ô dừng lại hiện to trên thẻ → con trả lời → cô bấm "Đúng rồi" → khủng long mẹ đẻ một quả trứng
   → cô bấm vào trứng để gõ vỡ (2 lần) → khủng long con nở ra, chạy về chuồng của đội.
   Dùng các hàm chung của app.js: go, crumb, shell, esc, speak, shuffle, $, MAN. */
(function(){
const LEVEL="yct1", BAI=[1,2,3,4,5], SO_O=8;
const DOI=[{t:"Đội Xanh",m:"#5FB8E6",d:"#2F8FC4"},{t:"Đội Hồng",m:"#FF9EB5",d:"#E0607F"},{t:"Đội Vàng",m:"#F7C84B",d:"#D9A000"}];
const MAU_CON=["#8BD47A","#F9A8C9","#7CC7F0","#FFD166","#C3A6F2","#FFB380"];
const MAU_O=["#FFD166","#8BD47A","#7CC7F0","#F9A8C9","#C3A6F2","#FFB380","#A8E6CF","#FF8B94"];
/* Ngân hàng câu hỏi. h: câu hỏi · p: phiên âm · tl: câu trả lời mẫu (cô xem) · ghi: việc cô làm khi hỏi (nếu có).
   Chỉ dùng từ đã học đến bài đó. Muốn thêm câu thì thêm dòng vào đúng bài. */
const CAU_HOI={
 1:[
  {h:"你好！",p:"nǐ hǎo!",tl:"你好！"},
  {h:"您好！",p:"nín hǎo!",tl:"您好！",ghi:"Cô đóng vai người lớn chào con"},
  {h:"老师好！",p:"lǎo shī hǎo!",tl:"你好！",ghi:"Con đóng vai cô giáo, cô đóng vai học sinh"},
  {h:"你好吗？",p:"nǐ hǎo ma?",tl:"我很好。"},
  {h:"再见！",p:"zài jiàn!",tl:"再见！"},
  {h:"几？",p:"jǐ?",tl:"一 / 二 / 三 … 十",ghi:"Cô giơ ngón tay, con nói số bằng tiếng Trung"},
  {h:"几？",p:"jǐ?",tl:"五 / 八 / 十 …",ghi:"Cô viết một số từ 1–10 lên bảng, con đọc"},
  {h:"一、二、三……",p:"yī, èr, sān…",tl:"四、五、六、七、八、九、十",ghi:"Con đếm tiếp đến 十"}
 ],
 2:[
  {h:"你叫什么？",p:"nǐ jiào shén me?",tl:"我叫……。"},
  {h:"她叫什么？",p:"tā jiào shén me?",tl:"她叫……。",ghi:"Cô chỉ một bạn gái trong lớp"},
  {h:"他叫什么？",p:"tā jiào shén me?",tl:"他叫……。",ghi:"Cô chỉ một bạn trai trong lớp"},
  {h:"老师叫什么？",p:"lǎo shī jiào shén me?",tl:"老师叫……。"},
  {h:"你认识她吗？",p:"nǐ rèn shi tā ma?",tl:"认识。/ 不认识。",ghi:"Cô chỉ một bạn hoặc một tấm ảnh"},
  {h:"你认识他吗？",p:"nǐ rèn shi tā ma?",tl:"认识。/ 不认识。",ghi:"Cô chỉ một bạn hoặc một tấm ảnh"},
  {h:"认识你很高兴！",p:"rèn shi nǐ hěn gāo xìng!",tl:"认识你很高兴！"},
  {h:"你好！你叫什么？",p:"nǐ hǎo! nǐ jiào shén me?",tl:"你好！我叫……。"}
 ],
 3:[
  {h:"他是谁？",p:"tā shì shéi?",tl:"他是……。",ghi:"Cô chỉ một bạn trai hoặc ảnh nhân vật đã học"},
  {h:"她是谁？",p:"tā shì shéi?",tl:"她是……。/ 她是老师。",ghi:"Cô chỉ một bạn gái hoặc chỉ vào mình"},
  {h:"你是哪国人？",p:"nǐ shì nǎ guó rén?",tl:"我是越南人。"},
  {h:"他是哪国人？",p:"tā shì nǎ guó rén?",tl:"他是中国人。/ 他是越南人。",ghi:"Cô chỉ ảnh một người (thành Long, một bạn trong lớp…)"},
  {h:"老师是哪国人？",p:"lǎo shī shì nǎ guó rén?",tl:"老师是越南人。"},
  {h:"你是中国人吗？",p:"nǐ shì zhōng guó rén ma?",tl:"不是，我是越南人。"},
  {h:"你是越南人吗？",p:"nǐ shì yuè nán rén ma?",tl:"是，我是越南人。"},
  {h:"她是老师吗？",p:"tā shì lǎo shī ma?",tl:"是，她是老师。/ 不是。",ghi:"Cô chỉ vào mình hoặc một bạn"}
 ],
 4:[
  {h:"你家有几口人？",p:"nǐ jiā yǒu jǐ kǒu rén?",tl:"我家有……口人。"},
  {h:"你家有谁？",p:"nǐ jiā yǒu shéi?",tl:"爸爸、妈妈和我。"},
  {h:"你有姐姐吗？",p:"nǐ yǒu jiě jie ma?",tl:"有。/ 没有。"},
  {h:"你有哥哥吗？",p:"nǐ yǒu gē ge ma?",tl:"有。/ 没有。"},
  {h:"你有妹妹吗？",p:"nǐ yǒu mèi mei ma?",tl:"有，我有一个妹妹。/ 没有。"},
  {h:"你有几个妹妹？",p:"nǐ yǒu jǐ ge mèi mei?",tl:"我有一个妹妹。/ 我没有妹妹。"},
  {h:"你有几个哥哥？",p:"nǐ yǒu jǐ ge gē ge?",tl:"我有一个哥哥。/ 我没有哥哥。"},
  {h:"他是你哥哥吗？",p:"tā shì nǐ gē ge ma?",tl:"是。/ 不是。",ghi:"Cô chỉ một bạn trai trong lớp"}
 ],
 5:[
  {h:"你几岁？",p:"nǐ jǐ suì?",tl:"我……岁。"},
  {h:"你哥哥多大？",p:"nǐ gē ge duō dà?",tl:"他……岁。/ 我没有哥哥。"},
  {h:"你妹妹几岁？",p:"nǐ mèi mei jǐ suì?",tl:"她……岁。/ 我没有妹妹。"},
  {h:"爸爸多大？",p:"bà ba duō dà?",tl:"爸爸……岁。"},
  {h:"你有弟弟吗？",p:"nǐ yǒu dì di ma?",tl:"有。/ 没有。"},
  {h:"你有爷爷奶奶吗？",p:"nǐ yǒu yé ye nǎi nai ma?",tl:"有。/ 没有。"},
  {h:"他几岁？",p:"tā jǐ suì?",tl:"他……岁。/ 他也……岁。",ghi:"Cô chỉ một bạn trai trong lớp"},
  {h:"你也六岁吗？",p:"nǐ yě liù suì ma?",tl:"是，我也六岁。/ 不是，我……岁。"}
 ]
};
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
function khoCau(){const a=[];BAI.forEach(n=>(CAU_HOI[n]||[]).forEach(c=>a.push(Object.assign({bai:n},c))));return a;}

/* ---------- màn chọn ---------- */
let CHON={bai:[1,2,3,4,5],doi:2};
function view(){
 G=null;
 const dem=()=>khoCau().filter(x=>CHON.bai.indexOf(x.bai)>=0).length;
 shell(crumb([["Trang chủ","/"],["Vòng xoay khủng long",null]])+
  '<div class="card vx-intro"><h2>🦕 Vòng xoay khủng long</h2>'+
  '<p class="lead">Trò chơi trên lớp: cô xoay vòng, con nghe câu hỏi rồi <b>trả lời bằng tiếng Trung</b>. Đúng thì khủng long mẹ đẻ một quả trứng, cô gõ vỡ trứng là khủng long con nở ra!</p>'+
  '<div class="vx-chon"><div class="lab">Câu hỏi của bài</div><div class="row" id="vxBai">'+BAI.map(n=>'<button class="chip'+(CHON.bai.indexOf(n)>=0?' on':'')+'" data-n="'+n+'">Bài '+n+' <small>'+(CAU_HOI[n]||[]).length+'</small></button>').join("")+'</div>'+
  '<div class="lab">Số đội</div><div class="row" id="vxDoi">'+[1,2,3].map(n=>'<button class="chip'+(CHON.doi===n?' on':'')+'" data-d="'+n+'">'+n+' đội</button>').join("")+'</div>'+
  '<p class="vx-note" style="text-align:left;margin-top:8px">Đang chọn <b id="vxDem">'+dem()+'</b> câu hỏi. Trên thẻ chỉ hiện câu hỏi và phiên âm; cô bấm “Gợi ý trả lời” khi cần.</p></div>'+
  '<div class="row"><button class="btn-main" id="vxStart">🎡 Bắt đầu chơi</button><button class="btn-ghost" onclick="go(\'/\')">Về trang chủ</button></div></div>');
 document.querySelectorAll("#vxBai .chip").forEach(b=>b.onclick=()=>{const n=+b.dataset.n;const i=CHON.bai.indexOf(n);if(i>=0){if(CHON.bai.length>1)CHON.bai.splice(i,1);}else CHON.bai.push(n);b.classList.toggle("on",CHON.bai.indexOf(n)>=0);$("vxDem").textContent=dem();});
 document.querySelectorAll("#vxDoi .chip").forEach(b=>b.onclick=()=>{CHON.doi=+b.dataset.d;document.querySelectorAll("#vxDoi .chip").forEach(x=>x.classList.toggle("on",+x.dataset.d===CHON.doi));});
 $("vxStart").onclick=batDau;
}

/* ---------- ván chơi ---------- */
function batDau(){
 const pool=khoCau().filter(x=>CHON.bai.indexOf(x.bai)>=0);
 if(pool.length<SO_O){alert("Bộ này mới có "+pool.length+" câu, cô chọn thêm bài nhé.");return;}
 const g=G={pool,con:shuffle(pool),o:[],goc:0,quay:false,hien:null,luot:0,doi:[],doiHien:0,trung:[],mau:0,soDoi:CHON.doi};
 for(let k=0;k<g.soDoi;k++)g.doi.push({con:[]});
 for(let k=0;k<SO_O;k++)g.o.push(lay(g));
 shell(crumb([["Trang chủ","/"],["Vòng xoay khủng long",null]])+
  '<div class="vx-ban">'+
   '<div class="card vx-trai"><div class="vx-doi" id="vxDoiBox"></div>'+
    '<div class="vx-wheel-wrap"><div class="vx-kim"></div><div class="vx-wheel" id="vxWheel"></div>'+
    '<button class="vx-hub" id="vxHub">XOAY</button></div>'+
    '<p class="vx-note" id="vxNote">Bấm <b>XOAY</b> giữa vòng. Con trả lời bằng tiếng Trung, mỗi lượt một đội.</p></div>'+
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
 $("vxThe").innerHTML='<div class="vx-loai">Câu hỏi bài '+it.bai+(g.soDoi>1?' · lượt của <b style="color:'+DOI[g.doiHien].d+'">'+DOI[g.doiHien].t+'</b>':'')+'</div>'+
  '<div class="vx-hz zh">'+esc(it.h)+'</div><div class="vx-py">'+esc(it.p)+'</div>'+
  (it.ghi?'<div class="vx-ghi">👩‍🏫 '+esc(it.ghi)+'</div>':'')+
  '<div class="vx-goiy" id="vxGoiY"><button class="btn-ghost vx-goiy-nut" id="vxGoiYNut">💡 Gợi ý trả lời</button></div>'+
  '<div class="row vx-nut"><button class="btn-ghost" onclick="speak('+JSON.stringify(it.h).replace(/"/g,"&quot;")+')">🔊 Nghe</button>'+
  '<button class="btn-main vx-dung" id="vxDung">✅ Đúng rồi → đẻ trứng</button><button class="btn-ghost" id="vxSai">🔁 Chưa đúng</button></div>';
 $("vxGoiYNut").onclick=()=>{$("vxGoiY").innerHTML='<span class="vx-tl zh">'+esc(it.tl)+'</span>';applyPY();};
 speak(it.h);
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
