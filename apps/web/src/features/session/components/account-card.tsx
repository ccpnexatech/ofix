import type { MeResponse } from '@ofix/shared'
import type { Text } from '@/design/text'
import { Avatar } from '@/shared/ui/avatar'
import { Icon } from '@/shared/ui/icon'

interface Props {
  session: MeResponse
  text: Text
  signOut: () => Promise<void>
}

/** Who is signed in, in which company, and the way out. */
export function AccountCard({ session: { user, branch, company }, text: { t }, signOut }: Props) {
  return (
    <div className="mb-5 border-line border-b pb-5">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-muted text-sm">
            {t(`role.${user.role}`)}, {branch?.name ?? company.name}
          </p>
        </div>
      </div>
      <form action={signOut}>
        <button
          type="submit"
          className="mt-4 flex min-h-11 w-full items-center gap-3 rounded-control bg-soft px-4 font-semibold transition-colors hover:bg-line"
        >
          <Icon name="exit" />
          {t('login.signOut')}
        </button>
      </form>
    </div>
  )
}
