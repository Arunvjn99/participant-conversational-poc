import React, { useState, useEffect, useRef } from 'react';
import { Play, BookOpen, Clock, CheckCircle, Flame, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { postLearningComplete } from '../hooks/useApi';
import { Button } from './UIComponents';

interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'article' | 'checklist';
  length: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  thumbnail?: string;
  completed?: boolean;
}

interface LearningCarouselProps {
  lessons: Lesson[];
  userId: string;
  onComplete?: (lessonId: string) => void;
  mode?: 'carousel' | 'grid';
}

export const LearningCarousel: React.FC<LearningCarouselProps> = ({
  lessons,
  userId,
  onComplete,
  mode = 'carousel',
}) => {
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [showConfetti, setShowConfetti] = useState<string | null>(null);
  const [learningStreak, setLearningStreak] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('completed_lessons');
    if (saved) {
      try {
        setCompletedLessons(new Set(JSON.parse(saved)));
      } catch (e) {
        console.error('Failed to load completed lessons:', e);
      }
    }

    // Load learning streak
    const streak = localStorage.getItem('learning_streak');
    if (streak) {
      setLearningStreak(parseInt(streak));
    } else {
      // Initialize streak if not exists
      const today = new Date().toDateString();
      localStorage.setItem('learning_streak_date', today);
      localStorage.setItem('learning_streak', '0');
    }
  }, []);

  useEffect(() => {
    if (mode === 'carousel' && scrollContainerRef.current) {
      const checkScroll = () => {
        const container = scrollContainerRef.current;
        if (container) {
          setCanScrollLeft(container.scrollLeft > 0);
          setCanScrollRight(
            container.scrollLeft < container.scrollWidth - container.clientWidth - 10
          );
        }
      };
      checkScroll();
      scrollContainerRef.current.addEventListener('scroll', checkScroll);
      return () => {
        scrollContainerRef.current?.removeEventListener('scroll', checkScroll);
      };
    }
  }, [mode, lessons]);

  const handleComplete = async (lessonId: string) => {
    if (completedLessons.has(lessonId)) return;

    try {
      await postLearningComplete(userId, lessonId);
      const newCompleted = new Set(completedLessons);
      newCompleted.add(lessonId);
      setCompletedLessons(newCompleted);
      localStorage.setItem('completed_lessons', JSON.stringify(Array.from(newCompleted)));

      // Update completed count for badge progress
      const completedCount = parseInt(localStorage.getItem('completed_lessons_count') || '0') + 1;
      localStorage.setItem('completed_lessons_count', completedCount.toString());

      // Show confetti animation
      setShowConfetti(lessonId);
      setTimeout(() => setShowConfetti(null), 900);

      // Update learning streak
      updateLearningStreak();

      onComplete?.(lessonId);
    } catch (error) {
      console.error('Failed to mark lesson as complete:', error);
    }
  };

  const updateLearningStreak = () => {
    const today = new Date().toDateString();
    const lastStreakDate = localStorage.getItem('learning_streak_date');
    const currentStreak = parseInt(localStorage.getItem('learning_streak') || '0');

    if (lastStreakDate === today) {
      // Already completed today, don't increment
      return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    let newStreak = 1;
    if (lastStreakDate === yesterdayStr) {
      // Continue streak
      newStreak = currentStreak + 1;
    }

    localStorage.setItem('learning_streak_date', today);
    localStorage.setItem('learning_streak', newStreak.toString());
    setLearningStreak(newStreak);
  };

  const handleSave = (lessonId: string) => {
    const saved = JSON.parse(localStorage.getItem('saved_lessons') || '[]');
    if (!saved.includes(lessonId)) {
      saved.push(lessonId);
      localStorage.setItem('saved_lessons', JSON.stringify(saved));
    }
    console.log('Lesson saved:', lessonId);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, lessonId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleComplete(lessonId);
    }
  };

  const completedCount = completedLessons.size;
  const totalLessons = lessons.length;
  const progressPercent = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'intermediate':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'advanced':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const renderLessonCard = (lesson: Lesson, index: number) => {
    const isCompleted = completedLessons.has(lesson.id);
    const showConfettiForThis = showConfetti === lesson.id;

    return (
      <div
        key={lesson.id}
        tabIndex={0}
        onKeyDown={(e) => handleKeyDown(e, lesson.id)}
        className={`bg-white rounded-xl border border-gray-100 shadow-[0_14px_36px_rgba(11,88,255,0.06)] learning-card-hover overflow-hidden relative ${
          mode === 'carousel' ? 'min-w-[220px] flex-shrink-0' : ''
        }`}
        role="article"
        aria-label={`Lesson: ${lesson.title}`}
      >
        {/* Confetti Animation */}
        {showConfettiForThis && (
          <div className="confetti-container">
            {[...Array(9)].map((_, i) => (
              <div
                key={i}
                className="confetti-dot"
                style={{
                  top: `${20 + Math.random() * 20}%`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Thumbnail Area */}
        <div className="relative h-[140px] learning-thumbnail-gradient overflow-hidden">
          {lesson.thumbnail ? (
            <img
              src={lesson.thumbnail}
              alt={lesson.title}
              className="w-full h-full object-cover opacity-80"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {lesson.type === 'video' ? (
                <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  <Play className="text-[#0A2B6B] ml-1" size={24} fill="currentColor" />
                </div>
              ) : (
                <BookOpen className="text-[#0A2B6B]" size={40} />
              )}
            </div>
          )}

          {/* Completed Badge */}
          {isCompleted && (
            <div className="absolute top-3 right-3 bg-[#00B37E] text-white rounded-full p-2 shadow-lg">
              <CheckCircle size={18} />
            </div>
          )}

          {/* Difficulty Badge */}
          <div className="absolute top-3 left-3">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${getDifficultyColor(lesson.difficulty)}`}
            >
              {lesson.difficulty}
            </span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-5">
          {/* Title */}
          <h4 className="font-display font-semibold text-gray-900 mb-3 text-base leading-snug">
            {lesson.title}
          </h4>

          {/* Meta Row */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-gray-400" />
              <span className="text-xs text-gray-500 font-medium">{lesson.length}</span>
            </div>
            <span className="text-xs text-gray-400 capitalize">{lesson.type}</span>
          </div>

          {/* CTA Row */}
          <div className="flex gap-2">
            <button
              onClick={() => handleComplete(lesson.id)}
              disabled={isCompleted}
              aria-pressed={isCompleted}
              aria-label={`Mark '${lesson.title}' as complete`}
              className={`flex-1 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 ${
                isCompleted
                  ? 'bg-green-50 text-green-700 border border-green-200 cursor-not-allowed'
                  : 'bg-[#0A2B6B] text-white hover:bg-blue-700 shadow-sm hover:shadow-md'
              }`}
            >
              {isCompleted ? (
                <span className="flex items-center justify-center gap-1.5">
                  <CheckCircle size={14} />
                  Done
                </span>
              ) : (
                'Mark Done'
              )}
            </button>
            <button
              onClick={() => handleSave(lesson.id)}
              className="px-4 py-2 rounded-full text-sm font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
              aria-label={`Save '${lesson.title}'`}
            >
              <Save size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (lessons.length === 0) {
    return null;
  }

  return (
    <div 
      className="bg-white/95 backdrop-blur-sm rounded-xl border border-white/80 shadow-sm p-6 w-full min-h-[280px] flex flex-col"
      role="region"
      aria-labelledby="learning-heading"
    >
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 id="learning-heading" className="text-xl font-display font-semibold text-gray-900">Learning</h2>
            <span className="px-2.5 py-1 bg-[rgba(11,91,255,0.06)] text-[#0A2B6B] text-xs font-semibold rounded-full">
              Learn at your own pace
            </span>
            <button
              onClick={() => {
                // Navigate to /learning route
                window.location.href = '/learning';
              }}
              className="ml-auto text-sm text-[#0A2B6B] hover:text-blue-700 hover:underline font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded"
            >
              View All Resources
            </button>
          </div>

          {/* Progress Chip */}
          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="font-medium">
                You completed {completedCount} of {totalLessons} lessons
              </span>
            </div>
            {/* Progress Bar */}
            <div className="flex-1 max-w-[200px] h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] learning-progress-bar rounded-full"
                style={{ width: `${progressPercent}%` }}
                role="progressbar"
                aria-valuenow={completedCount}
                aria-valuemin={0}
                aria-valuemax={totalLessons}
              />
            </div>
          </div>
        </div>

        {/* Streak Indicator */}
        {learningStreak > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-full">
            <Flame className="text-orange-600 streak-indicator" size={16} />
            <span className="text-sm font-semibold text-orange-700">{learningStreak} day streak</span>
          </div>
        )}
      </div>

      {/* Lessons Container */}
      {mode === 'carousel' ? (
        <div className="relative">
          {/* Carousel Navigation */}
          {canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
              aria-label="Scroll left"
            >
              <ChevronLeft size={20} className="text-gray-700" />
            </button>
          )}
          {canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
              aria-label="Scroll right"
            >
              <ChevronRight size={20} className="text-gray-700" />
            </button>
          )}

          {/* Scrollable Container */}
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 flex-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') scroll('left');
              if (e.key === 'ArrowRight') scroll('right');
            }}
            tabIndex={0}
            role="region"
            aria-label="Learning lessons carousel"
          >
            {lessons.map((lesson, index) => renderLessonCard(lesson, index))}
          </div>
        </div>
      ) : (
        /* Grid Layout */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
          {lessons.map((lesson, index) => renderLessonCard(lesson, index))}
        </div>
      )}
    </div>
  );
};
