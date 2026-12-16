import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import Sidebar from './Sidebar';
import api from '../../services/api';

const pageNames = {
    '/': 'Overview',
    '/applications': 'Applications',
    '/releases': 'Releases',
    '/deployments': 'Deployments',
    '/approvals': 'Approvals',
    '/rollbacks': 'Rollbacks',
    '/activity': 'Activity History',
};

export default function Layout() {
    const location = useLocation();
    const [connection, setConnection] = useState('Checking');

    useEffect(() => {
        let active = true;

        const checkConnection = async () => {
            try {
                const response = await api.get('/health/ready');

                if (active) {
                    setConnection(
                        response.data.success
                            ? 'Connected'
                            : 'Unavailable'
                    );
                }
            } catch {
                if (active) setConnection('Unavailable');
            }
        };

        checkConnection();

        const timer = setInterval(checkConnection, 30000);

        return () => {
            active = false;
            clearInterval(timer);
        };
    }, []);

    return (
        <div className="app-layout">
            <Sidebar />

            <div className="main-layout">
                <header className="topbar">
                    <div className="breadcrumb">
                        Workspace / {pageNames[location.pathname] || 'Page'}
                    </div>

                    <div className={`connection ${connection.toLowerCase()}`}>
                        <Activity size={16} />
                        API {connection}
                    </div>
                </header>

                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}