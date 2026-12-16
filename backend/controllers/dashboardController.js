const Application = require('../models/Application');
const Release = require('../models/Release');
const Deployment = require('../models/Deployment');

const getDashboard = async (req, res) => {
    const [
        totalApplications,
        activeApplications,
        totalReleases,
        statusCounts,
        environmentCounts,
        pendingApprovals,
        successfulRollbacks,
        recentDeployments
    ] = await Promise.all([
        Application.countDocuments(),
        Application.countDocuments({ status: 'active' }),
        Release.countDocuments(),

        Deployment.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]),

        Deployment.aggregate([
            {
                $group: {
                    _id: '$environment',
                    count: { $sum: 1 }
                }
            }
        ]),

        Deployment.countDocuments({
            environment: 'production',
            status: 'pending',
            approvalStatus: 'pending'
        }),

        Deployment.countDocuments({
            isRollback: true,
            status: 'successful'
        }),

        Deployment.find()
            .populate('application', 'name technology')
            .populate('release', 'version')
            .sort({ createdAt: -1 })
            .limit(10)
            .lean()
    ]);

    const statuses = {
        pending: 0,
        'in-progress': 0,
        successful: 0,
        failed: 0,
        cancelled: 0
    };

    statusCounts.forEach(item => {
        statuses[item._id] = item.count;
    });

    const environments = {
        development: 0,
        staging: 0,
        production: 0
    };

    environmentCounts.forEach(item => {
        environments[item._id] = item.count;
    });

    const totalDeployments = Object.values(statuses)
        .reduce((sum, count) => sum + count, 0);

    const completedDeployments =
        statuses.successful + statuses.failed;

    const successRate = completedDeployments > 0
        ? Number(
            ((statuses.successful / completedDeployments) * 100)
                .toFixed(2)
        )
        : 0;

    res.status(200).json({
        success: true,
        data: {
            summary: {
                totalApplications,
                activeApplications,
                archivedApplications:
                    totalApplications - activeApplications,
                totalReleases,
                totalDeployments,
                successfulDeployments: statuses.successful,
                failedDeployments: statuses.failed,
                pendingApprovals,
                successfulRollbacks,
                successRate
            },
            statusCounts: statuses,
            environmentCounts: environments,
            recentDeployments
        }
    });
};

module.exports = { getDashboard };