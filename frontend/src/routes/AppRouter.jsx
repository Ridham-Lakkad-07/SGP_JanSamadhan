import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '../pages/citizen/LoginPage';
import { SignupPage } from '../pages/citizen/SignupPage';
import { OtpVerificationPage } from '../pages/citizen/OtpVerificationPage';
import { RegisterComplaintPage } from '../pages/citizen/RegisterComplaintPage';
import { CitizenLandingPage } from '../pages/citizen/CitizenLandingPage';
import { ComplaintTrackingPage } from '../pages/citizen/ComplaintTrackingPage';
import { TrackComplaintPage } from '../pages/citizen/TrackComplaintPage';
import { FeedbackPage } from '../pages/citizen/FeedbackPage';
import { CitizenProfilePage } from '../pages/citizen/CitizenProfilePage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AllComplaintsPage } from '../pages/admin/AllComplaintsPage';
import { AssignComplaintPage } from '../pages/admin/AssignComplaintPage';
import { UpdateComplaintStatusPage } from '../pages/admin/UpdateComplaintStatusPage';
import { ManageOfficersPage } from '../pages/admin/ManageOfficersPage';
import { OfficerLoginPage } from '../pages/officer/OfficerLoginPage';
import { OfficerRegisterPage } from '../pages/officer/OfficerRegisterPage';
import { OfficerDashboardPage } from '../pages/officer/OfficerDashboardPage';
import { OfficerComplaintsPage } from '../pages/officer/OfficerComplaintsPage';
import { OfficerComplaintDetailsPage } from '../pages/officer/OfficerComplaintDetailsPage';
import { OfficerProfilePage } from '../pages/officer/OfficerProfilePage';
import { LandingPage } from '../pages/public/LandingPage';
import { ROUTES } from '../constants/routes';

export function AppRouter() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<LandingPage />} />
      <Route path={ROUTES.PUBLIC_TRACK_COMPLAINT} element={<TrackComplaintPage />} />

      <Route path={ROUTES.CITIZEN_LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.CITIZEN_SIGNUP} element={<SignupPage />} />
      <Route path={ROUTES.OTP_VERIFY} element={<OtpVerificationPage />} />

      <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLoginPage />} />
      <Route path={ROUTES.OFFICER_LOGIN} element={<OfficerLoginPage />} />
      <Route path={ROUTES.OFFICER_REGISTER} element={<OfficerRegisterPage />} />

      <Route element={<ProtectedRoute allowedRole="citizen" />}>
        <Route
          path={ROUTES.CITIZEN_LANDING}
          element={<DashboardLayout><CitizenLandingPage /></DashboardLayout>}
        />
        <Route
          path={ROUTES.REGISTER_COMPLAINT}
          element={
            <DashboardLayout>
              <RegisterComplaintPage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.CITIZEN_PROFILE}
          element={
            <DashboardLayout>
              <CitizenProfilePage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.TRACK_COMPLAINT}
          element={
            <DashboardLayout>
              <TrackComplaintPage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.CITIZEN_COMPLAINT_DETAILS}
          element={
            <DashboardLayout>
              <ComplaintTrackingPage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.FEEDBACK}
          element={
            <DashboardLayout>
              <FeedbackPage />
            </DashboardLayout>
          }
        />
      </Route>

      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route
          path={ROUTES.ADMIN_DASHBOARD}
          element={
            <DashboardLayout>
              <AdminDashboardPage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.ADMIN_COMPLAINTS}
          element={
            <DashboardLayout>
              <AllComplaintsPage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.ADMIN_ASSIGN}
          element={
            <DashboardLayout>
              <AssignComplaintPage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.ADMIN_UPDATE_STATUS}
          element={
            <DashboardLayout>
              <UpdateComplaintStatusPage />
            </DashboardLayout>
          }
        />
        <Route
          path={ROUTES.ADMIN_OFFICERS}
          element={
            <DashboardLayout>
              <ManageOfficersPage />
            </DashboardLayout>
          }
        />
      </Route>

      <Route element={<ProtectedRoute allowedRole="officer" />}>
        <Route
          path={ROUTES.OFFICER_DASHBOARD}
          element={<DashboardLayout><OfficerDashboardPage /></DashboardLayout>}
        />
        <Route
          path={ROUTES.OFFICER_COMPLAINTS}
          element={<DashboardLayout><OfficerComplaintsPage /></DashboardLayout>}
        />
        <Route
          path={ROUTES.OFFICER_COMPLAINT_DETAILS}
          element={<DashboardLayout><OfficerComplaintDetailsPage /></DashboardLayout>}
        />
        <Route
          path={ROUTES.OFFICER_PROFILE}
          element={<DashboardLayout><OfficerProfilePage /></DashboardLayout>}
        />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  );
}
