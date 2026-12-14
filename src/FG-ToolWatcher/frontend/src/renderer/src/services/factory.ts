import type {
  BugReportService,
  MailService,
  ProductService,
  PriceHistoryService,
  ProfileService,
  SearchService,
  SettingsService,
  WatcherService,
  WebsiteStatusService,
} from './contracts'
import { MockBugReportService } from './mock/bugReportService'
import { MockMailService } from './mock/mailService'
import { MockProductService } from './mock/productService'
import { MockPriceHistoryService } from './mock/priceHistoryService'
import { MockProfileService } from './mock/profileService'
import { MockSearchService } from './mock/searchService'
import { MockSettingsService } from './mock/settingsService'
import { MockWatcherService } from './mock/watcherService'
import { MockWebsiteStatusService } from './mock/websiteStatusService'

export interface Services {
  product: ProductService
  priceHistory: PriceHistoryService
  search: SearchService
  settings: SettingsService
  profile: ProfileService
  watcher: WatcherService
  mail: MailService
  bugReport: BugReportService
  websiteStatus: WebsiteStatusService
}

/**
 * Creates the service container. The UI depends on these contracts; when the
 * Python API is ready, this is the single place that will select its adapters.
 */
export function createServices(): Services {
  return {
    product: new MockProductService(),
    priceHistory: new MockPriceHistoryService(),
    search: new MockSearchService(),
    settings: new MockSettingsService(),
    profile: new MockProfileService(),
    watcher: new MockWatcherService(),
    mail: new MockMailService(),
    bugReport: new MockBugReportService(),
    websiteStatus: new MockWebsiteStatusService(),
  }
}

let instance: Services | undefined

/** Lazily created singleton service container. */
export function getServices(): Services {
  if (!instance) instance = createServices()
  return instance
}

/** Replaces the singleton (used by tests). */
export function setServices(services: Services): void {
  instance = services
}
