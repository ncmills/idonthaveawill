"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence } from "motion/react";
import { useQuestionnaire } from "@/hooks/useQuestionnaire";
import { stepScrollTarget } from "@/lib/stepScroll";
import { shouldRevealClearedNotice } from "@/lib/clearedNotice";
import ProgressBar from "./ProgressBar";
import DisclaimerBanner from "@/components/shared/DisclaimerBanner";
import { trackStepViewed, trackStepCompleted } from "@/lib/tracking";
import { SaveAnswersButton, ResumeFromFile, AnswersFileHelper } from "@/components/shared/AnswersFileControls";

// Step components
import StateSelection from "./steps/StateSelection";
import PersonalInfo from "./steps/PersonalInfo";
import FamilyStatus from "./steps/FamilyStatus";
import Children from "./steps/Children";
import Guardians from "./steps/Guardians";
import Executor from "./steps/Executor";
import SpecificBequests from "./steps/SpecificBequests";
import ResiduaryEstate from "./steps/ResiduaryEstate";
import DigitalAssets from "./steps/DigitalAssets";
import DebtsAndExpenses from "./steps/DebtsAndExpenses";
import FinalWishes from "./steps/FinalWishes";
import PetCare from "./steps/PetCare";
import Disinheritance from "./steps/Disinheritance";
import SimultaneousDeath from "./steps/SimultaneousDeath";
import NoContest from "./steps/NoContest";
import ReviewAnswers from "./steps/ReviewAnswers";

const STEP_COMPONENTS: Record<string, React.ComponentType<any>> = {
  StateSelection,
  PersonalInfo,
  FamilyStatus,
  Children,
  Guardians,
  Executor,
  SpecificBequests,
  ResiduaryEstate,
  DigitalAssets,
  DebtsAndExpenses,
  FinalWishes,
  PetCare,
  Disinheritance,
  SimultaneousDeath,
  NoContest,
  ReviewAnswers,
};

export default function QuestionnaireShell() {
  const {
    answers,
    currentStep,
    currentStepIndex,
    direction,
    stepNumber,
    stepTotal,
    progress,
    isFirst,
    isLast,
    updateAnswers,
    next,
    prev,
    goToStep,
    restore,
    cleared,
    dismissCleared,
  } = useQuestionnaire();

  const StepComponent = STEP_COMPONENTS[currentStep.component];
  // Track step views
  useEffect(() => {
    trackStepViewed(currentStep.id, currentStepIndex);
  }, [currentStep.id, currentStepIndex]);

  // Open each new step at its heading. Only when the step id changes, not on first load.
  const stepRef = useRef<HTMLDivElement>(null);
  const lastStepId = useRef(currentStep.id);
  useEffect(() => {
    if (lastStepId.current === currentStep.id) return;
    lastStepId.current = currentStep.id;
    const el = stepRef.current;
    if (!el) return;
    const sectionTop = el.getBoundingClientRect().top;
    window.scrollTo({ top: stepScrollTarget(sectionTop, window.scrollY) });
  }, [currentStep.id]);

  // When answers are cleared, bring the notice into view on small screens.
  const noticeRef = useRef<HTMLDivElement>(null);
  const lastClearedCount = useRef(cleared.length);
  useEffect(() => {
    const previous = lastClearedCount.current;
    lastClearedCount.current = cleared.length;
    if (shouldRevealClearedNotice(previous, cleared.length)) {
      noticeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [cleared.length]);

  const handleNext = () => {
    trackStepCompleted(currentStep.id, currentStepIndex, {
      state: answers.state || undefined,
    });
    if (isLast) {
      // Hand off answers via sessionStorage so the review page can restore them.
      // (Previously we serialized via btoa() in a URL param — that throws on any
      // non-Latin-1 character, so names with accents or curly apostrophes silently
      // broke the final step.)
      try {
        sessionStorage.setItem("idonthaveawill_answers", JSON.stringify(answers));
      } catch {
        // Quota / private-mode — review page will prompt to start over.
      }
      window.location.href = "/review";
    } else {
      next();
    }
  };

  return (
    <div>
      <DisclaimerBanner />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <ProgressBar
          progress={progress}
          stepNumber={stepNumber}
          totalSteps={stepTotal}
        />

        {cleared.length > 0 && (
          <div ref={noticeRef} role="status" className="mt-6 rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-[14px] text-gray-900">
            <p><strong>Your family answers changed, so we cleared these choices:</strong></p>
            <ul className="mt-2 list-disc pl-5">
              {cleared.map((c) => <li key={c}>{c}</li>)}
            </ul>
            <button type="button" onClick={dismissCleared} className="mt-2 underline min-h-[44px]">OK</button>
          </div>
        )}

        <div ref={stepRef} className="mt-8 relative overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {StepComponent && (
              <StepComponent
                key={currentStep.id}
                answers={answers}
                updateAnswers={updateAnswers}
                onNext={handleNext}
                onPrev={prev}
                isFirst={isFirst}
                isLast={isLast}
                direction={direction}
                goToStep={goToStep}
              />
            )}
          </AnimatePresence>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--color-rule)] text-center no-print">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
            <SaveAnswersButton answers={answers} />
            <ResumeFromFile onResume={restore} />
          </div>
          <AnswersFileHelper />
        </div>
      </div>
    </div>
  );
}
