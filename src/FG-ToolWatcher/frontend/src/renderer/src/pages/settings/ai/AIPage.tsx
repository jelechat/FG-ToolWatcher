import { PageTitle } from '../../../components/ui/PageTitle'
import { Badge } from '../../../components/ui/Badge'
import { Icon } from '../../../components/ui/Icon'
import { useI18n } from '../../../i18n'

/** Settings › AI: placeholder, the feature is not available yet. */
export function AIPage() {
  const { t } = useI18n()

  return (
    <div class="mx-auto flex w-full max-w-[800px] flex-col gap-5 pb-10">
      <div class="flex items-center gap-3">
        <PageTitle>{t('page_settings.ai.title')}</PageTitle>
        <Badge tone="soon">{t('page_settings.ai.badge')}</Badge>
      </div>
      <div class="flex flex-col items-center gap-4 rounded-xl border border-white/10 bg-surface-panel px-6 py-12 text-center">
        <span class="flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10">
          <Icon name="ai" color="white" size={28} />
        </span>
        <p class="max-w-[460px] text-[13px] leading-relaxed text-text-dim">{t('page_settings.ai.subtitle')}</p>
      </div>
    </div>
  )
}
