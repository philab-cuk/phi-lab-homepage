import { test, expect } from '@playwright/test'
import { kakaoExternalOpenUrl } from '../../app/lib/kakaoInApp.js'

// E5-kakao — 카카오톡 인앱 브라우저에서 수락·로그인 페이지를 열면, 토큰이 든 현재 주소를
// 기본 브라우저로 넘기고 안내 화면을 보여 준다 (B2). 카카오톡이 아니면 화면이 그대로다.
// 브라우저 식별값만 바꿔 흉내 내므로 chromium 에서만 실행한다. DB 데이터를 만들지 않는다.
// kakaotalk:// 이동은 데스크톱 chromium 이 처리하지 못하고(ERR_ABORTED) 페이지는 그대로 남는다.
// 그래서 안내 화면과 링크 주소로 확인한다. 취소된 이동 때문에 page.goto 의 load 대기가
// 끝나지 않으므로, 카카오톡 케이스는 waitUntil: 'commit' 으로 열고 화면 요소를 기다린다.

test.skip(({ browserName }) => browserName !== 'chromium', '식별값 흉내 — chromium 만')

const KAKAO_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36;KAKAOTALK 2610420'
const NOTICE = '기본 브라우저에서 여는 중입니다'

test.describe('카카오톡 식별값', () => {
  test.use({ userAgent: KAKAO_UA })

  test('E5-kakao-1: 수락 페이지는 토큰 포함 주소로 기본 브라우저 열기를 안내한다', async ({ page }) => {
    await page.goto('/admin/accept?token=test-kakao-token', { waitUntil: 'commit' })
    await expect(page.getByText(NOTICE)).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('link', { name: '다시 시도' }))
      .toHaveAttribute('href', kakaoExternalOpenUrl('http://localhost:5173/admin/accept?token=test-kakao-token'))
    await expect(page.getByRole('button', { name: /Google 로 로그인하고 수락/ })).toHaveCount(0)
  })

  test('E5-kakao-2: 로그인 페이지도 같은 안내를 보여 준다', async ({ page }) => {
    await page.goto('/admin/login', { waitUntil: 'commit' })
    await expect(page.getByText(NOTICE)).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('link', { name: '다시 시도' }))
      .toHaveAttribute('href', kakaoExternalOpenUrl('http://localhost:5173/admin/login'))
  })
})

test('E5-kakao-3: 카카오톡이 아니면 기존 수락 화면 그대로', async ({ page }) => {
  await page.goto('/admin/accept?token=test-kakao-token')
  await expect(page.getByRole('button', { name: /Google 로 로그인하고 수락/ })).toBeVisible({ timeout: 15000 })
  await expect(page.getByText(NOTICE)).toHaveCount(0)
})
