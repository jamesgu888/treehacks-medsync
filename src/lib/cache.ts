/**
 * Simple in-memory cache for API responses
 * Useful for reducing redundant API calls to RxNav, PubMed, etc.
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number // time to live in milliseconds
}

class SimpleCache {
  private cache = new Map<string, CacheEntry<unknown>>()
  private maxSize: number
  
  constructor(maxSize = 100) {
    this.maxSize = maxSize
  }
  
  /**
   * Get a cached value
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key) as CacheEntry<T> | undefined
    
    if (!entry) {
      return null
    }
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data
  }
  
  /**
   * Set a cached value
   */
  set<T>(key: string, data: T, ttlMs = 5 * 60 * 1000): void {
    // Evict oldest entries if at capacity
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value
      if (oldestKey) {
        this.cache.delete(oldestKey)
      }
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMs
    })
  }
  
  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    return this.get(key) !== null
  }
  
  /**
   * Delete a cached value
   */
  delete(key: string): boolean {
    return this.cache.delete(key)
  }
  
  /**
   * Clear all cached values
   */
  clear(): void {
    this.cache.clear()
  }
  
  /**
   * Get cache stats
   */
  stats(): { size: number; maxSize: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxSize
    }
  }
}

// Singleton instance for RxNav cache
export const rxnavCache = new SimpleCache(500)

// Singleton instance for evidence cache
export const evidenceCache = new SimpleCache(200)

// Cache key generators
export function rxcuiCacheKey(drugName: string): string {
  return `rxcui:${drugName.toLowerCase().trim()}`
}

export function interactionCacheKey(medications: string[]): string {
  const sorted = [...medications].map(m => m.toLowerCase().trim()).sort()
  return `interactions:${sorted.join(',')}`
}

export function evidenceCacheKey(drug1: string, drug2: string): string {
  const sorted = [drug1, drug2].map(d => d.toLowerCase().trim()).sort()
  return `evidence:${sorted.join(',')}`
}

/**
 * Cached fetch wrapper
 */
export async function cachedFetch<T>(
  cache: SimpleCache,
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = 5 * 60 * 1000
): Promise<T> {
  // Check cache first
  const cached = cache.get<T>(key)
  if (cached !== null) {
    return cached
  }
  
  // Fetch fresh data
  const data = await fetcher()
  
  // Cache the result
  cache.set(key, data, ttlMs)
  
  return data
}
