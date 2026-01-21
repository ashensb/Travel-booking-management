import React, { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  X, 
  ArrowLeft, 
  Trash2, 
  Check, 
  AlertCircle, 
  Clock,
  Filter,
  Search,
  CheckCheck,
  AlertTriangle,
  Info,
  Zap,
  Archive,
  TrendingUp,
  Calendar
} from 'lucide-react';
import './notification.css';

function NotificationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [viewMode, setViewMode] = useState('comfortable'); // comfortable, compact

  useEffect(() => {
    try {
      const raw = localStorage.getItem('app_notifications');
      const arr = raw ? JSON.parse(raw) : [];
      setItems(arr);
    } catch (e) {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    const payload = location.state;
    if (payload && payload.title) {
      const newItem = { ...payload, id: Date.now(), unread: true };
      setItems(prev => [newItem, ...prev]);
      
      // Save to localStorage
      try {
        const updated = [newItem, ...items];
        localStorage.setItem('app_notifications', JSON.stringify(updated));
      } catch (e) {}
    }
  }, [location.state]);

  // Filter and sort notifications
  const filteredItems = useMemo(() => {
    let filtered = [...items];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item => 
        (item.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.notes || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.status || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => {
        const status = (item.status || '').toLowerCase();
        if (filterStatus === 'completed') return status.includes('complete') || status.includes('done');
        if (filterStatus === 'pending') return !status.includes('complete') && !status.includes('done');
        if (filterStatus === 'unread') return item.unread === true;
        return true;
      });
    }

    // Priority filter
    if (filterPriority !== 'all') {
      filtered = filtered.filter(item => {
        const priority = (item.priority || '').toLowerCase();
        return priority.includes(filterPriority);
      });
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'newest') return (b.time || 0) - (a.time || 0);
      if (sortBy === 'oldest') return (a.time || 0) - (b.time || 0);
      if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const aP = priorityOrder[(a.priority || 'low').toLowerCase()] || 0;
        const bP = priorityOrder[(b.priority || 'low').toLowerCase()] || 0;
        return bP - aP;
      }
      return 0;
    });

    return filtered;
  }, [items, searchTerm, filterStatus, filterPriority, sortBy]);

  const clearAll = () => {
    if (window.confirm('Are you sure you want to delete all notifications?')) {
      try {
        localStorage.removeItem('app_notifications');
      } catch (e) {}
      setItems([]);
      setSelectedItems(new Set());
    }
  };

  const removeAt = (idx) => {
    const actualIndex = items.findIndex(item => item === filteredItems[idx]);
    if (actualIndex === -1) return;
    
    const copy = [...items];
    copy.splice(actualIndex, 1);
    setItems(copy);
    try {
      localStorage.setItem('app_notifications', JSON.stringify(copy));
    } catch (e) {}
  };

  const markAsRead = (idx) => {
    const actualIndex = items.findIndex(item => item === filteredItems[idx]);
    if (actualIndex === -1) return;
    
    const copy = [...items];
    copy[actualIndex] = { ...copy[actualIndex], unread: false };
    setItems(copy);
    try {
      localStorage.setItem('app_notifications', JSON.stringify(copy));
    } catch (e) {}
  };

  const markAllAsRead = () => {
    const copy = items.map(item => ({ ...item, unread: false }));
    setItems(copy);
    try {
      localStorage.setItem('app_notifications', JSON.stringify(copy));
    } catch (e) {}
  };

  const archiveSelected = () => {
    if (selectedItems.size === 0) return;
    const filtered = items.filter((_, idx) => !selectedItems.has(idx));
    setItems(filtered);
    setSelectedItems(new Set());
    try {
      localStorage.setItem('app_notifications', JSON.stringify(filtered));
    } catch (e) {}
  };

  const toggleSelect = (idx) => {
    const newSet = new Set(selectedItems);
    if (newSet.has(idx)) {
      newSet.delete(idx);
    } else {
      newSet.add(idx);
    }
    setSelectedItems(newSet);
  };

  const selectAll = () => {
    if (selectedItems.size === filteredItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredItems.map((_, idx) => idx)));
    }
  };

  const getPriorityClass = (priority) => {
    const p = (priority || '').toLowerCase();
    if (p.includes('high') || p.includes('urgent') || p.includes('critical')) return 'priority-high';
    if (p.includes('medium') || p.includes('normal')) return 'priority-medium';
    return 'priority-low';
  };

  const getPriorityIcon = (priority) => {
    const p = (priority || '').toLowerCase();
    if (p.includes('high') || p.includes('urgent')) return <AlertTriangle size={16} />;
    if (p.includes('medium')) return <AlertCircle size={16} />;
    return <Info size={16} />;
  };

  const getStatusIcon = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('complete') || s.includes('done') || s.includes('resolved')) {
      return <Check className="status-icon status-complete" />;
    }
    if (s.includes('progress') || s.includes('ongoing')) {
      return <Clock className="status-icon status-progress" />;
    }
    return <Bell className="status-icon status-pending" />;
  };

  const getRelativeTime = (timestamp) => {
    const now = Date.now();
    const diff = now - (timestamp || now);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  const unreadCount = items.filter(item => item.unread).length;
  const stats = {
    total: items.length,
    unread: unreadCount,
    high: items.filter(item => (item.priority || '').toLowerCase().includes('high')).length,
    completed: items.filter(item => {
      const s = (item.status || '').toLowerCase();
      return s.includes('complete') || s.includes('done');
    }).length
  };

  return (
    <div className="notification-page">
      <div className="notification-container">
        {/* Header */}
        <div className="notification-header">
          <div className="header-left">
            <div className="header-icon">
              <Bell size={20} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
            </div>
            <div>
              <h1 className="notification-title">Notifications</h1>
              <p className="notification-subtitle">
                {stats.total} total · {stats.unread} unread · {stats.high} high priority
              </p>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} />
              <span>Back</span>
            </button>
            {items.length > 0 && (
              <button className="btn btn-danger" onClick={clearAll}>
                <Trash2 size={18} />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        {items.length > 0 && (
          <div className="stats-grid">
            <div className="stat-card stat-total">
              <div className="stat-icon"><TrendingUp size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{stats.total}</div>
                <div className="stat-label">Total</div>
              </div>
            </div>
            <div className="stat-card stat-unread">
              <div className="stat-icon"><Bell size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{stats.unread}</div>
                <div className="stat-label">Unread</div>
              </div>
            </div>
            <div className="stat-card stat-urgent">
              <div className="stat-icon"><Zap size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{stats.high}</div>
                <div className="stat-label">Urgent</div>
              </div>
            </div>
            <div className="stat-card stat-done">
              <div className="stat-icon"><CheckCheck size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{stats.completed}</div>
                <div className="stat-label">Completed</div>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        {items.length > 0 && (
          <div className="controls-section">
            <div className="search-bar">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              {searchTerm && (
                <button className="clear-search" onClick={() => setSearchTerm('')}>
                  <X size={16} />
                </button>
              )}
            </div>

            <button 
              className={`btn btn-filter ${showFilters ? 'active' : ''}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter size={18} />
              <span>Filters</span>
            </button>
          </div>
        )}

        {/* Filter Panel */}
        {showFilters && items.length > 0 && (
          <div className="filter-panel">
            <div className="filter-group">
              <label className="filter-label">Status</label>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('all')}
                >
                  All
                </button>
                <button 
                  className={`filter-btn ${filterStatus === 'unread' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('unread')}
                >
                  Unread
                </button>
                <button 
                  className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('completed')}
                >
                  Completed
                </button>
                <button 
                  className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('pending')}
                >
                  Pending
                </button>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Priority</label>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${filterPriority === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('all')}
                >
                  All
                </button>
                <button 
                  className={`filter-btn ${filterPriority === 'high' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('high')}
                >
                  High
                </button>
                <button 
                  className={`filter-btn ${filterPriority === 'medium' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('medium')}
                >
                  Medium
                </button>
                <button 
                  className={`filter-btn ${filterPriority === 'low' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('low')}
                >
                  Low
                </button>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Sort By</label>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${sortBy === 'newest' ? 'active' : ''}`}
                  onClick={() => setSortBy('newest')}
                >
                  Newest First
                </button>
                <button 
                  className={`filter-btn ${sortBy === 'oldest' ? 'active' : ''}`}
                  onClick={() => setSortBy('oldest')}
                >
                  Oldest First
                </button>
                <button 
                  className={`filter-btn ${sortBy === 'priority' ? 'active' : ''}`}
                  onClick={() => setSortBy('priority')}
                >
                  Priority
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Actions */}
        {selectedItems.size > 0 && (
          <div className="bulk-actions">
            <span className="bulk-text">{selectedItems.size} selected</span>
            <button className="btn btn-small" onClick={archiveSelected}>
              <Archive size={16} />
              <span>Archive Selected</span>
            </button>
            <button className="btn btn-small btn-ghost" onClick={() => setSelectedItems(new Set())}>
              Cancel
            </button>
          </div>
        )}

        {/* Action Bar */}
        {filteredItems.length > 0 && (
          <div className="action-bar">
            <button className="action-btn" onClick={selectAll}>
              <CheckCheck size={16} />
              <span>{selectedItems.size === filteredItems.length ? 'Deselect All' : 'Select All'}</span>
            </button>
            {unreadCount > 0 && (
              <button className="action-btn" onClick={markAllAsRead}>
                <Check size={16} />
                <span>Mark All Read</span>
              </button>
            )}
            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'comfortable' ? 'active' : ''}`}
                onClick={() => setViewMode('comfortable')}
                title="Comfortable view"
              >
                ☰
              </button>
              <button 
                className={`view-btn ${viewMode === 'compact' ? 'active' : ''}`}
                onClick={() => setViewMode('compact')}
                title="Compact view"
              >
                ≡
              </button>
            </div>
          </div>
        )}

        {/* Notification List */}
        <div className="notification-list">
          {filteredItems.length === 0 && items.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">
                <Bell size={64} />
              </div>
              <h3>No notifications yet</h3>
              <p>You're all caught up! Check back later for updates.</p>
            </div>
          )}

          {filteredItems.length === 0 && items.length > 0 && (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={64} />
              </div>
              <h3>No results found</h3>
              <p>Try adjusting your search or filters</p>
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('all');
                  setFilterPriority('all');
                }}
              >
                Clear Filters
              </button>
            </div>
          )}

          {filteredItems.map((it, i) => (
            <div 
              key={it.id || it.time || i} 
              className={`notification-card ${viewMode} ${it.unread ? 'unread' : ''} ${selectedItems.has(i) ? 'selected' : ''}`}
            >
              <div className="card-select">
                <input
                  type="checkbox"
                  checked={selectedItems.has(i)}
                  onChange={() => toggleSelect(i)}
                  className="checkbox"
                />
              </div>

              <div className="card-content" onClick={() => it.unread && markAsRead(i)}>
                <div className="card-header">
                  <div className="card-header-left">
                    {getStatusIcon(it.status)}
                    <div className="card-title-group">
                      <h3 className="card-title">
                        {it.title || 'Update'}
                        {it.unread && <span className="unread-dot"></span>}
                      </h3>
                      <div className="card-meta">
                        <span className="card-time">
                          <Calendar size={14} />
                          {getRelativeTime(it.time)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button className="btn-icon" onClick={(e) => { e.stopPropagation(); removeAt(i); }} title="Dismiss">
                    <X size={20} />
                  </button>
                </div>

                {viewMode === 'comfortable' && (
                  <div className="card-body">
                    <div className="card-info-row">
                      <div className="info-item">
                        <span className="info-label">Status</span>
                        <span className="info-value status-badge">{it.status || 'Pending'}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Priority</span>
                        <span className={`info-value priority-badge ${getPriorityClass(it.priority)}`}>
                          {getPriorityIcon(it.priority)}
                          <span>{it.priority || 'Normal'}</span>
                        </span>
                      </div>
                    </div>

                    {it.notes && (
                      <div className="card-notes">
                        <span className="notes-label">Internal Notes</span>
                        <p className="notes-content">{it.notes}</p>
                      </div>
                    )}
                  </div>
                )}

                {viewMode === 'compact' && (
                  <div className="card-body-compact">
                    <span className={`priority-badge ${getPriorityClass(it.priority)}`}>
                      {getPriorityIcon(it.priority)}
                      <span>{it.priority || 'Normal'}</span>
                    </span>
                    <span className="status-badge-small">{it.status || 'Pending'}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default NotificationPage;