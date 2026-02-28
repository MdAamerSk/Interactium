import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { pageEnterAnimation, staggeredCardsAnimation } from '../animations/transitions';
import { hoverAnimation, resetHoverAnimation, buttonClickAnimation } from '../animations/microInteractions';
import { useReducedMotionPreference } from '../animations/motionPreferences';

const Home = () => {
  const { t } = useTranslation();
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const pageRef = useRef(null);
  const ctaButtonRef = useRef(null);
  const prefersReducedMotion = useReducedMotionPreference();

  // Handle CTA button click animation
  const handleCtaButtonClick = (e) => {
    if (!prefersReducedMotion) {
      buttonClickAnimation(ctaButtonRef.current);
    }
  };

  // Handle feature card hover animations
  const handleFeatureHover = (e) => {
    if (prefersReducedMotion) return;

    const card = e.currentTarget;
    hoverAnimation(card, {
      scale: 1.05,
      y: -5,
      duration: 0.3,
      shadowDepth: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
    });
  };

  // Handle feature card hover out
  const handleFeatureHoverOut = (e) => {
    if (prefersReducedMotion) return;

    const card = e.currentTarget;
    resetHoverAnimation(card);
  };

  useEffect(() => {
    let observer = null;

    // Page enter animation using our utility
    if (!prefersReducedMotion) {
      // Hero section animation
      pageEnterAnimation(heroRef, {
        duration: 0.8,
        stagger: 0.2,
        from: { y: 30, opacity: 0 },
        to: { y: 0, opacity: 1 },
        ease: 'power3.out'
      });

      // Features section animation with scroll trigger
      if (featuresRef.current) {
        const featureItems = featuresRef.current.querySelectorAll('.feature-item');

        // Create a scroll observer for features section
        observer = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting) {
            staggeredCardsAnimation('.feature-item', {
              duration: 0.6,
              stagger: 0.15,
              from: { y: 30, opacity: 0, scale: 0.95 },
              to: { y: 0, opacity: 1, scale: 1 },
              ease: 'power3.out'
            });
            observer.disconnect();
          }
        }, { threshold: 0.1 });

        observer.observe(featuresRef.current);
      }
    }

    return () => {
      // Clean up observer
      if (observer) {
        observer.disconnect();
      }

      // Clean up animations
      try {
        if (window.gsap) {
          window.gsap.killTweensOf('.feature-item');
          // Store ref value to avoid stale closure
          const heroElement = heroRef.current;
          if (heroElement) {
            window.gsap.killTweensOf(heroElement);
          }
        }
      } catch (error) {
        console.warn('Home animation cleanup error:', error);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <div className="flex flex-col min-h-screen" ref={pageRef}>
      {/* Hero Section - Updated to work with transparent navbar */}
      <section
        ref={heroRef}
        className="relative bg-gradient-to-r from-blue-500 to-purple-600 text-white pt-32 pb-20"
        aria-labelledby="hero-heading"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h1
              id="hero-heading"
              className="text-4xl md:text-5xl font-extrabold tracking-tight"
            >
              {t('home.hero.title')}
            </h1>
            <p className="mt-4 text-xl max-w-3xl mx-auto">
              {t('home.hero.subtitle')}
            </p>
            <div className="mt-8">
              <Link
                ref={ctaButtonRef}
                to="/periodic-table"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-blue-700 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300"
                onClick={handleCtaButtonClick}
                aria-label={t('home.hero.cta')}
              >
                {t('home.hero.cta')}
                <svg
                  className="ml-2 -mr-1 w-5 h-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Background elements - decorative only */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white opacity-10 rounded-full"></div>
          <div className="absolute top-20 right-20 w-60 h-60 bg-white opacity-5 rounded-full"></div>
          <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-white opacity-5 rounded-full"></div>
        </div>
      </section>

      {/* Features Section */}
      <section
        ref={featuresRef}
        className="py-16 bg-gray-50 dark:bg-gray-800"
        aria-labelledby="features-heading"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2
              id="features-heading"
              className="text-3xl font-extrabold text-gray-900 dark:text-white"
            >
              {t('home.features.title')}
            </h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Interactive Periodic Table */}
            <div
              className="feature-item bg-white dark:bg-gray-700 rounded-lg shadow-md p-6 transition-all duration-300"
              onMouseEnter={handleFeatureHover}
              onMouseLeave={handleFeatureHoverOut}
              onFocus={handleFeatureHover}
              onBlur={handleFeatureHoverOut}
              tabIndex="0"
            >
              <div className="h-12 w-12 rounded-md bg-blue-500 text-white flex items-center justify-center mb-4" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                {t('home.features.interactive.title')}
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                {t('home.features.interactive.description')}
              </p>
              <div className="mt-4">
                <Link
                  to="/periodic-table"
                  className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 font-medium focus:outline-none focus:underline"
                  aria-label={`${t('home.hero.cta')} ${t('home.features.interactive.title')}`}
                >
                  {t('home.hero.cta')} &rarr;
                </Link>
              </div>
            </div>

            {/* Quiz Mode */}
            <div
              className="feature-item bg-white dark:bg-gray-700 rounded-lg shadow-md p-6 transition-all duration-300"
              onMouseEnter={handleFeatureHover}
              onMouseLeave={handleFeatureHoverOut}
              onFocus={handleFeatureHover}
              onBlur={handleFeatureHoverOut}
              tabIndex="0"
            >
              <div className="h-12 w-12 rounded-md bg-green-500 text-white flex items-center justify-center mb-4" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                {t('home.features.quiz.title')}
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                {t('home.features.quiz.description')}
              </p>
              <div className="mt-4">
                <Link
                  to="/quiz"
                  className="text-green-500 hover:text-green-600 dark:text-green-400 dark:hover:text-green-300 font-medium focus:outline-none focus:underline"
                  aria-label={`${t('home.hero.cta')} ${t('home.features.quiz.title')}`}
                >
                  {t('home.hero.cta')} &rarr;
                </Link>
              </div>
            </div>

            {/* Flashcard Learning */}
            <div
              className="feature-item bg-white dark:bg-gray-700 rounded-lg shadow-md p-6 transition-all duration-300"
              onMouseEnter={handleFeatureHover}
              onMouseLeave={handleFeatureHoverOut}
              onFocus={handleFeatureHover}
              onBlur={handleFeatureHoverOut}
              tabIndex="0"
            >
              <div className="h-12 w-12 rounded-md bg-yellow-500 text-white flex items-center justify-center mb-4" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                {t('home.features.flashcards.title')}
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                {t('home.features.flashcards.description')}
              </p>
              <div className="mt-4">
                <Link
                  to="/flashcards"
                  className="text-yellow-500 hover:text-yellow-600 dark:text-yellow-400 dark:hover:text-yellow-300 font-medium focus:outline-none focus:underline"
                  aria-label={`${t('home.hero.cta')} ${t('home.features.flashcards.title')}`}
                >
                  {t('home.hero.cta')} &rarr;
                </Link>
              </div>
            </div>

            {/* Data Visualizations */}
            <div
              className="feature-item bg-white dark:bg-gray-700 rounded-lg shadow-md p-6 transition-all duration-300"
              onMouseEnter={handleFeatureHover}
              onMouseLeave={handleFeatureHoverOut}
              onFocus={handleFeatureHover}
              onBlur={handleFeatureHoverOut}
              tabIndex="0"
            >
              <div className="h-12 w-12 rounded-md bg-purple-500 text-white flex items-center justify-center mb-4" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                {t('home.features.visualizations.title')}
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                {t('home.features.visualizations.description')}
              </p>
              <div className="mt-4">
                <Link
                  to="/visualizations"
                  className="text-purple-500 hover:text-purple-600 dark:text-purple-400 dark:hover:text-purple-300 font-medium focus:outline-none focus:underline"
                  aria-label={`${t('home.hero.cta')} ${t('home.features.visualizations.title')}`}
                >
                  {t('home.hero.cta')} &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
