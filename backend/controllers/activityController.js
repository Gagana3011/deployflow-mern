const ActivityLog = require('../models/ActivityLog');

const getActivities = async (req, res) => {
    const filter = {};

    if (req.query.entityType) {
        filter.entityType = req.query.entityType;
    }

    if (req.query.entityId) {
        filter.entityId = req.query.entityId;
    }

    if (req.query.action) {
        filter.action = req.query.action;
    }

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const skip = (page - 1) * limit;

    const [activities, total] = await Promise.all([
        ActivityLog.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        ActivityLog.countDocuments(filter)
    ]);

    res.status(200).json({
        success: true,
        count: activities.length,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        },
        data: activities
    });
};

module.exports = { getActivities };