import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { BackgroundFX } from './components/BackgroundFX';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { LoadingScreen } from './components/LoadingScreen';
import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPages } from './pages/AuthPages';
import { DashboardLayout } from './pages/DashboardLayout';

const AppShell: React.FC = () => {
  const { page, currentUser, navigate } = useApp();
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 750);
    return () => window.clearTimeout(timer);
  }, []);

  // Redirect unauthenticated user trying to view dashboard
  useEffect(() => {
    if (page === 'dashboard' && !currentUser) {
      navigate('login');
    }
  }, [page, currentUser, navigate]);

  const isDashboard = page === 'dashboard' && Boolean(currentUser);

  return (
    <div className="relative min-h-screen">
      <AnimatePresence>{booting && <LoadingScreen />}</AnimatePresence>
      <BackgroundFX />
      <ToastContainer />

      {!isDashboard && <Navbar />}

      <main className="relative z-10">
        {page === 'landing' && <LandingPage />}
        {page === 'about' && <AboutPage />}
        {page === 'contact' && <ContactPage />}
        {page === 'login' && <AuthPages mode="login" />}
        {page === 'register' && <AuthPages mode="register" />}
        {page === 'forgot-password' && <AuthPages mode="forgot-password" />}
        {isDashboard && <DashboardLayout />}
      </main>

      {!isDashboard && <Footer />}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
