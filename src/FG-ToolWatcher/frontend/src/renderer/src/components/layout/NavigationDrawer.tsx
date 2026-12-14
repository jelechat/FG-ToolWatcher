import { createEffect, createSignal, For, onCleanup, onMount } from 'solid-js'
import { Portal } from 'solid-js/web'
import { useLocation, useNavigate } from '@solidjs/router'
import { Icon, type IconName } from '../ui/Icon'
import { useI18n } from '../../i18n'
import { getServices } from '../../services'
import type { User } from '@shared/domain'

export interface NavigationDrawerProps {
  open: boolean
  onClose: () => void
}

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

/** Left side drawer containing the main application destinations. */
export function NavigationDrawer(props: NavigationDrawerProps) {
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const [profile, setProfile] = createSignal<User>()
  let closeButton: HTMLButtonElement | undefined

  const isActive = (path: string) => {
    if (path === '/settings/general') return location.pathname.startsWith('/settings')
    return location.pathname === path
  }

  const select = (path: string) => {
    navigate(path)
    props.onClose()
  }

  createEffect(() => {
    if (!props.open) return
    closeButton?.focus()
    void getServices().profile.get().then(setProfile).catch(() => undefined)
  })

  onMount(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && props.open) props.onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    onCleanup(() => window.removeEventListener('keydown', handleKeyDown))
  })

  return (
    <Portal>
      <button
        type="button"
        aria-label={t('page_menu.navigation.close')}
        aria-hidden={!props.open}
        tabIndex={props.open ? 0 : -1}
        onClick={props.onClose}
        class={[
          'fixed inset-0 z-[60] bg-black/55 transition-opacity duration-200',
          props.open ? 'opacity-100' : 'pointer-events-none opacity-0',
        ].join(' ')}
      />
      <aside
        id="main-navigation"
        role="dialog"
        aria-modal="true"
        aria-label={t('page_menu.navigation.title')}
        aria-hidden={!props.open}
        class={[
          'fixed inset-y-0 left-0 z-[70] flex w-[300px] max-w-[85vw] flex-col border-r border-white/10 bg-[#202124] shadow-2xl transition-transform duration-200 ease-out',
          props.open ? 'translate-x-0' : '-translate-x-full pointer-events-none',
        ].join(' ')}
      >
        <div class="flex h-[82px] items-center justify-between border-b border-white/10 px-4">
          <button
            type="button"
            tabIndex={props.open ? 0 : -1}
            onClick={() => select('/settings/profile')}
            class="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/5"
            title={t('page_menu.navigation.profile')}
          >
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/50 bg-accent/15 font-montserrat-black text-[13px] text-text">
              {`${profile()?.firstname?.[0] ?? ''}${profile()?.lastname?.[0] ?? ''}` || '👤'}
            </span>
            <span class="min-w-0 flex-1">
              <span class="block text-[11px] text-text-dim">{t('page_menu.navigation.profile')}</span>
              <span class="mt-0.5 block truncate font-montserrat-semibold text-[14px] text-text">
                {[profile()?.firstname, profile()?.lastname].filter(Boolean).join(' ') || t('page_menu.navigation.profileFallback')}
              </span>
            </span>
          </button>
          <button
            ref={closeButton}
            type="button"
            aria-label={t('page_menu.navigation.close')}
            tabIndex={props.open ? 0 : -1}
            onClick={props.onClose}
            class="flex h-9 w-9 items-center justify-center rounded-md text-text-dim transition-colors hover:bg-white/10 hover:text-text"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>

        <nav aria-label={t('page_menu.navigation.title')} class="flex-1 px-3 py-4">
          <ul class="flex flex-col gap-1.5">
            <For each={ENTRIES}>
              {(entry) => {
                const selected = () => isActive(entry.path)
                return (
                  <li>
                    <button
                      type="button"
                      aria-current={selected() ? 'page' : undefined}
                      tabIndex={props.open ? 0 : -1}
                      onClick={() => select(entry.path)}
                      class={[
                        'flex h-11 w-full items-center gap-3 rounded-md border px-3 text-left transition-colors',
                        selected()
                          ? 'border-accent/50 bg-accent/15 font-montserrat-black text-text'
                          : 'border-transparent text-text-dim hover:bg-white/5 hover:text-text',
                      ].join(' ')}
                    >
                      <Icon name={entry.icon} color="white" size={19} />
                      <span class="font-montserrat-semibold text-[14px]">{t(entry.labelKey)}</span>
                    </button>
                  </li>
                )
              }}
            </For>
          </ul>
        </nav>

        <footer class="border-t border-white/10 px-5 py-4">
          <p class="font-montserrat-black text-[12px] tracking-[1.2px] text-text">FG-ToolWatcher</p>
          <p class="mt-1 text-[11px] text-text-dim">
            {t('page_menu.navigation.version')} 0.1.0
          </p>
        </footer>
      </aside>
    </Portal>
  )
}
