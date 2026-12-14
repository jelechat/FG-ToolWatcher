import { Match, Switch } from 'solid-js'
import { useNavigate, useParams } from '@solidjs/router'
import { AppShell } from '../../components/layout/AppShell'
import { SettingsSidebar } from '../../components/layout/SettingsSidebar'
import { GeneralPage } from './general/GeneralPage'
import { WebsitesPage } from './websites/WebsitesPage'
import { SettingsProfilePage } from './profile/SettingsProfilePage'
import { SystemPage } from './system/SystemPage'
import { AIPage } from './ai/AIPage'
import { SupportPage } from './support/SupportPage'

const SECTIONS = ['general', 'websites', 'profile', 'system', 'support', 'ai'] as const
type Section = (typeof SECTIONS)[number]

function isSection(value: string | undefined): value is Section {
  return SECTIONS.includes(value as Section)
}

/**
 * Settings shell: sidebar + independently scrollable settings content.
 */
export function SettingsPage() {
  const params = useParams<{ section?: string }>()
  const navigate = useNavigate()

  const active = (): Section => (isSection(params.section) ? params.section : 'general')

  return (
    <AppShell>
      <div class="flex h-full gap-4 p-3 xl:gap-5 xl:p-4">
        <SettingsSidebar active={active()} onSelect={(key) => navigate(`/settings/${key}`)} />
        <div class="min-h-0 min-w-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#17191a]/75 p-2 shadow-sm">
          <div class="h-full overflow-y-auto rounded-xl p-3 xl:p-6">
            <div class="mx-auto w-full max-w-[920px]">
              <Switch>
                <Match when={active() === 'general'}>
                  <GeneralPage />
                </Match>
                <Match when={active() === 'websites'}>
                  <WebsitesPage />
                </Match>
                <Match when={active() === 'profile'}>
                  <SettingsProfilePage />
                </Match>
                <Match when={active() === 'system'}>
                  <SystemPage />
                </Match>
                <Match when={active() === 'support'}>
                  <SupportPage />
                </Match>
                <Match when={active() === 'ai'}>
                  <AIPage />
                </Match>
              </Switch>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
