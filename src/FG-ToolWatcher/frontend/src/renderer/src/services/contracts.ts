import type {
  CacheDuration,
  GeneralSettings,
  Lang,
  Product,
  PriceSite,
  Settings,
  User,
} from '@shared/domain'

/** Read access to the product catalog, independent of its data source. */
export interface ProductService {
  listProducts(): Promise<Product[]>
  listBrands(): Promise<string[]>
  listCategories(): Promise<string[]>
  search(query: string): Promise<Product[]>
  suggest(query: string): Promise<Product[]>
  byBrand(brand: string): Promise<Product[]>
  byCategory(category: string): Promise<Product[]>
}

/** Read/write access to the user's selected products (the watch list). */
export interface SearchService {
  getCatalog(): Promise<Product[]>
  addToCatalog(product: Product): Promise<Product[]>
  removeFromCatalog(name: string): Promise<Product[]>
  clearCatalog(): Promise<Product[]>
}

/** Read/write access to the application settings. */
export interface SettingsService {
  get(): Promise<Settings>
  save(settings: Settings): Promise<Settings>
  updateGeneral(general: GeneralSettings): Promise<Settings>
  updateWebsites(websites: {
    websites_cache_duration: CacheDuration
  }): Promise<Settings>
  setLanguage(language: Lang): Promise<Settings>
  reset(): Promise<Settings>
}

/** Reachability snapshot for the configured merchant homepages. */
export type WebsiteAvailability = 'available' | 'unavailable' | 'unknown'

export interface TrackedWebsite {
  id: string
  name: string
  url: string
  enabled: boolean
  readiness: 'ready' | 'configuration_required'
  availability: WebsiteAvailability
}

/** Checks merchant availability through the selected service adapter. */
export interface WebsiteStatusService {
  list(): Promise<TrackedWebsite[]>
  add(url: string): Promise<TrackedWebsite>
  remove(id: string): Promise<void>
  setEnabled(id: string, enabled: boolean): Promise<TrackedWebsite[]>
  checkAll(): Promise<TrackedWebsite[]>
}

/** A product with at least one persisted price observation. */
export interface PriceHistoryProduct {
  key: string
  name: string
  brand: string
  ean: string
  mpn: string
}

/** One price captured and saved for a product at a merchant. */
export interface PriceSnapshot {
  productKey: string
  productName: string
  brand: string
  ean: string
  mpn: string
  site: PriceSite
  priceHTVA: number | null
  priceTTC: number | null
  recordedAt: string
}

/** Read persisted observations and record a new completed price check. */
export interface PriceHistoryService {
  listProducts(): Promise<PriceHistoryProduct[]>
  getForProduct(productKey: string): Promise<PriceSnapshot[]>
  recordSnapshot(products: Product[]): Promise<number>
}

/** Read/write access to the user profile. */
export interface ProfileService {
  get(): Promise<User>
  save(user: User): Promise<User>
  /** True when a profile has already been filled in (first launch detection). */
  exists(): Promise<boolean>
}

/** Starts and observes a catalog refresh, regardless of its implementation. */
export interface WatcherService {
  start(): Promise<void>
  stop(): void
  isRunning(): boolean
  progress(): number
  subscribe(listener: (progress: number) => void): () => void
}

/** Sends a report through the configured mail implementation. */
export interface MailService {
  send(to: string, subject: string, body?: string): Promise<void>
}

/** Basic user-submitted issue details, kept separate from e-mail delivery. */
export interface BugReport {
  subject: string
  description: string
  contactEmail: string
  diagnostics?: {
    appVersion: string
    platform: string
    page: string
  }
}

/** Accepts an issue report; delivery is intentionally mocked for now. */
export interface BugReportService {
  submit(report: BugReport): Promise<void>
}
