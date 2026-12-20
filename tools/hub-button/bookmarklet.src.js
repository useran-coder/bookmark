(async function(){
var HO='https://useran-coder.github.io', HOME=HO+'/bookmark/';
if(location.hostname!=='hub.dbang.co.kr'){ alert('HUB(hub.dbang.co.kr) 화면을 연 상태에서 눌러 주세요.'); return; }
if(window.__dbfHub) return; window.__dbfHub=1;
var box=document.createElement('div');
box.style.cssText='position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#1e293b;color:#fff;font:14px/1.55 sans-serif;padding:12px 16px;border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.35);max-width:380px;white-space:pre-line;cursor:pointer';
box.title='누르면 닫힘'; box.onclick=function(){ box.remove(); };
function say(t){ box.textContent=t; if(!box.isConnected) document.body.appendChild(box); }
function end(t){ say(t); window.__dbfHub=0; }
var W=window.open(HOME+'?hub='+Date.now()+'#hubImport','dbfHubHome');
if(!W){ end('팝업이 막혔어요.\n주소창 오른쪽 팝업 차단 아이콘에서 hub.dbang.co.kr 를 «항상 허용»으로 바꾼 뒤 다시 눌러 주세요.'); return; }
var ready=false, done=null;
addEventListener('message',function(e){ if(e.origin!==HO||e.source!==W) return; var d=e.data||{}; if(d.hubHome==='ready') ready=true; if(d.hubHome==='done') done=d; });
function kd(o){ return new Date(Date.now()+9*36e5+o*864e5).toISOString().slice(0,10); }
function dow(s){ return new Date(s+'T00:00:00Z').getUTCDay(); }
var otD=[0,-1,-2,-3].map(kd), dpD=[kd(-1),kd(0)];
for(var i=1;dpD.length<4&&i<14;i++){ var s=kd(i), w=dow(s); if(w>0&&w<6) dpD.push(s); }
function sleep(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
function isLogin(doc,win){ try{ if(/login|signin|auth/i.test(win.location.pathname)) return true; }catch(e){}
  return !!(doc.querySelector('input[type=password]')); }
async function viaFetch(url){
  var r=await fetch(url,{credentials:'include'});
  if(/login|signin|auth/i.test(new URL(r.url).pathname)) throw new Error('login');
  var doc=new DOMParser().parseFromString(await r.text(),'text/html');
  doc.querySelectorAll('script,style,link,iframe,img,video,audio,object,embed').forEach(function(n){ n.remove(); });
  doc.querySelectorAll('*').forEach(function(n){ [].slice.call(n.attributes).forEach(function(a){ if(/^on/i.test(a.name)) n.removeAttribute(a.name); }); });
  if(doc.querySelector('input[type=password]')) throw new Error('login');
  var dv=document.createElement('div'); dv.style.cssText='position:fixed;left:0;top:0;width:1400px;opacity:0;pointer-events:none;z-index:-1';
  dv.append.apply(dv,[].slice.call(doc.body.childNodes)); document.body.appendChild(dv);
  var t=dv.innerText; dv.remove(); return t; }
async function read(url){
  var f=document.createElement('iframe');
  f.style.cssText='position:fixed;left:0;top:0;width:1400px;height:900px;opacity:0;pointer-events:none;z-index:-1;border:0';
  f.src=url; document.body.appendChild(f);
  var last='', same=0, t0=Date.now(), txt='', ok=false, login=false;
  while(Date.now()-t0<25000){ await sleep(500); var doc=null;
    try{ doc=f.contentDocument; }catch(e){ break; }
    if(!doc||!doc.body||doc.readyState==='loading') continue;
    try{ if(f.contentWindow.location.href==='about:blank') continue; }catch(e){ break; }
    if(isLogin(doc,f.contentWindow)){ login=true; break; }
    ok=true; var t=doc.body.innerText||'';
    if(t&&t===last){ if(++same>=4&&Date.now()-t0>3000){ txt=t; break; } } else { same=0; last=t; } }
  if(!txt) txt=last; f.remove();
  if(login) throw new Error('login');
  if(!ok||!txt) txt=await viaFetch(url);
  return txt; }
var jobs=otD.map(function(d){ return {k:'ot',date:d,url:'/approval/overtime-part/day?date='+d}; })
  .concat(dpD.map(function(d){ return {k:'dp',date:d,url:'/prodlog/dispatch?date='+d}; }));
var res={ot:[],dp:[]}, n=0;
say('HUB 읽는 중… 0/'+jobs.length);
try{
  for(var j=0;j<jobs.length;j+=4){
    await Promise.all(jobs.slice(j,j+4).map(async function(x){ var t=await read(x.url); res[x.k].push({date:x.date,text:t}); say('HUB 읽는 중… '+(++n)+'/'+jobs.length); })); }
}catch(e){ end(e&&e.message==='login'?'HUB 로그인이 필요해요. 로그인한 뒤 다시 눌러 주세요.':'HUB 읽기 실패: '+(e&&e.message||e)); return; }
res.ot.sort(function(a,b){ return a.date<b.date?1:-1; }); res.dp.sort(function(a,b){ return a.date<b.date?-1:1; });
say('홈 열리기 기다리는 중…');
for(var k=0;!ready&&k<90;k++){ if(W.closed){ end('홈 창이 닫혀서 반영을 못 했어요. 다시 눌러 주세요.'); return; } await sleep(500); }
if(!ready){ end('홈 창이 응답하지 않아요. 홈 화면이 알림창으로 멈춰 있지 않은지 보고 다시 눌러 주세요.'); return; }
W.postMessage({hubImport:1,ot:res.ot,dp:res.dp},HO);
say('홈에 반영 중… (최대 1분)');
for(var m=0;!done&&m<180;m++){ await sleep(500); }
if(!done){ end('홈에서 결과가 안 왔어요. 홈 화면을 확인해 주세요.'); return; }
var L=['✅ 홈 반영 끝 (누르면 닫힘)','[잔/특근]'];
(done.ot||[]).forEach(function(o){ L.push(o.date+' '+(o.err?'오류 '+o.err:o.n?o.n+'명'+(o.same?' 변경없음':'')+(o.server===false?' · 다른PC 공유 안 됨':''):'인원 없음')); });
L.push('[배차]');
if(!(done.dp||[]).length) L.push('읽힌 배차 없음');
(done.dp||[]).forEach(function(o){ L.push(o.date+' 기사 '+o.drv+'명 · '+o.n+'곳'+(o.same?' 변경없음':'')); });
if(done.err) L.push('문제: '+done.err);
if((done.ot||[]).some(function(o){ return o.server===false; })) L.push('※ 다른 PC 공유가 안 됐으면 홈의 출고매칭 로그인을 확인하세요.');
end(L.join('\n'));
})();
