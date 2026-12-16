
const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
    {
        action: {
            type: String,
            required: true,
            trim: true
        },

        entityType: {
            type: String,
            enum: [
                'Application',
                'Release',
                'Deployment'
            ],
            required: true
        },

        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        performedBy: {
            type: String,
            trim: true,
            maxlength: 100,
            default: 'Developer'
        },

        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        }
    },
    {
        timestamps: true
    }
);

activityLogSchema.index({ createdAt: -1 });

activityLogSchema.index({
    entityType: 1,
    entityId: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    'ActivityLog',
    activityLogSchema
);
