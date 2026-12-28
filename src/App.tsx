import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  Bookmark,
  ChevronRight,
  Clock,
  History,
  House,
  Search,
  SearchX,
  X,
  ChevronDown,
} from 'lucide-react'
import InstallApp from './components/InstallApp'
import CategoryIcon from './components/CategoryIcon'
import Guide from './components/Guide'

import { loadCatalog, type Catalog } from './services/catalog'
import type { Article } from './types'
import { normalize, read, write } from './utils/storage'

import './styles/app.css'

const tabs = [
  { id: 'home', label: 'Trang chủ', icon: House },
  { id: 'search', label: 'Tìm kiếm', icon: Search },
  { id: 'saved', label: 'Đã lưu', icon: Bookmark },
  { id: 'history', label: 'Gần đây', icon: History },
] as const

type Tab = (typeof tabs)[number]['id']

const colors = [
  '#3567b6',
  '#6b4caa',
  '#147e83',
  '#18805d',
  '#b35b25',
  '#55667e',
]

export default function App() {
  const [catalog, setCatalog] = useState<Catalog>({
    articles: [],
    categories: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('home')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [showAll, setShowAll] = useState(false)

  const [opened, setOpened] = useState<Article | null>(null)

  const [saved, setSaved] = useState<string[]>(() =>
    read('saved', [])
  )

  const [history, setHistory] = useState<string[]>(() =>
    read('history', [])
  )

  useEffect(() => {
    loadCatalog()
      .then(setCatalog)
      .catch(() => {
        setError('Không thể tải dữ liệu hướng dẫn.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    write('saved', saved)
  }, [saved])

  useEffect(() => {
    write('history', history)
  }, [history])

  const categoryName = (id: string) => {
    return catalog.categories.find(c => c.id === id)?.name || id
  }

  const filteredArticles = useMemo(() => {
    const words = normalize(query.trim()).split(/\s+/)

    return catalog.articles.filter(article => {
      const matchesCategory =
        category === 'all' || article.category === category

      const content = normalize(
        [
          article.id,
          article.title,
          article.symptoms,
          article.keywords,
          catalog.categories.find(
            c => c.id === article.category
          )?.name || '',
        ].join(' ')
      )

      return (
        matchesCategory &&
        words.every(word => content.includes(word))
      )
    })
  }, [catalog, query, category])

  const savedArticles = saved
    .map(id => catalog.articles.find(a => a.id === id))
    .filter((a): a is Article => Boolean(a))

  const recentArticles = history
    .map(id => catalog.articles.find(a => a.id === id))
    .filter((a): a is Article => Boolean(a))

  function navigate(nextTab: Tab, nextCategory = 'all') {
    setTab(nextTab)
    setCategory(nextCategory)
    setQuery('')
    setOpened(null)

    window.scrollTo(0, 0)
  }

  function openArticle(article: Article) {
    setOpened(article)

    setHistory(previous =>
      [
        article.id,
        ...previous.filter(id => id !== article.id),
      ].slice(0, 40)
    )

    window.scrollTo(0, 0)
  }

  function toggleBookmark(id: string) {
    setSaved(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [id, ...previous]
    )
  }

  function renderArticles(articles: Article[]) {
    if (!articles.length) {
      return (
        <div className="empty">
          <SearchX size={36} />

          <h3>Không tìm thấy hướng dẫn</h3>

          <p>Thử tìm kiếm bằng từ khóa khác.</p>

          <button
            className="secondary"
            onClick={() => navigate('search')}
          >
            Tìm hướng dẫn
          </button>
        </div>
      )
    }

    return (
      <div className="article-list">
        {articles.map(article => {
          const cat = catalog.categories.find(
            c => c.id === article.category
          )

          return (
            <article
              className="article-row"
              key={article.id}
            >
              <button
                className="article-body"
                onClick={() => openArticle(article)}
              >
                <span className="article-icon">
                  <CategoryIcon
                    name={cat?.icon || 'layout-grid'}
                  />
                </span>

                <span className="article-info">
                  <span className="meta">
                    {article.id} · {
                      categoryName(article.category)
                    }
                  </span>

                  <strong>{article.title}</strong>

                  <span className="symptom">
                    {article.symptoms}
                  </span>

                  <span className="article-stats">
                    <Clock size={14} />

                    {article.minutes} phút

                    <span>·</span>

                    {article.steps.length} bước
                  </span>
                </span>

                <ChevronRight
                  size={20}
                  className="article-arrow"
                />
              </button>

              <button
                className={
                  'icon-btn bookmark-btn ' +
                  (saved.includes(article.id)
                    ? 'is-saved'
                    : '')
                }
                onClick={() =>
                  toggleBookmark(article.id)
                }
                aria-label={
                  saved.includes(article.id)
                    ? 'Bỏ lưu'
                    : 'Lưu hướng dẫn'
                }
              >
                <Bookmark
                  size={20}
                  fill={
                    saved.includes(article.id)
                      ? 'currentColor'
                      : 'none'
                  }
                />
              </button>
            </article>
          )
        })}
      </div>
    )
  }

  const brand = (
    <>
      <span className="brand-icon">
        <BookOpen size={25} />
      </span>

      <span className="brand-text">
        <strong>IT Helpdesk</strong>
        <small>Knowledge Base</small>
      </span>
    </>
  )

  return (
    <div className="app">
      {/* Desktop Sidebar */}

      <aside className="sidebar">
        <div className="brand desktop-brand">
          {brand}
        </div>

        <nav>
          {tabs.map(item => (
            <button
              key={item.id}
              className={
                'side-link ' +
                (tab === item.id ? 'active' : '')
              }
              onClick={() => navigate(item.id)}
            >
              <item.icon size={21} />

              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="side-categories">
          <div className="side-caption">
            DANH MỤC
          </div>

          {catalog.categories.map(item => (
            <button
              key={item.id}
              className={
                'side-link ' +
                (category === item.id &&
                tab === 'search'
                  ? 'active'
                  : '')
              }
              onClick={() =>
                navigate('search', item.id)
              }
            >
              <CategoryIcon
                name={item.icon}
                size={19}
              />

              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content */}

      <main
        className={
          'main ' + (opened ? 'reading' : '')
        }
      >
        {opened ? (
          <Guide
            key={opened.id}
            article={opened}
            category={categoryName(opened.category)}
            saved={saved.includes(opened.id)}
            onSave={() => toggleBookmark(opened.id)}
            onBack={() => setOpened(null)}
          />
        ) : (
          <>
            {/* Mobile Header */}

            <header className="mobile-header">
              <div className="brand">{brand}</div>
            </header>

            <div className="content">
              {loading ? (
                <div className="empty">
                  Đang tải dữ liệu...
                </div>
              ) : error ? (
                <div className="empty">
                  <h3>{error}</h3>
                </div>
              ) : (
                <>
                  {(tab === 'home' ||
                    tab === 'search') && (
                    <section className="hero">
                      <h1>Bạn đang gặp lỗi gì?</h1>

                      <p>
                        Tìm hướng dẫn xử lý sự cố IT.
                      </p>

                      <div className="search-box">
                        <Search size={23} />

                        <input
                          value={query}
                          onChange={e =>
                            setQuery(e.target.value)
                          }
                          placeholder="Tìm mã lỗi, thiết bị..."
                        />

                        {query && (
                          <button
                            className="icon-btn"
                            onClick={() => setQuery('')}
                          >
                            <X size={20} />
                          </button>
                        )}
                      </div>

                      {tab === 'home' && !query && (
                        <div className="quick-search">
                          {[
                            'Printer offline',
                            'Code 43',
                            'VLAN 99',
                          ].map(keyword => (
                            <button
                              key={keyword}
                              onClick={() => {
                                setTab('search')
                                setQuery(keyword)
                                setCategory('all')
                              }}
                            >
                              {keyword}
                            </button>
                          ))}
                        </div>
                      )}
                    </section>
                  )}

                  {/* Categories */}

                  {tab === 'home' && !query && (
                    <>
                      <div className="section-heading">
                        <h2>Danh mục</h2>

                        <button
                          onClick={() =>
                            setShowAll(!showAll)
                          }
                        >
                          {showAll
                            ? 'Thu gọn'
                            : 'Xem tất cả'}

                          <ChevronDown size={16} />
                        </button>
                      </div>

                      <div className="categories">
                        {(showAll
                          ? catalog.categories
                          : catalog.categories.slice(0, 8)
                        ).map((item, index) => (
                          <button
                            className="category"
                            key={item.id}
                            onClick={() =>
                              navigate('search', item.id)
                            }
                          >
                            <span
                              className="category-icon"
                              style={{
                                color:
                                  colors[index % colors.length],
                                background:
                                  colors[index % colors.length] +
                                  '15',
                              }}
                            >
                              <CategoryIcon
                                name={item.icon}
                                size={28}
                              />
                            </span>

                            <strong>{item.name}</strong>

                            <small>
                              {
                                catalog.articles.filter(
                                  a => a.category === item.id
                                ).length
                              }{' '}
                              bài
                            </small>
                          </button>
                        ))}
                      </div>

                      <div className="section-heading">
                        <h2>Lỗi thường gặp</h2>

                        <button
                          onClick={() => navigate('search')}
                        >
                          Xem tất cả

                          <ChevronRight size={16} />
                        </button>
                      </div>

                      {renderArticles(
                        catalog.articles.slice(0, 5)
                      )}
                    </>
                  )}

                  {/* Search */}
                  <InstallApp />
                  {(tab === 'search' ||
                    (tab === 'home' && query)) && (
                    <>
                      <div className="filters">
                        <button
                          className={
                            category === 'all'
                              ? 'active'
                              : ''
                          }
                          onClick={() => setCategory('all')}
                        >
                          Tất cả
                        </button>

                        {catalog.categories.map(item => (
                          <button
                            key={item.id}
                            className={
                              category === item.id
                                ? 'active'
                                : ''
                            }
                            onClick={() =>
                              setCategory(item.id)
                            }
                          >
                            {item.name}
                          </button>
                        ))}
                      </div>

                      <div className="result-count">
                        {filteredArticles.length} hướng dẫn
                      </div>

                      {renderArticles(filteredArticles)}
                    </>
                  )}

                  {/* Bookmarks */}

                  {tab === 'saved' && (
                    <>
                      <div className="page-heading">
                        <h1>Hướng dẫn đã lưu</h1>
                      </div>

                      {renderArticles(savedArticles)}
                    </>
                  )}

                  {/* History */}

                  {tab === 'history' && (
                    <>
                      <div className="page-heading">
                        <h1>Lịch sử tra cứu</h1>

                        {history.length > 0 && (
                          <button
                            className="text-btn"
                            onClick={() => setHistory([])}
                          >
                            Xóa lịch sử
                          </button>
                        )}
                      </div>

                      {renderArticles(recentArticles)}
                    </>
                  )}
                </>
              )}
            </div>

            {/* Mobile Bottom Navigation */}

            <nav className="bottom-nav">
              {tabs.map(item => (
                <button
                  key={item.id}
                  className={
                    tab === item.id ? 'active' : ''
                  }
                  onClick={() => navigate(item.id)}
                >
                  <item.icon size={23} />

                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </>
        )}
      </main>
    </div>
  )
}