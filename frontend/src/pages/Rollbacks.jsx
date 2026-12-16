import { useEffect, useState } from 'react';
import { RotateCcw, RefreshCw } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const panel = {
  background: '#111827',
  border: '1px solid #263247',
  borderRadius: '12px',
  padding: '24px',
  marginBottom: '22px'
};

const button = {
  padding: '10px 16px',
  borderRadius: '7px',
  border: '1px solid #344156',
  background: '#182235',
  color: '#e2e8f0',
  cursor: 'pointer'
};

const input = {
  width: '100%',
  padding: '12px',
  marginTop: '8px',
  background: '#0d1523',
  border: '1px solid #344156',
  borderRadius: '7px',
  color: '#e2e8f0'
};

const cell = {
  padding: '16px 12px',
  borderBottom: '1px solid #263247',
  textAlign: 'left'
};

const colors = {
  successful: '#34d399',
  failed: '#f87171',
  pending: '#fbbf24',
  'in-progress': '#60a5fa',
  cancelled: '#94a3b8'
};

const formatDate = value =>
  value ? new Date(value).toLocaleString() : '—';

export default function Rollbacks() {
  const [deployments, setDeployments] = useState([]);
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [performedBy, setPerformedBy] = useState('Developer');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);

    try {
      const response = await api.get('/deployments');
      setDeployments(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    api.get('/deployments', { signal: controller.signal })
      .then(response => {
        if (!controller.signal.aborted) {
          setDeployments(response.data.data);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const eligibleSources = deployments.filter(item =>
    ['successful', 'failed'].includes(item.status) &&
    item.application?.status === 'active' &&
    item.completedAt
  );

  const source = eligibleSources.find(
    item => item._id === sourceId
  );

  const eligibleTargets = source
    ? deployments.filter(item =>
        item._id !== source._id &&
        item.application?._id === source.application?._id &&
        item.environment === source.environment &&
        item.release?._id !== source.release?._id &&
        item.status === 'successful' &&
        item.completedAt &&
        new Date(item.completedAt) <
          new Date(source.completedAt)
      )
    : [];

  const target = eligibleTargets.find(
    item => item._id === targetId
  );

  const rollbacks = deployments.filter(
    item => item.isRollback
  );

  const successful = rollbacks.filter(
    item => item.status === 'successful'
  ).length;

  const pending = rollbacks.filter(
    item => ['pending', 'in-progress'].includes(item.status)
  ).length;

  const failed = rollbacks.filter(
    item => item.status === 'failed'
  ).length;

  const createRollback = async event => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!source || !target || !performedBy.trim()) {
      setError('Select a valid source, target and requester.');
      return;
    }

    if (!window.confirm(
      `Create rollback from v${source.release.version} to v${target.release.version}?`
    )) return;

    setBusy(true);

    try {
      await api.post(
        `/deployments/${sourceId}/rollback`,
        {
          targetId,
          performedBy: performedBy.trim()
        }
      );

      setSuccess(
        source.environment === 'production'
          ? 'Rollback created successfully. Production approval is required before execution.'
          : 'Rollback created successfully. Open Deployments to execute it.'
      );

      setSourceId('');
      setTargetId('');
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const stats = [
    ['Total Rollbacks', rollbacks.length, '#a5b4fc'],
    ['Successful', successful, '#34d399'],
    ['Pending / In Progress', pending, '#fbbf24'],
    ['Failed', failed, '#f87171']
  ];

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <div>
          <h1>Rollback Management</h1>
          <p className="muted">
            Restore previous successful release versions
            while preserving deployment history.
          </p>
        </div>

        <button style={button} onClick={loadData}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ ...panel, color: '#f87171' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ ...panel, color: '#34d399' }}>
          {success}
        </div>
      )}

      {loading ? (
        <div style={panel}>Loading rollback records...</div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px'
          }}>
            {stats.map(([label, value, color]) => (
              <div style={panel} key={label}>
                <p className="muted">{label}</p>
                <h2 style={{ color, marginTop: '12px' }}>
                  {value}
                </h2>
              </div>
            ))}
          </div>

          <section style={panel}>
            <h3>
              <RotateCcw size={18} /> Create Rollback Request
            </h3>

            <p className="muted" style={{ margin: '12px 0' }}>
              Select a completed deployment and an earlier
              successful version in the same environment.
            </p>

            <form onSubmit={createRollback}>
              <div style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
                marginTop: '24px'
              }}>
                <label>
                  Source Deployment

                  <select
                    style={input}
                    value={sourceId}
                    onChange={event => {
                      setSourceId(event.target.value);
                      setTargetId('');
                    }}
                    required
                  >
                    <option value="">
                      Select deployment
                    </option>

                    {eligibleSources.map(item => (
                      <option
                        key={item._id}
                        value={item._id}
                      >
                        {item.application?.name}
                        {' | v'}{item.release?.version}
                        {' | '}{item.environment}
                        {' | '}{item.status}
                        {' | '}{formatDate(item.completedAt)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Previous Successful Deployment

                  <select
                    style={input}
                    value={targetId}
                    onChange={event =>
                      setTargetId(event.target.value)
                    }
                    disabled={!source}
                    required
                  >
                    <option value="">
                      Select rollback target
                    </option>

                    {eligibleTargets.map(item => (
                      <option
                        key={item._id}
                        value={item._id}
                      >
                        v{item.release?.version}
                        {' | '}{item.environment}
                        {' | '}{formatDate(item.completedAt)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Requested By

                  <input
                    style={input}
                    value={performedBy}
                    onChange={event =>
                      setPerformedBy(event.target.value)
                    }
                    maxLength={100}
                    required
                  />
                </label>
              </div>

              {source && eligibleTargets.length === 0 && (
                <p style={{
                  color: '#fbbf24',
                  marginTop: '20px'
                }}>
                  No eligible previous successful deployment
                  exists for this source.
                </p>
              )}

              {source && target && (
                <div style={{
                  ...panel,
                  marginTop: '24px',
                  background: '#0d1523'
                }}>
                  <h3>Rollback Preview</h3>

                  <p style={{ marginTop: '12px' }}>
                    {source.application?.name}
                    {' — '}{source.environment}
                  </p>

                  <h2 style={{ marginTop: '12px' }}>
                    <span style={{ color: '#f87171' }}>
                      v{source.release?.version}
                    </span>
                    {' → '}
                    <span style={{ color: '#34d399' }}>
                      v{target.release?.version}
                    </span>
                  </h2>

                  <p className="muted"
                    style={{ marginTop: '12px' }}>
                    A new rollback deployment will be created.
                    Existing deployment records remain unchanged.
                  </p>

                  {source.environment === 'production' && (
                    <p style={{
                      color: '#fbbf24',
                      marginTop: '12px'
                    }}>
                      Production approval and successful staging
                      are required before execution.
                    </p>
                  )}
                </div>
              )}

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '24px'
              }}>
                <button
                  type="submit"
                  disabled={busy || !source || !target}
                  style={{
                    ...button,
                    background: '#6366f1',
                    opacity: busy || !source || !target
                      ? 0.5 : 1
                  }}
                >
                  {busy ? 'Creating...' : 'Create Rollback'}
                </button>
              </div>
            </form>
          </section>

          <section style={panel}>
            <h3>Rollback History ({rollbacks.length})</h3>

            {rollbacks.length === 0 ? (
              <p className="muted"
                style={{ marginTop: '20px' }}>
                No rollback records available.
              </p>
            ) : (
              <div style={{
                overflowX: 'auto',
                marginTop: '20px'
              }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse'
                }}>
                  <thead>
                    <tr className="muted">
                      {[
                        'Application',
                        'From',
                        'Restored Version',
                        'Environment',
                        'Status',
                        'Approval',
                        'Requested By',
                        'Created'
                      ].map(label => (
                        <th key={label} style={cell}>
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {rollbacks.map(item => {
                      const original = deployments.find(
                        deployment =>
                          deployment._id === item.rollbackOf
                      );

                      return (
                        <tr key={item._id}>
                          <td style={cell}>
                            {item.application?.name}
                          </td>

                          <td style={cell}>
                            {original?.release?.version
                              ? `v${original.release.version}`
                              : '—'}
                          </td>

                          <td style={cell}>
                            v{item.release?.version}
                          </td>

                          <td style={cell}>
                            {item.environment}
                          </td>

                          <td style={{
                            ...cell,
                            color: colors[item.status]
                          }}>
                            {item.status}
                          </td>

                          <td style={cell}>
                            {item.approvalStatus}
                          </td>

                          <td style={cell}>
                            {item.deployedBy}
                          </td>

                          <td style={cell}>
                            {formatDate(item.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}