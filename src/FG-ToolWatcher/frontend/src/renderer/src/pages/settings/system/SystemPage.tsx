import { createSignal } from 'solid-js'
import { PageTitle } from '../../../components/ui/PageTitle'
import { ConfirmDialog } from '../../../components/search/ConfirmDialog'
import { Button } from '../../../components/ui/Button'
import { Icon } from '../../../components/ui/Icon'
import { useI18n } from '../../../i18n'
import { useSettings } from '../../../providers/SettingsProvider'
import { useToast } from '../../../providers/ToastProvider'
import { resetUiState } from '../../../stores/ui'

/** Settings › System: update / restart / hard reset (all mocked). */
export function SystemPage() {
  const { t } = useI18n()
  const settings = useSettings()
  const { notify } = useToast()
  const [resetOpen, setResetOpen] = createSignal(false)
  const actionButtonClass = 'h-10 w-full shrink-0 sm:w-[210px]'

  return (
    <div class="mx-auto flex w-full max-w-[800px] flex-col gap-5 pb-10">
      <div>
        <PageTitle>{t('page_settings.system.title')}</PageTitle>
        <p class="mt-1 text-[13px] text-text-dim">{t('page_settings.system.subtitle')}</p>
      </div>

      <div class="overflow-hidden rounded-xl border border-white/10 bg-surface-panel">
        <div class="flex flex-col gap-4 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div class="flex items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">
              <Icon name="refresh" color="white" size={19} />
            </span>
            <span class="font-montserrat-semibold text-[14px] text-text">{t('subpage_settings_system_update.button')}</span>
          </div>
          <Button class={actionButtonClass} variant="secondary" onClick={() => notify(t('page_settings.system.update.done'))}>
            {t('subpage_settings_system_update.button')}
          </Button>
        </div>
        <div class="flex flex-col gap-4 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div class="flex items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">
              <Icon name="synchronize" color="white" size={19} />
            </span>
            <span class="font-montserrat-semibold text-[14px] text-text">{t('subpage_settings_system_restart.button')}</span>
          </div>
          <Button class={actionButtonClass} variant="secondary" onClick={() => notify(t('page_settings.system.restart.done'))}>
            {t('subpage_settings_system_restart.button')}
          </Button>
        </div>
        <div class="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div class="flex items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-error/10">
              <Icon name="system" color="white" size={19} />
            </span>
            <span class="font-montserrat-semibold text-[14px] text-text">{t('subpage_settings_system_reset.button')}</span>
          </div>
          <Button class={actionButtonClass} variant="danger" onClick={() => setResetOpen(true)}>
            {t('subpage_settings_system_reset.button')}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen()}
        onOpenChange={setResetOpen}
        title={t('page_settings.system.reset.title')}
        description={t('page_settings.system.reset.subtitle')}
        confirmLabel={t('subpage_settings_system_reset.button')}
        danger
        onConfirm={() => {
          void settings.reset()
          resetUiState()
          notify(t('page_settings.system.reset.done'))
        }}
      />
    </div>
  )
}
