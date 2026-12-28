import {
  useEffect,
  useState,
  type FormEvent,
} from 'react'
import ArticleSteps from './ArticleSteps'
import {
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  FolderOpen,
  FileText,
  Plus,
  Pencil,
  Search,
  X,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Archive,
  Eye,
  BookOpen,
} from 'lucide-react'

import {
  ApiError,
  adminLogin,
  adminLogout,
  getCurrentUser,
  getCategories,
  getArticles,
  saveCategory,
  saveArticle,
  setArticleStatus,
} from './api'

import type {
  AdminUser,
  AdminCategory,
  AdminArticle,
} from './types'

import './admin.css'

type View = 'dashboard' | 'categories' | 'articles'

type Editor =
  | {
    type: 'category'
    item: AdminCategory | null
  }
  | {
    type: 'article'
    item: AdminArticle | null
  }
  | null

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred'
}

export default function AdminApp() {
  const [user, setUser] =
    useState<AdminUser | null>(null)

  const [checking, setChecking] = useState(true)

  const [busy, setBusy] = useState(false)

  const [loading, setLoading] = useState(false)

  const [view, setView] =
    useState<View>('dashboard')

  const [categories, setCategories] =
    useState<AdminCategory[]>([])

  const [articles, setArticles] =
    useState<AdminArticle[]>([])

  const [query, setQuery] = useState('')

  const [editor, setEditor] =
    useState<Editor>(null)
  const [stepArticle, setStepArticle] =
    useState<AdminArticle | null>(null)
  const [message, setMessage] = useState('')

  const [error, setError] = useState('')

  /**
   * Kiểm tra Session
   */
  useEffect(() => {
    let active = true

    getCurrentUser()
      .then(currentUser => {
        if (active && currentUser.role === 'admin') {
          setUser(currentUser)

          window.history.replaceState(
            null,
            '',
            '/admin'
          )
        }
      })
      .catch(err => {
        if (
          active &&
          !(err instanceof ApiError &&
            err.status === 401)
        ) {
          setError(errorMessage(err))
        }
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
    }
  }, [])

  /**
   * Xử lý lỗi API
   */
  function handleError(err: unknown) {
    setError(errorMessage(err))

    if (
      err instanceof ApiError &&
      err.status === 401
    ) {
      setUser(null)
      setEditor(null)
      setStepArticle(null)
      setArticles([])
      setCategories([])

      window.history.replaceState(
        null,
        '',
        '/admin/login'
      )
    }
  }

  /**
   * Tải dữ liệu
   */
  async function refresh() {
    setLoading(true)

    try {
      const [categoryData, articleData] =
        await Promise.all([
          getCategories(),
          getArticles(),
        ])

      setCategories(categoryData)
      setArticles(articleData)

    } catch (err) {
      handleError(err)

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      void refresh()
    }
  }, [user])

  /**
   * Đăng nhập
   */
  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (busy) return

    const form = new FormData(event.currentTarget)

    setBusy(true)
    setError('')

    try {
      const result = await adminLogin(
        String(form.get('username') || ''),
        String(form.get('password') || '')
      )

      if (result.role !== 'admin') {
        await adminLogout()
        throw new Error('Admin access required')
      }

      setUser(result)

      window.history.replaceState(
        null,
        '',
        '/admin'
      )

    } catch (err) {
      handleError(err)

    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    setBusy(true)

    try {
      await adminLogout()

      setUser(null)
      setArticles([])
      setCategories([])
      setEditor(null)
      setStepArticle(null)
      setMessage('')
      setError('')

      window.history.replaceState(
        null,
        '',
        '/admin/login'
      )

    } catch (err) {
      handleError(err)

    } finally {
      setBusy(false)
    }
  }

  function navigate(next: View) {
    setView(next)
    setQuery('')
    setEditor(null)
    setStepArticle(null)
    setMessage('')
    setError('')
  }

  /**
   * Lưu Category hoặc Article
   */
  async function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!editor || busy) return

    const form = new FormData(event.currentTarget)

    const data: Record<string, unknown> =
      Object.fromEntries(form.entries())

    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (editor.type === 'category') {
        data.is_active =
          form.has('is_active') ? 1 : 0

        await saveCategory(
          data,
          editor.item?.id
        )

      } else {
        data.is_featured =
          form.has('is_featured') ? 1 : 0

        await saveArticle(
          data,
          editor.item?.id
        )
      }

      setEditor(null)
      setMessage('Saved successfully')

      await refresh()

    } catch (err) {
      handleError(err)

    } finally {
      setBusy(false)
    }
  }

  /**
   * Publish / Archive / Draft
   */
  async function changeStatus(
    article: AdminArticle,
    status: AdminArticle['status']
  ) {
    if (busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      await setArticleStatus(
        article.id,
        status
      )

      setMessage(
        `Article updated to ${status}`
      )

      await refresh()

    } catch (err) {
      handleError(err)

    } finally {
      setBusy(false)
    }
  }

  const filteredCategories = categories.filter(
    item =>
      `${item.name} ${item.slug}`
        .toLowerCase()
        .includes(query.toLowerCase())
  )

  const filteredArticles = articles.filter(
    item =>
      `${item.article_code} ${item.title} ${item.category_name}`
        .toLowerCase()
        .includes(query.toLowerCase())
  )

  /**
   * Loading Screen
   */
  if (checking) {
    return (
      <div className="admin-loading">
        <ShieldCheck size={40} />
        <p>Checking session...</p>
      </div>
    )
  }

  /**
   * Login Screen
   */
  if (!user) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">

          <div className="admin-login-icon">
            <ShieldCheck size={32} />
          </div>

          <h1>Administrator Login</h1>

          <p>
            Sign in to manage Helpdesk Knowledge Base.
          </p>

          {error && (
            <div className="admin-alert error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>

            <label>Username</label>

            <input
              name="username"
              autoComplete="username"
              placeholder="Enter username"
              required
            />

            <label>Password</label>

            <input
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              required
            />

            <button
              className="admin-primary"
              disabled={busy}
              type="submit"
            >
              {busy ? 'Signing in...' : 'Sign in'}
            </button>

          </form>

          <a className="admin-back-link" href="/">
            <ArrowLeft size={16} />
            Back to Knowledge Base
          </a>
        </div>
      </div>
    )
  }

  /**
   * Admin Dashboard
   */
  return (
    <div className="admin-shell">

      <aside className="admin-sidebar">

        <div className="admin-brand">
          <ShieldCheck size={28} />

          <div>
            <strong>Helpdesk KB</strong>
            <small>Administration</small>
          </div>
        </div>

        <nav>

          <button
            className={view === 'dashboard' ? 'active' : ''}
            onClick={() => navigate('dashboard')}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            className={view === 'categories' ? 'active' : ''}
            onClick={() => navigate('categories')}
          >
            <FolderOpen size={19} />
            Categories
          </button>

          <button
            className={view === 'articles' ? 'active' : ''}
            onClick={() => navigate('articles')}
          >
            <FileText size={19} />
            Articles
          </button>

          <a href="/">
            <BookOpen size={19} />
            Knowledge Base
          </a>
        </nav>

        <div className="admin-user">

          <strong>{user.full_name}</strong>

          <small>Administrator</small>

          <button
            onClick={handleLogout}
            disabled={busy}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>

      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <h1>
            {view === 'dashboard'
              ? 'Dashboard'
              : view === 'categories'
                ? 'Categories'
                : 'Articles'}
          </h1>

          <button
            className="admin-secondary"
            onClick={refresh}
            disabled={loading || busy}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </header>

        {error && (
          <div className="admin-alert error">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {message && (
          <div className="admin-alert success">
            <CheckCircle2 size={19} />
            {message}
          </div>
        )}

        {/* Dashboard */}

        {view === 'dashboard' && (
          <>
            <div className="admin-stats">

              <div className="admin-stat">
                <FolderOpen size={25} />
                <span>Categories</span>
                <strong>{categories.length}</strong>
              </div>

              <div className="admin-stat">
                <FileText size={25} />
                <span>Articles</span>
                <strong>{articles.length}</strong>
              </div>

              <div className="admin-stat">
                <CheckCircle2 size={25} />
                <span>Published</span>
                <strong>
                  {articles.filter(
                    a => a.status === 'published'
                  ).length}
                </strong>
              </div>

              <div className="admin-stat">
                <Pencil size={25} />
                <span>Drafts</span>
                <strong>
                  {articles.filter(
                    a => a.status === 'draft'
                  ).length}
                </strong>
              </div>

            </div>

            <div className="admin-panel">
              <h2>Manage Knowledge Base</h2>

              <div className="admin-actions">
                <button
                  className="admin-primary"
                  onClick={() => {
                    navigate('articles')

                    setEditor({
                      type: 'article',
                      item: null,
                    })
                  }}
                >
                  <Plus size={18} />
                  New Article
                </button>

                <button
                  className="admin-secondary"
                  onClick={() =>
                    navigate('categories')
                  }
                >
                  Manage Categories
                </button>
              </div>
            </div>

          </>
        )}

        {/* Categories */}

        {view === 'categories' && (
          <div className="admin-panel">

            <div className="admin-toolbar">

              <div className="admin-search">
                <Search size={18} />

                <input
                  placeholder="Search categories..."
                  value={query}
                  onChange={e =>
                    setQuery(e.target.value)
                  }
                />
              </div>

              <button
                className="admin-primary"
                onClick={() =>
                  setEditor({
                    type: 'category',
                    item: null,
                  })
                }
              >
                <Plus size={18} />
                New Category
              </button>
            </div>

            <div className="admin-table-scroll">
              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Articles</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCategories.map(item => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.slug}</td>
                      <td>{item.article_count ?? 0}</td>

                      <td>
                        <span
                          className={
                            'admin-badge ' +
                            (Number(item.is_active) === 1
                              ? 'published'
                              : 'archived')
                          }
                        >
                          {Number(item.is_active) === 1
                            ? 'Active'
                            : 'Disabled'}
                        </span>
                      </td>

                      <td>
                        <button
                          className="admin-icon-button"
                          aria-label={`Edit ${item.name}`}
                          onClick={() =>
                            setEditor({
                              type: 'category',
                              item,
                            })
                          }
                        >
                          <Pencil size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {!filteredCategories.length && (
                    <tr>
                      <td colSpan={5}>
                        No categories found
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </div>
        )}

        {/* Articles */}

        {view === 'articles' && !stepArticle && (
          <div className="admin-panel">

            <div className="admin-toolbar">

              <div className="admin-search">
                <Search size={18} />

                <input
                  placeholder="Search articles..."
                  value={query}
                  onChange={e =>
                    setQuery(e.target.value)
                  }
                />
              </div>

              <button
                className="admin-primary"
                onClick={() =>
                  setEditor({
                    type: 'article',
                    item: null,
                  })
                }
              >
                <Plus size={18} />
                New Article
              </button>
            </div>

            <div className="admin-table-scroll">
              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Article</th>
                    <th>Category</th>
                    <th>Steps</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredArticles.map(item => (
                    <tr key={item.id}>

                      <td>{item.article_code}</td>
                      <td>{item.title}</td>
                      <td>{item.category_name}</td>
                      <td>{item.step_count}</td>

                      <td>
                        <span
                          className={
                            'admin-badge ' + item.status
                          }
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions">

                          <button
                            className="admin-secondary"
                            disabled={busy}
                            onClick={() => {
                              setEditor(null)
                              setStepArticle(item)
                            }}
                          >
                            Steps
                          </button>

                          <button
                            className="admin-icon-button"
                            title="Edit article"
                            onClick={() =>
                              setEditor({
                                type: 'article',
                                item,
                              })
                            }
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="admin-icon-button"
                            title="Publish article"
                            disabled={
                              busy ||
                              item.status === 'published' ||
                              Number(item.step_count) < 1 ||
                              Number(item.category_active) !== 1
                            }
                            onClick={() =>
                              changeStatus(
                                item,
                                'published'
                              )
                            }
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            className="admin-icon-button"
                            title="Archive article"
                            disabled={
                              busy ||
                              item.status === 'archived'
                            }
                            onClick={() =>
                              changeStatus(
                                item,
                                'archived'
                              )
                            }
                          >
                            <Archive size={17} />
                          </button>

                          {item.status !== 'draft' && (
                            <button
                              className="admin-secondary"
                              disabled={busy}
                              onClick={() =>
                                changeStatus(item, 'draft')
                              }
                            >
                              Draft
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  ))}

                  {!filteredArticles.length && (
                    <tr>
                      <td colSpan={6}>
                        No articles found
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>
            </div>
          </div>
        )}

        {/* Article Steps Editor */}

        {stepArticle && (
          <ArticleSteps
            key={stepArticle.id}
            article={stepArticle}
            onClose={() => setStepArticle(null)}
            onChanged={refresh}
            onUnauthorized={handleError}
          />
        )}

        {/* Editor */}

        {editor && !stepArticle && (
          <section className="admin-editor">

            <div className="admin-editor-header">
              <h2>
                {editor.item ? 'Edit' : 'Create'}{' '}
                {editor.type === 'category'
                  ? 'Category'
                  : 'Article'}
              </h2>

              <button
                className="admin-icon-button"
                aria-label="Close editor"
                onClick={() => setEditor(null)}
                disabled={busy}
              >
                <X size={22} />
              </button>
            </div>

            <form
              key={`${editor.type}-${editor.item?.id || 'new'}`}
              onSubmit={handleSave}
            >

              {editor.type === 'category' ? (
                <>
                  <label>Category name</label>
                  <input
                    name="name"
                    defaultValue={editor.item?.name}
                    required
                  />

                  <label>Slug</label>
                  <input
                    name="slug"
                    placeholder="network"
                    defaultValue={editor.item?.slug}
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    required
                  />

                  <label>Description</label>
                  <textarea
                    name="description"
                    defaultValue={
                      editor.item?.description || ''
                    }
                  />

                  <label>Icon</label>
                  <input
                    name="icon"
                    defaultValue={
                      editor.item?.icon || 'layout-grid'
                    }
                  />

                  <label>Color</label>
                  <input
                    name="color"
                    type="color"
                    defaultValue={
                      editor.item?.color || '#2563eb'
                    }
                  />

                  <label>Sort order</label>
                  <input
                    name="sort_order"
                    type="number"
                    min={0}
                    max={100000}
                    defaultValue={
                      editor.item?.sort_order ?? 0
                    }
                  />

                  <label className="admin-checkbox">
                    <input
                      type="checkbox"
                      name="is_active"
                      defaultChecked={
                        Number(
                          editor.item?.is_active ?? 1
                        ) === 1
                      }
                    />
                    Active category
                  </label>
                </>
              ) : (
                <>
                  <label>Article code</label>

                  <input
                    name="article_code"
                    placeholder="PRN-001"
                    defaultValue={
                      editor.item?.article_code
                    }
                    disabled={Boolean(editor.item)}
                    required={!editor.item}
                  />

                  <label>Title</label>

                  <input
                    name="title"
                    defaultValue={editor.item?.title}
                    required
                  />

                  <label>Slug</label>

                  <input
                    name="slug"
                    placeholder="printer-offline"
                    defaultValue={editor.item?.slug}
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    required
                  />

                  <label>Category</label>

                  <select
                    name="category_id"
                    defaultValue={
                      editor.item?.category_id || ''
                    }
                    required
                  >
                    <option value="">
                      Select category
                    </option>

                    {categories
                      .filter(
                        c =>
                          Number(c.is_active) === 1 ||
                          c.id === editor.item?.category_id
                      )
                      .map(c => (
                        <option
                          value={c.id}
                          key={c.id}
                        >
                          {c.name}
                        </option>
                      ))}
                  </select>

                  <label>Symptoms</label>
                  <textarea
                    name="symptoms"
                    defaultValue={editor.item?.symptoms}
                    required
                  />

                  <label>Causes</label>
                  <textarea
                    name="causes"
                    defaultValue={
                      editor.item?.causes || ''
                    }
                  />

                  <label>Keywords</label>
                  <input
                    name="keywords"
                    defaultValue={
                      editor.item?.keywords || ''
                    }
                  />

                  <label>Escalation</label>
                  <textarea
                    name="escalation"
                    defaultValue={
                      editor.item?.escalation || ''
                    }
                  />

                  <label>Estimated minutes</label>

                  <input
                    type="number"
                    name="estimated_minutes"
                    min={1}
                    max={1440}
                    defaultValue={
                      editor.item?.estimated_minutes ?? 5
                    }
                  />

                  <label>Difficulty</label>

                  <select
                    name="difficulty"
                    defaultValue={
                      editor.item?.difficulty || 'basic'
                    }
                  >
                    <option value="basic">
                      Basic
                    </option>

                    <option value="intermediate">
                      Intermediate
                    </option>

                    <option value="advanced">
                      Advanced
                    </option>
                  </select>

                  <label className="admin-checkbox">
                    <input
                      name="is_featured"
                      type="checkbox"
                      defaultChecked={
                        Number(
                          editor.item?.is_featured ?? 0
                        ) === 1
                      }
                    />

                    Featured article
                  </label>
                </>
              )}

              <div className="admin-form-actions">

                <button
                  type="button"
                  className="admin-secondary"
                  disabled={busy}
                  onClick={() => setEditor(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary"
                  disabled={busy}
                >
                  {busy ? 'Saving...' : 'Save'}
                </button>
              </div>

            </form>
          </section>
        )}

      </main>
    </div>
  )
}
