import type { AppInfo } from '../shared/domain'

export interface CatalogProduct {
  ean: string
  brand: string
  mpn: string
  name: string
}

export interface ProductOffer {
  site_key: string
  url: string
}

export interface ToolWatcherApi {
  getInfo(): Promise<AppInfo>
  openExternal(url: string): Promise<boolean>
  searchProducts(query: string, limit?: number): Promise<CatalogProduct[]>
  getProductOffers(ean: string, mpn: string, brand: string): Promise<ProductOffer[]>
  captureBugReport(reportJson: string): Promise<boolean>
  onNavigate(callback: (path: string) => void): () => void
}

declare global {
  interface Window {
    toolwatcher?: ToolWatcherApi
  }
}

export {}
