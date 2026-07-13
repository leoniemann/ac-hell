import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Shell } from './components/Shell';
import { ensureSeeded } from './db/seed';
import { useProfile } from './hooks/useData';

import Onboarding from './screens/onboarding/Onboarding';
import Dashboard from './screens/Dashboard';
import LogMetrics from './screens/LogMetrics';
import LogStrength from './screens/LogStrength';
import LogSession from './screens/LogSession';
import Plans from './screens/Plans';
import PlanEditor from './screens/PlanEditor';
import Exercises from './screens/Exercises';
import ExerciseEditor from './screens/ExerciseEditor';
import PhaseDetail from './screens/PhaseDetail';
import Trends from './screens/Trends';
import Timeline from './screens/Timeline';
import Settings from './screens/Settings';
import ProtocolEditor from './screens/ProtocolEditor';
import TestTypeEditor from './screens/TestTypeEditor';
import Import from './screens/Import';
import Export from './screens/Export';
import PrintReport from './screens/PrintReport';

function Gate({ children }: { children: React.ReactNode }) {
  const profile = useProfile();
  if (profile === undefined) return null;
  if (!profile?.onboardingCompleted) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

export default function App() {
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    ensureSeeded().then(() => setSeeded(true));
  }, []);

  if (!seeded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="text-muted text-[14px]">Loading…</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/export/report" element={<PrintReport />} />
        <Route
          path="*"
          element={
            <Shell>
              <Routes>
                <Route path="/onboarding" element={<Onboarding />} />
                <Route
                  path="/"
                  element={
                    <Gate>
                      <Dashboard />
                    </Gate>
                  }
                />
                <Route path="/log/metrics" element={<Gate><LogMetrics /></Gate>} />
                <Route path="/log/strength" element={<Gate><LogStrength /></Gate>} />
                <Route path="/log/session" element={<Gate><LogSession /></Gate>} />
                <Route path="/plans" element={<Gate><Plans /></Gate>} />
                <Route path="/plans/new" element={<Gate><PlanEditor /></Gate>} />
                <Route path="/plans/:id" element={<Gate><PlanEditor /></Gate>} />
                <Route path="/exercises" element={<Gate><Exercises /></Gate>} />
                <Route path="/exercises/new" element={<Gate><ExerciseEditor /></Gate>} />
                <Route path="/exercises/:id" element={<Gate><ExerciseEditor /></Gate>} />
                <Route path="/phase/:id" element={<Gate><PhaseDetail /></Gate>} />
                <Route path="/trends" element={<Gate><Trends /></Gate>} />
                <Route path="/timeline" element={<Gate><Timeline /></Gate>} />
                <Route path="/settings" element={<Gate><Settings /></Gate>} />
                <Route path="/settings/protocol" element={<Gate><ProtocolEditor /></Gate>} />
                <Route path="/settings/tests" element={<Gate><TestTypeEditor /></Gate>} />
                <Route path="/import" element={<Gate><Import /></Gate>} />
                <Route path="/export" element={<Gate><Export /></Gate>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Shell>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
