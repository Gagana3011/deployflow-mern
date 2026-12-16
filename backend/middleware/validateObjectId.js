
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

const validateObjectId = (paramName = 'id') => {
    return (req, res, next) => {
        const id = req.params[paramName];

        if (!mongoose.isObjectIdOrHexString(id)) {
            return next(
                new AppError(`Invalid ${paramName}`, 400)
            );
        }

        next();
    };
};

module.exports = validateObjectId;
