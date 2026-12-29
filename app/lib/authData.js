import { supabase } from './supabase'

// 인증·초대 흐름의 데이터 접근. 반환값은 supabase 응답 { data, error } 그대로.

// 화이트리스트 프로필. 화이트리스트 밖이면 data=null (RLS self read 로 0행).
export function fetchAdminProfile(email) {
  return supabase
    .from('admin_users')
    .select('email, role, display_name')
    .eq('email', email)
    .maybeSingle()
}

// 초대 수락. 오류 메시지는 DB 함수가 정한 코드
// (not_authenticated / invalid_invite / invite_already_used / invite_expired / invite_email_mismatch).
export function redeemInvite(token) {
  return supabase.rpc('redeem_invite', { invite_token: token })
}
