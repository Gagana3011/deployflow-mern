
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Application name is required'],
            trim: true,
            unique: true,
            minlength: 2,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        },

        repositoryUrl: {
            type: String,
            trim: true,
            default: '',
            validate: {
                validator: function (value) {
                    return !value || /^https?:\/\/\S+$/i.test(value);
                },
                message: 'Enter a valid repository URL'
            }
        },

        technology: {
            type: String,
            required: [true, 'Technology is required'],
            trim: true,
            maxlength: 100
        },

        status: {
            type: String,
            enum: ['active', 'archived'],
            default: 'active'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    'Application',
    applicationSchema
);
