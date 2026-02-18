const Deal = require('../models/Deal');
const logActivity = require('../utils/logActivity');

// @desc    Get all deals for tenant
// @route   GET /api/deals
const getDeals = async (req, res) => {
    try {
        const { stage, assignedTo, customer, priority, page = 1, limit = 20 } = req.query;

        const filter = { tenant: req.tenantId };

        if (stage) filter.stage = stage;
        if (assignedTo) filter.assignedTo = assignedTo;
        if (customer) filter.customer = customer;
        if (priority) filter.priority = priority;

        // Sales reps see only their deals
        if (req.user.role === 'sales') {
            filter.assignedTo = req.user._id;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [deals, total] = await Promise.all([
            Deal.find(filter)
                .populate('customer', 'name email company')
                .populate('assignedTo', 'firstName lastName')
                .sort('-createdAt')
                .skip(skip)
                .limit(parseInt(limit)),
            Deal.countDocuments(filter)
        ]);

        res.json({
            deals,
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

// @desc    Get deals grouped by stage (pipeline view)
// @route   GET /api/deals/pipeline
const getPipeline = async (req, res) => {
    try {
        const filter = { tenant: req.tenantId };

        if (req.user.role === 'sales') {
            filter.assignedTo = req.user._id;
        }

        const pipeline = await Deal.aggregate([
            { $match: { tenant: req.user.tenant } },
            {
                $group: {
                    _id: '$stage',
                    deals: { $push: '$$ROOT' },
                    totalValue: { $sum: '$value' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];
        const result = stages.map(stage => {
            const found = pipeline.find(p => p._id === stage);
            return {
                stage,
                deals: found ? found.deals : [],
                totalValue: found ? found.totalValue : 0,
                count: found ? found.count : 0
            };
        });

        res.json({ pipeline: result });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get single deal
// @route   GET /api/deals/:id
const getDeal = async (req, res) => {
    try {
        const deal = await Deal.findOne({ _id: req.params.id, tenant: req.tenantId })
            .populate('customer', 'name email company phone')
            .populate('assignedTo', 'firstName lastName email');

        if (!deal) {
            return res.status(404).json({ message: 'Deal not found' });
        }

        res.json({ deal });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create deal
// @route   POST /api/deals
const createDeal = async (req, res) => {
    try {
        const dealData = {
            ...req.body,
            tenant: req.tenantId,
            assignedTo: req.body.assignedTo || req.user._id
        };

        const deal = await Deal.create(dealData);
        await deal.populate('customer', 'name email company');

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'deal_created',
            description: `Created deal "${deal.title}" worth $${deal.value}`,
            entityType: 'deal',
            entityId: deal._id
        });

        res.status(201).json({ deal });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update deal
// @route   PUT /api/deals/:id
const updateDeal = async (req, res) => {
    try {
        const oldDeal = await Deal.findOne({ _id: req.params.id, tenant: req.tenantId });
        if (!oldDeal) {
            return res.status(404).json({ message: 'Deal not found' });
        }

        const oldStage = oldDeal.stage;

        Object.assign(oldDeal, req.body);
        await oldDeal.save();

        await oldDeal.populate('customer', 'name email company');
        await oldDeal.populate('assignedTo', 'firstName lastName');

        // Log stage change specifically
        if (req.body.stage && req.body.stage !== oldStage) {
            const activityType = req.body.stage === 'closed_won' ? 'deal_won' :
                req.body.stage === 'closed_lost' ? 'deal_lost' : 'deal_stage_changed';

            await logActivity({
                tenant: req.tenantId,
                user: req.user._id,
                type: activityType,
                description: `Deal "${oldDeal.title}" moved from ${oldStage} to ${req.body.stage}`,
                entityType: 'deal',
                entityId: oldDeal._id,
                metadata: { oldStage, newStage: req.body.stage }
            });
        } else {
            await logActivity({
                tenant: req.tenantId,
                user: req.user._id,
                type: 'deal_updated',
                description: `Updated deal "${oldDeal.title}"`,
                entityType: 'deal',
                entityId: oldDeal._id
            });
        }

        res.json({ deal: oldDeal });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete deal
// @route   DELETE /api/deals/:id
const deleteDeal = async (req, res) => {
    try {
        const deal = await Deal.findOneAndDelete({ _id: req.params.id, tenant: req.tenantId });

        if (!deal) {
            return res.status(404).json({ message: 'Deal not found' });
        }

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'deal_updated',
            description: `Deleted deal "${deal.title}"`,
            entityType: 'deal',
            entityId: deal._id
        });

        res.json({ message: 'Deal deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { getDeals, getPipeline, getDeal, createDeal, updateDeal, deleteDeal };
