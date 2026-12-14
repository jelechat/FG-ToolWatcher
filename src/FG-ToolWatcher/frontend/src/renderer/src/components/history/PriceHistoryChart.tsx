import { For, Show } from 'solid-js'
import { PRICE_SITES, type PriceSite, type TaxMode } from '@shared/domain'
import type { PriceHistoryProduct, PriceSnapshot } from '../../services'
import { useI18n } from '../../i18n'

export type HistoryChartType = 'bars' | 'trend'

interface PriceHistoryChartProps {
  product: PriceHistoryProduct
  snapshots: PriceSnapshot[]
  chartType: HistoryChartType
  taxMode: TaxMode
  captureTime?: string
}

const SITE_LABEL_KEYS: Record<PriceSite, string> = {
  Clabots: 'page_dashboard.table.clabots',
  Fixami: 'page_dashboard.table.fixami',
  Klium: 'page_dashboard.table.klium',
  Lecot: 'page_dashboard.table.lecot',
  Toolnation: 'page_dashboard.table.toolnation',
}

const SITE_COLORS: Record<PriceSite, string> = {
  Clabots: '#57b7ff',
  Fixami: '#56cf8a',
  Klium: '#c69aff',
  Lecot: '#ffb65c',
  Toolnation: '#ff7777',
}

const CHART = { left: 78, right: 24, top: 24, bottom: 48, width: 900, height: 340 }

