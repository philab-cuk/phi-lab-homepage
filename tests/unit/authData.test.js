import { describe, it, expect, beforeEach, vi } from 'vitest'

// U3-auth — 인증·초대 데이터 접근(L2). supabase 모듈을 모킹해 호출 순서·인자와
// 응답을 그대로 돌려주는지만 확인한다 (DB 불필요).

const state = vi.hoisted(() => ({ calls: [], response: null }))

vi.mock('../../app/lib/supabase.js', () => {
  const builder = {
    select: (cols) => { state.calls.push(['select', cols]); return builder },
    eq: (col, val) => { state.calls.push(['eq', col, val]); return builder },
    maybeSingle: () => { state.calls.push(['maybeSingle']); return Promise.resolve(state.response) },
  }
  return {
    supabase: {
      from: (table) => { state.calls.push(['from', table]); return builder },
      rpc: (name, args) => { state.calls.push(['rpc', name, args]); return Promise.resolve(state.response) },
    },
  }
})

const { fetchAdminProfile, redeemInvite } = await import('../../app/lib/authData.js')

beforeEach(() => {
  state.calls = []
  state.response = null
})

describe('fetchAdminProfile', () => {
  it('U3-auth-1: admin_users 를 이메일로 조회하고 응답을 그대로 돌려준다', async () => {
    state.response = { data: { email: 'a@b.c', role: 'researcher', display_name: null }, error: null }
    const res = await fetchAdminProfile('a@b.c')
    expect(state.calls).toEqual([
      ['from', 'admin_users'],
      ['select', 'email, role, display_name'],
      ['eq', 'email', 'a@b.c'],
      ['maybeSingle'],
    ])
    expect(res).toEqual(state.response)
  })

  it('U3-auth-2: 화이트리스트 밖이면 data=null 응답을 그대로 돌려준다', async () => {
    state.response = { data: null, error: null }
    expect(await fetchAdminProfile('x@y.z')).toEqual({ data: null, error: null })
  })
})

describe('redeemInvite', () => {
  it('U3-auth-3: redeem_invite RPC 를 invite_token 인자로 부른다', async () => {
    state.response = { data: { success: true, already_member: false, email: 'a@b.c', role: 'researcher' }, error: null }
    const res = await redeemInvite('tok')
    expect(state.calls).toEqual([['rpc', 'redeem_invite', { invite_token: 'tok' }]])
    expect(res).toEqual(state.response)
  })

  it('U3-auth-4: 오류 응답도 그대로 돌려준다', async () => {
    state.response = { data: null, error: { message: 'invite_expired' } }
    expect(await redeemInvite('tok')).toEqual({ data: null, error: { message: 'invite_expired' } })
  })
})
