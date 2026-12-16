import { useEffect, useState } from 'react';
import { Plus, Pencil, Archive, RotateCcw } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/common/StatusBadge';

const initialForm = {
    name: '',
    technology: '',
    description: '',
    repositoryUrl: '',
};

export default function Applications() {
    const [applications, setApplications] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    async function loadApplications() {
        const response = await api.get('/applications');
        setApplications(response.data.data);
    }

    useEffect(() => {
        let active = true;

        api.get('/applications')
            .then((response) => {
                if (active) setApplications(response.data.data);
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

    function openCreateForm() {
        setForm(initialForm);
        setEditingId(null);
        setError('');
        setMessage('');
        setShowForm(true);
    }

    function openEditForm(application) {
        setForm({
            name: application.name,
            technology: application.technology,
            description: application.description || '',
            repositoryUrl: application.repositoryUrl || '',
        });

        setEditingId(application._id);
        setError('');
        setMessage('');
        setShowForm(true);
    }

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
            if (editingId) {
                await api.put(`/applications/${editingId}`, form);
                setMessage('Application updated successfully.');
            } else {
                await api.post('/applications', form);
                setMessage('Application registered successfully.');
            }

            setShowForm(false);
            setEditingId(null);
            setForm(initialForm);
            await loadApplications();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function changeApplicationStatus(application) {
        const archiving = application.status === 'active';

        if (
            archiving &&
            !window.confirm(
                `Archive ${application.name}? Existing deployment history will be preserved.`
            )
        ) {
            return;
        }

        setBusy(true);
        setError('');
        setMessage('');

        try {
            if (archiving) {
                await api.delete(`/applications/${application._id}`);
            } else {
                await api.put(`/applications/${application._id}`, {
                    status: 'active',
                });
            }

            setMessage(
                archiving
                    ? 'Application archived successfully.'
                    : 'Application restored successfully.'
            );

            await loadApplications();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    const filteredApplications = applications.filter((application) => {
        const matchesSearch =
            `${application.name} ${application.technology}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            filter === 'all' || application.status === filter;

        return matchesSearch && matchesStatus;
    });

    return (
        <>
            <div className="page-heading">
                <div>
                    <h1>Applications</h1>
                    <p>
                        Register and manage applications across your deployment workspace.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={openCreateForm}
                    disabled={busy}
                >
                    <Plus size={17} />
                    New Application
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}
            {message && <div className="success-message">{message}</div>}

            {showForm && (
                <section className="panel">
                    <h2>
                        {editingId ? 'Edit Application' : 'Register Application'}
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="app-name">Application Name</label>
                                <input
                                    id="app-name"
                                    name="name"
                                    value={form.name}
                                    onChange={updateField}
                                    placeholder="e.g. Customer Portal"
                                    required
                                    minLength={2}
                                    maxLength={100}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="app-tech">Technology</label>
                                <input
                                    id="app-tech"
                                    name="technology"
                                    value={form.technology}
                                    onChange={updateField}
                                    placeholder="e.g. MERN Stack"
                                    required
                                    maxLength={100}
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="app-repo">Repository URL</label>
                                <input
                                    id="app-repo"
                                    type="url"
                                    name="repositoryUrl"
                                    value={form.repositoryUrl}
                                    onChange={updateField}
                                    placeholder="https://github.com/user/repository"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="app-description">Description</label>
                                <textarea
                                    id="app-description"
                                    name="description"
                                    value={form.description}
                                    onChange={updateField}
                                    placeholder="Describe the application..."
                                    maxLength={1000}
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
                                disabled={busy}
                            >
                                {busy
                                    ? 'Saving...'
                                    : editingId
                                        ? 'Save Changes'
                                        : 'Register Application'}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="panel">
                <h2>Registered Applications ({applications.length})</h2>

                <div className="filters">
                    <input
                        aria-label="Search applications"
                        placeholder="Search applications..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <select
                        aria-label="Filter application status"
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="archived">Archived</option>
                    </select>
                </div>

                {loading ? (
                    <p className="muted">Loading applications...</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Application</th>
                                    <th>Technology</th>
                                    <th>Repository</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredApplications.map((application) => (
                                    <tr key={application._id}>
                                        <td>
                                            <strong>{application.name}</strong>
                                            <p className="table-description">
                                                {application.description || 'No description'}
                                            </p>
                                        </td>

                                        <td>{application.technology}</td>

                                        <td>
                                            {/^https?:\/\//i.test(application.repositoryUrl || '') ? (
                                                <a
                                                    href={application.repositoryUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    View Repository
                                                </a>
                                            ) : '—'}
                                        </td>

                                        <td>
                                            <StatusBadge status={application.status} />
                                        </td>

                                        <td>
                                            <div className="action-group">
                                                <button
                                                    className="secondary-button"
                                                    disabled={busy}
                                                    onClick={() => openEditForm(application)}
                                                >
                                                    <Pencil size={14} />
                                                    Edit
                                                </button>

                                                <button
                                                    className={
                                                        application.status === 'active'
                                                            ? 'danger-button'
                                                            : 'secondary-button'
                                                    }
                                                    disabled={busy}
                                                    onClick={() =>
                                                        changeApplicationStatus(application)
                                                    }
                                                >
                                                    {application.status === 'active' ? (
                                                        <>
                                                            <Archive size={14} />
                                                            Archive
                                                        </>
                                                    ) : (
                                                        <>
                                                            <RotateCcw size={14} />
                                                            Restore
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredApplications.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="empty-state">
                                            No applications found.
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