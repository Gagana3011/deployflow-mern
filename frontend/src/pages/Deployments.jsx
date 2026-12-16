import { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, RefreshCw, Rocket } from 'lucide-react';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

const initialForm = {
  application: '',
  release: '',
  environment: 'development',
  deployedBy: 'Developer'
};

const environments = ['development', 'staging', 'production'];

const statuses = [
  'pending',
  'in-progress',
  'successful',
  'failed',
  'cancelled'
];

const styles = {
  panel: {
    background: '#111827',
    border: '1px solid #263247',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '22px'
  },
  field: {
    width: '100%',
    padding: '12px',
    marginTop: '8px',
    background: '#0e1422',
    color: '#e2e8f0',
    border: '1px solid #263247',
    borderRadius: '7px'
  },
  button: {
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '7px',
    padding: '11px 16px',
    cursor: 'pointer'
  },
  secondary: {
    background: '#182235',
    color: '#e2e8f0',
    border: '1px solid #344156',
    borderRadius: '7px',
    padding: '9px 12px',
    cursor: 'pointer'
  }
};

function Status({ value }) {
  const colors = {
    successful: '#34d399',
    failed: '#f87171',
    pending: '#fbbf24',
    'in-progress': '#60a5fa',
    cancelled: '#94a3b8',
    approved: '#34d399',
    rejected: '#f87171',
    'not-required': '#94a3b8'
  };

  return (
    <span style={{
      color: colors[value] || '#cbd5e1',
      background: `${colors[value] || '#cbd5e1'}15`,
      padding: '6px 10px',
      borderRadius: '6px',
      textTransform: 'capitalize',
      whiteSpace: 'nowrap'
    }}>
      ● {value}
    </span>
  );
}

