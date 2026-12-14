import { createSignal, onMount, Show } from 'solid-js'
import { Icon } from '../ui/Icon'
import { Dialog } from '../ui/Dialog'
import { Button } from '../ui/Button'
import { useI18n } from '../../i18n'
import { NavigationDrawer } from './NavigationDrawer'

// Keep the update affordance visible for the current UI review while the
// application updater is not connected yet.
const SHOW_UPDATE_BUTTON_PREVIEW = true
type TopBarDialog = 'help' | 'update'

export interface TopBarProps {
  /** Disables the action buttons (setup / profile screens). */
  disabled?: boolean
}

/**
 * Top bar: [navigation | optional update] .... [help]
 */
export function TopBar(props: TopBarProps) {
  const { t } = useI18n()
  const [navigationOpen, setNavigationOpen] = createSignal(false)
  const [updateAvailable, setUpdateAvailable] = createSignal(false)
  const [dialogOpen, setDialogOpen] = createSignal(false)
  const [dialogContent, setDialogContent] = createSignal<TopBarDialog>('help')
  let navigationButton: HTMLButtonElement | undefined

  const closeNavigation = () => {
    setNavigationOpen(false)
    navigationButton?.focus()
  }

  const openDialog = (content: TopBarDialog) => {
    setDialogContent(content)
    setDialogOpen(true)
  }

  onMount(() => {
    void globalThis.window?.toolwatcher?.getInfo()
      .then((info) => setUpdateAvailable(info.update_available === true))
      .catch(() => setUpdateAvailable(false))
  })

  const iconButtonClass =
    'flex h-[50px] w-[50px] items-center justify-center rounded-[15px] border border-border-light bg-button-secondary-bg text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-accent/70 hover:bg-button-secondary-hover active:translate-y-0 active:bg-accent-active disabled:cursor-not-allowed disabled:border-none disabled:bg-disabled-bg disabled:text-disabled-text'

  return (
    <>
      <div class="grid grid-cols-2 items-center gap-[10px] px-[5px]">
        {/* LEFT */}
        <div class="flex items-center gap-2.5">
          <button
            ref={navigationButton}
            type="button"
            class={[
              iconButtonClass,
              navigationOpen() ? 'border-accent bg-accent/10 shadow-[0_0_16px_rgba(0,145,62,0.12)]' : '',
            ].join(' ')}
            disabled={props.disabled}
            aria-label={t(navigationOpen() ? 'page_menu.navigation.close' : 'page_menu.navigation.open')}
            aria-controls="main-navigation"
            aria-expanded={navigationOpen()}
            title={t(navigationOpen() ? 'page_menu.navigation.close' : 'page_menu.navigation.open')}
            onClick={() => setNavigationOpen((open) => !open)}
          >
            <Icon name="menu" color="white" size={23} />
          </button>
          <Show when={(SHOW_UPDATE_BUTTON_PREVIEW || updateAvailable()) && !props.disabled}>
            <button
              type="button"
              class={[iconButtonClass, 'relative border-accent/60 bg-accent/10 shadow-[0_0_18px_rgba(0,145,62,0.2)] hover:border-accent hover:bg-accent/20 hover:shadow-[0_0_24px_rgba(0,145,62,0.32)]'].join(' ')}
              aria-label={t('page_menu.update.button')}
              title={t('page_menu.update.button')}
              onClick={() => openDialog('update')}
            >
              <Icon name="upgrade" color="white" size={23} class="drop-shadow-[0_0_5px_rgba(0,173,75,0.7)]" />
              <span aria-hidden="true" class="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-[#202124] bg-accent" />
            </button>
          </Show>
        </div>

        {/* RIGHT */}
        <div class="flex items-center justify-end gap-2.5">
          <button
            type="button"
            class="flex h-[50px] items-center justify-center gap-2.5 rounded-[15px] border border-border-light bg-button-secondary-bg px-4 text-[13px] font-semibold text-text shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-accent/70 hover:bg-button-secondary-hover active:translate-y-0 active:bg-accent-active"
            disabled={props.disabled}
            title={t('page_menu.docs.button')}
            onClick={() => openDialog('help')}
          >
            <span>{t('page_menu.docs.button')}</span>
          </button>
        </div>
      </div>
      <NavigationDrawer open={navigationOpen()} onClose={closeNavigation} />
      <Show when={dialogOpen() && dialogContent() === 'help'}>
        <Dialog
          open={true}
          onOpenChange={setDialogOpen}
          onOverlayClick={() => setDialogOpen(false)}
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
            <Button variant="primary" onClick={() => setDialogOpen(false)}>{t('common.close')}</Button>
          </div>
        </Dialog>
      </Show>
      <Show when={dialogOpen() && dialogContent() === 'update'}>
        <div
          class="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onClick={() => setDialogOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setDialogOpen(false)
          }}
        >
          <section
            class="w-[560px] max-w-[92vw] rounded-[10px] border border-border bg-surface p-6 shadow-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="update-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="update-dialog-title" class="mb-1 font-montserrat-black text-[20px] text-text">
              {t('page_update.title')}
            </h2>
            <p class="mb-3 text-[13px] text-text-dim">{t('page_update.subtitle')}</p>
            <div class="mb-4 rounded-lg border border-accent/20 bg-accent/5 px-4 py-3">
              <p class="font-montserrat-semibold text-[13px] text-text">{t('page_update.notes.title')}</p>
              <ul class="mt-3 flex flex-col gap-3">
                {(['comparison', 'settings', 'stability'] as const).map((note) => (
                  <li class="flex gap-2 text-[12px] leading-relaxed text-text-dim">
                    <span class="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{t(`page_update.notes.${note}`)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p class="rounded-lg border border-[#d99a32]/30 bg-[#d99a32]/10 px-4 py-3 text-[11px] leading-relaxed text-text-dim">
              {t('page_update.demo.notice')}
            </p>
            <div class="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                {t('page_update.action.later')}
              </Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                {t('page_update.action.update')}
              </Button>
            </div>
          </section>
        </div>
      </Show>
    </>
  )
}
