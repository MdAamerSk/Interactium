import React, { useState, useContext, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { useReducedMotionPreference } from '../animations/motionPreferences';
import { useFocusTrap } from '../hooks/useA11y';
import useNavbarAnimation from '../hooks/useNavbarAnimation';
import '../styles/navbar.css';

const AnimatedNavbar = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useContext(AuthContext);
  const isAuthenticated = !!user; // Define isAuthenticated based on user existence
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const prefersReducedMotion = useReducedMotionPreference();

  // Get animation refs from custom hook
  const { navbarRef, logoRef, navItemsRef, actionsRef, mobileMenuRef } = useNavbarAnimation(isScrolled, isMenuOpen);

  // Ref for language menu focus trapping
  const languageMenuRef = useRef(null);

  // Use focus trap for mobile menu when open
  const mobileMenuFocusTrap = useFocusTrap(isMenuOpen, () => setIsMenuOpen(false));

  // Use focus trap for language menu when open
  const languageMenuFocusTrap = useFocusTrap(isLanguageMenuOpen, () => setIsLanguageMenuOpen(false));

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'mr', name: 'मराठी' },
    { code: 'ur', name: 'اردو' }
  ];

  const changeLanguage = (langCode) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem('language', langCode);
    setIsLanguageMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleLanguageMenu = () => {
    setIsLanguageMenuOpen(!isLanguageMenuOpen);
  };

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  // Update navbar when dark mode changes
  useEffect(() => {
    // Force a small update to the navbar to ensure proper styling
    if (navbarRef.current) {
      // Apply appropriate background color based on dark mode and scroll state
      const isDarkMode = document.documentElement.classList.contains('dark');

      // Apply gradient background instead of solid color
      if (isDarkMode) {
        navbarRef.current.style.background = isScrolled
          ? 'linear-gradient(to right, rgba(31, 41, 55, 1), rgba(17, 24, 39, 1))'
          : 'linear-gradient(to right, rgba(31, 41, 55, 0.95), rgba(17, 24, 39, 0.95))';
        navbarRef.current.style.borderBottom = '1px solid rgba(55, 65, 81, 0.8)';
        navbarRef.current.style.boxShadow = isScrolled
          ? '0 4px 12px rgba(0, 0, 0, 0.3)'
          : '0 2px 10px rgba(0, 0, 0, 0.2)';
      } else {
        navbarRef.current.style.background = isScrolled
          ? 'linear-gradient(to right, rgba(255, 255, 255, 1), rgba(249, 250, 251, 1))'
          : 'linear-gradient(to right, rgba(255, 255, 255, 0.95), rgba(249, 250, 251, 0.95))';
        navbarRef.current.style.borderBottom = isScrolled
          ? '1px solid rgba(229, 231, 235, 0.8)'
          : '1px solid rgba(229, 231, 235, 0.5)';
        navbarRef.current.style.boxShadow = isScrolled
          ? '0 4px 12px rgba(0, 0, 0, 0.08)'
          : '0 2px 10px rgba(0, 0, 0, 0.05)';
      }

      // Ensure all nav items are visible with enhanced styling
      const navItems = navItemsRef.current?.children;
      const actionButtons = actionsRef.current?.children;

      if (navItems) {
        Array.from(navItems).forEach(item => {
          item.style.opacity = '1';
          item.style.visibility = 'visible';
          item.classList.add('navbar-item');

          // Add transition for smooth color changes
          item.style.transition = 'color 0.3s ease, background-color 0.3s ease, transform 0.2s ease';

          // Set text color based on dark mode for better visibility
          if (isDarkMode) {
            item.style.color = item.classList.contains('active') ? '#93C5FD' : '#E5E7EB';
          } else {
            item.style.color = item.classList.contains('active') ? '#2563EB' : '#4B5563';
          }
        });
      }

      if (actionButtons) {
        Array.from(actionButtons).forEach(button => {
          button.style.opacity = '1';
          button.style.visibility = 'visible';
          button.classList.add('navbar-item');

          // Add transition for smooth color changes
          button.style.transition = 'color 0.3s ease, background-color 0.3s ease, transform 0.2s ease';

          // Set text color based on dark mode for better visibility
          if (isDarkMode && !button.classList.contains('bg-blue-600')) {
            button.style.color = '#E5E7EB';
          }
        });
      }
    }
  }, [darkMode, isScrolled, navbarRef, navItemsRef, actionsRef]);

  // Handle keyboard navigation for language menu
  const handleLanguageMenuKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsLanguageMenuOpen(false);
    }
  };

  // Handle keyboard navigation for mobile menu
  const handleMobileMenuKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsMenuOpen(false);
    }
  };

  // Animation is now handled by the useNavbarAnimation hook

  return (
    <nav
      ref={navbarRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'navbar-solid py-2'
          : 'navbar-transparent py-3'
      } ${location.pathname === '/' ? 'home-page' : ''}`}
      role="navigation"
      aria-label="Main Navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div ref={logoRef} className="flex-shrink-0 flex items-center">
            <Link
              to="/"
              className="text-2xl font-bold transition-all duration-300 logo-title text-blue-600 dark:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md px-3 py-1"
              aria-label={t('app.title')}
              id="navbar-title"
            >
              {t('app.title')}
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div ref={navItemsRef} className="hidden md:flex md:items-center md:space-x-8">
            <Link
              to="/periodic-table"
              className={`relative px-2 py-2 font-medium text-sm transition-all duration-300 ${
                location.pathname === '/periodic-table'
                  ? 'text-blue-600 dark:text-blue-400 font-bold active'
                  : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
              } nav-link`}
              role="menuitem"
              aria-current={location.pathname === '/periodic-table' ? 'page' : undefined}
            >
              {t('nav.periodicTable')}
            </Link>
            <Link
              to="/quiz"
              className={`relative px-2 py-2 font-medium text-sm transition-all duration-300 ${
                location.pathname === '/quiz'
                  ? 'text-blue-600 dark:text-blue-400 font-bold active'
                  : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
              } nav-link`}
              role="menuitem"
              aria-current={location.pathname === '/quiz' ? 'page' : undefined}
            >
              {t('nav.quiz')}
            </Link>
            <Link
              to="/flashcards"
              className={`relative px-2 py-2 font-medium text-sm transition-all duration-300 ${
                location.pathname === '/flashcards'
                  ? 'text-blue-600 dark:text-blue-400 font-bold active'
                  : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
              } nav-link`}
              role="menuitem"
              aria-current={location.pathname === '/flashcards' ? 'page' : undefined}
            >
              {t('nav.flashcards')}
            </Link>
            {isAuthenticated && (
              <Link
                to="/profile"
                className={`relative px-2 py-2 font-medium text-sm transition-all duration-300 ${
                  location.pathname === '/profile'
                    ? 'text-blue-600 dark:text-blue-400 font-bold active'
                    : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
                } nav-link`}
                role="menuitem"
                aria-current={location.pathname === '/profile' ? 'page' : undefined}
              >
                {t('nav.profile')}
              </Link>
            )}
            <Link
              to="/visualizations"
              className={`relative px-2 py-2 font-medium text-sm transition-all duration-300 ${
                location.pathname === '/visualizations'
                  ? 'text-blue-600 dark:text-blue-400 font-bold active'
                  : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
              } nav-link`}
              role="menuitem"
              aria-current={location.pathname === '/visualizations' ? 'page' : undefined}
            >
              {t('nav.visualizations')}
            </Link>
          </div>

          {/* Action Buttons */}
          <div ref={actionsRef} className="hidden md:flex md:items-center md:space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full transition-all duration-300 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-yellow-300 hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:shadow-md glow-on-hover border border-gray-300 dark:border-gray-600"
              aria-label={darkMode ? t('accessibility.lightMode') : t('accessibility.darkMode')}
              id="theme-toggle-button"
            >
              {darkMode ? (
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
            </button>

            {/* Language Dropdown */}
            <div className="relative">
              <button
                onClick={toggleLanguageMenu}
                className="p-2 rounded-full transition-all duration-300 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:shadow-md glow-on-hover"
                aria-label={t('accessibility.selectLanguage')}
                aria-expanded={isLanguageMenuOpen}
                aria-haspopup="true"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                  />
                </svg>
              </button>
              {isLanguageMenuOpen && (
                <div
                  ref={languageMenuFocusTrap}
                  className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white dark:bg-gray-700 ring-1 ring-black ring-opacity-5 z-50 slide-down border border-gray-200 dark:border-gray-600"
                  role="menu"
                  aria-orientation="vertical"
                  aria-labelledby="language-menu-button"
                  onKeyDown={handleLanguageMenuKeyDown}
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className={`${
                        i18n.language === lang.code
                          ? 'bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-white font-medium'
                          : 'text-gray-700 dark:text-gray-200'
                      } block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-600 transition-all duration-300`}
                      role="menuitem"
                      tabIndex="0"
                      aria-current={i18n.language === lang.code ? 'true' : 'false'}
                    >
                      <span className="flex items-center">
                        {lang.name}
                        {i18n.language === lang.code && (
                          <svg className="ml-2 h-4 w-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auth Links */}
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 hover:shadow-md btn-hover-effect"
                  aria-current={location.pathname === '/profile' ? 'page' : undefined}
                >
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    {t('nav.profile')}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 hover:shadow-md btn-hover-effect"
                >
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V7.414l-5-5H3zm7 5a1 1 0 10-2 0v4.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 12.586V8z" clipRule="evenodd" />
                    </svg>
                    {t('nav.logout')}
                  </span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 text-white bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 hover:shadow-md btn-hover-effect border border-blue-400 dark:border-blue-500 shadow-sm"
                  style={{ textShadow: '0px 1px 2px rgba(0,0,0,0.2)' }}
                >
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 01-1 1h12a1 1 0 001-1V7.414l-5-5H3zM2 4a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V16a2 2 0 01-2 2H4a2 2 0 01-2-2V4z" clipRule="evenodd" />
                    </svg>
                    {t('nav.login')}
                  </span>
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-2 rounded-md text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                    </svg>
                    {t('nav.register')}
                  </span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md transition-all duration-300 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:shadow-md glow-on-hover"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? t('accessibility.closeMenu') : t('accessibility.openMenu')}
            >
              <span className="sr-only">{isMenuOpen ? t('accessibility.closeMenu') : t('accessibility.openMenu')}</span>
              {isMenuOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden bg-white dark:bg-gray-800 shadow-lg fade-in mobile-menu"
          ref={mobileMenuRef}
          onKeyDown={handleMobileMenuKeyDown}
        >
          <div className="px-3 pt-3 pb-4 space-y-2" role="menu" aria-orientation="vertical" aria-label="Navigation">
            <Link
              to="/periodic-table"
              className={`${
                location.pathname === '/periodic-table'
                  ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 border-l-4 border-blue-500'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-4 border-transparent'
              } block px-4 py-3 rounded-md text-base font-medium transition-all duration-300 transform hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-blue-500 scale-in stagger-item-1 shadow-sm hover:shadow-md`}
              role="menuitem"
              aria-current={location.pathname === '/periodic-table' ? 'page' : undefined}
            >
              <span className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                {t('nav.periodicTable')}
              </span>
            </Link>
            <Link
              to="/quiz"
              className={`${
                location.pathname === '/quiz'
                  ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 border-l-4 border-blue-500'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-4 border-transparent'
              } block px-4 py-3 rounded-md text-base font-medium transition-all duration-300 transform hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-blue-500 scale-in stagger-item-2 shadow-sm hover:shadow-md`}
              role="menuitem"
              aria-current={location.pathname === '/quiz' ? 'page' : undefined}
            >
              <span className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
                {t('nav.quiz')}
              </span>
            </Link>
            <Link
              to="/flashcards"
              className={`${
                location.pathname === '/flashcards'
                  ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 border-l-4 border-blue-500'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-4 border-transparent'
              } block px-4 py-3 rounded-md text-base font-medium transition-all duration-300 transform hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-blue-500 scale-in stagger-item-3 shadow-sm hover:shadow-md`}
              role="menuitem"
              aria-current={location.pathname === '/flashcards' ? 'page' : undefined}
            >
              <span className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M7 4a1 1 0 00-1 1v1h5v1H5a1 1 0 00-1 1v1h5v1H4a1 1 0 00-1 1v1h5v1H3a1 1 0 00-1 1v1h5a1 1 0 001-1v-1h5a1 1 0 001-1v-1h-5v-1h5a1 1 0 001-1v-1h-5V9h5a1 1 0 001-1V7h-5V6h5a1 1 0 001-1V4H7z" />
                </svg>
                {t('nav.flashcards')}
              </span>
            </Link>
            {isAuthenticated && (
              <Link
                to="/profile"
                className={`${
                  location.pathname === '/profile'
                    ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 border-l-4 border-blue-500'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-4 border-transparent'
                } block px-4 py-3 rounded-md text-base font-medium transition-all duration-300 transform hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-blue-500 scale-in stagger-item-4 shadow-sm hover:shadow-md`}
                role="menuitem"
                aria-current={location.pathname === '/profile' ? 'page' : undefined}
              >
                <span className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  {t('nav.profile')}
                </span>
              </Link>
            )}
            <Link
              to="/visualizations"
              className={`${
                location.pathname === '/visualizations'
                  ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 border-l-4 border-blue-500'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-4 border-transparent'
              } block px-4 py-3 rounded-md text-base font-medium transition-all duration-300 transform hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-blue-500 scale-in stagger-item-5 shadow-sm hover:shadow-md`}
              role="menuitem"
              aria-current={location.pathname === '/visualizations' ? 'page' : undefined}
            >
              <span className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                {t('nav.visualizations')}
              </span>
            </Link>
          </div>

          <div className="pt-4 pb-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-750 rounded-md mx-3 shadow-sm">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 dark:bg-blue-900 rounded-full p-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-300" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-gray-800 dark:text-gray-200">
                    {user ? user.username : t('nav.guest')}
                  </div>
                </div>
              </div>
              <div>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-full transition-all duration-300 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-yellow-300 hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:shadow-md border border-gray-300 dark:border-gray-600"
                  aria-label={darkMode ? t('accessibility.lightMode') : t('accessibility.darkMode')}
                  id="mobile-theme-toggle-button"
                >
                  {darkMode ? (
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                  ) : (
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2 px-3" role="menu" aria-orientation="vertical">
              {/* Language options */}
              <div className="px-3 py-2 text-base font-medium text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700" role="presentation">
                {t('profile.preferences.language')}:
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`${
                      i18n.language === lang.code
                        ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 border-blue-300 dark:border-blue-700'
                        : 'text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                    } flex items-center justify-center px-3 py-2 rounded-md text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 border shadow-sm`}
                    role="menuitem"
                    aria-current={i18n.language === lang.code ? 'true' : 'false'}
                  >
                    {lang.name}
                    {i18n.language === lang.code && (
                      <svg className="ml-2 h-4 w-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>

              {/* Auth links */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2">
                {user ? (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <Link
                      to="/profile"
                      className="flex items-center justify-center px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200 dark:border-gray-600 shadow-sm"
                      role="menuitem"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                      {t('nav.profile')}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-center px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200 dark:border-gray-600 shadow-sm"
                      role="menuitem"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V7.414l-5-5H3zm7 5a1 1 0 10-2 0v4.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 12.586V8z" clipRule="evenodd" />
                      </svg>
                      {t('nav.logout')}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <Link
                      to="/login"
                      className="flex items-center justify-center px-3 py-2 rounded-md text-base font-medium text-white bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-blue-400 dark:border-blue-500 shadow-sm"
                      role="menuitem"
                      style={{ textShadow: '0px 1px 2px rgba(0,0,0,0.2)' }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 01-1 1h12a1 1 0 001-1V7.414l-5-5H3zM2 4a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V16a2 2 0 01-2 2H4a2 2 0 01-2-2V4z" clipRule="evenodd" />
                      </svg>
                      {t('nav.login')}
                    </Link>
                    <Link
                      to="/register"
                      className="flex items-center justify-center px-3 py-2 rounded-md text-base font-medium text-white bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-md"
                      role="menuitem"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                      </svg>
                      {t('nav.register')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default AnimatedNavbar;
