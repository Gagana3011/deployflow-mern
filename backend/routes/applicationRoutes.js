
const express = require('express');
const { body } = require('express-validator');

const {
    getApplications,
    getApplication,
    createApplication,
    updateApplication,
    deleteApplication
} = require('../controllers/applicationController');

const validateObjectId = require('../middleware/validateObjectId');
const validate = require('../middleware/validate');

const router = express.Router();

const applicationRules = (optional = false) => {
    const name = body('name');
    const technology = body('technology');

    if (optional) {
        name.optional();
        technology.optional();
    }

    return [
        name.isString().bail().trim()
            .isLength({ min: 2, max: 100 })
            .withMessage('Name must contain 2 to 100 characters'),

        technology.isString().bail().trim()
            .isLength({ min: 1, max: 100 })
            .withMessage('Technology is required'),

        body('description').optional()
            .isString().bail().trim()
            .isLength({ max: 1000 }),

        body('repositoryUrl').optional()
            .isString().bail().trim()
            .custom(value =>
                value === '' || /^https?:\/\/\S+$/i.test(value)
            )
            .withMessage('Invalid repository URL')
    ];
};

router.get('/', getApplications);

router.get('/:id',
    validateObjectId(),
    getApplication
);

router.post('/',
    applicationRules(),
    validate,
    createApplication
);

router.put('/:id',
    validateObjectId(),
    applicationRules(true),
    body('status').optional().isIn(['active', 'archived']),
    validate,
    updateApplication
);

router.delete('/:id',
    validateObjectId(),
    deleteApplication
);

module.exports = router;