export default function Deployments() {
  const [applications, setApplications] = useState([]);
  const [releases, setReleases] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [environment, setEnvironment] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

   const loadData = async () => {
    setLoading(true);

    try {
      const [apps, rels, deps] = await Promise.all([
        api.get('/applications'),
        api.get('/releases'),
        api.get('/deployments')
      ]);

      setApplications(apps.data.data);
      setReleases(rels.data.data);
      setDeployments(deps.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load deployment data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const config = { signal: controller.signal };

    Promise.all([
      api.get('/applications', config),
      api.get('/releases', config),
      api.get('/deployments', config)
    ])
      .then(([apps, rels, deps]) => {
        if (!controller.signal.aborted) {
          setApplications(apps.data.data);
          setReleases(rels.data.data);
          setDeployments(deps.data.data);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(
            err.response?.data?.message ||
            'Unable to load deployment data.'
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);
  
  const availableReleases = releases.filter(
    release =>
      (release.application?._id || release.application) ===
      form.application
  );

  const filteredDeployments = deployments.filter(deployment => {
    const matchesEnvironment =
      !environment || deployment.environment === environment;

    const matchesStatus =
      !status || deployment.status === status;

    const text = `
      ${deployment.application?.name || ''}
      ${deployment.release?.version || ''}
      ${deployment.deployedBy || ''}
    `.toLowerCase();

    return (
      matchesEnvironment &&
      matchesStatus &&
      text.includes(search.toLowerCase())
    );
  });

  const createDeployment = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/deployments', form);

      setSuccess('Deployment created successfully.');
      setForm(initialForm);
      setShowForm(false);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create deployment.'
      );
    } finally {
      setBusy(false);
    }
  };

  const updateStatus = async (deployment, nextStatus) => {
    let failureReason = '';

    if (nextStatus === 'failed') {
      const reason = window.prompt(
        'Enter the reason for deployment failure:'
      );

      if (reason === null) return;

      failureReason = reason.trim();

      if (!failureReason) {
        setSuccess('');
        setError('Failure reason is required.');
        return;
      }
    }

    if (
      nextStatus === 'cancelled' &&
      !window.confirm('Cancel this deployment?')
    ) {
      return;
    }

    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await api.patch(
        `/deployments/${deployment._id}/status`,
        {
          status: nextStatus,
          failureReason,
          performedBy: 'Developer'
        }
      );

      setSuccess(`Deployment updated to ${nextStatus}.`);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update deployment.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
        marginBottom: '25px'
      }}>
        <div>
          <h1>Deployments</h1>
          <p style={{ color: '#94a3b8' }}>
            Manage simulated deployment execution across environments.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            style={styles.secondary}
            onClick={loadData}
            disabled={loading || busy}
          >
            <RefreshCw size={15} /> Refresh
          </button>

          <button
            style={styles.button}
            onClick={() => {
              setShowForm(!showForm);
              setError('');
              setSuccess('');
            }}
            disabled={busy}
          >
            <Plus size={16} /> New Deployment
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          ...styles.panel,
          color: '#f87171',
          borderColor: '#63333c'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          ...styles.panel,
          color: '#34d399',
          borderColor: '#205447'
        }}>
          {success}
        </div>
      )}

      {showForm && (
        <form
          style={styles.panel}
          onSubmit={createDeployment}
        >
          <h3>Create Deployment</h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '20px',
            marginTop: '22px'
          }}>
            <label>
              Application

              <select
                style={styles.field}
                required
                value={form.application}
                onChange={event => setForm({
                  ...form,
                  application: event.target.value,
                  release: ''
                })}
              >
                <option value="">Select application</option>

                {applications
                  .filter(app => app.status === 'active')
                  .map(app => (
                    <option key={app._id} value={app._id}>
                      {app.name}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              Release Version

              <select
                style={styles.field}
                required
                value={form.release}
                onChange={event => setForm({
                  ...form,
                  release: event.target.value
                })}
              >
                <option value="">Select release</option>

                {availableReleases.map(release => (
                  <option
                    key={release._id}
                    value={release._id}
                  >
                    v{release.version}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Environment

              <select
                style={styles.field}
                value={form.environment}
                onChange={event => setForm({
                  ...form,
                  environment: event.target.value
                })}
              >
                {environments.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Deployed By

              <input
                style={styles.field}
                required
                maxLength={100}
                value={form.deployedBy}
                onChange={event => setForm({
                  ...form,
                  deployedBy: event.target.value
                })}
              />
            </label>
          </div>

          {form.environment === 'production' && (
            <p style={{
              color: '#fbbf24',
              marginTop: '20px'
            }}>
              Production execution requires successful staging
              and recorded approval.
            </p>
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px'
          }}>
            <button
              type="button"
              style={styles.secondary}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              style={styles.button}
              disabled={busy}
            >
              {busy ? 'Processing...' : 'Create Deployment'}
            </button>
          </div>
        </form>
      )}

      <section style={styles.panel}>
        <h3>
          Deployment History ({filteredDeployments.length})
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          margin: '18px 0'
        }}>
          <input
            style={styles.field}
            placeholder="Search deployments..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <select
            style={styles.field}
            value={environment}
            onChange={event => setEnvironment(event.target.value)}
          >
            <option value="">All Environments</option>

            {environments.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            style={styles.field}
            value={status}
            onChange={event => setStatus(event.target.value)}
          >
            <option value="">All Statuses</option>

            {statuses.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Loading deployments...</p>
        ) : filteredDeployments.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>
            No matching deployments found.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px'
            }}>
              <thead>
                <tr style={{ background: '#0e1422' }}>
                  {[
                    'Application / Release',
                    'Environment',
                    'Status',
                    'Approval',
                    'Type',
                    'Actions'
                  ].map(heading => (
                    <th
                      key={heading}
                      style={{
                        padding: '15px',
                        textAlign: 'left',
                        color: '#94a3b8'
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredDeployments.map(deployment => (
                  <tr
                    key={deployment._id}
                    style={{
                      borderBottom: '1px solid #263247'
                    }}
                  >
                    <td style={{ padding: '16px 12px' }}>
                      <strong>
                        {deployment.application?.name || 'Unknown'}
                      </strong>

                      <div style={{
                        color: '#94a3b8',
                        marginTop: '6px'
                      }}>
                        v{deployment.release?.version || '—'}
                      </div>

                      {deployment.failureReason && (
                        <div style={{
                          color: '#f87171',
                          marginTop: '6px',
                          maxWidth: '260px'
                        }}>
                          {deployment.failureReason}
                        </div>
                      )}
                    </td>

                    <td style={{
                      padding: '12px',
                      textTransform: 'capitalize'
                    }}>
                      {deployment.environment}
                    </td>

                    <td style={{ padding: '12px' }}>
                      <Status value={deployment.status} />
                    </td>

                    <td style={{ padding: '12px' }}>
                      <Status value={deployment.approvalStatus} />
                    </td>

                    <td style={{ padding: '12px' }}>
                      {deployment.isRollback
                        ? 'Rollback'
                        : 'Deployment'}
                    </td>

                    <td style={{ padding: '12px' }}>
                      <div style={{
                        display: 'flex',
                        gap: '7px',
                        flexWrap: 'wrap'
                      }}>
                        {deployment.status === 'pending' && (
                          <>
                            {deployment.environment === 'production' &&
                            deployment.approvalStatus !== 'approved' ? (
                              <span style={{ color: '#fbbf24' }}>
                                Awaiting approval
                              </span>
                            ) : (
                              <button
                                style={styles.button}
                                disabled={busy}
                                onClick={() => updateStatus(
                                  deployment,
                                  'in-progress'
                                )}
                              >
                                <Rocket size={13} /> Start
                              </button>
                            )}

                            <button
                              style={styles.secondary}
                              disabled={busy}
                              onClick={() => updateStatus(
                                deployment,
                                'cancelled'
                              )}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {deployment.status === 'in-progress' && (
                          <>
                            <button
                              style={{
                                ...styles.secondary,
                                color: '#34d399'
                              }}
                              disabled={busy}
                              onClick={() => updateStatus(
                                deployment,
                                'successful'
                              )}
                            >
                              Mark Success
                            </button>

                            <button
                              style={{
                                ...styles.secondary,
                                color: '#f87171'
                              }}
                              disabled={busy}
                              onClick={() => updateStatus(
                                deployment,
                                'failed'
                              )}
                            >
                              Mark Failed
                            </button>

                            <button
                              style={styles.secondary}
                              disabled={busy}
                              onClick={() => updateStatus(
                                deployment,
                                'cancelled'
                              )}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {[
                          'successful',
                          'failed',
                          'cancelled'
                        ].includes(deployment.status) && (
                          <span style={{ color: '#94a3b8' }}>
                            Completed
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}