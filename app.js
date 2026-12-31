/* ================= 实训结课互动墙 · 逻辑 ================= */

/* ---------- 无厘头词库（不局限专业，纯玩梗，笑点优先） ---------- */
const LIB = {
  noun: ['食堂阿姨的手抖','操场上的减肥跑','宿舍WiFi信号','三块钱的茶叶蛋','老板画的饼',
         '凌晨的泡面','共享单车的链条','教室第三排座位','奶茶里的珍珠','周一早八的闹钟',
         '打印店卡住的纸','掉在地上的鸡腿','室友的呼噜声','下雨天没带的伞','食堂打滚的张三',
         '过期三天的酸奶','被占用的插座','军训时的帽子','自习室的空调','外卖备注的小纸条'],
  mood: ['生无可恋','突然上头','精神萎靡','无语凝噎','强颜欢笑','极度清醒','怀疑人生',
         '心如死灰','莫名亢奋','眼神空洞','如坐针毡','飘然若仙','怒火中烧','佛系躺平','蠢蠢欲动'],
  act: ['在食堂打滚','对着镜子尬舞','偷偷拆快递','疯狂按电梯','给蚊子做思想工作',
        '跟Siri吵架','数天花板裂缝','假装认真听讲','给泡面计时','偷瞄隔壁答案',
        '跟自动门比反应','对着WiF i深呼吸','给石榴数颗粒','跟影子玩剪刀石头布','原地做广播体操'],
  event: ['结果被食堂阿姨认出来了','却发现 concatenated 打印机在吃纸','结果室友发来一模一样的',
          '但WiFi突然没了','结果周一还有早八','却发现钱只够买半根烤肠','结果触发了消防铃',
          '但老师刚好路过','结果给的不是同一个','却发现是上个世纪的作业','结果张三也在打滚',
          '但奶茶只剩冰了','结果自动门没开','却发现插头是松的']
};
/* 修正个别词条（避免符号错误） */
LIB.event[1]='却发现打印机正在吃纸';

/* 3套文案模板 */
const TPL = [
  n=>`【${n.name}】在实训期间遭遇了【${n.noun}】，内心【${n.mood}】，于是一个人悄悄【${n.act}】，万万没想到【${n.event}】。`,
  n=>`【${n.name}】是参悟新媒体终极奥义的打工人，日常沉迷【${n.act}】，时常感到【${n.mood}】，工作核心是守护【${n.noun}】，不料【${n.event}】。`,
  n=>`别人实训是学知识，【${n.name}】的实训是：手握【${n.noun}】，全程【${n.mood}】，一边【${n.act}】，一边安慰自己没事，结果【${n.event}】。`
];

/* 奖项 */
const AWARDS=['🏆 最佳熬夜奖','😂 最惨翻车奖','🎨 最佳整活奖','💪 最强甲方沟通奖','✨ 最佳进步奖','🎤 最佳氛围担当'];
/* 心情 */
const MOODS=[['😄','放飞了'],['😐','还行'],['😩','有点累'],['💥','破防了']];
/* 词云心情标签 */
const WM=['破防','上头','学到了','想下班','还想来'];

/* ---------- 状态 ---------- */
let DB=null, RT=null, MODE='demo';
const LS=(k,v)=>v===undefined?JSON.parse(localStorage.getItem('wx_'+k)||'[]'):localStorage.setItem('wx_'+k,JSON.stringify(v));
let myName=localStorage.getItem('wx_name')||'';
function __bindName(){const el=document.getElementById('myName');if(!el)return false;if(myName)el.value=myName;el.addEventListener('input',e=>{myName=e.target.value.trim();localStorage.setItem('wx_name',myName);});return true;}
if(!__bindName())document.addEventListener('DOMContentLoaded',__bindName);

const $=id=>document.getElementById(id);
const esc=s=>(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 专属海报状态（提前声明） */
let curEmoji='🐵', curTitle='', curLine='', pMood='😄';
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const randName=()=>rnd(['快乐打工人','封面大师','深夜剪辑师','甲方观察员','摸鱼达人','排版侠','通宵选手','表情包製造机'])+Math.floor(Math.random()*90+10);

/* ---------- 页面切换 ---------- */
function go(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));
  $(id).classList.add('show');
  if(id==='word')renderWord();
  if(id==='talk')renderTalk();
  if(id==='story')renderStory();
  if(id==='pick')initPick();
  if(id==='vote')renderVote();
  if(id==='mood')renderMood();
  if(id==='poster'){__tryPosterSafe();}
  if(id==='pv'){try{initPv();}catch(e){}}
  window.scrollTo(0,0);
}
function goHome(){closeScreen();document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));$('home').classList.add('show');updStat();}
function nm(){return myName||randName();}

/* ---------- 弹幕引擎 ---------- */
let dq=[],dbusy=false;
function danmu(text,color){
  const layer=$('danmu');
  const d=document.createElement('div');
  d.className='d';d.textContent=text;
  if(color)d.style.color=color;
  const y=Math.random()*60+8; d.style.top=y+'vh';
  layer.appendChild(d);
  const dur=9000+Math.random()*4000;
  d.animate([{transform:'translateX(0)'},{transform:`translateX(calc(-100vw - 100%))`}],{duration:dur,easing:'linear'})
   .onfinish=()=>d.remove();
}
function loopDanmu(){
  if(dq.length){danmu(dq.shift());}
  setTimeout(loopDanmu,2200);
}
loopDanmu();

/* ================= 词云 ================= */
let wmood='破防';
function initWordChips(){
  $('wordMood').innerHTML=WM.map(m=>`<span class="chip${m===wmood?' on':''}" onclick="wmood='${m}';initWordChips()">${m}</span>`).join('');
}
function addWord(){
  const t=$('wordInput').value.trim(); if(!t)return;
  const o={text:t,mood:wmood,name:nm(),ts:Date.now(),like:0};
  if(DB)DB.from('words').insert(o);else{let a=LS('words');a.push(o);LS('words',a);renderWord();}
  $('wordInput').value=''; danmu('☁️ '+t,'#fff');
}
function delWord(id){if(DB)DB.from('words').delete().eq('id',id);else{let a=LS('words');a.splice(id,1);LS('words',a);renderWord();}}
function likeWord(id,cur){const n=cur+1;if(DB)DB.from('words').update({like:n}).eq('id',id);else{let a=LS('words');a[id].like=n;LS('words',a);renderWord();}}
function renderWord(){
  let a=DB?Wcache:LS('words');
  const map={};a.forEach(w=>{map[w.text]=map[w.text]||{n:0,like:0,id:w.id};map[w.text].n++;map[w.text].like+=w.like||0;});
  let arr=Object.entries(map).sort((x,y)=>(y[1].n+y[1].like)-(x[1].n+x[1].like)).slice(0,40);
  const mx=Math.max(1,...arr.map(x=>x[1].n+x[1].like));
  $('wordCloud').innerHTML=arr.length?arr.map(([t,v])=>{
    const sz=14+Math.round(v.n/v.n*0)+(v.n+v.like)/mx*26;
    return `<span style="font-size:${sz}px;color:${rnd(['#ff6a88','#5b86e5','#f7971e','#11998e','#8e2de2','#ee0979'])}" onclick="likeWord(${v.id},${v.like})" title="+1">${esc(t)}</span>`;
  }).join(''):'<div style="color:#aaa;font-size:13px">还没人发，来抢沙发～</div>';
}

