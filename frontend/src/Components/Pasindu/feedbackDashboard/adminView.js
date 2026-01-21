import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './adminView.css';

function AdminView() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [viewItem, setViewItem] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const navigate = useNavigate();
  const [ratingFilter, setRatingFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeCollection, setActiveCollection] = useState('allreviews');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [collections, setCollections] = useState({
    allreviews: [],
    allbugs: [],
    allcomplaints: [],
    allcompliments: [],
    allsuggestions: []
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const endpoints = {
        allreviews: 'http://localhost:5000/allreviews',
        allbugs: 'http://localhost:5000/allbugs',
        allcomplaints: 'http://localhost:5000/allcomplaints',
        allcompliments: 'http://localhost:5000/allcompliments',
        allsuggestions: 'http://localhost:5000/allsuggestions'
      };
      const promises = Object.entries(endpoints).map(([key, url]) => 
        fetch(url)
          .then(r => r.ok ? r.json().catch(() => ({})) : Promise.resolve({}))
          .then(data => ({ key, data }))
      );
      const results = await Promise.all(promises);
      const next = { allreviews: [], allbugs: [], allcomplaints: [], allcompliments: [], allsuggestions: [] };
      results.forEach(r => {
        if (!r || !r.key) return;
        const key = r.key;
        const payload = r.data || {};
        const list = Array.isArray(payload.allReviews) ? payload.allReviews : 
                     Array.isArray(payload.allBugs) ? payload.allBugs : 
                     Array.isArray(payload.allComplaints) ? payload.allComplaints : 
                     Array.isArray(payload.allCompliments) ? payload.allCompliments : 
                     Array.isArray(payload.allSuggestions) ? payload.allSuggestions : [];
        next[key] = list.reverse();
      });
      setCollections(next);
      setFeedbacks((next[activeCollection] || []));
    } catch (e) {
      setError('Unable to load feedback from server.');
    } finally {
      setLoading(false);
    }
  }, [activeCollection]);

  const exportToPDF = () => {
    const niceName = {
      allreviews: 'Reviews',
      allbugs: 'Bug Reports',
      allcomplaints: 'Complaints',
      allcompliments: 'Compliments',
      allsuggestions: 'Suggestions'
    }[activeCollection] || activeCollection;

    const generated = new Date().toLocaleString();

    // Build columns for header row (keeps same logic as table)
    const columns = ['Name', 'Email', 'Rating'];
    if (activeCollection === 'allbugs' || activeCollection === 'allsuggestions') columns.push('Title');
    if (activeCollection === 'allcomplaints') columns.push('Subject');
    if (activeCollection === 'allcompliments') columns.push('Target');
    columns.push('Details', 'Category', 'Created');
    if (activeCollection === 'allbugs') columns.push('Urgency');
    if (activeCollection === 'allcomplaints') columns.push('Incident');
    if (activeCollection === 'allcompliments') columns.push('Consent');
    if (activeCollection === 'allsuggestions') columns.push('SuggestionCategory');

    const escape = (s) => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

    const rowsHtml = sortedFeedbacks.map((f, idx) => {
      const details = (activeCollection === 'allbugs')
        ? `${f.description || f.message || ''}${f.steps ? '\nSteps: ' + f.steps : ''}${f.device ? '\nDevice: ' + f.device : ''}`
        : (activeCollection === 'allcomplaints')
          ? `${f.details || ''}${f.incidentDateTime ? '\nWhen: ' + new Date(f.incidentDateTime).toLocaleString() : ''}${f.department ? '\nDept: ' + f.department : ''}`
          : (activeCollection === 'allcompliments')
            ? `${f.message || ''}${f.complimentTarget ? '\nTarget: ' + f.complimentTarget : ''}\nPublic: ${f.consentPublic ? 'Yes' : 'No'}`
            : (activeCollection === 'allsuggestions')
              ? `${f.idea || ''}${f.whyUseful ? '\nWhy: ' + f.whyUseful : ''}`
              : (f.feedback || f.message || '');

      const created = f.createdAt ? new Date(f.createdAt).toLocaleString() : '';
      const title = f.title || '';
      const urgency = f.urgency || '';
      const subject = f.subject || '';
      const target = f.complimentTarget || '';
      const suggestionCategory = f.suggestionCategory || '';

      const cells = [f.name || '', f.email || '', String(f.rating || '')];
      if (activeCollection === 'allbugs' || activeCollection === 'allsuggestions') cells.push(title);
      if (activeCollection === 'allcomplaints') cells.push(subject);
      if (activeCollection === 'allcompliments') cells.push(target);
      cells.push(details, f.category || '', created);
      if (activeCollection === 'allbugs') cells.push(urgency);
      if (activeCollection === 'allcomplaints') cells.push(f.incidentDateTime || '');
      if (activeCollection === 'allcompliments') cells.push(f.consentPublic ? 'Yes' : 'No');
      if (activeCollection === 'allsuggestions') cells.push(suggestionCategory);

      // Append an actions column for bug rows to include a View button
      const actionCell = (activeCollection === 'allbugs') ? `<td><button class="btn small" data-id="${f._id}" data-action="view">View</button></td>` : `<td></td>`;
      return `<tr class="r${idx % 2 === 0 ? ' even' : ' odd'}">` + cells.map(c => `<td>${escape(c).replace(/\n/g,'<br/>')}</td>`).join('') + actionCell + `</tr>`;
    }).join('');

    const filtersSummary = `Collection: ${niceName} | Rating: ${ratingFilter} | Category filter: ${categoryFilter} | Search: ${escape(searchTerm)}`;

    const accent = '#4f46e5'; // indigo-600
    const css = `
      body{font-family: Arial,Helvetica,sans-serif;color:#222;padding:18px;background:#fff}
      .doc{max-width:1100px;margin:0 auto}
      .hdr{display:flex;justify-content:space-between;align-items:center;padding:18px;border-radius:8px;background:linear-gradient(90deg, ${accent}, #06b6d4);color:#fff}
      .hdr .left .title{font-size:20px;font-weight:800;margin-bottom:6px}
      .hdr .left .subtitle{font-size:13px;opacity:0.95}
      .hdr .right{font-size:12px;opacity:0.95;text-align:right}
      .stats{display:flex;gap:10px;margin:14px 0}
      .stat{background:#fff;border-radius:8px;padding:10px 12px;box-shadow:0 1px 3px rgba(0,0,0,0.08);flex:1}
      .stat .n{font-size:18px;font-weight:700;color:${accent}}
      table{width:100%;border-collapse:separate;border-spacing:0;margin-top:12px;font-size:12px}
      thead th{background:#f3f4f6;color:#111;padding:10px;border-bottom:2px solid #e6e6e6;text-align:left}
      tbody td{padding:10px;border-bottom:1px solid #f1f1f1;vertical-align:top}
      tbody tr:nth-child(even){background:#ffffff}
      tbody tr:nth-child(odd){background:#fbfdff}
      .details{font-size:11px;color:#333}
      .filters{margin:12px 0;padding:10px;background:#fafafa;border-left:4px solid ${accent};font-size:12px;border-radius:6px}
      footer{width:100%;text-align:right;font-size:12px;color:#666;margin-top:18px}
      .page-number:after{content: 'Page ' counter(page)}
      @media print{
        body{padding:0}
        .doc{margin:6mm}
        .hdr{break-inside:avoid;page-break-after:avoid}
        thead{display:table-header-group}
        tfoot{display:table-footer-group}
        footer{position:fixed;bottom:0}
        .stat{box-shadow:none}
      }
    `;

    const html = `
      <html>
        <head>
          <meta charset="utf-8">
          <title>Export - ${escape(niceName)}</title>
          <style>${css}</style>
        </head>
        <body>
          <div class="doc">
            <div class="hdr">
              <div class="left">
                <div class="title">${escape(niceName)}</div>
                <div class="subtitle">Export generated: ${escape(generated)}</div>
              </div>
              <div class="right">
                <div>Records: ${sortedFeedbacks.length}</div>
                <div style="margin-top:6px">Source: ${escape(window.location.hostname || window.location.href)}</div>
              </div>
            </div>

            <div class="stats" role="list">
              <div class="stat"><div style="font-size:11px;color:#666">Average Rating</div><div class="n">${analytics.overallAvg.toFixed(2)}</div></div>
              <div class="stat"><div style="font-size:11px;color:#666">Total</div><div class="n">${analytics.totalCount}</div></div>
              <div class="stat"><div style="font-size:11px;color:#666">Positive</div><div class="n">${analytics.sentiment.positive}%</div></div>
            </div>

            <div class="filters">${filtersSummary}</div>

            <table>
              <thead>
                <tr>${columns.map(c => `<th>${escape(c)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>

            <footer><span class="page-number"></span></footer>
          </div>
          <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 350); };</script>
        </body>
      </html>`;

    const win = window.open('', '_blank');
    if (!win) {
      alert('Pop-up blocked. Please allow pop-ups for this site to export PDF.');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // (View buttons use React handlers now)

  useEffect(() => {
    setFeedbacks((collections[activeCollection] || []));
  }, [activeCollection, collections]);

  const getImageUrl = (src) => {
    if (!src) return '';
    if (src.startsWith('http')) return src;
    
    // Handle different photo path formats
    if (src.startsWith('uploads/')) {
      // Already has uploads/ prefix
      return `http://localhost:5000/${src}`;
    } else if (src.includes('\\')) {
      // Full Windows path - extract filename
      const filename = src.split('\\').pop();
      return `http://localhost:5000/uploads/${filename}`;
    } else {
      // Just filename
      return `http://localhost:5000/uploads/${src}`;
    }
  };

  const openViewWindow = (item) => {
    if (!item) return;
    // Navigate to the appropriate admin view based on the currently active collection
    if (activeCollection === 'allbugs') {
      navigate(`/admin/bugs/${item._id}`);
      return;
    }
    if (activeCollection === 'allcomplaints') {
      navigate(`/admin/complaints/${item._id}`);
      return;
    }
    // Fallback: open a generic view route if present
    navigate(`/admin/feedback/${item._id}`);
  };

  const monthKey = (dateStr) => {
    const d = dateStr ? new Date(dateStr) : new Date();
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    return `${y}-${m.toString().padStart(2,'0')}`;
  };

  const analytics = useMemo(() => {
    if (!feedbacks || feedbacks.length === 0) return {
      overallAvg: 0,
      monthly: [],
      commonCategories: [],
      sentiment: { positive: 0, neutral: 0, negative: 0 },
      totalCount: 0
    };

    const sum = feedbacks.reduce((acc, f) => acc + Number(f.rating || 0), 0);
    const overallAvg = sum / feedbacks.length;

    const byMonth = {};
    feedbacks.forEach(f => {
      const key = monthKey(f.createdAt || f.updatedAt || new Date());
      if (!byMonth[key]) byMonth[key] = { sum: 0, count: 0 };
      byMonth[key].sum += Number(f.rating || 0);
      byMonth[key].count += 1;
    });
    const monthly = Object.keys(byMonth)
      .sort()
      .map(k => ({ month: k, avg: byMonth[k].sum / byMonth[k].count }));

    const catCounts = {};
    feedbacks.forEach(f => {
      const c = (f.category || 'uncategorized').toLowerCase();
      catCounts[c] = (catCounts[c] || 0) + 1;
    });
    const commonCategories = Object.entries(catCounts)
      .sort((a,b) => b[1]-a[1])
      .slice(0, 5)
      .map(([name,count]) => ({ name, count }));

    let pos = 0, neu = 0, neg = 0;
    feedbacks.forEach(f => {
      const r = Number(f.rating || 0);
      if (r >= 4) pos++; else if (r <= 2) neg++; else neu++;
    });
    const total = pos + neu + neg || 1;
    const sentiment = {
      positive: Math.round((pos/total)*100),
      neutral: Math.round((neu/total)*100),
      negative: Math.round((neg/total)*100)
    };

    return { overallAvg, monthly, commonCategories, sentiment, totalCount: feedbacks.length };
  }, [feedbacks]);

  const filteredFeedbacks = useMemo(() => {
    return feedbacks
      .filter(f => ratingFilter === 'all' || Number(f.rating) === Number(ratingFilter))
      .filter(f => categoryFilter === 'all' || (f.category || '').toLowerCase() === categoryFilter)
      .filter(f => {
          if (!searchTerm) return true;
          const term = searchTerm.toLowerCase();
          return (
            (f.name || '').toLowerCase().includes(term) ||
            (f.email || '').toLowerCase().includes(term) ||
            (f.feedback || '').toLowerCase().includes(term) ||
            (f.message || '').toLowerCase().includes(term) ||
            (f.details || '').toLowerCase().includes(term) ||
            (f.subject || '').toLowerCase().includes(term) ||
            (f.title || '').toLowerCase().includes(term) ||
            (f.desiredAction || '').toLowerCase().includes(term)
          );
        });
  }, [feedbacks, ratingFilter, categoryFilter, searchTerm]);

  const sortedFeedbacks = useMemo(() => {
    const sorted = [...filteredFeedbacks];
    sorted.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      
      if (sortConfig.key === 'rating') {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      } else if (sortConfig.key === 'createdAt') {
        aVal = new Date(aVal || 0).getTime();
        bVal = new Date(bVal || 0).getTime();
      } else {
        aVal = String(aVal || '').toLowerCase();
        bVal = String(bVal || '').toLowerCase();
      }
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredFeedbacks, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleDelete = async (id) => {
    if (!id) return;
    const confirmed = window.confirm('Delete this feedback permanently? This cannot be undone.');
    if (!confirmed) return;

    setDeletingId(id);
    try {
      // Try to detect which collection the item belongs to first
      const routeMap = {
        allreviews: '/allreviews',
        allbugs: '/allbugs',
        allcomplaints: '/allcomplaints',
        allcompliments: '/allcompliments',
        allsuggestions: '/allsuggestions'
      };

      let targetRoute = null;
      for (const k of Object.keys(collections)) {
        if ((collections[k] || []).some(it => String(it._id) === String(id))) {
          targetRoute = routeMap[k];
          break;
        }
      }

      const tried = [];
      let res = null;

      const tryDelete = async (url) => {
        tried.push(url);
        try {
          const r = await fetch(url, { method: 'DELETE' });
          console.log('DELETE', url, '->', r.status);
          if (r.ok) return r;
          return null;
        } catch (err) {
          console.warn('Delete request failed for', url, err);
          return null;
        }
      };

      if (targetRoute) {
        res = await tryDelete(`http://localhost:5000${targetRoute}/${id}`);
      }

      // fallback: try all potential routes (including legacy /users)
      if (!res) {
        const candidates = ['/users', '/allreviews', '/allbugs', '/allcomplaints', '/allcompliments', '/allsuggestions'];
        for (const c of candidates) {
          res = await tryDelete(`http://localhost:5000${c}/${id}`);
          if (res) break;
        }
      }

      if (!res || !res.ok) {
        const msg = `Delete failed. Tried: ${tried.join(', ')}`;
        console.error(msg);
        throw new Error(msg);
      }

      // remove from local state
      setCollections(prev => {
        const out = { ...prev };
        Object.keys(out).forEach(k => { out[k] = out[k].filter(item => String(item._id) !== String(id)); });
        return out;
      });
      setFeedbacks(prev => prev.filter(f => String(f._id) !== String(id)));

    } catch (e) {
      alert('Failed to delete. ' + (e.message || 'Please try again.'));
    } finally {
      setDeletingId('');
    }
  };

  const exportToCSV = () => {
    // Build headers and rows with collection-specific fields
    let headers = ['Name', 'Email', 'Rating', 'Feedback', 'Category', 'Created'];
    const extraFields = [];
    if (activeCollection === 'allbugs') {
      extraFields.push('Title', 'Steps', 'Device', 'Urgency');
    }
    if (activeCollection === 'allcomplaints') {
      extraFields.push('Subject', 'IncidentDateTime', 'Department', 'DesiredAction');
    }
    if (activeCollection === 'allcompliments') {
      extraFields.push('ComplimentTarget', 'ConsentPublic');
    }
    if (activeCollection === 'allsuggestions') {
      extraFields.push('Idea', 'WhyUseful', 'SuggestionCategory');
    }
    headers = headers.concat(extraFields);

    const rows = sortedFeedbacks.map(f => {
      const base = [
        f.name || '',
        f.email || '',
        f.rating || '',
        (f.feedback || f.message || '').replace(/"/g, '""'),
        f.category || '',
        f.createdAt ? new Date(f.createdAt).toLocaleString() : ''
      ];
      const extras = [];
      if (activeCollection === 'allbugs') {
        extras.push(f.title || '', f.steps || '', f.device || '', f.urgency || '');
      }
      if (activeCollection === 'allcomplaints') {
        extras.push(f.subject || '', f.incidentDateTime || '', f.department || '', f.desiredAction || '');
      }
      if (activeCollection === 'allcompliments') {
        extras.push(f.complimentTarget || '', f.consentPublic ? 'Yes' : 'No');
      }
      if (activeCollection === 'allsuggestions') {
        extras.push(f.idea || '', f.whyUseful || '', f.suggestionCategory || '');
      }
      return base.concat(extras);
    });
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feedback-${activeCollection}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="header-actions">
                        <button onClick={() => window.history.back()} className="back-admin-btn">
                            ← Back 
                        </button>
                       
                    </div>
      <div className="container">
        <div className="header">
          <h1 className="title">Admin Dashboard</h1>
          <div className="controls">
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>

            

            <button onClick={exportToCSV} className="btn" disabled={sortedFeedbacks.length === 0}>
              Export CSV
            </button>
            <button onClick={exportToPDF} className="btn" disabled={sortedFeedbacks.length === 0} style={{ marginLeft: 8 }}>
              Export PDF
            </button>
            
            <button onClick={fetchAll} className="refresh">
              Refresh
            </button>
          </div>
        </div>

        
          <>
            <div className="tabs">
              {['allreviews','allbugs','allcomplaints','allcompliments','allsuggestions'].map(col => (
                <button 
                  key={col} 
                  className={`tab ${activeCollection === col ? 'active' : ''}`}
                  onClick={() => setActiveCollection(col)}
                >
                  {col.replace('all','').toUpperCase()}
                  <span className="badge">{(collections[col] || []).length}</span>
                </button>
              ))}
            </div>

            <section className="stats">
              <div className="stat-card">
                <div className="stat-title">Average Rating</div>
                <div className="stat-value">{analytics.overallAvg.toFixed(2)}/5</div>
                <div className="sparkline">
                  {analytics.monthly.map(m => (
                    <div 
                      key={m.month} 
                      className="bar" 
                      style={{ height: `${(m.avg/5)*100}%` }} 
                      title={`${m.month}: ${m.avg.toFixed(2)}`}
                    ></div>
                  ))}
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-title">Total Feedback</div>
                <div className="stat-value">{analytics.totalCount}</div>
                <div className="stat-subtitle">
                  Showing: {sortedFeedbacks.length}
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-title">Top Categories</div>
                <ul className="cat-list">
                  {analytics.commonCategories.map(c => (
                    <li key={c.name}>
                      <span className="pill">{c.name}</span>
                      <span className="count">{c.count}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="stat-card">
                <div className="stat-title">Sentiment</div>
                <div className="sentiment-bars">
                  <div className="sent positive" style={{ width: `${analytics.sentiment.positive}%` }}></div>
                  <div className="sent neutral" style={{ width: `${analytics.sentiment.neutral}%` }}></div>
                  <div className="sent negative" style={{ width: `${analytics.sentiment.negative}%` }}></div>
                </div>
                <div className="sent-legend">
                  <span className="legend-positive">Positive {analytics.sentiment.positive}%</span>
                  <span className="legend-neutral">Neutral {analytics.sentiment.neutral}%</span>
                  <span className="legend-negative">Negative {analytics.sentiment.negative}%</span>
                </div>
              </div>
            </section>

            {sortedFeedbacks.length === 0 ? (
              <div className="empty">No feedback matches your filters.</div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead className="thead">
                    <tr>
                      <th className="th">Photo</th>
                      <th className="th sortable" onClick={() => handleSort('name')}>
                        Name {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="th sortable" onClick={() => handleSort('email')}>
                        Email {sortConfig.key === 'email' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="th sortable" onClick={() => handleSort('rating')}>
                        Rating {sortConfig.key === 'rating' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      {/* For bugs show Title and Urgency as separate columns */}
                      { (activeCollection === 'allbugs' || activeCollection === 'allsuggestions') && (
                        <th className="th">Title</th>
                      )}
                      {activeCollection === 'allcomplaints' && (
                        <th className="th">Subject</th>
                      )}
                      {activeCollection === 'allcompliments' && (
                        <th className="th">Target</th>
                      )}
                      {activeCollection === 'allsuggestions' && (
                        <th className="th">Topic</th>
                      )}
                      {activeCollection === 'allcompliments' && (
                        <th className="th">Target</th>
                      )}
                      <th className="th">Feedback / Details</th>
                      
                      {activeCollection === 'allbugs' && (
                        <th className="th">Urgency</th>
                      )}
                      <th className="th sortable" onClick={() => handleSort('createdAt')}>
                        Created {sortConfig.key === 'createdAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="th">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedFeedbacks.map(fb => (
                      <tr key={fb._id}>
                        <td className="td">
                          {fb.photo ? (
                            <img 
                              src={getImageUrl(fb.photo)} 
                              alt="" 
                              className="thumb" 
                              onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                            />
                          ) : (
                            <span className="no-photo">N/A</span>
                          )}
                        </td>
                        <td className="td">{fb.name}</td>
                        <td className="td">{fb.email}</td>
                        <td className="td">
                          <span className={`rating-badge rating-${fb.rating}`}>
                            {fb.rating}
                          </span>
                        </td>
                        { (activeCollection === 'allbugs' || activeCollection === 'allsuggestions') && (
                          <td className="td">{fb.title || '-'}</td>
                        )}
                        <td className="td feedback-cell">
                          {/* For bugs show description, steps and device; otherwise show feedback/message */}
                            {activeCollection === 'allbugs' ? (
                              <div className="bug-details">
                                <div className="bug-desc"><strong>Description:</strong> {fb.description || fb.message || '-'}</div>
                                {fb.steps && <div className="bug-steps"><strong>Steps:</strong> {fb.steps}</div>}
                                {fb.device && <div className="bug-device"><strong>Device:</strong> {fb.device}</div>}
                              </div>
                            ) : activeCollection === 'allcomplaints' ? (
                              <div className="complaint-details">
                                <div><strong>Details:</strong> {fb.details || '-'}</div>
                                {fb.incidentDateTime && <div><strong>When:</strong> {new Date(fb.incidentDateTime).toLocaleString()}</div>}
                                {fb.department && <div><strong>Dept:</strong> {fb.department}</div>}
                                {fb.desiredAction && <div><strong>Desired:</strong> {fb.desiredAction}</div>}
                              </div>
                            ) : activeCollection === 'allcomplaints' ? (
                              <div className="compliment-details">
                                <div><strong>Message:</strong> {fb.message || '-'}</div>
                                {fb.complimentTarget && <div><strong>Target:</strong> {fb.complimentTarget}</div>}
                                <div><strong>Public Consent:</strong> {fb.consentPublic ? 'Yes' : 'No'}</div>
                              </div>
                              ) : activeCollection === 'allsuggestions' ? (
                                <div className="suggestion-details">
                                  <div><strong>Idea:</strong> {fb.idea || '-'}</div>
                                  {fb.whyUseful && <div><strong>Why useful:</strong> {fb.whyUseful}</div>}
                                  {fb.suggestionCategory && <div><strong>Category:</strong> {fb.suggestionCategory}</div>}
                                </div>
                              ) : (
                              (fb.feedback || fb.message || '-')
                            )}
                        </td>
                        <td className="td">
                          {fb.category ? (
                            <span className="pill">{fb.category}</span>
                          ) : '-'}
                        </td>
                        {activeCollection === 'allbugs' && (
                          <td className="td">{(fb.urgency || 'medium').toUpperCase()}</td>
                        )}
                        {activeCollection === 'allcomplaints' && (
                          <td className="td">{fb.subject || '-'}</td>
                        )}
                        {activeCollection === 'allcompliments' && (
                          <td className="td">{fb.complimentTarget || '-'}</td>
                        )}
                        {activeCollection === 'allsuggestions' && (
                          <td className="td">{fb.suggestionCategory || '-'}</td>
                        )}
                        <td className="td">{fb.createdAt ? new Date(fb.createdAt).toLocaleString() : '-'}</td>
                        <td className="td">
                          <div style={{display:'flex',gap:8}}>
                            {(activeCollection === 'allbugs' || activeCollection === 'allcomplaints') && (
                              <button className="Vbtn" onClick={() => openViewWindow(fb)}>View</button>
                            )}
                            <button
                              className="btn btn-danger"
                              onClick={() => handleDelete(fb._id)}
                              disabled={deletingId === fb._id}
                            >
                              {deletingId === fb._id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        
      </div>
    </div>
  );
}

export default AdminView;