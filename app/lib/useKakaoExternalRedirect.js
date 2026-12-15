import { useEffect } from 'react'
import { isKakaoInApp, kakaoExternalOpenUrl } from './kakaoInApp'

// 카카오톡 인앱 브라우저이고 enabled 이면, 지금 주소(토큰 쿼리 포함) 그대로 기본 브라우저로 넘긴다.
// active=true 인 동안 화면은 KakaoExternalNotice 를 보여 준다.
export function useKakaoExternalRedirect(enabled) {
  const isKakao = typeof navigator !== 'undefined' && isKakaoInApp(navigator.userAgent)
  const active = isKakao && !!enabled
  const externalUrl = active ? kakaoExternalOpenUrl(window.location.href) : null

  useEffect(() => {
    if (externalUrl) window.location.href = externalUrl
  }, [externalUrl])

  return { active, externalUrl }
}
