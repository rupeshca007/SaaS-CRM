const User = require('../models/User');
const logActivity = require('../utils/logActivity');

// @desc    Get all users in tenant
// @route   GET /api/users
const getUsers = async (req, res) => {
    try {
        const users = await User.find({ tenant: req.tenantId })
            .select('-password')
            .sort('-createdAt');
        res.json({ users, count: users.length });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create a new user (Admin only)
// @route   POST /api/users
const createUser = async (req, res) => {
    try {
        const { firstName, lastName, email, password, role, phone } = req.body;

        const existingUser = await User.findOne({ email, tenant: req.tenantId });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        const user = await User.create({
            tenant: req.tenantId,
            firstName,
            lastName,
            email,
            password,
            role: role || 'sales',
            phone
        });

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'user_created',
            description: `Created user ${firstName} ${lastName} with role ${role || 'sales'}`,
            entityType: 'user',
            entityId: user._id
        });

        res.status(201).json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
const updateUser = async (req, res) => {
    try {
        const { firstName, lastName, email, role, phone, isActive } = req.body;

        const user = await User.findOne({ _id: req.params.id, tenant: req.tenantId });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Only admin can change roles
        if (role && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can change user roles' });
        }

        if (firstName) user.firstName = firstName;
        if (lastName) user.lastName = lastName;
        if (email) user.email = email;
        if (role) user.role = role;
        if (phone !== undefined) user.phone = phone;
        if (isActive !== undefined) user.isActive = isActive;

        await user.save();

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'user_updated',
            description: `Updated user ${user.firstName} ${user.lastName}`,
            entityType: 'user',
            entityId: user._id
        });

        res.json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
const deleteUser = async (req, res) => {
    try {
        const user = await User.findOne({ _id: req.params.id, tenant: req.tenantId });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prevent deleting self
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot delete your own account' });
        }

        await User.deleteOne({ _id: user._id });

        await logActivity({
            tenant: req.tenantId,
            user: req.user._id,
            type: 'user_updated',
            description: `Deleted user ${user.firstName} ${user.lastName}`,
            entityType: 'user',
            entityId: user._id
        });

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { getUsers, createUser, updateUser, deleteUser };
