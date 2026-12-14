import { createEffect, createSignal, For, onMount, Show } from 'solid-js'
import { CACHE_VALUES, type CacheDuration } from '@shared/domain'
import type { TrackedWebsite, WebsiteAvailability } from '../../../services'
import { PageTitle } from '../../../components/ui/PageTitle'
import { CacheSlider } from '../../../components/ui/Slider'
import { Button } from '../../../components/ui/Button'
import { Badge } from '../../../components/ui/Badge'
import { Icon } from '../../../components/ui/Icon'
import { Input } from '../../../components/ui/Input'
import { Dialog } from '../../../components/ui/Dialog'
import { useI18n } from '../../../i18n'
import { useSettings } from '../../../providers/SettingsProvider'
import { useToast } from '../../../providers/ToastProvider'
import { getServices } from '../../../services'

const CACHE_LABEL_KEYS = [
  'subpage_settings_websites_0day.label',
  'subpage_settings_websites_1day.label',
  'subpage_settings_websites_3day.label',
  'subpage_settings_websites_7day.label',
  'subpage_settings_websites_14day.label',
] as const

function stateLabel(state: WebsiteAvailability, translate: (key: string) => string): string {
  if (state === 'available') return translate('page_settings.websites.status.available')
  if (state === 'unavailable') return translate('page_settings.websites.status.unavailable')
  return translate('page_settings.websites.status.unknown')
}

