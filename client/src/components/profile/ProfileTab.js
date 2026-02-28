import React, { useState, useRef, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { FiUpload, FiLink, FiUser, FiCheck, FiCamera } from 'react-icons/fi';

const ProfileTab = memo(({
  firstName,
  setFirstName,
  lastName,
  setLastName,
  bio,
  setBio,
  education,
  setEducation,
  avatar,
  setAvatar,
  avatarFile,
  setAvatarFile,
  avatarInputMode,
  setAvatarInputMode,
  handleUpdateAvatar,
  handleSaveProfile,
  loading,
  dragActive,
  setDragActive,
  handleDrag,
  handleDrop,
  handleFileChange,
  triggerFileInput,
  fileInputRef
}) => {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl bg-white dark:bg-gray-800 p-6 shadow-md">
      <h2 className="text-xl font-semibold mb-6 flex items-center">
        <FiUser className="mr-2 text-blue-500" />
        {t('profile.personalInfo.title')}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label htmlFor="firstName" className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
            {t('profile.personalInfo.firstName')}
          </label>
          <input
            type="text"
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
            placeholder="Enter your first name"
          />
        </div>

        <div>
          <label htmlFor="lastName" className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
            {t('profile.personalInfo.lastName')}
          </label>
          <input
            type="text"
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
            placeholder="Enter your last name"
          />
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor="bio" className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
          {t('profile.personalInfo.bio')}
        </label>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows="4"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
          placeholder="Tell us about yourself"
        ></textarea>
      </div>

      <div className="mb-6">
        <label htmlFor="education" className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
          {t('profile.personalInfo.education')}
        </label>
        <input
          type="text"
          id="education"
          value={education}
          onChange={(e) => setEducation(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
          placeholder="Your education background"
        />
      </div>

      <div className="mb-8">
        <label className="block text-gray-700 dark:text-gray-300 mb-3 font-medium">
          {t('profile.personalInfo.avatar')}
        </label>

        {/* Avatar Input Mode Tabs */}
        <div className="flex mb-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setAvatarInputMode('url')}
            className={`flex items-center px-4 py-2 ${
              avatarInputMode === 'url'
                ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400 dark:border-blue-400 font-medium'
                : 'text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400'
            }`}
          >
            <FiLink className="mr-2" />
            URL
          </button>
          <button
            onClick={() => setAvatarInputMode('file')}
            className={`flex items-center px-4 py-2 ${
              avatarInputMode === 'file'
                ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400 dark:border-blue-400 font-medium'
                : 'text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400'
            }`}
          >
            <FiUpload className="mr-2" />
            Upload
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Avatar Preview */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-500 dark:border-blue-400 mb-2">
              <img
                src={avatar ? `${avatar}?t=${new Date().getTime()}` : 'https://via.placeholder.com/150?text=User'}
                alt="Avatar preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.log('Avatar preview error, falling back to placeholder');
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/150?text=User';
                }}
                key={`preview-${new Date().getTime()}`} // Add key with timestamp to force re-render
              />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Preview</span>
          </div>

          {/* Input Area */}
          <div className="md:col-span-2">
            {/* URL Input */}
            {avatarInputMode === 'url' && (
              <div className="flex flex-col space-y-4">
                <input
                  type="text"
                  id="avatar"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="Enter avatar URL"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
                />
                <button
                  onClick={handleUpdateAvatar}
                  disabled={loading}
                  className="px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-50 flex items-center justify-center"
                >
                  {loading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {t('common.loading')}
                    </span>
                  ) : (
                    <span className="flex items-center">
                      <FiCheck className="mr-2" />
                      {t('profile.personalInfo.updateAvatar')}
                    </span>
                  )}
                </button>
              </div>
            )}

            {/* File Upload */}
            {avatarInputMode === 'file' && (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                <div
                  className={`border-2 border-dashed rounded-lg p-6 mb-4 text-center cursor-pointer transition-colors
                    ${dragActive
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500'}`}
                  onClick={triggerFileInput}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <FiUpload className="mx-auto text-3xl mb-2 text-blue-500" />
                  <p className="text-gray-700 dark:text-gray-300">
                    {t('profile.personalInfo.dragDropHint')}
                  </p>
                  {avatarFile && (
                    <p className="mt-2 text-sm text-blue-600 dark:text-blue-400 font-medium">
                      {avatarFile.name} ({Math.round(avatarFile.size / 1024)} KB)
                    </p>
                  )}
                </div>
                <button
                  onClick={handleUpdateAvatar}
                  disabled={loading || !avatarFile}
                  className="w-full px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-50 flex items-center justify-center"
                >
                  {loading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {t('common.loading')}
                    </span>
                  ) : (
                    <span className="flex items-center">
                      <FiUpload className="mr-2" />
                      {t('profile.personalInfo.upload')}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleSaveProfile}
        disabled={loading}
        className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-50 flex items-center justify-center"
      >
        {loading ? (
          <span className="flex items-center">
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {t('common.loading')}
          </span>
        ) : (
          <span className="flex items-center">
            <FiCheck className="mr-2" />
            {t('profile.personalInfo.save')}
          </span>
        )}
      </button>
    </div>
  );
});

export default ProfileTab;
