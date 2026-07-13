import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PrimaryButton, SecondaryButton } from '../../components/ui';
import { usePhases } from '../../hooks/useData';
import { updateProfile } from '../../db/repo';
import { dayOffsetFromSurgery, phaseForDayOffset, suggestPhaseFromAnswers, type PhasePlacementAnswers } from '../../lib/phase';

type Step = 'dates' | 'placement' | 'confirm';

const PLACEMENT_QUESTIONS: {
  key: keyof PhasePlacementAnswers;
  q: string;
  options: { value: string; label: string }[];
}[] = [
  {
    key: 'kneeMotion',
    q: 'Can you fully straighten and bend the knee?',
    options: [
      { value: 'full', label: 'Full motion' },
      { value: 'near_full', label: 'Near full' },
      { value: 'limited', label: 'Limited' },
    ],
  },
  {
    key: 'walkingUnaided',
    q: 'Are you walking without crutches or aids?',
    options: [
      { value: 'yes', label: 'Yes, fully' },
      { value: 'no', label: 'Not yet' },
    ],
  },
  {
    key: 'joggingOrRunning',
    q: 'Are you jogging or running yet?',
    options: [
      { value: 'not_yet', label: 'Not yet' },
      { value: 'just_started', label: 'Just started' },
      { value: 'regularly', label: 'Regularly' },
    ],
  },
  {
    key: 'jumpingCuttingSport',
    q: 'Any jumping, cutting or sport-specific drills yet?',
    options: [
      { value: 'not_yet', label: 'Not yet' },
      { value: 'starting', label: 'Starting to' },
      { value: 'regularly', label: 'Regularly' },
    ],
  },
  {
    key: 'painSwelling',
    q: 'How would you rate current pain / swelling?',
    options: [
      { value: 'none', label: 'None' },
      { value: 'mild', label: 'Mild' },
      { value: 'moderate', label: 'Moderate' },
    ],
  },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const phases = usePhases();
  const [step, setStep] = useState<Step>('dates');

  const [injuryDate, setInjuryDate] = useState('');
  const [surgeryDate, setSurgeryDate] = useState('');
  const [notScheduled, setNotScheduled] = useState(false);

  const [answers, setAnswers] = useState<Partial<PhasePlacementAnswers>>({});
  const [qIndex, setQIndex] = useState(0);

  const [selectedPhaseId, setSelectedPhaseId] = useState<string | null>(null);

  const needsPlacement = useMemo(() => {
    if (notScheduled || !surgeryDate) return false;
    const offset = dayOffsetFromSurgery(surgeryDate);
    return offset !== null && offset > 0;
  }, [surgeryDate, notScheduled]);

  const computedPhase = useMemo(() => {
    if (!phases.length) return undefined;
    if (notScheduled || !surgeryDate) return phases.find((p) => p.id === 'phase-0');
    const offset = dayOffsetFromSurgery(surgeryDate);
    if (offset === null) return phases.find((p) => p.id === 'phase-0');
    return phaseForDayOffset(phases, offset);
  }, [phases, surgeryDate, notScheduled]);

  const suggestedPhaseId = useMemo(() => {
    if (!needsPlacement) return computedPhase?.id ?? 'phase-1';
    const complete = PLACEMENT_QUESTIONS.every((pq) => answers[pq.key]);
    if (!complete) return computedPhase?.id ?? 'phase-1';
    return suggestPhaseFromAnswers(answers as PhasePlacementAnswers);
  }, [needsPlacement, answers, computedPhase]);

  const progress = step === 'dates' ? 1 : step === 'placement' ? 2 : 3;

  function goToConfirm() {
    setSelectedPhaseId(suggestedPhaseId);
    setStep('confirm');
  }

  function handleDatesContinue() {
    if (needsPlacement) {
      setStep('placement');
    } else {
      goToConfirm();
    }
  }

  function answerCurrent(value: string) {
    const key = PLACEMENT_QUESTIONS[qIndex].key;
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (qIndex < PLACEMENT_QUESTIONS.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      setSelectedPhaseId(suggestPhaseFromAnswers(next as PhasePlacementAnswers));
      setStep('confirm');
    }
  }

  async function finish() {
    const usingComputed = !needsPlacement || selectedPhaseId === computedPhase?.id;
    await updateProfile({
      injuryDate: injuryDate || null,
      surgeryDate: notScheduled ? null : surgeryDate || null,
      onboardingAnswers: needsPlacement ? (answers as Record<string, string>) : null,
      confirmedStartingPhaseId: selectedPhaseId,
      phaseOverrideId: usingComputed ? null : selectedPhaseId,
      onboardingCompleted: true,
    });
    navigate('/', { replace: true });
  }

  return (
    <div className="min-h-screen flex flex-col pt-6 pb-8">
      <div className="px-5 flex gap-1.5 mb-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`flex-1 h-1 rounded-full ${n <= progress ? 'bg-sage' : 'bg-line'}`} />
        ))}
      </div>

      {step === 'dates' && (
        <div className="flex-1 flex flex-col px-5">
          <h1 className="font-serif text-[24px] font-semibold text-ink leading-snug mb-2">Let's set up your journey</h1>
          <p className="text-[13.5px] text-muted leading-relaxed mb-8">
            Two key dates anchor your whole timeline — you can always adjust these later in Settings.
          </p>

          <label className="block mb-5">
            <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Injury date</div>
            <input
              type="date"
              value={injuryDate}
              onChange={(e) => setInjuryDate(e.target.value)}
              className="w-full bg-white border border-line rounded-2xl px-4 py-3.5 text-[15px] text-ink"
            />
          </label>

          <label className="block mb-3">
            <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Surgery date</div>
            <input
              type="date"
              value={surgeryDate}
              disabled={notScheduled}
              onChange={(e) => setSurgeryDate(e.target.value)}
              className="w-full bg-white border border-line rounded-2xl px-4 py-3.5 text-[15px] text-ink disabled:opacity-40"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              setNotScheduled(!notScheduled);
              setSurgeryDate('');
            }}
            className="flex items-center gap-2 text-[13.5px] text-sage-dark font-medium mb-8"
          >
            <span
              className={`w-4 h-4 rounded border ${notScheduled ? 'bg-sage border-sage' : 'border-hairline'} flex items-center justify-center`}
            >
              {notScheduled && (
                <svg viewBox="0 0 16 16" width="10" height="10">
                  <path d="M3 8.5l3 3 7-7" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            Surgery isn't scheduled yet
          </button>

          <div className="flex-1" />
          <PrimaryButton onClick={handleDatesContinue} disabled={!injuryDate}>
            Continue
          </PrimaryButton>
        </div>
      )}

      {step === 'placement' && (
        <div className="flex-1 flex flex-col px-5">
          <h1 className="font-serif text-[23px] font-semibold text-ink leading-snug mb-2">Let's find where you're at</h1>
          <p className="text-[13.5px] text-muted leading-relaxed mb-6">
            Recovery rarely matches a generic timeline — a few quick questions help us place you accurately.
          </p>

          <div className="flex-1 flex flex-col gap-2.5">
            {PLACEMENT_QUESTIONS.map((pq, i) => {
              const answeredValue = answers[pq.key];
              const isCurrent = i === qIndex;
              const isAnswered = i < qIndex || (i === qIndex && false);
              if (i > qIndex) {
                return (
                  <div key={pq.key} className="border border-line rounded-[18px] px-4 py-3.5 opacity-50">
                    <div className="text-[14.5px] text-ink font-medium leading-snug">{pq.q}</div>
                  </div>
                );
              }
              if (isAnswered && answeredValue) {
                const label = pq.options.find((o) => o.value === answeredValue)?.label;
                return (
                  <div key={pq.key} className="border border-line rounded-[18px] px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <div className="w-[18px] h-[18px] rounded-full bg-sage flex-shrink-0 mt-0.5 flex items-center justify-center">
                        <svg viewBox="0 0 16 16" width="10" height="10">
                          <path d="M3 8.5l3 3 7-7" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-[14.5px] text-ink font-medium leading-snug">{pq.q}</div>
                        <div className="text-[12.5px] text-sage-dark font-semibold mt-1">{label}</div>
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <div key={pq.key} className="bg-white border-[1.5px] border-sage rounded-[18px] px-4 py-4">
                  <div className="text-[14.5px] text-ink font-medium leading-snug mb-3">{pq.q}</div>
                  <div className="flex gap-2 flex-wrap">
                    {pq.options.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => isCurrent && answerCurrent(opt.value)}
                        className="px-3.5 py-2 rounded-full text-[13px] font-medium bg-sage-tint text-sage-dark border border-line active:bg-sage active:text-white"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {step === 'confirm' && (
        <div className="flex-1 flex flex-col px-5">
          <h1 className="font-serif text-[23px] font-semibold text-ink leading-snug mb-2">Here's where we'll start you</h1>
          <p className="text-[13.5px] text-muted leading-relaxed mb-6">
            Based on what you told us, this is our best estimate. You can always change it later — recovery isn't linear.
          </p>

          <div className="bg-sage-tint rounded-2xl px-5 py-5 mb-6">
            <div className="text-[12px] font-semibold text-sage-dark uppercase tracking-wide mb-1">Suggested starting phase</div>
            <div className="font-serif text-[20px] font-semibold text-sage-dark">
              {phases.find((p) => p.id === suggestedPhaseId)?.name ?? '—'}
            </div>
            <div className="text-[13px] text-sage-dark opacity-75 mt-1">
              {phases.find((p) => p.id === suggestedPhaseId)?.timingLabel}
            </div>
          </div>

          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Does that sound right?</div>
          <div className="flex flex-col gap-2 mb-6">
            {phases.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPhaseId(p.id)}
                className={`text-left px-4 py-3 rounded-2xl border flex items-center justify-between ${
                  selectedPhaseId === p.id ? 'border-sage bg-sage-tint' : 'border-line bg-white'
                }`}
              >
                <div>
                  <div className="text-[14px] font-medium text-ink">{p.name}</div>
                  <div className="text-[12px] text-muted mt-0.5">{p.timingLabel}</div>
                </div>
                {selectedPhaseId === p.id && (
                  <div className="w-5 h-5 rounded-full bg-sage flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 16 16" width="10" height="10">
                      <path d="M3 8.5l3 3 7-7" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="flex-1" />
          <div className="flex flex-col gap-2.5">
            <PrimaryButton onClick={finish}>Start my journey</PrimaryButton>
            {needsPlacement && (
              <SecondaryButton
                onClick={() => {
                  setStep('placement');
                  setQIndex(0);
                }}
              >
                Redo questions
              </SecondaryButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
