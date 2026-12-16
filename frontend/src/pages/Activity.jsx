import { useEffect, useState } from 'react';
import {
  Activity as ActivityIcon,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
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
  background: '#0d1523',
  border: '1px solid #344156',
  borderRadius: '7px',
  color: '#e2e8f0'
};

const formatAction = action =>
  action.split('.').join(' ').replace(
    /\b\w/g,
    character => character.toUpperCase()
  );

const getColor = item => {
  if (item.action.includes('rejected') ||
      item.metadata?.status === 'failed') {
    return '#f87171';
  }

  if (item.action.includes('rollback')) {
    return '#c084fc';
  }

  if (item.action.includes('approved') ||
      item.metadata?.status === 'successful') {
    return '#34d399';
  }

  return '#60a5fa';
};

export default function Activity() {
  const [activities, setActivities] = useState([]);
  const [entityType, setEntityType] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError('');

      try {
        const params = { page, limit: 10 };

        if (entityType) params.entityType = entityType;
        if (action) params.action = action;

        const response = await api.get('/activities', {
          params
        });

        if (active) {
          setActivities(response.data.data);
          setPagination(response.data.pagination);
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [entityType, action, page, refreshKey]);

  const actionOptions = [
    'application.created',
    'application.updated',
    'application.archived',
    'release.created',
    'deployment.created',
    'deployment.approved',
    'deployment.rejected',
    'deployment.status.updated',
    'deployment.rollback.created'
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
          <h1>Activity History</h1>
          <p className="muted">
            Track application, release, deployment,
            approval and rollback events.
          </p>
        </div>

        <button
          style={button}
          onClick={() => setRefreshKey(value => value + 1)}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ ...panel, color: '#f87171' }}>
          {error}
        </div>
      )}

      <section style={panel}>
        <h3>
          <ActivityIcon size={18} /> Activity Records
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginTop: '20px'
        }}>
          <select
            style={input}
            value={entityType}
            onChange={event => {
              setEntityType(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Entity Types</option>
            <option value="Application">Application</option>
            <option value="Release">Release</option>
            <option value="Deployment">Deployment</option>
          </select>

          <select
            style={input}
            value={action}
            onChange={event => {
              setAction(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Actions</option>

            {actionOptions.map(item => (
              <option key={item} value={item}>
                {formatAction(item)}
              </option>
            ))}
          </select>

          <button
            style={button}
            onClick={() => {
              setEntityType('');
              setAction('');
              setPage(1);
            }}
          >
            Clear Filters
          </button>
        </div>
      </section>

      <section style={panel}>
        <h3>Activity Timeline ({pagination.total})</h3>

        {loading ? (
          <p className="muted"
            style={{ marginTop: '24px' }}>
            Loading activity history...
          </p>
        ) : error ? (
          <p className="muted"
            style={{ marginTop: '24px' }}>
            Unable to display activity records.
          </p>
        ) : activities.length === 0 ? (
          <p className="muted"
            style={{ marginTop: '24px' }}>
            No matching activity records found.
          </p>
        ) : (
          <div style={{ marginTop: '24px' }}>
            {activities.map(item => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  gap: '18px',
                  padding: '20px 0',
                  borderBottom: '1px solid #263247'
                }}
              >
                <div style={{
                  width: '40px',
                  height: '40px',
                  flexShrink: 0,
                  borderRadius: '10px',
                  background: '#182235',
                  color: getColor(item),
                  display: 'grid',
                  placeItems: 'center'
                }}>
                  <ActivityIcon size={19} />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <strong style={{
                      color: getColor(item)
                    }}>
                      {formatAction(item.action)}
                    </strong>

                    <small className="muted">
                      {new Date(
                        item.createdAt
                      ).toLocaleString()}
                    </small>
                  </div>

                  <p style={{ marginTop: '8px' }}>
                    {item.description}
                  </p>

                  <p className="muted"
                    style={{ marginTop: '8px' }}>
                    {item.entityType}
                    {' • '}
                    Performed by {item.performedBy}

                    {item.metadata?.environment &&
                      ` • ${item.metadata.environment}`}

                    {item.metadata?.status &&
                      ` • ${item.metadata.status}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '24px'
        }}>
          <span className="muted">
            Page {pagination.page} of{' '}
            {Math.max(1, pagination.totalPages)}
          </span>

          <div style={{
            display: 'flex',
            gap: '10px'
          }}>
            <button
              style={{
                ...button,
                opacity: page <= 1 ? 0.5 : 1
              }}
              disabled={page <= 1 || loading}
              onClick={() => setPage(value => value - 1)}
            >
              <ChevronLeft size={15} /> Previous
            </button>

            <button
              style={{
                ...button,
                opacity:
                  page >= pagination.totalPages ? 0.5 : 1
              }}
              disabled={
                page >= pagination.totalPages || loading
              }
              onClick={() => setPage(value => value + 1)}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}