import { createEffect, createSignal } from 'solid-js'
import { PageTitle } from '../../../components/ui/PageTitle'
import { Toggle } from '../../../components/ui/Toggle'
import { LanguageSelector } from '../../../components/ui/LanguageSelector'
import { Button } from '../../../components/ui/Button'
import { useI18n } from '../../../i18n'
import { useSettings } from '../../../providers/SettingsProvider'
import { useToast } from '../../../providers/ToastProvider'
import type { GeneralSettings } from '@shared/domain'

const DEFAULTS: GeneralSettings = {
  system_launch_on_startup: false,
  system_notify_on_finish: true,
  system_open_on_finish: false,
}

/** Settings › General: language and application behavior preferences. */
export function GeneralPage() {
  const { t } = useI18n()
  const settings = useSettings()
  const { notify } = useToast()

  const [draft, setDraft] = createSignal<GeneralSettings>({ ...DEFAULTS })
  const [dirty, setDirty] = createSignal(false)

  // The draft is seeded once: refreshing the settings (language change, save,
  // ...) must not discard the modifications that are not saved yet.
  let seeded = false
  createEffect(() => {
    const current = settings.settings()
    if (!current || seeded) return
    seeded = true
    setDraft({
      system_launch_on_startup: current.general.system_launch_on_startup,
      system_notify_on_finish: current.general.system_notify_on_finish,
      system_open_on_finish: current.general.system_open_on_finish,
    })
    setDirty(false)
  })

  const update = (key: keyof GeneralSettings, value: boolean) => {
    setDraft((previous) => ({ ...previous, [key]: value }))
    setDirty(true)
  }

  const save = async () => {
    await settings.saveGeneral(draft())
    setDirty(false)
    notify(t('page_settings.saved'))
  }

  return (
    <div class="mx-auto flex w-full max-w-[800px] flex-col gap-5 pb-10">
      <div>
        <PageTitle>{t('page_settings.general.title')}</PageTitle>
        <p class="mt-1 text-[13px] text-text-dim">{t('page_settings.general.subtitle')}</p>
      </div>

      <section class="flex flex-col gap-4 rounded-xl border border-white/10 bg-surface-panel p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 class="font-montserrat-semibold text-[14px] text-text">{t('page_settings.general.language.title')}</h2>
          <p class="mt-1 text-[12px] text-text-dim">{t('page_settings.general.language.subtitle')}</p>
        </div>
        <LanguageSelector />
      </section>

      <div class="flex flex-col gap-3">
        <Toggle
          checked={draft().system_launch_on_startup}
          onChange={(value) => update('system_launch_on_startup', value)}
          label={t('subpage_settings_general_startup.title')}
          description={t('subpage_settings_general_startup.subtitle')}
        />
        <Toggle
          checked={draft().system_notify_on_finish}
          onChange={(value) => update('system_notify_on_finish', value)}
          label={t('subpage_settings_general_notification.title')}
          description={t('subpage_settings_general_notification.subtitle')}
        />
        <Toggle
          checked={draft().system_open_on_finish}
          onChange={(value) => update('system_open_on_finish', value)}
          label={t('subpage_settings_general_open.title')}
          description={t('subpage_settings_general_open.subtitle')}
        />
      </div>

      <div class="flex justify-end pt-1">
        <Button
          variant="primary"
          size="md"
          disabled={!dirty() || settings.saving()}
          onClick={() => void save()}
        >
          {t('page_settings_save.button')}
        </Button>
      </div>
    </div>
  )
}
