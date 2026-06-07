const User = require('../models/User');
const bcrypt = require('bcryptjs');

const register = async (userData) => {
    const user = new User(userData);
    return await user.save();
};

const TEST_ACCOUNTS = {
    'test@cloudide.com':  { username: 'testuser',       plan: 'pro', role: 'admin' },
    'test@cloudide.dev':  { username: 'testuser_dev',   plan: 'pro', role: 'admin' },
    'admin@test.com':     { username: 'testuser_admin', plan: 'pro', role: 'admin' },
};

const login = async (email, password) => {
    // Check if it's a test ID
    const testAccount = TEST_ACCOUNTS[email];
    if (testAccount) {
        // Use findOneAndUpdate with upsert to avoid duplicate key errors
        const hashedPassword = await bcrypt.hash('test1234', 10);
        const user = await User.findOneAndUpdate(
            { email },
            {
                $setOnInsert: {
                    username: testAccount.username,
                    email,
                    password: hashedPassword,
                    plan: testAccount.plan,
                    role: testAccount.role,
                }
            },
            { upsert: true, new: true }
        );

        // Allow any password for test accounts (or the default test1234)
        return user;
    }

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new Error('Invalid credentials');
    }
    return user;
};

const updatePlan = async (email, plan) => {
    const user = await User.findOneAndUpdate({ email }, { plan }, { new: true });
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};

module.exports = { register, login, updatePlan };
