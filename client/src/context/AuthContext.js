import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Set the base URL for all axios requests
axios.defaults.baseURL = 'http://localhost:5000';

export const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const checkLoggedIn = async () => {
      try {
        const token = localStorage.getItem('token');
        const rememberMe = localStorage.getItem('rememberMe');

        if (token) {
          // Set auth token header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

          // Get user data
          const res = await axios.get('/api/users/profile');
          setUser(res.data);

          // If remember me is not set, set a timeout to log out after inactivity
          if (!rememberMe) {
            // Set up auto logout after 30 minutes of inactivity
            const resetTimeout = () => {
              if (window.autoLogoutTimer) {
                clearTimeout(window.autoLogoutTimer);
              }

              window.autoLogoutTimer = setTimeout(() => {
                logout();
              }, 30 * 60 * 1000); // 30 minutes
            };

            // Reset timer on user activity
            ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
              document.addEventListener(event, resetTimeout);
            });

            // Initial setup
            resetTimeout();
          }
        }
      } catch (err) {
        // Clear token if invalid
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
      } finally {
        setLoading(false);
      }
    };

    checkLoggedIn();

    // Cleanup event listeners
    return () => {
      if (window.autoLogoutTimer) {
        clearTimeout(window.autoLogoutTimer);
      }

      ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
        document.removeEventListener(event, () => {});
      });
    };
  }, []);

  // Register user
  const register = async (userData) => {
    try {
      console.log('AuthContext: Starting registration process', userData);
      setLoading(true);
      setError(null);

      // Log the request details
      console.log('AuthContext: Sending POST request to /api/users/register with data:', {
        username: userData.username,
        email: userData.email,
        password: '********' // Don't log actual password
      });

      // Make sure we're using the correct URL
      const apiUrl = '/api/users/register';
      console.log('AuthContext: Full API URL:', axios.defaults.baseURL + apiUrl);

      // Add a timeout to the request
      const res = await axios.post(apiUrl, userData, {
        timeout: 10000, // 10 seconds timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('AuthContext: Registration response received:', res.data);

      // Check if we got a token in the response
      if (!res.data.token) {
        console.error('AuthContext: No token received in response');
        setError('Registration successful but no authentication token received');
        return false;
      }

      // Save token to local storage
      localStorage.setItem('token', res.data.token);
      console.log('AuthContext: Token saved to localStorage');

      // Set auth token header
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      console.log('AuthContext: Auth header set');

      setUser(res.data);
      console.log('AuthContext: User state updated');

      return true;
    } catch (err) {
      console.error('AuthContext: Registration error:', err);

      // More detailed error logging
      if (err.response) {
        console.error('AuthContext: Server responded with error:', {
          status: err.response.status,
          data: err.response.data
        });
        setError(err.response.data?.message || 'Registration failed');
      } else if (err.request) {
        console.error('AuthContext: No response received from server');
        setError('No response from server. Please check your internet connection.');

        // Check if the server is running
        try {
          const testResponse = await axios.get('/test', { timeout: 5000 });
          console.log('AuthContext: Server test response:', testResponse.data);
          setError('Server is running but registration request timed out. Please try again.');
        } catch (testErr) {
          console.error('AuthContext: Server test failed:', testErr);
          setError('Cannot connect to server. Please check if the server is running.');
        }
      } else {
        console.error('AuthContext: Error setting up request:', err.message);
        setError(`Error: ${err.message}`);
      }

      return false;
    } finally {
      setLoading(false);
      console.log('AuthContext: Registration process completed');
    }
  };

  // Login user
  const login = async (userData) => {
    try {
      setLoading(true);
      setError(null);

      console.log('Attempting to login with:', { email: userData.email, password: '********' });
      console.log('Using API URL:', axios.defaults.baseURL + '/api/users/login');

      const res = await axios.post('/api/users/login', userData, {
        timeout: 10000, // 10 seconds timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('Login response received:', res.data);

      // Check if we got a token in the response
      if (!res.data.token) {
        console.error('No token received in response');
        setError('Login successful but no authentication token received');
        return false;
      }

      // Save token to local storage
      localStorage.setItem('token', res.data.token);
      console.log('Token saved to localStorage');

      // Set auth token header
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      console.log('Auth header set');

      setUser(res.data);
      console.log('User state updated');

      return true;
    } catch (err) {
      console.error('Login error:', err);

      // More detailed error logging
      if (err.response) {
        console.error('Server responded with error:', {
          status: err.response.status,
          data: err.response.data
        });
        setError(err.response.data?.message || 'Invalid email or password');
      } else if (err.request) {
        console.error('No response received from server');
        setError('No response from server. Please check your internet connection.');
      } else {
        console.error('Error setting up request:', err.message);
        setError(`Error: ${err.message}`);
      }

      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = () => {
    // Remove token from local storage
    localStorage.removeItem('token');

    // Remove auth header
    delete axios.defaults.headers.common['Authorization'];

    setUser(null);
  };

  // Update user preferences
  const updatePreferences = async (preferences) => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.put('/api/users/preferences', preferences);

      setUser({
        ...user,
        preferences: res.data.preferences
      });

      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update preferences');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.put('/api/users/profile', profileData);

      setUser({
        ...user,
        profile: res.data.profile
      });

      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Update user avatar with URL
  const updateAvatar = async (avatarUrl) => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.put('/api/users/avatar', { avatar: avatarUrl });

      setUser({
        ...user,
        profile: {
          ...user.profile,
          avatar: res.data.profile.avatar
        }
      });

      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update avatar');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Upload avatar image file
  const uploadAvatarFile = async (file) => {
    try {
      setLoading(true);
      setError(null);

      console.log('Uploading avatar file:', file.name, file.type, file.size);

      // Create form data
      const formData = new FormData();
      formData.append('avatar', file);

      // Set headers for multipart/form-data
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      };

      console.log('Sending avatar upload request');
      const res = await axios.post('/api/users/avatar/upload', formData, config);
      console.log('Avatar upload response:', res.data);

      // Update the user state with the new avatar URL
      const updatedUser = {
        ...user,
        profile: {
          ...user.profile,
          avatar: res.data.profile.avatar
        }
      };

      console.log('Updating user state with new avatar:', updatedUser.profile.avatar);
      setUser(updatedUser);

      // Force a refresh of the avatar by creating a cache-busting URL
      const cacheBuster = `?t=${new Date().getTime()}`;
      const avatarWithCacheBuster = `${res.data.profile.avatar}${cacheBuster}`;
      console.log('Avatar URL with cache buster:', avatarWithCacheBuster);

      // Return the avatar URL with cache buster
      return avatarWithCacheBuster;
    } catch (err) {
      console.error('Avatar upload error:', err);
      if (err.response) {
        console.error('Server response:', err.response.data);
      }
      setError(err.response?.data?.message || 'Failed to upload avatar');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Request password reset
  const requestPasswordReset = async (email) => {
    try {
      setLoading(true);
      setError(null);

      await axios.post('/api/users/forgot-password', { email });
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request password reset');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Reset password with token
  const resetPassword = async (token, newPassword) => {
    try {
      setLoading(true);
      setError(null);

      await axios.post('/api/users/reset-password', { token, password: newPassword });
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        register,
        login,
        logout,
        updatePreferences,
        updateProfile,
        updateAvatar,
        uploadAvatarFile,
        requestPasswordReset,
        resetPassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
