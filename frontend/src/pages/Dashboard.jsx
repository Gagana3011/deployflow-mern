import { useEffect, useState } from 'react';
import {
    Boxes,
    GitBranch,
    Rocket,
    TrendingUp,
    ShieldCheck,
    RotateCcw,
    RefreshCw,
} from 'lucide-react';

import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/common/StatusBadge';

const statusColors = {
    successful: '#34d399',
    failed: '#f87171',
    pending: '#fbbf24',
    'in-progress': '#60a5fa',
    cancelled: '#94a3b8',
};

function MetricCard({ label, value, icon: Icon, color }) {
    return (
        <div className="metric-card">
            <div className="metric-top">
                <span>{label}</span>
                <div className={`metric-icon ${color}`}>
                    <Icon size={20} />
                </div>
            </div>
            <h2>{value}</h2>
        </div>
    );
}

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function loadDashboard() {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/dashboard');
            setData(response.data.data);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let active = true;

        api.get('/dashboard')
            .then((response) => {
                if (active) setData(response.data.data);
            })
            .catch((err) => {
                if (active) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    if (loading) {
        return <div className="panel">Loading dashboard...</div>;
    }

    if (error) {
        return (
            <div className="panel">
                <div className="error-message">{error}</div>
                <button className="primary-button" onClick={loadDashboard}>
                    Retry
                </button>
            </div>
        );
    }

    if (!data) return <div className="panel">No dashboard data.</div>;

    const {
        summary,
        statusCounts,
        environmentCounts,
        recentDeployments,
    } = data;

    const statusData = Object.entries(statusCounts)
        .map(([name, value]) => ({ name, value }))
        .filter((item) => item.value > 0);

    const environmentData = Object.entries(environmentCounts)
        .map(([name, value]) => ({ name, value }));

    return (
        <>
            <div className="page-heading">
                <div>
                    <h1>Deployment Overview</h1>
                    <p>
                        Monitor applications, releases and deployment health.
                    </p>
                </div>

                <button className="secondary-button" onClick={loadDashboard}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="metrics-grid">
                <MetricCard
                    label="Applications"
                    value={summary.totalApplications}
                    icon={Boxes}
                    color="indigo"
                />
                <MetricCard
                    label="Total Releases"
                    value={summary.totalReleases}
                    icon={GitBranch}
                    color="blue"
                />
                <MetricCard
                    label="Deployments"
                    value={summary.totalDeployments}
                    icon={Rocket}
                    color="purple"
                />
                <MetricCard
                    label="Success Rate"
                    value={`${summary.successRate}%`}
                    icon={TrendingUp}
                    color="green"
                />
                <MetricCard
                    label="Pending Approvals"
                    value={summary.pendingApprovals}
                    icon={ShieldCheck}
                    color="amber"
                />
                <MetricCard
                    label="Successful Rollbacks"
                    value={summary.successfulRollbacks}
                    icon={RotateCcw}
                    color="green"
                />
            </div>

            <div className="charts-grid">
                <section className="panel">
                    <h2>Deployment Outcomes</h2>

                    {statusData.length === 0 ? (
                        <p className="muted">No deployments yet.</p>
                    ) : (
                        <>
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={3}
                                    >
                                        {statusData.map((item) => (
                                            <Cell
                                                key={item.name}
                                                fill={statusColors[item.name]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>

                            <div className="chart-legend">
                                {statusData.map((item) => (
                                    <div key={item.name}>
                                        <span
                                            style={{
                                                background: statusColors[item.name],
                                            }}
                                        />
                                        {item.name}: {item.value}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </section>

                <section className="panel">
                    <h2>Deployments by Environment</h2>

                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={environmentData}>
                            <CartesianGrid
                                stroke="#263247"
                                strokeDasharray="3 3"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="name"
                                stroke="#94a3b8"
                                fontSize={12}
                            />
                            <YAxis
                                allowDecimals={false}
                                stroke="#94a3b8"
                            />
                            <Tooltip />
                            <Bar
                                dataKey="value"
                                name="Deployments"
                                fill="#818cf8"
                                radius={[5, 5, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </section>
            </div>

            <section className="panel">
                <h2>Recent Deployments</h2>

                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Application</th>
                                <th>Version</th>
                                <th>Environment</th>
                                <th>Status</th>
                                <th>Type</th>
                                <th>Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentDeployments.map((deployment) => (
                                <tr key={deployment._id}>
                                    <td>{deployment.application?.name || '—'}</td>
                                    <td>{deployment.release?.version || '—'}</td>
                                    <td className="capitalize">
                                        {deployment.environment}
                                    </td>
                                    <td>
                                        <StatusBadge status={deployment.status} />
                                    </td>
                                    <td>
                                        {deployment.isRollback
                                            ? 'Rollback'
                                            : 'Deployment'}
                                    </td>
                                    <td>
                                        {new Date(
                                            deployment.createdAt
                                        ).toLocaleString()}
                                    </td>
                                </tr>
                            ))}

                            {recentDeployments.length === 0 && (
                                <tr>
                                    <td colSpan={6}>No deployments found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}