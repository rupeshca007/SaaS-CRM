const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Activity = require('../models/Activity');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected for seeding...');

        // Clear existing data
        await Promise.all([
            Tenant.deleteMany({}),
            User.deleteMany({}),
            Customer.deleteMany({}),
            Deal.deleteMany({}),
            Activity.deleteMany({})
        ]);
        console.log('Cleared existing data.');

        // Create tenants
        const tenants = await Tenant.create([
            {
                name: 'Acme Corporation',
                industry: 'Technology',
                plan: 'professional',
                website: 'https://acme.example.com',
                settings: { currency: 'USD', timezone: 'America/New_York' }
            },
            {
                name: 'GlobalTech Solutions',
                industry: 'Technology',
                plan: 'enterprise',
                website: 'https://globaltech.example.com',
                settings: { currency: 'EUR', timezone: 'Europe/London' }
            }
        ]);
        console.log('Created tenants.');

        // Create users for Acme Corp
        const acmeUsers = await User.create([
            {
                tenant: tenants[0]._id,
                firstName: 'John',
                lastName: 'Admin',
                email: 'admin@acme.com',
                password: 'password123',
                role: 'admin',
                phone: '+1-555-0101'
            },
            {
                tenant: tenants[0]._id,
                firstName: 'Sarah',
                lastName: 'Manager',
                email: 'sarah@acme.com',
                password: 'password123',
                role: 'manager',
                phone: '+1-555-0102'
            },
            {
                tenant: tenants[0]._id,
                firstName: 'Mike',
                lastName: 'Sales',
                email: 'mike@acme.com',
                password: 'password123',
                role: 'sales',
                phone: '+1-555-0103'
            },
            {
                tenant: tenants[0]._id,
                firstName: 'Emily',
                lastName: 'Sales',
                email: 'emily@acme.com',
                password: 'password123',
                role: 'sales',
                phone: '+1-555-0104'
            }
        ]);
        console.log('Created users for Acme Corp.');

        // Create users for GlobalTech
        const globalUsers = await User.create([
            {
                tenant: tenants[1]._id,
                firstName: 'Alice',
                lastName: 'Admin',
                email: 'admin@globaltech.com',
                password: 'password123',
                role: 'admin'
            },
            {
                tenant: tenants[1]._id,
                firstName: 'Bob',
                lastName: 'Sales',
                email: 'bob@globaltech.com',
                password: 'password123',
                role: 'sales'
            }
        ]);
        console.log('Created users for GlobalTech.');

        // Create customers for Acme Corp
        const customerNames = [
            { name: 'TechStart Inc.', company: 'TechStart', email: 'info@techstart.com', status: 'customer', source: 'website', value: 15000 },
            { name: 'DataFlow Systems', company: 'DataFlow', email: 'contact@dataflow.com', status: 'customer', source: 'referral', value: 28000 },
            { name: 'CloudNine Solutions', company: 'CloudNine', email: 'hello@cloudnine.com', status: 'prospect', source: 'trade_show', value: 8000 },
            { name: 'InnovateLab', company: 'InnovateLab', email: 'team@innovatelab.com', status: 'lead', source: 'social_media', value: 5000 },
            { name: 'Vertex Analytics', company: 'Vertex', email: 'sales@vertex.com', status: 'customer', source: 'cold_call', value: 42000 },
            { name: 'NexGen Software', company: 'NexGen', email: 'hello@nexgen.com', status: 'prospect', source: 'email_campaign', value: 12000 },
            { name: 'Quantum Dynamics', company: 'Quantum', email: 'info@quantum.com', status: 'lead', source: 'website', value: 3500 },
            { name: 'SkyBridge Tech', company: 'SkyBridge', email: 'contact@skybridge.com', status: 'customer', source: 'referral', value: 55000 },
            { name: 'Pinnacle Corp', company: 'Pinnacle', email: 'info@pinnacle.com', status: 'prospect', source: 'trade_show', value: 18000 },
            { name: 'BlueStar Enterprises', company: 'BlueStar', email: 'sales@bluestar.com', status: 'lead', source: 'cold_call', value: 7500 },
            { name: 'Apex Digital', company: 'Apex', email: 'hello@apex.com', status: 'customer', source: 'website', value: 31000 },
            { name: 'Horizon Tech', company: 'Horizon', email: 'info@horizon.com', status: 'churned', source: 'referral', value: 9000 },
        ];

        const acmeCustomers = await Customer.create(
            customerNames.map((c, i) => ({
                ...c,
                tenant: tenants[0]._id,
                assignedTo: acmeUsers[i % 3 === 0 ? 2 : 3]._id,
                tags: ['b2b', c.source],
                phone: `+1-555-${String(200 + i).padStart(4, '0')}`,
                lastContactDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
            }))
        );
        console.log('Created customers for Acme Corp.');

        // Create deals for Acme Corp
        const dealData = [
            { title: 'Enterprise Platform License', value: 85000, stage: 'negotiation', priority: 'high', customer: 0 },
            { title: 'Cloud Migration Project', value: 120000, stage: 'proposal', priority: 'urgent', customer: 1 },
            { title: 'Data Analytics Suite', value: 45000, stage: 'qualified', priority: 'medium', customer: 2 },
            { title: 'API Integration Package', value: 28000, stage: 'lead', priority: 'low', customer: 3 },
            { title: 'Security Audit & Compliance', value: 35000, stage: 'closed_won', priority: 'high', customer: 4 },
            { title: 'Custom CRM Development', value: 95000, stage: 'closed_won', priority: 'high', customer: 5 },
            { title: 'Mobile App Development', value: 67000, stage: 'negotiation', priority: 'medium', customer: 6 },
            { title: 'Infrastructure Upgrade', value: 42000, stage: 'closed_lost', priority: 'low', customer: 7 },
            { title: 'Annual Support Contract', value: 18000, stage: 'closed_won', priority: 'medium', customer: 8 },
            { title: 'Machine Learning Pipeline', value: 150000, stage: 'proposal', priority: 'urgent', customer: 9 },
            { title: 'DevOps Transformation', value: 78000, stage: 'qualified', priority: 'high', customer: 10 },
            { title: 'Cloud Hosting Package', value: 24000, stage: 'lead', priority: 'medium', customer: 0 },
            { title: 'Data Warehouse Setup', value: 55000, stage: 'closed_won', priority: 'high', customer: 1 },
            { title: 'UX Redesign Project', value: 32000, stage: 'negotiation', priority: 'medium', customer: 2 },
            { title: 'Cybersecurity Suite', value: 48000, stage: 'proposal', priority: 'high', customer: 4 },
        ];

        await Deal.create(
            dealData.map((d, i) => ({
                tenant: tenants[0]._id,
                title: d.title,
                customer: acmeCustomers[d.customer]._id,
                value: d.value,
                stage: d.stage,
                priority: d.priority,
                assignedTo: acmeUsers[i % 3 === 0 ? 2 : 3]._id,
                expectedCloseDate: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000),
                actualCloseDate: d.stage.startsWith('closed') ? new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000) : undefined,
                description: `${d.title} for ${acmeCustomers[d.customer].company}`
            }))
        );
        console.log('Created deals for Acme Corp.');

        // Create activity logs
        const activityTypes = [
            { type: 'customer_created', desc: 'Created a new customer' },
            { type: 'deal_created', desc: 'Created a new deal' },
            { type: 'deal_stage_changed', desc: 'Updated deal stage' },
            { type: 'deal_won', desc: 'Closed a deal successfully' },
            { type: 'note_added', desc: 'Added a note' },
            { type: 'email_sent', desc: 'Sent an email' },
            { type: 'call_made', desc: 'Made a phone call' },
            { type: 'meeting_scheduled', desc: 'Scheduled a meeting' },
            { type: 'user_login', desc: 'Logged in' },
        ];

        const activities = [];
        for (let i = 0; i < 40; i++) {
            const act = activityTypes[Math.floor(Math.random() * activityTypes.length)];
            const user = acmeUsers[Math.floor(Math.random() * acmeUsers.length)];
            activities.push({
                tenant: tenants[0]._id,
                user: user._id,
                type: act.type,
                description: `${user.firstName} ${user.lastName} ${act.desc}`,
                entityType: act.type.startsWith('deal') ? 'deal' : act.type.startsWith('customer') ? 'customer' : 'user',
                entityId: acmeCustomers[Math.floor(Math.random() * acmeCustomers.length)]._id,
                createdAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000)
            });
        }
        await Activity.insertMany(activities);
        console.log('Created activity logs.');

        console.log('\n========================================');
        console.log('  Database seeded successfully!');
        console.log('========================================');
        console.log('\nTest Accounts:');
        console.log('─────────────────────────────────────');
        console.log('Company: acme-corporation');
        console.log('  Admin:   admin@acme.com / password123');
        console.log('  Manager: sarah@acme.com / password123');
        console.log('  Sales:   mike@acme.com / password123');
        console.log('  Sales:   emily@acme.com / password123');
        console.log('─────────────────────────────────────');
        console.log('Company: globaltech-solutions');
        console.log('  Admin:   admin@globaltech.com / password123');
        console.log('  Sales:   bob@globaltech.com / password123');
        console.log('========================================\n');

        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedData();
