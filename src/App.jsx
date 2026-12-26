import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import RequireAdmin from "./components/RequireAdmin";
import AdminHomePage from "./features/admin/home/AdminHomePage";
import AdminLayout from "./features/admin/layout/AdminLayout";
import LoginPage from "./features/admin/login/LoginPage";
import ResetPasswordPage from "./features/admin/login/ResetPasswordPage";
import ReportItemPage from "./features/admin/report/ReportItemPage";
import RequestsPage from "./features/admin/requests/RequestsPage";
import ContactPage from "./features/contact/ContactPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import LandingPage from "./features/landing/LandingPage";
import NotFoundPage from "./features/not-found/NotFoundPage";
import RequestFormPage from "./features/request-form/RequestFormPage";
import { ROUTES } from "./routes";

const adminOnly = (page) => <RequireAdmin>{page}</RequireAdmin>;

const App = () => (
  <Router>
    <Routes>
      <Route path={ROUTES.home} element={<LandingPage />} />
      <Route path={ROUTES.landing} element={<LandingPage />} />
      <Route path={ROUTES.dashboard} element={<DashboardPage />} />
      <Route path={ROUTES.requestForm} element={<RequestFormPage />} />
      <Route path={ROUTES.contact} element={<ContactPage />} />
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />

      <Route path={ROUTES.admin} element={adminOnly(<AdminLayout />)} />
      <Route path={ROUTES.adminHome} element={adminOnly(<AdminHomePage />)} />
      <Route path={ROUTES.adminReport} element={adminOnly(<ReportItemPage />)} />
      <Route path={ROUTES.adminRequests} element={adminOnly(<RequestsPage />)} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Router>
);

export default App;