/* ================= 吐槽墙 ================= */
function addTalk(){
  const t=$('talkInput').value.trim(); if(!t)return;
  const o={text:t,name:nm(),ts:Date.now(),like:0};
  if(DB)DB.from('talks').insert(o);else{let a=LS('talks');a.push(o);LS('talks',a);renderTalk();}
  $('talkInput').value=''; danmu('💬 有人吐槽啦','#a1c4fd');
}
function likeTalk(id,cur){const n=cur+1;if(DB)DB.from('talks').update({like:n}).eq('id',id);else{let a=LS('talks');a[id].like=n;LS('talks',a);renderTalk();}}
function renderTalk(){
  let a=(DB?Tcache:LS('talks')).slice().sort((x,y)=>(y.like||0)-(x.like||0));
  $('talkList').innerHTML=a.length?a.map((t,i)=>`
    <div class="item"><div class="txt">${esc(t.text)}<div class="who">匿名 · ♥${t.like||0}</div></div>
    <div class="like${t.lk?' on':''}" onclick="likeTalk(${idxOf(a,i)},${t.like||0})">♥ ${t.like||0}</div></div>`).join('')
    :'<div style="color:#aaa;font-size:13px">暂无吐槽，悄悄说第一句～</div>';
}
function idxOf(arr,i){return DB?arr[i].id:i;}

/* ================= 故事接龙 ================= */
function addStory(){
  const t=$('storyInput').value.trim(); if(!t)return;
  const o={text:t,name:nm(),ts:Date.now(),like:0};
  if(DB)DB.from('stores').insert(o);else{let a=LS('stores');a.push(o);LS('stores',a);renderStory();}
  $('storyInput').value=''; danmu('📖 新结局+1','#ffd200');
}
function likeStory(id,cur){const n=cur+1;if(DB)DB.from('stores').update({like:n}).eq('id',id);else{let a=LS('stores');a[id].like=n;LS('stores',a);renderStory();}}
function renderStory(){
  let a=(DB?Scache:LS('stores')).slice().sort((x,y)=>(y.like||0)-(x.like||0));
  $('storyList').innerHTML=a.length?a.map((t,i)=>`
    <div class="item"><div class="txt">${esc(t.text)}<div class="who">—— ${esc(t.name)} · ♥${t.like||0}</div></div>
    <div class="like" onclick="likeStory(${DB?t.id:i},${t.like||0})">♥ ${t.like||0}</div></div>`).join('')
    :'<div style="color:#aaa;font-size:13px">等你的离谱结局～</div>';
}

/* ================= 搞笑文案选词 ================= */
const GROUPS=[['noun','① 奇葩名词'],['mood','② 心理状态'],['act','③ 离谱动作'],['event','④ 神反转']];
let pick={};
function initPick(){
  $('pickGroups').innerHTML=GROUPS.map(([k,l])=>`
    <div class="pickgroup"><div class="lb">${l}</div>
    <div class="pickbox" id="pb_${k}" onclick="rollPick('${k}')">点我随机选…</div></div>`).join('');
  GROUPS.forEach(([k])=>{if(!pick[k])pick[k]=rnd(LIB[k]);$('pb_'+k).textContent=pick[k];});
}
function rollPick(k){
  const box=$('pb_'+k); let n=0;
  const t=setInterval(()=>{box.textContent=rnd(LIB[k]);n++;if(n>8){clearInterval(t);pick[k]=rnd(LIB[k]);box.textContent=pick[k];}},60);
}
function buildStory(){
  const n={name:nm(),noun:pick.noun,mood:pick.mood,act:pick.act,event:pick.event};
  return rnd(TPL)(n);
}
function genStory(){$('storyOut').textContent=buildStory();}
function copyStory(){navigator.clipboard.writeText($('storyOut').textContent);danmu('📋 已复制','#38ef7d');}

/* ================= 投票/助威 ================= */
function renderVote(){
  $('voteList').innerHTML=AWARDS.map((a,i)=>`
    <div class="card" style="margin-bottom:10px">
      <div style="font-weight:800;font-size:15px;margin-bottom:8px">${a}</div>
      <div class="row"><input id="vn_${i}" placeholder="输入要助威的同学名字" maxlength="10">
      <button class="btn" onclick="cheer(${i})">助威</button></div>
      <div id="vl_${i}"></div>
    </div>`).join('');
  AWARDS.forEach((a,i)=>renderVoteList(i));
}
function cheer(i){
  const inp=$('vn_'+i); const name=inp.value.trim(); if(!name)return;
  const o={award:AWARDS[i],name,ts:Date.now()};
  if(DB)DB.from('votes').insert(o);else{let a=LS('votes');a.push(o);LS('votes',a);renderVoteList(i);}
  inp.value=''; danmu(`🏆 ${name} 冲【${AWARDS[i].replace(/^\S+\s/,'')}】！`,'#ffd200');
}
function renderVoteList(i){
  let all=DB?Vcache:LS('votes');
  let a=all.filter(v=>v.award===AWARDS[i]);
  const map={};a.forEach(v=>map[v.name]=(map[v.name]||0)+1);
  let arr=Object.entries(map).sort((x,y)=>y[1]-x[1]).slice(0,5);
  const mx=Math.max(1,...arr.map(x=>x[1]));
  $('vl_'+i).innerHTML=arr.length?arr.map(([n,c])=>`
    <div class="vname" style="font-size:13px;margin:6px 0 2px">${esc(n)} · ${c}票</div>
    <div class="bar"><i style="width:${c/mx*100}%">${c}</i></div>`).join(''):'<div style="font-size:11px;color:#aaa">还没人助威</div>';
}

/* ================= 心情 ================= */
function renderMood(){
  $('moodBtns').innerHTML=MOODS.map(([e,t])=>`<button class="moodbtn" onclick="setMood('${e}','${t}')">${e}<span class="t">${t}</span></button>`).join('');
}
function setMood(e,t){if(DB)DB.from('moods').insert({mood:e,ts:Date.now()});else{let a=LS('moods');a.push({mood:e});LS('moods',a);renderMood();}danmu(e+' '+t,'#fff');}

/* ================= 统计 ================= */
function updStat(){
  $('stWord').textContent=(DB?Wcache:LS('words')).length;
  $('stTalk').textContent=(DB?Tcache:LS('talks')).length;
  $('tPick').textContent=LS('picks').length;
  $('stVote').textContent=(DB?Vcache:LS('votes')).length;
}

