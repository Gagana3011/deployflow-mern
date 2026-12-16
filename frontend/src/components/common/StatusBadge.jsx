export default function StatusBadge({ status }) {
    const value = status || 'unknown';

    return (
        <span className={`status-badge status-${value}`}>
            <span className="status-dot" />
            {value.replaceAll('-', ' ')}
        </span>
    );
}