import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Boxes,
    GitBranch,
    Rocket,
    ShieldCheck,
    RotateCcw,
    Activity,
    Layers,
} from 'lucide-react';

const navigation = [
    { label: 'Overview', path: '/', icon: LayoutDashboard },
    { label: 'Applications', path: '/applications', icon: Boxes },
    { label: 'Releases', path: '/releases', icon: GitBranch },
    { label: 'Deployments', path: '/deployments', icon: Rocket },
    { label: 'Approvals', path: '/approvals', icon: ShieldCheck },
    { label: 'Rollbacks', path: '/rollbacks', icon: RotateCcw },
    { label: 'Activity History', path: '/activity', icon: Activity },
];

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon">
                    <Layers size={23} />
                </div>
                <div>
                    <h2>DeployFlow</h2>
                    <span>Release Management</span>
                </div>
            </div>

            <div className="nav-heading">WORKSPACE</div>

            <nav className="navigation">
                {navigation.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === '/'}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <Icon size={19} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <span className="workspace-dot" />
                <div>
                    <strong>Local Workspace</strong>
                    <small>DeployFlow v1.0</small>
                </div>
            </div>
        </aside>
    );
}