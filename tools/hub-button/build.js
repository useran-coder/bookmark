// node build.js → index.html (설치 페이지) 생성: bookmarklet.src.js 를 javascript: 주소로 바꿔 넣음
const fs=require('fs'), path=require('path');
const src=fs.readFileSync(path.join(__dirname,'bookmarklet.src.js'),'utf8').trim();
const href='javascript:'+encodeURIComponent(src);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const html=`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HUB → 홈 반영 버튼 설치</title>
<style>body{font:15px/1.7 sans-serif;max-width:720px;margin:32px auto;padding:0 18px;color:#1e293b}
h1{font-size:22px}.bm{display:inline-block;padding:10px 18px;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;text-decoration:none;cursor:grab}
ol li{margin:6px 0}code,textarea{font:12px monospace}textarea{width:100%;height:90px}button{padding:6px 12px;border-radius:8px;border:1px solid #94a3b8;background:#f1f5f9;cursor:pointer}
.note{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 14px}</style></head><body>
<h1>HUB → 업무분석도구 홈 반영 버튼</h1>
<p>HUB(hub.dbang.co.kr) 화면에서 이 버튼을 누르면 잔/특근 4일치(오늘~3일 전)와 배차(어제·오늘·이후 평일 2일)를 읽어 <a href="../../">업무분석도구 홈</a>에 반영해요. HUB 는 읽기만 하고 아무것도 바꾸지 않아요.</p>
<p><a class="bm" href="${esc(href)}" onclick="alert('이 버튼은 즐겨찾기 막대로 끌어다 놓아서 쓰는 거예요.');return false;">HUB→홈 반영</a></p>
<h3>설치 (크롬, 1번만)</h3>
<ol>
<li><b>Ctrl+Shift+B</b> 로 즐겨찾기 막대를 켜요.</li>
<li>위 파란 <b>HUB→홈 반영</b> 버튼을 마우스로 끌어서 즐겨찾기 막대에 놓아요.</li>
</ol>
<p>끌어 놓기가 안 되면: 아래 <b>코드 복사</b> → 즐겨찾기 막대 우클릭 → <b>페이지 추가</b> → 이름 «HUB→홈 반영», URL 칸에 붙여넣기 → 저장.</p>
<p><button id="cp">코드 복사</button> <span id="cpm"></span></p>
<textarea id="code" readonly>${esc(href)}</textarea>
<h3>쓰는 법</h3>
<ol>
<li>크롬에서 HUB 에 로그인하고 HUB 화면을 아무거나 열어요.</li>
<li>즐겨찾기 막대의 <b>HUB→홈 반영</b> 을 눌러요.</li>
<li>홈이 새 탭으로 열리고, HUB 화면 오른쪽 아래에 결과가 나와요(30초~1분).</li>
</ol>
<div class="note">처음 누를 때 팝업이 막혔다고 나오면, 주소창 오른쪽 팝업 차단 아이콘에서 hub.dbang.co.kr 를 «항상 허용»으로 바꾸고 다시 누르세요.<br>
다른 PC 와 공유되려면 홈에서 출고매칭 로그인이 되어 있어야 해요(결과에 «다른PC 공유 안 됨»이 나오면 확인).</div>
<script>document.getElementById('cp').onclick=function(){var t=document.getElementById('code');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(function(){document.getElementById('cpm').textContent='복사됨';},function(){document.execCommand('copy');document.getElementById('cpm').textContent='복사됨';});};</script>
</body></html>
`;
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('href length',href.length);
