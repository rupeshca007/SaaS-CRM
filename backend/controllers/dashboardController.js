const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Activity = require('../models/Activity');
const User = require('../models/User');

// @desc    Get dashboard analytics
// @route   GET /api/dashboard
const getDashboard = async (req, res) => {
    try {
        const tenantId = new mongoose.Types.ObjectId(req.tenantId);

        // Parallel queries for performance
        const [
            totalCustomers,
            customersByStatus,
            totalDeals,
            dealsByStage,
            totalDealValue,
            wonDeals,
            lostDeals,
            recentActivities,
            totalUsers,
            monthlyRevenue,
            topSalesReps,
            recentCustomers,
            customerGrowth
        ] = await Promise.all([
            // Total customers
            Customer.countDocuments({ tenant: tenantId }),

            // Customers by status
            Customer.aggregate([
                { $match: { tenant: tenantId } },
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),

            // Total deals
            Deal.countDocuments({ tenant: tenantId }),

            // Deals by stage
            Deal.aggregate([
                { $match: { tenant: tenantId } },
                { $group: { _id: '$stage', count: { $sum: 1 }, totalValue: { $sum: '$value' } } }
            ]),

            // Total pipeline value
            Deal.aggregate([
                { $match: { tenant: tenantId, stage: { $nin: ['closed_won', 'closed_lost'] } } },
                { $group: { _id: null, total: { $sum: '$value' } } }
            ]),

            // Won deals
            Deal.aggregate([
                { $match: { tenant: tenantId, stage: 'closed_won' } },
                { $group: { _id: null, count: { $sum: 1 }, total: { $sum: '$value' } } }
            ]),

            // Lost deals
            Deal.countDocuments({ tenant: tenantId, stage: 'closed_lost' }),

            // Recent activities
            Activity.find({ tenant: tenantId })
                .populate('user', 'firstName lastName')
                .sort('-createdAt')
                .limit(15),

            // Total users
            User.countDocuments({ tenant: tenantId, isActive: true }),

            // Monthly revenue (last 6 months)
            Deal.aggregate([
                {
                    $match: {
                        tenant: tenantId,
                        stage: 'closed_won',
                        actualCloseDate: {
                            $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            year: { $year: '$actualCloseDate' },
                            month: { $month: '$actualCloseDate' }
                        },
                        revenue: { $sum: '$value' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]),

            // Top sales reps
            Deal.aggregate([
                { $match: { tenant: tenantId, stage: 'closed_won' } },
                {
                    $group: {
                        _id: '$assignedTo',
                        totalRevenue: { $sum: '$value' },
                        dealCount: { $sum: 1 }
                    }
                },
                { $sort: { totalRevenue: -1 } },
                { $limit: 5 },
                {
                    $lookup: {
                        from: 'users',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                { $unwind: '$user' },
                {
                    $project: {
                        name: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
                        totalRevenue: 1,
                        dealCount: 1
                    }
                }
            ]),

            // Recent customers  
            Customer.find({ tenant: tenantId })
                .select('name email company status createdAt')
                .sort('-createdAt')
                .limit(5),

            // Customer growth (last 6 months)
            Customer.aggregate([
                {
                    $match: {
                        tenant: tenantId,
                        createdAt: {
                            $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' }
                        },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ])
        ]);

        // Convert to objects
        const statusMap = {};
        customersByStatus.forEach(s => { statusMap[s._id] = s.count; });

        const stageMap = {};
        dealsByStage.forEach(s => {
            stageMap[s._id] = { count: s.count, value: s.totalValue };
        });

        const winRate = (wonDeals[0]?.count || 0) + lostDeals > 0
            ? ((wonDeals[0]?.count || 0) / ((wonDeals[0]?.count || 0) + lostDeals) * 100).toFixed(1)
            : 0;

        res.json({
            overview: {
                totalCustomers,
                totalDeals,
                totalUsers,
                pipelineValue: totalDealValue[0]?.total || 0,
                wonRevenue: wonDeals[0]?.total || 0,
                wonDeals: wonDeals[0]?.count || 0,
                lostDeals,
                winRate: parseFloat(winRate)
            },
            customersByStatus: statusMap,
            dealsByStage: stageMap,
            monthlyRevenue,
            customerGrowth,
            topSalesReps,
            recentActivities,
            recentCustomers
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { getDashboard };
