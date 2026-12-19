import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { useLocation, useNavigate } from '@solidjs/router'
import { Icon, type IconName } from '../ui/Icon'
import { Button } from '../ui/Button'
import { useI18n } from '../../i18n'
import { getServices } from '../../services'
import type { User } from '@shared/domain'

interface NavigationEntry {
  path: string
  labelKey: string
  icon: IconName
}

const ENTRIES: NavigationEntry[] = [
  { path: '/dashboard', labelKey: 'page_menu.navigation.overview', icon: 'home' },
  { path: '/search', labelKey: 'page_menu.navigation.search', icon: 'search' },
  { path: '/history', labelKey: 'page_menu.navigation.history', icon: 'graph' },
  { path: '/settings/general', labelKey: 'page_menu.navigation.settings', icon: 'settings' },
]

// Keep the update affordance visible for the current UI review while the
// application updater is not connected yet.
const SHOW_UPDATE_BUTTON_PREVIEW = true

export interface NavigationSidebarProps {
  expanded: boolean
  onToggle: () => void
}

/** Persistent navigation with an optional label view. */
export function NavigationSidebar(props: NavigationSidebarProps) {
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const [profile, setProfile] = createSignal<User>()
  const [updateAvailable, setUpdateAvailable] = createSignal(false)
  const [updateOpen, setUpdateOpen] = createSignal(false)

  onMount(() => {
    void getServices().profile.get().then(setProfile).catch(() => undefined)
    void globalThis.window?.toolwatcher?.getInfo()
      .then((info) => setUpdateAvailable(info.update_available === true))
      .catch(() => setUpdateAvailable(false))
  })

  createEffect(() => {
    if (!updateOpen()) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setUpdateOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    onCleanup(() => window.removeEventListener('keydown', onKeyDown))
  })

  const isActive = (path: string) => path.startsWith('/settings')
    ? location.pathname.startsWith('/settings')
    : location.pathname === path
  const profileName = () => [profile()?.firstname, profile()?.lastname].filter(Boolean).join(' ')
    || t('page_menu.navigation.profileFallback')

  return (
    <aside class={[
      'relative z-20 flex h-full shrink-0 flex-col items-center border-r border-white/10 bg-[#202124] px-2 py-3 transition-[width] duration-200',
      props.expanded ? 'w-[220px]' : 'w-[64px]',
    ].join(' ')}>
      <div class={['flex w-full items-center justify-between', props.expanded ? 'gap-2' : 'gap-0'].join(' ')}>
        <h2
          aria-hidden={!props.expanded}
          class={[
            'truncate font-montserrat-semibold text-[20px] leading-tight text-text transition-all duration-200',
            props.expanded ? 'max-w-[160px] opacity-100' : 'max-w-0 opacity-0',
          ].join(' ')}
        >
          {t('page_menu.navigation.title')}
        </h2>
        <button
          type="button"
          onClick={props.onToggle}
          aria-label={t(props.expanded ? 'page_menu.navigation.close' : 'page_menu.navigation.open')}
          aria-expanded={props.expanded}
          title={t(props.expanded ? 'page_menu.navigation.close' : 'page_menu.navigation.open')}
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 hover:border-accent/60 hover:bg-white/10"
        >
          <Icon name="menu" size={22} />
        </button>
      </div>
      <nav aria-label={t('page_menu.navigation.title')} class="mt-7 w-full">
        <ul class="flex flex-col gap-2">
          <For each={ENTRIES}>
            {(entry) => (
              <li class="relative">
                <button
                  type="button"
                  aria-label={t(entry.labelKey)}
                  aria-current={isActive(entry.path) ? 'page' : undefined}
                  onClick={() => navigate(entry.path)}
                  class={[
                    'group relative flex h-11 w-full items-center justify-start rounded-xl border px-3 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                    props.expanded ? 'gap-3' : 'gap-0',
                    isActive(entry.path)
                      ? 'border-accent/50 bg-accent/15 text-text'
                      : 'border-transparent text-text-dim hover:bg-white/10 hover:text-text',
                  ].join(' ')}
                >
                  <Icon name={entry.icon} size={21} />
                  <span class={[
                    'truncate font-montserrat-semibold text-[13px] transition-all duration-200',
                    props.expanded ? 'max-w-[160px] opacity-100' : 'max-w-0 opacity-0',
                  ].join(' ')}>
                    {t(entry.labelKey)}
                  </span>
                  <Show when={!props.expanded}>
                    <span aria-hidden="true" class="pointer-events-none absolute left-[calc(100%+10px)] z-50 whitespace-nowrap rounded-md border border-white/10 bg-[#202124] px-3 py-2 text-[12px] text-text opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      {t(entry.labelKey)}
                    </span>
                  </Show>
                </button>
              </li>
            )}
          </For>
        </ul>
      </nav>
      <div class="mt-auto flex w-full flex-col gap-2">
        <Show when={SHOW_UPDATE_BUTTON_PREVIEW || updateAvailable()}>
          <button
            type="button"
            onClick={() => setUpdateOpen(true)}
            aria-label={t('page_menu.update.button')}
            class={[
              'group relative flex h-11 w-full items-center justify-start rounded-xl border border-white/10 bg-white/5 px-3 transition-all hover:border-accent/60 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
              props.expanded ? 'gap-3' : 'gap-0',
            ].join(' ')}
          >
            <Icon name="upgrade" size={21} />
            <span
              aria-hidden="true"
              class="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-[#202124] bg-accent"
            />
            <span class={[
              'truncate font-montserrat-semibold text-[13px] text-text transition-all duration-200',
              props.expanded ? 'max-w-[160px] opacity-100' : 'max-w-0 opacity-0',
            ].join(' ')}>
              {t('page_menu.update.button')}
            </span>
            <Show when={!props.expanded}>
              <span aria-hidden="true" class="pointer-events-none absolute left-[calc(100%+10px)] z-50 whitespace-nowrap rounded-md border border-white/10 bg-[#202124] px-3 py-2 text-[12px] text-text opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {t('page_menu.update.button')}
              </span>
            </Show>
          </button>
        </Show>
        <button
          type="button"
          onClick={() => navigate('/settings/profile')}
          aria-label={t('page_menu.navigation.profile')}
          title={profileName()}
          class={[
            'flex min-h-11 w-full items-center justify-start rounded-xl border border-white/10 bg-white/5 px-1.5 transition-all hover:bg-white/10',
            props.expanded ? 'gap-3' : 'gap-0',
          ].join(' ')}
        >
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 font-montserrat-black text-[11px] text-text">
            {(`${profile()?.firstname?.[0] ?? ''}${profile()?.lastname?.[0] ?? ''}`) || 'FG'}
          </span>
          <span class={[
            'min-w-0 truncate text-[13px] text-text transition-all duration-200',
            props.expanded ? 'max-w-[160px] opacity-100' : 'max-w-0 opacity-0',
          ].join(' ')}>
            {profileName()}
          </span>
        </button>
      </div>
      <Show when={updateOpen()}>
        <div
          class="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onClick={() => setUpdateOpen(false)}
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
              <Button variant="secondary" onClick={() => setUpdateOpen(false)}>
                {t('page_update.action.later')}
              </Button>
              <Button variant="primary" onClick={() => setUpdateOpen(false)}>
                {t('page_update.action.update')}
              </Button>
            </div>
          </section>
        </div>
      </Show>
    </aside>
  )
}
