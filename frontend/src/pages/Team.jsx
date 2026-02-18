import { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const Team = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'sales', phone: '' });

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async () => {
        try { const res = await userAPI.getAll(); setUsers(res.data.users); }
        catch (err) { toast.error('Failed to fetch team'); }
        finally { setLoading(false); }
    };

    const openCreate = () => {
        setEditUser(null);
        setForm({ firstName: '', lastName: '', email: '', password: '', role: 'sales', phone: '' });
        setShowModal(true);
    };

    const openEdit = (u) => {
        setEditUser(u);
        setForm({ firstName: u.firstName, lastName: u.lastName, email: u.email, password: '', role: u.role, phone: u.phone || '' });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = { ...form };
            if (editUser && !data.password) delete data.password;
            if (editUser) { await userAPI.update(editUser._id, data); toast.success('User updated'); }
            else { await userAPI.create(data); toast.success('User created'); }
            setShowModal(false); fetchUsers();
        } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this user?')) return;
        try { await userAPI.delete(id); toast.success('User deleted'); fetchUsers(); }
        catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    if (loading) return <div className="page-loader"><div className="loading-spinner" /></div>;

    return (
        <div className="team-page">
            <div className="page-toolbar">
                <div className="toolbar-left"><h2>Team Members ({users.length})</h2></div>
                <button className="btn btn-primary" onClick={openCreate}><HiOutlinePlus /> Add User</button>
            </div>
            <div className="team-grid">
                {users.map(u => (
                    <div key={u._id} className="team-card">
                        <div className="team-card-avatar">{u.firstName?.charAt(0)}{u.lastName?.charAt(0)}</div>
                        <h3>{u.firstName} {u.lastName}</h3>
                        <p className="team-card-email">{u.email}</p>
                        <StatusBadge status={u.role} type="role" />
                        <p className="team-card-phone">{u.phone || 'No phone'}</p>
                        <div className="team-card-status">{u.isActive ? <span className="status-dot active" /> : <span className="status-dot inactive" />}{u.isActive ? 'Active' : 'Inactive'}</div>
                        <div className="team-card-actions">
                            <button className="icon-btn" onClick={() => openEdit(u)}><HiOutlinePencil /></button>
                            <button className="icon-btn icon-btn-danger" onClick={() => handleDelete(u._id)}><HiOutlineTrash /></button>
                        </div>
                    </div>
                ))}
            </div>
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editUser ? 'Edit User' : 'Add User'}>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-row">
                        <div className="form-group"><label>First Name</label><input type="text" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required /></div>
                        <div className="form-group"><label>Last Name</label><input type="text" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required /></div>
                    </div>
                    <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                    <div className="form-row">
                        <div className="form-group"><label>Password {editUser && '(leave blank to keep)'}</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} {...(!editUser ? { required: true } : {})} /></div>
                        <div className="form-group"><label>Role</label><select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option value="sales">Sales</option><option value="manager">Manager</option><option value="admin">Admin</option></select></div>
                    </div>
                    <div className="form-group"><label>Phone</label><input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">{editUser ? 'Update' : 'Create'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Team;
