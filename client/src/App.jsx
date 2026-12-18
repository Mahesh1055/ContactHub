import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDownUp, BriefcaseBusiness, ChevronDown, CircleHelp, LayoutDashboard,
  LogOut, Menu, Plus, Search, Settings2, Star, Trash2, Users, X,
} from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './features/auth/AuthContext'
import { useAuth } from './features/auth/useAuth'
import AuthPage from './features/auth/AuthPage'
import ContactDialog from './features/contacts/ContactDialog'
import { api } from './services/api'

const categoryLabels = {
  personal: 'Personal',
  work: 'Work',
  family: 'Family',
  other: 'Other',
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function colorFor(name = '') {
  const colors = ['peach', 'lavender', 'mint', 'blue', 'rose']
  return colors[(name.charCodeAt(0) || 0) % colors.length]
}

function AppContent() {
  const { user, logout } = useAuth()
  const [section, setSection] = useState('overview')
  const [contacts, setContacts] = useState([])
  const [stats, setStats] = useState({ total: 0, favorites: 0, trashed: 0, byCategory: {} })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name')
  const [order, setOrder] = useState('asc')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [dialogContact, setDialogContact] = useState(undefined)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const isTrash = section === 'trash'
  const isFavorites = section === 'favorites'
  const visibleTitle = isTrash ? 'Recently deleted' : isFavorites ? 'Your favorites' : section === 'contacts' ? 'All contacts' : 'Your people'
  const queryString = useMemo(() => {
    const query = new URLSearchParams()
    if (section === 'overview') {
      query.set('sort', 'createdAt')
      query.set('order', 'desc')
      query.set('limit', '5')
      return query.toString()
    }
    if (search.trim()) query.set('search', search.trim())
    if (category) query.set('category', category)
    if (isFavorites) query.set('favorite', 'true')
    query.set('sort', sort)
    query.set('order', order)
    query.set('limit', '100')
    return query.toString()
  }, [section, search, category, isFavorites, sort, order])

  const loadData = useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      const [contactResult, statsResult] = await Promise.all([
        isTrash ? api.listTrash() : api.listContacts(queryString),
        api.stats(),
      ])
      setContacts(contactResult.contacts)
      setStats(statsResult.stats)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setBusy(false)
    }
  }, [isTrash, queryString])

  useEffect(() => {
    const timeout = window.setTimeout(loadData, 180)
    return () => window.clearTimeout(timeout)
  }, [loadData])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  async function saveContact(form) {
    if (dialogContact?._id) await api.updateContact(dialogContact._id, form)
    else await api.createContact(form)
    setToast(dialogContact?._id ? 'Contact updated' : 'Contact added')
    await loadData()
  }

  async function handleFavorite(contact) {
    try {
      await api.toggleFavorite(contact._id)
      setToast(contact.isFavorite ? 'Removed from favorites' : 'Added to favorites')
      await loadData()
    } catch (actionError) {
      setError(actionError.message)
    }
  }

  async function handleDelete(contact) {
    if (!window.confirm(`Move ${contact.name} to trash?`)) return
    try {
      await api.deleteContact(contact._id)
      setToast('Contact moved to trash')
      await loadData()
    } catch (actionError) {
      setError(actionError.message)
    }
  }

  async function handleRestore(contact) {
    try {
      await api.restoreContact(contact._id)
      setToast('Contact restored')
      await loadData()
    } catch (actionError) {
      setError(actionError.message)
    }
  }

  async function handleLogout() {
    try {
      await logout()
    } catch (logoutError) {
      setError(logoutError.message)
    }
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'contacts', label: 'All contacts', icon: Users, count: stats.total },
    { id: 'favorites', label: 'Favorites', icon: Star, count: stats.favorites },
    { id: 'trash', label: 'Trash', icon: Trash2, count: stats.trashed },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setSection('overview') }}>
            <span className="brand-mark"><Users size={20} /></span>
            <span>contact<span className="brand-accent">hub</span></span>
          </a>
          <button className="icon-button mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>
        <button className="workspace-switch" type="button">
          <span className="workspace-icon">C</span>
          <span className="workspace-copy"><strong>My workspace</strong><small>Personal space</small></span>
          <ChevronDown size={16} />
        </button>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map(({ id, label, icon: Icon, count }) => (
            <button key={id} className={`nav-item ${section === id ? 'nav-item-active' : ''}`} onClick={() => { setSection(id); setMobileNavOpen(false); setError('') }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {count > 0 && <span className="nav-count">{count}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span className="help-icon"><CircleHelp size={17} /></span><span><strong>Need a hand?</strong><small>Your contacts are private to you.</small></span></div>
          <button className="profile-button" onClick={handleLogout} title="Sign out">
            <span className={`avatar avatar-${colorFor(user.name)}`}>{initials(user.name)}</span>
            <span className="profile-copy"><strong>{user.name}</strong><small>{user.email}</small></span>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{visibleTitle}</strong></div>
          <div className="topbar-actions"><span className="privacy-label"><span className="privacy-dot" /> Private workspace</span><button className="button button-primary topbar-add" onClick={() => setDialogContact(null)}><Plus size={17} /> Add contact</button></div>
        </header>

        <div className="page-content">
          {section === 'overview' ? (
            <Overview
              user={user}
              stats={stats}
              contacts={contacts}
              busy={busy}
              onAdd={() => setDialogContact(null)}
              onNavigate={setSection}
              onEdit={(contact) => setDialogContact(contact)}
              onFavorite={handleFavorite}
            />
          ) : (
            <section className="contacts-page">
              <div className="page-heading-row">
                <div><span className="eyebrow">{isTrash ? 'CLEARED SPACE' : isFavorites ? 'CLOSE TO HEART' : 'YOUR NETWORK'}</span><h1>{visibleTitle}</h1><p>{isTrash ? 'Restore the people you want to keep.' : isFavorites ? 'People you have marked for quick access.' : 'A thoughtful list of the people you know.'}</p></div>
                {!isTrash && <button className="button button-primary page-add" onClick={() => setDialogContact(null)}><Plus size={17} /> Add contact</button>}
              </div>
              {isTrash ? <div className="trash-note"><Trash2 size={16} /> Deleted contacts are kept here until you restore them.</div> : (
                <div className="toolbar">
                  <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, company…" /><kbd>⌘ K</kbd></label>
                  <div className="toolbar-selects">
                    <label className="select-box"><Settings2 size={16} /><select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{Object.entries(categoryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><ChevronDown size={14} /></label>
                    <label className="select-box"><ArrowDownUp size={15} /><select aria-label="Sort contacts" value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Name</option><option value="createdAt">Date added</option><option value="updatedAt">Recently updated</option><option value="company">Company</option></select><ChevronDown size={14} /></label>
                    <button className="icon-button order-button" onClick={() => setOrder((value) => value === 'asc' ? 'desc' : 'asc')} aria-label={`Sort ${order === 'asc' ? 'descending' : 'ascending'}`} title={`Order: ${order}`}><ArrowDownUp size={17} /></button>
                  </div>
                </div>
              )}
              {error && <div className="alert" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><X size={15} /></button></div>}
              <ContactList
                contacts={contacts}
                busy={busy}
                isTrash={isTrash}
                isFavorites={isFavorites}
                onEdit={(contact) => setDialogContact(contact)}
                onFavorite={handleFavorite}
                onDelete={handleDelete}
                onRestore={handleRestore}
                onAdd={() => setDialogContact(null)}
              />
            </section>
          )}
        </div>
      </main>
      {dialogContact !== undefined && <ContactDialog contact={dialogContact || undefined} onClose={() => setDialogContact(undefined)} onSave={saveContact} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

function Overview({ user, stats, contacts, busy, onAdd, onNavigate, onEdit, onFavorite }) {
  return (
    <section className="overview-page">
      <div className="welcome-row">
        <div><span className="eyebrow">YOUR SPACE, YOUR PEOPLE</span><h1>Welcome back, {user.name.split(' ')[0]} <span className="wave">✳</span></h1><p>Keep the people who matter close, wherever work takes you.</p></div>
        <button className="button button-primary page-add" onClick={onAdd}><Plus size={17} /> Add contact</button>
      </div>
      <div className="stat-grid">
        <StatCard label="Total contacts" value={stats.total} icon={Users} detail="People in your network" tone="blue" onClick={() => onNavigate('contacts')} />
        <StatCard label="Favorites" value={stats.favorites} icon={Star} detail="Your VIP connections" tone="yellow" onClick={() => onNavigate('favorites')} />
        <StatCard label="Work connections" value={stats.byCategory?.work || 0} icon={BriefcaseBusiness} detail="In your professional circle" tone="purple" onClick={() => onNavigate('contacts')} />
        <StatCard label="In the trash" value={stats.trashed} icon={Trash2} detail="Ready to restore" tone="rose" onClick={() => onNavigate('trash')} />
      </div>
      <div className="overview-lower">
        <div className="panel recent-panel">
          <div className="panel-heading"><div><h2>Recently added</h2><p>Your newest connections at a glance.</p></div><button className="text-button" onClick={() => onNavigate('contacts')}>View all <span>→</span></button></div>
          {busy ? <div className="list-loading">Loading your contacts…</div> : contacts.length ? (
            <div className="recent-list">{contacts.slice(0, 5).map((contact) => (
              <div className="recent-row" key={contact._id}>
                <button className={`avatar avatar-${colorFor(contact.name)}`} onClick={() => onEdit(contact)} aria-label={`Edit ${contact.name}`}>{initials(contact.name)}</button>
                <button className="recent-person" onClick={() => onEdit(contact)}><strong>{contact.name}</strong><span>{contact.company || contact.email || 'Add their details'}</span></button>
                <span className={`category-pill category-${contact.category}`}>{categoryLabels[contact.category] || 'Other'}</span>
                <button className={`icon-button favorite-button ${contact.isFavorite ? 'is-favorite' : ''}`} onClick={() => onFavorite(contact)} aria-label={contact.isFavorite ? 'Remove favorite' : 'Add favorite'}><Star size={17} fill={contact.isFavorite ? 'currentColor' : 'none'} /></button>
              </div>
            ))}</div>
          ) : <EmptyState title="Your network starts here" message="Add your first contact to get your personal network organized." action="Add a contact" onAction={onAdd} />}
        </div>
        <div className="panel category-panel">
          <div className="panel-heading"><div><h2>Your circles</h2><p>How your network comes together.</p></div></div>
          <div className="circle-list">{Object.entries(categoryLabels).map(([key, label]) => (
            <button className="circle-row" key={key} onClick={() => onNavigate('contacts')}>
              <span className={`circle-dot circle-${key}`}><span /></span><span className="circle-name">{label}</span><span className="circle-count">{stats.byCategory?.[key] || 0}</span>
              <span className="circle-track"><span className={`circle-fill circle-fill-${key}`} style={{ width: `${stats.total ? Math.max(4, ((stats.byCategory?.[key] || 0) / stats.total) * 100) : 0}%` }} /></span>
            </button>
          ))}</div>
          <div className="category-footnote"><span><span className="privacy-dot" /> Live from your contacts</span><button onClick={() => onNavigate('contacts')}>Explore <span>→</span></button></div>
        </div>
      </div>
    </section>
  )
}

function StatCard({ label, value, icon: Icon, detail, tone, onClick }) {
  return (
    <button className="stat-card" onClick={onClick}>
      <div className={`stat-icon stat-${tone}`}><Icon size={19} strokeWidth={1.8} /></div><span className="stat-arrow">↗</span>
      <span className="stat-label">{label}</span><strong className="stat-value">{value.toLocaleString()}</strong><span className="stat-detail">{detail}</span>
    </button>
  )
}

function ContactList({ contacts, busy, isTrash, isFavorites, onEdit, onFavorite, onDelete, onRestore, onAdd }) {
  if (busy) return <div className="panel list-loading">Loading contacts…</div>
  if (!contacts.length) {
    const title = isTrash ? 'Your trash is empty' : isFavorites ? 'No favorites yet' : 'No contacts found'
    const message = isTrash ? 'Contacts you remove will appear here.' : isFavorites ? 'Mark a contact as a favorite to find them here.' : 'Try a different search or add your first contact.'
    return <div className="panel empty-panel"><EmptyState title={title} message={message} action={!isTrash && !isFavorites ? 'Add a contact' : undefined} onAction={onAdd} /></div>
  }

  return (
    <div className="panel contact-list-panel">
      <div className="list-summary">{contacts.length} {contacts.length === 1 ? 'person' : 'people'}{isTrash ? ' in your trash' : ' in this view'}</div>
      <div className="contact-table-wrap">
        <table className="contact-table">
          <thead><tr><th>NAME</th><th>COMPANY</th><th>CATEGORY</th><th>CONTACT</th><th className="actions-heading">ACTIONS</th></tr></thead>
          <tbody>{contacts.map((contact) => (
            <tr key={contact._id}>
              <td><div className="table-person"><span className={`avatar avatar-${colorFor(contact.name)}`}>{initials(contact.name)}</span><button onClick={() => onEdit(contact)}><strong>{contact.name}</strong><small>{contact.jobTitle || contact.email || 'Contact'}</small></button></div></td>
              <td><span className="company-cell">{contact.company || '—'}</span></td>
              <td><span className={`category-pill category-${contact.category}`}>{categoryLabels[contact.category] || 'Other'}</span></td>
              <td><span className="contact-cell">{contact.email || contact.phone || '—'}</span></td>
              <td><div className="row-actions">{isTrash ? (
                <button className="row-action restore-action" onClick={() => onRestore(contact)}>Restore</button>
              ) : (
                <>
                  <button className={`icon-button favorite-button ${contact.isFavorite ? 'is-favorite' : ''}`} onClick={() => onFavorite(contact)} aria-label={contact.isFavorite ? 'Remove favorite' : 'Add favorite'}><Star size={17} fill={contact.isFavorite ? 'currentColor' : 'none'} /></button>
                  <button className="row-action" onClick={() => onEdit(contact)}>Edit</button>
                  <button className="icon-button delete-button" onClick={() => onDelete(contact)} aria-label={`Move ${contact.name} to trash`}><Trash2 size={16} /></button>
                </>
              )}</div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}

function EmptyState({ title, message, action, onAction }) {
  return <div className="empty-state"><span className="empty-icon"><Users size={22} /></span><h3>{title}</h3><p>{message}</p>{action && <button className="button button-primary" onClick={onAction}><Plus size={16} />{action}</button>}</div>
}

function ContactHubApp() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="loading-screen"><span className="loading-mark"><Users size={22} /></span><span>Opening your workspace…</span></div>
  }

  return (
    <Routes>
      <Route path="/" element={user ? <AppContent /> : <Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  )
}

export default ContactHubApp
