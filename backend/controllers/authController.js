const User = require('../models/User');
const Tenant = require('../models/Tenant');
const generateToken = require('../utils/generateToken');
const logActivity = require('../utils/logActivity');

// @desc    Register a new company + admin user
// @route   POST /api/auth/register
const register = async (req, res) => {
    try {
        const { companyName, industry, firstName, lastName, email, password } = req.body;

        // Check if company name already exists
        const existingTenant = await Tenant.findOne({ name: companyName });
        if (existingTenant) {
            return res.status(400).json({ message: 'Company name already registered' });
        }

        // Create tenant
        const tenant = await Tenant.create({
            name: companyName,
            industry: industry || 'Other'
        });

        // Create admin user for this tenant
        const user = await User.create({
            tenant: tenant._id,
            firstName,
            lastName,
            email,
            password,
            role: 'admin'
        });

        const token = generateToken(user._id, tenant._id, user.role);

        await logActivity({
            tenant: tenant._id,
            user: user._id,
            type: 'user_created',
            description: `Admin user ${firstName} ${lastName} registered company ${companyName}`,
            entityType: 'tenant',
            entityId: tenant._id
        });

        res.status(201).json({
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                tenant: {
                    id: tenant._id,
                    name: tenant.name,
                    slug: tenant.slug
                }
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Email already exists for this company' });
        }
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password, companySlug } = req.body;

        // Find tenant by slug
        const tenant = await Tenant.findOne({ slug: companySlug });
        if (!tenant) {
            return res.status(401).json({ message: 'Invalid company or credentials' });
        }

        if (!tenant.isActive) {
            return res.status(401).json({ message: 'Company account has been suspended' });
        }

        // Find user in tenant
        const user = await User.findOne({ email, tenant: tenant._id }).select('+password');
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!user.isActive) {
            return res.status(401).json({ message: 'Account has been deactivated' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save({ validateBeforeSave: false });

        const token = generateToken(user._id, tenant._id, user.role);

        await logActivity({
            tenant: tenant._id,
            user: user._id,
            type: 'user_login',
            description: `${user.firstName} ${user.lastName} logged in`,
            entityType: 'user',
            entityId: user._id,
            ipAddress: req.ip
        });

        res.json({
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                tenant: {
                    id: tenant._id,
                    name: tenant.name,
                    slug: tenant.slug
                }
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('tenant', 'name slug plan industry');
        res.json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { register, login, getMe };
