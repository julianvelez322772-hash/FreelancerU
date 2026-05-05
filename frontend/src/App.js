import React from "react";
import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Dashboard from "./pages/Dashboard";
import Explorar from "./pages/Explorar";
import MisProyectos from "./pages/MisProyectos";
import "./App.css";

function Navbar() {
  const { user, logout, isAuth } = useAuth();
  return (
    <nav className="navbar">
      <Link to="/" className="logo">Freelance<span>U</span></Link>
      <div className="nav-links">
        {isAuth ? (
          <>
            <Link to="/dashboard">Inicio</Link>
            <Link to="/explorar">Explorar</Link>
            <Link to="/mis-proyectos">Mis Proyectos</Link>
            <div className="nav-user">
              <span className="nav-avatar">{user?.nombre?.[0] || "U"}</span>
              <span className="nav-name">{user?.nombre}</span>
              <span className="nav-rol">{user?.rol}</span>
              <button onClick={logout} className="btn-logout">Salir</button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-nav">Iniciar sesión</Link>
            <Link to="/registro" className="btn-nav btn-primary">Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function ProtectedRoute({ children }) {
  const { isAuth } = useAuth();
  return isAuth ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/explorar" element={<Explorar />} />
            <Route path="/mis-proyectos" element={<ProtectedRoute><MisProyectos /></ProtectedRoute>} />
            <Route path="/" element={<Navigate to="/explorar" />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
