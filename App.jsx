import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Components
import ProtectedRoute from "./components/ProtectedRoute";

// User Pages
import UserDashboard from "./pages/UserDashboard";
import Workouts from "./pages/Workouts";
import DietPlan from "./pages/DietPlan";
import WeeklyReport from "./pages/WeeklyReport";
import Library from "./pages/Library";

// Trainer Pages
import TrainerDashboard from "./pages/TrainerDashboard";
import ManageClients from "./pages/ManageClients";
import ClientDetails from "./pages/ClientDetails";
import CreateWorkout from "./pages/CreateWorkout";
import CreateDietPlan from "./pages/CreateDietPlan";
import TrainerProfile from "./pages/TrainerProfile";

// Auth Pages
import Landing from "./pages/Landing";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import AdminSetup from "./pages/AdminSetup";  // ✅ NEW: Admin setup page

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import TrainerManagement from "./pages/admin/TrainerManagement";
import Analytics from "./pages/admin/Analytics";
import Settings from "./pages/admin/Settings";
import AdminFeedback from "./pages/admin/AdminFeedback";

// ✅ REMOVED: AdminProvider and FeedbackProvider imports — they live in main.jsx only

function App() {
  return (
    <Router>
      {/* ✅ NO AdminProvider or FeedbackProvider here — already in main.jsx */}
      <Routes>

        {/* Public home / landing */}
            <Route path="/" element={<Landing />} />

            {/* AUTH ROUTES */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/admin-setup" element={<AdminSetup />} />  {/* ✅ NEW: Admin setup */}

            {/* USER ROUTES */}
            <Route
              path="/user/dashboard"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/workouts"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Workouts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/diet"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <DietPlan />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/report"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <WeeklyReport />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/library"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Library />
                </ProtectedRoute>
              }
            />

            {/* TRAINER ROUTES */}
            <Route
              path="/trainer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <TrainerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainer/clients"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <ManageClients />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainer/client/:clientId"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <ClientDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainer/workout/create"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <CreateWorkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainer/diet/create"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <CreateDietPlan />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainer/profile"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <TrainerProfile />
                </ProtectedRoute>
              }
            />

            {/* ✅ FIXED ADMIN ROUTES — flat structure, no self-nesting */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/trainers"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <TrainerManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Analytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/feedback"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminFeedback />
                </ProtectedRoute>
              }
            />

            {/* Redirect /admin → /admin/dashboard */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

            {/* 404 / fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
    </Router>
  );
}

export default App;