#!/usr/bin/env python3
"""콘텐츠 메타데이터 검사. 사용: python3 scripts/check_meta.py (저장소 루트에서)"""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
errors, warns = [], []
def load(p):
    try: return json.loads((root/p).read_text(encoding='utf-8'))
    except Exception as e: errors.append(f'{p}: JSON 읽기 실패 ({e})'); return None
mods = load('data/modules.json'); glos = load('data/glossary.json'); cur = load('data/curriculum/kr-2022.json'); ko = load('i18n/ko.json')
if mods is None or glos is None or cur is None or ko is None:
    print('\n'.join(errors)); sys.exit(1)
TYPES={'lab','article','thinking','track'}; LEVELS={'intro','basic','advanced','expert'}
STATUS={'live','draft','planned'}; AUD={'student','teacher','general'}; AXES={'mechanism','consumer','thinking'}
REQ=['id','type','path','status','title','level','tracks','grade_band','curriculum_codes','concepts','duration_min','audience','video','sns_axis','affiliate']
bands=set(cur['grade_bands']); codes={s.get('code') for s in cur.get('standards',[])}
seen=set()
for m in mods['modules']:
    mid=m.get('id','?')
    for k in REQ:
        if k not in m: errors.append(f'{mid}: 필드 없음 {k}')
    if mid in seen: errors.append(f'{mid}: id 중복')
    seen.add(mid)
    if m.get('type') not in TYPES: errors.append(f'{mid}: type 값 오류')
    if m.get('level') not in LEVELS: errors.append(f'{mid}: level 값 오류')
    if m.get('status') not in STATUS: errors.append(f'{mid}: status 값 오류')
    if m.get('sns_axis') not in AXES: errors.append(f'{mid}: sns_axis 값 오류')
    if not set(m.get('audience',[]))<=AUD: errors.append(f'{mid}: audience 값 오류')
    if not set(m.get('grade_band',[]))<=bands: errors.append(f'{mid}: grade_band 값 오류')
    for c in m.get('curriculum_codes',[]):
        if c not in codes: errors.append(f'{mid}: 교육과정 파일에 없는 코드 {c}')
    if 'ko' not in m.get('title',{}): errors.append(f'{mid}: 한국어 제목 없음')
    # 절대 규칙: 실험·학생 대상 콘텐츠에 제휴 링크 금지
    if m.get('affiliate') and (m.get('type')=='lab' or 'student' in m.get('audience',[])):
        errors.append(f'{mid}: 실험 또는 학생 대상 콘텐츠에 affiliate=true (금지)')
    for c in m.get('concepts',[]):
        if c not in glos['terms']: warns.append(f'{mid}: 용어집에 없는 개념 태그 {c}')
    if m.get('status')=='live':
        p=m.get('path','').split('#')[0].strip('/')
        f=root/p/'index.html' if p else root/'index.html'
        if not f.exists(): errors.append(f'{mid}: 페이지 파일 없음 {f.relative_to(root)}')
        if not m.get('video',{}).get('ko'): warns.append(f'{mid}: 한국어 영상 미연결')
for w in warns: print('경고:', w)
for e in errors: print('오류:', e)
print(f'모듈 {len(mods["modules"])}개, 오류 {len(errors)}개, 경고 {len(warns)}개')
sys.exit(1 if errors else 0)