/* ================= 大屏 ================= */
let Wcache=[],Tcache=[],Scache=[],Vcache=[],Mcache=[],PVLcache=[],PVVcache=[];
function openScreen(){$('screen').classList.add('show');renderBigAll();}
function closeScreen(){$('screen').classList.remove('show');}
function stab(el,id){
  document.querySelectorAll('.screentop .tab').forEach(t=>t.classList.remove('on'));el.classList.add('on');
  document.querySelectorAll('.sview').forEach(v=>v.classList.remove('show'));$(id).classList.add('show');
}
function renderBigAll(){renderWord();renderTalk();renderStory();renderVote();renderMoodBig();if(typeof refreshPvCache==='function')refreshPvCache();
  // 大屏词云
  let a=DB?Wcache:LS('words');const map={};
  a.forEach(w=>{map[w.text]=map[w.text]||{n:0};map[w.text].n++;});
  let arr=Object.entries(map).sort((x,y)=>y[1].n-x[1].n).slice(0,50);
  const mx=Math.max(1,...arr.map(x=>x[1].n));
  $('bigCloud').innerHTML=arr.length?arr.map(([t,v])=>`<span style="font-size:${16+v.n/mx*60}px;color:${rnd(['#ff9a9e','#a1c4fd','#ffd200','#38ef7d','#d4a5ff','#ff99ac'])}">${esc(t)}</span>`).join(''):'<div style="color:#888">等待大家发词…</div>';
  $('bigTalk').innerHTML=(DB?Tcache:LS('talks')).slice().sort((x,y)=>(y.like||0)-(x.like||0)).slice(0,20).map(t=>`<div class="bitem"><span>${esc(t.text)}</span><span class="blike">♥${t.like||0}</span></div>`).join('')||'<div style="color:#888">暂无吐槽</div>';
  $('bigStory').innerHTML=(DB?Scache:LS('stores')).slice().sort((x,y)=>(y.like||0)-(x.like||0)).slice(0,15).map(t=>`<div class="bitem"><span>${esc(t.text)}</span><span class="blike">♥${t.like||0}</span></div>`).join('')||'<div style="color:#888">暂无故事</div>';
  // 投票大屏
  $('bigVote').innerHTML=AWARDS.map(aw=>{
    let a=(DB?Vcache:LS('votes')).filter(v=>v.award===aw);const map={};a.forEach(v=>map[v.name]=(map[v.name]||0)+1);
    let arr=Object.entries(map).sort((x,y)=>y[1]-x[1]).slice(0,5);const mx=Math.max(1,...arr.map(x=>x[1]));
    return `<div class="vrow"><div class="vname">${aw}</div>${arr.map(([n,c])=>`<div class="vname" style="font-size:14px;margin:3px 0">${esc(n)}</div><div class="vbar"><i style="width:${c/mx*100}%">${c}</i></div>`).join('')||'<div style="font-size:12px;color:#888">暂无</div>'}</div>`;
  }).join('');
}
function renderMoodBig(){
  let a=DB?Mcache:LS('moods');const map={};MOODS.forEach(m=>map[m[0]]=0);a.forEach(m=>map[m.mood]=(map[m.mood]||0)+1);
  $('bigMood').innerHTML=MOODS.map(([e,t])=>`<div class="m"><div class="e">${e}</div><div class="n">${map[e]||0}</div><div class="l">${t}</div></div>`).join('');
}
function genBig(){$('bigStoryOut').textContent=buildStory();}

/* ================= 实时数据库(可选 Supabase) ================= */
function saveCfg(){
  const u=$('cfgUrl').value.trim(),k=$('cfgKey').value.trim();
  if(!u||!k){alert('两个都填上才连实时库；留空=演示模式');return;}
  localStorage.setItem('wx_url',u);localStorage.setItem('wx_key',k);initDB();
}

/* ===== 实时订阅兼容层：兼容 supabase-js v1 / v2 ===== */
function _ch(db,table,cb){
  try{
    var q=db.channel?db.channel('rt-'+table):null;
    if(q&&q.on){
      q.on('postgres_changes',{event:'*',schema:'public',table:table},
        function(p){try{cb(p.eventType||p.type,p.new,p.old);}catch(e){}});
      if(q.subscribe){
        q.subscribe(function(st){window.__rtState=table+':'+st;});
      }
      return {_v2:q,unsubscribe:function(){try{db.removeChannel(q);}catch(e){}}};
    }
    var old=db.from(table).on('*',function(p){try{cb(p.eventType||p.type,p.new,p.old);}catch(e){}});
    window.__why='';
    return old;
  }catch(e){
    window.__why='订阅'+table+'失败:'+(e&&e.message||e);
    try{diag();}catch(_){}
    return null;
  }
}

async function initDB(){
  // 优先级：内置config.js > 本机填写 > 演示模式
  const CFG=window.SUPA_CONFIG||{};
  const u=localStorage.getItem('wx_url')||CFG.url||'';
  const k=localStorage.getItem('wx_key')||CFG.key||'';
  if(!u||!k){MODE='demo';setMode();return;}
  try{
    const sb=window.supabase;
    if(!sb){MODE='demo';setMode();window.__why='supabase库未加载(CDN被拦或config未上传)';diag();return;}
    DB=sb.createClient(u,k);RT=DB;MODE='live';setMode();window.__why='';
    window.__rtOK=(typeof DB.channel==='function')?'v2':'v1';
    if(window.__rtOK==='v2'&&!DB.channel('__probe')){window.__why='当前库版本不支持channel()';diag();}
    const pull=async(t,cb)=>{const{data}=await DB.from(t).select('*').order('ts',{ascending:false}).limit(200);cb((data||[]).reverse());};
    const sub=(t,cb)=>{pull(t,cb);_ch(DB,t,function(){pull(t,cb);});};
    sub('words',d=>{Wcache=d;renderWord();renderBigAll();});
    sub('talks',d=>{Tcache=d;renderTalk();});
    sub('stores',d=>{Scache=d;renderStory();});
    sub('votes',d=>{Vcache=d;renderVote();renderBigAll();});
    sub('moods',d=>{Mcache=d;renderMoodBig();});
  }catch(e){MODE='demo';setMode();window.__why='初始化异常:'+(e&&e.message||e);diag();}
}
function setMode(){
  $('modeTag').textContent=MODE==='live'?'实时模式':'演示模式';
  const d=$('connDot');
  if(MODE==='live'){d.textContent='● 已连接';d.className='conn on';}
  else{d.textContent='● 本机';d.className='conn off';}
}

/* 初始化 */
initWordChips();updStat();setMode();
/* 加载 Supabase JS：只要配了 config.js 或本机存过 key 就加载
   （原写法只判断 localStorage，导致用 config.js 时库永远不加载 → 一直停在演示模式） */
(function(){
  const CFG0=window.SUPA_CONFIG||{};
  const hasCfg=!!((localStorage.getItem('wx_url')||CFG0.url||'').trim() &&
                  (localStorage.getItem('wx_key')||CFG0.key||'').trim());
  if(!hasCfg) return;
  if(window.supabase){initDB();return;}
  const s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  s.onload=function(){ try{initDB();}catch(e){console.error('[互动墙] initDB失败',e);} };
  s.onerror=function(){ window.__why='CDN加载失败(jSDelivr被拦)';diag();
    var f=document.createElement('script');f.src='https://unpkg.com/@supabase/supabase-js@2';
    f.onload=function(){try{initDB();}catch(e){}};
    f.onerror=function(){window.__why='CDN主备都失败(网络屏蔽)';diag();};
    document.head.appendChild(f); };
  document.head.appendChild(s);
  /* 8秒还没连上就提示，避免默默停在演示模式 */
  setTimeout(function(){
    if(MODE!=='live'){
      const dot=$('connDot');
      if(dot){dot.textContent='● 连接中/失败';dot.className='conn off';}
      setTimeout(function(){if(MODE==='live'&&!window.__rtAlive){window.__why='已连接但实时订阅未确认（数据仍可手动刷新）';diag();}},6000);
      console.warn('[互动墙] 未进入实时模式。排查：1)config.js是否已上传 2)URL/key是否正确 3)CDN能否访问');
      diag();
    }
  },8000);
})();

