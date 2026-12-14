import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { AppShell } from '../../components/layout/AppShell'
import { PriceHistoryChart, type HistoryChartType } from '../../components/history/PriceHistoryChart'
import { PageTitle } from '../../components/ui/PageTitle'
import { Button } from '../../components/ui/Button'
import { TaxSwitch } from '../../components/dashboard/TaxSwitch'
import { useI18n } from '../../i18n'
import { getServices, type PriceHistoryProduct, type PriceSnapshot } from '../../services'
import { setTaxMode, taxMode } from '../../stores/ui'

type HistoryScope = 'product' | 'brand'

/** Price history from persisted observations only. */
export function PriceHistoryPage() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const history = getServices().priceHistory
  const [products, setProducts] = createSignal<PriceHistoryProduct[]>([])
  const [productKey, setProductKey] = createSignal('')
  const [brand, setBrand] = createSignal('')
  const [scope, setScope] = createSignal<HistoryScope>('product')
  const [chartType, setChartType] = createSignal<HistoryChartType>('bars')
  const [snapshots, setSnapshots] = createSignal<PriceSnapshot[]>([])
  const [captureTime, setCaptureTime] = createSignal('')
  const [loading, setLoading] = createSignal(true)

  onMount(async () => {
    const savedProducts = await history.listProducts()
    setProducts(savedProducts)
    if (savedProducts[0]) {
      setProductKey(savedProducts[0].key)
      setBrand(savedProducts[0].brand)
    }
    setLoading(false)
  })

  const brands = createMemo(() => [...new Set(products().map((product) => product.brand))].sort((a, b) => a.localeCompare(b)))
  const visibleProducts = createMemo(() => {
    if (scope() === 'brand') return products().filter((product) => product.brand === brand())
    return products().filter((product) => product.key === productKey())
  })

  createEffect(() => {
    const visible = visibleProducts()
    let active = true
    if (visible.length === 0) {
      setSnapshots([])
      return
    }
    void Promise.all(visible.map((product) => history.getForProduct(product.key))).then((results) => {
      if (active) setSnapshots(results.flat())
    })
    onCleanup(() => { active = false })
  })

  const captures = createMemo(() => [...new Set(snapshots().map((snapshot) => snapshot.recordedAt))].sort().reverse())
  createEffect(() => {
    const availableCaptures = captures()
    if (availableCaptures.length > 0 && !availableCaptures.includes(captureTime())) {
      setCaptureTime(availableCaptures[0])
    }
  })

  const savedRecords = createMemo(() => snapshots().filter((snapshot) =>
    typeof (taxMode() === 'TTC' ? snapshot.priceTTC : snapshot.priceHTVA) === 'number',
  ).length)

  const formatDate = (time: string) => {
    const locale = lang() === 'NL' ? 'nl-BE' : lang() === 'EN' ? 'en-GB' : 'fr-BE'
    return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      .format(new Date(time))
  }

  return (
    <AppShell>
      <div class="flex h-full flex-col gap-5 overflow-y-auto p-7">
        <header class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <PageTitle>{t('page_menu.navigation.history')}</PageTitle>
            <p class="mt-2 text-[14px] text-text-dim">{t('page_history.subtitle')}</p>
          </div>
          <Show when={products().length > 0}>
            <TaxSwitch mode={taxMode()} onChange={setTaxMode} />
          </Show>
        </header>

        <Show when={!loading()} fallback={
          <div class="flex min-h-[300px] flex-1 items-center justify-center rounded-xl border border-white/10 bg-surface-panel text-[13px] text-text-dim">
            {t('common.loading')}
          </div>
        }>
          <Show when={products().length > 0} fallback={
            <section class="flex min-h-[340px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/40 px-8 text-center">
              <h2 class="font-montserrat-semibold text-[16px] text-text">{t('page_history.empty.title')}</h2>
              <p class="mt-2 max-w-[540px] text-[13px] leading-relaxed text-text-dim">{t('page_history.empty.description')}</p>
              <Button variant="primary" class="mt-5" onClick={() => navigate('/search')}>
                {t('page_history.empty.action')}
              </Button>
            </section>
          }>
            <section class="grid gap-3 rounded-xl border border-white/10 bg-surface-panel p-4 sm:grid-cols-2 xl:grid-cols-4">
              <label class="flex min-w-0 flex-col gap-1.5">
                <span class="text-[11px] font-semibold text-text-dim">{t('page_history.scope')}</span>
                <select
                  class="h-10 w-full rounded-lg border border-border-light bg-button-secondary-bg px-3 text-[13px] text-text focus:border-accent focus:outline-none"
                  value={scope()}
                  onChange={(event) => setScope(event.currentTarget.value as HistoryScope)}
                >
                  <option value="product">{t('page_history.scope.product')}</option>
                  <option value="brand">{t('page_history.scope.brand')}</option>
                </select>
              </label>

              <Show when={scope() === 'product'}>
                <label class="flex min-w-0 flex-col gap-1.5">
                  <span class="text-[11px] font-semibold text-text-dim">{t('page_history.product')}</span>
                  <select
                    class="h-10 w-full rounded-lg border border-border-light bg-button-secondary-bg px-3 text-[13px] text-text focus:border-accent focus:outline-none"
                    value={productKey()}
                    onChange={(event) => setProductKey(event.currentTarget.value)}
                  >
                    <For each={products()}>
                      {(product) => <option value={product.key}>{product.name} · {product.mpn}</option>}
                    </For>
                  </select>
                </label>
              </Show>

              <Show when={scope() === 'brand'}>
                <label class="flex min-w-0 flex-col gap-1.5">
                  <span class="text-[11px] font-semibold text-text-dim">{t('page_history.brand')}</span>
                  <select
                    class="h-10 w-full rounded-lg border border-border-light bg-button-secondary-bg px-3 text-[13px] text-text focus:border-accent focus:outline-none"
                    value={brand()}
                    onChange={(event) => setBrand(event.currentTarget.value)}
                  >
                    <For each={brands()}>{(savedBrand) => <option value={savedBrand}>{savedBrand}</option>}</For>
                  </select>
                </label>
              </Show>

              <label class="flex min-w-0 flex-col gap-1.5">
                <span class="text-[11px] font-semibold text-text-dim">{t('page_history.chartType')}</span>
                <select
                  class="h-10 w-full rounded-lg border border-border-light bg-button-secondary-bg px-3 text-[13px] text-text focus:border-accent focus:outline-none"
                  value={chartType()}
                  onChange={(event) => setChartType(event.currentTarget.value as HistoryChartType)}
                >
                  <option value="bars">{t('page_history.chart.bars')}</option>
                  <option value="trend">{t('page_history.chart.trend')}</option>
                </select>
              </label>

              <Show when={chartType() === 'bars' && scope() === 'product' && captures().length > 0}>
                <label class="flex min-w-0 flex-col gap-1.5">
                  <span class="text-[11px] font-semibold text-text-dim">{t('page_history.capture')}</span>
                  <select
                    class="h-10 w-full rounded-lg border border-border-light bg-button-secondary-bg px-3 text-[13px] text-text focus:border-accent focus:outline-none"
                    value={captureTime()}
                    onChange={(event) => setCaptureTime(event.currentTarget.value)}
                  >
                    <For each={captures()}>
                      {(capture) => <option value={capture}>{formatDate(capture)}</option>}
                    </For>
                  </select>
                </label>
              </Show>

              <div class="flex items-end justify-end text-right text-[11px] text-text-dim">
                <div>
                  <p>{t('page_history.savedRecords')}</p>
                  <p class="mt-1 font-semibold text-text">{savedRecords()}</p>
                </div>
              </div>
            </section>

            <Show when={scope() === 'brand'}>
              <p class="-mt-2 text-[11px] leading-relaxed text-text-dim">{t('page_history.brandNote')}</p>
            </Show>

            <Show when={visibleProducts().length > 0 && snapshots().length > 0} fallback={
              <section class="flex min-h-[300px] flex-1 items-center justify-center rounded-xl border border-dashed border-border bg-surface/40 px-8 text-center text-[13px] text-text-dim">
                {t('page_history.noSnapshots')}
              </section>
            }>
              <div class="grid gap-4 xl:grid-cols-2">
                <For each={visibleProducts()}>
                  {(product) => (
                    <PriceHistoryChart
                      product={product}
                      snapshots={snapshots().filter((snapshot) => snapshot.productKey === product.key)}
                      chartType={chartType()}
                      taxMode={taxMode()}
                      captureTime={scope() === 'brand' ? undefined : captureTime()}
                    />
                  )}
                </For>
              </div>
            </Show>
          </Show>
        </Show>
      </div>
    </AppShell>
  )
}