export function PriceHistoryChart(props: PriceHistoryChartProps) {
  const { t, lang } = useI18n()

  const points = () => props.snapshots
    .map((snapshot) => ({
      ...snapshot,
      value: props.taxMode === 'TTC' ? snapshot.priceTTC : snapshot.priceHTVA,
    }))
    .filter((snapshot): snapshot is typeof snapshot & { value: number } =>
      typeof snapshot.value === 'number' && Number.isFinite(snapshot.value),
    )

  const captures = () => [...new Set(points().map((point) => point.recordedAt))].sort()
  const selectedCapture = () => {
    const available = captures()
    if (props.captureTime && available.includes(props.captureTime)) return props.captureTime
    return available.at(-1) ?? ''
  }
  const capturedPoints = () => points().filter((point) => point.recordedAt === selectedCapture())
  const maxBarPrice = () => Math.max(1, ...capturedPoints().map((point) => point.value))
  const barPlot = { left: CHART.left, top: CHART.top, width: CHART.width - CHART.left - CHART.right, height: CHART.height - CHART.top - CHART.bottom }
  const barSlotWidth = barPlot.width / PRICE_SITES.length
  const barWidth = Math.min(74, barSlotWidth * 0.5)
  const barY = (value: number) => barPlot.top + (1 - value / maxBarPrice()) * barPlot.height

  const trendTimes = () => captures()
  const trendValues = () => points()
  const trendMin = () => Math.min(...trendValues().map((point) => point.value))
  const trendMax = () => Math.max(...trendValues().map((point) => point.value))
  const trendRange = () => trendMax() === trendMin() ? Math.max(1, trendMax() * 0.1) : trendMax() - trendMin()
  const trendLow = () => trendMin() - trendRange() * 0.12
  const trendHigh = () => trendMax() + trendRange() * 0.12
  const trendPlot = { left: CHART.left, top: CHART.top, width: CHART.width - CHART.left - CHART.right, height: CHART.height - CHART.top - CHART.bottom }
  const xForTime = (time: string) => {
    const times = trendTimes()
    const index = times.indexOf(time)
    const fraction = times.length <= 1 ? 0.5 : index / (times.length - 1)
    return trendPlot.left + fraction * trendPlot.width
  }
  const yForTrend = (price: number) => trendPlot.top + ((trendHigh() - price) / (trendHigh() - trendLow())) * trendPlot.height
  const trendLabels = () => {
    const times = trendTimes()
    if (times.length <= 3) return times
    return [times[0], times[Math.floor((times.length - 1) / 2)], times[times.length - 1]]
  }
  const formatMoney = (value: number) => {
    const locale = lang() === 'NL' ? 'nl-BE' : lang() === 'EN' ? 'en-BE' : 'fr-BE'
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value)
  }
  const formatDate = (time: string) => {
    const locale = lang() === 'NL' ? 'nl-BE' : lang() === 'EN' ? 'en-GB' : 'fr-BE'
    return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
      .format(new Date(time))
  }
  const trendLine = (site: PriceSite) => trendValues()
    .filter((point) => point.site === site)
    .map((point) => `${xForTime(point.recordedAt)},${yForTrend(point.value)}`)
    .join(' ')

  return (
    <section class="rounded-xl border border-white/10 bg-surface-panel p-4 sm:p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <h2 class="truncate font-montserrat-semibold text-[14px] text-text">{props.product.name}</h2>
          <p class="mt-1 text-[11px] text-text-dim">
            {props.chartType === 'bars' ? t('page_history.chart.barSubtitle') : t('page_history.chart.trendSubtitle')}
          </p>
        </div>
        <span class="rounded-md bg-black/20 px-2 py-1 text-[11px] text-text-dim">
          {props.taxMode === 'TTC' ? t('page_menu_tax_toggle_on.label') : t('page_menu_tax_toggle_off.label')}
        </span>
      </div>

      <Show when={points().length > 0} fallback={
        <div class="flex min-h-[220px] items-center justify-center rounded-lg border border-dashed border-white/10 px-4 text-center text-[12px] text-text-dim">
          {t('page_history.noSnapshots')}
        </div>
      }>
        <div class="w-full overflow-x-auto">
          <Show when={props.chartType === 'bars'} fallback={
            <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} class="min-w-[620px] w-full" role="img" aria-label={t('page_history.chartLabel.trend')}>
              <For each={[0, 1, 2, 3]}>
                {(tick) => {
                  const fraction = tick / 3
                  const y = trendPlot.top + fraction * trendPlot.height
                  const value = trendHigh() - fraction * (trendHigh() - trendLow())
                  return (
                    <g>
                      <line x1={trendPlot.left} x2={CHART.width - CHART.right} y1={y} y2={y} stroke="rgba(255,255,255,0.09)" stroke-width="1" />
                      <text x={trendPlot.left - 10} y={y + 4} text-anchor="end" fill="#aeb4bc" font-size="11">{formatMoney(value)}</text>
                    </g>
                  )
                }}
              </For>
              <For each={trendLabels()}>
                {(time) => <text x={xForTime(time)} y={CHART.height - 12} text-anchor="middle" fill="#aeb4bc" font-size="11">{formatDate(time)}</text>}
              </For>
              <For each={PRICE_SITES}>
                {(site) => {
                  const sitePoints = () => trendValues().filter((point) => point.site === site)
                  return (
                    <g>
                      <polyline points={trendLine(site)} fill="none" stroke={SITE_COLORS[site]} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                      <For each={sitePoints()}>
                        {(point) => <circle cx={xForTime(point.recordedAt)} cy={yForTrend(point.value)} r="4" fill={SITE_COLORS[site]} stroke="#202124" stroke-width="2"><title>{`${t(SITE_LABEL_KEYS[site])}: ${formatMoney(point.value)}`}</title></circle>}
                      </For>
                    </g>
                  )
                }}
              </For>
            </svg>
          }>
            <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} class="min-w-[620px] w-full" role="img" aria-label={t('page_history.chartLabel.bars')}>
              <For each={[0, 1, 2, 3]}>
                {(tick) => {
                  const fraction = tick / 3
                  const y = barPlot.top + fraction * barPlot.height
                  const value = maxBarPrice() * (1 - fraction)
                  return (
                    <g>
                      <line x1={barPlot.left} x2={CHART.width - CHART.right} y1={y} y2={y} stroke="rgba(255,255,255,0.09)" stroke-width="1" />
                      <text x={barPlot.left - 10} y={y + 4} text-anchor="end" fill="#aeb4bc" font-size="11">{formatMoney(value)}</text>
                    </g>
                  )
                }}
              </For>
              <For each={PRICE_SITES}>
                {(site, index) => {
                  const value = () => capturedPoints().find((point) => point.site === site)?.value
                  const x = barPlot.left + barSlotWidth * index() + (barSlotWidth - barWidth) / 2
                  const y = () => value() === undefined ? barPlot.top + barPlot.height : barY(value()!)
                  const height = () => value() === undefined ? 0 : barPlot.top + barPlot.height - y()
                  return (
                    <g>
                      <rect x={x} y={y()} width={barWidth} height={height()} rx="5" fill={SITE_COLORS[site]} fill-opacity={value() === undefined ? 0 : 0.85}>
                        <title>{value() === undefined ? t('page_history.noSitePrice') : `${t(SITE_LABEL_KEYS[site])}: ${formatMoney(value()!)}`}</title>
                      </rect>
                      <text x={x + barWidth / 2} y={CHART.height - 25} text-anchor="middle" fill="#aeb4bc" font-size="11">{t(SITE_LABEL_KEYS[site])}</text>
                      <text x={x + barWidth / 2} y={Math.max(CHART.top + 13, y() - 8)} text-anchor="middle" fill="#f2f2f2" font-size="11" font-weight="600">
                        {value() === undefined ? '—' : formatMoney(value()!)}
                      </text>
                    </g>
                  )
                }}
              </For>
            </svg>
          </Show>
        </div>

        <div class="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4">
          <For each={PRICE_SITES.filter((site) => points().some((point) => point.site === site))}>
            {(site) => (
              <span class="inline-flex items-center gap-2 text-[11px] text-text-dim">
                <span class="h-2.5 w-2.5 rounded-full" style={{ 'background-color': SITE_COLORS[site] }} />
                {t(SITE_LABEL_KEYS[site])}
              </span>
            )}
          </For>
        </div>
      </Show>
    </section>
  )
}
