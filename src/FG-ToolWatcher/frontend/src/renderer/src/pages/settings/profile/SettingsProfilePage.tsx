import { createResource, Show } from 'solid-js'
import { ProfileForm } from '../../../components/profile/ProfileForm'
import { PageTitle } from '../../../components/ui/PageTitle'
import { useI18n } from '../../../i18n'
import { getServices } from '../../../services'
import type { User } from '@shared/domain'

/** Settings › Profile: same form as the onboarding screen. */
export function SettingsProfilePage() {
  const { t } = useI18n()
  const services = getServices()
  const [user, { mutate }] = createResource<User>(() => services.profile.get())

  const save = async (next: User) => {
    const saved = await services.profile.save(next)
    mutate(saved)
  }

  return (
    <div class="mx-auto flex w-full max-w-[800px] flex-col gap-5 pb-10">
      <div>
        <PageTitle>{t('page_settings.profile.title')}</PageTitle>
        <p class="mt-1 text-[13px] text-text-dim">{t('page_settings.profile.subtitle')}</p>
      </div>

      <Show when={user()} fallback={<div class="h-40 animate-pulse rounded-xl border border-white/10 bg-surface-panel" />}>
        {(currentUser) => (
          <section class="rounded-xl border border-white/10 bg-surface-panel p-5 xl:p-7">
        <ProfileForm
          initial={currentUser()}
          firstNameKey="subpage_settings_profile_firstname.title"
          lastNameKey="subpage_settings_profile_lastname.title"
          mailKey="subpage_settings_profile_email.title"
          onSave={save}
        />
          </section>
        )}
      </Show>
    </div>
  )
}
