const Customer = require('../models/Customer');
const logActivity = require('../utils/logActivity');

// @desc    Get all customers for tenant
// @route   GET /api/customers
const getCustomers = async (req, res) => {
    try {
        const { status, source, assignedTo, search, page = 1, limit = 20 } = req.query;

        const filter = { tenant: req.tenantId };

        if (status) filter.status = status;
        if (source) filter.source = source;
        if (assignedTo) filter.assignedTo = assignedTo;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { company: { $regex: search, $options: 'i' } }
            ];
        }

        // Sales reps can only see their assigned customers
        if (req.user.role === 'sales') {
            filter.assignedTo = req.user._id;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [customers, total] = await Promise.all([
            Customer.find(filter)
                .populate('assignedTo', 'firstName lastName')
                .sort('-createdAt')
                .skip(skip)
                .limit(parseInt(limit)),
            Customer.countDocuments(filter)
        ]);

        res.json({
            customers,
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

// @desc    Get single customer
// @route   GET /api/customers/:id
const getCustomer = async (req, res) => {
    try {
        const customer = await Customer.findOne({ _id: req.params.id, tenant: req.tenantId })
            .populate('assignedTo', 'firstName lastName email');

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json({ customer });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create customer
// @route   POST /api/customers
const createCustomer = async (req, res) => {
    try {
        const customerData = {
            ...req.body,
            tenant: req.tenantId,
            assignedTo: req.body.assignedTo || req.user._id
        };

        const customer = await Customer.create(customerData);

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'customer_created',
            description: `Created customer ${customer.name}`,
            entityType: 'customer',
            entityId: customer._id
        });

        res.status(201).json({ customer });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
const updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findOneAndUpdate(
            { _id: req.params.id, tenant: req.tenantId },
            req.body,
            { new: true, runValidators: true }
        ).populate('assignedTo', 'firstName lastName');

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'customer_updated',
            description: `Updated customer ${customer.name}`,
            entityType: 'customer',
            entityId: customer._id,
            metadata: { updatedFields: Object.keys(req.body) }
        });

        res.json({ customer });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
const deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findOneAndDelete({ _id: req.params.id, tenant: req.tenantId });

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'customer_deleted',
            description: `Deleted customer ${customer.name}`,
            entityType: 'customer',
            entityId: customer._id
        });

        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { getCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer };
