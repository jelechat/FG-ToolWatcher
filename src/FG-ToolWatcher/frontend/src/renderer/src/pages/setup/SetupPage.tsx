import { createSignal, onCleanup, onMount, Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { MinimalLayout } from '../../components/layout/MinimalLayout'
import { Spinner } from '../../components/ui/Spinner'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { useI18n } from '../../i18n'
import { getServices } from '../../services'

const STEP_KEYS = [
  'page_setup_start.text',
  'page_setup_step1.text',
  'page_setup_step2.text',
  'page_setup_step3.text',
  'page_setup_step4.text',
  'page_setup_step5.text',
] as const

const STEP_DURATION = 500

/**
 * Setup screen: simulated start-up sequence with a spinner and a step label.
 *
 * On the first launch (no profile yet) the user is sent to the onboarding
 * screen, otherwise straight to the dashboard.
 */
export function SetupPage() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const services = getServices()

  const [step, setStep] = createSignal(0)
  const [done, setDone] = createSignal(false)
  const [error, setError] = createSignal(false)

  let timers: ReturnType<typeof setTimeout>[] = []

  /** Destination once the setup is over: onboarding on first launch. */
  const destination = async (): Promise<string> => {
    const hasProfile = await services.profile.exists()
    return hasProfile ? '/dashboard' : '/onboarding'
  }

  const goToApp = async () => {
    const target = await destination()
    navigate(target)
  }

  const finish = async () => {
    setDone(true)
    const timer = setTimeout(() => void goToApp(), 900)
    timers.push(timer)
  }

  const progress = () => done() ? 100 : Math.round(((step() + 1) / STEP_KEYS.length) * 100)

  onMount(() => {
    try {
      STEP_KEYS.forEach((_key, index) => {
        const timer = setTimeout(() => {
          if (index === STEP_KEYS.length - 1) void finish()
          else setStep(index + 1)
        }, STEP_DURATION * (index + 1))
        timers.push(timer)
      })
    } catch (cause) {
      console.error('[setup] failed', cause)
      setError(true)
    }
  })

  onCleanup(() => timers.forEach((timer) => clearTimeout(timer)))

  return (
    <MinimalLayout>
      <section class="mx-auto w-full max-w-[560px] rounded-2xl border border-white/10 bg-[#202124]/85 px-6 py-7 shadow-2xl backdrop-blur sm:px-10 sm:py-9">
        <div class="flex items-center justify-center gap-4">
          <Icon name="FG" color="white" size={52} class="opacity-90" />
          <div>
            <p class="mb-1 text-[10px] font-semibold uppercase tracking-[2px] text-accent">{t('page_setup.eyebrow')}</p>
            <h1 class="font-montserrat-black text-[27px] leading-tight tracking-[1px] text-text">
              {t('page_setup.title')}
            </h1>
          </div>
        </div>

        <div class="mt-8 flex min-h-[150px] flex-col items-center justify-center gap-4 rounded-xl border border-white/5 bg-black/10 px-4 py-5">
          <Show
            when={!error()}
            fallback={<p class="text-center font-montserrat-semibold text-[14px] text-error">{t('page_setup.error')}</p>}
          >
            <Show
              when={!done()}
              fallback={
                <span class="flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-[24px] text-accent" aria-hidden="true">
                  ✓
                </span>
              }
            >
              <span class="flex h-12 w-12 items-center justify-center rounded-full border border-accent/20 bg-accent/5">
                <Spinner radius={20} dotSize={6} color="#00ad4b" />
              </span>
            </Show>
            <p class="min-h-[40px] max-w-[430px] text-center font-montserrat-semibold text-[14px] leading-relaxed text-text">
              {done() ? t('page_setup_complete.text') : t(STEP_KEYS[step()])}
            </p>
          </Show>
        </div>

        <Show when={!error()}>
          <div class="mt-5">
            <div class="mb-2 flex items-center justify-between text-[11px] text-text-dim">
              <span>{t('page_setup.progress.label')}</span>
              <span>{done() ? STEP_KEYS.length : step() + 1} / {STEP_KEYS.length}</span>
            </div>
            <div
              class="h-1.5 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress()}
              aria-label={t('page_setup.progress.label')}
            >
              <div class="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${progress()}%` }} />
            </div>
          </div>
        </Show>

        <div class="mt-6 flex justify-center">
          <Button variant="secondary" size="sm" onClick={() => void goToApp()}>
            {t('page_setup.skip.button')}
          </Button>
        </div>
      </section>
    </MinimalLayout>
  )
}
