/* 새 버전 알림 팝업 — 모든 도구 공통 (2027-01-01)
   · 새 버전이 나와도 저절로 새로고침하지 않음. 팝업에서 «지금 업데이트 / 나중에»를 사용자가 고름
   · 수정 내용 = 각 저장소 notes.json([{v,t:[…]}], 새 버전이 맨 앞). 빠진 버전은 GitHub 커밋 제목으로 채움
   · «나중에» = 1시간 뒤 다시 물음. 입력 중이면 손을 멈춘 뒤(3초) 띄움. 다른 화면 안(iframe)에서는 안 띄움
   쓰는 법 : dbfUpd({ver:'v12', from:'v11', repo:'cost', path:'index.html', notes:'notes.json', note:'안내 한 줄', go:function(){…}})
            홈페이지처럼 버전 번호가 없으면 since:날짜(ms) → 그 뒤 커밋 제목
   notes.json 에 넣기 : python3 bookmark/tools/addnote.py <저장소>/notes.json v12 "내용" "내용" (공개 저장소라 고객명·직원 이름·단가 넣지 말 것) */
(function(){
'use strict';
if(window.dbfUpd)return;
var OWNER='useran-coder', LATER_MS=3600000, IDLE_MS=3000, MAXN=12;
var last=0, cur=null, until=0, tm=0, host=null, busy=false;
['pointerdown','keydown','input','wheel','touchstart'].forEach(function(ev){ window.addEventListener(ev,function(){ last=Date.now(); },{capture:true,passive:true}); });
function esc(x){ return String(x==null?'':x).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
/* 'v2447' · 'od-v91' · 'v139.10' → [2447] · [91] · [139,10] */
function num(v){ var m=String(v||'').match(/\d+(?:\.\d+)*/); return m?m[0].split('.').map(Number):[0]; }
function cmp(a,b){ a=num(a); b=num(b); for(var i=0;i<Math.max(a.length,b.length);i++){ var d=(a[i]||0)-(b[i]||0); if(d)return d<0?-1:1; } return 0; }
function getJson(u,ms){ var c=window.AbortController?new AbortController():null, t=c&&setTimeout(function(){ c.abort(); },ms||7000);
  return fetch(u,{cache:'no-store',signal:c?c.signal:undefined}).then(function(r){ if(!r.ok)throw 0; return r.json(); }).then(function(j){ clearTimeout(t); return j; },function(e){ clearTimeout(t); throw e; }); }
/* 커밋 제목에서 버전과 내용 */
function parse(msg){
  var L=String(msg||'').split(/\r?\n/), h=L[0].trim(); if(/^Merge /.test(h))return null;
  var m=h.match(/(?:[a-z]+-)?v(\d+(?:\.\d+)*)/i), ver=m?m[0]:'', t=h;
  if(m)t=h.slice(0,m.index).length<=24?h.slice(m.index+m[0].length).replace(/^\s*배포/,'').replace(/^[\s:·—–-]+/,''):h;
  t=t.replace(/\s*\(#\d+\)\s*$/,'').trim();
  var b=L.slice(1).filter(function(x){ return /^\s*[-*·] /.test(x); }).map(function(x){ return x.replace(/^\s*[-*·] +/,'').trim(); });
  return {v:ver,t:(t?[t]:[]).concat(b)}; }
function commits(o){
  var k='dbfUpdC|'+o.repo+'|'+(o.path||'index.html'), c=null; try{ c=JSON.parse(localStorage.getItem(k)||'null'); }catch(_e){}
  if(c&&Date.now()-c.at<300000&&(!o.ver||c.ver===o.ver)&&o.ver)return Promise.resolve(c.list);
  return getJson('https://api.github.com/repos/'+OWNER+'/'+o.repo+'/commits?path='+encodeURIComponent(o.path||'index.html')+'&per_page=40').then(function(a){
    var list=(a||[]).map(function(x){ var p=parse(x.commit&&x.commit.message); if(p)p.d=Date.parse(((x.commit||{}).committer||{}).date)||0; return p; }).filter(Boolean);
    try{ localStorage.setItem(k,JSON.stringify({at:Date.now(),ver:o.ver||'',list:list})); }catch(_e){}
    return list; }); }
/* → {list:[{v,t}], ok} */
function notes(o){
  if(o.since)return commits(o).then(function(L){ return {ok:true,list:L.filter(function(x){ return x.d>o.since; }).map(function(x){ return {v:'',t:x.t}; })}; },function(){ return {ok:false,list:[]}; });
  var inR=function(x){ return x&&x.v&&cmp(x.v,o.from)>0&&cmp(x.v,o.ver)<=0&&Array.isArray(x.t)&&x.t.length; };
  return (o.notes===false?Promise.resolve([]):getJson(location.origin+'/'+o.repo+'/'+(o.notes||'notes.json')+'?_='+Date.now())).catch(function(){ return []; }).then(function(N){
    N=(Array.isArray(N)?N:N&&Array.isArray(N.n)?N.n:[]).filter(inR);   /* {n:[…]} = 발주 프로그램 ver.json */
    var a=num(o.from), b=num(o.ver), full=false;
    if(a.length===1&&b.length===1){ full=true; for(var i=Math.max(a[0]+1,b[0]-60);i<=b[0];i++)if(!N.some(function(x){ return num(x.v)[0]===i; })){ full=false; break; } }
    if(full)return {ok:true,list:N};
    return commits(o).then(function(C){ C=C.filter(function(x){ return inR(x)&&!N.some(function(n){ return cmp(n.v,x.v)===0; }); }); return {ok:true,list:N.concat(C)}; },function(){ return {ok:!!N.length,list:N}; })
      .then(function(r){ r.list.sort(function(x,y){ return cmp(y.v,x.v); }); return r; }); }); }
function rows(r,max){ var A=[], seen={}; r.list.forEach(function(x){ x.t.forEach(function(t){ t=String(t).trim(); if(!t||seen[t])return; seen[t]=1; A.push('<li>'+(x.v?'<b>'+esc(x.v)+'</b> ':'')+esc(t.length>170?t.slice(0,168)+'…':t)+'</li>'); }); });
  max=max||MAXN; return A.slice(0,max).join('')+(A.length>max?'<li class="m">외 '+(A.length-max)+'건</li>':''); }
function close(){ if(host){ host.remove(); host=null; } }
function later(){ close(); until=Date.now()+LATER_MS; arm(); }
function draw(o,r){
  close(); host=document.createElement('div'); host.id='dbfUpdPop'; var sh=host.attachShadow({mode:'open'}), li=rows(r);
  sh.innerHTML='<style>dialog{box-sizing:border-box;width:400px;max-width:92vw;max-height:88vh;overflow:auto;padding:24px 24px 18px;border:0;border-radius:14px;background:#fff;color:#0f172a;color-scheme:light;box-shadow:0 18px 50px #0f172a40;text-align:center;margin:auto;font-family:"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",sans-serif;line-height:1.5;letter-spacing:normal;word-break:keep-all;overflow-wrap:anywhere}dialog::backdrop{background:rgba(15,23,42,.35)}'
    +'h2{margin:6px 0 0;font-size:17px;font-weight:800}.v{margin-top:3px;font-size:13px;color:#5b6679}.v b{color:#2348a8}h3{margin:14px 0 6px;font-size:13px;font-weight:700;text-align:left;color:#334155}'
    +'ul{margin:0;padding:11px 12px 11px 28px;max-height:38vh;overflow:auto;background:#f3f5fa;border-radius:8px;text-align:left;font-size:13.5px;line-height:1.6}li b{color:#2348a8;font-size:12px;font-weight:700}li.m{color:#5b6679;list-style:none}.n{margin-top:10px;font-size:12.5px;color:#9a3412}.e{margin-top:14px;font-size:13px;color:#5b6679}'
    +'.b{display:flex;gap:8px;margin-top:16px}button{flex:1;padding:11px 0;border-radius:8px;font:700 14px "Malgun Gothic","맑은 고딕",sans-serif;cursor:pointer;background:#fff;border:1px solid #cbd5e1;color:#334155}button:hover{background:#f1f5f9}button.g{background:#1e2f56;border-color:#1e2f56;color:#fff}button.g:hover{background:#2b4175}button:disabled{opacity:.6;cursor:default}button:focus-visible{outline:2px solid #3b82f6;outline-offset:2px}.h{margin-top:9px;font-size:12px;color:#64748b}</style>'
    +'<dialog aria-labelledby="t"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1e2f56" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7"/></svg>'
    +'<h2 id="t">'+esc(o.title||'새 버전 있음')+'</h2>'+(o.ver?'<div class="v"><b>'+esc(o.ver)+'</b> · 지금 화면 '+esc(o.from)+'</div>':'')
    +(li?'<h3>수정 내용</h3><ul tabindex="0">'+li+'</ul>':'<div class="e">수정 내용을 받지 못함</div>')
    +(o.note?'<div class="n">'+esc(o.note)+'</div>':'')
    +'<div class="b"><button type="button" data-k="x">나중에</button><button type="button" class="g" data-k="go">지금 업데이트</button></div><div class="h">«나중에»는 1시간 뒤 다시 물음</div></dialog>';
  var d=sh.querySelector('dialog');
  d.addEventListener('cancel',function(e){ e.preventDefault(); later(); });
  d.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('button'); if(!b)return;
    if(b.getAttribute('data-k')==='x'){ later(); return; }
    b.disabled=true; b.textContent='업데이트 중…'; try{ (o.go||function(){ location.reload(); })(); }catch(_e){ location.reload(); }
    setTimeout(function(){ if(host&&b.isConnected){ b.disabled=false; b.textContent='지금 업데이트'; } },15000); });
  document.body.appendChild(host); d.showModal(); sh.querySelector('.g').focus(); }
function step(){
  if(!cur||host||busy||document.hidden||Date.now()<until||Date.now()-last<IDLE_MS||!document.body||document.querySelector('dialog[open]'))return;
  var o=cur; busy=true;
  notes(o).then(function(r){ busy=false; if(cur!==o)return;
    if(o.since&&r.ok&&!r.list.length){ cur=null; stop(); return; }   /* 이 화면 파일은 안 바뀜 */
    if(Date.now()-last<IDLE_MS||document.hidden)return;              /* 받는 사이 다시 입력 → 다음 차례에 */
    draw(o,r); stop(); },function(){ busy=false; }); }
function stop(){ clearInterval(tm); tm=0; }
function arm(){ if(!tm)tm=setInterval(step,1000); }
window.dbfUpd=function(o){ try{ if(window.top!==window)return; }catch(_e){ return; }
  if(!o||!o.repo)return; if(cur&&!o.since&&cmp(cur.ver,o.ver)===0&&!o.force)return;
  cur=o; if(o.force)until=0; if(host)close(); arm(); };
window.dbfUpdNotes=function(o){ return notes(o).then(function(r){ return rows(r,o.max); }); };
window.dbfUpd._={num:num,cmp:cmp,parse:parse,set:function(l,i){ LATER_MS=l; IDLE_MS=i; }};
})();
