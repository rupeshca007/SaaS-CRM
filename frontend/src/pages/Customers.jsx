import { useState, useEffect } from 'react';
import { customerAPI, userAPI } from '../services/api';
import { HiOutlinePlus, HiOutlineSearch, HiOutlinePencil, HiOutlineTrash, HiOutlineEye } from 'react-icons/hi';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [pagination, setPagination] = useState({});
    const [showModal, setShowModal] = useState(false);
    const [editCustomer, setEditCustomer] = useState(null);
    const [viewCustomer, setViewCustomer] = useState(null);
    const [users, setUsers] = useState([]);
    const { canDeleteRecords } = useAuth();
    const [form, setForm] = useState({
        name: '', email: '', phone: '', company: '', position: '',
        status: 'lead', source: 'other', assignedTo: '', notes: '', value: 0
    });

    useEffect(() => { fetchCustomers(); fetchUsers(); }, [statusFilter]);

    const fetchCustomers = async (page = 1) => {
        try {
            const params = { page, limit: 15 };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            const res = await customerAPI.getAll(params);
            setCustomers(res.data.customers);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error('Failed to fetch customers');
        } finally { setLoading(false); }
    };

    const fetchUsers = async () => {
        try {
            const res = await userAPI.getAll();
            setUsers(res.data.users);
        } catch (err) { /* silent */ }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchCustomers();
    };

    const openCreate = () => {
        setEditCustomer(null);
        setForm({ name: '', email: '', phone: '', company: '', position: '', status: 'lead', source: 'other', assignedTo: '', notes: '', value: 0 });
        setShowModal(true);
    };

    const openEdit = (cust) => {
        setEditCustomer(cust);
        setForm({
            name: cust.name, email: cust.email || '', phone: cust.phone || '',
            company: cust.company || '', position: cust.position || '',
            status: cust.status, source: cust.source || 'other',
            assignedTo: cust.assignedTo?._id || '', notes: cust.notes || '', value: cust.value || 0
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editCustomer) {
                await customerAPI.update(editCustomer._id, form);
                toast.success('Customer updated');
            } else {
                await customerAPI.create(form);
                toast.success('Customer created');
            }
            setShowModal(false);
            fetchCustomers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving customer');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this customer?')) return;
        try {
            await customerAPI.delete(id);
            toast.success('Customer deleted');
            fetchCustomers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete customer');
        }
    };

    const formatCurrency = (val) => `$${(val || 0).toLocaleString()}`;

    return (
        <div className="customers-page">
            {/* Toolbar */}
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <form onSubmit={handleSearch} className="toolbar-search">
                        <HiOutlineSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search customers..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </form>
                    <select
                        className="toolbar-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">All Status</option>
                        <option value="lead">Lead</option>
                        <option value="prospect">Prospect</option>
                        <option value="customer">Customer</option>
                        <option value="churned">Churned</option>
                    </select>
                </div>
                <button className="btn btn-primary" onClick={openCreate}>
                    <HiOutlinePlus /> New Customer
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="page-loader"><div className="loading-spinner" /></div>
            ) : (
                <>
                    <div className="data-table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Company</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                    <th>Source</th>
                                    <th>Value</th>
                                    <th>Assigned To</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map((cust) => (
                                    <tr key={cust._id}>
                                        <td>
                                            <div className="cell-with-avatar">
                                                <div className="table-avatar">{cust.name?.charAt(0)}</div>
                                                <span className="cell-primary">{cust.name}</span>
                                            </div>
                                        </td>
                                        <td>{cust.company || '-'}</td>
                                        <td className="cell-secondary">{cust.email || '-'}</td>
                                        <td><StatusBadge status={cust.status} type="customer" /></td>
                                        <td className="cell-secondary">{cust.source?.replace(/_/g, ' ')}</td>
                                        <td className="cell-currency">{formatCurrency(cust.value)}</td>
                                        <td className="cell-secondary">
                                            {cust.assignedTo ? `${cust.assignedTo.firstName} ${cust.assignedTo.lastName}` : '-'}
                                        </td>
                                        <td>
                                            <div className="action-btns">
                                                <button className="icon-btn" onClick={() => setViewCustomer(cust)} title="View">
                                                    <HiOutlineEye />
                                                </button>
                                                <button className="icon-btn" onClick={() => openEdit(cust)} title="Edit">
                                                    <HiOutlinePencil />
                                                </button>
                                                {canDeleteRecords && (
                                                    <button className="icon-btn icon-btn-danger" onClick={() => handleDelete(cust._id)} title="Delete">
                                                        <HiOutlineTrash />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {customers.length === 0 && (
                                    <tr><td colSpan="8" className="empty-row">No customers found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="pagination">
                            {Array.from({ length: pagination.pages }, (_, i) => (
                                <button
                                    key={i}
                                    className={`page-btn ${pagination.page === i + 1 ? 'active' : ''}`}
                                    onClick={() => fetchCustomers(i + 1)}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Create/Edit Modal */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editCustomer ? 'Edit Customer' : 'New Customer'} size="large">
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label>Name *</label>
                            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Company</label>
                            <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Phone</label>
                            <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Status</label>
                            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                <option value="lead">Lead</option>
                                <option value="prospect">Prospect</option>
                                <option value="customer">Customer</option>
                                <option value="churned">Churned</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Source</label>
                            <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                                <option value="website">Website</option>
                                <option value="referral">Referral</option>
                                <option value="social_media">Social Media</option>
                                <option value="cold_call">Cold Call</option>
                                <option value="email_campaign">Email Campaign</option>
                                <option value="trade_show">Trade Show</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Position</label>
                            <input type="text" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Value ($)</label>
                            <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: parseInt(e.target.value) || 0 })} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Assigned To</label>
                        <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                            <option value="">Unassigned</option>
                            {users.map(u => (
                                <option key={u._id} value={u._id}>{u.firstName} {u.lastName} ({u.role})</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Notes</label>
                        <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">{editCustomer ? 'Update' : 'Create'}</button>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={!!viewCustomer} onClose={() => setViewCustomer(null)} title="Customer Details" size="medium">
                {viewCustomer && (
                    <div className="detail-view">
                        <div className="detail-header">
                            <div className="detail-avatar">{viewCustomer.name?.charAt(0)}</div>
                            <div>
                                <h2>{viewCustomer.name}</h2>
                                <p>{viewCustomer.company} {viewCustomer.position && `· ${viewCustomer.position}`}</p>
                            </div>
                            <StatusBadge status={viewCustomer.status} type="customer" />
                        </div>
                        <div className="detail-grid">
                            <div className="detail-item"><span className="detail-label">Email</span><span>{viewCustomer.email || '-'}</span></div>
                            <div className="detail-item"><span className="detail-label">Phone</span><span>{viewCustomer.phone || '-'}</span></div>
                            <div className="detail-item"><span className="detail-label">Source</span><span>{viewCustomer.source?.replace(/_/g, ' ')}</span></div>
                            <div className="detail-item"><span className="detail-label">Value</span><span>{formatCurrency(viewCustomer.value)}</span></div>
                            <div className="detail-item"><span className="detail-label">Assigned To</span><span>
                                {viewCustomer.assignedTo ? `${viewCustomer.assignedTo.firstName} ${viewCustomer.assignedTo.lastName}` : 'Unassigned'}
                            </span></div>
                            <div className="detail-item"><span className="detail-label">Created</span><span>{new Date(viewCustomer.createdAt).toLocaleDateString()}</span></div>
                        </div>
                        {viewCustomer.notes && (
                            <div className="detail-notes">
                                <span className="detail-label">Notes</span>
                                <p>{viewCustomer.notes}</p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default Customers;
