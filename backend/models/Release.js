
const mongoose = require('mongoose');

const releaseSchema = new mongoose.Schema(
    {
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Application',
            required: true
        },

        version: {
            type: String,
            required: [true, 'Release version is required'],
            trim: true,
            match: [
                /^\d+\.\d+\.\d+$/,
                'Version must follow the format X.Y.Z'
            ]
        },

        releaseNotes: {
            type: String,
            trim: true,
            maxlength: 3000,
            default: ''
        },

        createdBy: {
            type: String,
            trim: true,
            maxlength: 100,
            default: 'Developer'
        }
    },
    {
        timestamps: true
    }
);

releaseSchema.index(
    { application: 1, version: 1 },
    { unique: true }
);

module.exports = mongoose.model('Release', releaseSchema);
