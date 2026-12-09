import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/authApi.js'
import { getSession, subscribeSession } from '../api/session.js'
import AuthContext from './authContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession()?.user ?? null)

  useEffect(() => subscribeSession((session) => setUser(session?.user ?? null)), [])

  // Data akun di sesi bisa usang, misalnya email diverifikasi di perangkat
  // lain. Dimuat ulang sekali saat aplikasi dibuka.
  useEffect(() => {
    if (getSession()) authApi.refreshUser().catch(() => {})
  }, [])

  const logout = useCallback(() => authApi.logout(), [])

  const value = useMemo(() => {
    const role = user?.role
    return {
      user,
      isAuthenticated: Boolean(user),
      isAdmin: role === 'admin',
      // Backend yang memutuskan: needs_verification hanya true bila email
      // belum terverifikasi dan verifikasi diwajibkan (REQUIRE_EMAIL_VERIFICATION).
      // email_verified saja tidak cukup, karena di development verifikasi
      // tidak wajib dan akun baru tetap boleh berkomentar.
      needsVerification: user?.needs_verification === true,
      canWrite: role === 'admin' || role === 'author',
      login: authApi.login,
      register: authApi.register,
      refreshUser: authApi.refreshUser,
      logout,
    }
  }, [user, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
