const express = require('express');
const { query } = require('express-validator');

const {
    getActivities
} = require('../controllers/activityController');

const validate = require('../middleware/validate');

const router = express.Router();

router.get(
    '/',
    [
        query('entityType')
            .optional()
            .isIn(['Application', 'Release', 'Deployment'])
            .withMessage('Invalid entity type'),

        query('entityId')
            .optional()
            .isMongoId()
            .withMessage('Invalid entity ID'),

        query('action')
            .optional()
            .isString()
            .trim()
            .isLength({ min: 1, max: 100 }),

        query('page')
            .optional()
            .isInt({ min: 1, max: 100000 }),

        query('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
    ],
    validate,
    getActivities
);

module.exports = router;