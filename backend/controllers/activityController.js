const Activity = require('../models/Activity');

// @desc    Get activity logs
// @route   GET /api/activities
const getActivities = async (req, res) => {
    try {
        const { type, entityType, entityId, page = 1, limit = 30 } = req.query;

        const filter = { tenant: req.tenantId };
        if (type) filter.type = type;
        if (entityType) filter.entityType = entityType;
        if (entityId) filter.entityId = entityId;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [activities, total] = await Promise.all([
            Activity.find(filter)
                .populate('user', 'firstName lastName avatar')
                .sort('-createdAt')
                .skip(skip)
                .limit(parseInt(limit)),
            Activity.countDocuments(filter)
        ]);

        res.json({
            activities,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { getActivities };
