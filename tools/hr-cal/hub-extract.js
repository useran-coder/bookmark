/* HUB 근태 달력 → 홈 «업무 달력» 근태 층 추출기 (2026-12-21)
   HUB 근태 달력 화면(hub.dbang.co.kr/hr/calendar?view=month&y=&m=)에서 실행하면
   {month:'YYYY-MM', days:[{date,n,c:{종류:수},w:['이름 · 종류'],ppl:[{k,nm,r,dp,w}]}]} 를 돌려줍니다.
   ppl(전체 이름)은 FROM~TO 범위의 날짜만 채웁니다(달력 칸은 4명까지만 보여 주므로 하루 화면을 따로 읽음).
   예약 작업 «HUB 근태 자동 반영» 프롬프트에도 같은 내용이 들어 있습니다. 고치면 양쪽 다 고칠 것. */
window.__hrCalExtract = async function (FROM, TO) {
  var days = [];
  document.querySelectorAll('a.cal-day').forEach(function (a) {
    var lb = a.getAttribute('aria-label') || '';
    var d = (lb.match(/\d{4}-\d\d-\d\d/) || [])[0]; if (!d) return;
    var n = +(lb.match(/·\s*(\d+)\s*건/) || [])[1] || 0, c = {};
    a.querySelectorAll('.cal-counts > span').forEach(function (s) {
      var num = s.querySelector('.num'), k = s.textContent.replace(/\d+/g, '').trim();
      if (k) c[k] = +(num && num.textContent) || 0;
    });
    var w = []; a.querySelectorAll('.cal-ev > span').forEach(function (s) { var t = s.textContent.trim(); if (t) w.push(t); });
    days.push({ date: d, n: n, c: c, w: w, ppl: [] });
  });
  var ym = document.body.innerText.match(/(\d{4})\.(\d{1,2})/) || [];
  var month = ym[1] ? ym[1] + '-' + ('0' + ym[2]).slice(-2) : '';
  async function one(x) {
    try {
      var t = await (await fetch('/hr/calendar?view=month&d=' + x.date, { credentials: 'include' })).text();
      var i = t.indexOf('id="calDay"'); if (i < 0) return;
      var doc = new DOMParser().parseFromString('<div ' + t.slice(i, i + 120000), 'text/html'), out = [];
      doc.querySelectorAll('.cal-row').forEach(function (row) {
        var who = row.querySelector('.cal-row-who'), a = who && who.querySelector('a');
        var sp = who ? [].map.call(who.querySelectorAll('span.small'), function (e) { return e.textContent.trim(); }) : [];
        out.push({
          k: ((row.querySelector('.cal-row-kind') || {}).textContent || '').trim(),
          nm: a ? a.textContent.trim() : (who ? who.textContent.trim().split(' ')[0] : ''),
          r: sp[0] || '', dp: (sp[1] || '').replace(/^·\s*/, ''),
          w: ((row.querySelector('.cal-row-when') || {}).textContent || '').trim()
        });
      });
      if (out.length) x.ppl = out;
    } catch (e) { }
  }
  var todo = days.filter(function (x) { return x.n && (!FROM || x.date >= FROM) && (!TO || x.date <= TO); });
  for (var i = 0; i < todo.length; i += 4) await Promise.all(todo.slice(i, i + 4).map(one));
  return { month: month, days: days };
};
