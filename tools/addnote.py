#!/usr/bin/env python3
"""새 버전 팝업(upd.js)에 나올 수정 내용 넣기.
   python3 addnote.py <저장소>/notes.json v12 "내용" ["내용" ...]
   같은 버전이 있으면 바꿈. 최근 60개 버전만 남김. 공개 저장소라 고객명·직원 이름·단가는 넣지 말 것."""
import json, os, sys
if len(sys.argv) < 4: sys.exit(__doc__)
f, v, t = sys.argv[1], sys.argv[2], sys.argv[3:]
a = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else []
a = [{'v': v, 't': t}] + [x for x in a if x.get('v') != v]
with open(f, 'w', encoding='utf-8') as w:
    w.write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in a[:60]) + '\n]\n')
print(f, v, len(a[:60]))
