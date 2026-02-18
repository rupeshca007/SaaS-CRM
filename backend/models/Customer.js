const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true
    },
    email: {
        type: String,
        lowercase: true,
        trim: true
    },
    phone: String,
    company: String,
    position: String,
    status: {
        type: String,
        enum: ['lead', 'prospect', 'customer', 'churned'],
        default: 'lead'
    },
    source: {
        type: String,
        enum: ['website', 'referral', 'social_media', 'cold_call', 'email_campaign', 'trade_show', 'other'],
        default: 'other'
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    tags: [String],
    notes: String,
    address: {
        street: String,
        city: String,
        state: String,
        country: String,
        zip: String
    },
    value: {
        type: Number,
        default: 0
    },
    lastContactDate: Date
}, {
    timestamps: true
});

customerSchema.index({ tenant: 1, email: 1 });
customerSchema.index({ tenant: 1, status: 1 });
customerSchema.index({ tenant: 1, assignedTo: 1 });

module.exports = mongoose.model('Customer', customerSchema);
