/* MRV Studio. Content pieces, references and postings for VALENTINI. */
{
const CFG={url:'https://tawsbbdlmzkigeusooiz.supabase.co',key:'sb_publishable_G62USD8x2PigApioMKbbTQ_nqYrnucH',media:'media/'};
const LIVE=!!(window.supabase&&window.supabase.createClient)&&!window.STUDIO_SEED&&location.hash!=='#demo';
const sb=LIVE?window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'studio.auth'}}):null;
const T={pieces:'studio_pieces',refs:'studio_refs',tree:'studio_ref_tree',prefs:'studio_piece_refs',rtags:'studio_ref_tags',posts:'studio_postings',pplat:'studio_posting_platforms',meta:'studio_meta',media:'studio_media'};
const KEYS={tree:['parent_id','child_id'],prefs:['piece_id','ref_id','is_parent'],rtags:['ref_id','tag_id'],pplat:['posting_id','ref_id']};

/* ---------- small helpers ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const uuid=()=>(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16)));
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const nowIso=()=>new Date().toISOString();
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtD=s=>{if(!s)return'';const d=new Date(s.length<=10?s+'T12:00:00':s);if(isNaN(d))return s;const y=d.getFullYear();return d.getDate()+' '+MON[d.getMonth()]+(y!==new Date().getFullYear()?' '+y:'')};
const debounce=(f,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}};

/* ---------- vocab ---------- */
const STATUSES=['Next','Prep / Mel working on','Ready for shoot/ Tom','Editing/ Tom','Ready to Queue Post','Queued to Post','Posted','Blocked','Later','Dead'];
const PIPE=['','Prep / Mel working on','Next','Ready for shoot/ Tom','Editing/ Tom','Ready to Queue Post','Queued to Post','Posted','Later','Dead','Blocked'];
const BOARD=['Next','Prep / Mel working on','Ready for shoot/ Tom','Editing/ Tom','Ready to Queue Post','Queued to Post','Posted','','Later','Blocked','Dead'];
const SCOL={'Next':'blue','Prep / Mel working on':'yellow','Ready for shoot/ Tom':'orange','Editing/ Tom':'purple','Ready to Queue Post':'teal','Queued to Post':'pink','Posted':'green','Blocked':'red','Later':'gray','Dead':'gray','':'gray'};
const RATINGS=['Idea','Piece','serie','Main','Perso','Product','Devellop','++','+','~','-','--','?'];
const RCOL={'Idea':'purple','Piece':'acc','serie':'orange','Main':'blue','Perso':'teal','Product':'pink','Devellop':'gray','++':'green','+':'green','~':'gray','-':'orange','--':'red','?':'blue'};
const PERIODS=['Prepa','Pre launch','Launch','Post launch','Need action'];
const PCOL={'Prepa':'gray','Pre launch':'yellow','Launch':'acc','Post launch':'blue','Need action':'red'};
const PSTAT=['Queued','Problem','Posted'];
const PSCOL={'Queued':'yellow','Problem':'red','Posted':'green'};
const AVATAR={'Mel R. Valentini':'avatar-mel.jpg','George':null};
/* the people who can sign in to Studio; @ tags them inside the page text */
let PEOPLE=[{email:'mel@demo',name:'Mel',assign:'Mel R. Valentini'},{email:'george@demo',name:'George',assign:'George'}];
const personName=e=>{const p=PEOPLE.find(x=>x.email===e);return p?p.name:'someone'};
const assignNames=()=>[...new Set([...Object.keys(AVATAR),...PEOPLE.map(p=>p.assign).filter(Boolean)])];
/* pictures live in the studio_media table when live, so they stay private */
let MEDIA={};
const mediaSrc=n=>LIVE?(MEDIA[n]||''):CFG.media+n;
const KINDLBL={ref:'Reference',idea:'Idea',serie:'Series',strategy:'Strategy'};
const KCOL={ref:'gray',idea:'purple',serie:'orange',strategy:'blue'};

/* ---------- data ---------- */
let D={pieces:[],refs:[],tree:[],prefs:[],rtags:[],posts:[],pplat:[],template:''};
/* READY: the first load is in. Until then the views show grey shapes, or LFAIL's message if it failed. */
let READY=false,LFAIL='',NREADY=false;
let AUTHED=false,EMAIL='',TAB='pipeline',Q='',PREVTAB='pipeline';
const ME=()=>LIVE?(EMAIL||'').toLowerCase():'mel@demo';
const byId=new Map();
function index(){byId.clear();D.pieces.forEach(p=>byId.set(p.id,{k:'piece',r:p}));D.refs.forEach(r=>byId.set(r.id,{k:'ref',r}))}
const item=id=>byId.get(id);
const nameOf=id=>{const x=item(id);return x?(x.r.name||'Untitled').trim()||'Untitled':'(missing)'};
const kids=id=>D.tree.filter(t=>t.parent_id===id).sort((a,b)=>(a.sort??0)-(b.sort??0)).map(t=>t.child_id).filter(i=>item(i));
const parents=id=>D.tree.filter(t=>t.child_id===id).map(t=>t.parent_id).filter(i=>item(i));
const pieceParents=pid=>D.prefs.filter(x=>x.piece_id===pid&&x.is_parent).map(x=>x.ref_id).filter(i=>item(i));
const pieceRefs=pid=>D.prefs.filter(x=>x.piece_id===pid&&!x.is_parent).map(x=>x.ref_id).filter(i=>item(i));
const refPieces=(rid,par)=>D.prefs.filter(x=>x.ref_id===rid&&(par===undefined||x.is_parent===par)).map(x=>x.piece_id).filter(i=>item(i));
const tagsOf=rid=>D.rtags.filter(x=>x.ref_id===rid).map(x=>x.tag_id).filter(i=>item(i));
const taggedBy=rid=>D.rtags.filter(x=>x.tag_id===rid).map(x=>x.ref_id).filter(i=>item(i));
const postsOf=pid=>D.posts.filter(p=>p.piece_id===pid).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
const platsOf=po=>D.pplat.filter(x=>x.posting_id===po).map(x=>x.ref_id).filter(i=>item(i));
function pathOf(id,seen=new Set()){const p=parents(id)[0];if(!p||seen.has(p))return[];seen.add(p);return[...pathOf(p,seen),nameOf(p)]}
const sortPieces=a=>a.sort((x,y)=>String(y.created_at||'').localeCompare(String(x.created_at||'')));
/* each person's own layout: tab, open/closed groups, group order, card order, calendar month */
let GORD=[],CORD=[];
const userSort=a=>{const r=new Map(CORD.map((id,i)=>[id,i]));const k=x=>r.has(x.id)?r.get(x.id):-1;return sortPieces(a).map((x,i)=>[x,i]).sort((p,q)=>k(p[0])-k(q[0])||p[1]-q[1]).map(x=>x[0])};
const groupOrder=()=>{const g=GORD.filter(x=>PIPE.includes(x));return[...g,...PIPE.filter(x=>!g.includes(x))]};
const LDEF=()=>({tab:'pipeline',shut:[],open:[],calm:thisMonth(),groups:[],cards:[]});
const lkey=()=>'studio.layout.'+(LIVE?(EMAIL||'').toLowerCase():'demo');
function layoutNow(){return{tab:TAB==='history'?'cal':TAB==='inbox'?PREVTAB:TAB,shut:[...shut],open:[...open],calm:calM,groups:GORD,cards:CORD}}
function applyLayout(L){L={...LDEF(),...(L||{})};TAB=['pipeline','board','refs','cal','dash'].includes(L.tab)?L.tab:'pipeline';PREVTAB=TAB;shut=new Set(L.shut||[]);open=new Set(L.open||[]);calM=Array.isArray(L.calm)&&L.calm.length===2?L.calm:thisMonth();GORD=L.groups||[];CORD=L.cards||[]}
/* kept on this device only, per login: one device's changes never reach another */
function saveLayout(){ls.set(lkey(),layoutNow())}
function loadLayout(){const own=ls.get(lkey());if(own){applyLayout(own);return}
 const legacy=['studio.tab','studio.shut','studio.open','studio.calm'];
 if(LIVE&&legacy.some(k=>localStorage.getItem(k)!==null)){applyLayout({tab:ls.get('studio.tab'),shut:ls.get('studio.shut'),open:ls.get('studio.open'),calm:ls.get('studio.calm')});legacy.forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});saveLayout();return}
 applyLayout({})}

/* ---------- storage ---------- */
function saveLocal(){if(LIVE)ls.set('studio.cache',D);else ls.set('studio.demo',D)}
const COLS={pieces:['id','name','status','rating','post_period','notes','body_html','assigned','created_at','link','goal_date','tasks','sort'],refs:['id','name','kind','status','rating','post_period','notes','body_html','assigned','created_at','link','goal_date','tasks','sort'],posts:['id','name','piece_id','date','status','notes','sort'],tree:['parent_id','child_id','sort'],prefs:['piece_id','ref_id','is_parent'],rtags:['ref_id','tag_id'],pplat:['posting_id','ref_id']};
function clean(tbl,r){const o={};for(const c of COLS[tbl])if(c in r)o[c]=r[c];return o}
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);

/* Saving. A change shows at once, then waits in OUT until the server has it. OUT is also kept on the device,
   so nothing is lost offline or if the page closes. An edit sends only the fields that changed, each with the
   value it started from (b): if the server holds something else by then, someone else changed it too, see join(). */
let OUT=[],PUMP=null,SEQ=0,HELD=false;
const TABID=uuid();
const opre=()=>'studio.outbox.'+(EMAIL||'').toLowerCase()+'.';
try{navigator.locks.request('studio-'+TABID,()=>new Promise(()=>{})).catch(()=>{})}catch(e){}
function keepOut(){const k=opre()+TABID;const go=()=>OUT.length?localStorage.setItem(k,JSON.stringify(OUT.map(({run,...o})=>o))):localStorage.removeItem(k);
 try{go()}catch(e){try{localStorage.removeItem('studio.cache');go()}catch(_){}}}
/* changes left by a page that closed before they were sent; a tab still open keeps its own */
async function adoptOut(){
 let live=new Set();try{live=new Set((await navigator.locks.query()).held.map(l=>l.name))}catch(e){}
 const got=[];for(const k of Object.keys(localStorage)){if(!k.startsWith(opre()))continue;const t=k.slice(opre().length);if(t!==TABID&&live.has('studio-'+t))continue;got.push([k,ls.get(k)||[]])}
 if(OUT.length||!got.length)return;OUT=got.flatMap(x=>x[1]);keepOut();got.forEach(([k])=>{if(k!==opre()+TABID)localStorage.removeItem(k)});
}
/* base: the value the person was looking at, when it can differ from D */
async function put(tbl,row,base={}){
 const arr=D[tbl],ks=KEYS[tbl];
 const i=ks?arr.findIndex(x=>ks.every(k=>x[k]===row[k])):arr.findIndex(x=>x.id===row.id);const old=arr[i];
 if(old)arr[i]={...old,...row};else arr.push(row);
 index();saveLocal();if(!LIVE)return;
 if(ks||!old){addOut({k:'ins',t:tbl,row:clean(tbl,old?arr[i]:row)});return}
 const f={};for(const c of COLS[tbl])if(c!=='id'&&c in row){const b=c in base?base[c]:old[c];if(!same(b,row[c]))f[c]={v:row[c],b:b??null}}
 if(Object.keys(f).length)addOut({k:'set',t:tbl,id:row.id,f});
}
async function drop(tbl,match){
 const ks=Object.keys(match);D[tbl]=D[tbl].filter(x=>!ks.every(k=>x[k]===match[k]));index();saveLocal();
 if(LIVE)addOut({k:'del',t:tbl,m:{...match}});
}
function addOut(op){
 SEQ++;
 if(op.k==='set'){const l=OUT.filter(o=>o.t===op.t&&(o.id||(o.row||o.m).id)===op.id).pop();
  if(l&&l.k==='set'&&!l.run){for(const c in op.f)l.f[c]=l.f[c]?{v:op.f[c].v,b:l.f[c].b}:op.f[c];keepOut();pump();return}}
 OUT.push(op);keepOut();pump();
}
function pump(){return PUMP||(PUMP=sendAll().finally(()=>{PUMP=null;if(OUT.length&&!HELD)pump()}))}
async function sendAll(){
 while(OUT.length){
  const op=OUT[0];op.run=true;let r;try{r=await send(op)}catch(e){r={error:e,status:0}}
  delete op.run;SEQ++;if(OUT[0]!==op)return;
  if(r&&r.error){const c=r.status||0;op.n=(op.n||0)+(c>=500?1:0);
   if((!c||c===401||c===408||c===429||c>=500)&&op.n<20){keepOut();if(!HELD){HELD=true;toast((navigator.onLine?'Can’t reach the server.':'You’re offline.')+' Your changes are kept on this device and send by themselves.',null,'',6000)}return}
   toast('Not saved: '+(r.error.message||r.error))}
  OUT.shift();keepOut();
 }
 if(HELD){HELD=false;toast('Back online. Everything is saved.')}
}
const lim=()=>{const c=new AbortController();setTimeout(()=>c.abort(),20000);return c.signal};
const pend=(id,f,not)=>OUT.some(o=>o!==not&&((o.k==='set'&&o.id===id&&f in o.f)||(o.k==='ins'&&o.row.id===id)));
async function send(op){
 if(navigator.onLine===false)return{error:{message:'offline'},status:0};
 const q=()=>sb.from(T[op.t]);
 if(op.k==='del'){let d=q().delete();for(const k in op.m)d=d.eq(k,op.m[k]);return d.abortSignal(lim())}
 if(op.k==='ins')return q().upsert(op.row,KEYS[op.t]?{}:{ignoreDuplicates:true}).abortSignal(lim());
 const fs=Object.keys(op.f);let by=null;
 for(let n=0;;n++){
  const got=await q().select(['id',...fs].join(',')).eq('id',op.id).abortSignal(lim()).maybeSingle();
  if(got.error)return got;if(!got.data){gone(op.t,op.id);return}
  const now=got.data,out={},done={},told=[];
  for(const f of fs){const m=join(f,op.f[f].b,op.f[f].v,now[f]);done[f]=m.v;if(!same(m.v,now[f]))out[f]=m.v;if(m.clash)told.push({f,s:now[f]})}
  if(told.length&&!by){by=await whoChanged(op.id);continue}
  if(Object.keys(out).length){
   // write only if the fields are still what was just read; long texts are too long to check this way
   let u=q().update(out).eq('id',op.id);if(n<4)for(const f of fs)u=ifStill(u,f,now[f]);
   const w=await u.select('id').abortSignal(lim());if(w.error){if(w.status===400&&n<4){n=3;continue}return w}if(!w.data.length&&n<5)continue}
  saved(op,done);if(told.length)tell(op,told,by);return;
 }
}
function ifStill(u,f,s){if(s==null)return u.is(f,null);const v=Array.isArray(s)?'{'+s.map(x=>JSON.stringify(x)).join(',')+'}':String(s);return encodeURIComponent(v).length>1200?u:u.eq(f,v)}
/* b = where the edit started, v = this person's, s = the server's now. clash: both changed the very same thing */
function join(f,b,v,s){
 if(same(s,v))return{v};
 if(f==='body_html'){const B=norm(b),S=norm(s);return B===S?{v}:mergeHtml(B,v,S)}
 if(same(s,b))return{v};
 if(f==='notes'){const m=merge3((b||'').split('\n'),(v||'').split('\n'),(s||'').split('\n'));return{v:m.out.join('\n'),clash:m.clash}}
 if(f==='rating'||f==='post_period'||f==='assigned'){const B=b||[],M=v||[],S=s||[];return{v:[...S.filter(x=>M.includes(x)||!B.includes(x)),...M.filter(x=>!B.includes(x)&&!S.includes(x))]}}
 return{v,clash:true};
}
function saved(op,done){
 const r=D[op.t].find(x=>x.id===op.id);if(!r)return;let ch=false;
 for(const f in done)if(!pend(op.id,f,op)&&!same(r[f],done[f])){r[f]=done[f];ch=true}
 if(ch){saveLocal();if(CUR===op.id||op.t==='posts')showRemote(op);if(CUR!==op.id)renderQuiet()}
}
async function whoChanged(id){
 try{const{data}=await sb.from('studio_history').select('user_email').eq('row_id',id).order('at',{ascending:false}).order('id',{ascending:false}).limit(1);const e=((data&&data[0]||{}).user_email||'').toLowerCase();return e===ME()?'Your other device':PEOPLE.some(p=>p.email===e)?personName(e):'Someone else'}catch(e){return'Someone else'}
}
const textClash=by=>toast(`${by} changed the same lines. Both versions are kept, one under the other.`,null,'',9000);
function tell(op,told,by){
 const t=told.filter(x=>x.f!=='body_html'&&x.f!=='notes');if(!t.length){textClash(by);return}
 const what=t.map(x=>`the ${(HF[x.f]||x.f).toLowerCase()} to “${fval(x.f,x.s).slice(0,40)||'empty'}”`).join(' and ');
 toast(`${by} also changed ${what}. Yours is kept.`,async()=>{await put(op.t,{id:op.id,...Object.fromEntries(t.map(x=>[x.f,x.s]))});if(CUR)drawItem();else render()},'Use theirs',12000);
}
/* someone deleted an item this person was editing or had open */
function gone(tbl,id,snap){
 OUT=OUT.filter(o=>o.run||!(o.k==='set'&&o.id===id));keepOut();
 if(tbl==='posts'){D.posts=D.posts.filter(p=>p.id!==id);index();if(CUR)showRemote();toast('That posting was deleted by someone else.');return}
 snap=snap||(item(id)?snapOf(id):null);if(!snap)return;
 if(CUR===id){const d=$('#doc');if(d)snap.row.body_html=serialBody(d);const t=$('#ttl');if(t)snap.row.name=t.textContent}
 D.tree=D.tree.filter(t=>t.parent_id!==id&&t.child_id!==id);D.prefs=D.prefs.filter(p=>p.piece_id!==id&&p.ref_id!==id);D.rtags=D.rtags.filter(t=>t.ref_id!==id&&t.tag_id!==id);D.posts=D.posts.filter(p=>p.piece_id!==id);D[tbl]=D[tbl].filter(x=>x.id!==id);index();saveLocal();
 if(CUR===id)closeSheet(true);else renderQuiet();
 whoChanged(id).then(by=>toast(`${by} deleted “${(snap.row.name||'Untitled').slice(0,40)}”.`,()=>restore(snap),'Bring it back',15000));
}
/* changes not sent yet stay on top of what the server says */
function overlay(){
 for(const o of OUT){const a=D[o.t];
  if(o.k==='set'){const r=a.find(x=>x.id===o.id);if(r)for(const f in o.f)r[f]=o.f[f].v}
  else if(o.k==='ins'){const ks=KEYS[o.t]||['id'];if(!a.some(x=>ks.every(k=>x[k]===o.row[k])))a.push(o.row)}
  else D[o.t]=a.filter(x=>!Object.keys(o.m).every(k=>x[k]===o.m[k]))}
}

