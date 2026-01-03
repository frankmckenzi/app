import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import "@/App.css";

// Pages
import Landing from "@/pages/Landing";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import ProjectWizard from "@/pages/ProjectWizard";
import Recommendations from "@/pages/Recommendations";
import PlantCatalog from "@/pages/PlantCatalog";
import PlanEditor from "@/pages/PlanEditor";
import BOMView from "@/pages/BOMView";

// Context
import { AuthProvider, useAuth } from "@/context/AuthContext";

function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/auth" />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/projects/:projectId/wizard"
            element={
              <PrivateRoute>
                <ProjectWizard />
              </PrivateRoute>
            }
          />
          <Route
            path="/projects/:projectId/recommendations"
            element={
              <PrivateRoute>
                <Recommendations />
              </PrivateRoute>
            }
          />
          <Route
            path="/plants"
            element={
              <PrivateRoute>
                <PlantCatalog />
              </PrivateRoute>
            }
          />
          <Route
            path="/projects/:projectId/plan"
            element={
              <PrivateRoute>
                <PlanEditor />
              </PrivateRoute>
            }
          />
          <Route
            path="/projects/:projectId/bom"
            element={
              <PrivateRoute>
                <BOMView />
              </PrivateRoute>
            }
          />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
