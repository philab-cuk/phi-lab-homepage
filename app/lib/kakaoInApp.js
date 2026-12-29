// 카카오톡 인앱 브라우저 판별 + 기본 브라우저로 여는 주소.
// 카카오톡만 다룬다(사용자 결정 2026-12-15). 다른 앱은 판별하지 않는다.
const KAKAO_UA = /KAKAOTALK/i

export function isKakaoInApp(userAgent) {
  return typeof userAgent === 'string' && KAKAO_UA.test(userAgent)
}

// 카카오톡 공식 스킴. 안드로이드·iOS 모두 기본 브라우저(크롬·사파리)로 연다.
export function kakaoExternalOpenUrl(url) {
  return `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`
}
