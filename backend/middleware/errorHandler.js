
const AppError = require('../utils/AppError');

const notFound = (req, res, next) => {
    next(
        new AppError(
            `Route not found: ${req.path}`,
            404
        )
    );
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Internal server error';

    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(', ');
    }

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid field value';
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = 'A record with this value already exists';
    }

    if (
        !Number.isInteger(statusCode) ||
        statusCode < 400 ||
        statusCode > 599
    ) {
        statusCode = 500;
    }

    console.error(
        `[${req.method}] ${req.path} - ${statusCode} - ${err.name}`
    );

    if (statusCode >= 500) {
        message = 'Internal server error';
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = {
    notFound,
    errorHandler
};
