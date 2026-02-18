import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { HiOutlineBell, HiOutlineSearch } from 'react-icons/hi';

const pageTitles = {
    '/dashboard': 'Dashboard',
    '/customers': 'Customers',
    '/deals': 'Deals',
    '/pipeline': 'Sales Pipeline',
    '/activities': 'Activity Log',
    '/team': 'Team Management',
};

const Header = () => {
    const { user } = useAuth();
    const location = useLocation();

    const getInitials = () => {
        if (!user) return '?';
        return `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`;
    };

    const pageTitle = pageTitles[location.pathname] || 'CRM';

    return (
        <header className="app-header">
            <div className="header-left">
                <h1 className="page-title">{pageTitle}</h1>
            </div>
            <div className="header-right">
                <div className="header-search">
                    <HiOutlineSearch className="search-icon" />
                    <input type="text" placeholder="Search..." className="search-input" />
                </div>
                <button className="notification-btn">
                    <HiOutlineBell />
                    <span className="notification-dot" />
                </button>
                <div className="user-profile">
                    <div className="avatar">
                        {getInitials()}
                    </div>
                    <div className="user-info">
                        <span className="user-name">{user?.firstName} {user?.lastName}</span>
                        <span className="user-role">{user?.role}</span>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
