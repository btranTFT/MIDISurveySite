export type Condition = 'original' | 'remapped' | 'remapped_ml'
export type VersionSlot = 'A' | 'B' | 'C'
export type VersionLabel = 'Original' | 'Version A' | 'Version B'

export interface TrackVersion {
  label: VersionLabel
  condition: Condition
  frequency: number
  audioSrc: string
}

export interface Track {
  id: string
  title: string
  targetStyle: string
  artwork: string
  color: string
  versions: TrackVersion[]
}

const root = '/audio/Tracks4Survey'

export const tracks: Track[] = [
  {
    id: 'track01', title: 'SSBM Menu 1', targetStyle: 'Nintendo DS (NDS)', artwork: `${root}/1_SSBM_Menu1/IMAGE_SSBM_Menu1.jpeg`, color: '#a78bfa',
    versions: [
      { label: 'Original', condition: 'original', frequency: 220, audioSrc: `${root}/1_SSBM_Menu1/ORIGINAL_SSBB-MeleeMenu_1.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 277, audioSrc: `${root}/1_SSBM_Menu1/NDSremap_SSBB-MeleeMenu_1.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 330, audioSrc: `${root}/1_SSBM_Menu1/ML_NDS_SSBB-MeleeMenu_1.mp3` },
    ],
  },
  {
    id: 'track02', title: 'Valorant Menu', targetStyle: 'Game Boy Advance (GBA)', artwork: `${root}/2_ValorantMenu/IMAGE_Valorant.jpg`, color: '#65c9d2',
    versions: [
      { label: 'Original', condition: 'original', frequency: 232, audioSrc: `${root}/2_ValorantMenu/ORIGINAL_Valorant.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 289, audioSrc: `${root}/2_ValorantMenu/GBAremap_Valorant.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 342, audioSrc: `${root}/2_ValorantMenu/ML_GBA_Valorant.mp3` },
    ],
  },
  {
    id: 'track03', title: 'Sweden', targetStyle: 'Game Boy Advance (GBA)', artwork: `${root}/3_C418Sweden/IMAGE_C418.jpg`, color: '#f3a989',
    versions: [
      { label: 'Original', condition: 'original', frequency: 244, audioSrc: `${root}/3_C418Sweden/ORIGINAL_C418Sweden.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 301, audioSrc: `${root}/3_C418Sweden/GBAremap_C418Sweden.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 354, audioSrc: `${root}/3_C418Sweden/ML_GBA_C418Sweden.mp3` },
    ],
  },
  {
    id: 'track04', title: 'Rage Awakened', targetStyle: 'Game Boy Advance (GBA)', artwork: `${root}/4_RageAwakened/IMAGE_RageAwakened.jpg`, color: '#97a5f5',
    versions: [
      { label: 'Original', condition: 'original', frequency: 256, audioSrc: `${root}/4_RageAwakened/ORIGINAL_RageAwakened.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 313, audioSrc: `${root}/4_RageAwakened/GBAremap_RageAwakened.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 366, audioSrc: `${root}/4_RageAwakened/ML_GBA_RageAwakened.mp3` },
    ],
  },
  {
    id: 'track05', title: 'Wii Sports Club', targetStyle: 'Nintendo DS (NDS)', artwork: `${root}/5_WiiSportsClub/IMAGE_WiiSportsClub.jpg`, color: '#d2bb7d',
    versions: [
      { label: 'Original', condition: 'original', frequency: 268, audioSrc: `${root}/5_WiiSportsClub/ORIGINAL_WiiSportsClub.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 325, audioSrc: `${root}/5_WiiSportsClub/NDSremap_Wii_Sports_Club_Main_Theme.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 378, audioSrc: `${root}/5_WiiSportsClub/ML_NDS_Wii_Sports_Club.mp3` },
    ],
  },
  {
    id: 'track06', title: 'Halo Theme', targetStyle: 'Super Nintendo Entertainment System (SNES)', artwork: `${root}/6_HaloTheme/IMAGE_HaloCE.jpg`, color: '#a78bfa',
    versions: [
      { label: 'Original', condition: 'original', frequency: 280, audioSrc: `${root}/6_HaloTheme/ORIGINAL_Halo.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 337, audioSrc: `${root}/6_HaloTheme/SNESremap_Halo.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 390, audioSrc: `${root}/6_HaloTheme/ML_SNES_Halo.mp3` },
    ],
  },
  {
    id: 'track07', title: 'Wii Shop', targetStyle: 'Super Nintendo Entertainment System (SNES)', artwork: `${root}/7_WiiShop/IMAGE_WiiShop.jpg`, color: '#65c9d2',
    versions: [
      { label: 'Original', condition: 'original', frequency: 292, audioSrc: `${root}/7_WiiShop/ORIGINAL_WiiShop.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 349, audioSrc: `${root}/7_WiiShop/SNESremap_WiiShop.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 402, audioSrc: `${root}/7_WiiShop/ML_SNES_WiiShop.mp3` },
    ],
  },
  {
    id: 'track08', title: 'Team Rocket', targetStyle: 'Game Boy Advance (GBA)', artwork: `${root}/8_TeamRocket/IMAGE_TeamRocket.jpg`, color: '#f3a989',
    versions: [
      { label: 'Original', condition: 'original', frequency: 304, audioSrc: `${root}/8_TeamRocket/ORIGINAL_TeamRocket.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 361, audioSrc: `${root}/8_TeamRocket/GBAremap_TeamRocket.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 414, audioSrc: `${root}/8_TeamRocket/ML_GBA_TeamRocket.mp3` },
    ],
  },
  {
    id: 'track09', title: 'Ghostly Galaxy', targetStyle: 'Super Nintendo Entertainment System (SNES)', artwork: `${root}/9_SMG_GhostlyGalaxy/IMAGE_GhostlyGalaxy.jpg`, color: '#97a5f5',
    versions: [
      { label: 'Original', condition: 'original', frequency: 316, audioSrc: `${root}/9_SMG_GhostlyGalaxy/ORIGINAL_GhostlyGalaxy.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 373, audioSrc: `${root}/9_SMG_GhostlyGalaxy/SNESremap_GhostlyGalaxy.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 426, audioSrc: `${root}/9_SMG_GhostlyGalaxy/ML_SNES_GhostlyGalaxy.mp3` },
    ],
  },
  {
    id: 'track10', title: 'Fireflies', targetStyle: 'Game Boy Advance (GBA)', artwork: `${root}/10_Fireflies/IMAGE_Fireflies.jpg`, color: '#d2bb7d',
    versions: [
      { label: 'Original', condition: 'original', frequency: 328, audioSrc: `${root}/10_Fireflies/ORIGINAL_Fireflies.mp3` },
      { label: 'Version A', condition: 'remapped', frequency: 385, audioSrc: `${root}/10_Fireflies/GBAremap_Fireflies.mp3` },
      { label: 'Version B', condition: 'remapped_ml', frequency: 438, audioSrc: `${root}/10_Fireflies/ML_GBA_Fireflies.mp3` },
    ],
  },
]

export const versionLabels: VersionLabel[] = ['Original', 'Version A', 'Version B']
export const versionSlots: VersionSlot[] = ['A', 'B', 'C']