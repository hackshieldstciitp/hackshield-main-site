import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import AdminRegistrationsPanel from '@/components/AdminRegistrationsPanel'
import {
  ADMIN_SESSION_COOKIE,
  BOOTSTRAP_ADMIN_USERNAMES,
  getAuthenticatedAdminFromCookieValue,
  getPendingBootstrapUsernames,
  hasOwnerAccount,
} from '@/server/security/admin-auth'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin — Registrations | HackShield',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminPage() {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  const [hasOwner, user, pendingSetupUsernames] = await Promise.all([
    hasOwnerAccount().catch((err) => {
      console.error('AdminPage hasOwnerAccount failed:', err)
      return false
    }),
    getAuthenticatedAdminFromCookieValue(sessionCookie).catch((err) => {
      console.error('AdminPage getAuthenticatedAdminFromCookieValue failed:', err)
      return null
    }),
    getPendingBootstrapUsernames().catch((err) => {
      console.error('AdminPage getPendingBootstrapUsernames failed:', err)
      return [...BOOTSTRAP_ADMIN_USERNAMES]
    }),
  ])

  return (
    <AdminRegistrationsPanel
      initialHasOwner={hasOwner}
      initialUser={user}
      initialPendingSetupUsernames={pendingSetupUsernames}
    />
  )
}