/* ================= 留念卡片生成（html2canvas） ================= */
function openHelp(){go('help');}
function showCard(el){
  const mask=$('cardMask'), wrap=$('cardWrap');
  wrap.innerHTML=''; wrap.appendChild(el.cloneNode(true));
  mask.style.display='flex';
  // 等图片渲染
  setTimeout(()=>{
    html2canvas(wrap.firstChild,{scale:2.6,backgroundColor:null,useCORS:true}).then(cv=>{
      wrap.innerHTML=''; wrap.appendChild(cv);
      cv.style.width='100%'; cv.style.borderRadius='18px';
    }).catch(()=>{});
  },60);
}
function closeCard(){$('cardMask').style.display='none';}
document.addEventListener('DOMContentLoaded',function(){var m=$('cardMask');if(m)m.addEventListener('click',e=>{if(e.target.id==='cardMask')closeCard();});});

/* 卡片外观基类 */
function cardBox(inner){
  const d=document.createElement('div');
  d.style.cssText='width:320px;padding:22px 20px;border-radius:20px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:linear-gradient(150deg,#fff6f8,#eef4ff);box-shadow:0 10px 30px rgba(0,0,0,.15)';
  d.innerHTML=inner;
  return d;
}
function cardHead(title,emoji){
  return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
    <span style="font-size:26px">${emoji}</span>
    <div><div style="font-size:18px;font-weight:900;color:#2b2140">${title}</div>
    <div style="font-size:10px;color:#ff6a88;font-weight:700">网络与新媒体 · 实训结课纪念</div></div></div>`;
}
function cardFoot(){
  const d=new Date();
  return `<div style="margin-top:16px;padding-top:10px;border-top:1px dashed #e5c6cf;font-size:10px;color:#999;display:flex;justify-content:space-between">
    <span>${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}</span>
    <span>#实训结课互动墙</span></div>`;
}

/* 搞笑文案卡 */
function makeStoryCard(){
  const txt=$('storyOut').textContent.trim();
  if(!txt||txt.indexOf('点上面')>=0){alert('先生成一段段子，再做卡片哦～');return;}
  const body=txt.replace(/【/g,'<b style="color:#ff6a88">【').replace(/】/g,'】</b>');
  const html=cardHead('我的新媒体人生','🎲')
    +`<div style="font-size:15px;line-height:2;font-weight:600;color:#2b2140;background:rgba(255,255,255,.7);border-radius:14px;padding:14px">${body}</div>`
    +cardFoot();
  showCard(cardBox(html));
}

/* 词云海报卡 */
function makeWordCard(){
  let a=LS('words');
  if(!a.length){alert('还没人发词哦～');return;}
  const map={};a.forEach(w=>{map[w.text]=(map[w.text]||0)+1+(w.like||0);});
  let arr=Object.entries(map).sort((x,y)=>y[1]-x[1]).slice(0,20);
  const mx=Math.max(1,...arr.map(x=>x[1]));
  const cols=['#ff6a88','#5b86e5','#f7971e','#11998e','#8e2de2','#ee0979'];
  const cloud=arr.map(([t,v])=>`<span style="font-size:${14+v/mx*26}px;color:${rnd(cols)};font-weight:800;margin:3px 6px;display:inline-block">${esc(t)}</span>`).join('');
  const html=cardHead('我们的实训关键词','☁️')
    +`<div style="text-align:center;padding:10px 4px;background:radial-gradient(circle,#fff,#faf5ff);border-radius:14px;min-height:150px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center">${cloud}</div>`
    +`<div style="text-align:center;font-size:11px;color:#888;margin-top:8px">共 ${a.length} 条词 · 全班集体心声</div>`
    +cardFoot();
  showCard(cardBox(html));
}

/* 颁奖海报卡 */
function makeVoteCard(){
  let all=LS('votes');
  if(!all.length){alert('还没人助威哦～');return;}
  let rows='';
  AWARDS.forEach(aw=>{
    let a=all.filter(v=>v.award===aw);if(!a.length)return;
    const map={};a.forEach(v=>map[v.name]=(map[v.name]||0)+1);
    let arr=Object.entries(map).sort((x,y)=>y[1]-x[1]).slice(0,3);
    const medal=['🥇','🥈','🥉'];
    rows+=`<div style="margin-bottom:10px"><div style="font-size:13px;font-weight:800;color:#8e2de2;margin-bottom:4px">${aw}</div>`
      +arr.map(([n,c],i)=>`<div style="font-size:12px;font-weight:700;color:#2b2140;margin:2px 0">${medal[i]} ${esc(n)} · ${c}票</div>`).join('')+'</div>';
  });
  const html=cardHead('实训奥斯卡','🏆')
    +`<div style="background:rgba(255,255,255,.7);border-radius:14px;padding:12px">${rows||'暂无'}</div>`
    +cardFoot();
  showCard(cardBox(html));
}

