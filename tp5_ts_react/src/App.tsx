
import React, { useEffect, useState } from "react";
import { AuthProvider } from "./services/AuthContext";
import { Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import Header from "./components/layout/Header/Header";
import Footer from "./components/layout/Footer/Footer";
import Sidebar from "./components/layout/Sidebar/Sidebar";
import BackToTopBtn from "./components/layout/BackToTopBtn/BackToTopBtn";
import HomePage from "./pages/HomePage";
import ProfilePage from "./pages/ProfilePage";
import TaskPage from "./pages/TaskPage";
import VehiclePage from "./pages/VehiclePage";
import UserPage from "./pages/UserPage";
import DashboardPage from "./pages/DashboardPage";
import ChatPage from "./pages/ChatPage";
import Login from "./pages/login";
import Register from "./pages/register";
import ProtectedRoute from "./ProtectedRoute";

const App: React.FC = () => {
  // Thème (light/dark)
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  // Sidebar
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Charger le thème depuis localStorage au montage
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    } else {
      setTheme("light");
    }
  }, []);

  // Appliquer le thème sur le body
  useEffect(() => {
    if (theme === "dark") {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
    if (theme) localStorage.setItem("theme", theme);
  }, [theme]);

  // Gérer l'ouverture/fermeture du sidebar
  useEffect(() => {
    const sidebar = document.getElementById("sidebar");
    if (sidebar) {
      if (open) sidebar.classList.add("open");
      else sidebar.classList.remove("open");
    }
  }, [open]);

  // Fermer le sidebar lors d'un changement de page
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Fonctions de gestion
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");
  const toggleSidebar = () => setOpen((prev) => !prev);
  const closeSidebar = () => setOpen(false);

  return (
    <AuthProvider>
      <div className="app">
        <Header theme={theme} toggleTheme={toggleTheme} toggleSidebar={toggleSidebar} />
        <Sidebar />
        <main className="main-content" onClick={closeSidebar}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute allowedRoles={["user", "coordinateur", "superAdmin"]}>
                  <TaskPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicles"
              element={
                <ProtectedRoute allowedRoles={["user", "coordinateur", "superAdmin"]}>
                  <VehiclePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={["coordinateur", "superAdmin"]}>
                  <UserPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["user", "coordinateur", "superAdmin"]}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <ProtectedRoute allowedRoles={["user", "coordinateur", "superAdmin"]}>
                  <ChatPage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
        <Footer />
        <BackToTopBtn />
      </div>
    </AuthProvider>
  );
};

export default App;
