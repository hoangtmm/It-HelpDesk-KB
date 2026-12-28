import type {
  AdminUser,
  AdminCategory,
  AdminArticle,
} from './types'

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

interface AuthResponse {
  user: AdminUser
  csrf_token: string
}

let csrfToken = ''

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers)

  headers.set('Accept', 'application/json')

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
  })

  let result: ApiResponse<T>

  try {
    result = await response.json()
  } catch {
    throw new ApiError(
      'Invalid server response',
      response.status
    )
  }

  if (!response.ok || !result.success) {
    throw new ApiError(
      result.message || 'Request failed',
      response.status
    )
  }

  return result.data
}

export async function getCsrfToken(): Promise<string> {
  const result = await request<{
    csrf_token: string
  }>('/api/auth/csrf.php')

  csrfToken = result.csrf_token

  return csrfToken
}

export async function getCurrentUser(): Promise<AdminUser> {
  const result = await request<AuthResponse>(
    '/api/auth/me.php'
  )

  csrfToken = result.csrf_token

  return result.user
}

export async function adminLogin(
  username: string,
  password: string
): Promise<AdminUser> {
  await getCsrfToken()

  const result = await request<AuthResponse>(
    '/api/auth/login.php',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        username,
        password,
      }),
    }
  )

  csrfToken = result.csrf_token

  return result.user
}

export async function adminMutation<T>(
  url: string,
  method: string,
  body?: unknown
): Promise<T> {
  const headers = new Headers()

  headers.set('X-CSRF-Token', csrfToken)

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  return request<T>(url, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : JSON.stringify(body),
  })
}

export async function adminLogout(): Promise<void> {
  await adminMutation(
    '/api/auth/logout.php',
    'POST'
  )

  csrfToken = ''
}

export async function getCategories() {
  return request<AdminCategory[]>(
    '/api/admin/categories/index.php'
  )
}

export async function getArticles() {
  return request<AdminArticle[]>(
    '/api/admin/articles/index.php'
  )
}

export async function saveCategory(
  data: unknown,
  id?: string
) {
  const url =
    '/api/admin/categories/index.php' +
    (id ? `?id=${encodeURIComponent(id)}` : '')

  return adminMutation<AdminCategory>(
    url,
    id ? 'PUT' : 'POST',
    data
  )
}

export async function saveArticle(
  data: unknown,
  id?: string
) {
  const url =
    '/api/admin/articles/index.php' +
    (id ? `?id=${encodeURIComponent(id)}` : '')

  return adminMutation<AdminArticle>(
    url,
    id ? 'PUT' : 'POST',
    data
  )
}

export async function setArticleStatus(
  id: string,
  status: AdminArticle['status']
) {
  return adminMutation<AdminArticle>(
    `/api/admin/articles/index.php?id=${encodeURIComponent(id)}`,
    'PATCH',
    { status }
  )
}
export async function adminUpload<T>(
  url: string,
  formData: FormData
): Promise<T> {
  return request<T>(url, {
    method: 'POST',

    headers: {
      'X-CSRF-Token': csrfToken,
    },

    body: formData,
  })
}