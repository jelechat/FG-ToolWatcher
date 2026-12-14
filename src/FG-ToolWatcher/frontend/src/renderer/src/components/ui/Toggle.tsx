import { Switch } from '@kobalte/core/switch'
import { Show } from 'solid-js'

export interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Title of the setting. */
  label: string
  /** Optional description under the title. */
  description?: string
  disabled?: boolean
}

/**
 * iOS-like pill toggle (Kobalte Switch) used by the General settings page.
 * ON: #007e2d with a 3px black border, OFF: #cccccc.
 */
export function Toggle(props: ToggleProps) {
  return (
    <Switch
      checked={props.checked}
      onChange={props.onChange}
      disabled={props.disabled}
      class="flex w-full items-center justify-between gap-5 rounded-xl border border-white/10 bg-surface-panel px-4 py-4 transition-colors hover:border-white/15"
    >
      <Switch.Input class="sr-only" />
      <div class="flex min-w-0 flex-col gap-1">
        <Switch.Label class="font-montserrat-semibold text-[14px] text-text">
          {props.label}
        </Switch.Label>
        <Show when={props.description}>
          <Switch.Description class="text-[12px] leading-relaxed text-text-dim">
            {props.description}
          </Switch.Description>
        </Show>
      </div>
      <Switch.Control
        class="relative h-[28px] w-[52px] shrink-0 cursor-pointer rounded-[14px] border-[3px] border-black transition-colors
               data-[checked]:bg-accent-active data-[unchecked]:bg-[#cccccc]
               disabled:cursor-not-allowed disabled:bg-disabled-bg"
      >
        <Switch.Thumb
          class="block h-[22px] w-[22px] rounded-full bg-white transition-transform
                 data-[checked]:translate-x-[24px] data-[unchecked]:translate-x-0"
        />
      </Switch.Control>
    </Switch>
  )
}
