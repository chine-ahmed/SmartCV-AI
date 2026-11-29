import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/shell'
import { auth } from '@/lib/auth'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/connexion/')
  if (!session.user.emailVerified) redirect('/inscription/?verification=pending')
  return <DashboardShell>{children}</DashboardShell>
}
