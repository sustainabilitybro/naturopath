import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    LayoutDashboard,
    Activity,
    Pill,
    Heart,
    TrendingUp,
    Calendar,
    Plus,
    ChevronRight,
    Sparkles,
    Target,
    Clock,
    BarChart3,
    AlertCircle,
    CheckCircle2,
    Zap,
    Loader2
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface DashboardStats {
    total_treatments_logged: number;
    total_symptoms_tracked: number;
    active_protocols: number;
    most_used_remedies: Array<{
        remedy_name: string;
        usage_count: number;
        avg_effectiveness: number;
    }>;
    symptom_trends: Array<{
        symptom: string;
        occurrences: number;
        avg_severity: number;
    }>;
    recent_activity: Array<{
        type: string;
        description: string;
        timestamp: string;
        effectiveness?: number;
    }>;
    health_score?: number;
}

interface TreatmentLog {
    id: number;
    remedy_name: string;
    dose?: string;
    preparation?: string;
    target_condition?: string;
    effectiveness?: number;
    side_effects?: any[];
    taken_at: string;
    notes?: string;
}

interface SymptomEntry {
    id: number;
    symptom: string;
    category?: string;
    body_area?: string;
    severity?: number;
    duration_hours?: number;
    frequency?: string;
    triggers?: string[];
    logged_at: string;
    notes?: string;
}

// Demo user ID (in production, this would come from auth)
const DEMO_USER_ID = 1;

