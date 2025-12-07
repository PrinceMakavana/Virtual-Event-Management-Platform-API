const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const usersController = require('../controllers/usersController.js');
const { validateUser } = require('../middleware/validator');

// signup API (/signup) - keeping for backward compatibility
router.post('/signup', validateUser, async (req, res, next) => {
    try {
        const dbUser = await usersController.registerUser(req.body);
        res.status(200).json(dbUser);
    } catch (error) {
        next(error);
    }
});

// register API (/register) - new endpoint as per requirements
router.post('/register', validateUser, async (req, res, next) => {
    try {
        const dbUser = await usersController.registerUser(req.body);
        res.status(200).json(dbUser);
    } catch (error) {
        next(error);
    }
});

// login API (/login)
router.post('/login', validateUser, async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const dbUser = await usersController.loginUser(email, password);
        
        const payload = {
            id: dbUser.id,
            name: dbUser.name,
            email: dbUser.email,
            role: dbUser.role
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(200).send({ token });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
