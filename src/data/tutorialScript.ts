/**
 * ============================================================================
 * GLITCHBORN — TUTORIAL & LILBOT WAKE-UP STORY SCRIPT
 * ============================================================================
 * All cold-open training prompts and Lilbot wake-up dialogue lines live in
 * this single file so you can freely rewrite, expand, or reorder lines as
 * Episode 1 and future story arcs grow—without touching UI or engine code.
 * ============================================================================
 */

import { PlayerProfile, SanctuaryFeatureKey } from './types';

export const ALL_SANCTUARY_FEATURES: SanctuaryFeatureKey[] = [
  'satchel',
  'constellation',
  'lexicon',
  'bounties',
  'forge',
  'portal',
];

/**
 * Returns whether a Sanctuary landmark/feature is unlocked for the given profile.
 * - During `'cold_open'`, returns `false` so ONLY the first Feed King training run is open on fresh boot.
 * - Once `'complete'` (or for legacy saves that already have kills, extractions, or level > 1), returns `true`.
 * - During `'lilbot_wakeup'`, returns `true` as Lilbot progressively unlocks each feature.
 */
export function isFeatureUnlocked(
  profile: PlayerProfile,
  feature: SanctuaryFeatureKey,
): boolean {
  if (profile.tutorialPhase === 'cold_open') {
    return false;
  }
  if (profile.tutorialPhase === 'complete') {
    return true;
  }
  if (
    profile.tutorialPhase === undefined &&
    (profile.totalKills > 0 || profile.totalExtractedRuns > 0 || profile.overallLevel > 1)
  ) {
    return true;
  }
  return (profile.unlockedSanctuaryFeatures ?? []).includes(feature);
}

export interface TrainingPromptStep {
  id: 'move' | 'combat_mp' | 'boost_beat' | 'extract';
  title: string;
  body: string;
}

/**
 * Live training prompts shown during the first Feed King cold-open training broadcast.
 */
export const TRAINING_FEED_KING_STEPS: TrainingPromptStep[] = [
  {
    id: 'move',
    title: 'BASIC LOCOMOTION (ALLEGEDLY)',
    body: 'Press a thumb down to anchor your stick, then drag around it. Yes, walking across bridges—genuinely baffling that this requires a caption.',
  },
  {
    id: 'combat_mp',
    title: 'ELEMENTARY ARCANICS',
    body: 'Your attacks fire themselves; try not to feel flattered. Magic spends MP and halts when dry—Physical strikes siphon it back.',
  },
  {
    id: 'boost_beat',
    title: 'A MODICUM OF RHYTHM',
    body: 'Tap your glowing Boost orb—ideally on the Beat-Ring pulse for +25% power, assuming you possess even remedial timing.',
  },
  {
    id: 'extract',
    title: 'THE CONCEPT OF AN EXIT',
    body: 'Survive the Feed King tape or step through the glowing northern Archway Rift when it opens. Do try to recognize a doorway.',
  },
];

export interface LilbotDialogueBeat {
  id: string;
  speaker: string;
  channelTag: string;
  text: string;
  unlocks?: SanctuaryFeatureKey[];
  unlockBanner?: string;
}

/**
 * Post-training Sanctuary wake-up sequence with Lilbot.
 * Edit text freely here; `unlocks` controls which Sanctuary features light up on each beat.
 */
export const LILBOT_WAKEUP_BEATS: LilbotDialogueBeat[] = [
  {
    id: 'wakeup_intro',
    speaker: 'LILBOT',
    channelTag: 'CH-00 // LILBOT WAKE-UP SIGNAL',
    text: "Oh, hey dipshit, you're finally awake.",
  },
  {
    id: 'unlock_satchel',
    speaker: 'LILBOT',
    channelTag: 'CH-00 // SATCHEL DIAGNOSTIC',
    text: "I genuinely cannot fathom why I'm reduced to explaining your own luggage, yet here we are. Your Glitch-Grid Satchel is unsealed—fit relics together for Resonance, or tap Auto-Synergy if basic geometry proves overly taxing.",
    unlocks: ['satchel'],
    unlockBanner: 'UNLOCKED: GLITCH-GRID SATCHEL',
  },
  {
    id: 'unlock_constellation',
    speaker: 'LILBOT',
    channelTag: 'CH-00 // STAR CHART LINK',
    text: "Next, the Constellation Stars. You earn Skill Points; you spend them for permanent power. Truly revolutionary mechanics—I have no idea why I'm walking you through a skill tree like it's your first day on earth.",
    unlocks: ['constellation'],
    unlockBanner: 'UNLOCKED: CONSTELLATION STARS',
  },
  {
    id: 'unlock_lexicon_bounties',
    speaker: 'LILBOT',
    channelTag: 'CH-00 // ARCHIVE & CONTRACTS',
    text: "I've also unlatched the Bestiary Lexicon and Broadcast Bounties, since you evidently require a little gold star every time you manage not to die. Collect your Shards and SP and spare me the applause.",
    unlocks: ['lexicon', 'bounties'],
    unlockBanner: 'UNLOCKED: LEXICON & BOUNTIES',
  },
  {
    // [Story dialogue placeholder — ready for Episode 1 script expansion]
    id: 'unlock_forge_portal',
    speaker: 'LILBOT',
    channelTag: 'CH-00 // FULL DECK ONLINE',
    text: "Finally, Lager Bot's Relic Forge and the full Broadcast Deck—Tape 02 and whatever wretched signals follow. You should already know all of this, so kindly stop staring at me and go ruin the ratings.",
    unlocks: ['forge', 'portal'],
    unlockBanner: 'UNLOCKED: RELIC FORGE & FULL TAPE DECK',
  },
];
