import { test, expect } from '@playwright/test'
import { serviceRole, TEST_PASSWORD } from '../helpers/clients.js'

// E2-accept-1 — 처음 로그인한 새 멤버가 초대를 수락한 직후 "Admin 으로 이동"을 누르면
// 새로고침 없이 대시보드가 보여야 한다 (B1: 수락 후 권한 정보가 갱신되지 않던 버그).
// 구글 로그인은 로컬에서 끝까지 진행할 수 없어, 이메일·비밀번호 로그인으로 같은 상태를 만든다.
// 임시 계정·초대는 브라우저 프로젝트마다 따로 만들고, 끝나면 모두 지운다.

let svc
let email
let userId
let token

test.beforeAll(async ({ browserName }) => {
  svc = await serviceRole()
  email = `test-invitee-${browserName}-${Date.now()}@philab.test`

  const { data: created, error: userErr } = await svc.auth.admin.createUser({
    email, password: TEST_PASSWORD, email_confirm: true,
  })
  if (userErr) throw userErr
  userId = created.user.id

  const { data: invite, error: invErr } = await svc.from('invites')
    .insert({ intended_email: email, role: 'researcher' })
    .select('token').single()
  if (invErr) throw invErr
  token = invite.token
})

test.afterAll(async () => {
  if (!svc) return
  if (token) await svc.from('invites').delete().eq('token', token)
  if (email) await svc.from('admin_users').delete().eq('email', email)
  if (userId) await svc.auth.admin.deleteUser(userId)
})

test('E2-accept-1: 초대 수락 직후 Admin 으로 이동하면 새로고침 없이 대시보드가 보인다', async ({ page }) => {
  await page.goto('/admin/login')
  await page.locator('input[type=email]').fill(email)
  await page.locator('input[type=password]').fill(TEST_PASSWORD)
  await page.getByRole('button', { name: '로그인', exact: true }).click()

  // 전제: 아직 화이트리스트 밖
  await expect(page.getByRole('heading', { name: '접근 권한 없음' })).toBeVisible({ timeout: 15000 })

  await page.goto(`/admin/accept?token=${token}`)
  await expect(page.getByText('등록 완료!')).toBeVisible({ timeout: 15000 })

  await page.getByRole('link', { name: 'Admin 으로 이동' }).click()

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 15000 })
  await expect(page.getByRole('heading', { name: '접근 권한 없음' })).toHaveCount(0)
})
