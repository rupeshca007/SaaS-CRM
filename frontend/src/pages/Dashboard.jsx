import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import {
    HiOutlineUsers, HiOutlineCurrencyDollar, HiOutlineTrendingUp,
    HiOutlineBriefcase, HiOutlineChartBar, HiOutlineCheckCircle
} from 'react-icons/hi';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import StatusBadge from '../components/StatusBadge';

const COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#8b5cf6', '#10b981', '#ef4444'];

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await dashboardAPI.get();
            setData(res.data);
        } catch (error) {
            console.error('Dashboard fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="page-loader">
                <div className="loading-spinner" />
            </div>
        );
    }

    if (!data) return <div className="empty-state">Failed to load dashboard data</div>;

    const { overview, dealsByStage, monthlyRevenue, topSalesReps, recentActivities, recentCustomers, customersByStatus } = data;

    // Format pipeline data for chart
    const stageLabels = {
        lead: 'Lead', qualified: 'Qualified', proposal: 'Proposal',
        negotiation: 'Negotiation', closed_won: 'Won', closed_lost: 'Lost'
    };
    const pipelineData = Object.entries(dealsByStage || {}).map(([key, val]) => ({
        name: stageLabels[key] || key,
        count: val.count || 0,
        value: (val.value || 0) / 1000
    }));

    // Customer status data
    const customerStatusData = Object.entries(customersByStatus || {}).map(([key, val]) => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        value: val
    }));

    // Monthly revenue data
    const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueData = (monthlyRevenue || []).map(item => ({
        name: `${monthNames[item._id.month]} ${item._id.year}`,
        revenue: item.revenue / 1000,
        deals: item.count
    }));

    const formatCurrency = (val) => {
        if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
        if (val >= 1000) return `$${(val / 1000).toFixed(1)}K`;
        return `$${val}`;
    };

    const getActivityIcon = (type) => {
        const iconMap = {
            deal_won: '🎉', deal_lost: '❌', deal_created: '💼',
            deal_stage_changed: '📊', customer_created: '👤',
            note_added: '📝', email_sent: '📧', call_made: '📞',
            meeting_scheduled: '📅', user_login: '🔑', task_completed: '✅'
        };
        return iconMap[type] || '📋';
    };

    const timeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        if (seconds < 60) return 'just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    };

    return (
        <div className="dashboard-page">
            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="kpi-card kpi-purple">
                    <div className="kpi-icon-wrap">
                        <HiOutlineUsers />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{overview.totalCustomers}</span>
                        <span className="kpi-label">Total Customers</span>
                    </div>
                    <div className="kpi-trend up">
                        <HiOutlineTrendingUp /> Active
                    </div>
                </div>
                <div className="kpi-card kpi-blue">
                    <div className="kpi-icon-wrap">
                        <HiOutlineBriefcase />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{overview.totalDeals}</span>
                        <span className="kpi-label">Total Deals</span>
                    </div>
                    <div className="kpi-trend">
                        {overview.wonDeals} won
                    </div>
                </div>
                <div className="kpi-card kpi-green">
                    <div className="kpi-icon-wrap">
                        <HiOutlineCurrencyDollar />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{formatCurrency(overview.pipelineValue)}</span>
                        <span className="kpi-label">Pipeline Value</span>
                    </div>
                    <div className="kpi-trend up">
                        <HiOutlineTrendingUp /> Active
                    </div>
                </div>
                <div className="kpi-card kpi-amber">
                    <div className="kpi-icon-wrap">
                        <HiOutlineChartBar />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{overview.winRate}%</span>
                        <span className="kpi-label">Win Rate</span>
                    </div>
                    <div className="kpi-trend">
                        <HiOutlineCheckCircle /> {formatCurrency(overview.wonRevenue)}
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="dashboard-charts">
                <div className="chart-card chart-wide">
                    <div className="chart-header">
                        <h3>Revenue Trend</h3>
                        <span className="chart-subtitle">Last 6 months</span>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={revenueData}>
                                <defs>
                                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v}K`} />
                                <Tooltip
                                    contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#e2e8f0' }}
                                    formatter={(value) => [`$${value}K`, 'Revenue']}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#revenueGrad)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-card">
                    <div className="chart-header">
                        <h3>Customer Status</h3>
                    </div>
                    <div className="chart-body chart-center">
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={customerStatusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={4}
                                    dataKey="value"
                                >
                                    {customerStatusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#e2e8f0' }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Pipeline Bar Chart + Top Sales */}
            <div className="dashboard-charts">
                <div className="chart-card chart-wide">
                    <div className="chart-header">
                        <h3>Sales Pipeline</h3>
                        <span className="chart-subtitle">Deals by stage (value in $K)</span>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={pipelineData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#e2e8f0' }}
                                />
                                <Bar dataKey="count" fill="#6366f1" name="Deals" radius={[6, 6, 0, 0]} />
                                <Bar dataKey="value" fill="#06b6d4" name="Value ($K)" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-card">
                    <div className="chart-header">
                        <h3>Top Performers</h3>
                    </div>
                    <div className="chart-body">
                        <div className="leaderboard">
                            {(topSalesReps || []).map((rep, index) => (
                                <div key={index} className="leaderboard-item">
                                    <div className="leaderboard-rank">#{index + 1}</div>
                                    <div className="leaderboard-info">
                                        <span className="leaderboard-name">{rep.name}</span>
                                        <span className="leaderboard-stats">{rep.dealCount} deals</span>
                                    </div>
                                    <span className="leaderboard-value">{formatCurrency(rep.totalRevenue)}</span>
                                </div>
                            ))}
                            {(!topSalesReps || topSalesReps.length === 0) && (
                                <p className="empty-text">No data yet</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activity + Recent Customers */}
            <div className="dashboard-bottom">
                <div className="card">
                    <div className="card-header">
                        <h3>Recent Activity</h3>
                    </div>
                    <div className="activity-feed">
                        {(recentActivities || []).slice(0, 10).map((act, i) => (
                            <div key={i} className="activity-item">
                                <span className="activity-icon">{getActivityIcon(act.type)}</span>
                                <div className="activity-content">
                                    <p className="activity-desc">{act.description}</p>
                                    <span className="activity-time">{timeAgo(act.createdAt)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="card">
                    <div className="card-header">
                        <h3>Recent Customers</h3>
                    </div>
                    <div className="recent-list">
                        {(recentCustomers || []).map((cust, i) => (
                            <div key={i} className="recent-item">
                                <div className="recent-avatar">{cust.name?.charAt(0)}</div>
                                <div className="recent-info">
                                    <span className="recent-name">{cust.name}</span>
                                    <span className="recent-company">{cust.company}</span>
                                </div>
                                <StatusBadge status={cust.status} type="customer" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
