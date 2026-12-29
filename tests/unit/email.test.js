import { describe, it, expect } from 'vitest'
import { normalizeEmail } from '../../app/lib/email.js'

// U3-email — 이메일 정규화 (앞뒤 공백 제거 + 소문자).
// 로그인 이메일(JWT email)·redeem_invite(lower) 비교 규칙과 같아야 한다.
describe('normalizeEmail', () => {
  it('U3-email-1: 앞뒤 공백을 지우고 소문자로 바꾼다', () => {
    expect(normalizeEmail(' Hong@Gmail.COM ')).toBe('hong@gmail.com')
  })

  it('U3-email-2: 이미 정규화된 값은 그대로 둔다', () => {
    expect(normalizeEmail('hong@gmail.com')).toBe('hong@gmail.com')
  })

  it('U3-email-3: 빈 문자열과 공백만 있는 값은 빈 문자열', () => {
    expect(normalizeEmail('')).toBe('')
    expect(normalizeEmail('   ')).toBe('')
  })

  it('U3-email-4: null·undefined 는 빈 문자열', () => {
    expect(normalizeEmail(null)).toBe('')
    expect(normalizeEmail(undefined)).toBe('')
  })
})
