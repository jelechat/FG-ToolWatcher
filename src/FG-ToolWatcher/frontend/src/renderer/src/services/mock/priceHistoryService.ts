import { PRICE_SITES, type PriceSite, type Product } from '@shared/domain'
import type { PriceHistoryProduct, PriceHistoryService, PriceSnapshot } from '../contracts'
import { delay } from './productService'

const STORAGE_KEY = 'toolwatcher.price-history'

function productKey(product: Pick<Product, 'ean' | 'mpn' | 'name'>): string {
  return `${product.ean.trim().toLowerCase()}|${product.mpn.trim().toLowerCase()}|${product.name.trim().toLowerCase()}`
}

function readSnapshots(): PriceSnapshot[] {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is PriceSnapshot =>
      typeof item === 'object' && item !== null &&
      'productKey' in item && typeof item.productKey === 'string' &&
      'productName' in item && typeof item.productName === 'string' &&
      'brand' in item && typeof item.brand === 'string' &&
      'ean' in item && typeof item.ean === 'string' &&
      'mpn' in item && typeof item.mpn === 'string' &&
      'site' in item && PRICE_SITES.includes(item.site as PriceSite) &&
      'priceHTVA' in item && (typeof item.priceHTVA === 'number' || item.priceHTVA === null) &&
      'priceTTC' in item && (typeof item.priceTTC === 'number' || item.priceTTC === null) &&
      'recordedAt' in item && typeof item.recordedAt === 'string',
    )
  } catch {
    return []
  }
}

/** Browser-persisted demo adapter. The production adapter will write to the client database. */
export class MockPriceHistoryService implements PriceHistoryService {
  private snapshots = readSnapshots()

  private persist(): void {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(this.snapshots))
    } catch {
      // Persistence may be unavailable in private browser contexts.
    }
  }

  async listProducts(): Promise<PriceHistoryProduct[]> {
    const products = new Map<string, PriceHistoryProduct>()
    for (const snapshot of this.snapshots) {
      products.set(snapshot.productKey, {
        key: snapshot.productKey,
        name: snapshot.productName,
        brand: snapshot.brand,
        ean: snapshot.ean,
        mpn: snapshot.mpn,
      })
    }
    return delay([...products.values()].sort((a, b) => a.name.localeCompare(b.name)))
  }

  async getForProduct(key: string): Promise<PriceSnapshot[]> {
    return delay(
      this.snapshots
        .filter((snapshot) => snapshot.productKey === key)
        .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
        .map((snapshot) => ({ ...snapshot })),
    )
  }

  async recordSnapshot(products: Product[]): Promise<number> {
    const timestamp = new Date().toISOString()
    const newSnapshots: PriceSnapshot[] = []

    for (const product of products) {
      const key = productKey(product)
      for (const site of PRICE_SITES) {
        const priceHTVA = product.priceHTVA[site]
        const priceTTC = product.priceTTC[site]
        if (typeof priceHTVA !== 'number' && typeof priceTTC !== 'number') continue
        newSnapshots.push({
          productKey: key,
          productName: product.name,
          brand: product.brand,
          ean: product.ean,
          mpn: product.mpn,
          site,
          priceHTVA: typeof priceHTVA === 'number' ? priceHTVA : null,
          priceTTC: typeof priceTTC === 'number' ? priceTTC : null,
          recordedAt: timestamp,
        })
      }
    }

    this.snapshots = [...this.snapshots, ...newSnapshots]
    this.persist()
    return delay(newSnapshots.length)
  }
}