/** Settings › Websites: tracked merchants, status and cache duration. */
export function WebsitesPage() {
  const { t, lang } = useI18n()
  const settings = useSettings()
  const { notify } = useToast()
  const services = getServices()

  const [cacheIndex, setCacheIndex] = createSignal(2)
  const [dirty, setDirty] = createSignal(false)
  const [websites, setWebsites] = createSignal<TrackedWebsite[]>([])
  const [checking, setChecking] = createSignal(false)
  const [checkError, setCheckError] = createSignal(false)
  const [lastChecked, setLastChecked] = createSignal<Date>()
  const [addOpen, setAddOpen] = createSignal(false)
  const [merchantUrl, setMerchantUrl] = createSignal('')
  const [addError, setAddError] = createSignal('')
  const [adding, setAdding] = createSignal(false)

  let seeded = false
  createEffect(() => {
    const current = settings.settings()
    if (!current || seeded) return
    seeded = true
    setCacheIndex(Math.max(0, CACHE_VALUES.indexOf(current.websites.websites_cache_duration)))
    setDirty(false)
  })

  const refreshStatuses = async () => {
    if (checking()) return
    setChecking(true)
    setCheckError(false)
    try {
      setWebsites(await services.websiteStatus.checkAll())
      setLastChecked(new Date())
    } catch {
      setCheckError(true)
    } finally {
      setChecking(false)
    }
  }

  onMount(async () => {
    setWebsites(await services.websiteStatus.list())
    void refreshStatuses()
  })

  const addWebsite = async (event: SubmitEvent) => {
    event.preventDefault()
    setAddError('')
    let url: URL
    try {
      url = new URL(merchantUrl().trim())
    } catch {
      setAddError(t('page_settings.websites.add.invalid'))
      return
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      setAddError(t('page_settings.websites.add.invalid'))
      return
    }
    if (websites().some((website) => {
      try {
        return new URL(website.url).origin === url.origin
      } catch {
        return false
      }
    })) {
      setAddError(t('page_settings.websites.add.duplicate'))
      return
    }

    setAdding(true)
    try {
      const added = await services.websiteStatus.add(url.toString())
      setWebsites((current) => [...current, added])
      setMerchantUrl('')
      setAddOpen(false)
      notify(t('page_settings.websites.add.done'))
    } catch {
      setAddError(t('page_settings.websites.add.failed'))
    } finally {
      setAdding(false)
    }
  }

  const toggleWebsite = async (website: TrackedWebsite, enabled: boolean) => {
    setWebsites(await services.websiteStatus.setEnabled(website.id, enabled))
  }

  const removeWebsite = async (website: TrackedWebsite) => {
    await services.websiteStatus.remove(website.id)
    setWebsites((current) => current.filter((item) => item.id !== website.id))
    notify(t('page_settings.websites.remove.done'))
  }

  const save = async () => {
    await settings.saveWebsites({
      websites_cache_duration: CACHE_VALUES[cacheIndex()] as CacheDuration,
    })
    setDirty(false)
    notify(t('page_settings.saved'))
  }

  const lastCheckedLabel = () => {
    const date = lastChecked()
    if (!date) return t('page_settings.websites.status.notChecked')
    const locale = lang() === 'FR' ? 'fr-BE' : lang() === 'NL' ? 'nl-BE' : 'en-GB'
    return `${t('page_settings.websites.status.lastChecked')} ${date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`
  }

  const badgeTone = (state: WebsiteAvailability) => {
    if (state === 'available') return 'success'
    if (state === 'unavailable') return 'danger'
    return 'neutral'
  }

  return (
    <div class="mx-auto flex w-full max-w-[800px] flex-col gap-5 pb-5">
      <div>
        <PageTitle>{t('page_settings.websites.title')}</PageTitle>
        <p class="mt-1 text-[13px] text-text-dim">{t('page_settings.websites.subtitle')}</p>
      </div>

      <section class="rounded-xl border border-white/10 bg-surface-panel p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="font-montserrat-semibold text-[14px] text-text">{t('page_settings.websites.status.title')}</h2>
            <Badge tone="warning">{t('page_settings.websites.status.demo')}</Badge>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-[11px] text-text-dim" aria-live="polite">
              {checkError() ? t('page_settings.websites.status.error') : lastCheckedLabel()}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={checking()}
              aria-label={t('page_settings.websites.status.refresh')}
              title={t('page_settings.websites.status.refresh')}
              onClick={() => void refreshStatuses()}
            >
              <Icon name="refresh" color="white" size={16} class={checking() ? 'animate-spin' : ''} />
              {t('page_settings.websites.status.refresh')}
            </Button>
          </div>
        </div>

        <div class="mb-3 flex items-center justify-between gap-3">
          <h3 class="font-montserrat-semibold text-[13px] text-text">{t('page_settings.websites.merchants.title')}</h3>
          <Button variant="primary" size="sm" onClick={() => { setAddError(''); setAddOpen(true) }}>
            <span aria-hidden="true" class="text-base leading-none">+</span>
            {t('page_settings.websites.add.button')}
          </Button>
        </div>

        <div class="mb-3 rounded-lg border border-[#d99a32]/25 bg-[#d99a32]/10 px-3 py-2 text-[11px] leading-relaxed text-text-dim">
          {t('page_settings.websites.demoNote')}
        </div>

        <Show when={websites().length > 0} fallback={
          <p class="rounded-lg border border-white/5 bg-black/10 px-3 py-5 text-center text-[12px] text-text-dim">
            {t('page_settings.websites.empty')}
          </p>
        }>
          <div class="grid gap-2 sm:grid-cols-2">
            <For each={websites()}>
              {(website) => (
                <article class="flex min-w-0 flex-col gap-3 rounded-lg border border-white/5 bg-black/10 p-3">
                  <div class="flex min-w-0 items-start justify-between gap-2">
                    <div class="min-w-0">
                      <h4 class="truncate font-montserrat-semibold text-[12px] text-text">{website.name}</h4>
                      <a
                        class="mt-1 block truncate text-[11px] text-text-dim hover:text-accent"
                        href={website.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {website.url}
                      </a>
                    </div>
                    <button
                      type="button"
                      class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim transition-colors hover:bg-error/15 hover:text-error"
                      aria-label={`${t('page_settings.websites.remove.button')} ${website.name}`}
                      title={t('page_settings.websites.remove.button')}
                      onClick={() => void removeWebsite(website)}
                    >
                      <span aria-hidden="true" class="text-lg leading-none">×</span>
                    </button>
                  </div>

                  <div class="flex flex-wrap items-center gap-1.5">
                    <Badge tone={website.readiness === 'ready' ? 'success' : 'warning'}>
                      {t(website.readiness === 'ready'
                        ? 'page_settings.websites.readiness.ready'
                        : 'page_settings.websites.readiness.required')}
                    </Badge>
                    <Badge tone={badgeTone(website.availability)}>
                      {checking()
                        ? t('page_settings.websites.status.checking')
                        : stateLabel(website.availability, t)}
                    </Badge>
                  </div>

                  <label class="flex cursor-pointer items-center justify-between gap-2 border-t border-white/5 pt-2 text-[11px] text-text-dim">
                    <span>{t('page_settings.websites.monitor')}</span>
                    <input
                      type="checkbox"
                      class="peer sr-only"
                      checked={website.enabled}
                      aria-label={`${t('page_settings.websites.monitor')} ${website.name}`}
                      onChange={(event) => void toggleWebsite(website, event.currentTarget.checked)}
                    />
                    <span class="relative h-6 w-11 shrink-0 rounded-full bg-[#444] transition-colors peer-checked:bg-accent-active peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                      <span
                        class={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${website.enabled ? 'translate-x-5' : 'translate-x-0'}`}
                      />
                    </span>
                  </label>
                </article>
              )}
            </For>
          </div>
        </Show>

        <p class="mt-3 text-[11px] text-text-dim">{t('page_settings.websites.remove.note')}</p>
      </section>

      <section class="rounded-xl border border-white/10 bg-surface-panel p-5">
        <div class="mb-4">
          <span class="font-montserrat-semibold text-label text-text">
            {t('subpage_settings_websites_cache.title')}
          </span>
        </div>
        <CacheSlider
          index={cacheIndex()}
          ariaLabel={t('subpage_settings_websites_cache.title')}
          onIndexChange={(index) => {
            setCacheIndex(index)
            setDirty(true)
          }}
          labels={CACHE_LABEL_KEYS.map((key) => t(key))}
        />
      </section>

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

      <Dialog
        open={addOpen()}
        onOpenChange={setAddOpen}
        onOverlayClick={() => setAddOpen(false)}
        title={t('page_settings.websites.add.title')}
        description={t('page_settings.websites.add.subtitle')}
        centered
        class="!w-[500px] !max-w-[92vw] !p-6"
      >
        <form class="flex flex-col gap-4" onSubmit={addWebsite}>
          <Input
            id="merchant-url"
            label={t('page_settings.websites.add.url')}
            value={merchantUrl()}
            placeholder={t('page_settings.websites.add.placeholder')}
            disabled={adding()}
            error={addError()}
            onInput={setMerchantUrl}
          />
          <p class="rounded-lg border border-[#d99a32]/25 bg-[#d99a32]/10 px-3 py-2 text-[11px] leading-relaxed text-text-dim">
            {t('page_settings.websites.add.demo')}
          </p>
          <div class="flex justify-end gap-2">
            <Button variant="secondary" disabled={adding()} onClick={() => setAddOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="primary" type="submit" disabled={adding() || !merchantUrl().trim()}>
              {adding() ? t('page_settings.websites.add.analyzing') : t('page_settings.websites.add.submit')}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
