const KEY_W="hanja:words", KEY_R="hanja:records";
const DEFAULTS=[["學","배울","학"],["校","학교","교"],["先","먼저","선"],["生","날","생"],["水","물","수"],["火","불","화"],["山","메","산"],["人","사람","인"],["大","큰","대"],["小","작을","소"],["日","날","일"],["月","달","월"],["木","나무","목"],["金","쇠","금"],["土","흙","토"],["天","하늘","천"],["地","땅","지"],["心","마음","심"],["力","힘","력"],["門","문","문"]].map(a=>({h:a[0],m:a[1],s:a[2]}));
const EXTRA="一:한:일|二:두:이|三:석:삼|四:넉:사|五:다섯:오|六:여섯:륙|七:일곱:칠|八:여덟:팔|九:아홉:구|十:열:십|百:일백:백|千:일천:천|萬:일만:만|上:윗:상|下:아래:하|中:가운데:중|左:왼:좌|右:오른:우|東:동녘:동|西:서녘:서|南:남녘:남|北:북녘:북|父:아비:부|母:어미:모|兄:맏:형|弟:아우:제|男:사내:남|女:계집:녀|子:아들:자|孫:손자:손|王:임금:왕|民:백성:민|國:나라:국|韓:나라:한|外:바깥:외|內:안:내|工:장인:공|農:농사:농|草:풀:초|花:꽃:화|林:수풀:림|石:돌:석|江:강:강|海:바다:해|川:내:천|雨:비:우|雪:눈:설|風:바람:풍|春:봄:춘|夏:여름:하|秋:가을:추|冬:겨울:동|犬:개:견|牛:소:우|馬:말:마|魚:물고기:어|鳥:새:조|白:흰:백|靑:푸를:청|赤:붉을:적|黑:검을:흑|黃:누를:황|手:손:수|足:발:족|口:입:구|目:눈:목|耳:귀:이|面:낯:면|言:말씀:언|語:말씀:어|文:글월:문|字:글자:자|書:글:서|讀:읽을:독|時:때:시|年:해:년|長:긴:장|高:높을:고|安:편안:안|食:밥:식|室:집:실|家:집:가|車:수레:거/차|道:길:도|光:빛:광|少:적을:소|老:늙을:로".split("|").map(x=>{const a=x.split(":");return {h:a[0],m:a[1],s:a[2]}});
const ALL=[...DEFAULTS,...EXTRA];
let sortMode="new";
function stats(){const s={};for(const r of records)for(const x of r.items){const a=s[x.h]||(s[x.h]={n:0,c:0});a.n++;if(x.ok)a.c++}return s}
const rate=s=>s?s.c/s.n:2;
function order(){const st=stats(),idx=words.map((_,i)=>i);
  if(sortMode==="low")idx.sort((a,b)=>rate(st[words[a].h])-rate(st[words[b].h]));
  if(sortMode==="most")idx.sort((a,b)=>(st[words[b].h]?st[words[b].h].n:0)-(st[words[a].h]?st[words[a].h].n:0));
  return idx}
function row(i,st){const w=words[i],s=st[w.h];
  const p=s?Math.round(s.c/s.n*100):null;
  const pill=s?`<span class="pill ${p>=70?"ok":p<50?"no":"none"}">${p}%</span>`:`<span class="pill none">미출제</span>`;
  return `<li><span class="h serif">${esc(w.h)}</span><span class="m">${esc(w.m)} ${esc(w.s)}<span class="st">${s?`${s.n}번 출제, ${s.c}번 정답`:"아직 출제되지 않았습니다"}</span></span>${pill}<button class="small" data-del="${i}">삭제</button></li>`}
