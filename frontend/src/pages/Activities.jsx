import { useState, useEffect } from 'react';
import { activityAPI } from '../services/api';
import toast from 'react-hot-toast';

const iconMap = {
    deal_won: '🎉', deal_lost: '❌', deal_created: '💼', deal_stage_changed: '📊', deal_updated: '✏️',
    customer_created: '👤', customer_updated: '📋', customer_deleted: '🗑️',
    note_added: '📝', email_sent: '📧', call_made: '📞', meeting_scheduled: '📅',
    user_login: '🔑', user_created: '👥', user_updated: '⚙️', task_completed: '✅'
};

const Activities = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [typeFilter, setTypeFilter] = useState('');
    const [pagination, setPagination] = useState({});

    useEffect(() => { fetchActivities(); }, [typeFilter]);

    const fetchActivities = async (page = 1) => {
        try {
            const params = { page, limit: 25 };
            if (typeFilter) params.type = typeFilter;
            const res = await activityAPI.getAll(params);
            setActivities(res.data.activities);
            setPagination(res.data.pagination);
        } catch (err) { toast.error('Failed to fetch activities'); }
        finally { setLoading(false); }
    };

    const timeAgo = (date) => {
        const s = Math.floor((new Date() - new Date(date)) / 1000);
        if (s < 60) return 'just now';
        if (s < 3600) return `${Math.floor(s / 60)}m ago`;
        if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
        return `${Math.floor(s / 86400)}d ago`;
    };

    if (loading) return <div className="page-loader"><div className="loading-spinner" /></div>;

    return (
        <div className="activities-page">
            <div className="page-toolbar">
                <select className="toolbar-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                    <option value="">All Activities</option>
                    <option value="deal_won">Deals Won</option>
                    <option value="deal_lost">Deals Lost</option>
                    <option value="deal_created">Deals Created</option>
                    <option value="deal_stage_changed">Stage Changes</option>
                    <option value="customer_created">Customers Created</option>
                    <option value="user_login">Logins</option>
                    <option value="email_sent">Emails</option>
                    <option value="call_made">Calls</option>
                </select>
            </div>
            <div className="activity-timeline">
                {activities.map((act, i) => (
                    <div key={i} className="timeline-item">
                        <div className="timeline-dot">{iconMap[act.type] || '📋'}</div>
                        <div className="timeline-content">
                            <div className="timeline-header">
                                <span className="timeline-user">{act.user?.firstName} {act.user?.lastName}</span>
                                <span className="timeline-time">{timeAgo(act.createdAt)}</span>
                            </div>
                            <p className="timeline-desc">{act.description}</p>
                            <span className="timeline-type">{act.type?.replace(/_/g, ' ')}</span>
                        </div>
                    </div>
                ))}
                {activities.length === 0 && <div className="empty-state">No activities found</div>}
            </div>
            {pagination.pages > 1 && (
                <div className="pagination">
                    {Array.from({ length: pagination.pages }, (_, i) => (
                        <button key={i} className={`page-btn ${pagination.page === i + 1 ? 'active' : ''}`} onClick={() => fetchActivities(i + 1)}>{i + 1}</button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Activities;
