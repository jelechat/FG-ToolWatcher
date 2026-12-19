import { createSignal, Show } from 'solid-js'
import { Dialog } from '../ui/Dialog'
import { Button } from '../ui/Button'
import { useI18n } from '../../i18n'

export interface TopBarProps {
  /** Disables the action buttons (setup / profile screens). */
  disabled?: boolean
}

/**
 * Top bar with help action.
 */
export function TopBar(props: TopBarProps) {
  const { t } = useI18n()
  const [helpOpen, setHelpOpen] = createSignal(false)

  return (
    <>
      <div class="flex items-center justify-end px-[5px]">
        <button
          type="button"
          class="flex h-[50px] items-center justify-center gap-2.5 rounded-[15px] border border-border-light bg-button-secondary-bg px-4 text-[13px] font-semibold text-text shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-accent/70 hover:bg-button-secondary-hover active:translate-y-0 active:bg-accent-active"
          disabled={props.disabled}
          title={t('page_menu.docs.button')}
          onClick={() => setHelpOpen(true)}
        >
          <span>{t('page_menu.docs.button')}</span>
        </button>
      </div>
      <Show when={helpOpen()}>
        <Dialog
          open={true}
          onOpenChange={setHelpOpen}
          onOverlayClick={() => setHelpOpen(false)}
          title={t('page_help.title')}
          description={t('page_help.subtitle')}
          centered
          class="!w-[640px] !max-w-[92vw] !p-6"
        >
          <div class="grid gap-3 sm:grid-cols-2">
            {(['search', 'comparison', 'history', 'settings'] as const).map((topic) => (
              <article class="rounded-xl border border-white/10 bg-surface-panel p-4">
                <h2 class="font-montserrat-semibold text-[13px] text-text">{t(`page_help.${topic}.title`)}</h2>
                <p class="mt-2 text-[12px] leading-relaxed text-text-dim">{t(`page_help.${topic}.description`)}</p>
              </article>
            ))}
          </div>
          <p class="mt-4 rounded-lg border border-accent/20 bg-accent/5 px-4 py-3 text-[11px] leading-relaxed text-text-dim">
            {t('page_help.demo_note')}
          </p>
          <div class="mt-5 flex justify-end">
            <Button variant="primary" onClick={() => setHelpOpen(false)}>{t('common.close')}</Button>
          </div>
        </Dialog>
      </Show>
    </>
  )
}
