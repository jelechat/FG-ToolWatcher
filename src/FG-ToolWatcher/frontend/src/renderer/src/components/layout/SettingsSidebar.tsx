import { For } from 'solid-js'
import { Icon, type IconName } from '../ui/Icon'
import { useI18n } from '../../i18n'

export interface SettingsSidebarProps {
  /** Key of the active sub-page. */
  active: string
  onSelect: (key: string) => void
}

interface SettingsEntry {
  key: string
  icon: IconName
  labelKey: string
}

const ENTRIES: SettingsEntry[] = [
  { key: 'general', icon: 'general', labelKey: 'page_settings_general.category' },
  { key: 'websites', icon: 'websites', labelKey: 'page_settings_websites.category' },
  { key: 'profile', icon: 'profile', labelKey: 'page_settings_profile.category' },
  { key: 'system', icon: 'system', labelKey: 'page_settings_system.category' },
  { key: 'support', icon: 'bug', labelKey: 'page_settings_support.category' },
  { key: 'ai', icon: 'ai', labelKey: 'page_settings_AI.category' },
]

/** Settings sidebar (6 categories, 220px wide). */
export function SettingsSidebar(props: SettingsSidebarProps) {
  const { t } = useI18n()

  return (
    <nav
      aria-label={t('page_settings.title')}
      class="flex h-full w-[220px] shrink-0 flex-col rounded-2xl border border-white/10 bg-surface-panel/90 p-3"
    >
      <div class="mb-4 rounded-xl px-3 py-3">
        <p class="font-montserrat-black text-[18px] leading-tight text-text">{t('page_settings.title')}</p>
        <span aria-hidden="true" class="mt-2 block h-[2px] w-9 rounded-full bg-accent shadow-[0_0_8px_rgba(0,145,62,0.35)]" />
      </div>

      <ul class="flex flex-col gap-1.5">
        <For each={ENTRIES}>
          {(entry) => {
            const selected = () => props.active === entry.key
            return (
              <li>
                <button
                  type="button"
                  aria-current={selected() ? 'page' : undefined}
                  onClick={() => props.onSelect(entry.key)}
                  class={[
                    'flex h-11 w-full items-center gap-3 rounded-lg border-l-2 px-3 text-left transition-colors',
                    selected()
                      ? 'border-l-accent bg-white/[0.07] text-text'
                      : 'border-l-transparent bg-transparent text-text-dim hover:bg-white/[0.04] hover:text-text',
                  ].join(' ')}
                >
                  <span class={[
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors',
                    selected() ? 'bg-accent/15' : 'bg-white/5',
                  ].join(' ')}>
                    <Icon name={entry.icon} color="white" size={17} />
                  </span>
                  <span class={selected() ? 'font-montserrat-black text-[13px]' : 'font-montserrat-semibold text-[13px]'}>
                    {t(entry.labelKey)}
                  </span>
                </button>
              </li>
            )
          }}
        </For>
      </ul>
      <div class="mt-auto rounded-lg border border-white/5 bg-black/10 px-3 py-2.5">
        <p class="text-[10px] uppercase tracking-[1.2px] text-text-dim">FG-ToolWatcher</p>
        <p class="mt-1 text-[10px] text-text-dim/70">v0.1.0</p>
      </div>
    </nav>
  )
}
