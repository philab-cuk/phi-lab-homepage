import { describe, it, expect, afterEach, vi } from 'vitest'
import { buildAppUrl, appUrl } from '../../app/lib/appUrl.js'

// U3-url — 사이트 안 경로 → 브라우저 절대 주소 (배포 기본 경로 BASE_URL 반영).
describe('buildAppUrl', () => {
  it('U3-url-1: 기본 경로 / 에서 쿼리 포함 경로', () => {
    expect(buildAppUrl('https://philabcuk.org', '/', '/admin/accept?token=abc'))
      .toBe('https://philabcuk.org/admin/accept?token=abc')
  })

  it('U3-url-2: 하위 경로 배포(끝 슬래시 있음)', () => {
    expect(buildAppUrl('https://philabcuk.org', '/homepage/', '/admin/accept'))
      .toBe('https://philabcuk.org/homepage/admin/accept')
  })

  it('U3-url-3: 하위 경로 배포(끝 슬래시 없음)', () => {
    expect(buildAppUrl('https://philabcuk.org', '/homepage', '/admin'))
      .toBe('https://philabcuk.org/homepage/admin')
  })

  it('U3-url-4: 슬래시 없이 시작하는 경로', () => {
    expect(buildAppUrl('http://localhost:5173', '/', 'admin/login'))
      .toBe('http://localhost:5173/admin/login')
  })

  it('U3-url-5: 기본 경로 값이 없을 때', () => {
    expect(buildAppUrl('http://localhost:5173', undefined, '/admin'))
      .toBe('http://localhost:5173/admin')
  })
})

describe('appUrl', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('U3-url-6: 현재 origin 과 BASE_URL 로 절대 주소를 만든다', () => {
    expect(import.meta.env.BASE_URL).toBe('/')
    vi.stubGlobal('window', { location: { origin: 'http://localhost:5173' } })
    expect(appUrl('/admin')).toBe('http://localhost:5173/admin')
  })
})
