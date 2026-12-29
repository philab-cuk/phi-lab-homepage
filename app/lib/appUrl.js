// 사이트 안 경로 → 브라우저 절대 주소. 배포 기본 경로(BASE_URL)를 반영한다.
// 초대 링크, 구글 로그인 복귀 주소, 전체 새로고침 이동에 쓴다.
// (정적 파일 경로는 import.meta.env.BASE_URL + 파일명 을 그대로 쓴다 — 하는 일이 다름)
export function buildAppUrl(origin, base, path) {
  const b = (base || '/').replace(/\/+$/, '')
  const p = path.startsWith('/') ? path : `/${path}`
  return `${origin}${b}${p}`
}

export function appUrl(path) {
  return buildAppUrl(window.location.origin, import.meta.env.BASE_URL, path)
}