/* ---------- merging two edits of one text ---------- */
/* for each entry of a, where it sits in b (or -1) */
function pairs(a,b){
 const r=new Array(a.length).fill(-1);let p=0,x=a.length,y=b.length;
 while(p<x&&p<y&&a[p]===b[p]){r[p]=p;p++}while(x>p&&y>p&&a[x-1]===b[y-1]){x--;y--;r[x]=y}
 const n=x-p,k=y-p;if(!n||!k||n*k>4e6)return r;
 const L=Array.from({length:n+1},()=>new Uint16Array(k+1));
 for(let i=n-1;i>=0;i--)for(let j=k-1;j>=0;j--)L[i][j]=a[p+i]===b[p+j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 for(let i=0,j=0;i<n&&j<k;){if(a[p+i]===b[p+j]){r[p+i]=p+j;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
 return r;
}
/* line by line: each side's changes are kept; where both changed one line, both lines stay, mine first */
function merge3(b,m,t,fuse){
 const P=pairs(b,m),Q=pairs(b,t),out=[];let clash=false,i=0,j=0,k=0;
 const eq=(x,y)=>x.length===y.length&&x.every((v,n)=>v===y[n]);
 const part=(B,M,S)=>{
  if(eq(M,S)||eq(B,S)){out.push(...M);return}if(eq(B,M)){out.push(...S);return}
  if(B.length===M.length&&B.length===S.length){B.forEach((x,n)=>{const p=M[n],q=S[n];if(p===q||q===x)out.push(p);else if(p===x)out.push(q);else{const f=fuse&&fuse(x,p,q);if(f){out.push(f.v);clash=clash||!!f.clash}else{out.push(p,q);clash=true}}});return}
  const add=S.filter(x=>!B.includes(x)&&!M.includes(x));out.push(...M,...add);if(B.length&&add.length&&M.some(x=>!B.includes(x)))clash=true;
 };
 for(let a=0;a<=b.length;a++){const end=a===b.length;if(!end&&(P[a]<0||Q[a]<0))continue;
  const je=end?m.length:P[a],ke=end?t.length:Q[a];part(b.slice(i,a),m.slice(j,je),t.slice(k,ke));if(!end)out.push(b[a]);i=a+1;j=je+1;k=ke+1}
 return{out,clash};
}
/* a page's "lines": each block, or a run of loose text up to its line break */
const BLK=/^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|HR|FIGURE|TABLE|TBODY|THEAD|TR|DETAILS|PRE)$/;
function lines(el){const g=[];let run=null;for(const n of el.childNodes){if(n.nodeType===1&&BLK.test(n.tagName)){run=null;g.push([n])}else{if(!run)g.push(run=[]);run.push(n);if(n.tagName==='BR')run=null}}return g}
const frag=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content};
const outer=(n,deep=true)=>{const t=document.createElement('template');t.content.appendChild(n.cloneNode(deep));return t.innerHTML};
const norm=h=>h?serialBody({innerHTML:prepBody(h)}):'';
const nested=e=>{let b=false;for(const n of e.childNodes){if(n.nodeType===1&&BLK.test(n.tagName))b=true;else if(n.textContent.trim())return false}return b};
const only=g=>g.length===1&&g[0].nodeType===1&&nested(g[0])?g[0]:null;
function mergeHtml(b,m,t){
 const k=h=>lines(frag(h)).map(g=>g.map(n=>outer(n)).join(''));
 const r=merge3(k(b),k(m),k(t),(x,p,q)=>{ // columns and lists: go inside instead of keeping two of the whole thing
  const e=[x,p,q].map(h=>{const g=lines(frag(h));return g.length===1?only(g[0]):null});if(e.includes(null)||e.some(n=>outer(n,false)!==outer(e[0],false)))return null;
  const w=mergeHtml(...e.map(n=>n.innerHTML));const c=e[1].cloneNode(false);c.innerHTML=w.v;return{v:outer(c),clash:w.clash}});
 const loose=h=>{const g=lines(frag(h));return g.length&&!(g[0][0].nodeType===1&&BLK.test(g[0][0].tagName))&&h.trim()};
 let v='';r.out.forEach((h,i)=>{v+=h;const nx=r.out[i+1];if(nx&&loose(h)&&loose(nx)&&!/<br>$/.test(h))v+='<br>'});
 return{v,clash:r.clash};
}

async function load(quiet){
 if(!LIVE)return false;
 const s0=SEQ;let ch=false;
 try{
  const get=async t=>{let out=[],from=0;for(;;){const{data,error}=await sb.from(T[t]).select('*').range(from,from+999);if(error)throw error;out=out.concat(data);if(data.length<1000)break;from+=1000}return out};
  const [pieces,refs,tree,prefs,rtags,posts,pplat]=await Promise.all(['pieces','refs','tree','prefs','rtags','posts','pplat'].map(get));
  let template=D.template;try{const{data}=await sb.from(T.meta).select('value').eq('key','piece_template').maybeSingle();if(data)template=data.value}catch(e){}
  let plan=D.plan||null;try{const{data}=await sb.from(T.meta).select('value').eq('key','dash_plan').maybeSingle();plan=data?JSON.parse(data.value):null}catch(e){}
  if(READY&&s0!==SEQ)return false; // something was saved meanwhile, so this answer may be older than the screen
  const was=READY?JSON.stringify(D):'',cur=CUR&&item(CUR)?{t:item(CUR).k==='piece'?'pieces':'refs',s:snapOf(CUR)}:null;
  D={pieces,refs,tree,prefs,rtags,posts,pplat,template,plan};overlay();index();ch=JSON.stringify(D)!==was;if(ch)saveLocal();READY=true;LFAIL='';
  if(cur){if(!item(CUR))gone(cur.t,CUR,cur.s);else showRemote()}
  try{const{data}=await sb.from('studio_members').select('email,display_name,assign_name');if(data&&data.length){PEOPLE=data.map(m=>({email:(m.email||'').toLowerCase(),name:m.display_name||m.email,assign:m.assign_name}));ls.set('studio.people',PEOPLE)}}catch(e){}
  loadNotes();
  try{MEDIA=ls.get('studio.media')||{};const{data:names}=await sb.from(T.media).select('name');const miss=(names||[]).map(x=>x.name).filter(n=>!MEDIA[n]);
   if(miss.length){const{data}=await sb.from(T.media).select('name,data').in('name',miss);for(const r of data||[])MEDIA[r.name]=r.data;ls.set('studio.media',MEDIA)}}catch(e){}
 }catch(e){if(READY&&quiet)return false;const c=READY?null:ls.get('studio.cache');if(c){D=c;MEDIA=ls.get('studio.media')||{};PEOPLE=ls.get('studio.people')||PEOPLE;overlay();index();READY=true}if(!READY)LFAIL=navigator.onLine?'Could not load.':'You’re offline.';toast(navigator.onLine?'Could not load: '+(e.message||e):'You’re offline. Showing the last data loaded.')}
 return ch;
}

/* ---------- toast ---------- */
let toastT,undoFn=null;
function toast(msg,undo,label,ms){$('#tmsg').textContent=msg;$('#tundo').textContent=label||'Undo';undoFn=undo||null;$('#tundo').style.display=undo?'':'none';$('#toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').classList.remove('on'),ms||(undo?7000:3500))}
$('#tundo').onclick=()=>{const f=undoFn;undoFn=null;$('#toast').classList.remove('on');if(f)f()};

/* ---------- small renderers ---------- */
const chip=(t,c,extra='')=>`<span class="chip k-${c||'gray'}" ${extra}>${esc(t)}</span>`;
const stChip=s=>chip(s||'No status',SCOL[s||''],'').replace('<span class="chip','<span class="chip').replace('">','"><i class="dot"></i>');
function avs(list){return(list||[]).length?`<span class="avs">${list.map(n=>AVATAR[n]&&mediaSrc(AVATAR[n])?`<img class="av" src="${mediaSrc(AVATAR[n])}" alt="${esc(n)}" title="${esc(n)}">`:`<span class="avtxt" title="${esc(n)}">${esc((n||'?').slice(0,1).toUpperCase())}</span>`).join('')}</span>`:''}
function card(p,drag){
 const up=pieceParents(p.id).map(nameOf);const refs=pieceRefs(p.id);
 return `<div class="card" data-open="${p.id}" ${drag?'draggable="true"':''} data-piece="${p.id}">
 ${up.length?`<div class="up">↑ ${esc(up.join(', '))}</div>`:''}
 <div class="nm ${p.name&&p.name.trim()?'':'blank'}">${esc(p.name&&p.name.trim()?p.name:'Untitled')}</div>
 ${refs.length?`<div class="chips">${refs.map(r=>chip(nameOf(r),'gray')).join('')}</div>`:''}
 ${(p.rating||[]).filter(x=>x!=='Piece').length?`<div class="chips">${p.rating.filter(x=>x!=='Piece').map(r=>chip(r,RCOL[r])).join('')}</div>`:''}
 ${p.notes?`<div class="note">${esc(p.notes)}</div>`:''}
 ${(p.post_period||[]).length||p.assigned?.length||p.goal_date?`<div class="ft">${(p.post_period||[]).map(x=>chip(x,PCOL[x])).join('')}${avs(p.assigned)}${p.goal_date?`<span>${esc(fmtD(p.goal_date))}</span>`:''}</div>`:''}
 </div>`;
}
function match(p){if(!Q)return true;const q=Q.toLowerCase();return (p.name||'').toLowerCase().includes(q)||(p.notes||'').toLowerCase().includes(q)||pieceParents(p.id).some(r=>nameOf(r).toLowerCase().includes(q))||pieceRefs(p.id).some(r=>nameOf(r).toLowerCase().includes(q))}
/* search and + in the top row. On a phone the open search lies over the logo (.sop), and + hides where a page has nothing to add */
const sopen=()=>{const s=$('#hsrch');document.querySelector('header').classList.toggle('sop',!s.classList.contains('off')&&(!!Q||s.contains(document.activeElement)))};
function headTools(){
 const s=$('#hsrch'),q=$('#hq'),b=$('#hnew');s.classList.toggle('off',TAB==='dash'||TAB==='inbox');
 if(q.value!==Q)q.value=Q;s.classList.toggle('has',!!Q);b.classList.toggle('noadd',!['pipeline','board','refs'].includes(TAB));sopen();
 const ref=TAB==='refs';delete b.dataset.new;delete b.dataset.newref;b.dataset[ref?'newref':'new']='';b.title=ref?'New reference':'New piece';b.setAttribute('aria-label',b.title);
}

/* ---------- views ---------- */
const V=$('#v');
let shut=new Set();
/* ---------- dashboard: the launch content plan, filled from the pieces ---------- */
/* the plan's numbers live in studio_meta (key dash_plan), not in this public code */
const DB_ON=['Prep / Mel working on','Ready for shoot/ Tom','Editing/ Tom','Ready to Queue Post','Queued to Post','Posted'];
const dbStage=p=>{const s=p.status||[];if(s.includes('Dead')||!s.some(x=>DB_ON.includes(x)))return null;
 if(s.some(x=>x==='Posted'||x==='Queued to Post'||x==='Ready to Queue Post'))return'ready';if(s.includes('Editing/ Tom'))return'making';return'tomake'};
const dbFmts=p=>pieceRefs(p.id).map(id=>item(id).r).filter(r=>r.kind==='ref').map(r=>(r.name||'').trim().toLowerCase());
const DB_FMT=['short','video','picture','story','text','audio','carousel','website'];
function dbPieces(){
 const out=[];
 for(const p of D.pieces){const st=dbStage(p);if(!st)continue;const f=dbFmts(p);const nm=(p.name||'').trim().toLowerCase();
  let kind=f.includes('carousel')?'carousel':f.includes('short')||f.includes('video')?'short':null;
  if(kind==='short'&&/^pre-?\s?pop\b/.test(nm))kind='prepop';else if(kind==='short'&&/^pop\b/.test(nm))kind='pop';
  const r=p.rating||[];const acct=r.includes('Main')?'brand':r.includes('Perso')?'perso':'open';
  out.push({id:p.id,name:(p.name||'').trim()||'Untitled',st,kind,acct,noFmt:!f.some(x=>DB_FMT.includes(x))})}
 return out;
}
const dbRank={ready:0,making:1,tomake:2};
function dbSq(x,ph,st){st=st||(x?x.st:'tomake');const t=x?` title="${esc(x.name)}" data-open="${x.id}"`:'';return `<span class="dbsq ${ph} ${st}"${t}></span>`}
function dbRow(label,list,a,b){list=list.slice().sort((x,y)=>dbRank[x.st]-dbRank[y.st]);const n=a+b;const made=list.filter(x=>x.st!=='tomake').length;const done=made>=n;
 let sq='';for(let k=0;k<n;k++)sq+=dbSq(list[k],k<a?'pre':'launch');
 const ph=a===0?'launch':'pre';
 return `<div class="dbrow"><div class="dbl">${esc(label)}</div><div class="dbsqs">${sq}</div><div class="dbn${done?' done '+ph:''}">${made} of ${n}</div></div>`}
