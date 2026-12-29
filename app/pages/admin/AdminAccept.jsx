import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import { redeemInvite } from '../../lib/authData'
import { appUrl } from '../../lib/appUrl'
import { useKakaoExternalRedirect } from '../../lib/useKakaoExternalRedirect'
import KakaoExternalNotice from '../../components/admin/KakaoExternalNotice'

const ERROR_KO = {
  not_authenticated: '로그인이 필요합니다.',
  invalid_invite: '유효하지 않은 초대입니다.',
  invite_already_used: '이미 사용된 초대입니다.',
  invite_expired: '만료된 초대입니다. 관리자에게 새 초대를 요청하세요.',
  invite_email_mismatch: '초대받은 이메일과 로그인한 계정이 다릅니다. 초대받은 이메일로 로그인하세요.',
}

// 화면 중앙 정렬 셸
function Shell({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>{children}</div>
    </div>
  )
}

export default function AdminAccept() {
  const [params] = useSearchParams()
  // 토큰: URL 쿼리 우선, 없으면 구글 로그인 전에 보관해둔 값(세션 저장소).
  // 구글 OAuth 복귀 시 Supabase 가 #access_token 을 붙이는데, ?token= 쿼리와
  // 충돌하므로 로그인 시점엔 쿼리를 빼고 토큰을 sessionStorage 로 넘긴다.
  const token = params.get('token') || sessionStorage.getItem('pending_invite_token')
  const { isAuthenticated, user, signInWithGoogle, loading, refreshProfile, signOut } = useAuth()
  // 카카오톡 인앱 브라우저 + 로그인 전이면 토큰이 든 현재 주소로 기본 브라우저를 연다 (B2).
  // 이미 로그인된 상태면 구글 로그인 없이 등록할 수 있으므로 넘기지 않는다.
  const kakao = useKakaoExternalRedirect(!loading && !isAuthenticated)
  const [status, setStatus] = useState('idle') // idle | redeeming | success | error
  const [message, setMessage] = useState(null)
  const [result, setResult] = useState(null)

  function startGoogle() {
    if (token) sessionStorage.setItem('pending_invite_token', token)
    const acceptUrl = appUrl('/admin/accept')
    signInWithGoogle(acceptUrl)
  }

  useEffect(() => {
    if (loading || !isAuthenticated || !token || status !== 'idle') return
    setStatus('redeeming')
    redeemInvite(token).then(async ({ data, error }) => {
      sessionStorage.removeItem('pending_invite_token')
      if (error) {
        setStatus('error')
        setMessage(ERROR_KO[error.message] || error.message)
        return
      }
      await refreshProfile()          // B1: 방금 등록된 화이트리스트를 화면 상태에 반영
      setResult(data)
      setStatus('success')            // 반영이 끝난 뒤에 "Admin 으로 이동" 노출
    })
  }, [loading, isAuthenticated, token, status, refreshProfile])

  if (kakao.active) return <KakaoExternalNotice externalUrl={kakao.externalUrl} />

  if (!token) {
    return <Shell><h1 style={{ fontSize: '1.5rem' }}>초대 수락</h1><p style={{ color: '#b00' }}>초대 토큰이 없습니다. 받은 링크를 다시 확인하세요.</p></Shell>
  }

  if (loading) {
    return <Shell><h1 style={{ fontSize: '1.5rem' }}>초대 수락</h1><p>확인 중…</p></Shell>
  }

  // 로그인 전: 구글 로그인 (수락 페이지로 돌아오게)
  if (!isAuthenticated) {
    return (
      <Shell>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>초대 수락</h1>
        <p style={{ color: '#555', marginBottom: '1rem' }}>
          초대받은 이메일의 <strong>구글 계정</strong>으로 로그인하면 자동으로 등록됩니다.
        </p>
        <button
          type="button"
          onClick={startGoogle}
          style={{ width: '100%', padding: '0.6rem 1rem', background: '#fff', color: '#222', border: '1px solid #ccc', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          <span style={{ fontWeight: 'bold', color: '#4285F4' }}>G</span> Google 로 로그인하고 수락
        </button>
      </Shell>
    )
  }

  // 로그인 후
  return (
    <Shell>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>초대 수락</h1>
      <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '1rem' }}>로그인: {user?.email}</p>

      {status === 'redeeming' && <p>등록 중…</p>}

      {status === 'error' && (
        <>
          <div style={{ background: '#fee', border: '1px solid #fcc', color: '#900', padding: '0.6rem 0.8rem', marginBottom: '1rem' }}>{message}</div>
          <button onClick={async () => { await signOut(); window.location.reload() }} style={{ padding: '0.5rem 1rem', cursor: 'pointer', border: '1px solid #ccc', background: '#fff' }}>
            다른 계정으로 로그인
          </button>
        </>
      )}

      {status === 'success' && (
        <>
          <div style={{ background: '#efe', border: '1px solid #cfc', color: '#070', padding: '0.6rem 0.8rem', marginBottom: '1rem' }}>
            등록 완료! 역할: <strong>{result?.role}</strong>
            {result?.already_member && ' (이미 등록된 계정)'}
          </div>
          <Link to="/admin" style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#222', color: '#fff', textDecoration: 'none' }}>
            Admin 으로 이동
          </Link>
        </>
      )}
    </Shell>
  )
}
