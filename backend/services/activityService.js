
const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({
    action,
    entityType,
    entityId,
    description,
    performedBy = 'Developer',
    metadata = {}
}) => {
    return ActivityLog.create({
        action,
        entityType,
        entityId,
        description,
        performedBy,
        metadata
    });
};

module.exports = {
    logActivity
};
