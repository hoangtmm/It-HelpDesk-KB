export interface AdminUser {
  id: string
  username: string
  full_name: string
  email: string | null
  role: 'admin' | 'staff'
}

export interface AdminCategory {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  color: string | null
  sort_order: number | string
  is_active: number | string
  article_count?: number | string
}

export interface AdminArticle {
  id: string
  article_code: string
  category_id: string
  category_name: string
  category_active: number | string
  title: string
  slug: string
  symptoms: string
  causes: string | null
  keywords: string | null
  escalation: string | null
  estimated_minutes: number
  difficulty: 'basic' | 'intermediate' | 'advanced'
  status: 'draft' | 'published' | 'archived'
  is_featured: number | string
  step_count: number | string
}