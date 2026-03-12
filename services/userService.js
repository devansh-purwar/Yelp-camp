const User = require('../models/user');

module.exports.register = async ({ email, username, password }) => {
    const user = new User({ email, username });
    const registeredUser = await User.register(user, password);
    return registeredUser;
};

module.exports.findById = async (id) => {
    return User.findById(id);
};
