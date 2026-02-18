const StatusBadge = ({ status, type = 'customer' }) => {
    const getColor = () => {
        if (type === 'customer') {
            const colors = {
                lead: 'badge-blue',
                prospect: 'badge-amber',
                customer: 'badge-green',
                churned: 'badge-red',
            };
            return colors[status] || 'badge-gray';
        }
        if (type === 'deal') {
            const colors = {
                lead: 'badge-blue',
                qualified: 'badge-cyan',
                proposal: 'badge-amber',
                negotiation: 'badge-purple',
                closed_won: 'badge-green',
                closed_lost: 'badge-red',
            };
            return colors[status] || 'badge-gray';
        }
        if (type === 'priority') {
            const colors = {
                low: 'badge-gray',
                medium: 'badge-blue',
                high: 'badge-amber',
                urgent: 'badge-red',
            };
            return colors[status] || 'badge-gray';
        }
        if (type === 'role') {
            const colors = {
                admin: 'badge-purple',
                manager: 'badge-amber',
                sales: 'badge-blue',
            };
            return colors[status] || 'badge-gray';
        }
        return 'badge-gray';
    };

    const formatLabel = (s) => s?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
        <span className={`status-badge ${getColor()}`}>
            {formatLabel(status)}
        </span>
    );
};

export default StatusBadge;
