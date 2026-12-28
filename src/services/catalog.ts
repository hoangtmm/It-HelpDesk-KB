import type {
  Article,
  Category,
} from '../types'

export interface Catalog {
  articles: Article[]
  categories: Category[]
}

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export async function loadCatalog(): Promise<Catalog> {
  const response = await fetch('/api/catalog.php', {
    method: 'GET',

    headers: {
      Accept: 'application/json',
    },

    credentials: 'same-origin',

    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(
      `API Error: ${response.status}`
    )
  }

  const result: ApiResponse<Catalog> =
    await response.json()

  if (!result.success || !result.data) {
    throw new Error(
      result.message || 'Cannot load catalog'
    )
  }

  if (
    !Array.isArray(result.data.categories) ||
    !Array.isArray(result.data.articles)
  ) {
    throw new Error(
      'Invalid API response format'
    )
  }

  return {
    categories: result.data.categories,
    articles: result.data.articles,
  }
}