function dbOpenRow(label,list){list=list.slice().sort((x,y)=>dbRank[x.st]-dbRank[y.st]);return `<div class="dbrow"><div class="dbl">${esc(label)}</div><div class="dbsqs">${list.map(x=>dbSq(x,'open')).join('')}</div><div class="dbn">${list.length}</div></div>`}
function dashView(){
 const c=D.plan;if(!c||!c.start)return `<div class="empty">No content plan yet.</div>`;
 const DAY=864e5,base=Date.parse(c.start);
 const day=d=>new Date(d).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
 const brandPre=c.brandShorts+c.brandCars+c.prePops,persoPre=c.persoShorts+c.persoCars,preTotal=brandPre+persoPre;
 const launchTotal=c.pops+c.xBrandShorts+c.xBrandCars+c.xPersoShorts,G=preTotal+launchTotal;
 const pw=Math.ceil((c.brandShorts+c.brandCars)/c.brandWeek),bankEnd=base+c.bankWeeks*7*DAY,meet=base+2*7*DAY,launch=bankEnd+pw*7*DAY;
 const P=dbPieces(),A=P.filter(x=>x.kind);
 const made=A.filter(x=>x.st!=='tomake').length,ready=A.filter(x=>x.st==='ready').length,tom=A.filter(x=>x.st==='making').length;
 const pick=(a,k)=>A.filter(x=>x.acct===a&&x.kind===k);
 const cnt=a=>A.filter(x=>x.acct===a&&x.st!=='tomake').length;
 const placedReady=A.filter(x=>x.acct!=='open'&&x.st==='ready').length;
 const open=A.filter(x=>x.acct==='open'&&x.st!=='tomake'&&(x.kind==='short'||x.kind==='carousel'));
 const persoNoFmt=P.filter(x=>x.acct==='perso'&&x.noFmt&&x.st==='tomake').length;
 const one=x=>x.toFixed(1).replace('.0','');
 const phase=(w,name,what,when,cls)=>`<div class="dbph ${cls}" style="flex:${w} 1 0"><b>${name}</b><div>${what}</div><div class="mute">${when}</div></div>`;
 const wk=(cls,label,sub,strong)=>`<div class="dbwk ${cls}${strong?' strong':''}">${label}<div>${sub}</div></div>`;
 const key=`<div class="dbkey"><span>${dbSq(null,'open','ready')}Ready to Queue Post</span><span>${dbSq(null,'open','making')}Making</span><span>${dbSq(null,'open','tomake')}To make</span></div>`;
 return `<h1 class="vh">Timeline</h1><div class="dash">
 <div class="dbt">${c.bankWeeks} weeks → PRE-LAUNCH ${pw} weeks → LAUNCH</div>
 <div class="mute">Bank of ${G} pieces, ready ${day(bankEnd)}. Launch ${day(launch)}.</div>
 <div class="dbphs">${phase(c.bankWeeks,'Make the bank',`${G} pieces`,`${day(base)} → ${day(bankEnd)}`,'bank')}${phase(pw,'Pre-launch',`${preTotal} pieces: ${brandPre} brand + ${persoPre} personal`,`${day(bankEnd)} → ${day(launch)}`,'pre')}${phase(1.6,'LAUNCH',`${launchTotal} pieces`,day(launch),'launch')}</div>
 <div class="dbphs wks"><div style="flex:${c.bankWeeks} 1 0">${Array.from({length:c.bankWeeks},(_,k)=>wk('bank','W'+(k+1),k===1?'meeting':'make',k===1)).join('')}</div><div style="flex:${pw} 1 0">${Array.from({length:pw},(_,k)=>wk(k===pw-1?'pre deep':'pre','W'+(k+1),k===pw-1?'pre-pops':`${c.brandWeek} + ${c.persoWeek}`)).join('')}</div><div style="flex:1.6 1 0">${wk('launch','W1',`${c.pops} pops`)}</div></div>
 <div class="dbinfo"><span>Check-in meeting: ${day(meet)}</span><span>Each pre-launch week: ${c.brandWeek} brand + ${c.persoWeek} personal</span><span>Keep making ${c.makeWeek} a week while posting</span><span>Pre-pops and pops 3 days apart</span><span>Stories: ${c.stories} a week, not counted</span></div>
 <div class="dbtiles">
  <div class="dbtile"><div class="lb">Made</div><div class="big">${made} of ${G}</div><div class="lb">${ready} ready · ${tom} with Tom</div></div>
  <div class="dbtile pre"><div class="lb">Posting</div><div class="lb sp6">Brand</div><div class="mid">2 + 1</div><div class="lb sp6">Perso</div><div class="mid nw">1 <small>(alternate)</small></div></div>
  <div class="dbsplit"><div class="dbtile pre"><div class="lb">Pre-launch</div><div class="mid2">${preTotal}</div></div><div class="dbtile launch"><div class="lb">Launch</div><div class="mid2">${launchTotal}</div></div></div>
  <div class="dbtile"><div class="lb">Buffer</div><div class="big">${one(G/(c.brandWeek+c.persoWeek))} weeks</div><div class="lb">${G} ÷ ${c.brandWeek+c.persoWeek} posts a week</div></div>
 </div>
 <div class="dbnote">Made = ready, or filmed and being edited by Tom.</div>
 <div class="dbh">Bank: ${G} pieces · ${preTotal} pre-launch + ${launchTotal} launch</div>
 <div class="dbready">${placedReady} of ${G} ready to queue post</div>
 ${key}
 <div class="dbs">Brand · ${cnt('brand')} of ${brandPre+c.pops+c.xBrandShorts+c.xBrandCars}</div>
 ${dbRow('Shorts',pick('brand','short'),c.brandShorts,c.xBrandShorts)}
 ${dbRow('Carousels',pick('brand','carousel'),c.brandCars,c.xBrandCars)}
 ${dbRow('Pre-pops',pick('brand','prepop'),c.prePops,0)}
 ${dbRow('Pops',pick('brand','pop'),0,c.pops)}
 <div class="dbnote">Green squares are extra, for launch. Shorts and carousels count the same: a week can be 2 + 1 or 1 + 2.</div>
 <div class="dbs">Personal · ${cnt('perso')} of ${persoPre+c.xPersoShorts}</div>
 ${dbRow('Shorts',pick('perso','short'),c.persoShorts,c.xPersoShorts)}
 ${dbRow('Carousels',pick('perso','carousel'),c.persoCars,0)}
 <div class="dbnote">1 a week for ${pw} weeks. Whole bank: ${c.brandShorts+c.xBrandShorts+c.prePops+c.pops+c.persoShorts+c.xPersoShorts} videos + ${c.brandCars+c.xBrandCars+c.persoCars} carousels.${persoNoFmt?` ${persoNoFmt} more personal piece${persoNoFmt>1?'s':''} in prep ${persoNoFmt>1?'have':'has'} no format yet.`:''}</div>
 <div class="dbs">Waiting to place · ${open.length} made, not extra</div>
 ${open.filter(x=>x.kind==='short').length?dbOpenRow('Shorts',open.filter(x=>x.kind==='short')):''}
 ${open.filter(x=>x.kind==='carousel').length?dbOpenRow('Carousels',open.filter(x=>x.kind==='carousel')):''}
 <div class="dbnote">Not on top of the bank: each one fills an empty square once you tag it brand or personal in Studio. Hover a square to see the piece.</div>
 </div>`;
}

