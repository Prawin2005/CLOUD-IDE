const User = require('../models/User');
const bcrypt = require('bcryptjs');

const register = async (userData) => {
    const user = new User(userData);
    return await user.save();
};

const login = async (email, password) => {

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new Error('Invalid credentials');
    }
    return user;
};

const updatePlanById = async (userId, plan) => {
    const user = await User.findByIdAndUpdate(userId, { plan }, { new: true });
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};

const changePassword = async (userId, currentPassword, newPassword) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
        throw new Error('Current password is incorrect');
    }

    // Use save() to trigger the pre-save bcrypt hook
    user.password = newPassword;
    await user.save();

    return user;
};

module.exports = { register, login, updatePlanById, changePassword };
