#!/usr/bin/env python3
"""콘텐츠 메타데이터 검사. 사용: python3 scripts/check_meta.py"""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
errors, warns = [], []
def load(p):
    try: return json.loads((root/p).read_text(encoding='utf-8'))
    except Exception as e: errors.append(f'{p}: JSON 읽기 실패 ({e})'); return None
exps = load('data/experiments.json'); cons = load('data/contents.json'); trks = load('data/tracks.json')
glos = load('data/glossary.json'); kr = load('data/curriculum/kr-2022.json'); load('i18n/ko.json')
for c in sorted((root/'data/curriculum').glob('*.json')): load(f'data/curriculum/{c.name}')
if None in (exps, cons, trks, glos, kr):
    print('\n'.join('오류: '+e for e in errors)); sys.exit(1)
LEVELS={'intro','basic','advanced','expert'}; STATUS={'live','draft','planned'}
AUD={'student','teacher','general'}; AXES={'mechanism','consumer','thinking',None}
REQ=['id','type','path','status','title','level','tracks','grade_band','curriculum_codes','concepts','duration_min','audience','video','affiliate']
bands=set(kr['grade_bands']); codes={s.get('code') for s in kr.get('standards',[])}
ids=set()
def check(m, allowed_types):
    mid=m.get('id','?')
    for k in REQ:
        if k not in m: errors.append(f'{mid}: 필드 없음 {k}')
    if mid in ids: errors.append(f'{mid}: id 중복')
    ids.add(mid)
    if m.get('type') not in allowed_types: errors.append(f'{mid}: type 값 오류 ({m.get("type")})')
    if m.get('level') not in LEVELS: errors.append(f'{mid}: level 값 오류')
    if m.get('status') not in STATUS: errors.append(f'{mid}: status 값 오류')
    if m.get('sns_axis') not in AXES: errors.append(f'{mid}: sns_axis 값 오류')
    if not set(m.get('audience',[]))<=AUD: errors.append(f'{mid}: audience 값 오류')
    if not set(m.get('grade_band',[]))<=bands: errors.append(f'{mid}: grade_band 값 오류')
    for c in m.get('curriculum_codes',[]):
        if c not in codes: errors.append(f'{mid}: 교육과정 파일에 없는 코드 {c}')
    if 'ko' not in m.get('title',{}): errors.append(f'{mid}: 한국어 제목 없음')
    if m.get('affiliate') and (m.get('type') in ('lab','studio') or 'student' in m.get('audience',[])):
        errors.append(f'{mid}: 실험·스튜디오·학생 대상 콘텐츠에 affiliate=true (금지)')
    for c in m.get('concepts',[]):
        if c not in glos['terms']: warns.append(f'{mid}: 용어집에 없는 개념 태그 {c}')
    if m.get('status')=='live':
        p=m.get('path','').split('#')[0].strip('/')
        f=(root/p/'index.html') if p else root/'index.html'
        if not f.exists(): errors.append(f'{mid}: 페이지 파일 없음 {f.relative_to(root)}')
        if not m.get('video',{}).get('ko'): warns.append(f'{mid}: 한국어 영상 미연결')
for m in exps['experiments']: check(m, {'lab'})
for m in cons['contents']: check(m, {'article','thinking','studio'})
tids=set()
for t in trks['tracks']:
    tid=t.get('id','?')
    if tid in tids: errors.append(f'트랙 {tid}: id 중복')
    tids.add(tid)
    if t.get('level') not in LEVELS: errors.append(f'트랙 {tid}: level 값 오류')
    for mid in t.get('modules',[]):
        if mid not in ids: errors.append(f'트랙 {tid}: 없는 모듈 {mid}')
for m in exps['experiments']+cons['contents']:
    for tid in m.get('tracks',[]):
        if tid not in tids: errors.append(f'{m["id"]}: 없는 트랙 {tid}')
for w in warns: print('경고:', w)
for e in errors: print('오류:', e)
print(f'실험 {len(exps["experiments"])}개, 글 {len(cons["contents"])}개, 트랙 {len(trks["tracks"])}개 · 오류 {len(errors)}개, 경고 {len(warns)}개')
sys.exit(1 if errors else 0)
