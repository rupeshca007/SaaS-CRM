import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    HiOutlineHome,
    HiOutlineUsers,
    HiOutlineBriefcase,
    HiOutlineCurrencyDollar,
    HiOutlineClipboardList,
    HiOutlineCog,
    HiOutlineLogout
} from 'react-icons/hi';
import { useState } from 'react';

const Sidebar = () => {
    const { user, logout, canManageUsers } = useAuth();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);

    const navItems = [
        { path: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
        { path: '/customers', icon: HiOutlineUsers, label: 'Customers' },
        { path: '/deals', icon: HiOutlineCurrencyDollar, label: 'Deals' },
        { path: '/pipeline', icon: HiOutlineBriefcase, label: 'Pipeline' },
        { path: '/activities', icon: HiOutlineClipboardList, label: 'Activities' },
    ];

    if (canManageUsers) {
        navItems.push({ path: '/team', icon: HiOutlineCog, label: 'Team' });
    }

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                <div className="logo">
                    <div className="logo-icon">
                        <svg viewBox="0 0 32 32" fill="none">
                            <rect width="32" height="32" rx="8" fill="url(#grad)" />
                            <path d="M8 16L14 22L24 10" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            <defs>
                                <linearGradient id="grad" x1="0" y1="0" x2="32" y2="32">
                                    <stop stopColor="#6366f1" />
                                    <stop offset="1" stopColor="#8b5cf6" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    {!collapsed && <span className="logo-text">CRM<span className="logo-accent">Pro</span></span>}
                </div>
                <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        {collapsed ? (
                            <path d="M9 18l6-6-6-6" />
                        ) : (
                            <path d="M15 18l-6-6 6-6" />
                        )}
                    </svg>
                </button>
            </div>

            {!collapsed && (
                <div className="sidebar-tenant">
                    <div className="tenant-badge">
                        {user?.tenant?.name?.charAt(0)}
                    </div>
                    <div className="tenant-info">
                        <span className="tenant-name">{user?.tenant?.name}</span>
                        <span className="tenant-plan">{user?.role}</span>
                    </div>
                </div>
            )}

            <nav className="sidebar-nav">
                {navItems.map(({ path, icon: Icon, label }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        title={collapsed ? label : ''}
                    >
                        <Icon className="nav-icon" />
                        {!collapsed && <span className="nav-label">{label}</span>}
                        {!collapsed && location.pathname === path && <div className="nav-indicator" />}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button className="logout-btn" onClick={logout} title="Logout">
                    <HiOutlineLogout className="nav-icon" />
                    {!collapsed && <span>Logout</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
