import type { TrackedWebsite, WebsiteStatusService } from '../contracts'
import { delay } from './productService'

const STORAGE_KEY = 'toolwatcher.websites'

const DEFAULT_WEBSITES: TrackedWebsite[] = [
  ['CIPAC', 'https://www.cipac.be', false],
  ['CLABOTS', 'https://www.clabots.be', true],
  ['FIXAMI', 'https://www.fixami.be', true],
  ['KLIUM', 'https://www.klium.be', true],
  ['LECOT', 'https://www.lecot.be', true],
  ['TOOLNATION', 'https://www.toolnation.fr', true],
].map(([name, url, available]) => ({
  id: String(name).toLowerCase(),
  name: String(name),
  url: String(url),
  enabled: true,
  readiness: 'ready' as const,
  availability: available ? 'available' as const : 'unavailable' as const,
}))

function copyWebsites(websites: TrackedWebsite[]): TrackedWebsite[] {
  return websites.map((website) => ({ ...website }))
}

function readWebsites(): TrackedWebsite[] {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY)
    if (!raw) return copyWebsites(DEFAULT_WEBSITES)
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return copyWebsites(DEFAULT_WEBSITES)

    const websites = value.filter((item): item is TrackedWebsite =>
      typeof item === 'object' && item !== null &&
      'id' in item && typeof item.id === 'string' &&
      'name' in item && typeof item.name === 'string' &&
      'url' in item && typeof item.url === 'string' &&
      'enabled' in item && typeof item.enabled === 'boolean' &&
      'readiness' in item && (item.readiness === 'ready' || item.readiness === 'configuration_required') &&
      'availability' in item && (item.availability === 'available' || item.availability === 'unavailable' || item.availability === 'unknown'),
    )
    return copyWebsites(websites)
  } catch {
    return copyWebsites(DEFAULT_WEBSITES)
  }
}

function deriveName(hostname: string): string {
  const label = hostname.replace(/^www\./i, '').split('.')[0].replace(/[-_]+/g, ' ')
  return label.replace(/\b\w/g, (letter) => letter.toUpperCase())
}

/** Local demonstration adapter; real discovery and health checks belong to Filon/backend. */
export class MockWebsiteStatusService implements WebsiteStatusService {
  private websites = readWebsites()

  private persist(): void {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(this.websites))
    } catch {
      // Persistence is optional in browser preview environments.
    }
  }

  async list(): Promise<TrackedWebsite[]> {
    return delay(copyWebsites(this.websites), 120)
  }

  async add(rawUrl: string): Promise<TrackedWebsite> {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Unsupported website protocol')
    }

    const url = parsed.origin
    if (this.websites.some((website) => new URL(website.url).origin === url)) {
      throw new Error('Website already added')
    }

    const hostname = parsed.hostname.toLowerCase()
    const website: TrackedWebsite = {
      id: hostname,
      name: deriveName(hostname),
      url,
      enabled: true,
      // The demo simulates a successful Filon setup; no real crawl is performed.
      readiness: 'ready',
      availability: 'unknown',
    }
    this.websites = [...this.websites, website]
    this.persist()
    return delay({ ...website }, 900)
  }

  async remove(id: string): Promise<void> {
    this.websites = this.websites.filter((website) => website.id !== id)
    this.persist()
  }

  async setEnabled(id: string, enabled: boolean): Promise<TrackedWebsite[]> {
    this.websites = this.websites.map((website) =>
      website.id === id ? { ...website, enabled } : website,
    )
    this.persist()
    return delay(copyWebsites(this.websites), 120)
  }

  async checkAll(): Promise<TrackedWebsite[]> {
    this.websites = this.websites.map((website) => ({
      ...website,
      // Keep the familiar demo state while making custom domains appear reachable.
      availability: website.id === 'cipac' ? 'unavailable' : 'available',
    }))
    this.persist()
    return delay(copyWebsites(this.websites), 650)
  }
}
