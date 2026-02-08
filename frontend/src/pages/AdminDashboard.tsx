import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Users, FileText, CheckCircle, Clock, AlertTriangle,
    Database, Search, BarChart3, Plus, Filter, FlaskConical,
    ChevronRight, RefreshCw, Download, TrendingUp, Lock
} from 'lucide-react';

import api from '../api/client';




type TabType = 'overview' | 'submissions' | 'curators' | 'evidence' | 'analytics';

export default function AdminDashboard() {
    const [isAuthenticated, setIsAuthenticated] = useState(!!api.getToken());
    const [loginError, setLoginError] = useState('');
    const [activeTab, setActiveTab] = useState<TabType>('overview');
    const [submissionFilter, setSubmissionFilter] = useState('all');


    // Fetch dashboard stats
    const { data: stats, isLoading: statsLoading } = useQuery({
        queryKey: ['adminStats'],
        queryFn: () => api.fetch<any>('/admin/stats'),
        enabled: isAuthenticated
    });

    // Fetch pending submissions
    const { data: submissions } = useQuery({
        queryKey: ['adminSubmissions', submissionFilter],
        queryFn: () => api.fetch<any[]>('/admin/submissions'),
        enabled: isAuthenticated
    });

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        try {
            await api.login(formData);
            setIsAuthenticated(true);
            setLoginError('');
        } catch (err: any) {
            setLoginError(err.message || 'Login failed');
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="login-screen">
                <div className="auth-card">
                    <div className="auth-header">
                        <Lock size={32} />
                        <h1>Admin Access</h1>
                    </div>
                    <form onSubmit={handleLogin}>
                        <div className="form-group">
                            <label>Username</label>
                            <input name="username" type="text" required />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input name="password" type="password" required />
                        </div>
                        {loginError && <p className="error-message">{loginError}</p>}
                        <button type="submit" className="btn-primary w-full">Login</button>
                    </form>
                </div>
            </div>
        );
    }


    return (
        <div className="admin-dashboard">
            {/* Header */}
            <header className="admin-header">
                <div className="container">
                    <div className="admin-header-content">
                        <div>
                            <h1>Curation Dashboard</h1>
                            <p>Manage database content, review submissions, and monitor quality</p>
                        </div>
                        <div className="admin-actions">
                            <button className="btn-secondary">
                                <Download size={18} />
                                Export Data
                            </button>
                            <button className="btn-primary">
                                <Plus size={18} />
                                New Entry
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Navigation Tabs */}
            <nav className="admin-nav">
                <div className="container">
                    <div className="admin-tabs">
                        <button
                            className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                        >
                            <BarChart3 size={18} />
                            Overview
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'submissions' ? 'active' : ''}`}
                            onClick={() => setActiveTab('submissions')}
                        >
                            <FileText size={18} />
                            Submissions
                            {stats?.pendingSubmissions && stats.pendingSubmissions > 0 && (
                                <span className="badge">{stats.pendingSubmissions}</span>
                            )}
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'curators' ? 'active' : ''}`}
                            onClick={() => setActiveTab('curators')}
                        >
                            <Users size={18} />
                            Curators
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'evidence' ? 'active' : ''}`}
                            onClick={() => setActiveTab('evidence')}
                        >
                            <Database size={18} />
                            Evidence
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
                            onClick={() => setActiveTab('analytics')}
                        >
                            <TrendingUp size={18} />
                            Analytics
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="admin-main">
                <div className="container">
                    {activeTab === 'overview' && (
                        <OverviewTab stats={stats} submissions={submissions} isLoading={statsLoading} />
                    )}
                    {activeTab === 'submissions' && (
                        <SubmissionsTab
                            submissions={submissions}
                            filter={submissionFilter}
                            setFilter={setSubmissionFilter}
                        />
                    )}
                    {activeTab === 'curators' && <CuratorsTab />}
                    {activeTab === 'evidence' && <EvidenceTab />}
                    {activeTab === 'analytics' && <AnalyticsTab />}
                </div>
            </main>
        </div>
    );
}

// ================== Tab Components ==================

function OverviewTab({ stats, submissions, isLoading }: any) {
    if (isLoading) {
        return (
            <div className="loading">
                <div className="loading-spinner" />
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="overview-grid">
            {/* Stats Cards */}
            <div className="stats-grid">
                <StatCard
                    icon={<Database size={24} />}
                    label="Total Remedies"
                    value={stats?.totalRemedies || 0}
                    trend="+12 this month"
                    color="primary"
                />
                <StatCard
                    icon={<FileText size={24} />}
                    label="Conditions"
                    value={stats?.totalConditions || 0}
                    trend="+5 this month"
                    color="success"
                />
                <StatCard
                    icon={<FlaskConical size={24} />}
                    label="Compounds"
                    value={stats?.totalCompounds || 0}
                    trend="+262 newly indexed"
                    color="info"
                />
                <StatCard
                    icon={<Clock size={24} />}
                    label="Pending Reviews"
                    value={stats?.pendingReviews || 0}
                    trend="8 high priority"
                    color="warning"
                />
                <StatCard
                    icon={<Users size={24} />}
                    label="Active Curators"
                    value={stats?.curatorsActive || 0}
                    trend="3 reviewing now"
                    color="info"
                />
            </div>

            {/* Recent Submissions */}
            <div className="overview-section">
                <div className="section-header">
                    <h2>Recent Submissions</h2>
                    <button className="btn-link">View All <ChevronRight size={16} /></button>
                </div>
                <div className="submissions-list">
                    {submissions?.slice(0, 5).map((sub: any) => (
                        <div key={sub.id} className="submission-item">
                            <div className="submission-icon">
                                <FileText size={20} />
                            </div>
                            <div className="submission-info">
                                <h4>{sub.title}</h4>
                                <p>{sub.submitter} • {sub.date}</p>
                            </div>
                            <span className={`status-badge ${sub.status}`}>
                                {sub.status.replace(/_/g, ' ')}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="overview-section">
                <h2>Quick Actions</h2>
                <div className="quick-actions-grid">
                    <QuickActionCard
                        icon={<Plus size={24} />}
                        title="Add Remedy"
                        description="Create a new organism entry"
                    />
                    <QuickActionCard
                        icon={<Search size={24} />}
                        title="PubMed Import"
                        description="Ingest research articles"
                    />
                    <QuickActionCard
                        icon={<CheckCircle size={24} />}
                        title="Review Queue"
                        description="Process pending submissions"
                    />
                    <QuickActionCard
                        icon={<RefreshCw size={24} />}
                        title="Recalculate Grades"
                        description="Update evidence levels"
                    />
                </div>
            </div>

            {/* Database Health */}
            <div className="overview-section">
                <h2>Database Health</h2>
                <div className="health-grid">
                    <div className="health-card good">
                        <CheckCircle size={20} />
                        <span>All entries validated</span>
                    </div>
                    <div className="health-card warning">
                        <AlertTriangle size={20} />
                        <span>12 entries need verification</span>
                    </div>
                    <div className="health-card good">
                        <CheckCircle size={20} />
                        <span>Backup completed today</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SubmissionsTab({ submissions, filter, setFilter }: any) {
    const statusOptions = [
        { value: 'all', label: 'All Submissions' },
        { value: 'submitted', label: 'Awaiting Review' },
        { value: 'curator_review', label: 'In Curator Review' },
        { value: 'final_review', label: 'Final Review' },
        { value: 'revisions_requested', label: 'Revisions Requested' },
    ];

    return (
        <div className="submissions-page">
            {/* Filters */}
            <div className="filters-bar">
                <div className="filter-group">
                    <Filter size={18} />
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="filter-select"
                    >
                        {statusOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
                <div className="filter-group">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search submissions..."
                        className="filter-input"
                    />
                </div>
            </div>

            {/* Submissions Table */}
            <div className="data-table">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Type</th>
                            <th>Submitter</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {submissions?.map((sub: any) => (
                            <tr key={sub.id}>
                                <td>#{sub.id}</td>
                                <td><strong>{sub.title}</strong></td>
                                <td><span className="type-badge">{sub.type}</span></td>
                                <td>{sub.submitter}</td>
                                <td>{sub.date}</td>
                                <td><span className={`status-badge ${sub.status}`}>{sub.status.replace(/_/g, ' ')}</span></td>
                                <td>
                                    <button className="btn-icon" title="View">
                                        <ChevronRight size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function CuratorsTab() {
    const curators = [
        { id: 1, name: 'Dr. Sarah Johnson', role: 'Lead Curator', reviews: 145, status: 'active' },
        { id: 2, name: 'Dr. Michael Chen', role: 'Domain Expert', reviews: 89, status: 'active' },
        { id: 3, name: 'Dr. Emily Patel', role: 'Curator', reviews: 67, status: 'reviewing' },
        { id: 4, name: 'Prof. David Kim', role: 'Curator', reviews: 52, status: 'active' },
    ];

    return (
        <div className="curators-page">
            <div className="section-header">
                <h2>Curator Management</h2>
                <button className="btn-primary">
                    <Plus size={18} />
                    Add Curator
                </button>
            </div>

            <div className="curators-grid">
                {curators.map(curator => (
                    <div key={curator.id} className="curator-card">
                        <div className="curator-avatar">
                            {curator.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="curator-info">
                            <h3>{curator.name}</h3>
                            <p>{curator.role}</p>
                            <div className="curator-stats">
                                <span><CheckCircle size={14} /> {curator.reviews} reviews</span>
                                <span className={`status-dot ${curator.status}`}>{curator.status}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function EvidenceTab() {
    return (
        <div className="evidence-page">
            <div className="section-header">
                <h2>Evidence Management</h2>
                <div className="header-actions">
                    <button className="btn-secondary">
                        <Download size={18} />
                        Export
                    </button>
                    <button className="btn-primary">
                        <Plus size={18} />
                        Import from PubMed
                    </button>
                </div>
            </div>

            {/* Evidence Stats */}
            <div className="stats-grid small">
                <div className="stat-card">
                    <span className="stat-value">1,247</span>
                    <span className="stat-label">Total Evidence Items</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value">342</span>
                    <span className="stat-label">RCTs</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value">89</span>
                    <span className="stat-label">Meta-Analyses</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value">156</span>
                    <span className="stat-label">Systematic Reviews</span>
                </div>
            </div>

            {/* PubMed Ingestion Form */}
            <div className="ingestion-form">
                <h3>PubMed Article Ingestion</h3>
                <form className="form-row">
                    <input
                        type="text"
                        placeholder="Enter PubMed search query (e.g., 'turmeric AND inflammation')"
                        className="form-input"
                    />
                    <select className="form-select">
                        <option>Last 5 years</option>
                        <option>Last 2 years</option>
                        <option>Last year</option>
                        <option>All time</option>
                    </select>
                    <button type="submit" className="btn-primary">
                        <Search size={18} />
                        Search & Import
                    </button>
                </form>
            </div>
        </div>
    );
}

function AnalyticsTab() {
    return (
        <div className="analytics-page">
            <div className="section-header">
                <h2>Database Analytics</h2>
                <select className="filter-select">
                    <option>Last 30 days</option>
                    <option>Last 90 days</option>
                    <option>This year</option>
                    <option>All time</option>
                </select>
            </div>

            {/* Growth Chart Placeholder */}
            <div className="chart-placeholder">
                <TrendingUp size={48} />
                <p>Database growth over time</p>
                <span className="chart-note">Chart visualization would be rendered here</span>
            </div>

            {/* Key Metrics */}
            <div className="metrics-grid">
                <div className="metric-card">
                    <h4>Evidence Level Distribution</h4>
                    <div className="evidence-bars">
                        <div className="evidence-bar">
                            <span>Level 1</span>
                            <div className="bar" style={{ width: '15%' }}></div>
                            <span>15%</span>
                        </div>
                        <div className="evidence-bar">
                            <span>Level 2</span>
                            <div className="bar" style={{ width: '25%' }}></div>
                            <span>25%</span>
                        </div>
                        <div className="evidence-bar">
                            <span>Level 3</span>
                            <div className="bar" style={{ width: '30%' }}></div>
                            <span>30%</span>
                        </div>
                        <div className="evidence-bar">
                            <span>Level 4</span>
                            <div className="bar" style={{ width: '18%' }}></div>
                            <span>18%</span>
                        </div>
                        <div className="evidence-bar">
                            <span>Level 5</span>
                            <div className="bar" style={{ width: '12%' }}></div>
                            <span>12%</span>
                        </div>
                    </div>
                </div>

                <div className="metric-card">
                    <h4>Top Searched Remedies</h4>
                    <ol className="top-list">
                        <li>Turmeric (Curcuma longa) <span>2,341 searches</span></li>
                        <li>Ashwagandha (Withania somnifera) <span>1,892 searches</span></li>
                        <li>Ginger (Zingiber officinale) <span>1,654 searches</span></li>
                        <li>Lion's Mane (Hericium erinaceus) <span>1,423 searches</span></li>
                        <li>Valerian (Valeriana officinalis) <span>1,201 searches</span></li>
                    </ol>
                </div>
            </div>
        </div>
    );
}

// ================== Reusable Components ==================

function StatCard({ icon, label, value, trend, color }: any) {
    return (
        <div className={`stat-card ${color}`}>
            <div className="stat-icon">{icon}</div>
            <div className="stat-content">
                <span className="stat-value">{value.toLocaleString()}</span>
                <span className="stat-label">{label}</span>
                {trend && <span className="stat-trend">{trend}</span>}
            </div>
        </div>
    );
}

function QuickActionCard({ icon, title, description }: any) {
    return (
        <button className="quick-action-card">
            <div className="quick-action-icon">{icon}</div>
            <div className="quick-action-content">
                <h4>{title}</h4>
                <p>{description}</p>
            </div>
            <ChevronRight size={20} />
        </button>
    );
}
