import React, { useState, useEffect, useRef, useCallback, memo, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import gsap from 'gsap';
import { Tab } from '@headlessui/react';
import { FiUpload, FiLink, FiUser, FiSettings, FiClock, FiCheck, FiX, FiCamera, FiArrowRight, FiPlay } from 'react-icons/fi';

// Lazy load tab components for better performance
const ProfileTab = lazy(() => import('../components/profile/ProfileTab'));
const PreferencesTab = lazy(() => import('../components/profile/PreferencesTab'));
const HistoryTab = lazy(() => import('../components/profile/HistoryTab'));

const Profile = () => {
  const { t, i18n } = useTranslation();
  const { user, updatePreferences, updateProfile, updateAvatar, uploadAvatarFile } = useAuth();

  // Preferences state
  const [theme, setTheme] = useState('light');
  const [language, setLanguage] = useState('en');

  // Profile state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarInputMode, setAvatarInputMode] = useState('url'); // 'url' or 'file'

  // UI state
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success'); // 'success' or 'error'
  const [activeTab, setActiveTab] = useState(0);
  const pageRef = useRef(null);
  const fileInputRef = useRef(null);
  const [showMessage, setShowMessage] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    // Load user preferences
    if (user && user.preferences) {
      setTheme(user.preferences.theme || 'light');
      setLanguage(user.preferences.language || 'en');
    }

    // Load user profile
    if (user && user.profile) {
      setFirstName(user.profile.firstName || '');
      setLastName(user.profile.lastName || '');
      setBio(user.profile.bio || '');
      setEducation(user.profile.education || '');
      setAvatar(user.profile.avatar || '');
    }
  }, [user]);

  useEffect(() => {
    // Animate the page when it loads
    if (pageRef.current) {
      gsap.fromTo(
        pageRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
    }
  }, []);

  // Show message with auto-hide
  const showMessageWithTimeout = useCallback((msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setShowMessage(true);

    // Auto-hide message after 3 seconds
    setTimeout(() => {
      setShowMessage(false);
    }, 3000);
  }, []);

  const handleSavePreferences = async () => {
    setLoading(true);
    setShowMessage(false);

    try {
      await updatePreferences({ theme, language });
      i18n.changeLanguage(language);
      showMessageWithTimeout(t('profile.preferences.preferencesUpdated'));
    } catch (error) {
      showMessageWithTimeout(`Error: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setShowMessage(false);

    try {
      await updateProfile({
        firstName,
        lastName,
        bio,
        education
      });
      showMessageWithTimeout(t('profile.personalInfo.profileUpdated'));
    } catch (error) {
      showMessageWithTimeout(`Error: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAvatar = async () => {
    if (avatarInputMode === 'url') {
      if (!avatar) {
        showMessageWithTimeout('Please enter an avatar URL', 'error');
        return;
      }

      setLoading(true);
      setShowMessage(false);

      try {
        await updateAvatar(avatar);
        showMessageWithTimeout(t('profile.personalInfo.avatarUpdated'));
      } catch (error) {
        showMessageWithTimeout(`Error: ${error.message}`, 'error');
      } finally {
        setLoading(false);
      }
    } else {
      if (!avatarFile) {
        showMessageWithTimeout('Please select an image file', 'error');
        return;
      }

      setLoading(true);
      setShowMessage(false);

      try {
        console.log('Starting avatar file upload');
        const newAvatarUrl = await uploadAvatarFile(avatarFile);
        console.log('Avatar file upload completed, new URL:', newAvatarUrl);

        if (newAvatarUrl) {
          // Update the avatar in the local state
          setAvatar(newAvatarUrl);
          setAvatarFile(null);
          showMessageWithTimeout(t('profile.personalInfo.avatarUpdated'));

          // Force a refresh of the avatar images
          const avatarImages = document.querySelectorAll('img[alt="User avatar"], img[alt="Avatar preview"]');
          avatarImages.forEach(img => {
            img.src = newAvatarUrl;
          });
        } else {
          showMessageWithTimeout('Failed to upload avatar', 'error');
        }
      } catch (error) {
        console.error('Error in handleUpdateAvatar:', error);
        showMessageWithTimeout(`Error: ${error.message}`, 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle drag and drop for avatar upload
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setAvatarFile(file);
        setAvatar(URL.createObjectURL(file));
        setAvatarInputMode('file');
      } else {
        showMessageWithTimeout('Please upload an image file', 'error');
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      // Create a preview URL
      setAvatar(URL.createObjectURL(file));
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  if (!user) {
    return <LoadingSpinner />;
  }

  return (
    <div ref={pageRef} className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8">{t('profile.title')}</h1>

      <div className="max-w-4xl mx-auto">
        {/* Animated notification message */}
        {showMessage && (
          <div
            className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center space-x-3 transition-all duration-300 transform ${
              messageType === 'error'
                ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-100'
                : 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-100'
            }`}
          >
            <span className="text-xl">
              {messageType === 'error' ? <FiX /> : <FiCheck />}
            </span>
            <span>{message}</span>
          </div>
        )}

        {/* User info card at the top */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6 flex flex-col md:flex-row items-center">
          <div className="relative mb-4 md:mb-0 md:mr-6">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-blue-500 dark:border-blue-400">
              <img
                src={avatar ? `${avatar}?t=${new Date().getTime()}` : 'https://via.placeholder.com/150?text=User'}
                alt="User avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.log('Avatar image error, falling back to placeholder');
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/150?text=User';
                }}
                key={`avatar-${new Date().getTime()}`} // Add key with timestamp to force re-render
              />
            </div>
            <button
              onClick={() => setActiveTab(0)}
              className="absolute bottom-0 right-0 bg-blue-500 text-white p-1 rounded-full hover:bg-blue-600 transition-colors"
              title={t('profile.personalInfo.avatar')}
            >
              <FiCamera size={16} />
            </button>
          </div>
          <div className="text-center md:text-left flex-1">
            <h2 className="text-2xl font-bold">
              {user.username}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              {firstName && lastName
                ? `${firstName} ${lastName}`
                : t('profile.personalInfo.title')}
            </p>
          </div>
        </div>

        <Tab.Group onChange={setActiveTab}>
          <Tab.List className="flex rounded-xl bg-blue-900/20 p-1 mb-6">
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-3 text-sm font-medium leading-5 flex items-center justify-center
                ${selected
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-blue-700 hover:bg-blue-600/[0.12] hover:text-blue-800 dark:text-blue-100 dark:hover:text-white'
                }`
              }
            >
              <FiUser className="mr-2" />
              {t('profile.tabs.profile')}
            </Tab>
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-3 text-sm font-medium leading-5 flex items-center justify-center
                ${selected
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-blue-700 hover:bg-blue-600/[0.12] hover:text-blue-800 dark:text-blue-100 dark:hover:text-white'
                }`
              }
            >
              <FiSettings className="mr-2" />
              {t('profile.tabs.preferences')}
            </Tab>
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-3 text-sm font-medium leading-5 flex items-center justify-center
                ${selected
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-blue-700 hover:bg-blue-600/[0.12] hover:text-blue-800 dark:text-blue-100 dark:hover:text-white'
                }`
              }
            >
              <FiClock className="mr-2" />
              {t('profile.tabs.history')}
            </Tab>
          </Tab.List>

          <Tab.Panels className="mt-2">
            {/* Profile Tab */}
            <Tab.Panel>
              <Suspense fallback={
                <div className="flex justify-center items-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md">
                  <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="ml-2 text-gray-600 dark:text-gray-400">{t('common.loading')}</span>
                </div>
              }>
                <ProfileTab
                  firstName={firstName}
                  setFirstName={setFirstName}
                  lastName={lastName}
                  setLastName={setLastName}
                  bio={bio}
                  setBio={setBio}
                  education={education}
                  setEducation={setEducation}
                  avatar={avatar}
                  setAvatar={setAvatar}
                  avatarFile={avatarFile}
                  setAvatarFile={setAvatarFile}
                  avatarInputMode={avatarInputMode}
                  setAvatarInputMode={setAvatarInputMode}
                  handleUpdateAvatar={handleUpdateAvatar}
                  handleSaveProfile={handleSaveProfile}
                  loading={loading}
                  dragActive={dragActive}
                  setDragActive={setDragActive}
                  handleDrag={handleDrag}
                  handleDrop={handleDrop}
                  handleFileChange={handleFileChange}
                  triggerFileInput={triggerFileInput}
                  fileInputRef={fileInputRef}
                />
              </Suspense>
            </Tab.Panel>

            {/* Preferences Tab */}
            <Tab.Panel>
              <Suspense fallback={
                <div className="flex justify-center items-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md">
                  <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="ml-2 text-gray-600 dark:text-gray-400">{t('common.loading')}</span>
                </div>
              }>
                <PreferencesTab
                  theme={theme}
                  setTheme={setTheme}
                  language={language}
                  setLanguage={setLanguage}
                  handleSavePreferences={handleSavePreferences}
                  loading={loading}
                />
              </Suspense>
            </Tab.Panel>

            {/* Quiz History Tab */}
            <Tab.Panel>
              <Suspense fallback={
                <div className="flex justify-center items-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md">
                  <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="ml-2 text-gray-600 dark:text-gray-400">{t('common.loading')}</span>
                </div>
              }>
                <HistoryTab user={user} />
              </Suspense>
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default Profile;
