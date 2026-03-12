const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const passport = require('passport');
const userService = require('../../services/userService');
const { sendSuccess, sendError } = require('../../utils/apiResponse');
const { validateUser } = require('../../middleware');
const catchAsync = require('../../utils/catchAsync');

const JWT_SECRET = process.env.SECRET || 'dev-only-insecure-secret';
const JWT_EXPIRES_IN = '7d';

function generateToken(user) {
    return jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });
}

router.post(
    '/register',
    validateUser,
    catchAsync(async (req, res) => {
        try {
            const { email, username, password } = req.body;
            const user = await userService.register({ email, username, password });
            const token = generateToken(user);
            sendSuccess(res, { user: { id: user._id, username: user.username, email: user.email }, token }, 201);
        } catch (e) {
            sendError(res, e.message, 400);
        }
    })
);

router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) return sendError(res, err.message, 500);
        if (!user) return sendError(res, info?.message || 'Invalid credentials', 401);
        const token = generateToken(user);
        sendSuccess(res, { user: { id: user._id, username: user.username, email: user.email }, token });
    })(req, res, next);
});

router.get('/me', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return sendError(res, 'Not authenticated', 401);
    }
    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        sendSuccess(res, { id: decoded.id, username: decoded.username });
    } catch {
        sendError(res, 'Invalid or expired token', 401);
    }
});

module.exports = router;
