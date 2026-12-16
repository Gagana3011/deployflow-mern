
const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema(
    {
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Application',
            required: true
        },

        release: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Release',
            required: true
        },

        environment: {
            type: String,
            enum: ['development', 'staging', 'production'],
            required: true
        },

        status: {
            type: String,
            enum: [
                'pending',
                'in-progress',
                'successful',
                'failed',
                'cancelled'
            ],
            default: 'pending'
        },

        approvalStatus: {
            type: String,
            enum: [
                'not-required',
                'pending',
                'approved',
                'rejected'
            ],
            default: 'not-required'
        },

        approvedBy: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ''
        },

        approvedAt: {
            type: Date,
            default: null
        },

        deployedBy: {
            type: String,
            trim: true,
            maxlength: 100,
            default: 'Developer'
        },

        failureReason: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        },

        isRollback: {
            type: Boolean,
            default: false
        },

        rollbackOf: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Deployment',
            default: null
        },

        rollbackTarget: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Deployment',
            default: null
        },

        startedAt: {
            type: Date,
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

deploymentSchema.index({
    application: 1,
    environment: 1,
    createdAt: -1
});

deploymentSchema.index({
    release: 1,
    environment: 1,
    status: 1
});

module.exports = mongoose.model(
    'Deployment',
    deploymentSchema
);
