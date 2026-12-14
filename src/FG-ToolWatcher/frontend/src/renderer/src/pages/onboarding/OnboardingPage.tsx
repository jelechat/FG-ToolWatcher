import { createResource, Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { MinimalLayout } from '../../components/layout/MinimalLayout'
import { ProfileForm } from '../../components/profile/ProfileForm'
import { LanguageSelector } from '../../components/ui/LanguageSelector'
import { PageTitle } from '../../components/ui/PageTitle'
import { useI18n } from '../../i18n'
import { getServices } from '../../services'
import type { User } from '@shared/domain'

/** First-run screen: collects profile information and application language. */
export function OnboardingPage() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const services = getServices()
  const [user, { mutate }] = createResource<User>(() => services.profile.get())

  const save = async (next: User) => {
    const saved = await services.profile.save(next)
    mutate(saved)
  }

  return (
    <MinimalLayout>
      <div class="mx-auto flex w-full max-w-[760px] flex-col gap-5 py-5">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <PageTitle>{t('page_profile_informations.title')}</PageTitle>
            <p class="mt-1 text-[13px] text-text-dim">{t('page_settings.profile.subtitle')}</p>
          </div>

          <div class="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-surface-panel px-4 py-3 sm:justify-start">
            <span class="text-[12px] font-semibold text-text-dim">{t('page_onboarding.language.label')}</span>
            <LanguageSelector />
          </div>
        </div>

        <Show when={user()} fallback={<div class="h-[420px] animate-pulse rounded-xl border border-white/10 bg-surface-panel" />}>
          {(currentUser) => (
            <section class="rounded-xl border border-white/10 bg-surface-panel p-5 sm:p-7 xl:p-8">
              <ProfileForm
                initial={currentUser()}
                firstNameKey="page_profile_firstname.subtitle"
                lastNameKey="page_profile_lastname.subtitle"
                mailKey="page_profile_mail.subtitle"
                onSave={save}
              />
            </section>
          )}
        </Show>

        <div class="flex justify-center">
          <button
            type="button"
            class="rounded-md px-4 py-2 text-[13px] text-text-dim transition-colors hover:bg-white/5 hover:text-text"
            onClick={() => navigate('/dashboard')}
          >
            {t('page_onboarding.skip.button')}
          </button>
        </div>
      </div>
    </MinimalLayout>
  )
}
