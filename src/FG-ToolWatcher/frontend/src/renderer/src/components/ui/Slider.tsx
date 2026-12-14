import { Slider } from '@kobalte/core/slider'
import { For } from 'solid-js'

export interface SliderProps {
  /** Index of the current value inside the `labels` array. */
  index: number
  onIndexChange: (index: number) => void
  /** Tick labels (one per step). */
  labels: string[]
  /** Accessible name for the set of cache options. */
  ariaLabel: string
  min?: number
  max?: number
}

/**
 * Range slider used for the cache duration.
 * The slider works on indexes (0..4) mapped to the [0, 1, 3, 7, 14] values.
 */
export function CacheSlider(props: SliderProps) {
  const min = () => props.min ?? 0
  const max = () => props.max ?? (props.labels.length - 1)

  return (
    <div class="flex w-full flex-col gap-2">
      <Slider
        value={[props.index]}
        onChange={(value) => {
          const next = Math.round(value[0] ?? min())
          props.onIndexChange(Math.max(min(), Math.min(max(), next)))
        }}
        minValue={min()}
        maxValue={max()}
        step={1}
        class="w-full"
      >
        <Slider.Track class="relative mx-auto flex h-7 w-4/5 items-center rounded-full bg-transparent">
          <span class="absolute inset-x-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-border" />
          <Slider.Fill class="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-accent" />
          <Slider.Thumb class="relative z-10 block h-5 w-5 rounded-full border-[3px] border-black bg-accent transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50" />
        </Slider.Track>
      </Slider>
      <div class="grid w-full grid-cols-5 gap-1" role="radiogroup" aria-label={props.ariaLabel}>
        <For each={props.labels}>
          {(label, index) => (
            <button
              type="button"
              role="radio"
              aria-checked={props.index === index()}
              onClick={() => props.onIndexChange(index())}
              class={[
                'min-w-0 rounded-md px-1 py-1 text-center text-[11px] leading-4 transition-colors hover:bg-white/5',
                props.index === index() ? 'bg-accent/10 font-semibold text-accent' : 'text-text-dim',
              ].join(' ')}
            >
              {label}
            </button>
          )}
        </For>
      </div>
    </div>
  )
}
