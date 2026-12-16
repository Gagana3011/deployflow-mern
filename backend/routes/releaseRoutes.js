
const express = require('express');
const { body, query } = require('express-validator');

const {
    getReleases,
    getRelease,
    createRelease
} = require('../controllers/releaseController');

const validateObjectId = require('../middleware/validateObjectId');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/',
    query('application').optional().isMongoId(),
    validate,
    getReleases
);

router.get('/:id',
    validateObjectId(),
    getRelease
);

router.post('/',
    [
        body('application')
            .isMongoId()
            .withMessage('Valid application ID is required'),

        body('version')
            .isString().bail().trim()
            .matches(/^\d+\.\d+\.\d+$/)
            .withMessage('Version must follow X.Y.Z format'),

        body('releaseNotes')
            .optional().isString().bail().trim()
            .isLength({ max: 3000 }),

        body('createdBy')
            .optional().isString().bail().trim()
            .isLength({ min: 1, max: 100 })
    ],
    validate,
    createRelease
);

module.exports = router;
