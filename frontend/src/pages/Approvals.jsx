import { useEffect, useState } from 'react';
import axios from 'axios';
import { ShieldCheck, RefreshCw } from 'lucide-react';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'
});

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

export default function Approvals() {
  const [deployments, setDeployments] = useState([]);
  const [approvedBy, setApprovedBy] = useState('Release Manager');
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
      setError(
        err.response?.data?.message ||
        'Unable to load approval records.'
      );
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
          setError(
            err.response?.data?.message ||
            'Unable to load approval records.'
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

  const production = deployments.filter(
    item => item.environment === 'production'
  );

  const pending = production.filter(
    item =>
      item.approvalStatus === 'pending' &&
      item.status === 'pending'
  );

  const history = production.filter(
    item =>
      item.approvalStatus === 'approved' ||
      item.approvalStatus === 'rejected'
  );

  const hasSuccessfulStaging = deployment =>
    deployments.some(item =>
      item.release?._id === deployment.release?._id &&
      item.environment === 'staging' &&
      item.status === 'successful'
    );

  const decide = async (deployment, decision) => {
    setError('');
    setSuccess('');

    if (!approvedBy.trim()) {
      setError('Reviewer name is required.');
      return;
    }

    if (!window.confirm(
      `Confirm ${decision === 'approved' ? 'approval' : 'rejection'} for this production deployment?`
    )) return;

    setBusy(true);

    try {
      await api.patch(
        `/deployments/${deployment._id}/approval`,
        {
          decision,
          approvedBy: approvedBy.trim()
        }
      );

      setSuccess(`Production deployment ${decision} successfully.`);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to process approval.'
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
        marginBottom: '25px',
        gap: '15px'
      }}>
        <div>
          <h1>Production Approvals</h1>
          <p style={{ color: '#94a3b8' }}>
            Review and authorize production deployment requests.
          </p>
        </div>

        <button
          style={button}
          onClick={loadData}
          disabled={loading || busy}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{
          ...panel,
          color: '#f87171',
          borderColor: '#63333c'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          ...panel,
          color: '#34d399',
          borderColor: '#205447'
        }}>
          {success}
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '18px'
      }}>
        {[
          ['Pending Approvals', pending.length, '#fbbf24'],
          [
            'Approved',
            history.filter(
              item => item.approvalStatus === 'approved'
            ).length,
            '#34d399'
          ],
          [
            'Rejected',
            history.filter(
              item => item.approvalStatus === 'rejected'
            ).length,
            '#f87171'
          ]
        ].map(([label, count, color]) => (
          <div key={label} style={panel}>
            <p style={{ color: '#94a3b8' }}>{label}</p>
            <h1 style={{ color, marginTop: '15px' }}>
              {count}
            </h1>
          </div>
        ))}
      </div>

      <section style={panel}>
        <h3>
          <ShieldCheck size={19} /> Pending Approval Requests
        </h3>

        <label style={{
          display: 'block',
          margin: '20px 0'
        }}>
          Reviewer Name

          <input
            value={approvedBy}
            maxLength={100}
            onChange={event =>
              setApprovedBy(event.target.value)
            }
            style={{
              display: 'block',
              width: '100%',
              maxWidth: '400px',
              padding: '12px',
              marginTop: '8px',
              background: '#0e1422',
              color: '#e2e8f0',
              border: '1px solid #263247',
              borderRadius: '7px'
            }}
          />
        </label>

        {loading ? (
          <p>Loading approval requests...</p>
        ) : pending.length === 0 ? (
          <p style={{
            color: '#94a3b8',
            padding: '25px 0'
          }}>
            No production deployments awaiting approval.
          </p>
        ) : (
          pending.map(item => {
            const stagingReady = hasSuccessfulStaging(item);

            return (
              <div key={item._id} style={{
                border: '1px solid #263247',
                borderRadius: '9px',
                padding: '20px',
                marginTop: '15px'
              }}>
                <h3>{item.application?.name}</h3>

                <p style={{
                  color: '#94a3b8',
                  marginTop: '8px'
                }}>
                  Version {item.release?.version}
                  {' | Production | '}
                  {item.isRollback ? 'Rollback' : 'Deployment'}
                </p>

                <p style={{
                  color: '#94a3b8',
                  marginTop: '8px'
                }}>
                  Requested by: {item.deployedBy}
                </p>

                <p style={{
                  color: stagingReady
                    ? '#34d399'
                    : '#fbbf24',
                  margin: '16px 0'
                }}>
                  {stagingReady
                    ? 'Successful staging deployment verified'
                    : 'Successful staging deployment required'}
                </p>

                <div style={{
                  display: 'flex',
                  gap: '10px'
                }}>
                  <button
                    style={{
                      ...button,
                      color: '#34d399',
                      opacity: stagingReady ? 1 : 0.5
                    }}
                    disabled={busy || !stagingReady}
                    onClick={() => decide(item, 'approved')}
                  >
                    Approve
                  </button>

                  <button
                    style={{
                      ...button,
                      color: '#f87171'
                    }}
                    disabled={busy}
                    onClick={() => decide(item, 'rejected')}
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>

      <section style={panel}>
        <h3>Approval History ({history.length})</h3>

        <div style={{
          overflowX: 'auto',
          marginTop: '20px'
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '13px'
          }}>
            <thead>
              <tr style={{ background: '#0e1422' }}>
                {[
                  'Application',
                  'Version',
                  'Decision',
                  'Reviewed By',
                  'Reviewed At',
                  'Type'
                ].map(heading => (
                  <th key={heading} style={{
                    textAlign: 'left',
                    padding: '15px',
                    color: '#94a3b8'
                  }}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {history.map(item => (
                <tr key={item._id} style={{
                  borderBottom: '1px solid #263247'
                }}>
                  <td style={{ padding: '16px' }}>
                    {item.application?.name}
                  </td>

                  <td style={{ padding: '12px' }}>
                    v{item.release?.version}
                  </td>

                  <td style={{
                    padding: '12px',
                    textTransform: 'capitalize',
                    color: item.approvalStatus === 'approved'
                      ? '#34d399'
                      : '#f87171'
                  }}>
                    ● {item.approvalStatus}
                  </td>

                  <td style={{ padding: '12px' }}>
                    {item.approvedBy || '—'}
                  </td>

                  <td style={{ padding: '12px' }}>
                    {item.approvedAt
                      ? new Date(item.approvedAt).toLocaleString()
                      : '—'}
                  </td>

                  <td style={{ padding: '12px' }}>
                    {item.isRollback
                      ? 'Rollback'
                      : 'Deployment'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && history.length === 0 && (
            <p style={{
              color: '#94a3b8',
              padding: '20px'
            }}>
              No approval history available.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}