/* ================= 🎨 专属海报 ================= */
/* 大 emoji 库（分类，100+，彰显独特性） */
const EMOJI_LIB={
  '😀笑脸':['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥳','😏','😒','😞','😔','😟','😕','🙁','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕'],
  '🐵动物':['🐵','🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🦗','🦂','🐢','🐍','🦎','🦖','🦕','🐙','🦑','🦐','🦀','🐡','🐠','🐟','🐬','🐳','🐋','🦈','🐊','🐅','🦓','🦒','🦘','🦔','🐿️'],
  '🍕食物':['🍕','🍔','🍟','🌭','🥪','🌮','🌯','🥙','🍳','🥞','🥐','🍞','🥖','🧀','🍗','🍖','🥩','🌽','🥕','🍠','🥔','🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🥑','🍆','🌶️','🥦','🍄','🥜','🍿','🍦','🍧','🍨','🍩','🍪','🎂','🍰','🧁','🥧','🍫','🍬','🍭','🍮','🍯','☕','🍵','🧃','🥤','🍺','🧋'],
  '⚽活动':['⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🎱','🏓','🏸','🥅','🎯','🎮','🎲','🎳','🎨','🎤','🎧','🎷','🎸','🎹','🥁','🎺','🚴','🏊','🏃','🚶','🧘','🏋️','🤸','⛹️','🤾','🎽','🛹','🛼','⛷️','🏂','🎿','🎣','🚵','🥊','🤼'],
  '🌟符号':['⭐','🌟','✨','💫','⚡','🔥','💥','💯','❤️','🧡','💛','💚','💙','💜','🖤','🤍','💗','💖','💝','💞','💕','❣️','💌','🎀','🎁','🎈','🎉','🎊','🏆','🥇','🥈','🥉','💎','🔮','🪄','🎵','🎶','🌈','☀️','🌤️','⛅','🌙','☁️','❄️','⛄','🌊','🍀','🌸','🌻','🌹','🌷','💐','🍂','🍁'],
  '💼生活':['💻','📱','⌨️','🖥️','🖨️','📷','📸','🎥','📞','☎️','📺','📻','⏰','⌚','📚','📖','📝','✏️','📌','📎','✂️','📏','🔑','🔒','💡','🔋','🔌','💰','💳','🛒','🛍️','🎒','👟','🧢','🕶️','👓','💄','💅','🧴','🧵','🧶','👕','👗','👘','🥻','🩴','🧦','🧤','🎩'],
  '👾搞怪':['👻','💀','☠️','👽','👾','🤖','🎃','😈','👿','💩','🤡','👹','👺','🗿','🫥','👀','🧠','🫀','🫁','🦷','🦴','💋','👄','👐','🙌','👏','🤝','👍','👎','✌️','🤞','🤟','🤘','👌','🤌','🤏','✋','🖐️','🫶','💪','🦾','🦵','🦶','👂','👃','🧏']
};
const EMOJI_NAME={"😀": "笑咧嘴开心", "😃": "笑大眼", "😄": "笑眯眼", "😁": "笑露牙", "😆": "笑眯眼", "😅": "笑汗苦笑", "😂": "笑哭流泪", "🤣": "笑翻滚", "😊": "笑脸红害羞", "😇": "笑天使光环", "🙂": "微笑", "🙃": "倒脸反讽", "😉": "眨眼", "😌": "平静放松", "😍": "爱心眼喜欢", "🥰": "爱心笑被爱", "😘": "飞吻", "😗": "亲亲", "😙": "亲笑脸", "😚": "亲闭眼", "😋": "好吃馋", "😛": "调皮吐舌", "😝": "吐眼斜", "😜": "眨眼吐舌", "🤪": "搞怪疯", "🤨": "挑眉怀疑", "🧐": " monocle 审视", "🤓": "书呆眼镜", "😎": "酷墨镜", "🥳": "庆祝派对", "😏": "得意", "😒": "不爽", "😞": "失望", "😔": "忧郁", "😟": "担心", "😕": "疑惑", "🙁": "不高兴", "😣": "忍耐", "😖": "纠结", "😫": "累瘫", "😩": "疲惫", "🥺": "可怜恳求", "😢": "流泪", "😭": "大哭", "😤": "生气鼻气", "😠": "怒", "😡": "愤怒", "🤬": "骂脏话", "🤯": "震惊爆炸", "😳": "脸红尴尬", "🥵": "热", "🥶": "冷", "😱": "尖叫恐惧", "😨": "害怕", "😰": "焦虑汗", "😥": "失望汗", "😓": "汗苦", "🤗": "抱拥抱", "🤔": "思考", "🤭": "捂嘴偷笑", "🤫": "嘘安静", "🤥": "说谎鼻长", "😶": "无语沉默", "😐": "面无表情", "😑": "无语", "😬": "尴尬龇牙", "🙄": "翻白眼", "😯": "惊讶哦", "😦": "惊讶", "😧": "震惊", "😮": "哇", "😲": "吃惊", "🥱": "困打哈欠", "😴": "睡", "🤤": "流口水", "😪": "困", "😵": "晕", "🤐": "拉链嘴闭嘴", "🥴": "醉晕", "🤢": "恶心", "🤮": "吐", "🤧": "打喷嚏感冒", "😷": "口罩", "🤒": "生病体温", "🤕": "受伤绷带", "🐵": "猴脸", "🐶": "狗", "🐱": "猫", "🐭": "老鼠", "🐹": "仓鼠", "🐰": "兔", "🦊": "狐狸", "🐻": "熊", "🐼": "熊猫", "🐨": "考拉", "🐯": "老虎", "🦁": "狮子", "🐮": "牛", "🐷": "猪", "🐸": "青蛙", "🐔": "鸡", "🐧": "企鹅", "🐦": "鸟", "🐤": "小鸡", "🦆": "鸭", "🦅": "鹰", "🦉": "猫头鹰", "🦇": "蝙蝠", "🐺": "狼", "🐗": "野猪", "🐴": "马", "🦄": "独角兽", "🐝": "蜜蜂", "🐛": "虫毛毛虫", "🦋": "蝴蝶", "🐌": "蜗牛", "🐞": "瓢虫", "🐜": "蚂蚁", "🦗": "蟋蟀", "🦂": "蝎子", "🐢": "乌龟", "🐍": "蛇", "🦎": "蜥蜴", "🦖": "恐龙霸王龙", "🦕": "恐龙长颈", "🐙": "章鱼", "🦑": "鱿鱼", "🦐": "虾", "🦀": "螃蟹", "🐡": "河豚", "🐠": "热带鱼", "🐟": "鱼", "🐬": "海豚", "🐳": "鲸", "🐋": "鲸", "🦈": "鲨鱼", "🐊": "鳄鱼", "🐅": "虎", "🦓": "斑马", "🦒": "长颈鹿", "🦘": "袋鼠", "🦔": "刺猬", "🐿️": "松鼠", "🍕": "披萨", "🍔": "汉堡", "🍟": "薯条", "🌭": "热狗", "🥪": "三明治", "🌮": "塔可", "🌯": "卷饼", "🥙": "口袋饼", "🍳": "煎蛋", "🥞": "煎饼", "🥐": "可颂牛角包", "🍞": "面包", "🥖": "法棍", "🧀": "奶酪", "🍗": "鸡腿", "🍖": "肉骨头", "🥩": "牛排肉", "🌽": "玉米", "🥕": "胡萝卜", "🍠": "红薯", "🥔": "土豆", "🍎": "苹果", "🍐": "梨", "🍊": "橘子橙", "🍋": "柠檬", "🍌": "香蕉", "🍉": "西瓜", "🍇": "葡萄", "🍓": "草莓", "🫐": "蓝莓", "🍒": "樱桃", "🍑": "桃子屁股", "🥭": "芒果", "🍍": "菠萝", "🥥": "椰子", "🥝": "猕猴桃", "🍅": "番茄", "🥑": "牛油果", "🍆": "茄子", "🌶️": "辣椒", "🥦": "西兰花", "🍄": "蘑菇", "🥜": "花生", "🍿": "爆米花", "🍦": "冰淇淋", "🍧": "刨冰", "🍨": "冰淇淋", "🍩": "甜甜圈", "🍪": "饼干", "🎂": "蛋糕生日", "🍰": "蛋糕", "🧁": "杯子蛋糕", "🥧": "派", "🍫": "巧克力", "🍬": "糖", "🍭": "棒棒糖", "🍮": "布丁", "🍯": "蜂蜜", "☕": "咖啡茶", "🍵": "茶", "🧃": "果汁盒", "🥤": "饮料奶茶", "🍺": "啤酒", "🧋": "奶茶", "⚽": "足球", "🏀": "篮球", "🏈": "橄榄球", "⚾": "棒球", "🥎": "垒球", "🎾": "网球", "🏐": "排球", "🏉": "橄榄球", "🎱": "台球", "🏓": "乒乓球", "🏸": "羽毛球", "🥅": "球门", "🎯": "靶飞镖命中", "🎮": "游戏手柄", "🎲": "骰子", "🎳": "保龄球", "🎨": "画调色板", "🎤": "麦克风唱歌", "🎧": "耳机", "🎷": "萨克斯", "🎸": "吉他", "🎹": "钢琴", "🥁": "鼓", "🎺": "小号", "🚴": "骑车", "🏊": "游泳", "🏃": "跑步", "🚶": "走路", "🧘": "瑜伽冥想", "🏋️": "举铁健身", "🤸": "体操翻滚", "⛹️": "运球", "🤾": "手球", "🎽": "跑步背心", "🛹": "滑板", "🛼": "轮滑", "⛷️": "滑雪", "🏂": "单板滑雪", "🎿": "双板滑雪", "🎣": "钓鱼", "🚵": "山地车", "🥊": "拳击", "🤼": "摔跤", "⭐": "星", "🌟": "闪星", "✨": "闪闪", "💫": "晕星", "⚡": "闪电", "🔥": "火", "💥": "爆炸", "💯": "百分满分", "❤️": "红心爱", "🧡": "橙心", "💛": "黄心", "💚": "绿心", "💙": "蓝心", "💜": "紫心", "🖤": "黑心", "🤍": "白心", "💗": "心跳", "💖": "闪心", "💝": "礼物心", "💞": "转心", "💕": "两心", "❣️": "感叹心", "💌": "情书", "🎀": "蝴蝶结", "🎁": "礼物", "🎈": "气球", "🎉": "庆祝礼花", "🎊": "彩球", "🏆": "奖杯", "🥇": "金牌第一", "🥈": "银牌第二", "🥉": "铜牌第三", "💎": "钻石", "🔮": "水晶球", "🪄": "魔法棒", "🎵": "音符", "🎶": "音符", "🌈": "彩虹", "☀️": "太阳", "🌤️": "太阳云", "⛅": "多云", "🌙": "月亮", "☁️": "云", "❄️": "雪花", "⛄": "雪人", "🌊": "海浪", "🍀": "四叶草幸运", "🌸": "樱花", "🌻": "向日葵", "🌹": "玫瑰", "🌷": "郁金香", "💐": "花束", "🍂": "落叶", "🍁": "枫叶", "💻": "笔记本电脑", "📱": "手机", "⌨️": "键盘", "🖥️": "电脑显示器", "🖨️": "打印机", "📷": "相机", "📸": "拍照闪光灯", "🎥": "摄像机", "📞": "电话", "☎️": "电话", "📺": "电视", "📻": "收音机", "⏰": "闹钟", "⌚": "手表", "📚": "书堆", "📖": "打开书", "📝": "备忘录写字", "✏️": "铅笔", "📌": "图钉", "📎": "回形针", "✂️": "剪刀", "📏": "尺子", "🔑": "钥匙", "🔒": "锁", "💡": "灯泡想法", "🔋": "电池", "🔌": "插头", "💰": "钱袋", "💳": "银行卡", "🛒": "购物车", "🛍️": "购物袋", "🎒": "书包背包", "👟": "鞋运动鞋", "🧢": "帽子棒球帽", "🕶️": "墨镜", "👓": "眼镜", "💄": "口红", "💅": "美甲", "🧴": "瓶洗护", "🧵": "线", "🧶": "毛线", "👕": "T恤", "👗": "裙子", "👘": "和服", "🥻": "纱丽", "🩴": "拖鞋", "🧦": "袜子", "🧤": "手套", "🎩": "礼帽", "👻": "幽灵鬼", "💀": "骷髅", "☠️": "骷髅头", "👽": "外星人", "👾": "小怪兽像素", "🤖": "机器人", "🎃": "南瓜灯", "😈": "恶魔角", "👿": "恶魔生气", "💩": "便便", "🤡": "小丑", "👹": "红鬼", "👺": "天狗", "🗿": "石像摩艾", "🫥": "隐身虚线", "👀": "眼睛看", "🧠": "大脑", "🫀": "心脏", "🫁": "肺", "🦷": "牙", "🦴": "骨头", "💋": "唇印", "👄": "嘴", "👐": "张开手", "🙌": "举手欢呼", "👏": "鼓掌", "🤝": "握手", "👍": "赞点赞", "👎": "踩", "✌️": "剪刀手耶", "🤞": "交叉手指", "🤟": "我爱你手", "🤘": "摇滚", "👌": "OK", "🤌": "捏手意大利", "🤏": "一点点", "✋": "停手", "🖐️": "手掌", "🫶": "手心", "💪": "肌肉加油", "🦾": "机械臂", "🦵": "腿", "🦶": "脚", "👂": "耳朵", "👃": "鼻子", "🧏": "听聋"};
const EMOJI_ALL=Object.values(EMOJI_LIB).flat();
let curCat='😀笑脸';
function renderEmojiCats(){
  $('emojiCats').innerHTML=Object.keys(EMOJI_LIB).map(c=>`<span class="ec${c===curCat?' on':''}" onclick="curCat='${c}';renderEmojiCats();renderEmojiGrid()">${c}</span>`).join('');
}
function renderEmojiGrid(){
  const kw=($('emojiSearch').value||'').trim();
  let list;
  const EMOJI_SYN={"加班": "工作搬砖打工班熬夜", "工作": "加班搬砖打工", "搬砖": "加班打工工作", "打工": "加班搬砖工作班", "班": "加班", "熬夜": "睡困夜熬黑眼圈", "困": "熬夜睡觉", "睡觉": "困熬夜", "学习": "读书书学霸笔记本", "考试": "满分分试卷书", "伤心": "哭难过泪", "难过": "哭伤心泪", "开心": "笑高兴哈乐", "高兴": "开心笑脸", "喜欢": "爱心爱心动", "爱": "爱心喜欢心", "帅": "酷墨镜墨镜", "酷": "帅墨镜", "美": "花漂亮裙子", "漂亮": "美花", "生日": "蛋糕礼物庆祝", "礼物": "生日庆祝", "吃饭": "食物饿汉堡", "饿": "食物吃饭", "喝": "奶茶咖啡饮料", "奶茶": "喝茶饮料", "搞笑": "笑搞怪小丑沙雕", "沙雕": "搞笑搞怪", "猫": "猫咪", "狗": "狗犬汪", " cows": "牛"};
 if(EMOJI_SYN[kw]){ let kw2=EMOJI_SYN[kw]; list=EMOJI_ALL.filter(e=>(EMOJI_NAME[e]||"").includes(kw2)); } else if(kw&&!EMOJI_SYN[kw]){ list=EMOJI_ALL.filter(e=>e.includes(kw)||(EMOJI_NAME[e]||'').includes(kw)); } if(list.length>1) list=[...new Set(list)];
  else{ list=EMOJI_LIB[curCat]||[]; }
  const g=$('emojiGrid');
  g.innerHTML=list.length?list.map(e=>`<span class="em${e===curEmoji?' sel':''}" onclick="pickEmoji('${e}')">${e}</span>`).join('')
    :'<div style="grid-column:span 7;color:#aaa;font-size:12px;padding:10px">没找到，换个关键词试试～</div>';
}
function pickEmoji(e){curEmoji=e;$('pAvatar').textContent=e;renderEmojiGrid();}