/* grey shapes in the form of each view, only while its data is loading */
const skb=(w,h,c)=>`<span class="sk ${c||''}" style="width:${w}${h?`;height:${h}px`:''}"></span>`;
const skList=n=>`<div class="mini">${Array.from({length:n},(_,i)=>`<div class="mi">${skb('56px',18)}${skb(30+(i*37)%40+'%')}</div>`).join('')}</div>`;
function skel(tab){
 const card=i=>`<div class="card">${skb(48+(i*37)%38+'%')}${skb(34+(i*23)%30+'%',10)}${skb(52+(i*19)%40+'px',16)}</div>`;
 const n=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('');let h='';
 if(tab==='board')h=`<div class="board">${n(6,c=>`<div class="col"><div class="colh">${skb('110px',18)}</div>${n(4-c%3,i=>card(i+c))}</div>`)}</div>`;
 else if(tab==='refs')h=`<div class="tree">${n(12,i=>`<div class="tr"><div class="tn" style="padding-left:16px">${skb(24+(i*29)%34+'%')}</div><div class="tm">${skb('48px',16)}</div></div>`)}</div>`;
 else if(tab==='cal')h=`<div class="cal">${n(35,i=>`<div class="day">${skb('16px',10)}${i%4===1?skb('80%',16):''}</div>`)}</div>`;
 else if(tab==='dash')h=`<div class="dbtiles">${n(4,()=>`<div class="dbtile">${skb('60%')}<br><br>${skb('80%',26)}</div>`)}</div><br>${n(6,i=>`<div class="dbrow"><div class="dbl">${skb('70px')}</div>${skb(36+(i*17)%40+'%',16)}</div>`)}`;
 else if(tab==='history'||tab==='inbox')h=skList(8);
 else h=n(2,g=>`<section class="grp"><div class="gh">${skb('130px',18)}</div><div class="gal">${n(g?4:6,i=>card(i+g*3))}</div></section>`);
 return `<div class="skel" role="status" aria-label="Loading">${h}</div>`;
}
function render(){
 if(REFUSED)return;VSTALE=false;
 document.querySelectorAll('#tabs [data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===TAB));$('#hist').setAttribute('aria-pressed',TAB==='history');$('#bell').setAttribute('aria-pressed',TAB==='inbox');$('#hist').hidden=!(TAB==='cal'||TAB==='history');headTools();
 const m=$('#mode');if(!LIVE){m.hidden=false;m.textContent='Test version · real data, saved only in this browser'}else m.hidden=true;
 if(LIVE&&!AUTHED)return;
 if(LIVE&&!READY){V.innerHTML=LFAIL?`<p class="mute">${esc(LFAIL)}</p><button class="btn" data-retry>Try again</button>`:skel(TAB);return}
 if(TAB==='pipeline')V.innerHTML=pipeline();else if(TAB==='board')V.innerHTML=board();else if(TAB==='refs')V.innerHTML=refsView();else if(TAB==='history')V.innerHTML=historyView();else if(TAB==='inbox'){V.innerHTML=inboxView();drawAlerts()}else if(TAB==='dash')V.innerHTML=dashView();else V.innerHTML=calendar();
}
/* redraw for someone else's change, but never under a drag or behind an open page (closing it redraws) */
let VSTALE=false;
function renderQuiet(){if(SHEET.classList.contains('on')||V.querySelector('.dragging,.gdragging')){VSTALE=true;return}render()}
/* fold or open every group. It belongs to the top of the list, not to a group, so it stays there when groups move */
const allShut=()=>PIPE.every(s=>shut.has('p:'+s));
function foldB(){const o=allShut(),t=o?'Open all groups':'Fold all groups';return `<button class="foldall" data-foldall aria-label="${t}" title="${t}"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${o?'<path d="M8 6.5v-5M5.5 4 8 1.5 10.5 4M8 9.5v5M5.5 12 8 14.5 10.5 12"/>':'<path d="M8 1v5.2M5.5 3.8 8 6.3l2.5-2.5M8 15V9.8M5.5 12.2 8 9.7l2.5 2.5"/>'}</svg></button>`}
function pipeline(){
 const ps=userSort(D.pieces.filter(match));
 return `<h1 class="vh">Pipeline</h1> <div class="pipe">${foldB()}${groupOrder().map(s=>{const g=ps.filter(p=>s?(p.status||[]).includes(s):!(p.status||[]).length);if(!g.length&&Q)return'';const k='p:'+s;
  return `<section class="grp ${shut.has(k)?'shut':''}" data-grp="${esc(s)}"><div class="gh" role="button" tabindex="0" aria-expanded="${shut.has(k)?'false':'true'}" draggable="true" data-gdrag="${esc(s)}" data-shut="${esc(k)}"><span class="car"></span>${stChip(s)}<span class="c">${g.length}</span></div>
  <div class="gal">${g.map(p=>card(p,true)).join('')||'<div class="empty">Nothing here.</div>'}</div></section>`}).join('')}</div>`;
}
function board(){
 const ps=userSort(D.pieces.filter(match));
 return `<h1 class="vh">Board</h1> <div class="board">${BOARD.map(s=>{const g=ps.filter(p=>s?(p.status||[]).includes(s):!(p.status||[]).length);
  const k='b:'+s;const sh=shut.has(k);
  return `<div class="col ${sh?'shut':''}" data-col="${esc(s)}"><div class="colh">${stChip(s)}<span class="c">${g.length}</span><button class="ico bcar" data-shut="${esc(k)}" aria-expanded="${sh?'false':'true'}" aria-label="${sh?'Open':'Close'} this column"><span class="car"></span></button><button class="ico" data-new="${esc(s)}" aria-label="New piece here">+</button></div>${g.map(p=>card(p,true)).join('')}</div>`}).join('')}</div>`;
}
let open=new Set();
function refsView(){
 const roots=D.refs.filter(r=>!parents(r.id).length).sort((a,b)=>(a.sort??0)-(b.sort??0));
 let rows='';
 if(Q){
  const q=Q.toLowerCase();const hits=D.refs.filter(r=>(r.name||'').toLowerCase().includes(q)||(r.notes||'').toLowerCase().includes(q));
  rows=hits.map(r=>trow(r.id,0,'',true)).join('')||'<div class="empty" style="margin:10px">No match.</div>';
 }else{
  const walk=(id,depth,trail)=>{const key=trail+'/'+id;let h=trow(id,depth,key);if(open.has(key)&&depth<12){for(const c of kids(id))h+=walk(c,depth+1,key);for(const p of sortPieces(refPieces(id,true).map(i=>item(i).r)))h+=prow(p,depth+1)}return h};
  rows=roots.map(r=>walk(r.id,0,'')).join('');
 }
 return `<h1 class="vh">Reference</h1><div class="bar"><button class="btn sm" data-collapse>Fold all</button></div>
 <div class="tree">${rows}</div>`;
}
function trow(id,depth,key,flat){
 const r=item(id).r;const ch=kids(id).length+refPieces(id,true).length;const used=refPieces(id).length;const on=open.has(key);
 return `<div class="tr ${depth?'':'root'}"><div class="tn" style="padding-left:${6+depth*20}px">${flat?'<span class="tog none"></span>':`<button class="tog ${ch?'':'none'} ${on?'on':''}" data-tog="${esc(key)}" aria-label="Open"><svg width="12" height="12" viewBox="0 0 12 12"><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>`}<button class="tl" data-open="${id}">${esc(nameOf(id))}</button>${flat&&pathOf(id).length?`<span class="cnt">${esc(pathOf(id).join(' › '))}</span>`:''}</div>
 <div class="tm">${r.kind!=='ref'?chip(KINDLBL[r.kind]||r.kind,KCOL[r.kind]):''}${(r.rating||[]).filter(x=>!['Idea','serie'].includes(x)).map(x=>chip(x,RCOL[x])).join('')}${used?`<span class="cnt">${used} piece${used>1?'s':''}</span>`:''}</div></div>`;
}
function prow(p,depth){return `<div class="tr pc"><div class="tn" style="padding-left:${6+depth*20}px"><span class="tog none"></span><button class="tl" data-open="${p.id}">${esc(p.name&&p.name.trim()?p.name:'Untitled')}</button></div><div class="tm">${chip('Piece','acc')}${(p.status||[]).map(s=>stChip(s)).join('')}</div></div>`}
const thisMonth=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()]};let calM=thisMonth();
function calendar(){
 const[y,m]=calM;const first=new Date(y,m,1);const start=new Date(y,m,1-((first.getDay()+6)%7));
 const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const today=ymd(new Date());
 const ev={};const addEv=(d,h)=>{(ev[d]=ev[d]||[]).push(h)};
 for(const p of D.posts){if(!p.date)continue;const d=String(p.date).slice(0,10);const pl=platsOf(p.id).map(nameOf).join(', ');addEv(d,`<button class="ev post" data-open="${p.piece_id||''}" data-post="${p.id}" title="${esc((p.piece_id?nameOf(p.piece_id):p.name)+' · '+pl)}">${esc(p.piece_id?nameOf(p.piece_id):(p.name||'Posting'))}${pl?' · '+esc(pl):''}</button>`)}
 for(const p of D.pieces){if(!p.goal_date||!match(p))continue;addEv(String(p.goal_date).slice(0,10),`<button class="ev goal" data-open="${p.id}" title="${esc(p.name)}">${esc(p.name&&p.name.trim()?p.name:'Untitled')}</button>`)}
 let cells='';for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=ymd(d);cells+=`<div class="day ${d.getMonth()!==m?'out':''} ${k===today?'today':''}"><span class="dn">${d.getDate()}</span>${(ev[k]||[]).join('')}</div>`}
 const far=D.posts.filter(p=>p.date&&String(p.date)>'2900');
 const dated=[...D.posts.map(p=>p.date),...D.pieces.map(p=>p.goal_date)].filter(d=>d&&String(d)<'2900').sort();
 return `<h1 class="vh">Calendar</h1> <div class="calh"><h2>${['January','February','March','April','May','June','July','August','September','October','November','December'][m]} ${y}</h2><button class="btn sm" data-cal="-1">‹</button><button class="btn sm" data-cal="0">Today</button><button class="btn sm" data-cal="1">›</button>${dated.length?`<button class="btn sm" data-calgo="${dated[dated.length-1]}">Last dated item</button>`:''}</div>
 <div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="dh">${d}</div>`).join('')}${cells}</div>
 <div class="legend"><span>${chip('Posting','acc')} planned post</span><span>${chip('Goal','blue')} piece’s posting goal</span></div>
 ${far.length?`<div class="sec">Placeholders</div><div class="mini">${far.map(p=>`<div class="mi"><b>${esc(p.name)}</b><span class="mute">${esc(p.notes||'')}</span></div>`).join('')}</div>`:''}
 ${foot()}`;
}
/* who is signed in, and Sign out: under the calendar only */
function foot(){return `<div class="foot">${LIVE?`<span>Signed in as ${esc(EMAIL)}</span><button id="out">Sign out</button>`:`<span>Test version. Changes stay in this browser.</span><button id="reset">Reset to the Notion copy</button>`}</div>`}

/* ---------- history ---------- */
let HIST=null,HMORE=false,HBUSY=false,HERR=false;const HPAGE=100;
async function loadHist(more){
 if(!LIVE){HIST=window.STUDIO_HIST_TEST||[];HMORE=false;render();return}
 if(HBUSY)return;HBUSY=true;HERR=false;
 try{const from=more&&HIST?HIST.length:0;const{data,error}=await sb.from('studio_history').select('*').order('at',{ascending:false}).order('id',{ascending:false}).range(from,from+HPAGE-1);if(error)throw error;HIST=(more&&HIST?HIST:[]).concat(data||[]);HMORE=(data||[]).length===HPAGE}
 catch(e){if(!HIST){HIST=[];HERR=true}toast(navigator.onLine?'Could not load the history: '+(e.message||e):'You’re offline. The history needs a connection.')}
 finally{HBUSY=false;if(TAB==='history')render()}
}
async function refresh(){
 const b=$('#refresh');if(b.classList.contains('spin'))return;b.classList.add('spin');
 try{if(TAB==='inbox'){await loadNotes();render()}else if(TAB==='history'){HIST=null;render();await loadHist()}else if(LIVE){flushEdits();for(let i=0;i<30&&OUT.length;i++){if(HELD)await pump();await new Promise(r=>setTimeout(r,100));if(HELD)break}await load();render()}else render()}
 finally{setTimeout(()=>b.classList.remove('spin'),300)}
}
function openHistory(){TAB='history';saveLayout();HIST=null;render();scrollTo(0,0);loadHist()}
const HF={name:'Title',status:'Status',rating:'Rating',post_period:'Post period',notes:'Notes',body_html:'Page text',assigned:'Assigned',created_at:'Created',link:'Link',goal_date:'Goal date',tasks:'Tasks',kind:'Type',date:'Date',piece_id:'Piece',value:'Template',data:'Picture'};
const HSKIP=new Set(['id','sort','created_at']);
function plain(h){if(h==null)return'';const s=String(h).replace(/<img[^>]*>/gi,' [picture] ').replace(/<a[^>]*class="mention"[^>]*data-id="([^"]*)"[^>]*>.*?<\/a>/gi,(m,id)=>'@'+(item(id)?nameOf(id):'deleted')).replace(/<(br|\/p|\/div|\/li|\/h\d|\/blockquote|\/tr)[^>]*>/gi,'\n').replace(/<li[^>]*>/gi,'• ').replace(/<[^>]+>/g,'');const t=document.createElement('textarea');t.innerHTML=s;return t.value.replace(/[ \t ]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
function fval(k,v){
 if(v==null||v==='')return'';
 if(k==='body_html'||k==='value')return plain(v);
 if(k==='tasks'&&Array.isArray(v))return v.map(t=>(t.done?'☑ ':'☐ ')+(t.title||'')).join('\n');
 if(k==='piece_id')return item(v)?nameOf(v):'(deleted piece)';
 if(k==='kind')return KINDLBL[v]||v;
 if(k==='goal_date'||k==='date')return fmtD(String(v));
 if(Array.isArray(v))return v.join(', ');
 if(typeof v==='object')return JSON.stringify(v);
 return String(v);
}
function wdiff(a,b){
 const A=a.split(/(\s+)/).filter(x=>x!==''),B=b.split(/(\s+)/).filter(x=>x!=='');
 let p=0;while(p<A.length&&p<B.length&&A[p]===B[p])p++;
 let s=0;while(s<A.length-p&&s<B.length-p&&A[A.length-1-s]===B[B.length-1-s])s++;
 const a1=A.slice(p,A.length-s),b1=B.slice(p,B.length-s);const out=[];
 const pre=A.slice(0,p).join(''),suf=A.slice(A.length-s).join('');
 const ctx=(t,end)=>{if(t.length<=160)return t;return end?t.slice(0,140)+' …':'… '+t.slice(-140)};
 if(pre)out.push(['=',ctx(pre,false)]);
 if(a1.length*b1.length>2500000){if(a1.length)out.push(['-',a1.join('')]);if(b1.length)out.push(['+',b1.join('')])}
 else{
  const n=a1.length,m=b1.length;const L=Array.from({length:n+1},()=>new Uint32Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a1[i]===b1[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  let i=0,j=0;const push=(o,t)=>{const l=out[out.length-1];if(l&&l[0]===o)l[1]+=t;else out.push([o,t])};
  while(i<n||j<m){if(i<n&&j<m&&a1[i]===b1[j]){push('=',a1[i]);i++;j++}else if(j<m&&(i>=n||L[i][j+1]>=L[i+1][j])){push('+',b1[j]);j++}else{push('-',a1[i]);i++}}
  for(const o of out)if(o[0]==='='&&o!==out[0]&&o[1].length>220)o[1]=o[1].slice(0,100)+' … '+o[1].slice(-100);
 }
 if(suf)out.push(['=',ctx(suf,true)]);
 return out.map(([o,t])=>o==='='?`<span>${esc(t)}</span>`:o==='-'?`<del>${esc(t)}</del>`:`<ins>${esc(t)}</ins>`).join('');
}
function fieldRow(k,o,n){
 const lb=`<div class="hk">${esc(HF[k]||k)}</div>`;
 if(Array.isArray(o)||Array.isArray(n)){if(k!=='tasks'){const a=o||[],b=n||[];if(!a.length&&!b.length)return'';const rm=a.filter(x=>!b.includes(x)),ad=b.filter(x=>!a.includes(x));return `${lb}<div class="hv">${rm.map(x=>`<del class="hc">${esc(x)}</del>`).join('')}${ad.map(x=>`<ins class="hc">${esc(x)}</ins>`).join('')}${!rm.length&&!ad.length?'<span class="mute">Order changed</span>':''}</div>`}}
 const a=fval(k,o),b=fval(k,n);
 if(a===b)return'';
 if(k==='body_html'||k==='notes'||k==='name'||k==='value'||k==='tasks')return `${lb}<div class="hv txt">${!a?`<ins>${esc(b)}</ins>`:!b?`<del>${esc(a)}</del>`:wdiff(a,b)}</div>`;
 return `${lb}<div class="hv">${a?`<del>${esc(a)}</del>`:''}${a&&b?' <span class="mute">→</span> ':''}${b?`<ins>${esc(b)}</ins>`:''}</div>`;
}
const HTBL={studio_pieces:'pieces',studio_refs:'refs',studio_postings:'posts'};
const nm=id=>item(id)?`<button class="link" data-open="${id}">${esc(nameOf(id))}</button>`:'<span class="mute">(deleted item)</span>';
function histEntry(h){
 const op=h.op,o=h.old||{},n=h.new||{},r={...o,...n};
 const badge=op==='insert'?chip('Added','green'):op==='delete'?chip('Removed','red'):chip('Changed','blue');
 let what='',body='';
 const main=HTBL[h.tbl];
 if(main){
  const id=main==='posts'?r.piece_id:h.row_id;
  const kind=main==='pieces'?'Piece':main==='posts'?'Posting':(KINDLBL[r.kind]||(item(h.row_id)&&KINDLBL[item(h.row_id).r.kind])||'Reference');
  const title=(h.label||'').trim()||(main==='posts'?'Posting':'Untitled');
  what=`<span class="mute">${kind}</span> ${op!=='delete'&&item(id)&&main!=='posts'?`<button class="link" data-open="${id}">${esc(title)}</button>`:`<b>${esc(title)}</b>`}${main==='posts'&&r.piece_id?` <span class="mute">on</span> ${nm(r.piece_id)}`:''}`;
  const src=op==='update'?Object.keys({...o,...n}):Object.keys(r);
  const rows=src.filter(k=>!HSKIP.has(k)&&!(op!=='update'&&(k==='name'||k==='kind'))&&!(op==='update'&&(k==='piece_id'&&main!=='posts'))).map(k=>op==='update'?fieldRow(k,o[k],n[k]):op==='insert'?fieldRow(k,null,n[k]):fieldRow(k,o[k],null)).join('');
  body=rows?`<div class="hd">${rows}</div>`:'';
 }else if(h.tbl==='studio_ref_tree')what=op==='insert'?`Put ${nm(r.child_id)} under ${nm(r.parent_id)}`:op==='delete'?`Took ${nm(r.child_id)} out of ${nm(r.parent_id)}`:`Reordered under ${nm(r.parent_id)}`;
 else if(h.tbl==='studio_piece_refs')what=op==='delete'?(r.is_parent?`Took ${nm(r.piece_id)} out of ${nm(r.ref_id)}`:`Unlinked ${nm(r.ref_id)} from ${nm(r.piece_id)}`):(r.is_parent?`Put ${nm(r.piece_id)} under ${nm(r.ref_id)}`:`Linked ${nm(r.ref_id)} to ${nm(r.piece_id)}`);
 else if(h.tbl==='studio_ref_tags')what=op==='delete'?`Removed tag ${nm(r.tag_id)} from ${nm(r.ref_id)}`:`Tagged ${nm(r.ref_id)} with ${nm(r.tag_id)}`;
 else if(h.tbl==='studio_posting_platforms'){const po=D.posts.find(p=>p.id===r.posting_id);const on=po&&po.piece_id?` on ${nm(po.piece_id)}`:'';what=op==='delete'?`Removed platform ${nm(r.ref_id)} from a posting${on}`:`Added platform ${nm(r.ref_id)} to a posting${on}`}
 else if(h.tbl==='studio_meta'){what='<b>Page template</b>';if(op==='update'&&('value' in n))body=`<div class="hd">${fieldRow('value',o.value,n.value)}</div>`}
 else if(h.tbl==='studio_media')what=`Picture <b>${esc(h.row_id)}</b>`;
 else what=esc(h.tbl);
 const who=h.user_name||h.user_email||'Setup';
 const t=new Date(h.at);const tm=isNaN(t)?'':t.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
 return `<div class="he"><div class="hh">${badge}<span class="hw">${what}</span><span class="sp"></span><span class="hu"><span class="avtxt">${esc(who.slice(0,1).toUpperCase())}</span>${esc(who)}</span><span class="mute ht">${esc(tm)}</span></div>${body}</div>`;
}
function hDay(s){const d=new Date(s);if(isNaN(d))return'';const k=x=>x.getFullYear()+'-'+x.getMonth()+'-'+x.getDate();const t=new Date();const y=new Date();y.setDate(t.getDate()-1);if(k(d)===k(t))return'Today';if(k(d)===k(y))return'Yesterday';return['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]+(d.getFullYear()!==t.getFullYear()?' '+d.getFullYear():'')}
function historyView(){
 const head=`<h1 class="vh">History</h1>`;
 if(HIST===null&&!LIVE)HIST=window.STUDIO_HIST_TEST||[];
 if(HIST===null){if(!HBUSY)setTimeout(()=>loadHist(),0);return head+`<div class="skel" role="status" aria-label="Loading">${skList(8)}</div>`}
 if(HERR&&!HIST.length)return head+'<p class="mute">Could not load the history. Try Refresh.</p>';
 const q=Q.toLowerCase();
 const list=HIST.filter(h=>!(h.op==='update'&&h.new&&!Object.keys(h.new).length)).filter(h=>{if(!q)return true;const r={...(h.old||{}),...(h.new||{})};const ids=[h.row_id,...['piece_id','ref_id','tag_id','parent_id','child_id'].map(k=>r[k])].filter(Boolean);return(h.label||'').toLowerCase().includes(q)||(h.user_name||h.user_email||'').toLowerCase().includes(q)||ids.some(i=>item(i)&&nameOf(i).toLowerCase().includes(q))});
 if(!list.length)return head+`<p class="mute">${!LIVE?'History is kept in Supabase, so it shows in the live app after you sign in.':Q?'No changes match that search.':'No changes yet. Every edit from now on shows here, with who made it and when.'}</p>`;
 let out='',day='';
 for(const h of list){const d=hDay(h.at);if(d!==day){if(day)out+='</div>';out+=`<div class="sec">${esc(d)}</div><div class="hl">`;day=d}out+=histEntry(h)}
 out+='</div>';
 return head+out+(HMORE?HBUSY?`<br><div class="skel" role="status" aria-label="Loading">${skList(4)}</div>`:'<p><button class="btn" data-hmore>Show older changes</button></p>':'');
}


/* ---------- notifications: @ tags of people ---------- */
let NOTES=[],NBOX='in',PUSHPEND=false,REG=null,VKEY='';
const unread=()=>NOTES.filter(n=>n.to_email===ME()&&!n.read_at).length;
function setBadge(){const c=unread();const b=$('#bellc');if(b){b.hidden=!c;b.textContent=c>99?'99+':String(c)}$('#bell').setAttribute('aria-label',c?`Notifications, ${c} new`:'Notifications');try{if(navigator.setAppBadge){c?navigator.setAppBadge(c):navigator.clearAppBadge()}}catch(e){}}
async function loadNotes(){
 if(!LIVE){setBadge();return}
 try{const{data,error}=await sb.from('studio_notifications').select('*').order('created_at',{ascending:false}).limit(300);if(error)throw error;const before=NREADY?JSON.stringify(NOTES):'';NREADY=true;NOTES=data||[];setBadge();if(TAB==='inbox'&&!SHEET.classList.contains('on')&&JSON.stringify(NOTES)!==before)render()}catch(e){if(!NREADY){NREADY=true;if(TAB==='inbox'&&!SHEET.classList.contains('on'))render()}}
}
async function markRead(f){
 const ids=NOTES.filter(n=>n.to_email===ME()&&!n.read_at&&f(n)).map(n=>n.id);if(!ids.length)return;
 const at=nowIso();NOTES.forEach(n=>{if(ids.includes(n.id))n.read_at=at});setBadge();if(TAB==='inbox'&&!SHEET.classList.contains('on'))render();
 if(LIVE){try{await sb.from('studio_notifications').update({read_at:at}).in('id',ids)}catch(e){}}
}
/* send the tagged person's phone alert now, once the page is saved (otherwise it goes after 30 quiet seconds) */
async function flushPush(){
 if(!LIVE||!PUSHPEND)return;PUSHPEND=false;
 for(let i=0;i<40&&OUT.length;i++)await new Promise(r=>setTimeout(r,100));
 try{await sb.functions.invoke('studio-push',{body:{action:'flush'}})}catch(e){}
 loadNotes();
}
function openInbox(){if(TAB!=='inbox'&&TAB!=='history')PREVTAB=TAB;else if(TAB==='history')PREVTAB='cal';TAB='inbox';render();scrollTo(0,0);loadNotes()}
function inboxView(){
 const me=ME();const inn=NOTES.filter(n=>n.to_email===me),out=NOTES.filter(n=>n.from_email===me&&n.to_email!==me);
 const list=NBOX==='out'?out:inn;const nu=unread();
 const head=`<h1 class="vh">Notifications</h1><div class="bar"><div class="seg"><button data-nbox="in" aria-pressed="${NBOX!=='out'}">For you${nu?` · ${nu} new`:''}</button><button data-nbox="out" aria-pressed="${NBOX==='out'}">Sent</button></div><span class="sp"></span>${nu?'<button class="btn sm" data-nall>Mark all read</button>':''}</div>
 <div id="alerts" class="alerts"></div>`;
 if(LIVE&&!NREADY)return head+`<div class="skel" role="status" aria-label="Loading">${skList(5)}</div>`;
 if(!list.length)return head+`<p class="mute">${NBOX==='out'?'People you tag show here.':'Nothing yet. When someone writes @ and your name in a page, it shows here.'}</p>`;
 let h='',day='';
 for(const n of list){const d=hDay(n.created_at);if(d!==day){if(day)h+='</div>';h+=`<div class="sec">${esc(d)}</div><div class="nl">`;day=d}
  const nmI=item(n.item_id)?nameOf(n.item_id):((n.item_name||'').trim()||'Untitled');
  const who=NBOX==='out'?personName(n.to_email):(n.from_name||'Someone');
  const t=new Date(n.created_at);const tm=isNaN(t)?'':t.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  const isNew=NBOX!=='out'&&!n.read_at;
  h+=`<button class="ne ${isNew?'new':''}" data-note="${n.id}"><span class="avtxt">${esc(who.slice(0,1).toUpperCase())}</span><span class="nb"><span class="nt">${NBOX==='out'?`You tagged <b>${esc(who)}</b> in <b>${esc(nmI)}</b>`:`<b>${esc(who)}</b> tagged you in <b>${esc(nmI)}</b>`}</span>${n.snippet?`<span class="ns">${esc(n.snippet)}</span>`:''}</span><span class="nm2">${isNew?'<i class="nd"></i>':NBOX==='out'&&n.read_at?'<span class="mute">Seen</span>':''}<span class="mute ht">${esc(tm)}</span></span></button>`}
 return head+h+'</div>';
}
/* phone alerts (web push) */
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const u8=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function pushKey(){if(VKEY)return VKEY;const{data,error}=await sb.functions.invoke('studio-push',{body:{action:'key'}});if(error||!data||!data.public_key)throw new Error('key');VKEY=data.public_key;return VKEY}
async function getReg(){if(REG)return REG;if(!('serviceWorker' in navigator))return null;try{REG=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),3000))])}catch(e){}return REG}
async function currentSub(){const r=await getReg();try{return r&&r.pushManager?await r.pushManager.getSubscription():null}catch(e){return null}}
async function saveSub(sub){const j=sub.toJSON();const{data,error}=await sb.functions.invoke('studio-push',{body:{action:'subscribe',sub:{endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}}});if(error||!data||!data.ok)throw new Error('save')}
async function drawAlerts(){
 const put=h=>{const b=$('#alerts');if(b)b.innerHTML=h};
 if(!LIVE){put('<span>Phone alerts work in the live app.</span>');return}
 const r=await getReg();
 if(!r||!('PushManager' in window)){put(`<span>${IOS&&!STANDALONE?'Phone alerts: on iPhone, add Studio to your Home Screen first (Share, then Add to Home Screen). Open it from there and turn alerts on here.':'This browser can’t show alerts. Use the app from your Home Screen, or Chrome or Safari.'}</span>`);return}
 if(window.Notification&&Notification.permission==='denied'){put('<span>Alerts are blocked for Studio. Allow them in this device’s notification settings, then come back here.</span>');return}
 const sub=await currentSub();
 if(sub){try{await saveSub(sub)}catch(e){}put('<span>Phone alerts are on for this device.</span><span class="sp"></span><button class="btn sm" id="a_test">Send a test</button><button class="btn sm" id="a_off">Turn off</button>')}
 else{put('<span>Get an alert on this device when someone tags you.</span><span class="sp"></span><button class="btn sm pri" id="a_on">Turn on alerts</button>');pushKey().catch(()=>{})}
}
async function alertsOn(btn){
 btn.disabled=true;
 try{const k=await pushKey();const r=await getReg();if(window.Notification&&Notification.permission!=='granted'){const p=await Notification.requestPermission();if(p!=='granted')throw new Error('denied')}
  const sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(k)});await saveSub(sub);toast('Alerts are on for this device')}
 catch(e){toast(window.Notification&&Notification.permission==='denied'?'Alerts were not allowed':'Couldn’t turn alerts on. Try again.')}
 drawAlerts();
}
async function alertsTest(btn){btn.disabled=true;btn.textContent='Sending…';
 const{data,error}=await sb.functions.invoke('studio-push',{body:{action:'test'}});
 toast(error||!data?'Couldn’t send the test. Try again.':data.sent?'Test sent. It should show in a few seconds.':'No device got the test. Turn alerts off and on again.');
 btn.disabled=false;btn.textContent='Send a test'}
async function alertsOff(quiet){if(!LIVE)return;const sub=await currentSub();if(sub){const ep=sub.endpoint;try{await sub.unsubscribe()}catch(e){}try{await sb.functions.invoke('studio-push',{body:{action:'unsubscribe',endpoint:ep}})}catch(e){}}if(!quiet){toast('Alerts are off for this device');drawAlerts()}}

/* ---------- item page ---------- */
const SH=$('#sh'),SHEET=$('#sheet');let CUR=null,stack=[];
function openItem(id,push=true){
 if(!item(id)){toast('That item no longer exists.');return}
 flushEdits();if(push&&CUR&&CUR!==id)stack.push(CUR);CUR=id;markRead(n=>n.item_id===id);SHEET.classList.add('on');document.body.style.overflow='hidden';drawItem(true);SH.scrollTop=0;pollOpen();
}
function closeSheet(lost){if(lost!==true)flushEdits();bodyDirty=false;flushPush();SHEET.classList.remove('on');document.body.style.overflow='';CUR=null;stack=[];closePop();render()}
function back(){flushEdits();flushPush();const p=stack.pop();if(p&&item(p)){CUR=p;drawItem(true);SH.scrollTop=0;pollOpen()}else closeSheet()}
/* one property. mt = empty: only a grey + shows, and the whole row is darker */
const prow_=(key,label,val,empty)=>`<div class="pr${empty?' mt':''}" data-p="${key}"><div class="pl">${label}</div><div class="pv">${val}</div></div>`;
const addB=(attr,label,more)=>`<button class="add${more?' more':''}" ${attr} aria-label="Add: ${label}" title="Add">${more?'+':'Add'}</button>`;
/* a date, link or notes field: when empty, its + opens it */
const fieldP=(key,label,html,v)=>prow_(key,label,`<button class="add pick" data-pick aria-label="Add: ${label}" title="Add">+</button>${html}`,!v);
function whoChip(x){const p=PEOPLE.find(q=>q.assign===x);const src=AVATAR[x]&&mediaSrc(AVATAR[x]);return `${src?`<img class="av" src="${src}" alt="">`:`<span class="avtxt">${esc((p?p.name:x).slice(0,1).toUpperCase())}</span>`}${esc(p?p.name:x)}`}
function multiRow(label,field,opts,colors,r,kind){
 const v=r[field]||[];
 return prow_(field,label,`${v.map(x=>`<span class="chip${field==='assigned'?' who':''} k-${colors[x]||'gray'}">${field==='assigned'?whoChip(x):esc(x)}<button class="x" data-unset="${field}" data-val="${esc(x)}" aria-label="Remove ${esc(x)}">×</button></span>`).join('')}${addB(`data-multi="${field}"`,label,v.length)}`,!v.length);
}
function linkRow(label,ids,mode){
 return prow_(mode,label,`${ids.map(i=>`<span class="chip k-${item(i).k==='piece'?'acc':(KCOL[item(i).r.kind]||'gray')}"><button class="link" data-open="${i}" style="font-size:12px;text-decoration:none;color:inherit">${esc(nameOf(i))}</button><button class="x" data-unlink="${mode}" data-val="${i}" aria-label="Remove ${esc(nameOf(i))}">×</button></span>`).join('')}${addB(`data-link="${mode}"`,label,ids.length)}`,!ids.length);
}
/* one posting: date, status, where, delete */
const postRow=p=>`<div class="po"><input type="date" data-pf="date" data-pid="${p.id}" aria-label="Posting date" value="${esc(String(p.date||'').slice(0,10))}"><select class="k-${PSCOL[p.status]||'gray'}" data-pf="status" data-pid="${p.id}" aria-label="Posting status">${PSTAT.map(s=>`<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select>${platsOf(p.id).map(i=>`<span class="chip k-gray">${esc(nameOf(i))}<button class="x" data-unplat="${p.id}" data-val="${i}" aria-label="Remove ${esc(nameOf(i))}">×</button></span>`).join('')}<button class="where" data-plat="${p.id}">+ where</button><button class="ico" data-delpost="${p.id}" data-hold="×" aria-label="Press and hold to delete this posting" title="Press and hold to delete">×</button></div>`;
/* the properties of an open item, as rows of label (.pl) and value (.pv) */
function propsHtml(r,isP){
 let a,b,ps=[];
 if(isP){
  ps=postsOf(r.id);
  a=multiRow('Status','status',STATUSES,SCOL,r)+
  linkRow('Ref',pieceRefs(r.id),'pref')+
  multiRow('Post period','post_period',PERIODS,PCOL,r)+
  linkRow('Under idea',pieceParents(r.id),'pparent')+
  (ps.length?'':prow_('posts','Postings',addB('data-addpost','Postings'),true));
  b=multiRow('Assigned','assigned',assignNames(),{},r)+
  multiRow('Rating','rating',RATINGS,RCOL,r)+
  fieldP('goal_date','Posting goal',`<input type="date" data-f="goal_date" value="${esc((r.goal_date||'').slice(0,10))}">`,r.goal_date)+
  fieldP('link','Link for post',`<input type="url" data-f="link" value="${esc(r.link||'')}" placeholder="Paste a link">${r.link?`<a class="ico" href="${esc(/^https?:/i.test(r.link)?r.link:'https://'+r.link)}" target="_blank" rel="noopener" aria-label="Open link">↗︎</a>`:''}`,r.link);
 }else{
  a=prow_('kind','Kind',`<select data-f="kind">${Object.keys(KINDLBL).map(k=>`<option value="${k}" ${r.kind===k?'selected':''}>${KINDLBL[k]}</option>`).join('')}</select>`)+
  linkRow('Tags',tagsOf(r.id),'rtag')+
  ((r.status||[]).length?multiRow('Status','status',STATUSES,SCOL,r):'')+
  ((r.assigned||[]).length?multiRow('Assigned','assigned',assignNames(),{},r):'');
  b=linkRow('Parent',parents(r.id),'tparent')+
  multiRow('Rating','rating',RATINGS,RCOL,r)+
  ((r.post_period||[]).length?multiRow('Post period','post_period',PERIODS,PCOL,r):'');
 }
 // notes: a + in the right column while empty; the field itself is always the last row, so writing in it never moves it
 b+=`<div class="pr mt" data-p="notes0" ${r.notes?'hidden':''}><div class="pl">Notes</div><div class="pv"><button class="add" data-pick="notes" aria-label="Add: Notes" title="Add">+</button></div></div>`;
 return `<div class="pcol">${a}</div><div class="pcol">${b}</div>`+
  (ps.length?prow_('posts','Postings',ps.map(postRow).join('')+addB('data-addpost','Postings',true)):'')+
  ((r.tasks||[]).length?prow_('tasks','Tasks',`${r.tasks.map(t=>chip(t.title,'gray')).join('')}`):'')+
  prow_('notes','Notes',`<textarea data-f="notes" rows="1" placeholder="Write a note" aria-label="Notes">${esc(r.notes||'')}</textarea>`,!r.notes)+
  (r.created_at?prow_('created','Created',`${esc(fmtD(r.created_at))}`):'');
}
/* under the page text: what is inside, where it is used */
function extraHtml(r,isP){
 let extra='';
 if(!isP){
  const ch=kids(r.id),under=refPieces(r.id,true),used=refPieces(r.id,false),tb=taggedBy(r.id);
  extra+=`<div class="sec">Inside <button class="btn sm" data-addchild>Add entry</button><button class="btn sm" data-new-under="${r.id}">Add piece</button></div>`;
  extra+=ch.length||under.length?`<div class="mini">${ch.map(i=>`<div class="mi"><button class="link" data-open="${i}">${esc(nameOf(i))}</button>${item(i).r.kind!=='ref'?chip(KINDLBL[item(i).r.kind],KCOL[item(i).r.kind]):''}<span class="mute" style="font-size:12px">${kids(i).length+refPieces(i,true).length||''}</span></div>`).join('')}${sortPieces(under.map(i=>item(i).r)).map(p=>`<div class="mi"><button class="link" data-open="${p.id}">${esc(p.name&&p.name.trim()?p.name:'Untitled')}</button>${chip('Piece','acc')}${(p.status||[]).map(stChip).join('')}</div>`).join('')}</div>`:'<div class="empty">Empty.</div>';
  if(used.length)extra+=`<div class="sec">Pieces using it · ${used.length}</div><div class="mini">${sortPieces(used.map(i=>item(i).r)).map(p=>`<div class="mi"><button class="link" data-open="${p.id}">${esc(p.name&&p.name.trim()?p.name:'Untitled')}</button>${(p.status||[]).map(stChip).join('')}</div>`).join('')}</div>`;
  if(tb.length)extra+=`<div class="sec">Ideas tagged with it · ${tb.length}</div><div class="mini">${tb.map(i=>`<div class="mi"><button class="link" data-open="${i}">${esc(nameOf(i))}</button></div>`).join('')}</div>`;
 }
 const back_=backlinks(r.id);
 if(back_.length)extra+=`<div class="sec">Mentioned in</div><div class="mini">${back_.map(i=>`<div class="mi"><button class="link" data-open="${i}">${esc(nameOf(i))}</button></div>`).join('')}</div>`;
 return extra;
}
const headText=(r,isP)=>{const c=isP?pieceParents(r.id).map(nameOf).join(', '):pathOf(r.id).join(' › ');return(isP?'Piece':KINDLBL[r.kind]||'Reference')+(c?' · '+c:'')};
/* SHOWN, POSTED, DOCBASE: what the open page is showing, so a save knows which value the edit started from */
let SHOWN={},POSTED={},DOCBASE='',PSIG='';
function drawItem(full){
 const x=item(CUR);if(!x){closeSheet();return}const r=x.r;const isP=x.k==='piece';
 if(!full&&SH.dataset.id===CUR){drawProps(true);return}
 SH.dataset.id=CUR;
 SH.innerHTML=`<div class="shhead"><button class="back" id="bk" aria-label="Back"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><span class="t"></span><button class="btn sm bad" id="del" data-hold="Delete" title="Press and hold to delete">Delete</button><button class="ico" id="cls" aria-label="Close">✕</button></div>
 <div class="shbody"><div class="ttl" id="ttl" contenteditable="true" spellcheck="true">${esc(r.name||'')}</div>
 <div class="props" id="props"></div>
 <div class="tb" id="tb">
  <button data-cmd="p" title="Text">T</button><button data-cmd="h1" title="Heading 1">H1</button><button data-cmd="h2" title="Heading 2">H2</button><button data-cmd="h3" title="Heading 3">H3</button><span class="sep"></span>
  <button data-cmd="bold" title="Bold"><b>B</b></button><button data-cmd="italic" title="Italic"><i>I</i></button><button data-cmd="strikeThrough" title="Strike"><s>S</s></button><span class="sep"></span>
  <button data-cmd="insertUnorderedList" title="Bullets">•</button><button data-cmd="insertOrderedList" title="Numbers">1.</button><button data-cmd="blockquote" title="Quote">❝</button><button data-cmd="hr" title="Line">―</button><span class="sep"></span>
  <button data-cmd="link" title="Link" aria-label="Link"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13.5a4.5 4.5 0 0 0 6.6.4l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10.5a4.5 4.5 0 0 0-6.6-.4l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg></button><button data-cmd="at" title="Link a piece or reference">@</button>
 </div>
 <div class="doc" id="doc" contenteditable="true" spellcheck="true">${prepBody(r.body_html||'')}</div>
 <div id="extra"></div></div>`;
 SHOWN={name:r.name||''};DOCBASE=norm(r.body_html);bodyDirty=false;drawProps(true);
}
/* redraws everything around the title and the text, which are left alone */
function drawProps(force){
 const x=item(CUR);if(!x||SH.dataset.id!==CUR)return;const r=x.r,isP=x.k==='piece';
 const t=$('#ttl');if(t&&document.activeElement!==t&&t.textContent===SHOWN.name&&(r.name||'')!==SHOWN.name)t.textContent=SHOWN.name=r.name||'';
 const h=headText(r,isP),p=propsHtml(r,isP),e=extraHtml(r,isP),sig=h+p+e;if(!force&&sig===PSIG)return;PSIG=sig;
 keepView(()=>{SH.querySelector('.shhead .t').textContent=h;$('#props').innerHTML=p;$('#extra').innerHTML=e;autoGrow(SH.querySelector('textarea[data-f=notes]'))});
 SHOWN={...r,name:SHOWN.name};POSTED=Object.fromEntries(D.posts.filter(q=>q.piece_id===CUR).map(q=>[q.id,{...q}]));
}
/* ---------- someone else's changes, shown in the open page ---------- */
let PDOWN=false,composing=false;
addEventListener('pointerdown',()=>{PDOWN=true},true);for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{PDOWN=false},true);
SH.addEventListener('compositionstart',()=>{composing=true});SH.addEventListener('compositionend',()=>{composing=false});
const inUse=()=>{const a=document.activeElement;return PDOWN||!POP.hidden||!!(a&&a.closest&&a.closest('#props,#extra')&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.matches(':focus-visible')))};
function showRemote(){
 const x=item(CUR);if(!x||SH.dataset.id!==CUR)return;
 if(!inUse())drawProps();
 const id=CUR;if(!pend(id,'body_html',OUT.find(o=>o.run))&&syncDoc(norm(x.r.body_html)))whoChanged(id).then(textClash);
}
/* brings the text on screen from DOCBASE to the server's S, keeping whatever was typed since */
function syncDoc(S){
 const d=$('#doc');if(!d||composing||S===DOCBASE)return false;
 const cur=serialBody(d),m=cur===DOCBASE?{v:S}:mergeHtml(DOCBASE,cur,S);DOCBASE=S;
 if(m.v!==cur)patchDoc(d,m.v);
 bodyDirty=serialBody(d)!==S;if(bodyDirty)saveBody();return!!m.clash;
}
/* what the person is looking at stays at the same height */
function keepView(f){
 const d=$('#doc');const sel=getSelection();const c=d&&document.activeElement===d&&sel.rangeCount&&d.contains(sel.anchorNode)?(sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement):null;
 const on=SH.scrollTop>0&&d?[c&&c!==d?c:null,...d.querySelectorAll('p,div,h1,h2,h3,li,img')].filter(n=>n&&n.isConnected).map(n=>[n,n.getBoundingClientRect()]).filter(([n,r],i)=>(n===c&&i===0)||(r.bottom>100&&r.top<innerHeight)).slice(0,40):[];
 if(SH.scrollTop>0&&d)on.push([d,d.getBoundingClientRect()]);
 f();const a=on.find(([n])=>n.isConnected);if(a)SH.scrollTop+=a[0].getBoundingClientRect().top-a[1].top;
}
/* changes only the lines that differ, so the cursor and the selection stay where they are */
function patchDoc(d,html){
 const sel=getSelection(),n=sel.anchorNode,had=document.activeElement===d&&n&&d.contains(n);
 const off=()=>{const r=document.createRange();r.selectNodeContents(d);r.setEnd(n,sel.anchorOffset);return r.toString().length};
 const before=had?d.textContent:'',at=had?off():0;
 keepView(()=>patch(d,frag(prepBody(html))));
 if(!had||(n!==d&&n.isConnected))return;
 const now=d.textContent;let p=0;while(p<before.length&&p<now.length&&before[p]===now[p])p++;
 let left=Math.min(now.length,at<=p?at:Math.max(p,at+now.length-before.length));
 const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let t,last=null;while((t=w.nextNode())){last=t;if(left<=t.length)break;left-=t.length}
 if(last){const r=document.createRange();r.setStart(last,Math.min(left,last.length));r.collapse(true);sel.removeAllRanges();sel.addRange(r)}
}
function patch(el,src){
 const key=g=>serialBody({innerHTML:g.map(x=>outer(x)).join('')});
 const a=lines(el),b=lines(src),P=pairs(a.map(key),b.map(key));let i=0,j=0;
 const swap=(ie,je)=>{const A=a.slice(i,ie),B=b.slice(j,je),next=a[ie]?a[ie][0]:null;
  if(A.length===B.length)A.forEach((g,n)=>{const x=only(g),y=only(B[n]);if(x&&y&&outer(x,false)===outer(y,false))patch(x,y);else{for(const m of B[n])el.insertBefore(m,g[0]);g.forEach(m=>m.remove())}});
  else{for(const g of B)for(const m of g)el.insertBefore(m,next);A.forEach(g=>g.forEach(m=>m.remove()))}};
 for(let x=0;x<=a.length;x++){const end=x===a.length;if(!end&&P[x]<0)continue;const je=end?b.length:P[x];swap(x,je);i=x+1;j=je+1}
}
/* the open item is read again every few seconds; the rest every minute */
async function pollOpen(){
 if(!LIVE||!AUTHED||!CUR||document.visibilityState!=='visible'||HELD)return;const id=CUR,x=item(id),s0=SEQ;if(!x)return;const t=x.k==='piece'?'pieces':'refs';
 try{const{data,error}=await sb.from(T[t]).select('*').eq('id',id).abortSignal(lim()).maybeSingle();
  if(error||s0!==SEQ||CUR!==id||!item(id))return;if(!data){if(!OUT.some(o=>o.k==='ins'&&o.row.id===id))gone(t,id);return}
  const r=item(id).r;let ch=false;for(const c of COLS[t])if(c in data&&!same(r[c],data[c])&&!pend(id,c)){r[c]=data[c];ch=true}
  if(ch)saveLocal();showRemote()}catch(e){}
}
function autoGrow(t){if(!t)return;t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,400)+'px'}
function backlinks(id){const out=[];const needle='data-id="'+id+'"';for(const p of D.pieces)if(p.id!==id&&(p.body_html||'').includes(needle))out.push(p.id);for(const r of D.refs)if(r.id!==id&&(r.body_html||'').includes(needle))out.push(r.id);return out}
function prepBody(html){
 const t=document.createElement('template');t.innerHTML=html;
 t.content.querySelectorAll('script,style,iframe,object,embed').forEach(n=>n.remove());
 t.content.querySelectorAll('*').forEach(n=>{for(const a of[...n.attributes])if(/^on/i.test(a.name)||(/^(href|src)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value)))n.removeAttribute(a.name)});
 t.content.querySelectorAll('a.mention[data-user]').forEach(a=>{const e=(a.dataset.user||'').toLowerCase();a.textContent='@'+personName(e);a.removeAttribute('href');a.setAttribute('contenteditable','false');a.classList.add('user');a.classList.toggle('me',e===ME())});
 t.content.querySelectorAll('a.mention[data-id]').forEach(a=>{const id=a.dataset.id;a.textContent='@'+(item(id)?nameOf(id):'deleted');a.setAttribute('contenteditable','false');a.classList.toggle('ref',!!item(id)&&item(id).k==='ref')});
 if(LIVE)t.content.querySelectorAll('img[src^="media/"]').forEach(n=>{const k=n.getAttribute('src').slice(6);n.dataset.media=k;n.setAttribute('src',MEDIA[k]||'')});
 if(CFG.media!=='media/')t.content.querySelectorAll('img[src^="media/"],a[href^="media/"]').forEach(n=>{const k=n.tagName==='IMG'?'src':'href';n.setAttribute(k,CFG.media+n.getAttribute(k).slice(6))});
 return t.innerHTML;
}
function serialBody(el){
 const t=document.createElement('template');t.innerHTML=el.innerHTML;
 t.content.querySelectorAll('a.mention').forEach(a=>{a.removeAttribute('contenteditable');a.classList.remove('me')});
 t.content.querySelectorAll('img[data-media]').forEach(n=>{n.setAttribute('src','media/'+n.dataset.media);n.removeAttribute('data-media')});
 if(CFG.media!=='media/')t.content.querySelectorAll('img,a').forEach(n=>{const k=n.tagName==='IMG'?'src':'href';const v=n.getAttribute(k);if(v&&v.startsWith(CFG.media))n.setAttribute(k,'media/'+v.slice(CFG.media.length))});
 let h=t.innerHTML;if(h==='<br>'||h==='<p><br></p>')h='';return h;
}
let bodyDirty=false;
const saveBody=debounce(()=>flushBody(),900);
function flushBody(){if(!bodyDirty||!CUR)return;bodyDirty=false;const d=$('#doc');const x=item(CUR);if(!d||!x)return;const h=serialBody(d);if(h.includes('data-user='))PUSHPEND=true;if(h!==DOCBASE){const b=DOCBASE;DOCBASE=h;put(x.k==='piece'?'pieces':'refs',{id:CUR,body_html:h},{body_html:b})}}
function flushTitle(){const e=$('#ttl');const x=item(CUR);if(!e||!x||SH.dataset.id!==CUR)return;const v=e.textContent.replace(/\n/g,' ');if(v!==SHOWN.name){const b=SHOWN.name;SHOWN.name=v;put(x.k==='piece'?'pieces':'refs',{id:CUR,name:v},{name:b})}}
const saveTitle=debounce(()=>flushTitle(),600);
function saveField(t){const x=item(CUR);if(!x)return;let v=t.value;
 if(t.matches('[data-f]')){const f=t.dataset.f;if(f==='goal_date'&&!v)v=null;if(f==='link')v=v.trim()||null;const b=SHOWN[f];if(same(b,v)||(f==='notes'&&(b||'')===v))return;SHOWN[f]=v;put(x.k==='piece'?'pieces':'refs',{id:CUR,[f]:v},{[f]:b})}
 else{const o=POSTED[t.dataset.pid]||{},f=t.dataset.pf;if(f==='status')t.className='k-'+(PSCOL[v]||'gray');v=v||null;if(same(o[f],v))return;const b=o[f];o[f]=v;put('posts',{id:t.dataset.pid,[f]:v},{[f]:b})}}
