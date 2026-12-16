import { useEffect, useState } from 'react';
import { Plus, GitBranch } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const initialForm = {
    application: '',
    version: '',
    releaseNotes: '',
    createdBy: 'Developer',
};

export default function Releases() {
    const [applications, setApplications] = useState([]);
    const [releases, setReleases] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    async function loadReleases() {
        const response = await api.get('/releases');
        setReleases(response.data.data);
    }

    useEffect(() => {
        let active = true;

        Promise.all([
            api.get('/applications'),
            api.get('/releases'),
        ])
            .then(([appResponse, releaseResponse]) => {
                if (active) {
                    setApplications(appResponse.data.data);
                    setReleases(releaseResponse.data.data);
                }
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

    function updateField(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        setMessage('');

        try {
            await api.post('/releases', form);
            setMessage('Release created successfully.');
            setForm(initialForm);
            setShowForm(false);
            await loadReleases();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    const activeApplications = applications.filter(
        (application) => application.status === 'active'
    );

    const filteredReleases = releases.filter((release) => {
        const matchesApplication =
            filter === 'all' || release.application?._id === filter;

        const matchesSearch =
            `${release.version} ${release.application?.name || ''} ${release.releaseNotes || ''}`
                .toLowerCase()
                .includes(search.toLowerCase());

        return matchesApplication && matchesSearch;
    });

    return (
        <>
            <div className="page-heading">
                <div>
                    <h1>Releases</h1>
                    <p>
                        Manage application versions and release documentation.
                    </p>
                </div>

                <button
                    className="primary-button"
                    disabled={busy || loading}
                    onClick={() => {
                        setForm(initialForm);
                        setError('');
                        setMessage('');
                        setShowForm(true);
                    }}
                >
                    <Plus size={17} />
                    New Release
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}
            {message && <div className="success-message">{message}</div>}

            {showForm && (
                <section className="panel">
                    <h2>Create Release</h2>

                    {activeApplications.length === 0 && (
                        <p className="muted">
                            Register an active application before creating a release.
                        </p>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="release-app">Application</label>
                                <select
                                    id="release-app"
                                    name="application"
                                    value={form.application}
                                    onChange={updateField}
                                    required
                                >
                                    <option value="">Select application</option>

                                    {activeApplications.map((application) => (
                                        <option
                                            key={application._id}
                                            value={application._id}
                                        >
                                            {application.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="release-version">Version</label>
                                <input
                                    id="release-version"
                                    name="version"
                                    value={form.version}
                                    onChange={updateField}
                                    placeholder="e.g. 1.2.0"
                                    pattern="[0-9]+\.[0-9]+\.[0-9]+"
                                    title="Use version format X.Y.Z"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="release-creator">Created By</label>
                                <input
                                    id="release-creator"
                                    name="createdBy"
                                    value={form.createdBy}
                                    onChange={updateField}
                                    required
                                    maxLength={100}
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="release-notes">Release Notes</label>
                                <textarea
                                    id="release-notes"
                                    name="releaseNotes"
                                    value={form.releaseNotes}
                                    onChange={updateField}
                                    placeholder="Describe new features, improvements and fixes..."
                                    maxLength={3000}
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                disabled={busy}
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={busy || activeApplications.length === 0}
                            >
                                {busy ? 'Creating...' : 'Create Release'}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="panel">
                <h2>Release Registry ({releases.length})</h2>

                <div className="filters">
                    <input
                        aria-label="Search releases"
                        placeholder="Search versions or release notes..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <select
                        aria-label="Filter releases by application"
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                    >
                        <option value="all">All Applications</option>

                        {applications.map((application) => (
                            <option
                                key={application._id}
                                value={application._id}
                            >
                                {application.name}
                            </option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <p className="muted">Loading releases...</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Version</th>
                                    <th>Application</th>
                                    <th>Release Notes</th>
                                    <th>Created By</th>
                                    <th>Created</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredReleases.map((release) => (
                                    <tr key={release._id}>
                                        <td>
                                            <span className="version-tag">
                                                <GitBranch size={14} />
                                                v{release.version}
                                            </span>
                                        </td>

                                        <td>
                                            {release.application?.name || 'Unknown'}
                                        </td>

                                        <td className="release-notes">
                                            {release.releaseNotes || 'No release notes'}
                                        </td>

                                        <td>{release.createdBy}</td>

                                        <td>
                                            {new Date(
                                                release.createdAt
                                            ).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}

                                {filteredReleases.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="empty-state">
                                            No releases found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );
}