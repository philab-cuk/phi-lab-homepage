import { test, expect } from '@playwright/test'
import { serviceRole, TEST_EMAILS, TEST_PASSWORD } from '../helpers/clients.js'

// E3-member-email-1 — 편집자가 대문자를 섞어 입력한 멤버 이메일이 소문자로 저장되어야 한다
// (B3: 입력값 그대로 저장돼 로그인 이메일과 정확히 일치하지 않던 버그).
// 임시 멤버는 테스트 후 지운다.

test.skip(({ browserName }) => browserName !== 'chromium', '저장 로직 검증 — chromium 만')

const ts = Date.now()
const typedEmail = `Test-Member-Email-${ts}@PhiLab.Test`
const expectedEmail = `test-member-email-${ts}@philab.test`

test.afterEach(async () => {
  const svc = await serviceRole()
  const { data } = await svc.from('members').select('id').ilike('email', expectedEmail)
  for (const row of data || []) await svc.from('members').delete().eq('id', row.id)
})

test('E3-member-email-1: 멤버 이메일을 소문자로 저장한다', async ({ page }) => {
  await page.goto('/admin/login')
  await page.locator('input[type=email]').fill(TEST_EMAILS.admin)
  await page.locator('input[type=password]').fill(TEST_PASSWORD)
  await page.getByRole('button', { name: '로그인', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 15000 })

  await page.goto('/admin/members')
  await page.getByRole('button', { name: '+ 새 멤버' }).click()
  await page.getByLabel('이름 (한글)').fill('test-이메일정규화')
  await page.getByLabel('이름 (영문)').fill('test-email-normalize')
  await page.getByLabel('역할').selectOption({ label: '학부연구생' })
  await page.getByLabel('이메일 (로그인·연결용)').fill(typedEmail)
  await page.getByRole('button', { name: '저장', exact: true }).click()
  await expect(page.getByLabel('이메일 (로그인·연결용)')).toHaveCount(0, { timeout: 15000 })

  const svc = await serviceRole()
  const { data, error } = await svc.from('members').select('id, email').ilike('email', expectedEmail)
  expect(error).toBeNull()
  expect(data).toHaveLength(1)
  expect(data[0].email).toBe(expectedEmail)
})