/* 称号库（搞笑+正能量混搭） */
const TITLE_LIB=['实训显眼包','封面战神','排版魔术师','甲方终结者','通宵冠军','剪辑鬼才','摸鱼大师','导出锦鲤',
  '灵感收集器','熬夜仙人','需求翻译官','一键三连王','破防艺术家',' deadline战士','爆款预言家','字体纠结怪',
  '表情包供货商','精神状态领先','课间突击手','PPT炼金师','选题雷达','色彩拿捏者','卡点节奏王','氛围组组长',
  '全网最会','微操天花板','手速爆表','神仙队友','人间清醒','快乐源泉'];
const LINE_LIB=['实训很累，但我很帅','只要我改得够快，deadline就追不上我','甲方满意是我的KPI','熬夜是成年人唯一的自由',
  '导出成功的那一刻我释然了','我可能不优秀，但我很抗造','排版不平，何以平天下','今天也是被灵感眷顾的一天',
  '封面一换，流量不断','我在实训中悟到了人生','别问，问就是在赶作业','用魔法打败需求','精神状态良好（确信）',
  '我把青春献给了快捷键','BGM一响，专业登场','毕业前最后的疯狂','这就是新媒体人的浪漫','稳住，我们能赢'];
/* 不重复随机：同一批内容抽完再洗牌，减少撞款 */
const USED={};
function rndUniq(key,lib){
  if(!USED[key]||!USED[key].length){USED[key]=[...lib].sort(()=>Math.random()-.5);}
  return USED[key].pop();
}
function rollTitle(){curTitle=rndUniq('t',TITLE_LIB);$('pTitle').textContent=curTitle;}
function rollLine(){curLine=rndUniq('l',LINE_LIB);$('pLine').textContent=curLine;}
function initPoster(){
  $('pAvatar').textContent=curEmoji;
  if(!curTitle){curTitle=rndUniq('t',TITLE_LIB);$('pTitle').textContent=curTitle;}
  if(!curLine){curLine=rndUniq('l',LINE_LIB);$('pLine').textContent=curLine;}
  $('pMood').innerHTML=MOODS.map(([e,t])=>`<span class="chip${e===pMood?' on':''}" onclick="pMood='${e}';initPoster()">${e} ${t}</span>`).join('');
  renderEmojiCats();renderEmojiGrid();
}
/* 生成专属海报卡（竖版，独一无二） */
function makePosterCard(){
  const name=nm();
  const title=curTitle||rnd(TITLE_LIB);
  const line=curLine||rnd(LINE_LIB);
  const moodTxt=(MOODS.find(m=>m[0]===pMood)||['',''])[1];
  const html=cardHead('我的专属名片','🎨')
    +`<div style="text-align:center">
        <div style="font-size:96px;line-height:1;background:radial-gradient(circle,#fff,#faf5ff);border-radius:24px;padding:12px 0;user-select:none">${curEmoji}</div>
        <div style="font-size:22px;font-weight:900;color:#2b2140;margin-top:12px">${esc(name)}</div>
        <div style="display:inline-block;margin-top:6px;padding:4px 14px;border-radius:20px;font-size:13px;font-weight:800;color:#fff;background:linear-gradient(135deg,#8e2de2,#4a00e0)">${esc(title)}</div>
      </div>
      <div style="margin-top:14px;background:rgba(255,255,255,.75);border-radius:14px;padding:12px;font-size:14px;font-weight:700;color:#2b2140;line-height:1.7;text-align:center">“${esc(line)}”</div>
      <div style="margin-top:10px;text-align:center;font-size:12px;color:#ff6a88;font-weight:800">此刻心情：${pMood} ${esc(moodTxt)}</div>
    `
    +cardFoot();
  showCard(cardBox(html));
  danmu('🎨 '+name+' 的专属海报已生成','#d4a5ff');
}

