const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
        index: true
    },
    title: {
        type: String,
        required: [true, 'Deal title is required'],
        trim: true
    },
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },
    value: {
        type: Number,
        required: [true, 'Deal value is required'],
        min: 0
    },
    currency: {
        type: String,
        default: 'USD'
    },
    stage: {
        type: String,
        enum: ['lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'],
        default: 'lead'
    },
    probability: {
        type: Number,
        min: 0,
        max: 100,
        default: 10
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    expectedCloseDate: Date,
    actualCloseDate: Date,
    description: String,
    notes: String,
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    tags: [String]
}, {
    timestamps: true
});

dealSchema.index({ tenant: 1, stage: 1 });
dealSchema.index({ tenant: 1, assignedTo: 1 });
dealSchema.index({ tenant: 1, customer: 1 });

// Auto-set probability based on stage
dealSchema.pre('save', function () {
    if (this.isModified('stage')) {
        const probabilities = {
            lead: 10,
            qualified: 25,
            proposal: 50,
            negotiation: 75,
            closed_won: 100,
            closed_lost: 0
        };
        this.probability = probabilities[this.stage] || this.probability;

        if (this.stage === 'closed_won' || this.stage === 'closed_lost') {
            this.actualCloseDate = new Date();
        }
    }
});

module.exports = mongoose.model('Deal', dealSchema);