function HealthDashboardPage() {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<'overview' | 'treatments' | 'symptoms'>('overview');
    const [showLogModal, setShowLogModal] = useState<'treatment' | 'symptom' | null>(null);

    // Fetch dashboard stats
    const dashboardQuery = useQuery({
        queryKey: ['dashboard', DEMO_USER_ID],
        queryFn: async (): Promise<DashboardStats> => {
            const response = await fetch(`${API_URL}/api/v1/users/${DEMO_USER_ID}/dashboard`);
            if (!response.ok) {
                // Return mock data if user doesn't exist yet
                return {
                    total_treatments_logged: 0,
                    total_symptoms_tracked: 0,
                    active_protocols: 0,
                    most_used_remedies: [],
                    symptom_trends: [],
                    recent_activity: [],
                    health_score: undefined
                };
            }
            return response.json();
        }
    });

    // Fetch treatment history
    const treatmentsQuery = useQuery({
        queryKey: ['treatments', DEMO_USER_ID],
        queryFn: async (): Promise<TreatmentLog[]> => {
            const response = await fetch(`${API_URL}/api/v1/users/${DEMO_USER_ID}/treatments`);
            if (!response.ok) return [];
            return response.json();
        },
        enabled: activeTab === 'treatments'
    });

    // Fetch symptom history
    const symptomsQuery = useQuery({
        queryKey: ['symptoms', DEMO_USER_ID],
        queryFn: async (): Promise<SymptomEntry[]> => {
            const response = await fetch(`${API_URL}/api/v1/users/${DEMO_USER_ID}/symptoms?days=30`);
            if (!response.ok) return [];
            return response.json();
        },
        enabled: activeTab === 'symptoms'
    });

    const stats = dashboardQuery.data;

    const getHealthScoreColor = (score: number) => {
        if (score >= 80) return 'var(--color-evidence-1)';
        if (score >= 60) return 'var(--color-evidence-2)';
        if (score >= 40) return 'var(--color-evidence-3)';
        return 'var(--color-evidence-4)';
    };

    const getEffectivenessLabel = (rating: number) => {
        if (rating >= 8) return { label: 'Very Effective', color: 'var(--color-evidence-1)' };
        if (rating >= 6) return { label: 'Effective', color: 'var(--color-evidence-2)' };
        if (rating >= 4) return { label: 'Moderate', color: 'var(--color-evidence-3)' };
        return { label: 'Limited', color: 'var(--color-evidence-4)' };
    };

    const getSeverityColor = (severity: number) => {
        if (severity >= 8) return 'var(--color-warning)';
        if (severity >= 5) return 'var(--color-caution)';
        return 'var(--color-evidence-2)';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="health-dashboard-page">
            {/* Hero Section */}
            <section className="dashboard-hero">
                <div className="hero-content">
                    <div className="hero-icon">
                        <LayoutDashboard size={40} />
                    </div>
                    <div className="hero-text">
                        <h1>Personal Health Dashboard</h1>
                        <p>Track your wellness journey with natural remedies</p>
                    </div>
                    <div className="hero-actions">
                        <button onClick={() => setShowLogModal('treatment')} className="log-btn treatment">
                            <Plus size={18} />
                            Log Treatment
                        </button>
                        <button onClick={() => setShowLogModal('symptom')} className="log-btn symptom">
                            <Plus size={18} />
                            Log Symptom
                        </button>
                    </div>
                </div>
            </section>

            {/* Tab Navigation */}
            <div className="dashboard-container">
                <nav className="dashboard-tabs">
                    <button
                        className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        <BarChart3 size={18} />
                        Overview
                    </button>
                    <button
                        className={`tab ${activeTab === 'treatments' ? 'active' : ''}`}
                        onClick={() => setActiveTab('treatments')}
                    >
                        <Pill size={18} />
                        Treatment Log
                    </button>
                    <button
                        className={`tab ${activeTab === 'symptoms' ? 'active' : ''}`}
                        onClick={() => setActiveTab('symptoms')}
                    >
                        <Activity size={18} />
                        Symptom Tracker
                    </button>
                </nav>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="overview-content">
                        {dashboardQuery.isLoading ? (
                            <div className="loading-state">
                                <Loader2 size={40} className="spin" />
                                <p>Loading your dashboard...</p>
                            </div>
                        ) : (
                            <>
                                {/* Stats Cards */}
                                <div className="stats-grid">
                                    {/* Health Score */}
                                    <div className="stat-card health-score-card">
                                        <div className="score-circle" style={{
                                            background: `conic-gradient(${stats?.health_score ? getHealthScoreColor(stats.health_score) : 'var(--color-gray-300)'
                                                } ${(stats?.health_score || 0) * 3.6}deg, var(--color-gray-100) 0deg)`
                                        }}>
                                            <div className="score-inner">
                                                <Sparkles size={24} />
                                                <span className="score-value">{stats?.health_score || '--'}</span>
                                                <span className="score-label">Health Score</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Treatment Count */}
                                    <div className="stat-card">
                                        <div className="stat-icon treatments">
                                            <Pill size={24} />
                                        </div>
                                        <div className="stat-content">
                                            <span className="stat-value">{stats?.total_treatments_logged || 0}</span>
                                            <span className="stat-label">Treatments Logged</span>
                                        </div>
                                        <TrendingUp size={20} className="stat-trend positive" />
                                    </div>

                                    {/* Symptom Count */}
                                    <div className="stat-card">
                                        <div className="stat-icon symptoms">
                                            <Activity size={24} />
                                        </div>
                                        <div className="stat-content">
                                            <span className="stat-value">{stats?.total_symptoms_tracked || 0}</span>
                                            <span className="stat-label">Symptoms Tracked</span>
                                        </div>
                                        <Clock size={20} className="stat-trend neutral" />
                                    </div>

                                    {/* Active Protocols */}
                                    <div className="stat-card">
                                        <div className="stat-icon protocols">
                                            <Target size={24} />
                                        </div>
                                        <div className="stat-content">
                                            <span className="stat-value">{stats?.active_protocols || 0}</span>
                                            <span className="stat-label">Active Protocols</span>
                                        </div>
                                        <Zap size={20} className="stat-trend active" />
                                    </div>
                                </div>

                                {/* Charts Row */}
                                <div className="charts-grid">
                                    {/* Most Used Remedies */}
                                    <div className="glass-card">
                                        <div className="card-header">
                                            <Heart size={20} />
                                            <h3>Most Used Remedies</h3>
                                        </div>
                                        {stats?.most_used_remedies && stats.most_used_remedies.length > 0 ? (
                                            <div className="remedy-bars">
                                                {stats.most_used_remedies.map((remedy, index) => {
                                                    const maxCount = Math.max(...stats.most_used_remedies.map(r => r.usage_count));
                                                    const percentage = (remedy.usage_count / maxCount) * 100;
                                                    const effectiveness = getEffectivenessLabel(remedy.avg_effectiveness);

                                                    return (
                                                        <div key={index} className="remedy-bar-item">
                                                            <div className="bar-header">
                                                                <span className="remedy-name">{remedy.remedy_name}</span>
                                                                <span className="usage-count">{remedy.usage_count}x</span>
                                                            </div>
                                                            <div className="bar-wrapper">
                                                                <div
                                                                    className="bar-fill"
                                                                    style={{
                                                                        width: `${percentage}%`,
                                                                        background: effectiveness.color
                                                                    }}
                                                                />
                                                            </div>
                                                            <span className="effectiveness-label" style={{ color: effectiveness.color }}>
                                                                {effectiveness.label} ({remedy.avg_effectiveness}/10)
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="empty-state">
                                                <Pill size={48} />
                                                <p>Start logging treatments to see your most used remedies</p>
                                                <button onClick={() => setShowLogModal('treatment')} className="cta-btn">
                                                    <Plus size={16} /> Log First Treatment
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Symptom Trends */}
                                    <div className="glass-card">
                                        <div className="card-header">
                                            <Activity size={20} />
                                            <h3>Symptom Trends (30 days)</h3>
                                        </div>
                                        {stats?.symptom_trends && stats.symptom_trends.length > 0 ? (
                                            <div className="symptom-trends">
                                                {stats.symptom_trends.map((trend, index) => (
                                                    <div key={index} className="trend-item">
                                                        <div className="trend-header">
                                                            <span className="symptom-name">{trend.symptom}</span>
                                                            <span
                                                                className="trend-severity"
                                                                style={{ color: getSeverityColor(trend.avg_severity) }}
                                                            >
                                                                Avg Severity: {trend.avg_severity}/10
                                                            </span>
                                                        </div>
                                                        <div className="trend-meta">
                                                            <span className="occurrences">{trend.occurrences} occurrences</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="empty-state">
                                                <Activity size={48} />
                                                <p>Track your symptoms to see patterns and trends</p>
                                                <button onClick={() => setShowLogModal('symptom')} className="cta-btn">
                                                    <Plus size={16} /> Log First Symptom
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Recent Activity */}
                                <div className="glass-card recent-activity-card">
                                    <div className="card-header">
                                        <Calendar size={20} />
                                        <h3>Recent Activity</h3>
                                    </div>
                                    {stats?.recent_activity && stats.recent_activity.length > 0 ? (
                                        <div className="activity-list">
                                            {stats.recent_activity.map((activity, index) => (
                                                <div key={index} className="activity-item">
                                                    <div className="activity-icon">
                                                        {activity.type === 'treatment' ? (
                                                            <CheckCircle2 size={20} />
                                                        ) : (
                                                            <AlertCircle size={20} />
                                                        )}
                                                    </div>
                                                    <div className="activity-content">
                                                        <p className="activity-desc">{activity.description}</p>
                                                        <span className="activity-time">{formatDate(activity.timestamp)}</span>
                                                    </div>
                                                    {activity.effectiveness && (
                                                        <span
                                                            className="activity-rating"
                                                            style={{ color: getEffectivenessLabel(activity.effectiveness).color }}
                                                        >
                                                            {activity.effectiveness}/10
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="empty-state small">
                                            <p>No recent activity. Start tracking your health journey!</p>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Treatments Tab */}
                {activeTab === 'treatments' && (
                    <div className="treatments-content">
                        <div className="glass-card">
                            <div className="card-header">
                                <Pill size={20} />
                                <h3>Treatment History</h3>
                                <button onClick={() => setShowLogModal('treatment')} className="header-action">
                                    <Plus size={16} /> Add Entry
                                </button>
                            </div>

                            {treatmentsQuery.isLoading ? (
                                <div className="loading-state small">
                                    <Loader2 size={24} className="spin" />
                                </div>
                            ) : treatmentsQuery.data && treatmentsQuery.data.length > 0 ? (
                                <div className="treatment-log-list">
                                    {treatmentsQuery.data.map((treatment) => (
                                        <div key={treatment.id} className="treatment-entry">
                                            <div className="entry-main">
                                                <h4>{treatment.remedy_name}</h4>
                                                <div className="entry-meta">
                                                    {treatment.dose && <span className="dose">{treatment.dose}</span>}
                                                    {treatment.preparation && <span className="prep">{treatment.preparation}</span>}
                                                    {treatment.target_condition && (
                                                        <span className="condition">For: {treatment.target_condition}</span>
                                                    )}
                                                </div>
                                                {treatment.notes && <p className="notes">{treatment.notes}</p>}
                                            </div>
                                            <div className="entry-side">
                                                <span className="timestamp">{formatDate(treatment.taken_at)}</span>
                                                {treatment.effectiveness && (
                                                    <span
                                                        className="effectiveness"
                                                        style={{
                                                            background: `${getEffectivenessLabel(treatment.effectiveness).color}20`,
                                                            color: getEffectivenessLabel(treatment.effectiveness).color
                                                        }}
                                                    >
                                                        {treatment.effectiveness}/10
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <Pill size={64} />
                                    <h4>No treatments logged yet</h4>
                                    <p>Start tracking your natural remedy usage to see patterns and effectiveness</p>
                                    <button onClick={() => setShowLogModal('treatment')} className="cta-btn">
                                        <Plus size={16} /> Log Your First Treatment
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Symptoms Tab */}
                {activeTab === 'symptoms' && (
                    <div className="symptoms-content">
                        <div className="glass-card">
                            <div className="card-header">
                                <Activity size={20} />
                                <h3>Symptom History (Last 30 Days)</h3>
                                <button onClick={() => setShowLogModal('symptom')} className="header-action">
                                    <Plus size={16} /> Add Entry
                                </button>
                            </div>

                            {symptomsQuery.isLoading ? (
                                <div className="loading-state small">
                                    <Loader2 size={24} className="spin" />
                                </div>
                            ) : symptomsQuery.data && symptomsQuery.data.length > 0 ? (
                                <div className="symptom-log-list">
                                    {symptomsQuery.data.map((symptom) => (
                                        <div key={symptom.id} className="symptom-entry">
                                            <div className="entry-main">
                                                <h4>{symptom.symptom}</h4>
                                                <div className="entry-meta">
                                                    {symptom.body_area && <span className="area">{symptom.body_area}</span>}
                                                    {symptom.category && <span className="category">{symptom.category}</span>}
                                                    {symptom.duration_hours && <span className="duration">{symptom.duration_hours}hrs</span>}
                                                </div>
                                                {symptom.triggers && symptom.triggers.length > 0 && (
                                                    <div className="triggers">
                                                        Triggers: {symptom.triggers.join(', ')}
                                                    </div>
                                                )}
                                                {symptom.notes && <p className="notes">{symptom.notes}</p>}
                                            </div>
                                            <div className="entry-side">
                                                <span className="timestamp">{formatDate(symptom.logged_at)}</span>
                                                {symptom.severity && (
                                                    <span
                                                        className="severity"
                                                        style={{
                                                            background: `${getSeverityColor(symptom.severity)}20`,
                                                            color: getSeverityColor(symptom.severity)
                                                        }}
                                                    >
                                                        Severity: {symptom.severity}/10
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <Activity size={64} />
                                    <h4>No symptoms tracked yet</h4>
                                    <p>Track your symptoms to identify patterns and find the right remedies</p>
                                    <button onClick={() => setShowLogModal('symptom')} className="cta-btn">
                                        <Plus size={16} /> Log Your First Symptom
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Quick Actions */}
                <section className="quick-actions">
                    <h3>Quick Actions</h3>
                    <div className="actions-grid">
                        <a href="/symptom-checker" className="action-card">
                            <Sparkles size={24} />
                            <span>Symptom Checker</span>
                            <ChevronRight size={18} />
                        </a>
                        <a href="/protocols" className="action-card">
                            <Target size={24} />
                            <span>Browse Protocols</span>
                            <ChevronRight size={18} />
                        </a>
                        <a href="/encyclopedia" className="action-card">
                            <Heart size={24} />
                            <span>Condition Encyclopedia</span>
                            <ChevronRight size={18} />
                        </a>
                    </div>
                </section>
            </div>

            <style>{`
        .health-dashboard-page {
          min-height: 100vh;
          background: linear-gradient(180deg, var(--color-primary-50) 0%, var(--bg-primary) 30%);
        }

        .dashboard-hero {
          background: linear-gradient(135deg, var(--color-primary-600) 0%, var(--color-primary-800) 100%);
          padding: var(--space-10) var(--space-6);
          color: white;
        }

        .hero-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: var(--space-6);
          flex-wrap: wrap;
        }

        .hero-icon {
          width: 72px;
          height: 72px;
          background: rgba(255,255,255,0.15);
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hero-text {
          flex: 1;
          min-width: 200px;
        }

        .hero-text h1 {
          margin: 0 0 var(--space-1);
          font-size: var(--text-3xl);
          color: white;
        }

        .hero-text p {
          margin: 0;
          opacity: 0.85;
        }

        .hero-actions {
          display: flex;
          gap: var(--space-3);
        }

        .log-btn {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-5);
          border: none;
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .log-btn.treatment {
          background: white;
          color: var(--color-primary-700);
        }

        .log-btn.symptom {
          background: rgba(255,255,255,0.2);
          color: white;
        }

        .log-btn:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-lg);
        }

        .dashboard-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: var(--space-6);
        }

        .dashboard-tabs {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-6);
          background: var(--color-gray-100);
          padding: var(--space-1);
          border-radius: var(--radius-lg);
        }

        .tab {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-5);
          background: transparent;
          border: none;
          border-radius: var(--radius-md);
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .tab:hover {
          color: var(--text-primary);
        }

        .tab.active {
          background: white;
          color: var(--color-primary-700);
          box-shadow: var(--shadow-sm);
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: var(--radius-xl);
          padding: var(--space-6);
          box-shadow: var(--shadow-md);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-5);
          color: var(--color-primary-700);
        }

        .card-header h3 {
          margin: 0;
          flex: 1;
        }

        .header-action {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-2) var(--space-3);
          background: var(--color-primary-100);
          color: var(--color-primary-700);
          border: none;
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
          font-weight: 500;
          cursor: pointer;
          transition: background var(--transition-fast);
        }

        .header-action:hover {
          background: var(--color-primary-200);
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-5);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 600px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }

        .stat-card {
          background: white;
          border-radius: var(--radius-xl);
          padding: var(--space-5);
          display: flex;
          align-items: center;
          gap: var(--space-4);
          box-shadow: var(--shadow-md);
          transition: transform var(--transition-base);
        }

        .stat-card:hover {
          transform: translateY(-2px);
        }

        .health-score-card {
          justify-content: center;
          padding: var(--space-6);
        }

        .score-circle {
          width: 140px;
          height: 140px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .score-inner {
          width: 110px;
          height: 110px;
          background: white;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-1);
        }

        .score-inner svg {
          color: var(--color-accent-500);
        }

        .score-value {
          font-size: var(--text-3xl);
          font-weight: 700;
        }

        .score-label {
          font-size: var(--text-xs);
          color: var(--text-tertiary);
        }

        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon.treatments {
          background: var(--color-primary-100);
          color: var(--color-primary-600);
        }

        .stat-icon.symptoms {
          background: var(--color-accent-100);
          color: var(--color-accent-500);
        }

        .stat-icon.protocols {
          background: #dbeafe;
          color: #3b82f6;
        }

        .stat-content {
          flex: 1;
        }

        .stat-value {
          display: block;
          font-size: var(--text-2xl);
          font-weight: 700;
        }

        .stat-label {
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .stat-trend {
          opacity: 0.6;
        }

        .stat-trend.positive { color: var(--color-evidence-1); }
        .stat-trend.active { color: #3b82f6; }

        /* Charts Grid */
        .charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-6);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 900px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
        }

        .remedy-bars, .symptom-trends {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .remedy-bar-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .bar-header {
          display: flex;
          justify-content: space-between;
        }

        .remedy-name {
          font-weight: 500;
        }

        .usage-count {
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .bar-wrapper {
          height: 8px;
          background: var(--color-gray-100);
          border-radius: var(--radius-full);
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          border-radius: var(--radius-full);
          transition: width 0.5s ease-out;
        }

        .effectiveness-label {
          font-size: var(--text-sm);
          font-weight: 500;
        }

        .trend-item {
          padding: var(--space-3);
          background: var(--color-gray-50);
          border-radius: var(--radius-lg);
        }

        .trend-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: var(--space-1);
        }

        .symptom-name {
          font-weight: 500;
        }

        .trend-severity {
          font-size: var(--text-sm);
          font-weight: 500;
        }

        .occurrences {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }

        /* Activity List */
        .activity-list {
          display: flex;
          flex-direction: column;
        }

        .activity-item {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-4) 0;
          border-bottom: 1px solid var(--color-gray-100);
        }

        .activity-item:last-child {
          border-bottom: none;
        }

        .activity-icon {
          width: 40px;
          height: 40px;
          background: var(--color-primary-100);
          color: var(--color-primary-600);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .activity-content {
          flex: 1;
        }

        .activity-desc {
          margin: 0;
          font-weight: 500;
        }

        .activity-time {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }

        .activity-rating {
          font-weight: 600;
        }

        /* Treatment & Symptom Lists */
        .treatment-log-list, .symptom-log-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .treatment-entry, .symptom-entry {
          display: flex;
          justify-content: space-between;
          gap: var(--space-4);
          padding: var(--space-4);
          background: var(--color-gray-50);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-gray-100);
        }

        .entry-main {
          flex: 1;
        }

        .entry-main h4 {
          margin: 0 0 var(--space-2);
        }

        .entry-meta {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }

        .entry-meta span {
          padding: var(--space-1) var(--space-2);
          background: var(--color-gray-100);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          color: var(--text-secondary);
        }

        .triggers {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin-bottom: var(--space-2);
        }

        .notes {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
          margin: 0;
        }

        .entry-side {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: var(--space-2);
        }

        .timestamp {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }

        .effectiveness, .severity {
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          font-weight: 600;
        }

        /* Empty States */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: var(--space-10);
          color: var(--text-tertiary);
        }

        .empty-state svg {
          opacity: 0.3;
          margin-bottom: var(--space-4);
        }

        .empty-state h4 {
          color: var(--text-secondary);
          margin-bottom: var(--space-2);
        }

        .empty-state p {
          margin-bottom: var(--space-4);
        }

        .empty-state.small {
          padding: var(--space-6);
        }

        .cta-btn {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-5);
          background: var(--color-primary-600);
          color: white;
          border: none;
          border-radius: var(--radius-lg);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .cta-btn:hover {
          background: var(--color-primary-700);
          transform: translateY(-2px);
        }

        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: var(--space-12);
          color: var(--color-primary-600);
        }

        .loading-state.small {
          padding: var(--space-6);
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Quick Actions */
        .quick-actions {
          margin-top: var(--space-8);
        }

        .quick-actions h3 {
          margin-bottom: var(--space-4);
          color: var(--text-secondary);
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-4);
        }

        @media (max-width: 768px) {
          .actions-grid {
            grid-template-columns: 1fr;
          }
        }

        .action-card {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-4) var(--space-5);
          background: white;
          border: 1px solid var(--color-gray-200);
          border-radius: var(--radius-lg);
          text-decoration: none;
          color: var(--text-primary);
          transition: all var(--transition-base);
        }

        .action-card svg:first-child {
          color: var(--color-primary-600);
        }

        .action-card span {
          flex: 1;
          font-weight: 500;
        }

        .action-card svg:last-child {
          color: var(--color-gray-400);
          transition: transform var(--transition-fast);
        }

        .action-card:hover {
          border-color: var(--color-primary-300);
          box-shadow: var(--shadow-md);
        }

        .action-card:hover svg:last-child {
          transform: translateX(4px);
          color: var(--color-primary-600);
        }

        @media (max-width: 768px) {
          .hero-content {
            flex-direction: column;
            text-align: center;
          }

          .hero-actions {
            width: 100%;
            flex-direction: column;
          }

          .log-btn {
            justify-content: center;
          }
        }
      `}</style>
        </div>
    );
}

export default HealthDashboardPage;