/* everything typed and not saved yet */
function flushEdits(){if(!item(CUR))return;const a=document.activeElement;if(a&&SH.contains(a)&&a.matches('[data-f],[data-pf]'))saveField(a);flushTitle();flushBody()}

/* ---------- popovers ---------- */
const POP=$('#pop');let popState=null;
function closePop(){POP.hidden=true;POP.innerHTML='';popState=null}
function placePop(rect){POP.hidden=false;const w=POP.offsetWidth,h=POP.offsetHeight;let x=Math.min(rect.left,innerWidth-w-8),y=rect.bottom+6;if(y+h>innerHeight-8)y=Math.max(8,rect.top-h-6);POP.style.left=Math.max(8,x)+'px';POP.style.top=y+'px'}
function multiPop(field,anchor){
 const x=item(CUR);const opts={status:STATUSES,rating:RATINGS,post_period:PERIODS,assigned:[...new Set([...assignNames(),...D.pieces.flatMap(p=>p.assigned||[])])]}[field];
 const cols={status:SCOL,rating:RCOL,post_period:PCOL,assigned:{}}[field];
 const draw=()=>{const v=item(CUR).r[field]||[];POP.innerHTML=opts.map(o=>`<button class="opt" data-tg="${esc(o)}"><span class="ck">${v.includes(o)?'✓':''}</span>${chip(o,cols[o])}</button>`).join('')};
 popState={type:'multi',field,draw};draw();placePop(anchor.getBoundingClientRect());
}
function toggleMulti(field,val){const x=item(CUR);const v=[...(x.r[field]||[])];const i=v.indexOf(val);if(i>=0)v.splice(i,1);else v.push(val);put(x.k==='piece'?'pieces':'refs',{id:CUR,[field]:v})}
function searchItems(q,kinds,only){
 q=(q||'').toLowerCase().trim();const out=[];
 const add=(id,k)=>{if(only&&!only.has(id))return;const n=nameOf(id);if(!q||n.toLowerCase().includes(q))out.push({id,k,n,path:k==='piece'?pieceParents(id).map(nameOf).join(', '):pathOf(id).join(' › ')})};
 if(kinds.includes('user'))PEOPLE.forEach(p=>{if(!q||p.name.toLowerCase().includes(q)||(p.assign||'').toLowerCase().includes(q))out.push({id:p.email,k:'user',n:p.name,path:p.email===ME()?'You':''})});
 if(kinds.includes('ref'))D.refs.forEach(r=>add(r.id,'ref'));
 if(kinds.includes('piece'))D.pieces.forEach(p=>add(p.id,'piece'));
 out.sort((a,b)=>{const u=(b.k==='user')-(a.k==='user');const as=a.n.toLowerCase().startsWith(q)?0:1,bs=b.n.toLowerCase().startsWith(q)?0:1;return u||as-bs||a.n.localeCompare(b.n)});
 return out.slice(0,60);
}
function pickPop(anchorRect,kinds,onPick,opts={}){
 popState={type:'pick',kinds,onPick,hi:0,list:[],opts};
 POP.innerHTML=`${opts.noInput?'':'<input class="q" id="pq" placeholder="Search" autocomplete="off">'}<div id="pl"></div>`;
 const draw=q=>{const l=searchItems(q,kinds,opts.only);popState.list=l;popState.hi=Math.min(popState.hi,Math.max(0,l.length-1));
  let h=l.map((o,i)=>`<button class="opt ${i===popState.hi?'hi':''}" data-pk="${i}">${o.k==='user'?chip('Person','teal'):o.k==='piece'?chip('Piece','acc'):chip(KINDLBL[item(o.id).r.kind]||'Ref',KCOL[item(o.id).r.kind])}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.n)}</span><small>${esc(o.path)}</small></button>`).join('');
  if(opts.create&&q&&q.trim())h+=`<button class="opt" data-pkn="1"><span class="ck">+</span>New ${opts.create==='piece'?'piece':'entry'} “${esc(q.trim())}”</button>`;
  $('#pl').innerHTML=h||'<div class="oph">No match</div>'};
 popState.draw=draw;draw(opts.q||'');placePop(anchorRect);const i=$('#pq');if(i)i.focus();
}

