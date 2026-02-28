import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { generateQuizQuestions, saveQuizAttempt } from '../api/quizService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import QuizStart from '../components/quiz/QuizStart';
import QuizQuestion from '../components/quiz/QuizQuestion';
import QuizResults from '../components/quiz/QuizResults';
import gsap from 'gsap';
import { pageEnterAnimation } from '../animations/transitions';
import { useReducedMotionPreference } from '../animations/motionPreferences';
import { useAnnounce } from '../hooks/useA11y';

const Quiz = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [quizStartTime, setQuizStartTime] = useState(null);
  const [quizEndTime, setQuizEndTime] = useState(null);
  const [questionCount, setQuestionCount] = useState(10);
  const [quizSaved, setQuizSaved] = useState(false);

  // Refs for animations
  const pageRef = useRef(null);
  const contentRef = useRef(null);

  // Accessibility hooks
  const prefersReducedMotion = useReducedMotionPreference();
  const announce = useAnnounce();

  // Animation effect when component mounts
  useEffect(() => {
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

  // Start the quiz
  const startQuiz = async (count = 10) => {
    console.log('startQuiz function called with count:', count);
    setLoading(true);
    setQuestionCount(count);

    try {
      console.log('Fetching quiz questions...');
      const data = await generateQuizQuestions(count, 'mcq');
      console.log('Quiz questions received:', data);

      setQuestions(data);
      setQuizStarted(true);
      setQuizStartTime(new Date());
      setCurrentQuestionIndex(0);
      setScore(0);
      setAnswers([]);

      // Announce to screen readers
      announce(t('quiz.accessibility.quizStarted', { count }), 'polite');
    } catch (error) {
      console.error('Error fetching quiz questions:', error);
      console.error('Error details:', error.message, error.stack);
      announce(t('common.error'), 'assertive');
    } finally {
      setLoading(false);
    }
  };

  // Handle option selection
  const handleOptionSelect = (option) => {
    setSelectedOption(option);

    // Announce selected option to screen readers
    announce(t('quiz.accessibility.optionSelected', { option }), 'polite');
  };

  // Handle submitting an answer
  const handleSubmitAnswer = () => {
    if (!selectedOption) return;

    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    // Update answers array
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = {
      question: currentQuestion.question,
      options: currentQuestion.options,
      correctAnswer: currentQuestion.correctAnswer,
      userAnswer: selectedOption,
      isCorrect
    };
    setAnswers(newAnswers);

    // Update score
    if (isCorrect) {
      setScore(prevScore => prevScore + 1);

      // Announce correct answer to screen readers
      announce(t('quiz.accessibility.correctAnswer'), 'polite');
    } else {
      // Announce incorrect answer to screen readers
      announce(t('quiz.accessibility.incorrectAnswer', {
        correct: currentQuestion.correctAnswer
      }), 'polite');
    }

    // Move to next question or finish quiz
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prevIndex => prevIndex + 1);
      setSelectedOption('');
    } else {
      finishQuiz();
    }
  };

  // Finish the quiz
  const finishQuiz = () => {
    setQuizFinished(true);
    setQuizEndTime(new Date());

    // Announce quiz completion to screen readers
    announce(t('quiz.accessibility.quizCompleted', {
      score,
      total: questions.length
    }), 'polite');
  };

  // Save quiz results
  const saveResults = async () => {
    // Prevent multiple saves of the same quiz
    if (quizSaved) {
      announce(t('quiz.accessibility.alreadySaved'), 'polite');
      return;
    }

    if (!user) {
      // If user is not logged in, prompt to login
      announce(t('quiz.accessibility.loginRequired'), 'polite');
      navigate('/login', { state: { from: '/quiz' } });
      return;
    }

    setLoading(true);
    announce(t('quiz.accessibility.savingResults'), 'polite');

    try {
      const duration = Math.floor((quizEndTime - quizStartTime) / 1000); // in seconds
      const quizData = {
        score: Math.round((score / questions.length) * 100),
        totalQuestions: questions.length,
        correctAnswers: score,
        quizType: 'mcq',
        questions: answers,
        duration,
        // Add a unique identifier based on user, time and score to prevent duplicates
        quizIdentifier: `${user._id}-${new Date(quizEndTime).toISOString()}-${score}-${questions.length}`
      };

      await saveQuizAttempt(quizData);
      // Mark quiz as saved to prevent duplicate saves
      setQuizSaved(true);
      // Announce success to screen readers
      announce(t('quiz.accessibility.resultsSaved'), 'polite');
    } catch (error) {
      console.error('Error saving quiz results:', error);
      announce(t('common.error'), 'assertive');
    } finally {
      setLoading(false);
    }
  };

  // Reset the quiz
  const resetQuiz = () => {
    setQuizStarted(false);
    setQuizFinished(false);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedOption('');
    setScore(0);
    setAnswers([]);
    setQuizStartTime(null);
    setQuizEndTime(null);
    setQuizSaved(false); // Reset the saved state

    // Announce quiz restart to screen readers
    announce(t('quiz.accessibility.quizRestarted'), 'polite');
  };

  return (
    <div ref={pageRef} className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8" id="quiz-title">{t('quiz.title')}</h1>

      {loading ? (
        <div className="flex justify-center" role="status" aria-live="polite">
          <LoadingSpinner />
          <p className="ml-2">{t('quiz.loading')}</p>
          <span className="sr-only">{t('common.loading')}</span>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto" ref={contentRef}>
          {!quizStarted ? (
            <QuizStart onStart={startQuiz} />
          ) : !quizFinished ? (
            <div aria-live="polite">
              <QuizQuestion
                question={questions[currentQuestionIndex]}
                selectedOption={selectedOption}
                onOptionSelect={handleOptionSelect}
                onSubmit={handleSubmitAnswer}
                questionNumber={currentQuestionIndex + 1}
                totalQuestions={questions.length}
              />
            </div>
          ) : (
            <div aria-live="polite">
              <QuizResults
                score={score}
                totalQuestions={questions.length}
                onSave={saveResults}
                onReset={resetQuiz}
                isLoggedIn={!!user}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Quiz;
