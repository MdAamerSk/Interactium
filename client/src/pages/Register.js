import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import gsap from 'gsap';

const Register = () => {
  const { t } = useTranslation();
  const { register } = React.useContext(AuthContext);
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    // Animate the form when it loads
    if (formRef.current) {
      gsap.fromTo(
        formRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
    }
  }, []);

  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [termsError, setTermsError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Check password strength
  const checkPasswordStrength = (password) => {
    let strength = 0;

    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    setPasswordStrength(strength);
    return strength;
  };

  // Update password strength when password changes
  useEffect(() => {
    if (password) {
      checkPasswordStrength(password);
    } else {
      setPasswordStrength(0);
    }
  }, [password]);

  const validateForm = () => {
    let isValid = true;

    // Reset errors
    setUsernameError('');
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');
    setTermsError('');

    // Validate username
    if (!username) {
      setUsernameError(t('auth.validation.usernameRequired'));
      isValid = false;
    } else if (username.length < 3) {
      setUsernameError(t('auth.validation.usernameTooShort'));
      isValid = false;
    }

    // Validate email
    if (!email) {
      setEmailError(t('auth.validation.emailRequired'));
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError(t('auth.validation.emailInvalid'));
      isValid = false;
    }

    // Validate password
    if (!password) {
      setPasswordError(t('auth.validation.passwordRequired'));
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError(t('auth.validation.passwordTooShort'));
      isValid = false;
    }
    // Removed the password strength check to make registration easier
    // We'll just warn about weak passwords but still allow registration

    // Validate confirm password
    if (!confirmPassword) {
      setConfirmPasswordError(t('auth.validation.confirmPasswordRequired'));
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError(t('auth.validation.passwordsDoNotMatch'));
      isValid = false;
    }

    // Validate terms acceptance
    if (!acceptTerms) {
      setTermsError(t('auth.validation.termsRequired'));
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    console.log('Register form submitted');

    // Show API log for debugging
    const logElement = document.getElementById('api-log');
    if (logElement) {
      logElement.textContent = 'Processing registration...';
      logElement.style.backgroundColor = 'rgba(0, 0, 255, 0.7)';
      logElement.style.display = 'block';
    }

    // Log form data for debugging
    console.log('Form data before validation:', {
      username,
      email,
      password: password ? '********' : undefined,
      confirmPassword: confirmPassword ? '********' : undefined,
      acceptTerms,
      passwordStrength
    });

    // Validate form
    const isValid = validateForm();
    console.log('Form validation result:', isValid);

    if (!isValid) {
      console.log('Form validation failed with errors:', {
        usernameError,
        emailError,
        passwordError,
        confirmPasswordError,
        termsError
      });

      if (logElement) {
        logElement.textContent = 'Form validation failed';
        logElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
      }
      return;
    }

    setLoading(true);
    console.log('Setting loading state to true');

    try {
      // Pass user data as an object
      const userData = {
        username,
        email,
        password
      };

      console.log('Sending registration data to server:', {
        username: userData.username,
        email: userData.email,
        password: '********' // Don't log actual password
      });

      // Call the register function from AuthContext
      console.log('Calling register function from AuthContext');
      const success = await register(userData);
      console.log('Registration result received:', success);

      if (success) {
        console.log('Registration successful, navigating to login page');
        if (logElement) {
          logElement.textContent = 'Registration successful! Redirecting to login...';
          logElement.style.backgroundColor = 'rgba(0, 255, 0, 0.7)';
        }
        // Add a small delay before navigation to show the success message
        setTimeout(() => {
          console.log('Navigating to login page');
          navigate('/login');
        }, 1500);
      } else {
        console.log('Registration failed but no exception was thrown');
        setError('Registration failed. Please try again.');
        if (logElement) {
          logElement.textContent = 'Registration failed. Please try again.';
          logElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
        }
      }
    } catch (err) {
      console.error('Registration error caught in try/catch:', err);
      setError(err.message || 'Failed to register');
      if (logElement) {
        logElement.textContent = `Registration error: ${err.message || 'Failed to register'}`;
        logElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
      }
    } finally {
      setLoading(false);
      console.log('Setting loading state to false');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">{t('auth.register.title')}</h1>

        <form ref={formRef} onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-100 rounded">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="username" className="block text-gray-700 dark:text-gray-300 mb-2">
              {t('auth.register.username')}
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`w-full px-3 py-2 border ${usernameError ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white`}
            />
            {usernameError && (
              <p className="mt-1 text-sm text-red-500">{usernameError}</p>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 dark:text-gray-300 mb-2">
              {t('auth.register.email')}
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-3 py-2 border ${emailError ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white`}
            />
            {emailError && (
              <p className="mt-1 text-sm text-red-500">{emailError}</p>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="block text-gray-700 dark:text-gray-300 mb-2">
              {t('auth.register.password')}
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-3 py-2 border ${passwordError ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white`}
            />
            {password && (
              <div className="mt-2">
                <div className="flex items-center">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full ${
                        passwordStrength === 0 ? 'bg-gray-300' :
                        passwordStrength === 1 ? 'bg-red-500' :
                        passwordStrength === 2 ? 'bg-orange-500' :
                        passwordStrength === 3 ? 'bg-yellow-500' :
                        passwordStrength === 4 ? 'bg-green-300' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${passwordStrength * 20}%` }}
                    ></div>
                  </div>
                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                    {passwordStrength === 0 ? t('auth.register.passwordStrength.none') :
                     passwordStrength === 1 ? t('auth.register.passwordStrength.veryWeak') :
                     passwordStrength === 2 ? t('auth.register.passwordStrength.weak') :
                     passwordStrength === 3 ? t('auth.register.passwordStrength.medium') :
                     passwordStrength === 4 ? t('auth.register.passwordStrength.strong') :
                     t('auth.register.passwordStrength.veryStrong')}
                  </span>
                </div>
              </div>
            )}
            {passwordError && (
              <p className="mt-1 text-sm text-red-500">{passwordError}</p>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="confirmPassword" className="block text-gray-700 dark:text-gray-300 mb-2">
              {t('auth.register.confirmPassword')}
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full px-3 py-2 border ${confirmPasswordError ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white`}
            />
            {confirmPasswordError && (
              <p className="mt-1 text-sm text-red-500">{confirmPasswordError}</p>
            )}
          </div>

          <div className="mb-6">
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  id="terms"
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 rounded"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="terms" className="text-gray-700 dark:text-gray-300">
                  {t('auth.register.acceptTerms')}{' '}
                  <Link to="/terms" className="text-blue-500 hover:text-blue-600">
                    {t('auth.register.termsLink')}
                  </Link>
                </label>
                {termsError && (
                  <p className="mt-1 text-sm text-red-500">{termsError}</p>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-50"
          >
            {loading ? t('common.loading') : t('auth.register.submit')}
          </button>

          <div className="mt-4 text-center text-gray-600 dark:text-gray-400">
            <p>
              {t('auth.register.haveAccount')}{' '}
              <Link to="/login" className="text-blue-500 hover:text-blue-600">
                {t('auth.register.login')}
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
