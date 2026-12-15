#!/usr/bin/env bash
# 절대 규칙 검사: privacy/, terms/ 수정·삭제 금지 (새로 추가는 허용)
# 사용: scripts/guard.sh <기준 커밋> [대상 커밋, 기본 HEAD]
set -euo pipefail
base="${1:?기준 커밋을 지정하세요}"
head="${2:-HEAD}"

# 빈 저장소 첫 push 등 기준이 없으면 통과
if [ "$base" = "0000000000000000000000000000000000000000" ] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  echo "기준 커밋 없음: 검사 생략"
  exit 0
fi

bad=$(git diff --name-status "$base" "$head" -- privacy/ terms/ | awk '$1 !~ /^A/' || true)
if [ -n "$bad" ]; then
  echo "::error::privacy/ 또는 terms/ 파일이 수정·삭제·이동되었습니다 (금지)."
  echo "$bad"
  exit 1
fi
echo "privacy/, terms/ 변경 없음: 통과"
