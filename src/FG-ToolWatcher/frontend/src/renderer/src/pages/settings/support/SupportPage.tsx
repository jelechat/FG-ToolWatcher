import { createSignal, onMount } from 'solid-js'
import { useLocation } from '@solidjs/router'
import { Button } from '../../../components/ui/Button'
import { Icon } from '../../../components/ui/Icon'
import { LabeledInput } from '../../../components/ui/LabeledInput'
import { PageTitle } from '../../../components/ui/PageTitle'
import { useI18n } from '../../../i18n'
import { isValidEmail } from '../../../lib/validation'
import { getServices } from '../../../services'
import { useToast } from '../../../providers/ToastProvider'
import type { AppInfo } from '@shared/domain'

/** Local mock report form; it never transmits data outside the application. */
export function SupportPage() {
  const { t } = useI18n()
  const { notify } = useToast()
  const location = useLocation()
  const services = getServices()

  const [subject, setSubject] = createSignal('')
  const [description, setDescription] = createSignal('')
  const [contactEmail, setContactEmail] = createSignal('')
  const [includeDiagnostics, setIncludeDiagnostics] = createSignal(false)
  const [appInfo, setAppInfo] = createSignal<AppInfo>()
  const [subjectError, setSubjectError] = createSignal('')
  const [descriptionError, setDescriptionError] = createSignal('')
  const [emailError, setEmailError] = createSignal('')
  const [sending, setSending] = createSignal(false)

  onMount(() => {
    void services.profile.get().then((profile) => setContactEmail(profile.mail)).catch(() => undefined)
    void globalThis.window?.toolwatcher?.getInfo().then(setAppInfo).catch(() => undefined)
  })

  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    const cleanSubject = subject().trim()
    const cleanDescription = description().trim()
    const cleanEmail = contactEmail().trim()
    setSubjectError(cleanSubject ? '' : t('page_support.error.subject'))
    setDescriptionError(cleanDescription ? '' : t('page_support.error.description'))
    setEmailError(cleanEmail && !isValidEmail(cleanEmail) ? t('page_profile.email.invalid') : '')
    if (!cleanSubject || !cleanDescription || (cleanEmail && !isValidEmail(cleanEmail))) return

    setSending(true)
    try {
      await services.bugReport.submit({
        subject: cleanSubject,
        description: cleanDescription,
        contactEmail: cleanEmail,
        diagnostics: includeDiagnostics()
          ? {
              appVersion: appInfo()?.version ?? '0.1.0',
              platform: appInfo()?.platform ?? 'Unknown',
              page: location.pathname,
            }
          : undefined,
      })
      setSubject('')
      setDescription('')
      notify(t('page_support.mock.success'), 5000)
    } finally {
      setSending(false)
    }
  }

  return (
    <div class="mx-auto flex w-full max-w-[800px] flex-col gap-5 pb-10">
      <div>
        <PageTitle>{t('page_settings_support.title')}</PageTitle>
        <p class="mt-1 text-[13px] text-text-dim">{t('page_settings_support.subtitle')}</p>
      </div>

      <div class="flex gap-3 rounded-lg border border-[#d99a32]/40 bg-[#d99a32]/10 p-4">
        <Icon name="bug" color="white" size={20} />
        <div>
          <p class="font-montserrat-semibold text-[13px] text-text">{t('page_support.mock.title')}</p>
          <p class="mt-1 text-[12px] leading-relaxed text-text-dim">{t('page_support.mock.description')}</p>
        </div>
      </div>

      <section class="rounded-xl border border-white/10 bg-surface-panel p-5 xl:p-6">
      <form class="flex flex-col gap-5" onSubmit={(event) => void submit(event)}>
        <LabeledInput
          id="bug-report-subject"
          label={t('page_support.subject')}
          value={subject()}
          error={subjectError()}
          onInput={(value) => {
            setSubject(value)
            setSubjectError('')
          }}
        />

        <label class="flex w-full flex-col items-center gap-2">
          <span class="font-montserrat-semibold text-label text-text-dim">{t('page_support.description')}</span>
          <textarea
            id="bug-report-description"
            value={description()}
            onInput={(event) => {
              setDescription(event.currentTarget.value)
              setDescriptionError('')
            }}
            rows={6}
            class={[
              'w-[520px] max-w-full resize-y rounded-[8px] border bg-[#333333] px-3 py-2 text-text',
              'placeholder:text-text-dim focus:border-2 focus:border-accent focus:outline-none',
              descriptionError() ? 'border-error' : 'border-[#cccccc]',
            ].join(' ')}
            placeholder={t('page_support.description.placeholder')}
          />
          {descriptionError() && <span class="text-[12px] text-error">{descriptionError()}</span>}
        </label>

        <LabeledInput
          id="bug-report-email"
          label={t('page_support.contactEmail')}
          type="email"
          value={contactEmail()}
          error={emailError()}
          onInput={(value) => {
            setContactEmail(value)
            setEmailError('')
          }}
        />

        <label class="mx-auto flex w-[520px] max-w-full cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
          <input
            type="checkbox"
            checked={includeDiagnostics()}
            onChange={(event) => setIncludeDiagnostics(event.currentTarget.checked)}
            class="mt-1 h-4 w-4 accent-[#00913e]"
          />
          <span>
            <span class="block text-[13px] font-semibold text-text">{t('page_support.diagnostics.title')}</span>
            <span class="mt-1 block text-[11px] leading-relaxed text-text-dim">{t('page_support.diagnostics.description')}</span>
          </span>
        </label>

        <div class="flex justify-center">
          <Button type="submit" variant="primary" disabled={sending()}>
            <Icon name="bug" color="black" size={17} />
            {sending() ? t('page_support.sending') : t('page_support.submit')}
          </Button>
        </div>
      </form>
      </section>
    </div>
  )
}