/* ---------- links in the text ---------- */
let savedRange=null;
function linkPop(){
 const sel=getSelection();savedRange=sel.rangeCount?sel.getRangeAt(0).cloneRange():null;
 const rect=savedRange?savedRange.getBoundingClientRect():$('#tb').getBoundingClientRect();
 popState={type:'link'};POP.innerHTML='<input class="q" id="lq" placeholder="Paste a link, then Enter" autocomplete="off" inputmode="url">';placePop(rect.width||rect.height?rect:$('#tb').getBoundingClientRect());$('#lq').focus();
}
function applyLink(u){
 u=(u||'').trim();closePop();if(!u)return;const url=/^[a-z]+:/i.test(u)?u:'https://'+u;const d=$('#doc');d.focus();const sel=getSelection();if(savedRange){sel.removeAllRanges();sel.addRange(savedRange)}
 if(sel.rangeCount&&!sel.isCollapsed)document.execCommand('createLink',false,url);else document.execCommand('insertHTML',false,`<a href="${esc(url)}">${esc(u)}</a>&nbsp;`);
 bodyDirty=true;saveBody();
}
function linkBubble(a){
 const h=a.getAttribute('href');const url=/^(https?:|mailto:|tel:)/i.test(h)||h.startsWith('media/')||h.startsWith(CFG.media)?h:'https://'+h;
 popState={type:'bubble',a};POP.innerHTML=`<div class="oph" style="text-transform:none;letter-spacing:0;word-break:break-all">${esc(h)}</div><a class="opt" href="${esc(url)}" target="_blank" rel="noopener">Open ↗︎</a><button class="opt" data-unlinktext>Remove link</button>`;placePop(a.getBoundingClientRect());
}

/* ---------- linking ---------- */
async function linkTo(mode,id){
 const x=item(CUR);if(!x)return;
 if(mode==='pparent')await put('prefs',{piece_id:CUR,ref_id:id,is_parent:true});
 else if(mode==='pref')await put('prefs',{piece_id:CUR,ref_id:id,is_parent:false});
 else if(mode==='tparent'){if(id===CUR||isUnder(id,CUR)){toast('That would put it inside itself.');return}await put('tree',{parent_id:id,child_id:CUR,sort:Date.now()%1e9})}
 else if(mode==='rtag')await put('rtags',{ref_id:CUR,tag_id:id});
 drawItem();
}
function isUnder(a,b,seen=new Set()){if(seen.has(a))return false;seen.add(a);return parents(a).some(p=>p===b||isUnder(p,b,seen))}
async function unlink(mode,id){
 if(mode==='pparent')await drop('prefs',{piece_id:CUR,ref_id:id,is_parent:true});
 else if(mode==='pref')await drop('prefs',{piece_id:CUR,ref_id:id,is_parent:false});
 else if(mode==='tparent')await drop('tree',{parent_id:id,child_id:CUR});
 else if(mode==='rtag')await drop('rtags',{ref_id:CUR,tag_id:id});
 drawItem();
}

/* ---------- create / delete ---------- */
async function newPiece(status,underRef,name){
 const id=uuid();const row={id,name:name||'',status:status?[status]:[],rating:['Piece'],post_period:[],notes:'',body_html:D.template||'',assigned:[],created_at:nowIso(),link:null,goal_date:null,tasks:[],sort:0};
 await put('pieces',row);if(underRef)await put('prefs',{piece_id:id,ref_id:underRef,is_parent:true});
 return id;
}
async function newRef(parent,name){
 const id=uuid();await put('refs',{id,name:name||'',kind:parent?(item(parent)&&['idea','serie'].includes(item(parent).r.kind)?'idea':(nameOf(parent)==='Ideas'?'idea':'ref')):'ref',status:[],rating:[],post_period:[],notes:'',body_html:'',assigned:[],created_at:nowIso(),link:null,goal_date:null,tasks:[],sort:D.refs.length});
 if(parent)await put('tree',{parent_id:parent,child_id:id,sort:Date.now()%1e9});
 return id;
}
/* an item with all its links, so it can come back */
function snapOf(id){const x=item(id);return{k:x.k,row:JSON.parse(JSON.stringify(x.r)),tree:D.tree.filter(t=>t.parent_id===id||t.child_id===id),prefs:D.prefs.filter(p=>p.piece_id===id||p.ref_id===id),rtags:D.rtags.filter(t=>t.ref_id===id||t.tag_id===id),posts:D.posts.filter(p=>p.piece_id===id),pplat:D.pplat.filter(p=>p.ref_id===id||D.posts.some(q=>q.piece_id===id&&q.id===p.posting_id))}}
async function restore(snap){
 if(snap.moved&&snap.moved.up)for(const c of snap.moved.kids)await drop('tree',{parent_id:snap.moved.up,child_id:c});
 await put(snap.k==='piece'?'pieces':'refs',snap.row);
 for(const t of snap.tree)await put('tree',t);for(const p of snap.prefs)await put('prefs',p);for(const t of snap.rtags)await put('rtags',t);for(const p of snap.posts)await put('posts',p);for(const p of snap.pplat)await put('pplat',p);
 render();toast('Restored');
}
async function delItem(id){
 const x=item(id);if(!x)return;flushEdits();const snap=snapOf(id);
 if(x.k==='ref'&&kids(id).length){
  // children move up to this entry's parent so nothing gets lost
  const up=parents(id)[0];for(const c of kids(id)){await drop('tree',{parent_id:id,child_id:c});if(up)await put('tree',{parent_id:up,child_id:c,sort:Date.now()%1e9})}
  snap.moved={up,kids:snap.tree.filter(t=>t.parent_id===id).map(t=>t.child_id)};
 }
 for(const p of snap.pplat)await drop('pplat',{posting_id:p.posting_id,ref_id:p.ref_id});
 for(const p of snap.posts)await drop('posts',{id:p.id});
 for(const t of snap.tree)await drop('tree',{parent_id:t.parent_id,child_id:t.child_id});
 for(const p of snap.prefs)await drop('prefs',{piece_id:p.piece_id,ref_id:p.ref_id,is_parent:p.is_parent});
 for(const t of snap.rtags)await drop('rtags',{ref_id:t.ref_id,tag_id:t.tag_id});
 await drop(x.k==='piece'?'pieces':'refs',{id});
 closeSheet();
 toast(`Deleted “${(snap.row.name||'Untitled').slice(0,40)}”`,()=>restore(snap));
}

