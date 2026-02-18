const Activity = require('../models/Activity');

const logActivity = async ({ tenant, user, type, description, entityType, entityId, metadata, ipAddress }) => {
    try {
        await Activity.create({
            tenant,
            user,
            type,
            description,
            entityType,
            entityId,
            metadata,
            ipAddress
        });
    } catch (error) {
        console.error('Failed to log activity:', error.message);
    }
};

module.exports = logActivity;
