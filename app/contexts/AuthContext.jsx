/* eslint-disable react-refresh/only-export-components -- context 모듈(Provider + useAuth 훅), Fast Refresh 대상 아님 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { fetchAdminProfile } from '../lib/authData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState(null)

  useEffect(() => {
    let cancelled = false

    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      setSession(data.session)
      if (!data.session) setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (!s) {
        setProfile(null)
        setProfileError(null)
        setLoading(false)
      }
    })

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [])

  // 프로필(권한) 조회는 "누구인지"가 바뀔 때만 트리거한다.
  // 탭 재포커스 시 Supabase 가 토큰을 자동 갱신하며 onAuthStateChange 를 쏘는데,
  // 그때 session 객체 '참조'만 바뀌는 것으로 재조회+setLoading(true) 를 돌리면
  // ProtectedRoute 가 loading 중 admin 트리를 통째로 언마운트해(작성 중이던
  // 뉴스/포스트 모달이 닫힘) 초기화된다. 그래서 안정적인 email 문자열에만 의존.
  const userEmail = session?.user?.email ?? null
  useEffect(() => {
    if (!userEmail) return

    let cancelled = false
    setLoading(true)
    setProfileError(null)

    fetchAdminProfile(userEmail)
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) setProfileError(error)
        setProfile(data)
        setLoading(false)
      })

    return () => { cancelled = true }
  }, [userEmail])

  // 초대 수락처럼 "이메일은 그대로인데 화이트리스트가 바뀐" 순간에만 명시적으로 부른다.
  // loading 은 건드리지 않는다 — loading=true 가 되면 ProtectedRoute 가 admin 트리를
  // 언마운트해 작성 중인 창이 닫히는 문제(위 주석)가 재발한다.
  const refreshProfile = useCallback(async () => {
    if (!userEmail) return null
    const { data, error } = await fetchAdminProfile(userEmail)
    if (error) { setProfileError(error); return null }
    setProfileError(null)
    setProfile(data ?? null)
    return data ?? null
  }, [userEmail])

  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password })

  // 구글 로그인. redirectTo 로 로그인 후 돌아올 URL 지정 (기본: 현재 URL).
  // prompt=select_account: 로그아웃 후 재로그인 시 항상 계정 선택 화면 표시
  // (구글 세션 캐시로 바로 통과되는 것 방지).
  const signInWithGoogle = (redirectTo) =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo || window.location.href,
        queryParams: { prompt: 'select_account' },
      },
    })

  const signOut = () => supabase.auth.signOut()

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    role: profile?.role ?? null,
    loading,
    profileError,
    isAuthenticated: !!session,
    isWhitelisted: !!profile,
    isEditor: profile?.role === 'admin' || profile?.role === 'professor',
    signIn,
    signInWithGoogle,
    signOut,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
