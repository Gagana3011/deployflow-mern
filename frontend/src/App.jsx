import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import Releases from './pages/Releases';
import Deployments from './pages/Deployments';
import Approvals from './pages/Approvals';
import Rollbacks from './pages/Rollbacks';
import Activity from './pages/Activity';

function NotFound() {
  return (
    <section className="panel">
      <h1>Page Not Found</h1>
      <p className="muted">
        Select a module from the sidebar to continue.
      </p>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />

          <Route
            path="applications"
            element={<Applications />}
          />

          <Route
            path="releases"
            element={<Releases />}
          />

          <Route
            path="deployments"
            element={<Deployments />}
          />

          <Route
            path="approvals"
            element={<Approvals />}
          />

          <Route
            path="rollbacks"
            element={<Rollbacks />}
          />

          <Route
            path="activity"
            element={<Activity />}
          />

          <Route
            path="*"
            element={<NotFound />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}