function toolbar(){const v=Object.values(stats()),n=v.reduce((a,x)=>a+x.n,0),c=v.reduce((a,x)=>a+x.c,0);
  const b=(k,l)=>`<button class="small ${sortMode===k?"primary":""}" data-sort="${k}">${l}</button>`;
  return `<div class="tools"><div class="sum">${n?`전체 정답률 ${Math.round(c/n*100)}% (${c}/${n})`:"아직 시험 기록이 없습니다."}</div><div class="sorts">${b("new","기본순")}${b("low","정답률 낮은 순")}${b("most","많이 출제된 순")}</div></div>`}
function seed(){const have=new Set(words.map(w=>w.h));const add=ALL.filter(w=>!have.has(w.h));words.push(...add);save(KEY_W,words);manage(add.length?`기본 한자 ${add.length}개를 추가했습니다.`:"추가할 기본 한자가 없습니다.")}
function load(k,def){try{const v=localStorage.getItem(k);if(v)return JSON.parse(v)}catch(e){}return def}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let words=load(KEY_W,ALL), records=load(KEY_R,[]);
let test=null;
const $=document.getElementById("app");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=t=>new Date(t).toLocaleString("ko-KR",{year:"numeric",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit"});
const back=`<button class="small" data-go="home">← 처음으로</button>`;

function show(html){$.innerHTML=html;window.scrollTo(0,0)}
function homeStats(){const n=records.reduce((a,r)=>a+r.items.length,0),c=records.reduce((a,r)=>a+r.items.filter(x=>x.ok).length,0);
  const cell=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`;
  return `<div class="hstats">${cell(words.length+"개","등록된 단어")}${cell(records.length+"회","총 시험")}${cell(n?Math.round(c/n*100)+"%":"-","정답률")}</div>`}
function home(){
  show(`<div class="home"><div class="serif mark">漢字</div><h1>한자 암기</h1>${homeStats()}<p>한자를 보고 뜻과 음을 떠올려 보세요.</p>
  <div class="menu"><button class="primary" data-go="start">시험 시작</button><button data-go="manage">단어 관리</button><button data-go="history">시험 기록 조회</button></div></div>`);
}
function start(){
  if(!words.length){show(`<div class="top">${back}<h2>시험 시작</h2></div><div class="empty">등록된 한자가 없습니다. 단어 관리에서 한자를 추가해 주세요.</div>`);return}
  const pool=[...words].sort(()=>Math.random()-.5).slice(0,10);
  const flags=pool.map((_,i)=>i%2===0).sort(()=>Math.random()-.5);
  const q=pool.map((w,i)=>{let t=flags[i],p=w;if(!t){const o=words.filter(x=>x.m+x.s!==w.m+w.s);if(o.length)p=o[Math.floor(Math.random()*o.length)];else t=true}return {t,p}});
  test={items:pool,q,i:0,shown:false,answers:[]};
  question();
}
function question(){
  const t=test,w=t.items[t.i],p=t.q[t.i].p,n=t.items.length;
  show(`<div class="top"><button class="small" data-go="home">그만하기</button><h2>시험</h2></div>
  <div class="prog">${t.i+1} / ${n}</div><div class="bar"><i style="width:${(t.i/n)*100}%"></i></div>
  <div class="card"><div class="serif big">${esc(w.h)}</div>
  ${t.shown?`<div class="prog" style="text-align:center;margin:0">이 뜻과 음이 맞나요?</div><div class="mean">${esc(p.m)} ${esc(p.s)}</div><div class="row2"><button class="ok" data-ans="1">맞다</button><button class="no" data-ans="0">틀렸다</button></div>`
  :`<button class="primary" data-go="reveal">뜻 보기</button>`}</div>`);
}
function answer(ok){
  const t=test;t.answers.push(ok===t.q[t.i].t);t.i++;t.shown=false;
  if(t.i<t.items.length)return question();
  const rec={t:Date.now(),items:t.items.map((w,i)=>({h:w.h,m:w.m,s:w.s,ok:t.answers[i],p:t.q[i].t?"":t.q[i].p.m+" "+t.q[i].p.s}))};
  records.unshift(rec);save(KEY_R,records);
  result(rec,true);
}
function table(rec){
  return `<div class="wrap"><table><thead><tr><th>#</th><th>한자</th><th>뜻과 음</th><th>제시된 뜻</th><th>결과</th></tr></thead><tbody>${rec.items.map((x,i)=>
  `<tr><td>${i+1}</td><td class="h serif">${esc(x.h)}</td><td>${esc(x.m)} ${esc(x.s)}</td><td>${x.p===undefined?"-":x.p===""?"정답 그대로":esc(x.p)+" (틀린 뜻)"}</td><td><span class="pill ${x.ok?"ok":"no"}">${x.ok?"맞음":"틀림"}</span></td></tr>`).join("")}</tbody></table></div>`;
}
function result(rec){
  const c=rec.items.filter(x=>x.ok).length;
  show(`<div class="top">${back}<h2>시험 결과</h2></div><p class="score">${rec.items.length}문제 중 <b>${c}문제</b> 맞았습니다.</p>${table(rec)}
  <div class="row2"><button class="primary" data-go="start">다시 시험</button><button data-go="home">처음으로</button></div>`);
}
function manage(msg){
  show(`<div class="top">${back}<h2>단어 관리 (${words.length})</h2></div>
  <button class="primary" data-go="addopen" style="width:100%;margin-bottom:12px">+ 새 단어 추가</button>
  <button class="small" data-go="seed" style="margin-bottom:12px">기본 한자 100개 불러오기</button><div class="msg">${msg||""}</div>${toolbar()}
  ${words.length?`<ul class="list">${(st=>order().map(i=>row(i,st)).join(""))(stats())}</ul>`
  :`<div class="empty">한자가 없습니다. 위에서 첫 한자를 추가해 보세요.</div>`}`);
  }
function openAdd(){
  const d=document.createElement("div");d.className="modal";
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-label="새 단어 추가"><h2>새 단어 추가</h2><form><label>한자<input name="h" class="serif" maxlength="6" placeholder="예: 學" required></label><label>뜻<input name="m" placeholder="예: 배울" required></label><label>음<input name="s" maxlength="4" placeholder="예: 학" required></label><div class="err"></div><div class="acts"><button type="button" data-x>취소</button><button class="primary">추가</button></div></form></div>`;
  document.body.appendChild(d);
  d.querySelector("input").focus();
  d.querySelector("[data-x]").onclick=()=>d.remove();
  d.onclick=e=>{if(e.target===d)d.remove()};
  d.onkeydown=e=>{if(e.key==="Escape")d.remove()};
  d.querySelector("form").onsubmit=e=>{
    e.preventDefault();const f=e.target;
    const h=f.h.value.trim(),m=f.m.value.trim(),s=f.s.value.trim();
    if(words.some(w=>w.h===h)){d.querySelector(".err").textContent="이미 등록된 한자입니다.";return}
    words.unshift({h,m,s});save(KEY_W,words);d.remove();manage(`${h} 단어를 추가했습니다.`);
  };
}
function history(){
  show(`<div class="top">${back}<h2>시험 기록</h2></div>`+(records.length?records.map((r,i)=>{
    const c=r.items.filter(x=>x.ok).length;
    return `<details class="rec"><summary><span>${fmt(r.t)}</span><b>${c} / ${r.items.length}</b></summary>${table(r)}</details>`}).join("")
    :`<div class="empty">아직 시험 기록이 없습니다. 첫 시험을 시작해 보세요.</div>`));
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.go){const g=b.dataset.go;
    if(g==="home")home();else if(g==="start")start();else if(g==="manage")manage();else if(g==="seed")seed();else if(g==="addopen")openAdd();else if(g==="history")history();
    else if(g==="reveal"){test.shown=true;question()}}
  else if(b.dataset.ans!==undefined)answer(b.dataset.ans==="1");
  else if(b.dataset.sort){sortMode=b.dataset.sort;manage()}
  else if(b.dataset.del!==undefined){words.splice(+b.dataset.del,1);save(KEY_W,words);manage()}
});
home();
