import { describe, it, expect } from 'vitest'
import { isKakaoInApp, kakaoExternalOpenUrl } from '../../app/lib/kakaoInApp.js'

// U3-kakao — 카카오톡 인앱 브라우저 판별 + 기본 브라우저로 여는 주소.
// 카카오톡만 다룬다(사용자 결정 2026-12-15).

const UA = {
  kakaoAndroid: 'Mozilla/5.0 (Linux; Android 14; SM-S918N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36;KAKAOTALK 2610420',
  kakaoIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.9.0',
  desktopChrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  desktopSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
  androidChrome: 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  iosSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  samsungInternet: 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36',
}

describe('isKakaoInApp', () => {
  it('U3-kakao-1: 안드로이드 카카오톡', () => {
    expect(isKakaoInApp(UA.kakaoAndroid)).toBe(true)
  })

  it('U3-kakao-2: iOS 카카오톡', () => {
    expect(isKakaoInApp(UA.kakaoIos)).toBe(true)
  })

  it.each([
    ['데스크톱 크롬', UA.desktopChrome],
    ['데스크톱 사파리', UA.desktopSafari],
    ['엣지', UA.edge],
    ['안드로이드 크롬', UA.androidChrome],
    ['iOS 사파리', UA.iosSafari],
    ['삼성 인터넷', UA.samsungInternet],
  ])('U3-kakao-3: %s 는 카카오톡이 아니다', (_name, ua) => {
    expect(isKakaoInApp(ua)).toBe(false)
  })

  it('U3-kakao-4: 빈 값·undefined·null 은 false', () => {
    expect(isKakaoInApp('')).toBe(false)
    expect(isKakaoInApp(undefined)).toBe(false)
    expect(isKakaoInApp(null)).toBe(false)
  })
})

describe('kakaoExternalOpenUrl', () => {
  it('U3-kakao-5: 토큰 쿼리를 포함한 주소 전체를 인코딩해 넘긴다', () => {
    expect(kakaoExternalOpenUrl('https://philabcuk.org/admin/accept?token=abc'))
      .toBe('kakaotalk://web/openExternal?url=https%3A%2F%2Fphilabcuk.org%2Fadmin%2Faccept%3Ftoken%3Dabc')
  })
})
