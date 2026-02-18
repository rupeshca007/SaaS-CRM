import { useState, useEffect } from 'react';
import { dealAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const stageConfig = [
    { key: 'lead', label: 'Lead', color: '#6366f1', emoji: '🎯' },
    { key: 'qualified', label: 'Qualified', color: '#06b6d4', emoji: '✅' },
    { key: 'proposal', label: 'Proposal', color: '#f59e0b', emoji: '📝' },
    { key: 'negotiation', label: 'Negotiation', color: '#8b5cf6', emoji: '🤝' },
    { key: 'closed_won', label: 'Won', color: '#10b981', emoji: '🎉' },
    { key: 'closed_lost', label: 'Lost', color: '#ef4444', emoji: '❌' },
];

const Pipeline = () => {
    const [pipeline, setPipeline] = useState([]);
    const [loading, setLoading] = useState(true);
    const [draggedDeal, setDraggedDeal] = useState(null);

    useEffect(() => { fetchPipeline(); }, []);

    const fetchPipeline = async () => {
        try {
            const res = await dealAPI.getPipeline();
            setPipeline(res.data.pipeline);
        } catch (err) { toast.error('Failed to load pipeline'); }
        finally { setLoading(false); }
    };

    const handleDrop = async (toStage) => {
        if (!draggedDeal || draggedDeal.fromStage === toStage) { setDraggedDeal(null); return; }
        try {
            await dealAPI.update(draggedDeal.deal._id, { stage: toStage });
            toast.success(`Deal moved to ${toStage.replace(/_/g, ' ')}`);
            fetchPipeline();
        } catch (err) { toast.error('Failed to move deal'); }
        setDraggedDeal(null);
    };

    const fmt = (v) => v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(1)}K` : `$${v}`;

    if (loading) return <div className="page-loader"><div className="loading-spinner" /></div>;

    return (
        <div className="pipeline-page">
            <div className="pipeline-summary">
                {stageConfig.map(s => {
                    const d = pipeline.find(p => p.stage === s.key) || { count: 0, totalValue: 0 };
                    return (
                        <div key={s.key} className="pipeline-stat" style={{ borderColor: s.color }}>
                            <span className="pipeline-stat-emoji">{s.emoji}</span>
                            <span className="pipeline-stat-label">{s.label}</span>
                            <span className="pipeline-stat-count">{d.count}</span>
                            <span className="pipeline-stat-value">{fmt(d.totalValue)}</span>
                        </div>
                    );
                })}
            </div>
            <div className="pipeline-board">
                {stageConfig.map(s => {
                    const sd = pipeline.find(p => p.stage === s.key) || { deals: [], count: 0, totalValue: 0 };
                    return (
                        <div key={s.key} className="pipeline-column" onDragOver={e => e.preventDefault()} onDrop={() => handleDrop(s.key)}>
                            <div className="pipeline-column-header" style={{ borderTopColor: s.color }}>
                                <div className="pipeline-column-title"><span>{s.emoji}</span><span>{s.label}</span><span className="pipeline-column-count">{sd.count}</span></div>
                                <span className="pipeline-column-value">{fmt(sd.totalValue)}</span>
                            </div>
                            <div className="pipeline-column-body">
                                {sd.deals.map(deal => (
                                    <div key={deal._id} className="pipeline-card" draggable onDragStart={() => setDraggedDeal({ deal, fromStage: s.key })}>
                                        <h4 className="pipeline-card-title">{deal.title}</h4>
                                        <span className="pipeline-card-value">{fmt(deal.value)}</span>
                                        <div className="pipeline-card-meta">
                                            <StatusBadge status={deal.priority} type="priority" />
                                            <span className="pipeline-card-prob">{deal.probability}%</span>
                                        </div>
                                    </div>
                                ))}
                                {sd.deals.length === 0 && <div className="pipeline-empty">No deals</div>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Pipeline;
