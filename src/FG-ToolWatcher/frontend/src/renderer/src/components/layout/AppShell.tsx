import { createSignal, Show, type ParentProps } from 'solid-js'
import { useLocation } from '@solidjs/router'
import { BackgroundOverlay } from './BackgroundOverlay'
import { BrandHeader } from './BrandHeader'
import { TopBar } from './TopBar'
import { NavigationSidebar } from './NavigationSidebar'
import { ToastHost } from '../ui/Toast'

export interface AppShellProps extends ParentProps {
  class?: string
}

const [navigationExpanded, setNavigationExpanded] = createSignal(false)

/**
 * Main application shell: background, top bar, brand header and page stack.
 */
export function AppShell(props: AppShellProps) {
  const location = useLocation()
  const disabled = () => location.pathname === '/setup' || location.pathname === '/onboarding'

  return (
    <div class={['relative flex h-full w-full overflow-hidden', props.class].join(' ')}>
      <BackgroundOverlay />
      <Show when={!disabled()}>
        <NavigationSidebar expanded={navigationExpanded()} onToggle={() => setNavigationExpanded(!navigationExpanded())} />
      </Show>
      <div class="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col gap-5 p-[5px]">
        <TopBar disabled={disabled()} />
        <BrandHeader class="-mt-2" />
        <main class="min-h-0 flex-1 overflow-hidden rounded-[6px]">
          {props.children}
        </main>
      </div>
      <ToastHost />
    </div>
  )
}
