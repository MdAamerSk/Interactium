import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Pages
import Home from './pages/Home';
import PeriodicTable from './pages/PeriodicTable';
import Quiz from './pages/Quiz';
import QuizDetails from './pages/QuizDetails';
import Flashcards from './pages/Flashcards';
import DataVisualization from './pages/DataVisualization';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Components
import SimpleNavbar from './components/SimpleNavbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Context
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ElementProvider from './context/ElementContext';

// Animation Safety
import { killAllAnimations } from './utils/safeAnimation';





function App() {
  const { i18n, t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const location = useLocation();



  // Effect for page transitions and focus management
  useEffect(() => {
    // Small delay to ensure DOM is ready after route change
    const timeoutId = setTimeout(() => {
      // Scroll to top on route change
      try {
        window.scrollTo(0, 0);
      } catch (error) {
        console.warn('Could not scroll to top:', error);
      }
    }, 50); // Small delay to ensure DOM is ready

    // Cleanup timeout if component unmounts or route changes again
    return () => {
      clearTimeout(timeoutId);
    };
  }, [location.pathname]);

  // Add a global event listener for clearing comparison elements
  useEffect(() => {
    // Define a custom event handler for clearing comparison elements
    const handleClearCompare = () => {
      console.log("Global clear compare event triggered");
      localStorage.removeItem('compareElements');

      // Force a reload of the page if we're on the periodic table page
      if (location.pathname === '/periodic-table') {
        window.location.reload();
      }
    };

    // Add the event listener
    window.addEventListener('clearCompare', handleClearCompare);

    // Clean up the event listener
    return () => {
      window.removeEventListener('clearCompare', handleClearCompare);
    };
  }, [location.pathname]);

  useEffect(() => {
    // Simulate loading resources
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900" role="status" aria-live="polite">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500" aria-hidden="true"></div>
        <span className="sr-only">{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <AuthProvider>
      <ThemeProvider>
        <ElementProvider>
          <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
            <SimpleNavbar />
            <main id="main" className="flex-grow flex flex-col items-center pt-16">
              <ErrorBoundary>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/periodic-table" element={
                    <ErrorBoundary>
                      <PeriodicTable />
                    </ErrorBoundary>
                  } />
                  <Route path="/quiz" element={<Quiz />} />
                  <Route path="/quiz/results/:id" element={
                    <ProtectedRoute>
                      <QuizDetails />
                    </ProtectedRoute>
                  } />
                  <Route path="/flashcards" element={<Flashcards />} />
                  <Route path="/visualizations" element={<DataVisualization />} />
                  <Route path="/modal-test" element={<div>Loading test component...</div>} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password/:token" element={<ResetPassword />} />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </ErrorBoundary>
            </main>
            <Footer />
          </div>
        </ElementProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
