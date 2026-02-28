import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getElements } from '../api/elementService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AtomicRadiusChart from '../components/visualizations/AtomicRadiusChart';
import ElectronegativityChart from '../components/visualizations/ElectronegativityChart';
import ElementTypeDistribution from '../components/visualizations/ElementTypeDistribution';
import gsap from 'gsap';
import { pageEnterAnimation } from '../animations/transitions';
import { useReducedMotionPreference } from '../animations/motionPreferences';
import { useAnnounce } from '../hooks/useA11y';

const DataVisualization = () => {
  const { t } = useTranslation();
  const [elements, setElements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('atomicRadius');

  // Refs for animations
  const pageRef = useRef(null);
  const contentRef = useRef(null);
  const tabsRef = useRef(null);

  // Accessibility hooks
  const prefersReducedMotion = useReducedMotionPreference();
  const announce = useAnnounce();

  useEffect(() => {
    const fetchElements = async () => {
      try {
        setLoading(true);
        // Announce loading to screen readers
        announce(t('visualizations.accessibility.dataLoading'), 'polite');

        const data = await getElements();
        setElements(data);
        setLoading(false);

        // Announce success to screen readers
        announce(t('visualizations.accessibility.dataLoaded'), 'polite');
      } catch (err) {
        console.error("Error fetching elements:", err);
        setError(err.message);
        setLoading(false);

        // Announce error to screen readers
        announce(t('visualizations.accessibility.dataError'), 'assertive');
      }
    };

    fetchElements();
  }, [t, announce]);

  useEffect(() => {
    // Animate the page when it loads
    if (pageRef.current && !prefersReducedMotion) {
      // Use our page enter animation utility
      pageEnterAnimation(pageRef, {
        duration: 0.6,
        stagger: 0.1,
        from: { y: 20, opacity: 0 },
        to: { y: 0, opacity: 1 },
        ease: 'power3.out'
      });
    }
  }, [prefersReducedMotion]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);

    // Announce tab change to screen readers
    announce(t(`visualizations.accessibility.tabChanged`, { tab: t(`visualizations.${tab}`) }), 'polite');

    // Animate tab content change if not reduced motion
    if (!prefersReducedMotion && contentRef.current) {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
      );
    }
  };

  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64" role="status" aria-live="polite">
          <LoadingSpinner />
          <p className="ml-2">{t('visualizations.loading')}</p>
          <span className="sr-only">{t('common.loading')}</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-red-500 text-center p-4" role="alert" aria-live="assertive">
          <p>Error: {error}</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'atomicRadius':
        return (
          <div aria-label={t('visualizations.accessibility.chartDescription', {
            chart: t('visualizations.atomicRadius')
          })}>
            <AtomicRadiusChart elements={elements} />
          </div>
        );
      case 'electronegativity':
        return (
          <div aria-label={t('visualizations.accessibility.chartDescription', {
            chart: t('visualizations.electronegativity')
          })}>
            <ElectronegativityChart elements={elements} />
          </div>
        );
      case 'elementTypes':
        return (
          <div aria-label={t('visualizations.accessibility.chartDescription', {
            chart: t('visualizations.elementTypes')
          })}>
            <ElementTypeDistribution elements={elements} />
          </div>
        );
      default:
        return <AtomicRadiusChart elements={elements} />;
    }
  };

  return (
    <div ref={pageRef} className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8" id="visualizations-title">{t('visualizations.title')}</h1>

      {/* Tabs */}
      <div className="mb-6" ref={tabsRef}>
        <div className="flex flex-wrap border-b border-gray-200 dark:border-gray-700" role="tablist" aria-label="Data visualization options">
          <button
            className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
              activeTab === 'atomicRadius'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
            onClick={() => handleTabChange('atomicRadius')}
            role="tab"
            id="tab-atomicRadius"
            aria-controls="panel-atomicRadius"
            aria-selected={activeTab === 'atomicRadius'}
            tabIndex={activeTab === 'atomicRadius' ? 0 : -1}
          >
            {t('visualizations.atomicRadius')}
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
              activeTab === 'electronegativity'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
            onClick={() => handleTabChange('electronegativity')}
            role="tab"
            id="tab-electronegativity"
            aria-controls="panel-electronegativity"
            aria-selected={activeTab === 'electronegativity'}
            tabIndex={activeTab === 'electronegativity' ? 0 : -1}
          >
            {t('visualizations.electronegativity')}
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
              activeTab === 'elementTypes'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
            onClick={() => handleTabChange('elementTypes')}
            role="tab"
            id="tab-elementTypes"
            aria-controls="panel-elementTypes"
            aria-selected={activeTab === 'elementTypes'}
            tabIndex={activeTab === 'elementTypes' ? 0 : -1}
          >
            {t('visualizations.elementTypes')}
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"
        ref={contentRef}
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
      >
        {renderTabContent()}
      </div>
    </div>
  );
};

export default DataVisualization;
