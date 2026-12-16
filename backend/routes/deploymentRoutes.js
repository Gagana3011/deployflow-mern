
const express = require('express');
const { body, query } = require('express-validator');

const deploymentController = require(
    '../controllers/deploymentController'
);

const validateObjectId = require(
    '../middleware/validateObjectId'
);

const validate = require('../middleware/validate');

const router = express.Router();

const environments = [
    'development',
    'staging',
    'production'
];

const statuses = [
    'pending',
    'in-progress',
    'successful',
    'failed',
    'cancelled'
];

router.get(
    '/',
    [
        query('application').optional().isMongoId(),
        query('release').optional().isMongoId(),
        query('environment').optional().isIn(environments),
        query('status').optional().isIn(statuses),
        query('approvalStatus').optional().isIn([
            'not-required',
            'pending',
            'approved',
            'rejected'
        ])
    ],
    validate,
    deploymentController.getDeployments
);

router.get(
    '/:id',
    validateObjectId(),
    deploymentController.getDeployment
);

router.post(
    '/',
    [
        body('application')
            .isMongoId()
            .withMessage('Valid application ID is required'),

        body('release')
            .isMongoId()
            .withMessage('Valid release ID is required'),

        body('environment')
            .isIn(environments)
            .withMessage('Invalid deployment environment'),

        body('deployedBy')
            .optional()
            .isString()
            .trim()
            .isLength({ min: 1, max: 100 })
    ],
    validate,
    deploymentController.createDeployment
);

router.patch(
    '/:id/approval',
    validateObjectId(),
    [
        body('decision')
            .isIn(['approved', 'rejected'])
            .withMessage('Invalid approval decision'),

        body('approvedBy')
            .isString()
            .trim()
            .isLength({ min: 1, max: 100 })
            .withMessage('Approver name is required')
    ],
    validate,
    deploymentController.approveDeployment
);

router.patch(
    '/:id/status',
    validateObjectId(),
    [
        body('status')
            .isIn([
                'in-progress',
                'successful',
                'failed',
                'cancelled'
            ])
            .withMessage('Invalid deployment status'),

        body('failureReason')
            .optional()
            .isString()
            .trim()
            .isLength({ max: 1000 }),

        body('performedBy')
            .optional()
            .isString()
            .trim()
            .isLength({ min: 1, max: 100 })
    ],
    validate,
    deploymentController.updateDeploymentStatus
);

router.post(
    '/:id/rollback',
    validateObjectId(),
    [
        body('targetId')
            .isMongoId()
            .withMessage('Valid rollback target ID is required'),

        body('performedBy')
            .optional()
            .isString()
            .trim()
            .isLength({ min: 1, max: 100 })
    ],
    validate,
    deploymentController.createRollback
);

module.exports = router;