/* 页面直接以poster为初始页时的兜底 */
try{if(document.getElementById('poster')&&document.getElementById('poster').classList.contains('on'))initPoster();}catch(e){}

/* 海报页安全初始化（库定义在上方，go可能被提前调用） */
function __tryPosterSafe(){let __ok=false;try{__ok=!!EMOJI_LIB;}catch(e){__ok=false;}if(!__ok){window.__needPoster=true;setTimeout(__tryPosterSafe,0);return;}try{initPoster();}catch(e){}}
document.addEventListener('DOMContentLoaded',function(){if(window.__needPoster)__tryPosterSafe();});

/* ================= 🏅 海报评选 ================= */
/* 评选奖项：丰富、好玩、不伤人（正向为主，带点整活） */
const PV_AWARDS=[
  {k:'best', e:'👑', n:'最牛海报',   d:'一眼封神，气场两米八'},
  {k:'idea', e:'💡', n:'最有创意',   d:'脑洞清奇，别人想不到'},
  {k:'pain', e:'💥', n:'最痛的',     d:'一句话戳中全班的心'},
  {k:'funny',e:'🤣', n:'最搞笑',     d:'看完忍不住笑出声'},
  {k:'cool', e:'😎', n:'最酷最拽',   d:'气质拿捏，酷到没朋友'},
  {k:'cute', e:'🥰', n:'最可爱',     d:'萌到心化，治愈全场'},
  {k:'soul', e:'🎭', n:'最懂精神状态',d:'精准描述大学生现状'},
  {k:'title',e:'🏷️',n:'最佳称号',    d:'称号本身就是一个梗'}
];
let pvAward='best';
const PV_MAX=3; /* 每个奖项每人最多3票 */
function pvKey(){return 'wx_pv_votes';}
function pvMine(){return JSON.parse(localStorage.getItem('wx_pv_mine')||'{}');}
function pvSetMine(o){localStorage.setItem('wx_pv_mine',JSON.stringify(o));}

/* 发布我的海报：把当前海报数据存成一条可参选作品 */
function publishMyPoster(){
  const name=nm();
  const data={
    id:'pv_'+Math.random().toString(36).slice(2,9),
    name:name,
    emoji:curEmoji||'🐵',
    title:curTitle||rnd(TITLE_LIB),
    line:curLine||rnd(LINE_LIB),
    mood:pMood||'😄',
    ts:Date.now()
  };
  if(DB){DB.from('posters').insert(data).then(()=>{danmu('📤 '+name+' 的海报已发布','#38ef7d');});}
  else{let a=LS('posters');a=a.filter(p=>p.name!==name);a.push(data);LS('posters',a);danmu('📤 '+name+' 的海报已发布（本机）','#38ef7d');}
  localStorage.setItem('wx_pv_myposter',JSON.stringify(data));
  renderPvList();
  alert('发布成功！现在可以切到各奖项给别人投票啦～');
}

function renderPvChips(){
  const box=$('pvAwardChips'); if(!box)return;
  box.innerHTML=PV_AWARDS.map(a=>`<span class="chip${a.k===pvAward?' on':''}" onclick="pvAward='${a.k}';renderPvChips();renderPvList()">${a.e}${a.n}</span>`).join('');
}
function curAward(){return PV_AWARDS.find(a=>a.k===pvAward)||PV_AWARDS[0];}

function pvVotes(){return DB?(window.PVVcache||[]):LS('posters_vote');}
function pvCountOf(posterId,awardK){
  return pvVotes().filter(v=>v.pid===posterId&&v.k===awardK).length;
}
function pvMyVotes(awardK){const m=pvMine();return (m[awardK]||[]).length;}
function pvIVoted(posterId,awardK){const m=pvMine();return (m[awardK]||[]).includes(posterId);}

