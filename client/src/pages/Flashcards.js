import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generateQuizQuestions } from '../api/quizService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FlashcardStart from '../components/flashcards/FlashcardStart';
import FlashcardDisplay from '../components/flashcards/FlashcardDisplay';
import FlashcardNavigation from '../components/flashcards/FlashcardNavigation';
import AnimationSafetyWrapper from '../components/common/AnimationSafetyWrapper';
import gsap from 'gsap';
import { pageEnterAnimation } from '../animations/transitions';
import { useReducedMotionPreference } from '../animations/motionPreferences';
import { useAnnounce } from '../hooks/useA11y';
import { registerAnimation, createCleanupFunction } from '../utils/animationSafetyManager';

const Flashcards = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [flashcards, setFlashcards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [started, setStarted] = useState(false);
  const [cardCount, setCardCount] = useState(20);

  // Refs for animations
  const pageRef = useRef(null);
  const contentRef = useRef(null);
  const cardRef = useRef(null);

  // Accessibility hooks
  const prefersReducedMotion = useReducedMotionPreference();
  const announce = useAnnounce();

  // Animation effect when component mounts
  useEffect(() => {
    if (pageRef.current && !prefersReducedMotion) {
      // Use our page enter animation utility with safety registration
      const animation = pageEnterAnimation(pageRef, {
        duration: 0.6,
        stagger: 0.1,
        from: { y: 20, opacity: 0 },
        to: { y: 0, opacity: 1 },
        ease: 'power3.out'
      });

      // Register the animation for automatic cleanup
      registerAnimation(animation);
    }

    // Return cleanup function
    return createCleanupFunction(pageRef);
  }, [prefersReducedMotion]);

  // Start learning with flashcards
  const startLearning = async (count = 20) => {
    setLoading(true);
    setCardCount(count);

    try {
      const data = await generateQuizQuestions(count, 'flashcard');
      setFlashcards(data);
      setStarted(true);
      setCurrentCardIndex(0);
      setIsFlipped(false);

      // Announce to screen readers
      announce(t('flashcards.accessibility.learningStarted', { count }), 'polite');
    } catch (error) {
      console.error('Error fetching flashcards:', error);
      announce(t('common.error'), 'assertive');
    } finally {
      setLoading(false);
    }
  };

  // Handle flipping the card
  const handleFlip = () => {
    const newFlippedState = !isFlipped;
    setIsFlipped(newFlippedState);

    // Announce card flip to screen readers
    if (newFlippedState) {
      announce(t('flashcards.accessibility.cardFlipped', {
        side: t('flashcards.elementName'),
        content: flashcards[currentCardIndex].correctAnswer
      }), 'polite');
    } else {
      announce(t('flashcards.accessibility.cardFlipped', {
        side: t('flashcards.elementSymbol'),
        content: flashcards[currentCardIndex].question
      }), 'polite');
    }
  };

  // Navigate to the next card
  const handleNext = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setIsFlipped(false);

      // Skip animations if user prefers reduced motion
      if (!prefersReducedMotion) {
        // Use GSAP for a smooth transition with safety measures
        const card = cardRef.current;
        if (card) {
          try {
            // Create and register the animation for safety
            const fadeOutAnim = gsap.to(card, {
              opacity: 0,
              x: -50,
              duration: 0.2,
              onComplete: () => {
                setCurrentCardIndex(prevIndex => {
                  const newIndex = prevIndex + 1;
                  // Announce card change to screen readers
                  announce(t('flashcards.accessibility.cardChanged', {
                    current: newIndex + 1,
                    total: flashcards.length,
                    symbol: flashcards[newIndex].question
                  }), 'polite');
                  return newIndex;
                });

                // Create and register the second animation
                const fadeInAnim = gsap.fromTo(
                  card,
                  { opacity: 0, x: 50 },
                  { opacity: 1, x: 0, duration: 0.2 }
                );
                registerAnimation(fadeInAnim);
              }
            });
            registerAnimation(fadeOutAnim);
          } catch (error) {
            console.error("Animation error:", error);
            // Fallback in case of animation error
            setCurrentCardIndex(prevIndex => prevIndex + 1);
          }
        } else {
          setCurrentCardIndex(prevIndex => {
            const newIndex = prevIndex + 1;
            // Announce card change to screen readers
            announce(t('flashcards.accessibility.cardChanged', {
              current: newIndex + 1,
              total: flashcards.length,
              symbol: flashcards[newIndex].question
            }), 'polite');
            return newIndex;
          });
        }
      } else {
        // No animation for reduced motion preference
        setCurrentCardIndex(prevIndex => {
          const newIndex = prevIndex + 1;
          // Announce card change to screen readers
          announce(t('flashcards.accessibility.cardChanged', {
            current: newIndex + 1,
            total: flashcards.length,
            symbol: flashcards[newIndex].question
          }), 'polite');
          return newIndex;
        });
      }
    }
  };

  // Navigate to the previous card
  const handlePrevious = () => {
    if (currentCardIndex > 0) {
      setIsFlipped(false);

      // Skip animations if user prefers reduced motion
      if (!prefersReducedMotion) {
        // Use GSAP for a smooth transition with safety measures
        const card = cardRef.current;
        if (card) {
          try {
            // Create and register the animation for safety
            const fadeOutAnim = gsap.to(card, {
              opacity: 0,
              x: 50,
              duration: 0.2,
              onComplete: () => {
                setCurrentCardIndex(prevIndex => {
                  const newIndex = prevIndex - 1;
                  // Announce card change to screen readers
                  announce(t('flashcards.accessibility.cardChanged', {
                    current: newIndex + 1,
                    total: flashcards.length,
                    symbol: flashcards[newIndex].question
                  }), 'polite');
                  return newIndex;
                });

                // Create and register the second animation
                const fadeInAnim = gsap.fromTo(
                  card,
                  { opacity: 0, x: -50 },
                  { opacity: 1, x: 0, duration: 0.2 }
                );
                registerAnimation(fadeInAnim);
              }
            });
            registerAnimation(fadeOutAnim);
          } catch (error) {
            console.error("Animation error:", error);
            // Fallback in case of animation error
            setCurrentCardIndex(prevIndex => prevIndex - 1);
          }
        } else {
          setCurrentCardIndex(prevIndex => {
            const newIndex = prevIndex - 1;
            // Announce card change to screen readers
            announce(t('flashcards.accessibility.cardChanged', {
              current: newIndex + 1,
              total: flashcards.length,
              symbol: flashcards[newIndex].question
            }), 'polite');
            return newIndex;
          });
        }
      } else {
        // No animation for reduced motion preference
        setCurrentCardIndex(prevIndex => {
          const newIndex = prevIndex - 1;
          // Announce card change to screen readers
          announce(t('flashcards.accessibility.cardChanged', {
            current: newIndex + 1,
            total: flashcards.length,
            symbol: flashcards[newIndex].question
          }), 'polite');
          return newIndex;
        });
      }
    }
  };

  // Reset the flashcards
  const resetFlashcards = () => {
    setStarted(false);
    setFlashcards([]);
    setCurrentCardIndex(0);
    setIsFlipped(false);

    // Announce reset to screen readers
    announce(t('flashcards.accessibility.learningReset'), 'polite');
  };

  return (
    <AnimationSafetyWrapper>
      <div ref={pageRef} className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-8" id="flashcards-title">{t('flashcards.title')}</h1>

        {loading ? (
          <div className="flex justify-center" role="status" aria-live="polite">
            <LoadingSpinner />
            <p className="ml-2">{t('flashcards.loading')}</p>
            <span className="sr-only">{t('common.loading')}</span>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto" ref={contentRef}>
            {!started ? (
              <FlashcardStart onStart={startLearning} />
            ) : (
              <>
                <div className="mb-6" aria-live="polite">
                  <FlashcardDisplay
                    flashcard={flashcards[currentCardIndex]}
                    isFlipped={isFlipped}
                    onFlip={handleFlip}
                    ref={cardRef}
                  />
                  {/* Hidden text for screen readers */}
                  <div className="sr-only">
                    {t('flashcards.accessibility.cardInfo', {
                      current: currentCardIndex + 1,
                      total: flashcards.length,
                      side: isFlipped ? t('flashcards.elementName') : t('flashcards.elementSymbol'),
                      content: isFlipped ? flashcards[currentCardIndex].correctAnswer : flashcards[currentCardIndex].question
                    })}
                  </div>
                </div>

                <FlashcardNavigation
                  currentIndex={currentCardIndex}
                  totalCards={flashcards.length}
                  onPrevious={handlePrevious}
                  onNext={handleNext}
                  onReset={resetFlashcards}
                  isFirstCard={currentCardIndex === 0}
                  isLastCard={currentCardIndex === flashcards.length - 1}
                />
              </>
            )}
          </div>
        )}
      </div>
    </AnimationSafetyWrapper>
  );
};

export default Flashcards;
