import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router";

const MainLayout = lazy(() => import("./layouts/MainLayout.jsx"));
const AuthLayout = lazy(() => import("./layouts/AuthLayout.jsx"));

const HomePage = lazy(() => import("./pages/Home.jsx"));
const SearchPage = lazy(() => import("./pages/Search.jsx"));
const NotFoundPage = lazy(() => import("./pages/404.jsx"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));

const FreelancerProfilePage = lazy(
  () => import("./pages/FreelancerProfile.jsx"),
);

import ProtectedRoute from "./components/ProtectedRoute.jsx";

function App() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <Routes>
        {/* Páginas principales */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/service/:serviceId" element={<ServiceDetail />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute redirectTo="/login">
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/freelancer/:freelancerId"
            element={<FreelancerProfilePage />}
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Autenticación */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;