/* ---------- editor behaviour ---------- */
function cmd(c){
 const d=$('#doc');if(!d)return;d.focus();
 if(['p','h1','h2','h3','blockquote'].includes(c))document.execCommand('formatBlock',false,c==='p'?'P':c.toUpperCase());
 else if(c==='hr')document.execCommand('insertHorizontalRule');
 else if(c==='link'){linkPop();return}
 else if(c==='at'){document.execCommand('insertText',false,'@');atCheck()}
 else document.execCommand(c);
 bodyDirty=true;saveBody();
}
const URLRE=/^(https?:\/\/|www\.)[^\s<>"]+$/i;
function onPaste(e){
 const txt=(e.clipboardData||window.clipboardData).getData('text/plain');if(txt==null)return;
 e.preventDefault();const t=txt.trim();
 if(URLRE.test(t)){const url=/^www\./i.test(t)?'https://'+t:t;const sel=getSelection();if(sel&&!sel.isCollapsed)document.execCommand('createLink',false,url);else document.execCommand('insertHTML',false,`<a href="${esc(url)}">${esc(t)}</a>&nbsp;`)}
 else document.execCommand('insertText',false,txt);
 bodyDirty=true;saveBody();
}
let atRange=null;
function atCheck(){
 const sel=getSelection();if(!sel.rangeCount||!sel.isCollapsed){if(popState&&popState.type==='pick'&&popState.at)closePop();return}
 const n=sel.anchorNode;if(!n||n.nodeType!==3){if(popState&&popState.at)closePop();return}
 const before=n.textContent.slice(0,sel.anchorOffset);const m=before.match(/(^|[\s(])@([^\s@]{0,40})$/);
 if(!m){if(popState&&popState.at)closePop();return}
 const q=m[2];const r=document.createRange();r.setStart(n,sel.anchorOffset-q.length-1);r.setEnd(n,sel.anchorOffset);atRange=r;
 const rect=sel.getRangeAt(0).getBoundingClientRect();const box=rect.width||rect.height?rect:n.parentElement.getBoundingClientRect();
 if(popState&&popState.at){popState.draw(q);return}
 pickPop(box,['user','piece','ref'],o=>insertMention(o.id,o.k),{noInput:true,q,create:'piece'});popState.at=true;
}
function insertMention(id,kind){
 const d=$('#doc');if(!atRange||!d)return;d.focus();const sel=getSelection();sel.removeAllRanges();sel.addRange(atRange);
 if(kind==='user'){document.execCommand('insertHTML',false,`<a class="mention user${id===ME()?' me':''}" data-user="${esc(id)}" contenteditable="false">@${esc(personName(id))}</a>&nbsp;`);atRange=null;closePop();bodyDirty=true;PUSHPEND=true;saveBody();return}
 const k=item(id).k;
 document.execCommand('insertHTML',false,`<a class="mention${k==='ref'?' ref':''}" href="#${k}/${id}" data-id="${id}" data-k="${k}" contenteditable="false">@${esc(nameOf(id))}</a>&nbsp;`);
 atRange=null;closePop();bodyDirty=true;saveBody();
}

/* ---------- events ---------- */
document.getElementById('refresh').addEventListener('click',refresh);
document.getElementById('bell').addEventListener('click',()=>{if(TAB==='inbox'){TAB=PREVTAB;saveLayout();render();return}openInbox()});
document.getElementById('hist').addEventListener('click',()=>{if(TAB==='history'){HIST=null;render()}openHistory()});
document.getElementById('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;TAB=b.dataset.tab;PREVTAB=TAB;saveLayout();render();scrollTo(0,0)});
$('#hq').addEventListener('input',e=>{Q=e.target.value;render()});
$('#hq').addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.stopPropagation();if(Q){Q='';render()}else e.target.blur()});
$('#hq').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
$('#hsrch').addEventListener('focusin',sopen);$('#hsrch').addEventListener('focusout',()=>setTimeout(sopen,0));
$('#hqx').addEventListener('click',e=>{e.preventDefault();Q='';$('#hq').blur();e.currentTarget.blur();render()});
addEventListener('pointerdown',e=>{const q=$('#hq');if(document.activeElement===q&&!$('#hsrch').contains(e.target))q.blur()},true);
document.addEventListener('click',async e=>{
 const t=e.target;
 if(!POP.hidden&&!POP.contains(t)&&!t.closest('[data-multi],[data-link],[data-plat]'))closePop();
 if(t.closest('#pop')){
  const tg=t.closest('[data-tg]');if(tg&&popState){toggleMulti(popState.field,tg.dataset.tg);popState.draw();drawItemKeepPop();return}
  const pk=t.closest('[data-pk]');if(pk&&popState){const o=popState.list[+pk.dataset.pk];const f=popState.onPick;if(!popState.at)closePop();f(o);return}
  if(t.closest('[data-unlinktext]')&&popState&&popState.a){const a=popState.a;a.replaceWith(...a.childNodes);closePop();bodyDirty=true;saveBody();return}
 const pn=t.closest('[data-pkn]');if(pn&&popState){const q=popState.at?(atRange?atRange.toString().slice(1):''):($('#pq')||{}).value||'';const mk=popState.opts.create;const f=popState.onPick;const at=popState.at;
   const id=mk==='piece'?await newPiece('',null,q.trim()):await newRef(null,q.trim());if(!at)closePop();f({id});return}
  return;
 }
 const doc=t.closest('#doc');
 if(doc){const a=t.closest('a');if(a){e.preventDefault();if(a.dataset.user)return;if(a.classList.contains('mention')&&a.dataset.id)openItem(a.dataset.id);else if(a.getAttribute('href'))linkBubble(a)}return}
 if(t.closest('#bk')){back();return}
 if(t.closest('#cls')){closeSheet();return}
 if(t===SHEET){closeSheet();return}
 if(t.closest('#del')){delItem(CUR);return}
 const tb=t.closest('[data-cmd]');if(tb){e.preventDefault();cmd(tb.dataset.cmd);return}
 const ml=t.closest('[data-multi]');if(ml){multiPop(ml.dataset.multi,ml);return}
 const pi=t.closest('[data-pick]');if(pi){const row=pi.dataset.pick?$(`#props [data-p=${pi.dataset.pick}]`):pi.closest('.pr'),i=row.querySelector('[data-f]');row.classList.add('ed');if(pi.dataset.pick)pi.closest('.pr').hidden=true;i.focus();autoGrow(i.matches('textarea')?i:null);if(i.type==='date')try{i.showPicker()}catch(_){}return}
 const un=t.closest('[data-unset]');if(un){toggleMulti(un.dataset.unset,un.dataset.val);drawItem();return}
 const lk=t.closest('[data-link]');if(lk){const mode=lk.dataset.link;pickPop(lk.getBoundingClientRect(),['ref'],o=>linkTo(mode,o.id),{create:'ref'});return}
 const ul=t.closest('[data-unlink]');if(ul){unlink(ul.dataset.unlink,ul.dataset.val);return}
 if(t.closest('[data-addpost]')){const id=uuid();const x=item(CUR).r;await put('posts',{id,name:'Posting',piece_id:CUR,date:(x.goal_date||new Date().toISOString()).slice(0,10),status:'Queued',notes:'',sort:D.posts.length});drawItem();return}
 const dp=t.closest('[data-delpost]');if(dp){const pid=dp.dataset.delpost;const row={...D.posts.find(p=>p.id===pid)};const pl=D.pplat.filter(p=>p.posting_id===pid);for(const p of pl)await drop('pplat',p);await drop('posts',{id:pid});drawItem();toast('Posting deleted',async()=>{await put('posts',row);for(const p of pl)await put('pplat',p);if(CUR)drawItem()});return}
 const pl=t.closest('[data-plat]');if(pl){const po=pl.dataset.plat;const sp=D.refs.find(r=>r.name==='Social Platforms');pickPop(pl.getBoundingClientRect(),['ref'],async o=>{await put('pplat',{posting_id:po,ref_id:o.id});drawItem()},{only:sp?new Set(kids(sp.id)):null});return}
 const up=t.closest('[data-unplat]');if(up){await drop('pplat',{posting_id:up.dataset.unplat,ref_id:up.dataset.val});drawItem();return}
 if(t.closest('[data-addchild]')){const id=await newRef(CUR,'');openItem(id);setTimeout(()=>$('#ttl')&&$('#ttl').focus(),30);return}
 const nu=t.closest('[data-new-under]');if(nu){const id=await newPiece('',nu.dataset.newUnder);openItem(id);setTimeout(()=>$('#ttl')&&$('#ttl').focus(),30);return}
 const nw=t.closest('[data-new]');if(nw){const id=await newPiece(nw.dataset.new,null);render();openItem(id,false);setTimeout(()=>$('#ttl')&&$('#ttl').focus(),30);return}
 const nr=t.closest('[data-newref]');if(nr){const id=await newRef(null,'');render();openItem(id,false);setTimeout(()=>$('#ttl')&&$('#ttl').focus(),30);return}
 const op=t.closest('[data-open]');if(op&&op.dataset.open){openItem(op.dataset.open,SHEET.classList.contains('on'));return}
 if(t.closest('[data-foldall]')){const o=allShut();PIPE.forEach(s=>o?shut.delete('p:'+s):shut.add('p:'+s));saveLayout();render();$('.foldall').focus({preventScroll:true});return}
 const sh=t.closest('[data-shut]');if(sh){const k=sh.dataset.shut;shut.has(k)?shut.delete(k):shut.add(k);saveLayout();render();return}
 const tg=t.closest('[data-tog]');if(tg){const k=tg.dataset.tog;open.has(k)?open.delete(k):open.add(k);saveLayout();render();return}
 if(t.closest('[data-collapse]')){open.clear();saveLayout();render();return}
 const cl=t.closest('[data-cal]');if(cl){const v=+cl.dataset.cal;if(!v){const d=new Date();calM=[d.getFullYear(),d.getMonth()]}else{let[y,m]=calM;m+=v;if(m<0){m=11;y--}if(m>11){m=0;y++}calM=[y,m]}saveLayout();render();return}
 const cg=t.closest('[data-calgo]');if(cg){const d=new Date(cg.dataset.calgo.slice(0,10)+'T12:00:00');calM=[d.getFullYear(),d.getMonth()];saveLayout();render();return}
 if(t.closest('#reset')){const snap=JSON.stringify(D);D=JSON.parse(JSON.stringify(window.STUDIO_SEED));index();saveLocal();render();toast('Back to the Notion copy',()=>{D=JSON.parse(snap);index();saveLocal();render()});return}
 if(t.closest('[data-retry]')){LFAIL='';render();refresh();return}
 if(t.closest('[data-hmore]')){loadHist(true);render();return}
 const nt=t.closest('[data-note]');if(nt){const n=NOTES.find(x=>x.id===nt.dataset.note);if(n){if(n.to_email===ME())markRead(x=>x.id===n.id);if(item(n.item_id))openItem(n.item_id,false);else toast('That item no longer exists.')}return}
 const nb=t.closest('[data-nbox]');if(nb){NBOX=nb.dataset.nbox;render();return}
 if(t.closest('[data-nall]')){markRead(()=>true);return}
 if(t.closest('#a_on')){alertsOn(t.closest('#a_on'));return}
 if(t.closest('#a_test')){alertsTest(t.closest('#a_test'));return}
 if(t.closest('#a_off')){alertsOff();return}
 if(t.closest('#out')){signOut();return}
});
function drawItemKeepPop(){const keep=popState;const html=POP.innerHTML;const st=POP.style.cssText;drawItem();popState=keep;POP.innerHTML=html;POP.style.cssText=st;POP.hidden=false;if(keep&&keep.draw)keep.draw()}
SH.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='doc'){bodyDirty=true;saveBody();atCheck();return}
 if(t.id==='ttl'){saveTitle();return}
 if(t.matches('textarea[data-f]'))autoGrow(t);
});
SH.addEventListener('change',e=>{
 const t=e.target;if(!t.matches('[data-f],[data-pf]'))return;saveField(t);if(t.dataset.f==='link'||t.dataset.f==='kind')drawItem();
});
SH.addEventListener('focusout',e=>{const row=e.target.matches('[data-f]')&&e.target.closest('.pr');if(row&&!row.matches('[data-p=kind]')){row.classList.toggle('mt',!e.target.value);row.classList.remove('ed');if(row.dataset.p==='notes')$('#props [data-p=notes0]').hidden=!!e.target.value}});
SH.addEventListener('keydown',e=>{
 if(e.target.id==='ttl'&&e.key==='Enter'){e.preventDefault();$('#doc').focus();return}
 if(e.target.id==='doc'&&popState&&popState.at){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();popState.hi=Math.max(0,Math.min(popState.list.length-1,popState.hi+(e.key==='ArrowDown'?1:-1)));popState.draw(atRange?atRange.toString().slice(1):'');return}
  if(e.key==='Enter'||e.key==='Tab'){const o=popState.list[popState.hi];if(o){e.preventDefault();insertMention(o.id,o.k)}return}
  if(e.key==='Escape'){e.preventDefault();closePop();return}
 }
 if(e.target.id==='doc'&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();linkPop()}
});
SH.addEventListener('paste',e=>{if(e.target.closest&&e.target.closest('#doc'))onPaste(e);else if(e.target.id==='ttl'){e.preventDefault();document.execCommand('insertText',false,(e.clipboardData.getData('text/plain')||'').replace(/\s+/g,' '))}});
POP.addEventListener('mousedown',e=>{if(!e.target.closest('input'))e.preventDefault()});
POP.addEventListener('input',e=>{if(e.target.id==='pq'&&popState){popState.hi=0;popState.draw(e.target.value)}});
POP.addEventListener('keydown',e=>{if(e.target.id==='lq'){if(e.key==='Enter'){e.preventDefault();applyLink(e.target.value)}else if(e.key==='Escape')closePop();return}
 if(e.target.id!=='pq'||!popState)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();popState.hi=Math.max(0,Math.min(popState.list.length-1,popState.hi+(e.key==='ArrowDown'?1:-1)));popState.draw(e.target.value)}
 else if(e.key==='Enter'){e.preventDefault();const o=popState.list[popState.hi];if(o){const f=popState.onPick;closePop();f(o)}}
 else if(e.key==='Escape')closePop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!POP.hidden){closePop();return}if(SHEET.classList.contains('on'))back()}});
document.addEventListener('selectionchange',()=>{if(popState&&popState.at&&document.activeElement&&document.activeElement.id==='doc')atCheck()});
/* ---------- scroll by itself while something is being moved ----------
   Near the top or bottom of the screen the page scrolls, faster toward the edge, for as long as the thing is held there.
   start(x, y, moved, side): side = an element that also scrolls sideways. moved() runs after each scroll step, so the drop
   place follows the page. at(x, y) on every move, stop() when it ends. Same code in MRV Studio and Tasks. */
const edge=(()=>{
 const ZONE=120,SIDE=64,FAST=1200;let H=null;
 // the part of the screen you can see: under the top bar, above the phone's menu
 function rows(){const t=document.querySelector('.top,body>header'),n=document.getElementById('tabs');
  return[t?Math.max(0,t.getBoundingClientRect().bottom):0,n&&getComputedStyle(n).position==='fixed'?n.getBoundingClientRect().top:innerHeight]}
 // -1 to 1. What was picked up near an edge waits until it is moved toward that edge
 function pull(k,p,a,b,zone){const z=Math.min(zone,(b-a)/4),up=a+z-p,dn=p-b+z,d=up>0?-up:dn>0?dn:0;
  if(!d||(p-H[k+'0'])*d>12*Math.abs(d))H[k+'ok']=true;
  return H[k+'ok']?Math.sign(d)*Math.min(1,Math.abs(d)/z)**2:0}
 function pulls(){const[a,b]=rows();const r=H.side&&H.side.getBoundingClientRect();
  return[r?pull('x',H.x,Math.max(0,r.left),Math.min(innerWidth,r.right),SIDE):0,pull('y',H.y,a,b,ZONE)]}
 function step(now){if(!H)return;H.raf=0;const[px,py]=pulls();if(!px&&!py)return;
  if(!H.t0)H.t0=H.t=now;const v=FAST*Math.min(50,now-H.t)/1000*Math.min(1,(now-H.t0)/350);H.t=now;
  H.rx+=px*v;H.ry+=py*v;const dx=Math.trunc(H.rx),dy=Math.trunc(H.ry);H.rx-=dx;H.ry-=dy;
  const y=scrollY,x=H.side?H.side.scrollLeft:0;
  if(dy)scrollBy(0,dy);if(dx)H.side.scrollLeft+=dx;
  if(scrollY!==y||(H.side&&H.side.scrollLeft!==x))H.moved();
  if(H)H.raf=requestAnimationFrame(step)}
 function at(x,y){if(!H)return;H.x=x;H.y=y;const on=pulls().some(Boolean);
  if(!on){cancelAnimationFrame(H.raf);H.raf=0}
  else if(!H.raf){H.t0=H.rx=H.ry=0;H.raf=requestAnimationFrame(step)}}
 function stop(){if(H)cancelAnimationFrame(H.raf);H=null}
 return{start(x,y,moved,side){stop();H={x,y,x0:x,y0:y,moved,side,raf:0,rx:0,ry:0}},at,stop}
})();
/* what is under the mouse or finger now: the page may have scrolled since the browser last looked */
const hit=e=>document.elementFromPoint(e.clientX,e.clientY)||e.target;
function held(e,over){const at={clientX:e.clientX,clientY:e.clientY};
 edge.start(e.clientX,e.clientY,()=>over(at),V.querySelector('.board'));HOLD=at}
let HOLD=null,INTO=null;
// some moves only report a new element entered. It is entered before the old one is left, so leaving the last one entered = out of the window
for(const t of['dragenter','dragover'])addEventListener(t,e=>{if(t==='dragenter')INTO=e.target;if(!HOLD||!(e.clientX||e.clientY))return;HOLD.clientX=e.clientX;HOLD.clientY=e.clientY;edge.at(e.clientX,e.clientY)},true);
addEventListener('dragleave',e=>{if(HOLD&&e.target===INTO)edge.at(innerWidth/2,innerHeight/2)},true);
for(const t of['drop','dragend'])addEventListener(t,()=>{HOLD=null;edge.stop()},true);

