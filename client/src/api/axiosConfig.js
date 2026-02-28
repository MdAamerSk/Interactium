import axios from 'axios';

// Set default base URL for API requests
axios.defaults.baseURL = 'http://localhost:5000';

// Set default headers
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Add request interceptor for logging
axios.interceptors.request.use(
  (config) => {
    console.log('Making request:', config.method.toUpperCase(), config.url);
    // Add visual feedback for debugging
    const logElement = document.getElementById('api-log');
    if (logElement) {
      logElement.textContent = `Sending ${config.method.toUpperCase()} request to ${config.url}...`;
      logElement.style.backgroundColor = 'rgba(0, 0, 255, 0.7)';
      logElement.style.display = 'block';
    }
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    // Add visual feedback for debugging
    const logElement = document.getElementById('api-log');
    if (logElement) {
      logElement.textContent = `Request error: ${error.message}`;
      logElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
      logElement.style.display = 'block';
    }
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
axios.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status, response.config.url);
    // Add visual feedback for debugging
    const logElement = document.getElementById('api-log');
    if (logElement) {
      logElement.textContent = `Response received: ${response.status} from ${response.config.url}`;
      logElement.style.backgroundColor = 'rgba(0, 255, 0, 0.7)';
      setTimeout(() => {
        logElement.style.display = 'none';
      }, 3000);
    }
    return response;
  },
  (error) => {
    console.error('Response error:', error.message);
    if (error.response) {
      console.error('Error status:', error.response.status);
      console.error('Error data:', error.response.data);
    }

    // Add visual feedback for debugging
    const logElement = document.getElementById('api-log');
    if (logElement) {
      logElement.textContent = `Error: ${error.response?.data?.message || error.message}`;
      logElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
      logElement.style.display = 'block';
    }

    return Promise.reject(error);
  }
);

export default axios;
