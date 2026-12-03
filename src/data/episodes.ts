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
    subtitle: 'Encrypted Signal · Possessed Dollhouse & Nursery · Coming Soon',
    genreTag: 'Possessed Dollhouse / Haunted Toys',
    vhsProfile: {
      tapeCode: 'TAPE 03',
      channelLabel: 'CH-03',
      cassetteAccent: '#EC4899',
      tintOverlay: 'rgba(26, 12, 26, 0.30)',
      scanlineAlpha: 0.22,
      rgbSplitPrimary: '#EC4899',
      rgbSplitSecondary: '#C084FC',
      trackingBurstColor: '#F472B6',
      genreFlavor: 'Antique Porcelain Rose + Bruised Lavender / Music-Box Static',
    },
    fivePlateSpec: {
      surfaces: 'Warped miniature dollhouse hardwood, cracked porcelain nursery tile, peeling floral wallpaper floors',
      landmarks: 'Oversized attic staircase landing, music-box crib island, glowing nursery toybox rift',
      propsDecals: 'Scattered wooden alphabet blocks, shattered porcelain doll heads, tangled marionette strings, crayon sigils',
      enemies: 'Porcelain Stalker, Wind-Up Razor Soldier, Jack-in-the-Box Mimic, Stitched Plush Horror',
      bosses: 'Clockwork Matron (Mini), The Porcelain Matriarch (Main), Grand Dollhouse Maw (Encore)',
    },
    storyBeats: [
      'ENCRYPTED BROADCAST — CH-03 nursery chime leaks from a haunted dollhouse attic.',
      'Possessed porcelain dolls, wind-up soldiers, and stitched toybox horrors patrol the warped floorboards.',
      'Modular 5-plate VHS template locked for Tape 03: survive the nursery rhyme and escape the toybox rift.',
    ],
    unlockHighlights: [
      'Plug-and-play Tape 03 episode slot (5-plate dollhouse pipeline ready)',
      'Cursed toybox relic pool & possessed porcelain boss deck',
      'Future seasonal leaderboard & tape-rack challenge track',
    ],
    questHookIds: ['teaser_ch03_signal_lock'],
    seasonEligible: false,
  },
  {
    episodeIndex: 4,
    trackId: 'track_04_project_black',
    tapeCode: 'TAPE 04',
    channelLabel: 'CH-04',
    title: 'Project Black',
    subtitle: 'Encrypted Signal · Crumbling Portrait Castle · Coming Soon',
    genreTag: 'Metal · Shadow Phantom Love',
    vhsProfile: {
      tapeCode: 'TAPE 04',
      channelLabel: 'CH-04',
      cassetteAccent: '#DC2626',
      tintOverlay: 'rgba(22, 8, 12, 0.34)',
      scanlineAlpha: 0.24,
      rgbSplitPrimary: '#DC2626',
      rgbSplitSecondary: '#F97316',
      trackingBurstColor: '#EF4444',
      genreFlavor: 'Obsidian Dark-Geometry Ash + Rising Fever Crimson / Collapse Static',
    },
    fivePlateSpec: {
      surfaces: 'Fractured obsidian dark-geometry flagstones, iron-nail causeways, crumbling castle hall masonry',
      landmarks: 'Leaning hung portrait bolted to a crumbling wall, echoing gothic throne nave, collapsing parapet breach',
      propsDecals: 'Driven iron nails in stone geometry, shattered gilded picture frames, rising fever embers, falling ash dust',
      enemies: 'Iron-Nail Wraith, Dark Geometry Shade, Hallway Echo Stalker, Dead-Eyed Fever Phantom',
      bosses: 'The Hung Portrait (Mini), Hollow Architect (Main), Sovereign of the Fall (Encore)',
    },
    storyBeats: [
      '"You\'re the nail in me, my dark geometry — the echo in the hall is waiting for the fall."',
      '"The fever starts to rise behind those dead eyes" as shadow phantoms converge down the collapsing nave.',
      '"I built a castle just to watch it fall — I let the hung portrait hang on the crumbling wall."',
    ],
    unlockHighlights: [
      'Plug-and-play Tape 04 Metal episode slot (5-plate dark-geometry pipeline ready)',
      'Shadow-phantom relic pool & crumbling castle boss deck',
      'Heavy-breakdown VHS tracking bursts & seasonal mastery ladder',
    ],
    questHookIds: ['teaser_ch04_project_black'],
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
