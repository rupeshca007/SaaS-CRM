import { useState, useEffect } from 'react';
import { dealAPI, customerAPI, userAPI } from '../services/api';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineEye } from 'react-icons/hi';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Deals = () => {
    const [deals, setDeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stageFilter, setStageFilter] = useState('');
    const [pagination, setPagination] = useState({});
    const [showModal, setShowModal] = useState(false);
    const [editDeal, setEditDeal] = useState(null);
    const [viewDeal, setViewDeal] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [users, setUsers] = useState([]);
    const { canDeleteRecords } = useAuth();
    const [form, setForm] = useState({
        title: '', customer: '', value: 0, stage: 'lead',
        priority: 'medium', assignedTo: '', description: '', expectedCloseDate: ''
    });

    useEffect(() => { fetchDeals(); fetchCustomers(); fetchUsers(); }, [stageFilter]);

    const fetchDeals = async (page = 1) => {
        try {
            const params = { page, limit: 15 };
            if (stageFilter) params.stage = stageFilter;
            const res = await dealAPI.getAll(params);
            setDeals(res.data.deals);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error('Failed to fetch deals');
        } finally { setLoading(false); }
    };

    const fetchCustomers = async () => {
        try {
            const res = await customerAPI.getAll({ limit: 100 });
            setCustomers(res.data.customers);
        } catch (err) { /* silent */ }
    };

    const fetchUsers = async () => {
        try {
            const res = await userAPI.getAll();
            setUsers(res.data.users);
        } catch (err) { /* silent */ }
    };

    const openCreate = () => {
        setEditDeal(null);
        setForm({ title: '', customer: '', value: 0, stage: 'lead', priority: 'medium', assignedTo: '', description: '', expectedCloseDate: '' });
        setShowModal(true);
    };

    const openEdit = (deal) => {
        setEditDeal(deal);
        setForm({
            title: deal.title, customer: deal.customer?._id || '', value: deal.value,
            stage: deal.stage, priority: deal.priority, assignedTo: deal.assignedTo?._id || '',
            description: deal.description || '',
            expectedCloseDate: deal.expectedCloseDate ? deal.expectedCloseDate.split('T')[0] : ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editDeal) {
                await dealAPI.update(editDeal._id, form);
                toast.success('Deal updated');
            } else {
                await dealAPI.create(form);
                toast.success('Deal created');
            }
            setShowModal(false);
            fetchDeals();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving deal');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this deal?')) return;
        try {
            await dealAPI.delete(id);
            toast.success('Deal deleted');
            fetchDeals();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete');
        }
    };

    const formatCurrency = (val) => `$${(val || 0).toLocaleString()}`;

    return (
        <div className="deals-page">
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <select className="toolbar-select" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                        <option value="">All Stages</option>
                        <option value="lead">Lead</option>
                        <option value="qualified">Qualified</option>
                        <option value="proposal">Proposal</option>
                        <option value="negotiation">Negotiation</option>
                        <option value="closed_won">Closed Won</option>
                        <option value="closed_lost">Closed Lost</option>
                    </select>
                </div>
                <button className="btn btn-primary" onClick={openCreate}>
                    <HiOutlinePlus /> New Deal
                </button>
            </div>

            {loading ? (
                <div className="page-loader"><div className="loading-spinner" /></div>
            ) : (
                <>
                    <div className="data-table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Deal</th>
                                    <th>Customer</th>
                                    <th>Value</th>
                                    <th>Stage</th>
                                    <th>Priority</th>
                                    <th>Probability</th>
                                    <th>Assigned To</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {deals.map((deal) => (
                                    <tr key={deal._id}>
                                        <td><span className="cell-primary">{deal.title}</span></td>
                                        <td>{deal.customer?.name || '-'}</td>
                                        <td className="cell-currency">{formatCurrency(deal.value)}</td>
                                        <td><StatusBadge status={deal.stage} type="deal" /></td>
                                        <td><StatusBadge status={deal.priority} type="priority" /></td>
                                        <td>
                                            <div className="probability-bar">
                                                <div className="probability-fill" style={{ width: `${deal.probability}%` }} />
                                                <span>{deal.probability}%</span>
                                            </div>
                                        </td>
                                        <td className="cell-secondary">
                                            {deal.assignedTo ? `${deal.assignedTo.firstName} ${deal.assignedTo.lastName}` : '-'}
                                        </td>
                                        <td>
                                            <div className="action-btns">
                                                <button className="icon-btn" onClick={() => setViewDeal(deal)}><HiOutlineEye /></button>
                                                <button className="icon-btn" onClick={() => openEdit(deal)}><HiOutlinePencil /></button>
                                                {canDeleteRecords && (
                                                    <button className="icon-btn icon-btn-danger" onClick={() => handleDelete(deal._id)}><HiOutlineTrash /></button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {deals.length === 0 && <tr><td colSpan="8" className="empty-row">No deals found</td></tr>}
                            </tbody>
                        </table>
                    </div>

                    {pagination.pages > 1 && (
                        <div className="pagination">
                            {Array.from({ length: pagination.pages }, (_, i) => (
                                <button key={i} className={`page-btn ${pagination.page === i + 1 ? 'active' : ''}`} onClick={() => fetchDeals(i + 1)}>{i + 1}</button>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Create/Edit Modal */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editDeal ? 'Edit Deal' : 'New Deal'} size="large">
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Title *</label>
                        <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Customer *</label>
                            <select value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} required>
                                <option value="">Select Customer</option>
                                {customers.map(c => <option key={c._id} value={c._id}>{c.name} ({c.company})</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Value ($) *</label>
                            <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: parseInt(e.target.value) || 0 })} required />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Stage</label>
                            <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
                                <option value="lead">Lead</option>
                                <option value="qualified">Qualified</option>
                                <option value="proposal">Proposal</option>
                                <option value="negotiation">Negotiation</option>
                                <option value="closed_won">Closed Won</option>
                                <option value="closed_lost">Closed Lost</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Priority</label>
                            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Assigned To</label>
                            <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                                <option value="">Unassigned</option>
                                {users.map(u => <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Expected Close Date</label>
                            <input type="date" value={form.expectedCloseDate} onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">{editDeal ? 'Update' : 'Create'}</button>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={!!viewDeal} onClose={() => setViewDeal(null)} title="Deal Details">
                {viewDeal && (
                    <div className="detail-view">
                        <div className="detail-header">
                            <div>
                                <h2>{viewDeal.title}</h2>
                                <p>{viewDeal.customer?.name} · {viewDeal.customer?.company}</p>
                            </div>
                            <StatusBadge status={viewDeal.stage} type="deal" />
                        </div>
                        <div className="detail-grid">
                            <div className="detail-item"><span className="detail-label">Value</span><span className="detail-value-highlight">{formatCurrency(viewDeal.value)}</span></div>
                            <div className="detail-item"><span className="detail-label">Probability</span><span>{viewDeal.probability}%</span></div>
                            <div className="detail-item"><span className="detail-label">Priority</span><StatusBadge status={viewDeal.priority} type="priority" /></div>
                            <div className="detail-item"><span className="detail-label">Assigned To</span><span>
                                {viewDeal.assignedTo ? `${viewDeal.assignedTo.firstName} ${viewDeal.assignedTo.lastName}` : 'Unassigned'}
                            </span></div>
                            <div className="detail-item"><span className="detail-label">Expected Close</span><span>{viewDeal.expectedCloseDate ? new Date(viewDeal.expectedCloseDate).toLocaleDateString() : '-'}</span></div>
                            <div className="detail-item"><span className="detail-label">Created</span><span>{new Date(viewDeal.createdAt).toLocaleDateString()}</span></div>
                        </div>
                        {viewDeal.description && (
                            <div className="detail-notes"><span className="detail-label">Description</span><p>{viewDeal.description}</p></div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default Deals;
