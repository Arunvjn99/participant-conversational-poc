import React, { useState, useEffect } from 'react';
import { PlayCircle, FileText, HelpCircle, ArrowRight } from 'lucide-react';
import { Button, Card } from '../components/UIComponents';
import { WizardSlideOver, WizardData } from '../components/WizardSlideOver';
import { HeroBanner } from '../components/HeroBanner';
import { RetirementSimulatorCard } from '../components/RetirementSimulatorCard';
import { AdvantageTilesGrid } from '../components/AdvantageTilesGrid';
import { LearningCarousel } from '../components/LearningCarousel';
import { useAuthEnrolled } from '../hooks/useAuthEnrolled';
import { getLessons } from '../hooks/useApi';

export const PreEnrollment: React.FC<{ onStart: (wizardData?: WizardData) => void }> = ({ onStart }) => {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [draftData, setDraftData] = useState<Partial<WizardData>>({});
  const [lessons, setLessons] = useState<any[]>([]);
  const isEnrolled = useAuthEnrolled();

  // Load draft from localStorage on mount
  useEffect(() => {
    const draft = localStorage.getItem('wizard_draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        const { _step, _timestamp, ...draftData } = parsed;
        if (Object.keys(draftData).length > 0) {
          setDraftData(draftData);
        }
      } catch (e) {
        console.error('Failed to load draft:', e);
      }
    }
  }, []);

  // Load lessons
  useEffect(() => {
    loadLessons();
  }, []);

  const loadLessons = async () => {
    try {
      const response = await getLessons();
      setLessons(response.data);
    } catch (error) {
      console.error('Failed to load lessons:', error);
    }
  };

  const handleEnroll = () => {
    setIsWizardOpen(true);
  };

  const handleWizardComplete = (data: WizardData) => {
    console.log('Wizard completed with data:', data);
    // Save wizard data to localStorage for plan suggestion and simulator
    localStorage.setItem('wizard_data', JSON.stringify(data));
    localStorage.setItem('wizard_answers', JSON.stringify({
      currentAge: data.currentAge,
      retirementAge: data.retirementAge,
      salary: data.salary,
      savings: data.savings,
      contributionPct: data.contributionPct,
      allocationMix: data.riskProfile === 'conservative' ? 'Conservative' :
                     data.riskProfile === 'moderate' ? 'Balanced' :
                     data.riskProfile === 'aggressive' ? 'Aggressive' : 'Balanced',
    }));
    
    // Close wizard and navigate to plan selection
    setIsWizardOpen(false);
    onStart(data);
  };

  const handleWizardClose = async () => {
    setIsWizardOpen(false);
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-12">
        {/* Hero Banner */}
        <HeroBanner userName="Satish" onEnrollClick={handleEnroll} />

        {/* Learning Carousel & Retirement Simulator - Side by Side */}
        <div 
          className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-8 items-start sm:mt-4 md:mt-6 lg:mt-0"
          role="region"
          aria-label="Learning and Retirement Simulator widgets"
        >
          {/* Learning Section - Left */}
          {lessons.length > 0 && (
            <div 
              id="learning-section" 
              className="w-full min-h-[280px] order-1 lg:order-1"
              role="region"
              aria-labelledby="learning-heading"
            >
              <LearningCarousel
                lessons={lessons}
                userId="pre-enrollment-user"
                onComplete={(lessonId) => {
                  console.log('Lesson completed:', lessonId);
                }}
              />
            </div>
          )}

          {/* Retirement Simulator Card - Right */}
          <div 
            className="w-full min-h-[300px] max-w-full order-2 lg:order-2"
            role="region"
            aria-labelledby="simulator-heading"
          >
            <RetirementSimulatorCard
              isLocked={true}
              onUnlock={handleEnroll}
            />
          </div>
        </div>

        {/* Advantage Tiles Grid - Below simulator */}
        <AdvantageTilesGrid />
      </div>

      {/* Wizard Slide-Over */}
      <WizardSlideOver
        isOpen={isWizardOpen}
        onClose={handleWizardClose}
        initialData={draftData}
        onComplete={handleWizardComplete}
      />
    </>
  );
};
