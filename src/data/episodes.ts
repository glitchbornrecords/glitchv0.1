export interface VhsBroadcastProfile {
  tapeCode: string;
  channelLabel: string;
  cassetteAccent: string;
  tintOverlay: string;
  scanlineAlpha: number;
  rgbSplitPrimary: string;
  rgbSplitSecondary: string;
  trackingBurstColor: string;
  genreFlavor: string;
}

export interface EpisodeTapeManifest {
  episodeIndex: number;
  trackId: string;
  tapeCode: string;
  channelLabel: string;
  title: string;
  subtitle: string;
  genreTag: string;
  vhsProfile: VhsBroadcastProfile;
  fivePlateSpec: {
    surfaces: string;
    landmarks: string;
    propsDecals: string;
    enemies: string;
    bosses: string;
  };
  storyBeats: string[];
  unlockHighlights: string[];
  questHookIds: string[];
  seasonEligible: boolean;
}

export const EPISODE_TAPES: EpisodeTapeManifest[] = [
  {
    episodeIndex: 1,
    trackId: 'track_01_feed_king',
    tapeCode: 'TAPE 01',
    channelLabel: 'CH-01',
    title: 'Feed King',
    subtitle: 'Chasm Clifftop Courtyard · 140 BPM · Grim Ink-Comic Broadcast',
    genreTag: 'Tech-Occult Satire',
    vhsProfile: {
      tapeCode: 'TAPE 01',
      channelLabel: 'CH-01',
      cassetteAccent: '#B347FF',
      tintOverlay: 'rgba(18, 12, 32, 0.24)',
      scanlineAlpha: 0.16,
      rgbSplitPrimary: '#B347FF',
      rgbSplitSecondary: '#22E5FF',
      trackingBurstColor: '#D946EF',
      genreFlavor: 'Grim Ink-Comic Chasm Obsidian + Glitch Violet / Cyan Static',
    },
    fivePlateSpec: {
      surfaces: 'Cracked obsidian flagstones, black-water causeway, twin stone choke-bridges',
      landmarks: 'Northern extraction stone archway, sunken ossuary pit, four lit ritual braziers',
      propsDecals: 'Mossy broken gothic planters, glowing sigil cracks, drifting ash embers',
      enemies: 'Doomscroll Drone, Bot-Farm Caster, Moderation Brute',
      bosses: 'Proxy Hound (Mini), Feed King (Main), Overclocked Sovereign (Encore)',
    },
    storyBeats: [
      'Signal lock on CH-01: cursed algorithmic feed leaks across the clifftop courtyard.',
      'Mid-song Proxy Hound breach tests the causeway bridges under violet VHS static.',
      'Climax coronation: dethrone the Feed King and extract through the northern stone archway.',
    ],
    unlockHighlights: [
      'Rift Tier progression & stacked Gothic Risk Contracts',
      'Reaper Shroud hero cosmetic milestone',
      'Track 01 Mastery ranks & Encore Overclocked Sovereign loop',
    ],
    questHookIds: ['bounty_feed_king_clear', 'mastery_track_01', 'ach_first_boss_extract'],
    seasonEligible: true,
  },
  {
    episodeIndex: 2,
    trackId: 'track_02_fateful',
    tapeCode: 'TAPE 02',
    channelLabel: 'CH-02',
    title: 'Fateful',
    subtitle: 'Stormy Midnight Trauma Ward · 108 BPM · Haunted Clinical Signal',
    genreTag: 'Solemn Haunted ER',
    vhsProfile: {
      tapeCode: 'TAPE 02',
      channelLabel: 'CH-02',
      cassetteAccent: '#FF8A2B',
      tintOverlay: 'rgba(11, 24, 34, 0.26)',
      scanlineAlpha: 0.18,
      rgbSplitPrimary: '#FF8A2B',
      rgbSplitSecondary: '#38BDF8',
      trackingBurstColor: '#F97316',
      genreFlavor: 'Stormy Midnight Ward Teal + Blood-Amber / Frost Cyan Static',
    },
    fivePlateSpec: {
      surfaces: 'Wet checkered hospital linoleum, storm-lit corridor tiles, fractured MRI floor',
      landmarks: 'Central Nurses Station island, MRI hazard crater, gothic double EXIT doors',
      propsDecals: 'Weathered rolling hospital gurneys, flickering emergency red sconces, rain streaks',
      enemies: 'Flatline Wisp, IV-Drip Phantom, Code-Blue Warden, Fluorescent Shade',
      bosses: 'Code Black (Mini), Waiting Room Reaper (Main), Shattered Heart (Encore)',
    },
    storyBeats: [
      'Midnight triage broadcast on CH-02 as lightning fractures the emergency ward.',
      'Code Black surge traps the ambulance bay beneath blood-amber tracking distortion.',
      'Chief Surgeon vigil: survive the Waiting Room Reaper and walk out the double EXIT doors.',
    ],
    unlockHighlights: [
      'Cursed CRT Drone Lilbot skin & Track 02 Mastery ladder',
      'High-Risk ICU Encore loop against Shattered Heart',
      'Clinical highbrow extraction & flatline verdict decks',
    ],
    questHookIds: ['bounty_fateful_clear', 'mastery_track_02', 'ach_reaper_discharge'],
    seasonEligible: true,
  },
  {
    episodeIndex: 3,
    trackId: 'track_03_cursery_rhymez',
    tapeCode: 'TAPE 03',
    channelLabel: 'CH-03',
    title: 'Cursery Rhymez',
    subtitle: 'Encrypted Signal · Twisted Carnival Mid-Ground · Coming Soon',
    genreTag: 'Twisted Carnival / Signal Static',
    vhsProfile: {
      tapeCode: 'TAPE 03',
      channelLabel: 'CH-03',
      cassetteAccent: '#F43F5E',
      tintOverlay: 'rgba(28, 10, 22, 0.30)',
      scanlineAlpha: 0.22,
      rgbSplitPrimary: '#F43F5E',
      rgbSplitSecondary: '#FACC15',
      trackingBurstColor: '#FB7185',
      genreFlavor: 'Twisted Carnival Crimson + Wax-Gold / Dead-Channel Static',
    },
    fivePlateSpec: {
      surfaces: 'Warped boardwalk planks, rain-slicked midway cobblestones, cracked circus ring',
      landmarks: 'Shattered carousel hub, neon funhouse mirror gate, rusted ticket booth archway',
      propsDecals: 'Torn bunting pennants, overturned popcorn carts, chalk nursery-rhyme sigils',
      enemies: 'Clockwork Barker, Balloon Wraith, Tin-Drum Jester, Mirror-Maze Stalker',
      bosses: 'Ringmaster Hollow (Mini), Calliope Butcher (Main), Grand Carousel Maw (Encore)',
    },
    storyBeats: [
      'ENCRYPTED BROADCAST — CH-03 carrier wave detected beneath white noise.',
      'Modular 5-plate VHS template stub ready for Season 02 tape insertion.',
      'Decode signal fragments in upcoming playtest builds to unlock the midway gate.',
    ],
    unlockHighlights: [
      'Plug-and-play Season 02 episode slot (5-plate pipeline ready)',
      'Encrypted carnival relic pool & cursed calliope boss deck',
      'Future seasonal leaderboard & tape-rack challenge track',
    ],
    questHookIds: ['teaser_ch03_signal_lock'],
    seasonEligible: false,
  },
];

export function getEpisodeByTrackId(trackId: string): EpisodeTapeManifest {
  return (
    EPISODE_TAPES.find((ep) => ep.trackId === trackId) ?? EPISODE_TAPES[0]
  );
}

export function getVhsProfileForTrack(trackId: string): VhsBroadcastProfile {
  return getEpisodeByTrackId(trackId).vhsProfile;
}
