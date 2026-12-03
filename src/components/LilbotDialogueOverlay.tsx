import React, { useEffect, useRef, useState } from 'react';
import { Bot, ChevronRight, FastForward, Sparkles, Unlock } from 'lucide-react';
import lilbotPortraitUrl from '../assets/images/gl_little_bot_canon_1796237940373.jpg';
import {
  ALL_SANCTUARY_FEATURES,
  LILBOT_WAKEUP_BEATS,
} from '../data/tutorialScript';
import { SanctuaryFeatureKey, VhsFxMode } from '../data/types';

export interface LilbotDialogueOverlayProps {
  open: boolean;
  onUnlockFeatures: (features: SanctuaryFeatureKey[]) => void;
  onComplete: () => void;
  vhsFxMode?: VhsFxMode;
}

export const LilbotDialogueOverlay: React.FC<LilbotDialogueOverlayProps> = ({
  open,
  onUnlockFeatures,
  onComplete,
  vhsFxMode = 'full',
}) => {
  const [beatIndex, setBeatIndex] = useState(0);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const unlockedBeatIdsRef = useRef<Set<string>>(new Set());

  const totalBeats = LILBOT_WAKEUP_BEATS.length;
  const clampedIndex = Math.max(0, Math.min(beatIndex, totalBeats - 1));
  const currentBeat = LILBOT_WAKEUP_BEATS[clampedIndex];
  const isFinalBeat = clampedIndex >= totalBeats - 1;

  // Reset state cleanly whenever the overlay opens
  useEffect(() => {
    if (open) {
      setBeatIndex(0);
      unlockedBeatIdsRef.current.clear();
    }
  }, [open]);

  // Trigger feature unlock callback once per beat when landing on a beat with unlocks
  useEffect(() => {
    if (!open || !currentBeat) return;
    if (
      currentBeat.unlocks &&
      currentBeat.unlocks.length > 0 &&
      !unlockedBeatIdsRef.current.has(currentBeat.id)
    ) {
      unlockedBeatIdsRef.current.add(currentBeat.id);
      onUnlockFeatures(currentBeat.unlocks);
    }
  }, [open, currentBeat, onUnlockFeatures]);

  if (!open || !currentBeat) return null;

  const handleNext = () => {
    if (isFinalBeat) {
      onComplete();
      return;
    }
    setBeatIndex((prev) => Math.min(prev + 1, totalBeats - 1));
  };

  const handleSkip = () => {
    onUnlockFeatures(ALL_SANCTUARY_FEATURES);
    onComplete();
  };

  const showScanlines = vhsFxMode !== 'off';
  const showPulse = vhsFxMode === 'full';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#040308]/86 p-3 pb-5 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Lilbot Wake-Up Signal"
    >
      {/* Subtle full-screen VHS scanline layer when enabled */}
      {showScanlines && (
        <div
          className="vhs-scanlines fixed inset-0 z-0"
          style={{ opacity: vhsFxMode === 'reduced' ? 0.45 : 0.9 }}
          aria-hidden="true"
        />
      )}

      {/* Main Grim Ink-Comic × Cursed VHS Dialogue Panel */}
      <div
        className="relative z-10 w-full max-w-[430px] overflow-hidden rounded-2xl border border-[#C084FC]/40"
        style={{
          background:
            'radial-gradient(ellipse at 18% 0%, rgba(168, 85, 247, 0.24), transparent 62%), radial-gradient(ellipse at 92% 100%, rgba(245, 158, 11, 0.16), transparent 58%), linear-gradient(180deg, rgba(20, 15, 34, 0.97) 0%, rgba(9, 7, 17, 0.99) 100%)',
          boxShadow:
            '0 22px 56px rgba(0, 0, 0, 0.88), 0 0 36px rgba(168, 85, 247, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
        }}
      >
        {/* Top VHS OSD Header Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0A0814]/90 px-3.5 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full bg-[#F43F5E] shadow-[0_0_8px_rgba(244,63,94,0.85)] ${
                showPulse ? 'vhs-rec-dot' : ''
              }`}
            />
            <span className="vhs-osd-font truncate text-[10px] font-bold text-[#E9D5FF]">
              CH-00 // LILBOT WAKE-UP SIGNAL
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="vhs-osd-font rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-[#FBBF24]">
              {clampedIndex + 1} / {totalBeats}
            </span>
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#A99BC4] transition-colors hover:bg-white/10 hover:text-[#F5EFFF]"
            >
              <FastForward className="h-3 w-3" />
              <span>Skip</span>
            </button>
          </div>
        </div>

        {/* Body: Portrait Badge + Dialogue */}
        <div className="p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            {/* Ornate Dark-Comic Octagonal/Circular Portrait Badge */}
            <div className="relative shrink-0">
              <div
                className="relative h-[78px] w-[78px] overflow-hidden p-[2.5px] sm:h-[86px] sm:w-[86px]"
                style={{
                  clipPath:
                    'polygon(22% 0%, 78% 0%, 100% 22%, 100% 78%, 78% 100%, 22% 100%, 0% 78%, 0% 22%)',
                  background:
                    'linear-gradient(135deg, #FBBF24 0%, #C084FC 52%, #7E22CE 100%)',
                  boxShadow: '0 0 22px rgba(168, 85, 247, 0.45)',
                }}
              >
                <div
                  className="flex h-full w-full items-center justify-center overflow-hidden bg-[#120D20]"
                  style={{
                    clipPath:
                      'polygon(22% 0%, 78% 0%, 100% 22%, 100% 78%, 78% 100%, 22% 100%, 0% 78%, 0% 22%)',
                  }}
                >
                  {!portraitFailed ? (
                    <img
                      src={lilbotPortraitUrl}
                      alt="Lilbot portrait"
                      className="h-full w-full object-cover object-top"
                      onError={() => setPortraitFailed(true)}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#D8B4FE]">
                      <Bot className="h-8 w-8" />
                      <span className="vhs-osd-font mt-0.5 text-[9px] font-bold">
                        LILBOT
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="vhs-osd-font -mt-2 text-center">
                <span className="inline-block rounded-full border border-[#FBBF24]/50 bg-[#140E24] px-2 py-0.5 text-[9px] font-bold text-[#FDE68A] shadow-md">
                  {currentBeat.speaker}
                </span>
              </div>
            </div>

            {/* Dialogue Copy */}
            <div className="min-w-0 flex-1">
              <div className="vhs-osd-font mb-1.5 text-[10px] font-semibold text-[#C084FC]">
                {currentBeat.channelTag}
              </div>
              <p className="text-[15px] font-semibold leading-snug text-[#F8F3FF] sm:text-base">
                “{currentBeat.text}”
              </p>
            </div>
          </div>

          {/* Glowing Purple / Amber SYSTEM UNLOCKED Badge */}
          {currentBeat.unlockBanner && (
            <div
              className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#FBBF24]/50 px-3 py-2.5"
              style={{
                background:
                  'linear-gradient(90deg, rgba(168, 85, 247, 0.28) 0%, rgba(245, 158, 11, 0.24) 100%)',
                boxShadow:
                  '0 0 20px rgba(168, 85, 247, 0.25), inset 0 1px 0 rgba(254, 243, 199, 0.25)',
              }}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F59E0B]/20 text-[#FDE68A]">
                <Unlock className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="vhs-osd-font flex items-center gap-1 text-[9px] font-bold text-[#FDE68A]">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>SYSTEM UNLOCKED</span>
                </div>
                <div className="font-display truncate text-xs font-bold tracking-wide text-[#FFFBEB] sm:text-[13px]">
                  {currentBeat.unlockBanner}
                </div>
              </div>
            </div>
          )}

          {/* Progress Dots + Action Button */}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {LILBOT_WAKEUP_BEATS.map((beat, idx) => (
                <span
                  key={beat.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === clampedIndex
                      ? 'w-5 bg-[#FBBF24] shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                      : idx < clampedIndex
                        ? 'w-2 bg-[#A855F7]'
                        : 'w-2 bg-white/20'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#FBBF24]/60 px-4 py-2 font-display text-xs font-bold tracking-wider text-[#FFFBEB] transition-transform active:scale-95 sm:text-sm"
              style={{
                background:
                  'linear-gradient(135deg, rgba(147, 51, 234, 0.92) 0%, rgba(217, 119, 6, 0.92) 100%)',
                boxShadow:
                  '0 6px 20px rgba(147, 51, 234, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
              }}
            >
              <span>{isFinalBeat ? 'ENTER SANCTUARY' : 'NEXT ▶'}</span>
              {isFinalBeat && <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
