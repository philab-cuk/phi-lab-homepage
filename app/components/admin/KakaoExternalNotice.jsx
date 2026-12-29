// 카카오톡 인앱 브라우저에서 기본 브라우저로 넘기는 동안 보여 주는 안내 화면.
// 수락(AdminAccept)·로그인(AdminLogin) 두 페이지에서 같은 모양으로 쓴다.
export default function KakaoExternalNotice({ externalUrl }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>기본 브라우저에서 여는 중입니다</h1>
        <p style={{ color: '#555', marginBottom: '1rem' }}>
          카카오톡 안에서는 구글 로그인을 할 수 없어 기본 브라우저(크롬·사파리)로 이동합니다.
        </p>
        <a
          href={externalUrl}
          style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#222', color: '#fff', textDecoration: 'none' }}
        >
          다시 시도
        </a>
        <p style={{ fontSize: '0.8rem', color: '#888', marginTop: '0.75rem' }}>
          열리지 않으면 카카오톡 화면의 메뉴(⋮ 또는 ···)에서 &apos;다른 브라우저로 열기&apos;를 선택해 주세요.
        </p>
      </div>
    </div>
  )
}
