import axios from './axiosConfig';

// Generate quiz questions
export const generateQuizQuestions = async (count = 10, type = 'mcq') => {
  try {
    console.log(`Making API request to /api/quiz/questions?count=${count}&type=${type}`);
    const response = await axios.get(`/api/quiz/questions?count=${count}&type=${type}`);
    console.log('API response received:', response);
    return response.data;
  } catch (error) {
    console.error('API request failed:', error.message);
    console.error('Error details:', error.response?.data || 'No response data');
    throw error;
  }
};

// Save quiz attempt
export const saveQuizAttempt = async (quizData) => {
  try {
    const response = await axios.post('/api/quiz/attempt', quizData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get user's quiz attempts
export const getUserQuizAttempts = async () => {
  try {
    const response = await axios.get('/api/quiz/attempts');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get quiz attempt by ID
export const getQuizAttemptById = async (id) => {
  try {
    const response = await axios.get(`/api/quiz/attempt/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get all quiz attempts (admin only)
export const getAllQuizAttempts = async () => {
  try {
    const response = await axios.get('/api/quiz/all-attempts');
    return response.data;
  } catch (error) {
    throw error;
  }
};
