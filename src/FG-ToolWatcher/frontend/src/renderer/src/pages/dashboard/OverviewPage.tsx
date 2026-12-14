import { createMemo, createSignal, onMount, Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { AppShell } from '../../components/layout/AppShell'
import { TaxSwitch } from '../../components/dashboard/TaxSwitch'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { PageTitle } from '../../components/ui/PageTitle'
import { useI18n } from '../../i18n'
import { getServices } from '../../services'
import { catalog, loadCatalog } from '../../stores/catalog'
import { setTaxMode, taxMode } from '../../stores/ui'
import { PRICE_SITES, type PriceSite, type Product, type User } from '@shared/domain'

interface Offer {
  site: PriceSite
  price: number
}

interface ProductInsight {
  product: Product
  offers: Offer[]
  best: Offer
  highest: Offer
  spread: number
}

/** Overview of the user's saved items and the current price coverage. */
export function OverviewPage() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const services = getServices()
  const [profile, setProfile] = createSignal<User>()

  onMount(() => {
    void loadCatalog()
    void services.profile.get().then(setProfile).catch(() => undefined)
  })

  const formatMoney = (value: number) => {
    const locale = lang() === 'NL' ? 'nl-BE' : lang() === 'EN' ? 'en-BE' : 'fr-BE'
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value)
  }

  const insights = createMemo<ProductInsight[]>(() =>
    catalog()
      .map((product) => {
        const prices = taxMode() === 'TTC' ? product.priceTTC : product.priceHTVA
        const offers = PRICE_SITES.flatMap((site) => {
          const price = prices[site]
          return typeof price === 'number' && Number.isFinite(price) ? [{ site, price }] : []
        })
        const sorted = [...offers].sort((left, right) => left.price - right.price)
        const best = sorted[0]
        const highest = sorted[sorted.length - 1]
        if (!best || !highest) return undefined
        return { product, offers, best, highest, spread: highest.price - best.price }
      })
      .filter((insight): insight is ProductInsight => insight !== undefined)
      .sort((left, right) => right.spread - left.spread),
  )

  const siteCoverage = createMemo(() =>
    PRICE_SITES.map((site) => ({
      site,
      count: insights().filter((insight) => insight.offers.some((offer) => offer.site === site)).length,
      wins: insights().filter((insight) => insight.best.site === site).length,
    })),
  )

  const bestSite = createMemo(() =>
    [...siteCoverage()].sort((left, right) => right.wins - left.wins)[0],
  )
  const coverageCount = createMemo(() => siteCoverage().filter((site) => site.count > 0).length)
  const totalSpread = createMemo(() =>
    insights().reduce((total, insight) => total + insight.spread, 0),
  )
  const maxCoverage = createMemo(() => Math.max(1, ...siteCoverage().map((site) => site.count)))
  const highlighted = createMemo(() => insights().find((insight) => insight.offers.length > 1))
  const localeSiteName = (site: PriceSite) => t(`page_dashboard.table.${site.toLowerCase()}`)

  return (
    <AppShell>
      <div class="h-full overflow-y-auto p-6 xl:p-8">
        <div class="mx-auto flex max-w-[1500px] flex-col gap-4">
          <header class="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#183b2b] via-[#202124] to-[#202124] p-6 xl:p-8">
            <div class="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[32px] border-accent/10" />
            <div class="relative flex flex-wrap items-end justify-between gap-6">
              <div class="max-w-[660px]">
                <p class="mb-3 text-[11px] font-bold tracking-[2px] text-[#61c984]">{t('page_overview.eyebrow')}</p>
                <PageTitle class="text-[30px] tracking-normal">
                  {t('page_overview.greeting')}{profile()?.firstname ? `, ${profile()!.firstname}` : ''}
                </PageTitle>
                <p class="mt-2 text-[14px] text-text-dim">{t('page_overview.subtitle')}</p>
              </div>
              <div class="flex flex-wrap items-center gap-3">
                <TaxSwitch mode={taxMode()} onChange={setTaxMode} />
                <Button variant="primary" onClick={() => navigate('/search')}>
                  <Icon name="quickadd" color="black" size={17} />
                  {t('page_overview.action.compare')}
                </Button>
              </div>
            </div>
          </header>

          <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <article class="rounded-xl border border-white/10 bg-surface-panel p-5">
              <p class="text-[12px] text-text-dim">{t('page_overview.metric.tracked')}</p>
              <p class="mt-2 font-montserrat-black text-[32px] text-text">{catalog().length}</p>
              <p class="mt-1 text-[11px] text-text-dim">{t('page_overview.metric.trackedHint')}</p>
            </article>
            <article class="rounded-xl border border-white/10 bg-surface-panel p-5">
              <p class="text-[12px] text-text-dim">{t('page_overview.metric.coverage')}</p>
              <div class="mt-2 flex items-baseline gap-2">
                <p class="font-montserrat-black text-[32px] text-text">{coverageCount()}</p>
                <p class="text-[12px] text-text-dim">/ {PRICE_SITES.length}</p>
              </div>
              <p class="mt-1 text-[11px] text-text-dim">{t('page_overview.metric.coverageHint')}</p>
            </article>
            <article class="rounded-xl border border-white/10 bg-surface-panel p-5">
              <p class="text-[12px] text-text-dim">{t('page_overview.metric.spread')}</p>
              <p class="mt-2 font-montserrat-black text-[32px] text-[#78d797]">{formatMoney(totalSpread())}</p>
              <p class="mt-1 text-[11px] text-text-dim">{t('page_overview.metric.spreadHint')}</p>
            </article>
            <article class="rounded-xl border border-accent/30 bg-accent/10 p-5">
              <p class="text-[12px] text-text-dim">{t('page_overview.metric.bestSite')}</p>
              <Show when={bestSite()?.wins} fallback={<p class="mt-2 font-montserrat-black text-[22px] text-text">—</p>}>
                <p class="mt-2 truncate font-montserrat-black text-[22px] text-text">{localeSiteName(bestSite()!.site)}</p>
                <p class="mt-1 text-[11px] text-text-dim">
                  {bestSite()!.wins} {t('page_overview.metric.bestCount')}
                </p>
              </Show>
            </article>
          </section>

          <section class="grid min-h-[280px] grid-cols-1 gap-4 xl:grid-cols-2">
            <article class="rounded-xl border border-white/10 bg-surface-panel p-5">
              <div class="mb-5">
                <h2 class="font-montserrat-black text-[16px] text-text">{t('page_overview.coverage.title')}</h2>
                <p class="mt-1 text-[12px] text-text-dim">{t('page_overview.coverage.subtitle')}</p>
              </div>
              <div class="flex flex-col gap-3">
                {siteCoverage().map((site) => (
                  <div class="grid grid-cols-[100px_1fr_80px] items-center gap-3">
                    <span class="truncate text-[12px] text-text">{localeSiteName(site.site)}</span>
                    <div class="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        class="h-full rounded-full bg-accent transition-[width] duration-300"
                        style={{ width: `${(site.count / maxCoverage()) * 100}%` }}
                      />
                    </div>
                    <span class="text-right text-[11px] text-text-dim">{site.count} / {catalog().length}</span>
                  </div>
                ))}
              </div>
            </article>

            <article class="relative overflow-hidden rounded-xl border border-accent/25 bg-gradient-to-br from-[#183b2b]/80 to-surface-panel p-5">
              <div class="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-[#78d797]">
                <Icon name="analyze" color="white" size={20} />
              </div>
              <p class="text-[11px] font-bold tracking-[1.5px] text-[#78d797]">{t('page_overview.spotlight.title')}</p>
              <Show
                when={highlighted()}
                fallback={<p class="mt-8 max-w-[420px] text-[13px] text-text-dim">{t('page_overview.spotlight.empty')}</p>}
              >
                {(insight) => (
                  <>
                    <h2 class="mt-4 max-w-[85%] font-montserrat-black text-[19px] leading-snug text-text">{insight().product.name}</h2>
                    <div class="mt-5 grid grid-cols-2 gap-3">
                      <div class="rounded-lg border border-white/10 bg-black/20 p-3">
                        <p class="text-[10px] uppercase tracking-wide text-text-dim">{t('page_overview.spotlight.best')}</p>
                        <p class="mt-1 font-montserrat-black text-[19px] text-[#78d797]">{formatMoney(insight().best.price)}</p>
                        <p class="mt-1 truncate text-[11px] text-text-dim">{localeSiteName(insight().best.site)}</p>
                      </div>
                      <div class="rounded-lg border border-white/10 bg-black/20 p-3">
                        <p class="text-[10px] uppercase tracking-wide text-text-dim">{t('page_overview.spotlight.highest')}</p>
                        <p class="mt-1 font-montserrat-black text-[19px] text-text">{formatMoney(insight().highest.price)}</p>
                        <p class="mt-1 truncate text-[11px] text-text-dim">{localeSiteName(insight().highest.site)}</p>
                      </div>
                    </div>
                    <p class="mt-4 text-[12px] text-text-dim">
                      {t('page_overview.spotlight.difference')}: <span class="font-bold text-text">{formatMoney(insight().spread)}</span>
                    </p>
                  </>
                )}
              </Show>
            </article>
          </section>

          <section class="rounded-xl border border-white/10 bg-surface-panel p-5">
            <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 class="font-montserrat-black text-[16px] text-text">{t('page_overview.watchlist.title')}</h2>
                <p class="mt-1 text-[12px] text-text-dim">{t('page_overview.watchlist.subtitle')}</p>
              </div>
              <button type="button" onClick={() => navigate('/search')} class="text-[12px] font-semibold text-[#78d797] hover:underline">
                {t('page_overview.watchlist.compare')}
              </button>
            </div>
            <Show when={insights().length > 0} fallback={<p class="py-8 text-center text-[13px] text-text-dim">{t('page_overview.watchlist.empty')}</p>}>
              <div class="grid grid-cols-1 gap-2 lg:grid-cols-2 2xl:grid-cols-3">
                {insights().slice(0, 3).map((insight) => (
                  <button
                    type="button"
                    onClick={() => navigate('/search')}
                    class="group flex min-w-0 items-center justify-between gap-4 rounded-lg border border-white/5 bg-black/15 p-3 text-left transition-colors hover:border-accent/40 hover:bg-black/25"
                  >
                    <span class="min-w-0">
                      <span class="block truncate text-[13px] font-semibold text-text">{insight.product.name}</span>
                      <span class="mt-1 block truncate text-[11px] text-text-dim">{insight.product.brand} · {insight.product.mpn}</span>
                    </span>
                    <span class="shrink-0 text-right">
                      <span class="block font-montserrat-black text-[14px] text-[#78d797]">{formatMoney(insight.best.price)}</span>
                      <span class="mt-1 block text-[10px] text-text-dim">{t('page_overview.watchlist.bestAt')} {localeSiteName(insight.best.site)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Show>
          </section>
        </div>
      </div>
    </AppShell>
  )
}
