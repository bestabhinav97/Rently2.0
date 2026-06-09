import { useState } from "react";
import Header from "./components/header/header";
import "./App.css";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/login/Login";
import Footer from "./components/footer/Footer";
import { ToastContainer } from "react-toastify";
import Register from "./pages/register/Register";

import ProtectedRouteAuth from "./context/AuthContext/ProtectedRouteAuth";
import AuthProvider from "./context/AuthContext/AuthProvider";
import RoomManager from "./pages/RoomManager/RoomManager";
import ProtectedLayout from "./components/global/ProtectedLayout";
import Logout from "./pages/logout/logout";
import Settings from "./pages/setting/Settings";
import RentManager from "./pages/RentManager/RentManager";
import TenantPage from "./pages/Tenant/TenantPage";
import Properties from "./pages/Properties/Properties";
import Dashboard from "./pages/Dashboard/Dashboard";
import { AppSettingsProvider } from "./context/AppSettingContext/AppSettingsContext";

import AppTour from "./components/global/AppTour";

function App() {
  const [userData, setUserData] = useState(null);

  return (
    <>
      {console.log(userData)}
      <AppSettingsProvider>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route
              path="/login"
              element={<Login setUserData={setUserData} />}
            />
            <Route path="/register" element={<Register />} />
            <Route path="/logout" element={<Logout />} />
            <Route
              path="/settings"
              element={
                <Settings userData={userData} setUserData={setUserData} />
              }
            />

            {/* Protected routes with layout */}
            <Route
              element={
                <ProtectedRouteAuth>
                  <ProtectedLayout
                    userData={userData}
                    setUserData={setUserData}
                  />
                </ProtectedRouteAuth>
              }
            >
              <Route path="/" element={<Dashboard userData={userData} />} />

              <Route path="/properties/:houseId" element={<Properties />} />

              <Route
                path="/properties/:houseId/rooms/:roomId"
                element={<RoomManager />}
              />

              <Route
                path="/properties/:houseId/rent"
                element={<RentManager />}
              />

              <Route path="/tenants" element={<TenantPage />} />

              <Route
                path="/properties"
                element={<Properties userData={userData} />}
              />
            </Route>
          </Routes>

          <ToastContainer position="top-right" autoClose={3000} />
          <Footer />
        </AuthProvider>
      </AppSettingsProvider>
    </>
  );
}

export default App;
