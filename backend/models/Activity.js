const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: [
            'customer_created', 'customer_updated', 'customer_deleted',
            'deal_created', 'deal_updated', 'deal_stage_changed', 'deal_won', 'deal_lost',
            'user_login', 'user_created', 'user_updated',
            'note_added', 'email_sent', 'call_made', 'meeting_scheduled',
            'task_completed'
        ],
        required: true
    },
    description: {
        type: String,
        required: true
    },
    entityType: {
        type: String,
        enum: ['customer', 'deal', 'user', 'tenant'],
    },
    entityId: {
        type: mongoose.Schema.Types.ObjectId,
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    ipAddress: String
}, {
    timestamps: true
});

activitySchema.index({ tenant: 1, createdAt: -1 });
activitySchema.index({ tenant: 1, user: 1 });
activitySchema.index({ tenant: 1, entityType: 1, entityId: 1 });

module.exports = mongoose.model('Activity', activitySchema);
