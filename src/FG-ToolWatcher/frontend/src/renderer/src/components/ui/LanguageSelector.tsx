import { For } from 'solid-js'
import { Icon } from './Icon'
import { useI18n } from '../../i18n'
import { useSettings } from '../../providers/SettingsProvider'
import type { Lang } from '@shared/domain'

const FLAG_BY_LANG: Record<Lang, 'english' | 'french' | 'netherlands'> = {
  EN: 'english',
  FR: 'french',
  NL: 'netherlands',
}

/** Shared language picker used during onboarding and in general settings. */
export function LanguageSelector() {
  const { t, lang, languages } = useI18n()
  const settings = useSettings()

  return (
    <div class="flex items-center gap-2" role="group" aria-label={t('page_onboarding.language.label')}>
      <For each={languages}>
        {(code) => (
          <button
            type="button"
            aria-label={`${t('page_onboarding.language.option')} ${code}`}
            aria-pressed={lang() === code}
            title={code}
            onClick={() => void settings.setLanguage(code)}
            class={[
              'flex h-9 w-11 items-center justify-center rounded-lg border bg-[#818386]/40 transition-colors hover:bg-[#6d6e70]/70',
              lang() === code ? 'border-accent ring-1 ring-accent' : 'border-transparent',
            ].join(' ')}
          >
            <Icon name={FLAG_BY_LANG[code]} size={24} />
          </button>
        )}
      </For>
    </div>
  )
}