function renderPvList(){
  const box=$('pvList'); if(!box)return;
  const kw=($('pvSearch').value||'').trim();
  let list=DB?(window.PVLcache||[]):LS('posters');
  list=(list||[]).slice();
  if(kw)list=list.filter(p=>(p.name||'').includes(kw)||(p.title||'').includes(kw)||(p.line||'').includes(kw));
  /* 按当前奖项票数排序 */
  list.sort((a,b)=>pvCountOf(b.id,pvAward)-pvCountOf(a.id,pvAward));
  const aw=curAward();
  const used=pvMyVotes(pvAward);
  box.innerHTML=`
    <div style="font-size:12px;color:#ff6a88;font-weight:800;margin-bottom:8px">
      正在评选：${aw.e} ${aw.n}（${aw.d}）　·　我的票：${used}/${PV_MAX}
    </div>`
    +(list.length?list.map(p=>{
      const c=pvCountOf(p.id,pvAward), voted=pvIVoted(p.id,pvAward);
      return `<div class="card" style="margin-bottom:8px;${voted?'border:2px solid #38ef7d;':'border:2px solid transparent'}">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="font-size:40px;line-height:1;background:radial-gradient(circle,#fff,#faf5ff);border-radius:14px;padding:6px 10px;user-select:none">${p.emoji||'🐵'}</div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:900;font-size:15px;color:#2b2140">${esc(p.name||'匿名')}</div>
            <div style="display:inline-block;margin-top:3px;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:800;color:#fff;background:linear-gradient(135deg,#8e2de2,#4a00e0)">${esc(p.title||'')}</div>
            <div style="font-size:11px;color:#888;margin-top:4px">“${esc(p.line||'')}”</div>
          </div>
          <div style="text-align:center">
            <button class="btn" style="font-size:12px;padding:6px 12px;${voted?'background:#38ef7d;color:#fff':'background:linear-gradient(135deg,#ff6a88,#ff99ac)'}"
              ${voted?`onclick="pvUnvote('${p.id}')"`:`onclick="pvVote('${p.id}','${esc(p.name||'')}')"`}>${voted?'✓ 已投':'投TA'}</button>
            <div style="font-size:11px;color:#ff6a88;font-weight:800;margin-top:4px">${c}票</div>
          </div>
        </div>
      </div>`;
    }).join(''):'<div style="font-size:12px;color:#aaa;text-align:center;padding:14px">还没有人发布海报，快去「🎨专属海报」做一张并发布吧～</div>');
}

function pvVote(pid,pname){
  const aw=pvAward, awObj=curAward();
  const m=pvMine(); m[aw]=m[aw]||[];
  if(m[aw].includes(pid)){alert('这个奖项你已经投过TA啦');return;}
  if(m[aw].length>=PV_MAX){alert(`「${awObj.n}」每人最多投${PV_MAX}票，先撤一票再投别的吧～`);return;}
  m[aw].push(pid); pvSetMine(m);
  const rec={pid:pid,k:aw,ts:Date.now()};
  if(DB)DB.from('posters_vote').insert(rec);
  else{let a=LS('posters_vote');a.push(rec);LS('posters_vote',a);}
  danmu(`🏅 投 ${pname} 一票【${awObj.n}】`,'#ffd200');
  renderPvList();
}
function pvUnvote(pid){
  const aw=pvAward; const m=pvMine(); m[aw]=(m[aw]||[]).filter(x=>x!==pid); pvSetMine(m);
  if(DB)DB.from('posters_vote').delete().eq('pid',pid).eq('k',aw);
  else{let a=LS('posters_vote').filter(v=>!(v.pid===pid&&v.k===aw));LS('posters_vote',a);}
  renderPvList();
}

/* 颁奖留念海报：各奖项票数Top1 */
function makePvAwardCard(){
  const list=DB?(window.PVLcache||[]):LS('posters');
  if(!list||!list.length){alert('还没有人参选，先发布海报吧～');return;}
  let rows='';
  PV_AWARDS.forEach(aw=>{
    const arr=list.map(p=>({p:p,c:pvCountOf(p.id,aw.k)})).filter(x=>x.c>0).sort((a,b)=>b.c-a.c).filter(x=>x.c===arr[0]?.c).slice(0,3);
    if(!arr.length)return;
    const {p,c}=arr[0];
    rows+=`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
      <span style="font-size:22px">${aw.e}</span>
      <div style="flex:1"><div style="font-size:11px;color:#8e2de2;font-weight:800">${aw.n}</div>
      <div style="font-size:13px;font-weight:900;color:#2b2140">${p.emoji} ${esc(p.name||'')} · ${c}票</div></div></div>`;
  });
  const html=cardHead('海报评选结果','🏅')
    +`<div style="background:rgba(255,255,255,.75);border-radius:14px;padding:12px">${rows||'还没产生票数，快去投票～'}</div>`
    +cardFoot();
  showCard(cardBox(html));
}

/* 初始化海报评选页 */
function initPv(){renderPvChips();renderPvList();}

/* 海报评选：实时模式数据同步 */
function refreshPvCache(){
  if(DB){
    if(RT){
      if(!window._pvSub){window._pvSub=RT.channel('pv').on('postgres_changes',{event:'*',schema:'public',table:'posters'},()=>{DB.from('posters').select('*').then(r=>{PVLcache=r.data||[];if($('pvList'))renderPvList();});}).subscribe();
      if(!window._pvvSub){window._pvvSub=RT.channel('pvv').on('postgres_changes',{event:'*',schema:'public',table:'posters_vote'},()=>{DB.from('posters_vote').select('*').then(r=>{PVVcache=r.data||[];if($('pvList'))renderPvList();});}).subscribe();}
      DB.from('posters').select('*').then(r=>PVLcache=r.data||[]);
      DB.from('posters_vote').select('*').then(r=>PVVcache=r.data||[]);
    }
    window.PVLcache=PVLcache; window.PVVcache=PVVcache;
  }
}
try{refreshPvCache();}catch(e){}

}

/* ===== 页面内诊断：手机不用开F12也能看到卡在哪 ===== */
function diag(){
  var CFG=(window.SUPA_CONFIG)||{};
  var hasCfg=!!((CFG.url||'').trim()&&(CFG.key||'').trim());
  var lib=!!window.supabase;
  var host=(CFG.url||'').replace(/^https?:\/\//,'').split('/')[0];
  var old=document.getElementById('diagBox');
  if(old) old.remove();
  var d=document.createElement('div');
  d.id='diagBox';
  d.style.cssText='position:fixed;left:8px;right:8px;bottom:64px;z-index:99999;background:rgba(20,20,22,.94);color:#e8e8ea;border:1px solid #4ade80;border-radius:12px;padding:10px 12px;font-size:12px;line-height:1.7;box-shadow:0 6px 20px rgba(0,0,0,.35)';
  var keyTail=(CFG.key||'').slice(-6);
  d.innerHTML='<b style="color:#4ade80">🔧 连接诊断</b><br>'
    +'config.js读取：'+(hasCfg?'<span style="color:#4ade80">✅ 已读到</span>':'<span style="color:#f87171">❌ 没读到(没上传/语法错)</span>')+'<br>'
    +'数据库地址：'+(host||'（空）')+'<br>'
    +'密钥尾6位：'+(keyTail||'（空）')+'<br>'
    +'实时库文件：'+(lib?'<span style="color:#4ade80">✅ 已加载</span>':'<span style="color:#f87171">❌ 没加载</span>')+'<br>'
    +'当前模式：'+(MODE==='live'?'<span style="color:#4ade80">实时</span>':'<span style="color:#f87171">演示(本机)</span>')+'<br>'
    +(window.__why?'<span style="color:#fbbf24">原因：'+window.__why+'</span><br>':'')
    +'<span style="color:#9ca3af">排查：config.js是否与index.html同目录一起上传？密钥是否为 sb_publishable_ 开头？CDN是否被校园网拦？</span>'
    +'<div style="margin-top:8px;display:flex;gap:6px">'
    +'<button id="diagRetry" style="flex:1;background:#4ade80;color:#111;border:0;border-radius:8px;padding:6px;font-size:12px;font-weight:700">重试连接</button>'
    +'<button id="diagHide" style="flex:1;background:#374151;color:#fff;border:0;border-radius:8px;padding:6px;font-size:12px">关闭</button></div>';
  document.body.appendChild(d);
  document.getElementById('diagHide').onclick=function(){d.remove();};
  document.getElementById('diagRetry').onclick=function(){d.remove();window.__why='';initDB();};
}