/* board drag and drop */
let dragId=null,dragFrom=null;
function overCol(e){const col=hit(e)?.closest('[data-col]');V.querySelectorAll('.col.over').forEach(x=>x!==col&&x.classList.remove('over'));if(col)col.classList.add('over');return !!col}
V.addEventListener('dragstart',e=>{if(TAB!=='board')return;const c=e.target.closest('[data-piece]');if(!c)return;dragId=c.dataset.piece;dragFrom=c.closest('[data-col]')?.dataset.col??'';c.classList.add('dragging');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',dragId)}catch(_){}held(e,overCol)});
V.addEventListener('dragend',e=>{dragId=null;const c=e.target.closest('[data-piece]');if(c)c.classList.remove('dragging');V.querySelectorAll('.col.over').forEach(x=>x.classList.remove('over'))});
V.addEventListener('drop',async e=>{if(TAB!=='board')return;const col=hit(e).closest('[data-col]');if(!col||!dragId)return;e.preventDefault();const to=col.dataset.col;const p=item(dragId).r;const before=[...(p.status||[])];
 let st=before.filter(s=>s!==dragFrom);if(to&&!st.includes(to))st.unshift(to);if(!to)st=[];
 const id=dragId;dragId=null;if(JSON.stringify(st)===JSON.stringify(before)){render();return}
 await put('pieces',{id,status:st});render();toast(`Moved to ${to||'No status'}`,async()=>{await put('pieces',{id,status:before});render()})});


/* pipeline drag: cards within and between groups, whole groups by their name */
let PD=null;
const clearIns=()=>V.querySelectorAll('.ins-l,.ins-r,.ins-t,.ins-u,.gins-t,.gins-u,.grp.over').forEach(x=>x.classList.remove('ins-l','ins-r','ins-t','ins-u','gins-t','gins-u','over'));
function cardSide(c,e){const r=c.getBoundingClientRect();const gal=c.closest('.gal');const cols=gal?getComputedStyle(gal).gridTemplateColumns.split(' ').filter(Boolean).length:1;
 return cols>1?(e.clientX<r.left+r.width/2?'l':'r'):(e.clientY<r.top+r.height/2?'t':'u')}
V.addEventListener('dragstart',e=>{if(TAB!=='pipeline')return;
 const gh=e.target.closest&&e.target.closest('[data-gdrag]');
 if(gh){PD={kind:'group',id:gh.dataset.gdrag};gh.closest('.grp').classList.add('gdragging')}
 else{const c=e.target.closest&&e.target.closest('[data-piece]');if(!c)return;PD={kind:'card',id:c.dataset.piece,from:c.closest('[data-grp]').dataset.grp};c.classList.add('dragging')}
 e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',PD.id)}catch(_){}held(e,overPipe)});
V.addEventListener('dragend',()=>{if(TAB!=='pipeline')return;PD=null;clearIns();V.querySelectorAll('.dragging,.gdragging').forEach(x=>x.classList.remove('dragging','gdragging'))});
function overPipe(e){if(!PD)return false;const n=hit(e),sec=n&&n.closest('[data-grp]');clearIns();if(!sec)return false;
 if(PD.kind==='group'){if(sec.dataset.grp===PD.id)return true;const r=sec.getBoundingClientRect();sec.classList.add(e.clientY<r.top+r.height/2?'gins-t':'gins-u');return true}
 const c=n.closest('[data-piece]');if(c&&c.dataset.piece!==PD.id&&!sec.classList.contains('shut'))c.classList.add('ins-'+cardSide(c,e));else sec.classList.add('over');return true}
for(const t of['dragenter','dragover'])V.addEventListener(t,e=>{if(TAB==='board'?dragId&&overCol(e):TAB==='pipeline'&&overPipe(e))e.preventDefault()});
V.addEventListener('drop',async e=>{if(TAB!=='pipeline'||!PD)return;const n=hit(e),sec=n.closest('[data-grp]');if(!sec){PD=null;clearIns();return}e.preventDefault();const d=PD;PD=null;
 if(d.kind==='group'){const to=sec.dataset.grp;clearIns();if(to===d.id){render();return}const r=sec.getBoundingClientRect();const after=e.clientY>=r.top+r.height/2;
  const g=groupOrder().filter(x=>x!==d.id);g.splice(g.indexOf(to)+(after?1:0),0,d.id);GORD=g;saveLayout();render();return}
 const to=sec.dataset.grp;const c=n.closest('[data-piece]');const side=c&&c.dataset.piece!==d.id&&!sec.classList.contains('shut')?cardSide(c,e):null;clearIns();
 const all=userSort([...D.pieces]).map(x=>x.id).filter(x=>x!==d.id);
 if(side){all.splice(all.indexOf(c.dataset.piece)+(side==='r'||side==='u'?1:0),0,d.id)}
 else{const inG=[...sec.querySelectorAll('[data-piece]')].map(x=>x.dataset.piece).filter(x=>x!==d.id);
  if(inG.length)all.splice(all.indexOf(inG[inG.length-1])+1,0,d.id);else all.unshift(d.id)}
 CORD=all;saveLayout();
 const p=item(d.id).r;const before=[...(p.status||[])];let st=before;
 if(to!==d.from){st=before.filter(x=>x!==d.from);if(to&&!st.includes(to))st.unshift(to);if(!to)st=[]}
 if(JSON.stringify(st)===JSON.stringify(before)){render();return}
 await put('pieces',{id:d.id,status:st});render();toast(`Moved to ${to||'No status'}`,async()=>{await put('pieces',{id:d.id,status:before});render()})});
V.addEventListener('keydown',e=>{const gh=e.target.closest&&e.target.closest('.gh[data-shut]');if(gh&&(e.key==='Enter'||e.key===' ')){e.preventDefault();gh.click()}});

/* ---------- press and hold to delete ----------
   Any button with data-hold="its label" fills with red while it is pressed (finger, mouse, Enter or Space)
   and only then gets its click. Letting go early, sliding off or scrolling cancels it. data-holdnote adds a line to the tip. */
(()=>{
 const MS=900;let H=null,go=false,eat=false,eatKey='',tipT=0;
 const tip=document.createElement('div');tip.id='holdtip';tip.setAttribute('role','status');document.body.appendChild(tip);
 const btn=e=>e.target&&e.target.closest?e.target.closest('button[data-hold]'):null;
 const hush=()=>{clearTimeout(tipT);tip.classList.remove('on')};
 function say(el,msg,ms){
  tip.textContent=msg;tip.classList.add('on');const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top-h-12>8?r.top-h-12:r.bottom+12)+'px';
  clearTimeout(tipT);if(ms)tipT=setTimeout(hush,ms)}
 const paint=(el,p)=>{el.style.setProperty('--hold',p);tip.style.setProperty('--hold',p)};
 function start(el,by){
  H={el,by,t0:performance.now()};el.classList.add('holding');document.body.classList.add('holdon');paint(el,0);
  say(el,'Keep holding to delete'+(el.dataset.holdnote?'. '+el.dataset.holdnote:''));requestAnimationFrame(step)}
 function stop(){if(!H)return;const el=H.el;H=null;el.classList.remove('holding');document.body.classList.remove('holdon');paint(el,0);hush()}
 // on a busy device the last frame can be late: go by the time held
 function release(){if(H.el.isConnected&&!H.el.disabled&&performance.now()-H.t0>=MS){done();return}const el=H.el;stop();say(el,'Press and hold to delete',1800)}
 function step(){
  if(!H)return;if(!H.el.isConnected||H.el.disabled){stop();return}
  const p=Math.min(1,(performance.now()-H.t0)/MS);paint(H.el,p);if(p<1)requestAnimationFrame(step);else done()}
 function done(){
  const{el,by}=H;stop();if(typeof by==='string')eatKey=by;else eat=true;
  try{if(navigator.vibrate)navigator.vibrate(12)}catch(_){}
  go=true;try{el.click()}finally{go=false}}
 const on=(t,f)=>window.addEventListener(t,f,true);
 on('pointerdown',e=>{eat=false;const el=btn(e);if(!el||el.disabled||H||e.button>0||e.isPrimary===false)return;start(el,e.pointerId)});
 on('pointermove',e=>{if(!H||e.pointerId!==H.by)return;const r=H.el.getBoundingClientRect(),s=14;if(e.clientX<r.left-s||e.clientX>r.right+s||e.clientY<r.top-s||e.clientY>r.bottom+s)stop()});
 on('pointerup',e=>{if(H&&e.pointerId===H.by)release();if(eat)setTimeout(()=>{eat=false},400)});
 on('pointercancel',e=>{if(H&&e.pointerId===H.by)stop()});
 on('keydown',e=>{
  if(eatKey&&e.repeat&&e.key===eatKey){e.preventDefault();e.stopPropagation();return}
  if(H&&e.key==='Escape'){stop();e.stopPropagation();return}
  const el=btn(e);if(!el||(e.key!=='Enter'&&e.key!==' '))return;
  e.preventDefault();e.stopPropagation();if(!H&&!e.repeat&&!el.disabled)start(el,e.key)});
 on('keyup',e=>{if(H&&H.by===e.key){e.preventDefault();release()}if(e.key===eatKey)eatKey=''});
 // a plain click never deletes, and letting go after a delete never presses what is now underneath
 on('click',e=>{if(go)return;const el=btn(e);if(!eat&&!el)return;e.preventDefault();e.stopImmediatePropagation();if(eat)eat=false;else if(!tip.classList.contains('on'))say(el,'Press and hold to delete',1800)});
 on('contextmenu',e=>{if(H||btn(e))e.preventDefault()});
 window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
})();

/* ---------- sign-in ---------- */
function showLogin(msg){
 document.body.classList.add('out');
 V.innerHTML=`<div class="login"><h2>Sign in</h2><p class="mute" style="font-size:14px;margin:0">You stay signed in on this device after that.</p><form id="lf" method="post" action="#"><div class="fld"><label for="lemail">Email</label><input id="lemail" name="email" type="email" autocomplete="username" autocapitalize="none" required value="${esc(ls.get('studio.email')||'')}"></div><div class="fld"><label for="lpass">Password</label><input id="lpass" name="password" type="password" autocomplete="current-password" required></div><p class="lerr" id="lerr">${esc(msg||'')}</p><button class="btn pri" style="width:100%;min-height:46px;justify-content:center" type="submit">Sign in</button></form><p style="margin:12px 0 0"><button class="link" id="forgot" type="button">First time, or forgot your password?</button></p></div>`;
}
function showSetPw(s){
 document.body.classList.add('out');
 V.innerHTML=`<div class="login"><h2>Choose a password</h2><p class="mute" style="font-size:14px;margin:0">For ${esc(s.user.email||'')}. You’ll use it to sign in to Studio.</p><form id="pf" method="post" action="#"><input type="email" autocomplete="username" value="${esc(s.user.email||'')}" hidden><div class="fld"><label for="npass">New password, at least 8 characters</label><input id="npass" type="password" autocomplete="new-password" minlength="8" required></div><p class="lerr" id="perr"></p><button class="btn pri" style="width:100%;min-height:46px;justify-content:center" type="submit">Save password</button></form></div>`;
}
let SETPW=false;
V.addEventListener('click',async e=>{
 if(!e.target.closest('#forgot'))return;const er=$('#lerr');const m=($('#lemail')&&$('#lemail').value.trim())||'';
 if(!m){er.textContent='Type your email above first.';$('#lemail').focus();return}
 ls.set('studio.email',m);er.textContent='Sending…';
 const{error}=await sb.auth.resetPasswordForEmail(m,{redirectTo:location.origin+location.pathname});
 er.textContent=error?(/rate|seconds/i.test(error.message)?'Please wait a minute, then try again.':error.message):'Check your email for a link to choose your password.';
});
async function authFromLink(){
 const hp=new URLSearchParams(location.hash.slice(1));
 const bad='That link has expired. Use “First time, or forgot your password?” for a new one.';
 if(hp.get('error')||hp.get('error_description')){history.replaceState(null,'',location.pathname+location.search);showLogin(/expired|invalid/i.test(hp.get('error_description')||'')?bad:(hp.get('error_description')||'That link didn’t work.').replace(/\+/g,' '));return 'shown'}
 if(!hp.get('access_token')||!hp.get('refresh_token'))return null;
 const type=hp.get('type');history.replaceState(null,'',location.pathname+location.search);
 const{data,error}=await sb.auth.setSession({access_token:hp.get('access_token'),refresh_token:hp.get('refresh_token')});
 if(error||!data.session){showLogin(bad);return 'shown'}
 if(type==='invite'||type==='recovery'){SETPW=true;showSetPw(data.session);return 'shown'}
 return null;
}
V.addEventListener('submit',async e=>{
 if(e.target.id==='pf'){e.preventDefault();const pw=$('#npass').value;const er=$('#perr');er.textContent='';if(pw.length<8){er.textContent='Use at least 8 characters.';return}
  const b=e.target.querySelector('button');b.disabled=true;b.textContent='Saving…';
  const{error}=await sb.auth.updateUser({password:pw});if(error){b.disabled=false;b.textContent='Save password';er.textContent=error.message;return}
  SETPW=false;const{data:ss}=await sb.auth.getSession();if(ss&&ss.session){toast('Password saved');signedIn(ss.session)}else showLogin('Password saved. Sign in with it.');return}
 if(e.target.id!=='lf')return;e.preventDefault();
 const m=$('#lemail').value.trim(),pw=$('#lpass').value;if(!m||!pw)return;ls.set('studio.email',m);
 const er=$('#lerr');er.textContent='';const b=e.target.querySelector('button');b.disabled=true;b.textContent='Signing in…';
 const{data,error}=await sb.auth.signInWithPassword({email:m,password:pw});
 if(error){b.disabled=false;b.textContent='Sign in';er.textContent=/invalid/i.test(error.message)?'Wrong email or password.':/rate|too many/i.test(error.message)?'Too many tries. Wait a few minutes.':!navigator.onLine?'You’re offline. Connect to sign in.':error.message;return}
 if(data&&data.session)signedIn(data.session);
});
async function allowed(app){try{const{data,error}=await sb.rpc('my_apps');if(error||!data)return true;return data[app]!==false}catch(e){return true}}
let REFUSED=false;
function showRefused(email){
 document.body.classList.add('out');
 V.innerHTML=`<div class="login"><h2>Access refused</h2><p class="mute" style="margin:0">Ask your admin for access.</p><p class="mute" style="margin:8px 0 0">Signed in as ${esc(email||'')}</p><button class="btn" id="refout" type="button" style="margin-top:14px;width:100%">Sign out</button></div>`;
 document.getElementById('refout').onclick=async()=>{try{await sb.auth.signOut({scope:'local'})}catch(e){}REFUSED=false;showLogin()};
}
async function signedIn(s){if(AUTHED&&EMAIL===s.user.email)return;
 if(!(await allowed('studio'))){REFUSED=true;AUTHED=false;EMAIL='';try{localStorage.removeItem('studio.cache');localStorage.removeItem('studio.media')}catch(e){}showRefused(s.user.email);return}
 REFUSED=false;AUTHED=true;EMAIL=s.user.email||'';loadLayout();document.body.classList.remove('out');render();await adoptOut();if(OUT.length)await pump();await load();render();routeHash()}
async function signOut(){closeSheet();if(OUT.length)await Promise.race([pump(),new Promise(r=>setTimeout(r,5000))]);keepOut();OUT=[];HELD=false;await alertsOff(true);try{await sb.auth.signOut({scope:'local'})}catch(e){}AUTHED=false;READY=false;NREADY=false;LFAIL='';EMAIL='';NOTES=[];setBadge();applyLayout({});try{localStorage.removeItem('studio.cache');localStorage.removeItem('studio.media')}catch(e){}MEDIA={};D={pieces:[],refs:[],tree:[],prefs:[],rtags:[],posts:[],pplat:[],template:''};index();showLogin()}
function routeHash(){const m=location.hash.match(/^#(piece|ref)\/([0-9a-f-]{36})$/);if(m&&item(m[2]))openItem(m[2],false)}
async function boot(){
 if(!LIVE){
  loadLayout();const saved=ls.get('studio.demo');D=saved&&saved.pieces?saved:JSON.parse(JSON.stringify(window.STUDIO_SEED||D));index();render();routeHash();return;
 }
 const seen=ls.get('studio.layout.'+String(ls.get('studio.email')||'').toLowerCase());if(seen)V.innerHTML=skel(seen.tab);
 const link=await authFromLink();
 let s=null;if(!link){try{const{data}=await sb.auth.getSession();s=data&&data.session}catch(e){}}
 if(link){}else if(s)signedIn(s);else if(ls.get('studio.cache')&&!navigator.onLine){D=ls.get('studio.cache');index();AUTHED=READY=true;render();toast('You’re offline. Showing the last data loaded.')}else showLogin();
 sb.auth.onAuthStateChange((ev,ss)=>{if(!SETPW&&!REFUSED&&ss&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION')&&!AUTHED)setTimeout(()=>signedIn(ss),0)});
 const tick=async()=>{if(document.visibilityState!=='visible'||!AUTHED)return;if(OUT.length)await pump();const ch=await load(true);if(ch||VSTALE)renderQuiet()};
 document.addEventListener('visibilitychange',tick);addEventListener('online',tick);setInterval(tick,60000);
 setInterval(pollOpen,8000);setInterval(()=>{if(HELD&&AUTHED)pump()},15000);
 setInterval(()=>{if(document.visibilityState==='visible'&&AUTHED)loadNotes()},20000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){flushEdits();flushPush()}});
 addEventListener('hashchange',()=>{if(AUTHED)routeHash()});
 if(LIVE&&'serviceWorker' in navigator){
  const had=!!navigator.serviceWorker.controller;let reloaded=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!reloaded){reloaded=true;location.reload()}});
  navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.open&&AUTHED){const m=String(d.open).match(/#(piece|ref)\/([0-9a-f-]{36})/);if(m){loadNotes();if(item(m[2]))openItem(m[2],false)}}});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{REG=reg;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{})})}).catch(()=>{});
 }
}
addEventListener('beforeunload',()=>flushEdits());addEventListener('pagehide',()=>flushEdits());
boot();
}
