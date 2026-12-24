import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { loadTeam } from '@/features/team/api'
import { NewMemberButton } from '@/features/team/components/member-dialog'
import { TeamList } from '@/features/team/components/team-list'
import { loadBranches } from '@/shared/branches/read'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { PageTitle } from '@/shared/ui/page-title'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('nav.team') }
}

export default async function TeamPage() {
  const { user } = await readSession()
  if (user.role !== 'ADMIN') notFound()
  const [{ data: team }, branches, { t }] = await Promise.all([
    loadTeam(),
    loadBranches(),
    readText(),
  ])
  const active = team.filter(({ isActive }) => isActive).length

  return (
    <>
      <PageTitle title={t('team.count', { n: active })} hint={t('team.hint')}>
        <NewMemberButton branches={branches} />
      </PageTitle>
      <TeamList team={team} branches={branches} myId={user.id} />
    </>
  )
}
