import { For, Show } from 'solid-js'
import { PRICE_SITES, type PriceSite, type Product, type TaxMode } from '@shared/domain'
import { useI18n } from '../../i18n'
import { formatPrice } from '../../lib/format'

interface Offer {
  site: PriceSite
  price: number
}

export interface PriceComparisonGraphProps {
  products: Product[]
  visibleSites: PriceSite[]
  taxMode: TaxMode
}

const SITE_LABEL_KEYS: Record<PriceSite, string> = {
  Clabots: 'page_dashboard.table.clabots',
  Fixami: 'page_dashboard.table.fixami',
  Klium: 'page_dashboard.table.klium',
  Lecot: 'page_dashboard.table.lecot',
  Toolnation: 'page_dashboard.table.toolnation',
}

/** Bar comparison of the searched products' current offers. */
export function PriceComparisonGraph(props: PriceComparisonGraphProps) {
  const { t } = useI18n()

  const offersFor = (product: Product): Offer[] => {
    const prices = props.taxMode === 'TTC' ? product.priceTTC : product.priceHTVA
    return PRICE_SITES.filter((site) => props.visibleSites.includes(site)).flatMap((site) => {
      const price = prices[site]
      return typeof price === 'number' && Number.isFinite(price) ? [{ site, price }] : []
    })
  }

  return (
    <div class="flex h-full w-full flex-col overflow-y-auto rounded-[6px] border border-border bg-surface/40 p-4">
      <header class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="font-montserrat-semibold text-[14px] text-text">{t('page_dashboard.graph.title')}</h2>
        <span class="text-[11px] text-text-dim">{t('page_dashboard.graph.subtitle')}</span>
      </header>
      <Show
        when={props.products.length > 0}
        fallback={<div class="flex flex-1 items-center justify-center text-center text-[13px] text-text-dim">{t('page_dashboard.graph.empty')}</div>}
      >
        <div class="grid gap-3 xl:grid-cols-2">
          <For each={props.products}>
            {(product) => {
              const offers = () => offersFor(product)
              const best = () => Math.min(...offers().map((offer) => offer.price))
              const max = () => Math.max(...offers().map((offer) => offer.price), 1)
              return (
                <article class="rounded-lg border border-white/10 bg-surface-panel px-4 py-3">
                  <div class="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 class="min-w-0 truncate font-montserrat-semibold text-[12px] text-text">{product.name}</h3>
                    <span class="shrink-0 text-[10px] text-text-dim">{product.mpn}</span>
                  </div>
                  <Show when={offers().length > 0} fallback={<p class="text-[11px] text-text-dim">{t('page_dashboard.graph.noOffers')}</p>}>
                    <div class="flex flex-col gap-2">
                      <For each={offers()}>
                        {(offer) => (
                          <div class="grid grid-cols-[78px_minmax(0,1fr)_70px] items-center gap-2">
                            <span class="truncate text-[10px] text-text-dim">{t(SITE_LABEL_KEYS[offer.site])}</span>
                            <div class="h-2 overflow-hidden rounded-full bg-white/10">
                              <div
                                class={`h-full rounded-full ${offer.price === best() ? 'bg-accent' : 'bg-white/35'}`}
                                style={{ width: `${Math.max(3, (offer.price / max()) * 100)}%` }}
                              />
                            </div>
                            <span class={`text-right text-[10px] ${offer.price === best() ? 'font-semibold text-accent' : 'text-text'}`}>
                              {formatPrice(offer.price)}
                            </span>
                          </div>
                        )}
                      </For>
                    </div>
                  </Show>
                </article>
              )
            }}
          </For>
        </div>
      </Show>
    </div>
  )
}
