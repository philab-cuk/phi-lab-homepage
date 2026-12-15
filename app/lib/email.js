// 이메일 비교·저장 규칙: 앞뒤 공백 제거 + 소문자.
// 로그인 이메일(JWT email)과 redeem_invite 의 비교 규칙(lower)에 맞춘다.
export function normalizeEmail(raw) {
  if (typeof raw !== 'string') return ''
  return raw.trim().toLowerCase()
}
