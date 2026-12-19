// Dual-Mode Cue Lab Studio (CUE LAB single-deck programmer <-> DJ MODE dual deck + logo-free DJM-S11 vertical mixer)

(function (global) {
  const PHRASE_DEFS = {
    INTRO: { label: 'INTRO', color: '#00f0ff', fill: 'rgba(0, 240, 255, 0.16)', min: 1, max: 3, def: 2, kickOff: true, clapOff: true },
    VERSE: { label: 'VERSE', color: '#22e58a', fill: 'rgba(34, 229, 138, 0.16)', min: 5, max: 11, def: 8, kickOff: false, clapOff: true },
    CHORUS: { label: 'CHORUS', color: '#ff7043', fill: 'rgba(255, 112, 67, 0.18)', min: 11, max: 15, def: 13, kickOff: false, clapOff: false },
    BREAKDOWN: { label: 'BREAKDOWN', color: '#b86bff', fill: 'rgba(184, 107, 255, 0.18)', min: 1, max: 6, def: 4, kickOff: true, clapOff: true },
    BUILD: { label: 'BUILD', color: '#ffb020', fill: 'rgba(255, 176, 32, 0.18)', min: 11, max: 16, def: 14, kickOff: true, clapOff: false },
    DROP: { label: 'DROP', color: '#ff2e88', fill: 'rgba(255, 46, 136, 0.20)', min: 15, max: 20, def: 18, kickOff: false, clapOff: false },
    OUTRO: { label: 'OUTRO', color: '#7b93b8', fill: 'rgba(123, 147, 184, 0.16)', min: 1, max: 5, def: 2, kickOff: true, clapOff: true }
  };
  const PHRASE_ORDER = ['INTRO', 'VERSE', 'CHORUS', 'BREAKDOWN', 'BUILD', 'DROP', 'OUTRO'];

  const SKIN_ORDER = ['NEON', 'SUNSET', 'CARBON', 'ACID', 'HUGHES', 'SPACEX', 'JOBS', 'EINSTEIN', 'TR808', 'AG'];
  const SKIN_PRESETS = {
    NEON: {
      id: 'NEON', skinName: 'NEON', badgePrefix: 'CUE LAB', isLight: false,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'linear-gradient(180deg, rgba(16, 22, 34, 0.96) 0%, rgba(8, 12, 20, 0.98) 100%)',
      mixerBg: 'linear-gradient(180deg, #212734 0%, #131821 48%, #0c1017 100%)',
      laneBg: 'rgba(5, 9, 17, 0.86)', waveBg: '#04070d',
      bezelBg: '#050810', bezelBorder: '#354156',
      border: 'rgba(0, 240, 255, 0.55)', mixerBorder: 'rgba(0, 240, 255, 0.40)',
      glow: 'rgba(0, 240, 255, 0.18)', text: '#eaf2ff', label: 'rgba(198, 220, 248, 0.90)',
      btnBg: 'linear-gradient(180deg, #1b2436 0%, #111724 100%)', btnText: '#dcebff', btnBorder: 'rgba(120, 165, 225, 0.40)',
      meterBg: '#060a12', segIdleBg: 'linear-gradient(180deg, #1b2230 0%, #10151f 100%)', segIdleBorder: 'rgba(120, 155, 205, 0.30)',
      accentA: '#00f0ff', accentABg: 'rgba(0, 240, 255, 0.18)', accentABorder: 'rgba(0, 240, 255, 0.62)',
      accentB: '#ff2e88', accentBSoft: '#ff6aa9', accentBBg: 'rgba(255, 46, 136, 0.16)', accentBBorder: 'rgba(255, 46, 136, 0.68)',
      gold: '#ffc323', goldBg: 'rgba(255, 195, 35, 0.16)', goldBorder: 'rgba(255, 195, 35, 0.80)',
      knobDark: '#1b202b', knobDarkStroke: '#4a5364', knobSilver: '#d8e4f5', knobSilverStroke: '#6c7990',
      faderCap: 'linear-gradient(180deg, #626c7d 0%, #242a35 45%, #e8effa 50%, #242a35 55%, #515a69 100%)',
      xfCap: 'linear-gradient(90deg, #626c7d 0%, #242a35 45%, #ffffff 50%, #242a35 55%, #515a69 100%)',
      waveLow: 'rgba(255, 92, 64, 0.76)', waveMidA: 'rgba(0, 240, 255, 0.78)', waveMidB: 'rgba(255, 86, 178, 0.78)', waveHigh: 'rgba(245, 250, 255, 0.62)',
      gridLine: 'rgba(255, 255, 255, 0.22)', gridSub: 'rgba(255, 255, 255, 0.07)', gridText: 'rgba(215, 232, 255, 0.78)',
      s11Bg: '#04070e', s11Header: '#0c1220', playhead: '#ffffff',
      tiers: ['#00f0ff', '#22e58a', '#ffb020', '#ff2e88'],
      vu: ['#22e58a', '#22e58a', '#22e58a', '#22e58a', '#22e58a', '#22e58a', '#ffc323', '#ffc323', '#ffc323', '#ff5844', '#ff5844', '#ff2e88'],
      hudBg: 'rgba(10, 12, 18, 0.78)', hudBorder: 'rgba(0, 240, 255, 0.50)', hudText: '#00f0ff', hudAlt: '#ffc323', hudPink: '#ff70d8'
    },
    SUNSET: {
      id: 'SUNSET', skinName: 'SUNSET', badgePrefix: 'MIAMI CHROME', isLight: false,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 3px), linear-gradient(180deg, #4b2b45 0%, #2b162d 50%, #1d0e20 100%)',
      mixerBg: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px), linear-gradient(180deg, #56324d 0%, #341a34 48%, #211023 100%)',
      laneBg: 'rgba(16, 7, 20, 0.86)', waveBg: '#0b0410',
      bezelBg: '#0c0510', bezelBorder: '#b8828e',
      border: 'rgba(255, 176, 160, 0.75)', mixerBorder: 'rgba(255, 198, 168, 0.65)',
      glow: 'rgba(255, 77, 148, 0.24)', text: '#fff2f7', label: 'rgba(255, 220, 232, 0.92)',
      btnBg: 'linear-gradient(180deg, #3c1e3b 0%, #251126 100%)', btnText: '#ffe8f0', btnBorder: 'rgba(255, 172, 194, 0.45)',
      meterBg: '#120716', segIdleBg: 'linear-gradient(180deg, #2d162d 0%, #1a0c1c 100%)', segIdleBorder: 'rgba(255, 185, 208, 0.30)',
      accentA: '#ff9234', accentABg: 'rgba(255, 146, 52, 0.20)', accentABorder: 'rgba(255, 146, 52, 0.74)',
      accentB: '#ff3d8b', accentBSoft: '#ff7db6', accentBBg: 'rgba(255, 61, 139, 0.20)', accentBBorder: 'rgba(255, 61, 139, 0.74)',
      gold: '#ffd27d', goldBg: 'rgba(255, 210, 125, 0.18)', goldBorder: 'rgba(255, 210, 125, 0.85)',
      knobDark: '#2c1828', knobDarkStroke: '#8d5b76', knobSilver: '#f7d8cc', knobSilverStroke: '#a97268',
      faderCap: 'linear-gradient(180deg, #e7b8a8 0%, #5c3645 45%, #fff5f0 50%, #5c3645 55%, #b87e70 100%)',
      xfCap: 'linear-gradient(90deg, #e7b8a8 0%, #5c3645 45%, #fff5f0 50%, #5c3645 55%, #b87e70 100%)',
      waveLow: 'rgba(255, 84, 72, 0.82)', waveMidA: 'rgba(255, 174, 66, 0.84)', waveMidB: 'rgba(255, 72, 168, 0.82)', waveHigh: 'rgba(255, 238, 224, 0.68)',
      gridLine: 'rgba(255, 200, 180, 0.24)', gridSub: 'rgba(255, 200, 180, 0.08)', gridText: 'rgba(255, 226, 214, 0.82)',
      s11Bg: '#100614', s11Header: '#241028', playhead: '#fff4ec',
      tiers: ['#ffd27d', '#ff9e44', '#ff5277', '#d946ef'],
      vu: ['#ffcf6b', '#ffcf6b', '#ffcf6b', '#ffcf6b', '#ff9e44', '#ff9e44', '#ff704d', '#ff704d', '#ff4d94', '#ff4d94', '#f43f5e', '#e11d48'],
      hudBg: 'rgba(28, 11, 29, 0.82)', hudBorder: 'rgba(255, 146, 52, 0.62)', hudText: '#ffb36b', hudAlt: '#ffd27d', hudPink: '#ff6ca8'
    },
    CARBON: {
      id: 'CARBON', skinName: 'CARBON', badgePrefix: 'AERO CARBON', isLight: false,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, #12161d 2px, #12161d 6px)',
      mixerBg: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, #151a22 2px, #151a22 6px)',
      laneBg: 'rgba(9, 12, 17, 0.88)', waveBg: '#06080b',
      bezelBg: '#06080b', bezelBorder: '#495362',
      border: 'rgba(255, 170, 0, 0.62)', mixerBorder: 'rgba(155, 172, 196, 0.45)',
      glow: 'rgba(255, 170, 0, 0.16)', text: '#e8edf5', label: 'rgba(195, 206, 222, 0.90)',
      btnBg: 'linear-gradient(180deg, #252b35 0%, #161a21 100%)', btnText: '#d9e2ee', btnBorder: 'rgba(130, 146, 168, 0.42)',
      meterBg: '#080b10', segIdleBg: 'linear-gradient(180deg, #1d222b 0%, #11141a 100%)', segIdleBorder: 'rgba(135, 150, 170, 0.28)',
      accentA: '#38d9ff', accentABg: 'rgba(56, 217, 255, 0.16)', accentABorder: 'rgba(56, 217, 255, 0.65)',
      accentB: '#ff6a2b', accentBSoft: '#ff9666', accentBBg: 'rgba(255, 106, 43, 0.18)', accentBBorder: 'rgba(255, 106, 43, 0.68)',
      gold: '#ffaa00', goldBg: 'rgba(255, 170, 0, 0.16)', goldBorder: 'rgba(255, 170, 0, 0.85)',
      knobDark: '#16191f', knobDarkStroke: '#525b68', knobSilver: '#9aa4b2', knobSilverStroke: '#4c5460',
      faderCap: 'linear-gradient(180deg, #4b525e 0%, #171a20 45%, #ffaa00 50%, #171a20 55%, #3c424d 100%)',
      xfCap: 'linear-gradient(90deg, #4b525e 0%, #171a20 45%, #ffaa00 50%, #171a20 55%, #3c424d 100%)',
      waveLow: 'rgba(255, 106, 43, 0.78)', waveMidA: 'rgba(56, 217, 255, 0.78)', waveMidB: 'rgba(255, 170, 0, 0.80)', waveHigh: 'rgba(235, 242, 250, 0.58)',
      gridLine: 'rgba(210, 220, 235, 0.20)', gridSub: 'rgba(210, 220, 235, 0.06)', gridText: 'rgba(200, 212, 228, 0.75)',
      s11Bg: '#06080b', s11Header: '#12161d', playhead: '#ffffff',
      tiers: ['#38d9ff', '#2dd4bf', '#ffaa00', '#ff4d2e'],
      vu: ['#38d9ff', '#38d9ff', '#38d9ff', '#38d9ff', '#2dd4bf', '#2dd4bf', '#ffaa00', '#ffaa00', '#ffaa00', '#ff6a2b', '#ff6a2b', '#ef4444'],
      hudBg: 'rgba(14, 17, 22, 0.84)', hudBorder: 'rgba(255, 170, 0, 0.55)', hudText: '#38d9ff', hudAlt: '#ffaa00', hudPink: '#ff7d47'
    },
    ACID: {
      id: 'ACID', skinName: 'TOKYO ACID', badgePrefix: 'SHIBUYA ACID', isLight: false,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'linear-gradient(180deg, rgba(10, 14, 8, 0.94) 0%, rgba(12, 4, 20, 0.97) 100%)',
      mixerBg: 'linear-gradient(180deg, #131c0d 0%, #10081c 55%, #07050c 100%)',
      laneBg: 'rgba(8, 12, 8, 0.76)', waveBg: 'rgba(4, 7, 5, 0.95)',
      bezelBg: '#040804', bezelBorder: '#64a818',
      border: 'rgba(168, 255, 0, 0.65)', mixerBorder: 'rgba(196, 77, 255, 0.48)',
      glow: 'rgba(168, 255, 0, 0.20)', text: '#ebffd8', label: 'rgba(205, 255, 165, 0.86)',
      btnBg: 'rgba(15, 24, 12, 0.90)', btnText: '#d8ff9e', btnBorder: 'rgba(168, 255, 0, 0.36)',
      meterBg: 'rgba(7, 12, 7, 0.85)', segIdleBg: 'rgba(168, 255, 0, 0.08)', segIdleBorder: 'rgba(168, 255, 0, 0.26)',
      accentA: '#a8ff00', accentABg: 'rgba(168, 255, 0, 0.20)', accentABorder: 'rgba(168, 255, 0, 0.72)',
      accentB: '#c44dff', accentBSoft: '#df94ff', accentBBg: 'rgba(196, 77, 255, 0.20)', accentBBorder: 'rgba(196, 77, 255, 0.72)',
      gold: '#f6ff4d', goldBg: 'rgba(246, 255, 77, 0.18)', goldBorder: 'rgba(246, 255, 77, 0.82)',
      knobDark: '#171d14', knobDarkStroke: '#5b8a26', knobSilver: '#d8f2c2', knobSilverStroke: '#6d9942',
      faderCap: 'linear-gradient(180deg, #527236 0%, #172010 45%, #a8ff00 50%, #172010 55%, #415c2a 100%)',
      xfCap: 'linear-gradient(90deg, #527236 0%, #172010 45%, #a8ff00 50%, #172010 55%, #415c2a 100%)',
      waveLow: 'rgba(196, 77, 255, 0.80)', waveMidA: 'rgba(168, 255, 0, 0.84)', waveMidB: 'rgba(0, 255, 190, 0.80)', waveHigh: 'rgba(250, 255, 235, 0.65)',
      gridLine: 'rgba(168, 255, 0, 0.24)', gridSub: 'rgba(168, 255, 0, 0.08)', gridText: 'rgba(210, 255, 150, 0.82)',
      s11Bg: '#040905', s11Header: '#111a0b', playhead: '#ffffff',
      tiers: ['#00ffbf', '#a8ff00', '#f6ff4d', '#c44dff'],
      vu: ['#00ffbf', '#00ffbf', '#00ffbf', '#00ffbf', '#a8ff00', '#a8ff00', '#a8ff00', '#f6ff4d', '#f6ff4d', '#ff4dd2', '#c44dff', '#c44dff'],
      hudBg: 'rgba(10, 16, 10, 0.82)', hudBorder: 'rgba(168, 255, 0, 0.60)', hudText: '#a8ff00', hudAlt: '#f6ff4d', hudPink: '#df80ff'
    },
    HUGHES: {
      id: 'HUGHES', skinName: 'HUGHES 47', badgePrefix: 'AVIATOR 1947', isLight: false,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'linear-gradient(180deg, #323c35 0%, #222a24 52%, #181e1a 100%)',
      mixerBg: 'linear-gradient(180deg, #37433a 0%, #252e27 52%, #19201b 100%)',
      laneBg: 'rgba(14, 22, 16, 0.88)', waveBg: '#04120a',
      bezelBg: '#05140c', bezelBorder: '#9c7144',
      border: 'rgba(166, 108, 56, 0.95)', mixerBorder: 'rgba(166, 108, 56, 0.88)',
      glow: 'rgba(94, 242, 157, 0.16)', text: '#f6ebd2', label: 'rgba(235, 218, 180, 0.92)',
      btnBg: 'linear-gradient(180deg, #39443c 0%, #222a24 100%)', btnText: '#f2e4c2', btnBorder: 'rgba(196, 158, 96, 0.48)',
      meterBg: '#0a1610', segIdleBg: 'linear-gradient(180deg, #273029 0%, #161d18 100%)', segIdleBorder: 'rgba(196, 158, 96, 0.32)',
      accentA: '#5ef29d', accentABg: 'rgba(94, 242, 157, 0.16)', accentABorder: 'rgba(94, 242, 157, 0.65)',
      accentB: '#ff9642', accentBSoft: '#ffb77a', accentBBg: 'rgba(255, 150, 66, 0.18)', accentBBorder: 'rgba(255, 150, 66, 0.70)',
      gold: '#ffd06b', goldBg: 'rgba(255, 208, 107, 0.18)', goldBorder: 'rgba(255, 208, 107, 0.85)',
      knobDark: '#1b1815', knobDarkStroke: '#8d6c44', knobSilver: '#d8c59e', knobSilverStroke: '#735736',
      faderCap: 'linear-gradient(180deg, #b8945e 0%, #3d2c1b 45%, #fff0cf 50%, #3d2c1b 55%, #997744 100%)',
      xfCap: 'linear-gradient(90deg, #b8945e 0%, #3d2c1b 45%, #fff0cf 50%, #3d2c1b 55%, #997744 100%)',
      waveLow: 'rgba(255, 152, 68, 0.75)', waveMidA: 'rgba(94, 242, 157, 0.84)', waveMidB: 'rgba(255, 208, 107, 0.82)', waveHigh: 'rgba(235, 255, 232, 0.56)',
      gridLine: 'rgba(94, 242, 157, 0.25)', gridSub: 'rgba(94, 242, 157, 0.08)', gridText: 'rgba(182, 248, 205, 0.82)',
      s11Bg: '#04130b', s11Header: '#13261a', playhead: '#fff4d4',
      tiers: ['#5ef29d', '#a3f77b', '#ffd06b', '#ff7043'],
      vu: ['#5ef29d', '#5ef29d', '#5ef29d', '#5ef29d', '#a3f77b', '#a3f77b', '#ffd06b', '#ffd06b', '#ffd06b', '#ff8c42', '#ff8c42', '#ff4d2e'],
      hudBg: 'rgba(25, 31, 26, 0.88)', hudBorder: 'rgba(196, 146, 82, 0.72)', hudText: '#7bf2aa', hudAlt: '#ffd06b', hudPink: '#ffb070'
    },
    SPACEX: {
      id: 'SPACEX', skinName: 'STARSHIP', badgePrefix: 'ORBITAL MK-II', isLight: false, isMetallic: true,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, rgba(0,0,0,0.03) 1px, rgba(0,0,0,0.03) 2px), linear-gradient(180deg, #565f6b 0%, #373f49 22%, #242a32 72%, #181c22 100%)',
      mixerBg: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.038) 0px, rgba(255,255,255,0.038) 1px, rgba(0,0,0,0.04) 1px, rgba(0,0,0,0.04) 2px), linear-gradient(180deg, #8b94a0 0%, #646d79 18%, #77808d 50%, #525a64 85%, #6d7683 100%)',
      laneBg: 'rgba(9, 13, 20, 0.90)', waveBg: '#060a10',
      bezelBg: '#05080d', bezelBorder: '#6e7b8c',
      border: 'rgba(215, 226, 240, 0.68)', mixerBorder: 'rgba(235, 242, 250, 0.72)',
      glow: 'rgba(76, 201, 255, 0.22)', text: '#edf4ff', label: '#dbe7f6',
      btnBg: 'linear-gradient(180deg, #27303d 0%, #161c24 100%)', btnText: '#e6f0ff', btnBorder: 'rgba(175, 198, 226, 0.45)',
      meterBg: '#080c12', segIdleBg: 'linear-gradient(180deg, #232b36 0%, #131820 100%)', segIdleBorder: 'rgba(170, 195, 222, 0.34)',
      accentA: '#4cc9ff', accentABg: 'rgba(76, 201, 255, 0.18)', accentABorder: 'rgba(76, 201, 255, 0.70)',
      accentB: '#ff6b2b', accentBSoft: '#ff9b6b', accentBBg: 'rgba(255, 107, 43, 0.18)', accentBBorder: 'rgba(255, 107, 43, 0.72)',
      gold: '#ffd65a', goldBg: 'rgba(255, 214, 90, 0.18)', goldBorder: 'rgba(255, 214, 90, 0.82)',
      knobDark: '#1b222c', knobDarkStroke: '#66788e', knobSilver: '#d8e2ef', knobSilverStroke: '#6b7a8c',
      faderCap: 'linear-gradient(180deg, #a8b6c8 0%, #343f4e 45%, #ffffff 50%, #343f4e 55%, #8492a6 100%)',
      xfCap: 'linear-gradient(90deg, #a8b6c8 0%, #343f4e 45%, #ffffff 50%, #343f4e 55%, #8492a6 100%)',
      waveLow: 'rgba(255, 107, 43, 0.80)', waveMidA: 'rgba(76, 201, 255, 0.82)', waveMidB: 'rgba(255, 152, 84, 0.82)', waveHigh: 'rgba(245, 250, 255, 0.72)',
      gridLine: 'rgba(195, 222, 255, 0.22)', gridSub: 'rgba(195, 222, 255, 0.07)', gridText: 'rgba(212, 232, 255, 0.82)',
      s11Bg: '#060a10', s11Header: '#161f2c', playhead: '#ffffff',
      tiers: ['#7dd3fc', '#38bdf8', '#fb923c', '#ef4444'],
      vu: ['#7dd3fc', '#7dd3fc', '#7dd3fc', '#7dd3fc', '#38bdf8', '#38bdf8', '#ffd65a', '#ffd65a', '#fb923c', '#fb923c', '#ff6b2b', '#ef4444'],
      hudBg: 'rgba(18, 24, 32, 0.84)', hudBorder: 'rgba(76, 201, 255, 0.56)', hudText: '#7dd3fc', hudAlt: '#ffd65a', hudPink: '#ff8a54'
    },
    JOBS: {
      id: 'JOBS', skinName: 'UNIBODY', badgePrefix: 'PRO AUDIO', isLight: true,
      font: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif',
      deckBg: 'linear-gradient(180deg, rgba(232, 236, 243, 0.96) 0%, rgba(210, 216, 226, 0.98) 100%)',
      mixerBg: 'linear-gradient(180deg, #e3e7ee 0%, #cdd4df 52%, #bcc4d2 100%)',
      laneBg: 'rgba(246, 248, 252, 0.82)', waveBg: '#12151c',
      bezelBg: '#101319', bezelBorder: '#9aa3b2',
      border: 'rgba(130, 140, 156, 0.72)', mixerBorder: 'rgba(120, 130, 146, 0.72)',
      glow: 'rgba(0, 0, 0, 0.22)', text: '#161b24', label: '#455064',
      btnBg: 'rgba(255, 255, 255, 0.82)', btnText: '#1a202c', btnBorder: 'rgba(130, 142, 162, 0.55)',
      meterBg: 'rgba(218, 224, 234, 0.92)', segIdleBg: 'rgba(255, 255, 255, 0.82)', segIdleBorder: 'rgba(145, 156, 175, 0.55)',
      accentA: '#007aff', accentABg: 'rgba(0, 122, 255, 0.16)', accentABorder: 'rgba(0, 122, 255, 0.78)',
      accentB: '#ff3b30', accentBSoft: '#d72620', accentBBg: 'rgba(255, 59, 48, 0.14)', accentBBorder: 'rgba(255, 59, 48, 0.76)',
      gold: '#e08600', goldBg: 'rgba(255, 149, 0, 0.18)', goldBorder: 'rgba(224, 134, 0, 0.82)',
      knobDark: '#2c313b', knobDarkStroke: '#737d8e', knobSilver: '#f4f6fa', knobSilverStroke: '#8d97a8',
      faderCap: 'linear-gradient(180deg, #ffffff 0%, #c6cdd9 46%, #181d26 50%, #c6cdd9 54%, #eef2f7 100%)',
      xfCap: 'linear-gradient(90deg, #ffffff 0%, #c6cdd9 46%, #181d26 50%, #c6cdd9 54%, #eef2f7 100%)',
      waveLow: 'rgba(255, 149, 0, 0.82)', waveMidA: 'rgba(42, 168, 255, 0.86)', waveMidB: 'rgba(255, 78, 86, 0.86)', waveHigh: 'rgba(255, 255, 255, 0.75)',
      gridLine: 'rgba(255, 255, 255, 0.24)', gridSub: 'rgba(255, 255, 255, 0.08)', gridText: 'rgba(235, 242, 255, 0.84)',
      s11Bg: '#101319', s11Header: '#1d222c', playhead: '#ffffff',
      tiers: ['#34c759', '#007aff', '#ff9500', '#ff3b30'],
      vu: ['#34c759', '#34c759', '#34c759', '#34c759', '#34c759', '#34c759', '#007aff', '#007aff', '#ff9500', '#ff9500', '#ff3b30', '#ff3b30'],
      hudBg: 'rgba(242, 245, 250, 0.90)', hudBorder: 'rgba(130, 140, 158, 0.72)', hudText: '#1a2230', hudAlt: '#007aff', hudPink: '#d92d54'
    },
    EINSTEIN: {
      id: 'EINSTEIN', skinName: 'EINSTEIN', badgePrefix: 'E=mc² LAB', isLight: false,
      font: 'Georgia, "Times New Roman", ui-serif, serif',
      deckBg: 'linear-gradient(180deg, rgba(22, 36, 30, 0.96) 0%, rgba(14, 24, 20, 0.98) 100%)',
      mixerBg: 'linear-gradient(180deg, #1d3028 0%, #14221c 52%, #0e1814 100%)',
      laneBg: 'rgba(14, 24, 19, 0.80)', waveBg: 'rgba(10, 19, 15, 0.96)',
      bezelBg: '#0b1611', bezelBorder: '#b89456',
      border: 'rgba(200, 166, 100, 0.78)', mixerBorder: 'rgba(200, 166, 100, 0.65)',
      glow: 'rgba(255, 209, 102, 0.14)', text: '#f4eed7', label: 'rgba(235, 224, 194, 0.86)',
      btnBg: 'rgba(28, 44, 36, 0.90)', btnText: '#f4eed7', btnBorder: 'rgba(220, 205, 165, 0.42)',
      meterBg: 'rgba(12, 21, 17, 0.88)', segIdleBg: 'rgba(244, 238, 215, 0.08)', segIdleBorder: 'rgba(244, 238, 215, 0.28)',
      accentA: '#7ce8ff', accentABg: 'rgba(124, 232, 255, 0.16)', accentABorder: 'rgba(124, 232, 255, 0.66)',
      accentB: '#ff8a7a', accentBSoft: '#ffaa9d', accentBBg: 'rgba(255, 138, 122, 0.18)', accentBBorder: 'rgba(255, 138, 122, 0.70)',
      gold: '#ffd166', goldBg: 'rgba(255, 209, 102, 0.18)', goldBorder: 'rgba(255, 209, 102, 0.84)',
      knobDark: '#23201b', knobDarkStroke: '#9c8254', knobSilver: '#eee5ca', knobSilverStroke: '#8f774d',
      faderCap: 'linear-gradient(180deg, #cfb176 0%, #4b3d24 45%, #fff7df 50%, #4b3d24 55%, #b3955a 100%)',
      xfCap: 'linear-gradient(90deg, #cfb176 0%, #4b3d24 45%, #fff7df 50%, #4b3d24 55%, #b3955a 100%)',
      waveLow: 'rgba(255, 138, 122, 0.76)', waveMidA: 'rgba(124, 232, 255, 0.78)', waveMidB: 'rgba(255, 209, 102, 0.80)', waveHigh: 'rgba(248, 244, 226, 0.70)',
      gridLine: 'rgba(244, 238, 215, 0.25)', gridSub: 'rgba(244, 238, 215, 0.08)', gridText: 'rgba(244, 238, 215, 0.82)',
      s11Bg: '#0b1611', s11Header: '#182b22', playhead: '#fff9e6',
      tiers: ['#7ce8ff', '#a7f3a1', '#ffd166', '#ff8a7a'],
      vu: ['#a7f3a1', '#a7f3a1', '#a7f3a1', '#a7f3a1', '#7ce8ff', '#7ce8ff', '#ffd166', '#ffd166', '#ffd166', '#ff8a7a', '#ff8a7a', '#ff6b6b'],
      hudBg: 'rgba(20, 32, 26, 0.88)', hudBorder: 'rgba(200, 166, 100, 0.68)', hudText: '#f4eed7', hudAlt: '#ffd166', hudPink: '#ff9d8f'
    },
    TR808: {
      id: 'TR808', skinName: 'TR-808', badgePrefix: 'RHYTHM 808', isLight: false,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'linear-gradient(180deg, rgba(35, 36, 40, 0.96) 0%, rgba(22, 23, 26, 0.98) 100%)',
      mixerBg: 'linear-gradient(180deg, #2b2c30 0%, #1d1e21 50%, #141517 100%)',
      laneBg: 'rgba(20, 21, 24, 0.82)', waveBg: 'rgba(11, 12, 14, 0.95)',
      bezelBg: '#0c0d0f', bezelBorder: '#b8bec8',
      border: 'rgba(255, 140, 26, 0.72)', mixerBorder: 'rgba(210, 216, 224, 0.48)',
      glow: 'rgba(255, 92, 26, 0.16)', text: '#f4ede0', label: 'rgba(232, 222, 204, 0.88)',
      btnBg: 'rgba(42, 43, 48, 0.92)', btnText: '#f3ead3', btnBorder: 'rgba(190, 186, 174, 0.42)',
      meterBg: 'rgba(16, 17, 20, 0.88)', segIdleBg: 'rgba(243, 234, 211, 0.08)', segIdleBorder: 'rgba(243, 234, 211, 0.28)',
      accentA: '#ff8c1a', accentABg: 'rgba(255, 140, 26, 0.20)', accentABorder: 'rgba(255, 140, 26, 0.78)',
      accentB: '#ff3b1f', accentBSoft: '#ff6e54', accentBBg: 'rgba(255, 59, 31, 0.20)', accentBBorder: 'rgba(255, 59, 31, 0.78)',
      gold: '#ffd524', goldBg: 'rgba(255, 213, 36, 0.20)', goldBorder: 'rgba(255, 213, 36, 0.85)',
      knobDark: '#1b1c1f', knobDarkStroke: '#73767d', knobSilver: '#f0e6d0', knobSilverStroke: '#8d8370',
      faderCap: 'linear-gradient(180deg, #e8dec6 0%, #3d3e42 45%, #ff3b1f 50%, #3d3e42 55%, #b5ab96 100%)',
      xfCap: 'linear-gradient(90deg, #e8dec6 0%, #3d3e42 45%, #ff8c1a 50%, #3d3e42 55%, #b5ab96 100%)',
      waveLow: 'rgba(255, 59, 31, 0.84)', waveMidA: 'rgba(255, 140, 26, 0.84)', waveMidB: 'rgba(255, 213, 36, 0.82)', waveHigh: 'rgba(243, 234, 211, 0.70)',
      gridLine: 'rgba(243, 234, 211, 0.24)', gridSub: 'rgba(243, 234, 211, 0.08)', gridText: 'rgba(243, 234, 211, 0.84)',
      s11Bg: '#0c0d0f', s11Header: '#222327', playhead: '#fff8e8',
      tiers: ['#ff3b1f', '#ff8c1a', '#ffd524', '#f3ead3'],
      vu: ['#ffd524', '#ffd524', '#ffd524', '#ffd524', '#ff8c1a', '#ff8c1a', '#ff8c1a', '#ff8c1a', '#ff3b1f', '#ff3b1f', '#ff2410', '#ff2410'],
      hudBg: 'rgba(30, 31, 34, 0.88)', hudBorder: 'rgba(255, 140, 26, 0.65)', hudText: '#ffd524', hudAlt: '#ff8c1a', hudPink: '#ff5238'
    },
    AG: {
      id: 'AG', skinName: 'ANTIGRAVITY', badgePrefix: 'AG // ZERO-G', isLight: false,
      font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      deckBg: 'radial-gradient(circle at 18% 12%, rgba(124, 77, 255, 0.24), transparent 46%), radial-gradient(circle at 82% 88%, rgba(0, 229, 255, 0.20), transparent 44%), linear-gradient(180deg, rgba(10, 11, 28, 0.94) 0%, rgba(6, 7, 19, 0.97) 100%)',
      mixerBg: 'radial-gradient(circle at 50% 22%, rgba(139, 92, 246, 0.22), transparent 55%), linear-gradient(180deg, #151430 0%, #0b0b1e 55%, #060612 100%)',
      laneBg: 'rgba(11, 13, 34, 0.72)', waveBg: 'rgba(5, 6, 18, 0.93)',
      bezelBg: '#060716', bezelBorder: '#6f5cff',
      border: 'rgba(155, 108, 255, 0.74)', mixerBorder: 'rgba(0, 229, 255, 0.56)',
      glow: 'rgba(139, 92, 246, 0.28)', text: '#eef2ff', label: 'rgba(205, 212, 255, 0.88)',
      btnBg: 'rgba(22, 20, 52, 0.88)', btnText: '#e6ecff', btnBorder: 'rgba(148, 138, 255, 0.44)',
      meterBg: 'rgba(10, 11, 30, 0.82)', segIdleBg: 'rgba(167, 139, 250, 0.12)', segIdleBorder: 'rgba(139, 92, 246, 0.30)',
      accentA: '#00e5ff', accentABg: 'rgba(0, 229, 255, 0.18)', accentABorder: 'rgba(0, 229, 255, 0.72)',
      accentB: '#ff4fd8', accentBSoft: '#ff85e5', accentBBg: 'rgba(255, 79, 216, 0.20)', accentBBorder: 'rgba(255, 79, 216, 0.72)',
      gold: '#c4b5fd', goldBg: 'rgba(139, 92, 246, 0.26)', goldBorder: 'rgba(196, 181, 253, 0.86)',
      knobDark: '#1b1838', knobDarkStroke: '#7c5cff', knobSilver: '#e0e7ff', knobSilverStroke: '#7e86b8',
      faderCap: 'linear-gradient(180deg, #9882ff 0%, #241f4c 45%, #00e5ff 50%, #241f4c 55%, #7c4dff 100%)',
      xfCap: 'linear-gradient(90deg, #9882ff 0%, #241f4c 45%, #ff4fd8 50%, #241f4c 55%, #00e5ff 100%)',
      waveLow: 'rgba(139, 92, 246, 0.84)', waveMidA: 'rgba(0, 229, 255, 0.84)', waveMidB: 'rgba(255, 79, 216, 0.84)', waveHigh: 'rgba(244, 247, 255, 0.74)',
      gridLine: 'rgba(167, 139, 250, 0.26)', gridSub: 'rgba(0, 229, 255, 0.09)', gridText: 'rgba(220, 226, 255, 0.85)',
      s11Bg: '#060716', s11Header: '#171438', playhead: '#ffffff',
      tiers: ['#00e5ff', '#8b5cf6', '#d946ef', '#ff4fd8'],
      vu: ['#00e5ff', '#00e5ff', '#00e5ff', '#00e5ff', '#6366f1', '#6366f1', '#8b5cf6', '#8b5cf6', '#d946ef', '#d946ef', '#ff4fd8', '#ff4fd8'],
      hudBg: 'rgba(14, 14, 38, 0.84)', hudBorder: 'rgba(139, 92, 246, 0.72)', hudText: '#7ce8ff', hudAlt: '#d8b4fe', hudPink: '#ff70e0'
    }
  };

  function applySkinVariables(skinId) {
    const sk = SKIN_PRESETS[skinId] || SKIN_PRESETS.NEON;
    const root = document.documentElement;
    if (document.body) document.body.dataset.skin = sk.id;
    const vars = {
      '--cl-font': sk.font,
      '--cl-deck-bg': sk.deckBg,
      '--cl-mixer-bg': sk.mixerBg,
      '--cl-lane-bg': sk.laneBg,
      '--cl-wave-bg': sk.waveBg,
      '--cl-bezel-bg': sk.bezelBg,
      '--cl-bezel-border': sk.bezelBorder,
      '--cl-border': sk.border,
      '--cl-mixer-border': sk.mixerBorder,
      '--cl-glow': sk.glow,
      '--cl-text': sk.text,
      '--cl-label': sk.label,
      '--cl-btn-bg': sk.btnBg,
      '--cl-btn-text': sk.btnText,
      '--cl-btn-border': sk.btnBorder,
      '--cl-meter-bg': sk.meterBg,
      '--cl-seg-idle-bg': sk.segIdleBg,
      '--cl-seg-idle-border': sk.segIdleBorder,
      '--cl-accent-a': sk.accentA,
      '--cl-accent-a-bg': sk.accentABg,
      '--cl-accent-a-border': sk.accentABorder,
      '--cl-accent-b': sk.accentB,
      '--cl-accent-b-soft': sk.accentBSoft,
      '--cl-accent-b-bg': sk.accentBBg,
      '--cl-accent-b-border': sk.accentBBorder,
      '--cl-gold': sk.gold,
      '--cl-gold-bg': sk.goldBg,
      '--cl-gold-border': sk.goldBorder,
      '--cl-knob-dark': sk.knobDark,
      '--cl-knob-dark-stroke': sk.knobDarkStroke,
      '--cl-knob-silver': sk.knobSilver,
      '--cl-knob-silver-stroke': sk.knobSilverStroke,
      '--cl-fader-cap': sk.faderCap,
      '--cl-xf-cap': sk.xfCap,
      '--cl-mixer-label': (sk.isMetallic || sk.isLight) ? '#121822' : sk.label,
      '--cl-mixer-label-shadow': (sk.isMetallic || sk.isLight) ? '0 1px 0 rgba(255,255,255,0.45)' : '0 1px 2px rgba(0,0,0,0.9)',
      '--cl-screw-col': (sk.id === 'HUGHES' || sk.id === 'EINSTEIN') ? '#c9a058' : (sk.isLight ? '#7c8799' : '#96a2b4')
    };
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    global.StageSkinActive = sk;
    return sk;
  }

  function injectCueLabStyles() {
    if (document.getElementById('cue-lab-styles')) return;
    const style = document.createElement('style');
    style.id = 'cue-lab-styles';
    style.textContent = `
      #stage-cockpit-frame {
        position: fixed;
        top: 6px; left: 6px; right: 6px; bottom: 6px;
        z-index: 8; pointer-events: none; display: none;
        border: 2px solid var(--cl-border);
        border-radius: 10px;
        box-shadow: inset 0 0 0 1px rgba(255,255,255,0.16);
      }
      body.cl-dj-open #stage-cockpit-frame {
        bottom: calc(100vh - var(--dj-split-top, 50vh) + 4px);
      }
      #stage-cockpit-frame.open { display: block; }
      #stage-cockpit-frame::before, #stage-cockpit-frame::after {
        content: ""; position: absolute; pointer-events: none;
      }
      body[data-skin="SPACEX"] #stage-cockpit-frame::before,
      body[data-skin="HUGHES"] #stage-cockpit-frame::before,
      body[data-skin="AG"] #stage-cockpit-frame::before {
        top: 50%; left: 12px; width: 18px; height: 64px; transform: translateY(-50%);
        border-left: 1.5px solid var(--cl-accent-a-border);
        border-top: 1px solid var(--cl-accent-a-border);
        border-bottom: 1px solid var(--cl-accent-a-border);
        opacity: 0.65;
      }
      body[data-skin="SPACEX"] #stage-cockpit-frame::after,
      body[data-skin="HUGHES"] #stage-cockpit-frame::after,
      body[data-skin="AG"] #stage-cockpit-frame::after {
        top: 50%; right: 12px; width: 18px; height: 64px; transform: translateY(-50%);
        border-right: 1.5px solid var(--cl-accent-a-border);
        border-top: 1px solid var(--cl-accent-a-border);
        border-bottom: 1px solid var(--cl-accent-a-border);
        opacity: 0.65;
      }

      .hw-screw {
        position: absolute; width: 8px; height: 8px; border-radius: 50%; pointer-events: none; z-index: 4;
        background: radial-gradient(circle at 35% 35%, #eef4ff 0%, var(--cl-screw-col) 55%, #1c222b 100%);
        box-shadow: inset 0 1px 1px rgba(255,255,255,0.6), 0 1px 2px rgba(0,0,0,0.85);
      }
      .hw-screw::after {
        content: ""; position: absolute; left: 1.5px; right: 1.5px; top: 3.5px; height: 1px;
        background: rgba(0,0,0,0.68); transform: rotate(-32deg);
      }
      .hw-screw.tl { top: 5px; left: 5px; } .hw-screw.tr { top: 5px; right: 5px; }
      .hw-screw.bl { bottom: 5px; left: 5px; } .hw-screw.br { bottom: 5px; right: 5px; }

      #cue-lab-deck {
        position: fixed;
        left: 10px;
        right: 10px;
        bottom: 8px;
        z-index: 30;
        background: var(--cl-deck-bg);
        border: 2px solid var(--cl-border);
        border-radius: 10px;
        box-shadow: 0 -8px 34px var(--cl-glow), 0 12px 32px rgba(0, 0, 0, 0.80), inset 0 1px 0 rgba(255, 255, 255, 0.28), inset 0 -2px 6px rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        padding: 10px 15px 10px;
        color: var(--cl-text);
        font-family: var(--cl-font);
        display: none;
        user-select: none;
        -webkit-user-select: none;
        transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      }
      #cue-lab-deck.open { display: block; }
      body.cl-clips-open:not(.cl-dj-open) #cue-lab-deck { right: 388px; }
      #cue-lab-deck.dj-mode {
        left: 0; right: 0; top: var(--dj-split-top, 50vh); bottom: 0;
        border-radius: 0; border-left: none; border-right: none; border-bottom: none;
        padding: 6px 10px 8px;
        display: none; flex-direction: column;
      }
      #cue-lab-deck.dj-mode.open { display: flex; }
      body.cl-dj-open.cl-clips-open #cue-lab-deck.dj-mode { right: 356px; }
      body.cl-dj-open #clip-bay-rack {
        top: var(--dj-split-top, 50vh) !important; bottom: 0 !important; right: 0; width: 354px;
        border-radius: 0; border-right: none; border-bottom: none;
      }
      body[data-skin="HUGHES"] #cue-lab-deck, body[data-skin="HUGHES"] #djm-mixer-rack {
        border-width: 3px;
        box-shadow: 0 -6px 28px rgba(0, 0, 0, 0.82), inset 0 0 0 2px rgba(96, 58, 28, 0.72);
      }
      body[data-skin="ACID"] .cl-wave-wrap::after, body[data-skin="HUGHES"] .cl-wave-wrap::after {
        content: ""; position: absolute; inset: 0; pointer-events: none;
        background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.22) 0px, rgba(0, 0, 0, 0.22) 1px, transparent 1px, transparent 3px);
      }

      /* Resizable horizontal Stage / DJ splitter handle + 3-column workstation grid */
      .dj-split-handle {
        display: none; position: absolute; left: 0; right: 0; top: -6px; height: 11px;
        cursor: ns-resize; z-index: 42; align-items: center; justify-content: center;
      }
      #cue-lab-deck.dj-mode .dj-split-handle { display: flex; }
      .dj-split-handle::after {
        content: ""; width: 76px; height: 3px; border-radius: 2px;
        background: var(--cl-border); box-shadow: 0 0 8px var(--cl-glow); opacity: 0.82;
        transition: width 0.12s ease, opacity 0.12s ease;
      }
      .dj-split-handle:hover::after, .dj-split-handle.dragging::after {
        width: 118px; opacity: 1; background: var(--cl-accent-a);
      }
      .cl-workstation { display: block; }
      #cue-lab-deck.dj-mode .cl-workstation {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 232px minmax(0, 1fr);
        gap: 8px; flex: 1; min-height: 0; margin-top: 5px; align-items: stretch;
      }
      #cue-lab-deck.dj-mode .cl-deck-lane {
        display: flex; flex-direction: column; min-height: 0; margin-bottom: 0; height: 100%; box-sizing: border-box;
      }
      #cue-lab-deck.dj-mode .cl-wave-wrap {
        flex: 1; height: auto; min-height: 144px; margin-top: 4px; overflow: hidden;
      }
      .cl-overview-wrap {
        display: none; position: relative; height: 27px; margin-top: 5px; border-radius: 5px;
        overflow: hidden; background: var(--cl-bezel-bg);
        border: 1px solid var(--cl-bezel-border); box-shadow: inset 0 1px 6px rgba(0, 0, 0, 0.88);
      }
      #cue-lab-deck.dj-mode .cl-overview-wrap { display: block; }
      .cl-ov-canvas { display: block; width: 100%; height: 100%; cursor: pointer; }
      .cl-wave-zoom-pill {
        display: none; position: absolute; right: 6px; bottom: 6px; z-index: 6;
        align-items: center; gap: 3px; padding: 2px 4px; border-radius: 5px;
        background: rgba(5, 8, 14, 0.84); border: 1px solid var(--cl-bezel-border);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.65); backdrop-filter: blur(4px);
      }
      #cue-lab-deck.dj-mode .cl-wave-zoom-pill { display: inline-flex; }
      .cl-zbtn {
        background: var(--cl-btn-bg); color: var(--cl-btn-text);
        border: 1px solid var(--cl-btn-border); border-radius: 3px;
        width: 18px; height: 18px; padding: 0; font-family: inherit; font-size: 11px; font-weight: 900;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; line-height: 1;
      }
      .cl-zbtn:hover { border-color: var(--cl-accent-a); color: var(--cl-accent-a); }
      .cl-zlbl {
        font-size: 9.5px; font-weight: 900; letter-spacing: 0.05em; color: var(--cl-gold);
        min-width: 48px; text-align: center; cursor: pointer; padding: 0 3px;
      }
      .cl-zlbl.linked { color: var(--cl-accent-a); text-decoration: underline; }
      #cue-lab-deck.dj-mode .cl-inspector { display: none; }
      @media (max-width: 1480px) {
        #cue-lab-deck.dj-mode .cl-workstation {
          grid-template-columns: minmax(0, 1fr) 216px minmax(0, 1fr);
          gap: 6px;
        }
        body.cl-dj-open.cl-clips-open #cue-lab-deck.dj-mode { right: 326px; }
        body.cl-dj-open #clip-bay-rack { width: 324px; }
      }
      #cue-lab-deck.dj-mode .cl-deck-lane { padding: 5px 7px 6px; }
      #cue-lab-deck.dj-mode .cl-deck-lane .cl-btn { padding: 3px 6px; font-size: 10px; }
      #cue-lab-deck.dj-mode .cl-deck-lane .cl-btn.play { width: 30px; height: 26px; }
      #cue-lab-deck.dj-mode .cl-deck-lane .cl-btn.skip { width: 24px; height: 23px; }
      #cue-lab-deck.dj-mode .cl-transport-dock { padding: 2px 5px; gap: 3px; }
      #cue-lab-deck.dj-mode .cl-wave-wrap { min-height: 112px; }
      .dj-perf-row {
        display: none; align-items: stretch; justify-content: space-between; gap: 6px; flex-wrap: wrap;
        margin-top: 5px; padding-top: 5px; border-top: 1px solid rgba(255, 255, 255, 0.10);
      }
      #cue-lab-deck.dj-mode .dj-perf-row { display: flex; }
      .dj-perf-blk { display: flex; flex-direction: column; gap: 2px; }
      .dj-perf-lbl {
        font-size: 8px; font-weight: 900; letter-spacing: 0.06em; color: var(--cl-label); text-transform: uppercase;
      }
      .dj-hc-grid { display: grid; grid-template-columns: repeat(4, minmax(24px, 34px)); gap: 3px; }
      .dj-bj-grid { display: grid; grid-template-columns: repeat(3, minmax(26px, 34px)); gap: 3px; }
      .dj-loop-stack { display: flex; flex-direction: column; gap: 3px; }
      .dj-loop-row { display: flex; align-items: center; gap: 2.5px; }
      .dj-pad-btn {
        background: var(--cl-btn-bg); color: var(--cl-btn-text); border: 1px solid var(--cl-btn-border);
        border-radius: 4px; height: 19px; padding: 0 5px; font-family: inherit; font-size: 9.5px; font-weight: 900;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; line-height: 1;
        transition: all 0.08s ease; user-select: none; -webkit-user-select: none;
      }
      .dj-pad-btn:hover { border-color: var(--cl-accent-a); color: var(--cl-accent-a); }
      .dj-pad-btn.hc-empty { opacity: 0.56; }
      .dj-pad-btn.hc-cue-a { background: var(--cl-accent-a-bg); border-color: var(--cl-accent-a); color: var(--cl-accent-a); box-shadow: 0 0 7px var(--cl-accent-a-bg); }
      .dj-pad-btn.hc-cue-b { background: var(--cl-accent-b-bg); border-color: var(--cl-accent-b); color: var(--cl-accent-b-soft); box-shadow: 0 0 7px var(--cl-accent-b-bg); }
      .dj-pad-btn.hc-loop { background: var(--cl-gold-bg); border-color: var(--cl-gold); color: var(--cl-gold); box-shadow: 0 0 7px var(--cl-gold-bg); }
      .dj-pad-btn.hc-grid { background: rgba(34, 229, 138, 0.22); border-color: #22e58a; color: #5dffb3; }
      .dj-pad-btn.lit { background: var(--cl-gold-bg); border-color: var(--cl-gold); color: var(--cl-gold); box-shadow: 0 0 8px var(--cl-gold-bg); }
      .dj-pad-btn.quant-wait { animation: djQuantBlink 0.22s infinite alternate; }
      @keyframes djQuantBlink { from { opacity: 0.65; } to { opacity: 1; box-shadow: 0 0 10px var(--cl-gold); } }
      .cl-btn.cue-btn { border-color: #ff9c2a; color: #ffbe5c; font-weight: 900; }
      .cl-btn.cue-btn.lit { background: rgba(255, 156, 42, 0.24); border-color: #ffb84d; color: #ffe0a3; box-shadow: 0 0 10px rgba(255, 156, 42, 0.4); }
      .cl-btn.quant-btn.active { background: rgba(34, 229, 138, 0.22); border-color: #22e58a; color: #5dffb3; }
      body[data-skin="JOBS"] .cl-btn.cue-btn { color: #b45309; border-color: #d97706; }
      body[data-skin="JOBS"] .cl-btn.cue-btn.lit { background: rgba(245, 158, 11, 0.22); color: #78350f; }
      body[data-skin="JOBS"] .cl-btn.quant-btn.active { background: rgba(16, 185, 129, 0.18); color: #047857; border-color: #059669; }
      .s11-phase-wrap {
        display: flex; align-items: center; justify-content: center; gap: 4px;
        padding: 2px 5px; border-radius: 5px;
        background: var(--cl-bezel-bg); border: 1px solid var(--cl-bezel-border);
      }
      #s11-phase-canvas { display: block; width: 100%; height: 14px; }

      /* Docked DJM-S11 battle mixer rack (center column between Deck A & Deck B in DJ Mode) */
      #djm-mixer-rack {
        position: static;
        top: auto; right: auto; bottom: auto; width: auto; height: 100%; min-height: 0;
        z-index: 2;
        box-sizing: border-box;
        overflow: hidden;
        background: var(--cl-mixer-bg);
        border: 2px solid var(--cl-mixer-border);
        border-radius: 8px;
        box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.42), inset 0 -2px 5px rgba(0, 0, 0, 0.55);
        padding: 6px 8px 6px;
        color: var(--cl-text);
        font-family: var(--cl-font);
        display: none;
        flex-direction: column;
        justify-content: space-between;
        gap: 2px;
        user-select: none;
        -webkit-user-select: none;
        transition: background 0.2s ease, border-color 0.2s ease;
      }
      #djm-mixer-rack.open { display: flex; }

      .cl-deck-lane {
        border: 1.5px solid var(--cl-bezel-border);
        border-radius: 8px;
        padding: 6px 9px 7px;
        margin-bottom: 6px;
        background: var(--cl-lane-bg);
        box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.65), 0 1px 0 rgba(255, 255, 255, 0.14);
        transition: border-color 0.15s ease, background 0.2s ease;
      }
      .cl-deck-lane.focused-a { border-color: var(--cl-accent-a-border); box-shadow: inset 0 0 16px var(--cl-accent-a-bg), 0 1px 0 rgba(255,255,255,0.14); }
      .cl-deck-lane.focused-b { border-color: var(--cl-accent-b-border); box-shadow: inset 0 0 16px var(--cl-accent-b-bg), 0 1px 0 rgba(255,255,255,0.14); }
      .cl-deck-lane.drag-over { border-color: var(--cl-gold); box-shadow: 0 0 0 2px var(--cl-gold-bg); }
      .cl-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
      .cl-group { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
      .cl-badge {
        font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; padding: 3px 8px;
        border: 1px solid var(--cl-accent-a-border); border-radius: 4px;
        color: var(--cl-accent-a); background: rgba(5, 8, 14, 0.72);
      }
      .cl-badge.deck-b { color: var(--cl-accent-b-soft); border-color: var(--cl-accent-b-border); background: rgba(14, 6, 12, 0.72); }
      .cl-btn {
        background: var(--cl-btn-bg); color: var(--cl-btn-text);
        border: 1px solid var(--cl-btn-border); border-radius: 6px;
        padding: 4.5px 8.5px; font-family: inherit; font-size: 11.5px; font-weight: 700;
        cursor: pointer; transition: all 0.12s ease; white-space: nowrap;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.18), 0 2px 3px rgba(0,0,0,0.45);
      }
      .cl-btn:hover { border-color: var(--cl-accent-a); color: var(--cl-accent-a); }
      .cl-btn.active { background: var(--cl-accent-a-bg); border-color: var(--cl-accent-a); color: var(--cl-accent-a); box-shadow: 0 0 10px var(--cl-accent-a-bg), inset 0 1px 0 rgba(255,255,255,0.22); }
      .cl-btn.gold { border-color: var(--cl-gold-border); color: var(--cl-gold); background: var(--cl-gold-bg); }
      .cl-btn.pink { border-color: var(--cl-accent-b-border); color: var(--cl-accent-b-soft); background: var(--cl-accent-b-bg); }
      .cl-btn.pink.active { background: var(--cl-accent-b); border-color: var(--cl-accent-b); color: #ffffff; box-shadow: 0 0 10px var(--cl-accent-b-bg); }
      .cl-btn.play {
        width: 36px; height: 30px; padding: 0; border-radius: 50%;
        display: inline-flex; align-items: center; justify-content: center;
        border: 1.5px solid #22e58a; color: #22e58a; background: rgba(34, 229, 138, 0.14);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 0 10px rgba(34, 229, 138, 0.25);
      }
      .cl-btn.play.playing {
        border-color: #22e58a; color: #05100a; background: #22e58a;
        box-shadow: 0 0 14px rgba(34, 229, 138, 0.65), inset 0 1px 0 rgba(255,255,255,0.55);
      }
      .cl-btn.skip {
        width: 28px; height: 26px; padding: 0; border-radius: 6px;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .cl-transport-dock {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 3px 8px; border-radius: 8px;
        background: rgba(0, 0, 0, 0.34); border: 1px solid var(--cl-bezel-border);
        box-shadow: inset 0 1px 5px rgba(0, 0, 0, 0.65);
      }
      .cl-wave-wrap {
        position: relative; margin-top: 5px; height: 108px; border-radius: 7px;
        overflow-x: auto; overflow-y: hidden; background: var(--cl-wave-bg);
        border: 1.5px solid var(--cl-bezel-border); box-shadow: inset 0 2px 18px rgba(0, 0, 0, 0.85);
      }
      .cl-wave-canvas { display: block; height: 100%; cursor: crosshair; }
      body.cl-dj-open #tb303-rack:not(.big) {
        min-height: 136px; padding: 6px 9px; gap: 3px;
      }
      body.cl-dj-open #tb303-rack:not(.big) .tb303-keys-row { height: 32px; }
      body.cl-dj-open #tb303-rack:not(.big) .tb303-knobs { padding: 2px 3px; }
      .cl-grid-bar {
        display: none; align-items: center; justify-content: space-between; gap: 3px; flex-wrap: wrap;
        margin-top: 4px; padding: 3px 6px; border-radius: 5px;
        background: rgba(0, 0, 0, 0.36); border: 1px solid var(--cl-bezel-border);
      }
      #cue-lab-deck.dj-mode .cl-grid-bar.open { display: flex; }
      .cl-grid-btn {
        background: var(--cl-btn-bg); color: var(--cl-btn-text);
        border: 1px solid var(--cl-btn-border); border-radius: 4px;
        padding: 2px 6px; font-family: inherit; font-size: 9.5px; font-weight: 800;
        cursor: pointer; line-height: 14px;
      }
      .cl-grid-btn:hover { border-color: var(--cl-accent-a); color: var(--cl-accent-a); }
      .cl-grid-btn.locked { background: var(--cl-gold-bg); border-color: var(--cl-gold); color: var(--cl-gold); }
      .cl-time-read {
        display: none; font-size: 10.5px; font-weight: 800; color: var(--cl-label); letter-spacing: 0.03em; white-space: nowrap;
      }
      #cue-lab-deck.dj-mode .cl-time-read { display: inline-block; }

      /* 4-Bar 303 MIDI Piano-Roll Strip docked right above #tb303-rack */
      #tb303-midi-rack {
        position: fixed;
        left: 10px;
        bottom: 432px;
        width: min(576px, calc(100vw - 244px));
        z-index: 33;
        box-sizing: border-box;
        display: none;
        flex-direction: column;
        gap: 4px;
        padding: 7px 10px 7px;
        border-radius: 8px;
        border: 2px solid #59606c;
        background: linear-gradient(180deg, #1b2029 0%, #11151d 100%);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        color: #e4ecf8;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        user-select: none;
        -webkit-user-select: none;
      }
      #tb303-midi-rack.open { display: flex; }
      #tb303-midi-rack.big {
        width: min(1120px, calc(100vw - 248px));
        padding: 11px 14px 10px;
        gap: 7px;
      }
      #tb303-midi-rack.big .cl-midi-tag,
      #tb303-midi-rack.big .cl-midi-win,
      #tb303-midi-rack.big .cl-midi-read { font-size: 11.5px; }
      #tb303-midi-rack.big .tb303-mini-btn { font-size: 11px; padding: 3.5px 7px; }
      #tb303-midi-rack.big .cl-midi-wrap { height: 204px; }
      .cl-midi-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 3px; flex-wrap: wrap;
      }
      .cl-midi-tag {
        font-size: 9px; font-weight: 900; letter-spacing: 0.08em; color: #ff6c3e; white-space: nowrap;
      }
      .cl-midi-win {
        font-size: 9px; font-weight: 900; color: #ffd166; min-width: 68px; text-align: center; white-space: nowrap;
      }
      .cl-midi-read {
        font-size: 9px; font-weight: 800; color: #52e5ff; margin-left: auto; white-space: nowrap;
      }
      .cl-midi-wrap {
        position: relative; width: 100%; height: 104px; border-radius: 5px;
        overflow: hidden; background: #060911;
        border: 1.5px solid #3c4352; box-shadow: inset 0 2px 12px rgba(0, 0, 0, 0.94);
      }
      .cl-midi-canvas { display: block; width: 100%; height: 100%; cursor: crosshair; }
      .cl-inspector {
        display: flex; align-items: center; justify-content: space-between;
        gap: 9px; flex-wrap: wrap; padding-top: 6px;
        border-top: 1px solid rgba(255, 255, 255, 0.14);
      }
      .cl-section { display: flex; flex-direction: column; gap: 3px; }
      .cl-label { font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: var(--cl-label); text-transform: uppercase; text-shadow: var(--cl-mixer-label-shadow); }
      .cl-meter {
        display: grid; grid-template-columns: repeat(10, minmax(23px, 28px)); gap: 4px; padding: 5px 7px;
        border-radius: 7px; background: var(--cl-meter-bg); border: 1.5px solid var(--cl-bezel-border);
        box-shadow: inset 0 2px 8px rgba(0,0,0,0.75), 0 1px 0 rgba(255,255,255,0.14);
      }
      .cl-seg {
        position: relative; height: 24px; border-radius: 4px;
        background: var(--cl-seg-idle-bg); border: 1px solid var(--cl-seg-idle-border);
        color: var(--cl-text); font-family: inherit; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; padding: 2px 0 0;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.18), 0 2px 3px rgba(0,0,0,0.72);
      }
      .cl-seg::before {
        content: ""; position: absolute; top: 2px; left: 4px; right: 4px; height: 2px; border-radius: 1px;
        background: currentColor; opacity: 0.45;
      }
      .cl-seg:hover:not(.locked) { transform: translateY(-1px); border-color: var(--cl-accent-a); }
      .cl-seg.locked {
        opacity: 0.30; color: #7c92b0; cursor: not-allowed; box-shadow: none;
        background: repeating-linear-gradient(45deg, rgba(128,128,128,0.14), rgba(128,128,128,0.14) 2px, transparent 2px, transparent 4px);
      }

      /* DJM-S11 Knurled Rotary Knobs, Center Vertical Screen, Paddles, True Vertical Steel Faders */
      .s11-top-bar {
        display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: center; justify-items: center;
        border-bottom: 1px solid rgba(0, 0, 0, 0.28); padding-bottom: 3px;
        box-shadow: 0 1px 0 rgba(255, 255, 255, 0.20);
      }
      .s11-upper-grid {
        display: grid; grid-template-columns: 44px 1fr 44px; gap: 4px; align-items: center;
      }
      .s11-knob-col {
        display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 2px;
      }
      .s11-knob-unit {
        display: flex; flex-direction: column; align-items: center; gap: 1px; cursor: ns-resize;
      }
      .s11-knob-cup { fill: rgba(5, 8, 12, 0.65); stroke: rgba(255,255,255,0.22); }
      .s11-knob-body.dark { fill: var(--cl-knob-dark); stroke: var(--cl-knob-dark-stroke); }
      .s11-knob-body.silver { fill: var(--cl-knob-silver); stroke: var(--cl-knob-silver-stroke); }
      .s11-knob-crown { fill: rgba(255,255,255,0.06); stroke: rgba(255,255,255,0.16); }
      .s11-ptr.role-a { stroke: var(--cl-accent-a); }
      .s11-ptr.role-b { stroke: var(--cl-accent-b); }
      .s11-ptr.role-gold { stroke: var(--cl-gold); }
      .s11-knob-lbl { font-size: 7.5px; font-weight: 900; letter-spacing: 0.06em; color: var(--cl-mixer-label); text-shadow: var(--cl-mixer-label-shadow); }
      .s11-screen-bezel {
        position: relative; background: var(--cl-bezel-bg); border: 2px solid var(--cl-bezel-border); border-radius: 6px;
        padding: 3px; box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.95), 0 1px 0 rgba(255,255,255,0.24);
        display: flex; flex-direction: column; align-items: center; gap: 2px;
      }
      #s11-screen-canvas { display: block; width: 92px; height: 104px; border-radius: 4px; }
      .s11-paddles {
        display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 6px;
        padding: 2px 2px; border-top: 1px solid rgba(0,0,0,0.26); border-bottom: 1px solid rgba(0,0,0,0.26);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 0 rgba(255,255,255,0.18);
      }
      .s11-paddle {
        height: 21px; border-radius: 4px; border: 1.5px solid var(--cl-bezel-border);
        background: var(--cl-btn-bg); color: var(--cl-btn-text);
        font-family: inherit; font-size: 8.5px; font-weight: 900; cursor: pointer;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 2px 4px rgba(0,0,0,0.55);
      }
      .s11-paddle.on-a { background: var(--cl-accent-a); color: #050810; border-color: #ffffff; box-shadow: 0 0 12px var(--cl-accent-a-bg); }
      .s11-paddle.on-b { background: var(--cl-accent-b); color: #ffffff; border-color: #ffffff; box-shadow: 0 0 12px var(--cl-accent-b-bg); }
      .s11-fader-deck {
        flex: 1; min-height: 58px; display: grid; grid-template-columns: 18px 1fr 1fr 18px;
        align-items: stretch; gap: 6px; padding: 1px 2px;
      }
      .s11-vf-slot {
        position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
      }
      .s11-vf-track {
        position: relative; width: 42px; height: 100%; min-height: 56px; cursor: ns-resize;
        background: repeating-linear-gradient(0deg, var(--cl-mixer-label) 0px, var(--cl-mixer-label) 1px, transparent 1px, transparent 10px);
        background-position: center; background-size: 28px 100%; background-repeat: no-repeat;
        display: flex; align-items: center; justify-content: center;
      }
      .s11-vf-rail { width: 5px; height: calc(100% - 14px); background: #04060b; border: 1.5px solid var(--cl-bezel-border); border-radius: 3px; box-shadow: inset 0 1px 4px #000; }
      .s11-vf-cap {
        position: absolute; left: 50%; transform: translate(-50%, 50%);
        width: 32px; height: 14px; border-radius: 3px; pointer-events: none;
        background: var(--cl-fader-cap);
        border: 1px solid #0e121a; box-shadow: 0 3px 8px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255,255,255,0.45);
      }
      .s11-vu-bay {
        display: flex; padding: 3px; border-radius: 5px;
        background: var(--cl-bezel-bg); border: 1.5px solid var(--cl-bezel-border);
        box-shadow: inset 0 2px 8px rgba(0,0,0,0.85), 0 1px 0 rgba(255,255,255,0.20);
      }
      .s11-vu-strip { flex: 1; display: flex; flex-direction: column-reverse; justify-content: space-between; gap: 2px; }
      .s11-led { flex: 1; min-height: 3px; border-radius: 1.5px; background: rgba(255, 255, 255, 0.10); }
      .s11-xfade-bay {
        display: flex; flex-direction: column; align-items: center; gap: 2px;
        padding-top: 4px; border-top: 1px solid rgba(0,0,0,0.28); box-shadow: inset 0 1px 0 rgba(255,255,255,0.20);
      }
      .s11-xf-track {
        position: relative; width: 188px; height: 24px; cursor: ew-resize;
        background: repeating-linear-gradient(90deg, var(--cl-mixer-label) 0px, var(--cl-mixer-label) 1px, transparent 1px, transparent 15px);
        background-position: center; background-size: calc(100% - 20px) 18px; background-repeat: no-repeat;
        display: flex; align-items: center; justify-content: center;
      }
      .s11-xf-rail { width: calc(100% - 14px); height: 5px; background: #04060b; border: 1.5px solid var(--cl-bezel-border); border-radius: 3px; box-shadow: inset 0 1px 4px #000; }
      .s11-xf-cap {
        position: absolute; top: 50%; transform: translate(-50%, -50%);
        width: 15px; height: 22px; border-radius: 3px; pointer-events: none;
        background: var(--cl-xf-cap);
        border: 1px solid var(--cl-gold); box-shadow: 0 2px 8px rgba(0,0,0,0.8), 0 0 8px var(--cl-gold-bg);
      }

      /* Logo-free Classic Silver TB-303 Bass Line Synthesizer */
      #tb303-rack {
        position: fixed;
        left: 10px;
        bottom: 260px;
        width: min(576px, calc(100vw - 244px));
        min-height: 164px;
        z-index: 33;
        box-sizing: border-box;
        display: none;
        flex-direction: column;
        justify-content: space-between;
        gap: 5px;
        padding: 9px 11px 8px;
        border-radius: 8px;
        border: 2px solid #59606c;
        background:
          repeating-linear-gradient(90deg, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 1px, rgba(0,0,0,0.03) 1px, rgba(0,0,0,0.03) 2px),
          linear-gradient(180deg, #e5e9ef 0%, #cdd3dc 48%, #bcc3ce 100%);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.72), inset 0 1.5px 0 rgba(255, 255, 255, 0.78), inset 0 -2px 5px rgba(0, 0, 0, 0.35);
        color: #161a22;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        user-select: none;
        -webkit-user-select: none;
        --cl-mixer-label: #161b24;
        --cl-mixer-label-shadow: 0 1px 0 rgba(255,255,255,0.65);
        --cl-knob-dark: #25282f;
        --cl-knob-dark-stroke: #565d6a;
        --cl-knob-silver: #f0f4fa;
        --cl-knob-silver-stroke: #727b8c;
        --cl-accent-a: #ff3a2d;
        --cl-accent-b: #00a8ff;
        --cl-gold: #ff7a00;
      }
      #tb303-rack.open { display: flex; }
      #tb303-rack.big {
        width: min(1120px, calc(100vw - 248px));
        min-height: 244px;
        padding: 13px 16px 12px;
        gap: 9px;
      }
      #tb303-rack.big .tb303-title { font-size: 13px; }
      #tb303-rack.big .tb303-mini-btn { font-size: 11.5px; padding: 3.5px 8px; }
      #tb303-rack.big #tb303-bank-sel,
      #tb303-rack.big #tb303-twist-sel { max-width: 175px !important; }
      #tb303-rack.big .tb303-knobs { padding: 7px 6px; gap: 4px; }
      #tb303-rack.big .tb303-knobs svg { width: 38px; height: 38px; }
      #tb303-rack.big .tb303-knobs .s11-knob-lbl { font-size: 10px; }
      #tb303-rack.big .tb303-step-led { height: 7px; }
      #tb303-rack.big .tb303-keys-row { height: 68px; gap: 4px; }
      #tb303-rack.big .tb303-key { font-size: 12px; }
      #tb303-rack.big .tb303-key.black { height: 40px; font-size: 10.5px; }
      #tb303-rack.big .tb303-key.mod { font-size: 11px; }
      .tb303-top {
        display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap;
        padding-bottom: 4px; border-bottom: 1.5px solid #2b303a;
        box-shadow: 0 1px 0 rgba(255,255,255,0.55);
      }
      .tb303-title {
        font-size: 9px; font-weight: 900; letter-spacing: 0.10em; color: #161b24;
        text-shadow: 0 1px 0 rgba(255,255,255,0.65); white-space: nowrap;
      }
      .tb303-mini-btn {
        background: linear-gradient(180deg, #323741 0%, #1c2028 100%);
        color: #e8eef7; border: 1px solid #12151b; border-radius: 4px;
        padding: 2px 5px; font-family: inherit; font-size: 9px; font-weight: 800;
        cursor: pointer; white-space: nowrap;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 2px rgba(0,0,0,0.45);
      }
      .tb303-mini-btn.lit {
        background: linear-gradient(180deg, #ff5436 0%, #c92412 100%);
        color: #ffffff; border-color: #ff9c8a; box-shadow: 0 0 8px rgba(255, 62, 36, 0.55);
      }
      #tb303-bank-sel option, #tb303-twist-sel option { background: #1c2028; color: #e8eef7; font-weight: 800; }
      .tb303-knobs {
        display: grid; grid-template-columns: repeat(12, 1fr); align-items: center; justify-items: center;
        gap: 2px; padding: 3px 3px;
        background: rgba(255,255,255,0.18); border: 1px solid rgba(30,36,46,0.22); border-radius: 5px;
      }
      .tb303-keybed-wrap {
        background: #171a20; border: 1.5px solid #3c424d; border-radius: 5px;
        padding: 4px 5px 5px; box-shadow: inset 0 2px 6px rgba(0,0,0,0.85);
        display: flex; flex-direction: column; gap: 3px;
      }
      .tb303-led-rail {
        display: grid; grid-template-columns: repeat(16, 1fr); gap: 3px; padding: 0 2px;
      }
      .tb303-step-led {
        height: 4px; border-radius: 2px; background: #301616; border: 1px solid #0d0707;
      }
      .tb303-step-led.on { background: #ff3824; box-shadow: 0 0 6px #ff3824; }
      .tb303-step-led.acc { border-color: #ffb020; }
      .tb303-keys-row {
        display: grid; grid-template-columns: repeat(8, 1fr) 0.72fr 0.72fr; gap: 3px; height: 42px; position: relative;
      }
      .tb303-key {
        position: relative; border-radius: 3px; cursor: pointer; font-family: inherit;
        font-size: 8.5px; font-weight: 900; display: flex; flex-direction: column;
        align-items: center; justify-content: flex-end; padding-bottom: 3px;
        border: 1px solid #0d1016;
      }
      .tb303-key.white {
        background: linear-gradient(180deg, #f5f7fa 0%, #d4dae4 86%, #adb6c4 100%);
        color: #1c222d; box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 #7b8494;
      }
      .tb303-key.black {
        position: absolute; top: 0; width: 6.4%; height: 24px; z-index: 3;
        background: linear-gradient(180deg, #323742 0%, #15181e 100%);
        color: #d0d8e6; box-shadow: inset 0 1px 0 rgba(255,255,255,0.20), 0 2px 3px rgba(0,0,0,0.8);
      }
      .tb303-key.mod {
        background: linear-gradient(180deg, #2d333d 0%, #1a1e26 100%); color: #dfe6f2;
        justify-content: center; padding-bottom: 0; font-size: 8px;
      }
      .tb303-key.active-root::before, .tb303-key.mod.lit::before {
        content: ""; position: absolute; top: 2px; width: 7px; height: 3px; border-radius: 1.5px;
        background: #ff3824; box-shadow: 0 0 6px #ff3824;
      }

      /* Hybrid Sample Deck C + Live 303+909 Resample Clip Bay (docked right of DJM Mixer, matching height) */
      #clip-bay-rack {
        position: fixed;
        right: 8px;
        bottom: 8px;
        top: min(50vh, calc(100vh - 348px));
        width: 372px;
        z-index: 32;
        box-sizing: border-box;
        overflow: hidden;
        display: none;
        flex-direction: column;
        justify-content: space-between;
        gap: 5px;
        padding: 7px 8px 7px;
        border-radius: 10px;
        border: 2px solid #59606c;
        background:
          repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, rgba(0,0,0,0.04) 1px, rgba(0,0,0,0.04) 2px),
          linear-gradient(180deg, #252b36 0%, #151922 52%, #0e1118 100%);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.80), inset 0 1px 0 rgba(255, 255, 255, 0.22);
        color: #e4ecf8;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        user-select: none;
        -webkit-user-select: none;
      }
      #clip-bay-rack.open { display: flex; }
      .cb-top {
        display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap;
        padding-bottom: 3px; border-bottom: 1px solid rgba(255, 255, 255, 0.14);
      }
      .cb-badge-c {
        background: #ff8c1a; color: #0b0e14; font-weight: 900; font-size: 10px;
        padding: 1px 6px; border-radius: 3px; box-shadow: 0 0 8px rgba(255, 140, 26, 0.55);
      }
      .cb-upper-grid, .cb-lower-grid {
        flex: 1; min-height: 0;
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px;
      }
      .cb-slot {
        background: #0a0d14; border: 1.5px solid #353d4b; border-radius: 5px;
        padding: 3px 3px; display: flex; flex-direction: column; gap: 2px; min-height: 0;
        box-shadow: inset 0 1px 6px rgba(0,0,0,0.85); transition: border-color 0.12s ease;
      }
      .cb-slot.playing { border-color: #ff9f1c; box-shadow: 0 0 10px rgba(255, 159, 28, 0.35), inset 0 1px 6px rgba(0,0,0,0.85); }
      .cb-slot.drag-over { border-color: #22e58a; box-shadow: 0 0 10px rgba(34, 229, 138, 0.45); }
      .cb-slot-head {
        display: flex; align-items: center; justify-content: space-between; gap: 2px;
      }
      .cb-slot-name {
        font-size: 8px; font-weight: 800; color: #dce7f7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer;
      }
      .cb-slot-name:hover { color: #52e5ff; }
      .cb-loop-btn {
        background: #171c26; border: 1px solid #3a4354; color: #7a8aa3; border-radius: 3px;
        font-family: inherit; font-size: 8px; font-weight: 900; padding: 0 3px; cursor: pointer; line-height: 13px;
      }
      .cb-loop-btn.on {
        background: rgba(34, 229, 138, 0.20); border-color: #22e58a; color: #4dffab; box-shadow: 0 0 6px rgba(34, 229, 138, 0.35);
      }
      .cb-wave {
        display: block; flex: 1; width: 100%; min-height: 20px; border-radius: 3px; background: #04060b; border: 1px solid #242b38; cursor: pointer;
      }
      .cb-mixer-row {
        display: flex; align-items: center; justify-content: space-between; gap: 1px; padding-top: 1px;
      }
      .cb-play {
        width: 19px; height: 19px; border-radius: 4px; border: 1px solid #3f4859;
        background: linear-gradient(180deg, #2b323e 0%, #191e26 100%); color: #dbe6f5;
        font-size: 8.5px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; flex-shrink: 0;
      }
      .cb-play.playing {
        background: linear-gradient(180deg, #ffb02e 0%, #e07b00 100%); color: #090b10; border-color: #ffe299;
        box-shadow: 0 0 8px rgba(255, 166, 36, 0.65);
      }
      .cb-play.queued {
        background: rgba(0, 229, 255, 0.24); color: #52e5ff; border-color: #52e5ff;
        box-shadow: 0 0 8px rgba(0, 229, 255, 0.55);
      }
      .cb-vu-rail {
        width: 6px; height: 24px; background: #05080f; border: 1px solid #293140; border-radius: 2px;
        padding: 1px; display: flex; flex-direction: column-reverse; gap: 1px; flex-shrink: 0;
      }
      .cb-vu-seg { flex: 1; border-radius: 1px; background: #192130; }
      .cb-rec-btn {
        background: linear-gradient(180deg, #d92638 0%, #991322 100%); color: #ffffff;
        border: 1px solid #ff7a88; border-radius: 3px; font-family: inherit; font-size: 8px;
        font-weight: 900; padding: 1px 4px; cursor: pointer; white-space: nowrap;
      }
      .cb-subhead {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 8.5px; font-weight: 900; letter-spacing: 0.08em; color: #ffaa44;
        border-top: 1px solid rgba(255, 255, 255, 0.12); padding-top: 3px;
      }

      /* Classic Cream/Stone Logo-Free TR-909 Drum Computer Rack */
      #tr909-rack {
        position: fixed;
        right: 8px;
        bottom: 358px;
        width: min(464px, calc(100vw - 24px));
        z-index: 33;
        box-sizing: border-box;
        display: none;
        flex-direction: column;
        gap: 5px;
        padding: 8px 10px 8px;
        border-radius: 8px;
        border: 2px solid #756e5f;
        background:
          repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, rgba(0,0,0,0.025) 1px, rgba(0,0,0,0.025) 2px),
          linear-gradient(180deg, #f1eadb 0%, #e1d8c5 54%, #cfc5af 100%);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.78), inset 0 1.5px 0 rgba(255, 255, 255, 0.85), inset 0 -2px 5px rgba(70, 62, 48, 0.35);
        color: #1f1c16;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        user-select: none;
        -webkit-user-select: none;
        --cl-mixer-label: #26221b;
        --cl-mixer-label-shadow: 0 1px 0 rgba(255,255,255,0.75);
        --cl-knob-dark: #25272d;
        --cl-knob-dark-stroke: #565a66;
        --cl-knob-silver: #f5efe2;
        --cl-knob-silver-stroke: #857d6c;
        --cl-accent-a: #ff581a;
        --cl-accent-b: #0ea5e9;
        --cl-gold: #ff6b00;
      }
      #tr909-rack.open { display: flex; }
      #tr909-rack.big {
        width: min(820px, calc(100vw - 24px));
        padding: 12px 15px 12px;
        gap: 8px;
      }
      #tr909-rack.big .n9-title { font-size: 13px; padding: 2px 8px; }
      #tr909-rack.big .tb303-mini-btn { font-size: 11px; padding: 3.5px 8px; }
      #tr909-rack.big .n9-knobs { padding: 6px 8px; gap: 4px; }
      #tr909-rack.big .n9-knobs svg { width: 38px; height: 38px; }
      #tr909-rack.big .n9-knobs .s11-knob-lbl { font-size: 10px; }
      #tr909-rack.big .n9-bank-bar { padding: 4px 8px; gap: 5px; }
      #tr909-rack.big .n9-bank-lbl { font-size: 10px; }
      #tr909-rack.big .n9-bank-btn, #tr909-rack.big .n9-len-btn { font-size: 11px; padding: 3px 8px; }
      #tr909-rack.big .n9-fill-btn { font-size: 11px; padding: 3px 10px; }
      #tr909-rack.big .n9-matrix { padding: 7px 9px; gap: 5px; }
      #tr909-rack.big .n9-row { grid-template-columns: 52px repeat(16, 1fr); gap: 4px; }
      #tr909-rack.big .n9-pad { height: 24px; font-size: 11px; border-radius: 4px; }
      #tr909-rack.big .n9-step { height: 24px; border-radius: 3px; }
      .n9-top {
        display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap;
        padding-bottom: 4px; border-bottom: 1.5px solid #4c463b;
        box-shadow: 0 1px 0 rgba(255,255,255,0.65);
      }
      .n9-title {
        font-size: 9.5px; font-weight: 900; letter-spacing: 0.10em; color: #201d17;
        padding: 1px 5px; border-radius: 3px; background: #ff581a; color: #ffffff;
        box-shadow: 0 1px 2px rgba(0,0,0,0.35);
      }
      .n9-knobs {
        display: grid; grid-template-columns: repeat(5, 1fr); align-items: center; justify-items: center;
        gap: 2px; padding: 3px 4px;
        background: rgba(255,255,255,0.32); border: 1px solid rgba(60, 52, 40, 0.28); border-radius: 5px;
      }
      .n9-bank-bar {
        display: flex; flex-direction: column; gap: 3px;
        padding: 3px 5px; border-radius: 4px;
        background: rgba(54, 48, 38, 0.12); border: 1px solid rgba(60, 52, 40, 0.26);
      }
      .n9-bank-row {
        display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap;
      }
      .n9-bank-lbl {
        font-size: 8.5px; font-weight: 900; letter-spacing: 0.06em; color: #3a342a;
      }
      .n9-bank-btn, .n9-len-btn {
        font-family: inherit; font-size: 8.5px; font-weight: 900; line-height: 1;
        padding: 2.5px 5px; border-radius: 3px; cursor: pointer;
        border: 1px solid #4c463b; background: #e8e0cf; color: #403a30;
        transition: all 0.08s ease;
      }
      .n9-bank-btn.fl-slot { border-color: #b45309; color: #92400e; background: #fde68a; }
      .n9-bank-btn.in-chain {
        background: #35312a; color: #f5efe2; border-color: #1c1914;
      }
      .n9-bank-btn.dimmed { opacity: 0.45; }
      .n9-bank-btn.editing {
        background: linear-gradient(180deg, #ff6c2c 0%, #d93800 100%);
        color: #ffffff; border-color: #ffb899; box-shadow: 0 0 6px rgba(255, 88, 26, 0.65);
      }
      .n9-bank-btn.playing {
        box-shadow: 0 0 0 1.5px #22e58a, 0 0 7px rgba(34, 229, 138, 0.85);
      }
      .n9-bank-btn.editing.playing {
        box-shadow: 0 0 0 1.5px #22e58a, 0 0 8px rgba(34, 229, 138, 0.9);
      }
      .n9-len-btn.lit {
        background: #ff581a; color: #ffffff; border-color: #ffd8b8;
        box-shadow: 0 0 6px rgba(255, 88, 26, 0.6);
      }
      .n9-fill-btn {
        font-family: inherit; font-size: 8.5px; font-weight: 900; line-height: 1;
        padding: 2.5px 7px; border-radius: 3px; cursor: pointer;
        border: 1px solid #991b1b; background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
        color: #1f1404; box-shadow: 0 1px 2px rgba(0,0,0,0.3);
      }
      .n9-fill-btn.firing {
        background: linear-gradient(180deg, #ff4500 0%, #dc2626 100%);
        color: #ffffff; border-color: #fecaca; box-shadow: 0 0 9px #ff4500;
      }
      .n9-matrix {
        background: #23201c; border: 1.5px solid #4a4439; border-radius: 5px;
        padding: 4px 5px; display: flex; flex-direction: column; gap: 2.5px;
        box-shadow: inset 0 2px 8px rgba(0,0,0,0.85);
      }
      .n9-row {
        display: grid; grid-template-columns: 36px repeat(16, 1fr); align-items: center; gap: 2px;
      }
      .n9-pad {
        height: 15px; border-radius: 3px; border: 1px solid #16130f;
        background: linear-gradient(180deg, #4b453c 0%, #2f2b25 100%); color: #efe7d6;
        font-family: inherit; font-size: 8px; font-weight: 900; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; padding: 0;
        transition: transform 0.06s ease;
      }
      .n9-pad.hit {
        background: linear-gradient(180deg, #ff7a33 0%, #ff4500 100%); color: #ffffff;
        border-color: #ffd8b8; box-shadow: 0 0 8px #ff581a; transform: scale(1.04);
      }
      .n9-step {
        height: 14px; border-radius: 2px; border: 1px solid #16130f; cursor: pointer; position: relative; padding: 0;
        background: #4e4941;
      }
      .n9-step.grp-alt { background: #6b6458; }
      .n9-step.on {
        background: linear-gradient(180deg, #ff6c2c 0%, #d93800 100%);
        border-color: #ffb899; box-shadow: 0 0 5px rgba(255, 88, 26, 0.75);
      }
      .n9-step.playhead {
        outline: 1.5px solid #ffffff; z-index: 2;
      }
      .n9-step.on.playhead {
        background: #fff2b2; box-shadow: 0 0 8px #ffffff;
      }
      .cl-btn.eject { border-color: rgba(255, 130, 96, 0.35); color: #9fb0c8; opacity: 0.65; }
      .cl-btn.eject.loaded { opacity: 1; border-color: #ff7a59; color: #ff9c82; background: rgba(255, 92, 56, 0.16); }
    `;
    document.head.appendChild(style);
  }

  function segmentColor(idx, sk) {
    const t = (sk && sk.tiers) || SKIN_PRESETS.NEON.tiers;
    if (idx <= 5) return t[0];
    if (idx <= 10) return t[1];
    if (idx <= 15) return t[2];
    return t[3];
  }

  function clampToPhrase(phrase, intensity) {
    const def = PHRASE_DEFS[phrase] || PHRASE_DEFS.VERSE;
    return Math.min(def.max, Math.max(def.min, Math.round(Number(intensity) || def.def)));
  }

  function buildDemoTrackCues(deckId) {
    if (deckId === 'B') {
      return [
        { bar: 0, beat: 0, phrase: 'INTRO', intensity: 3, kickOff: true, clapOff: true, mode: 'INTENSITY', presetLabel: 'TRANCE CHILL' },
        { bar: 4, beat: 0, phrase: 'VERSE', intensity: 10, kickOff: false, clapOff: true, mode: 'INTENSITY', presetLabel: 'KICK FLOW' },
        { bar: 12, beat: 0, phrase: 'BUILD', intensity: 15, kickOff: true, clapOff: false, mode: 'INTENSITY', presetLabel: 'FIST DRIVE' },
        { bar: 16, beat: 0, phrase: 'DROP', intensity: 20, kickOff: false, clapOff: false, mode: 'INTENSITY', presetLabel: 'CHAOS 3: CYBER STOMP' },
        { bar: 24, beat: 0, phrase: 'BREAKDOWN', intensity: 6, kickOff: true, clapOff: true, mode: 'INTENSITY', presetLabel: 'RISER BREATHE' },
        { bar: 28, beat: 0, phrase: 'OUTRO', intensity: 2, kickOff: true, clapOff: true, mode: 'INTENSITY', presetLabel: 'SWAY CHILL' }
      ];
    }
    return [
      { bar: 0, beat: 0, phrase: 'INTRO', intensity: 2, kickOff: true, clapOff: true, mode: 'INTENSITY', presetLabel: 'SWAY CHILL' },
      { bar: 4, beat: 0, phrase: 'VERSE', intensity: 8, kickOff: false, clapOff: true, mode: 'INTENSITY', presetLabel: 'POCKET 2-STEP' },
      { bar: 12, beat: 0, phrase: 'BREAKDOWN', intensity: 4, kickOff: true, clapOff: true, mode: 'INTENSITY', presetLabel: 'SOLID BREATHE' },
      { bar: 16, beat: 0, phrase: 'BUILD', intensity: 14, kickOff: true, clapOff: false, mode: 'INTENSITY', presetLabel: 'MOONWALK BUILD' },
      { bar: 20, beat: 0, phrase: 'DROP', intensity: 19, kickOff: false, clapOff: false, mode: 'INTENSITY', presetLabel: 'CHAOS 2: WINDMILL' },
      { bar: 28, beat: 0, phrase: 'OUTRO', intensity: 2, kickOff: true, clapOff: true, mode: 'INTENSITY', presetLabel: 'SWAY CHILL' }
    ];
  }

  const ZOOM_BARS_STEPS = [1, 2, 4, 8, 16, 32, 64];
  const DJ_KEYMAP = {
    A: {
      cue: 'KeyQ',
      play: 'KeyW',
      jumpBack: 'BracketLeft',
      jumpFwd: 'BracketRight',
      hotcues: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8'],
      requireShiftForHotcues: false
    },
    B: {
      cue: 'KeyO',
      play: 'KeyP',
      jumpBack: 'Semicolon',
      jumpFwd: 'Quote',
      hotcues: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8'],
      requireShiftForHotcues: true
    }
  };
  const spectralCache = new Map();

  function buildPyramidLevelsFromFinest(finestLvl) {
    const levels = [finestLvl];
    let cur = finestLvl;
    while (cur.bins > 1200) {
      const nextBins = Math.max(450, Math.ceil(cur.bins / 4));
      const nL = new Float32Array(nextBins), nM = new Float32Array(nextBins), nH = new Float32Array(nextBins);
      for (let i = 0; i < cur.bins; i++) {
        const dst = Math.min(nextBins - 1, Math.floor((i * nextBins) / cur.bins));
        if (cur.low[i] > nL[dst]) nL[dst] = cur.low[i];
        if (cur.mid[i] > nM[dst]) nM[dst] = cur.mid[i];
        if (cur.high[i] > nH[dst]) nH[dst] = cur.high[i];
      }
      cur = { bins: nextBins, low: nL, mid: nM, high: nH };
      levels.push(cur);
    }
    return levels.reverse(); // coarsest -> finest
  }

  function pickPyramidLevel(spectral, viewSec, canvasWidthPx) {
    if (!spectral) return null;
    const pyr = spectral.pyramid;
    if (!Array.isArray(pyr) || pyr.length === 0) return spectral;
    const targetSecPerPx = Math.max(0.0005, viewSec / Math.max(1, canvasWidthPx));
    const dur = Math.max(0.1, spectral.durationSec || 60);
    for (let i = 0; i < pyr.length; i++) {
      if ((dur / pyr[i].bins) <= targetSecPerPx * 1.15) return pyr[i];
    }
    return pyr[pyr.length - 1];
  }

  function buildDemoSpectralBins(totalBars, bpm, seedOffset) {
    const bins = 14400;
    const low = new Float32Array(bins), mid = new Float32Array(bins), high = new Float32Array(bins);
    const durationSec = (totalBars * 4 * 60) / bpm;
    for (let i = 0; i < bins; i++) {
      const barPos = (i / bins) * totalBars;
      const beatFrac = (barPos * 4) % 1;
      const beatIdx = Math.floor(barPos * 4) % 4;
      const kickEnv = Math.exp(-beatFrac * 9.5) * (1.0 - 0.12 * (beatIdx % 2));
      const snareEnv = (beatIdx === 1 || beatIdx === 3) ? Math.exp(-beatFrac * 13.0) * 0.85 : 0;
      const hatEnv = Math.exp(-(((barPos * 8 + 0.5) % 1)) * 16.0);
      const subWave = 0.5 + 0.5 * Math.sin(barPos * Math.PI * 16 + seedOffset);
      let gain = 0.52;
      if (seedOffset > 0) {
        gain = barPos < 4 ? 0.36 : (barPos < 12 ? 0.72 : (barPos < 16 ? 0.85 : (barPos < 24 ? 1.0 : (barPos < 28 ? 0.32 : 0.25))));
      } else {
        gain = barPos < 4 ? 0.32 : (barPos < 12 ? 0.68 : (barPos < 16 ? 0.30 : (barPos < 20 ? 0.78 : (barPos < 28 ? 0.98 : 0.25))));
      }
      low[i] = Math.min(1, gain * (0.14 + kickEnv * 0.86));
      mid[i] = Math.min(1, gain * (0.16 + snareEnv * 0.48 + subWave * 0.34));
      high[i] = Math.min(1, gain * (0.08 + hatEnv * 0.68 + snareEnv * 0.25));
    }
    const pyramid = buildPyramidLevelsFromFinest({ bins, low, mid, high });
    const ov = pyramid[0];
    return { bins: ov.bins, low: ov.low, mid: ov.mid, high: ov.high, durationSec, pyramid };
  }

  function extractSpectralBins(audioBuffer, customBins, cacheKey) {
    if (cacheKey && spectralCache.has(cacheKey)) return spectralCache.get(cacheKey);
    const sr = audioBuffer.sampleRate || 44100;
    const ch0 = audioBuffer.getChannelData(0);
    const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : null;
    const len = ch0.length;
    const bins = customBins || Math.min(48000, Math.max(7200, Math.ceil(len / 128)));
    const low = new Float32Array(bins), mid = new Float32Array(bins), high = new Float32Array(bins);
    const binSpan = Math.max(1, len / bins);
    const step = customBins ? Math.max(1, Math.floor(len / (bins * 26))) : Math.max(1, Math.floor(binSpan / 16));
    let lp = 0, bp = 0;
    const lpAlpha = Math.min(0.45, (2 * Math.PI * 210) / (sr / step + 2 * Math.PI * 210));
    const midAlpha = Math.min(0.7, (2 * Math.PI * 2200) / (sr / step + 2 * Math.PI * 2200));
    let peakMax = 0.001;
    for (let b = 0; b < bins; b++) {
      const start = Math.floor(b * binSpan), end = Math.min(len, Math.floor((b + 1) * binSpan));
      let lAcc = 0, mAcc = 0, hAcc = 0, count = 0;
      for (let i = start; i < end; i += step) {
        const s = ch1 ? (ch0[i] + ch1[i]) * 0.5 : ch0[i];
        lp += lpAlpha * (s - lp); bp += midAlpha * (s - bp);
        lAcc = Math.max(lAcc, Math.abs(lp));
        mAcc = Math.max(mAcc, Math.abs(bp - lp));
        hAcc = Math.max(hAcc, Math.abs(s - bp));
        count++;
      }
      if (count > 0) { low[b] = lAcc; mid[b] = mAcc; high[b] = hAcc; peakMax = Math.max(peakMax, lAcc, mAcc, hAcc); }
    }
    const inv = 1.0 / peakMax;
    for (let b = 0; b < bins; b++) {
      low[b] = Math.min(1, low[b] * inv * 1.12); mid[b] = Math.min(1, mid[b] * inv * 1.18); high[b] = Math.min(1, high[b] * inv * 1.25);
    }
    if (customBins) return { bins, low, mid, high, durationSec: audioBuffer.duration };
    const pyramid = buildPyramidLevelsFromFinest({ bins, low, mid, high });
    const ov = pyramid[0];
    const res = { bins: ov.bins, low: ov.low, mid: ov.mid, high: ov.high, durationSec: audioBuffer.duration, pyramid };
    if (cacheKey) spectralCache.set(cacheKey, res);
    return res;
  }

  function estimateAudioBpm(audioBuffer) {
    try {
      const sr = audioBuffer.sampleRate || 44100;
      const ch = audioBuffer.getChannelData(0);
      const startSample = Math.min(ch.length - 1, Math.floor(sr * 8));
      const winLen = Math.min(ch.length - startSample, Math.floor(sr * 24));
      if (winLen < sr * 4) return 124;
      const envRate = 100, hop = Math.max(1, Math.floor(sr / envRate)), frames = Math.floor(winLen / hop);
      const env = new Float32Array(frames);
      let lp = 0;
      for (let f = 0; f < frames; f++) {
        let e = 0, base = startSample + f * hop;
        for (let k = 0; k < hop; k += 8) { lp += 0.03 * (ch[base + k] - lp); e += lp * lp; }
        env[f] = e;
      }
      let bestBpm = 124, bestScore = -1;
      for (let bpm = 70; bpm <= 175; bpm++) {
        const lag = (60 / bpm) * envRate;
        let score = 0;
        for (let m = 1; m <= 4; m++) {
          const sl = Math.round(lag * m);
          for (let i = 0; i + sl < frames; i += 2) score += env[i] * env[i + sl];
        }
        const w = score * ((bpm >= 105 && bpm <= 145) ? 1.06 : 1.0);
        if (w > bestScore) { bestScore = w; bestBpm = bpm; }
      }
      return bestBpm;
    } catch (_e) { return 124; }
  }

  function estimateGridAnchorSec(audioBuffer, bpm) {
    try {
      const sr = audioBuffer.sampleRate || 44100;
      const ch = audioBuffer.getChannelData(0);
      const winSamples = Math.min(ch.length, Math.floor(sr * 24));
      if (winSamples < sr * 2) return 0;
      const spb = 60.0 / Math.max(40, bpm || 124);
      const hop = Math.max(1, Math.floor(sr / 200));
      const frames = Math.floor(winSamples / hop);
      const phaseBins = 100;
      const phaseScores = new Float32Array(phaseBins);
      let lp = 0, prevE = 0;
      for (let f = 0; f < frames; f++) {
        let e = 0, base = f * hop;
        for (let k = 0; k < hop; k += 6) { lp += 0.03 * (ch[base + k] - lp); e += lp * lp; }
        const onset = Math.max(0, e - prevE * 0.9);
        prevE = e;
        const sec = (f * hop) / sr;
        const ph = (((sec % spb) / spb) * phaseBins) | 0;
        if (ph >= 0 && ph < phaseBins) phaseScores[ph] += onset;
      }
      let bestPh = 0, bestVal = -1;
      for (let i = 0; i < phaseBins; i++) {
        if (phaseScores[i] > bestVal) { bestVal = phaseScores[i]; bestPh = i; }
      }
      const rawSec = (bestPh / phaseBins) * spb;
      return Math.round(rawSec * 1000) / 1000;
    } catch (_e) { return 0; }
  }

  function formatDeckClockSec(sec) {
    const s = Math.max(0, Math.floor(Math.abs(sec) || 0));
    const m = Math.floor(s / 60), r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function createRotaryKnob(container, label, opts) {
    const unit = document.createElement('div');
    unit.className = 's11-knob-unit';
    unit.title = `${label}: drag up/down, double-click to reset`;
    const size = opts.size || 30;
    const r = size * 0.34;
    const cx = size / 2;
    const roleCls = opts.role ? `role-${opts.role}` : 'role-a';

    let ticks = '';
    for (let deg = -135; deg <= 135; deg += 27) {
      const rad = ((deg - 90) * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * (r + 2.2);
      const y1 = cx + Math.sin(rad) * (r + 2.2);
      const x2 = cx + Math.cos(rad) * (r + 4.4);
      const y2 = cx + Math.sin(rad) * (r + 4.4);
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,0.42)" stroke-width="${deg === 0 ? 1.4 : 0.9}" />`;
    }

    unit.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        ${ticks}
        <circle class="s11-knob-cup" cx="${cx}" cy="${cx}" r="${r + 1.5}" stroke-width="1" />
        <circle class="s11-knob-body ${opts.silver ? 'silver' : 'dark'}" cx="${cx}" cy="${cx}" r="${r}" stroke-width="1.4" />
        <circle class="s11-knob-crown" cx="${cx}" cy="${cx}" r="${(r * 0.68).toFixed(1)}" stroke-width="0.9" stroke-dasharray="1.8 1.6" />
        <line class="s11-ptr ${roleCls}" x1="${cx}" y1="${cx - 1}" x2="${cx}" y2="${(cx - r + 1.4).toFixed(1)}" stroke-width="2.3" stroke-linecap="round" />
      </svg>
      <span class="s11-knob-lbl">${label}</span>
    `;
    container.appendChild(unit);
    const ptr = unit.querySelector('.s11-ptr');
    let value = opts.defaultValue !== undefined ? opts.defaultValue : 0; // normalized -1..1 (or 0..1 when unipolar)

    const updateVisual = () => {
      const norm = opts.unipolar ? (value * 2 - 1) : value; // -1..1 -> -135deg .. +135deg
      const deg = norm * 135;
      ptr.setAttribute('transform', `rotate(${deg} ${cx} ${cx})`);
    };
    updateVisual();

    unit.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const startY = e.clientY;
      const startVal = value;
      const onMove = (ev) => {
        const dy = startY - ev.clientY;
        const next = opts.unipolar
          ? Math.min(1, Math.max(0, startVal + dy / 90))
          : Math.min(1, Math.max(-1, startVal + dy / 75));
        value = next;
        updateVisual();
        if (opts.onChange) opts.onChange(value);
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    unit.addEventListener('dblclick', () => {
      value = opts.defaultValue !== undefined ? opts.defaultValue : 0;
      updateVisual();
      if (opts.onChange) opts.onChange(value);
    });

    return {
      setValue: (v) => { value = v; updateVisual(); },
      getValue: () => value
    };
  }

  function createVerticalFader(slotEl, initialFrac, onChange) {
    const track = document.createElement('div');
    track.className = 's11-vf-track';
    track.innerHTML = `<div class="s11-vf-rail"></div><div class="s11-vf-cap"></div>`;
    slotEl.appendChild(track);
    const cap = track.querySelector('.s11-vf-cap');
    let frac = initialFrac;
    const paint = () => {
      cap.style.bottom = `${8 + frac * (track.clientHeight ? track.clientHeight - 24 : 76)}px`;
    };
    requestAnimationFrame(paint);

    const handleY = (clientY) => {
      const r = track.getBoundingClientRect();
      const usable = Math.max(20, r.height - 16);
      const raw = 1 - (clientY - (r.top + 8)) / usable;
      frac = Math.min(1, Math.max(0, raw));
      cap.style.bottom = `${8 + frac * (usable - 8)}px`;
      if (onChange) onChange(frac);
    };
    track.addEventListener('mousedown', (e) => {
      e.preventDefault();
      handleY(e.clientY);
      const onMove = (ev) => handleY(ev.clientY);
      const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
    return { setFrac: (v) => { frac = v; paint(); }, repaint: paint };
  }

  function createDeckModel(id, bpmDefault, accentColor, seedOffset) {
    return {
      id, accentColor,
      trackId: `DEMO_DECK_${id}`,
      trackKey: `DEMO_DECK_${id}`,
      trackName: `DECK_${id}_HOUSE_${bpmDefault}.SYNTH`,
      bpm: bpmDefault, beatOriginSec: 0, gridLocked: false, gridPanelOpen: false, tapTimes: [], totalBars: 32,
      durationSec: (32 * 4 * 60) / bpmDefault,
      mainCueSec: 0, cupMode: false, cueHoldPlaying: false, hcHoldSlot: -1,
      hotcues: new Array(8).fill(null),
      cues: buildDemoTrackCues(id),
      selectedCueIndex: 0,
      dances: ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS'],
      spectral: buildDemoSpectralBins(32, bpmDefault, seedOffset),
      audioBuffer: null, sourceNode: null, sourceGain: null, scheduledJump: null, dsp: null,
      isPlaying: false, syncToMaster: true, playbackRate: 1.0,
      playStartTime: 0, playOffsetSec: 0, currentSec: 0, lastTriggeredCueKey: null,
      loopMode: 'OFF', loopBeats: 4, loopAnchorSec: 0, loopInSec: 0, loopOutSec: (4 * 4 * 60) / bpmDefault,
      trim: 0.85, eqHi: 0, eqMid: 0, eqLow: 0, filterSweep: 0, bassKill: false, chFader: 1.0,
      vuSmooth: 0, vuPeakIdx: -1, vuPeakHoldFrames: 0,
      zoomBars: 8,
      midiClips: {}, midiCutEnv: {},
      midiCanvas: document.createElement('canvas'), midiCtx: null,
      midiDirty: true, midiCachedW: 0, midiCachedH: 0, midiCachedDpr: 1,
      ovCanvas: document.createElement('canvas'), ovCtx: null,
      ovDirty: true, ovCachedW: 0, ovCachedH: 0, ovCachedDpr: 1,
      bgCanvas: document.createElement('canvas'), bgCtx: null,
      bgDirty: true, bgCachedW: 0, bgCachedH: 0, bgCachedDpr: 1, lastBarLabel: ''
    };
  }

  function createCueLab(callbacks) {
    injectCueLabStyles();

    const decks = {
      A: createDeckModel('A', 124, '#00f0ff', 0),
      B: createDeckModel('B', 126, '#ff2e88', 2.3)
    };
    decks.A.bgCtx = decks.A.bgCanvas.getContext('2d');
    decks.B.bgCtx = decks.B.bgCanvas.getContext('2d');
    decks.A.ovCtx = decks.A.ovCanvas.getContext('2d');
    decks.B.ovCtx = decks.B.ovCanvas.getContext('2d');
    decks.A.midiCtx = decks.A.midiCanvas.getContext('2d');
    decks.B.midiCtx = decks.B.midiCanvas.getContext('2d');

    let savedSkin = 'NEON';
    let savedSplitPct = 50;
    try {
      const stored = localStorage.getItem('miami_cue_skin');
      if (stored && SKIN_PRESETS[stored]) savedSkin = stored;
      const storedSplit = Number(localStorage.getItem('miami_dj_split_pct'));
      if (Number.isFinite(storedSplit) && storedSplit >= 30 && storedSplit <= 68) savedSplitPct = Math.round(storedSplit);
    } catch (_e) {}

    const state = {
      isOpen: false,
      djMode: false, // false = wide single-deck CUE LAB; true = Stage Split + 3-Column [Deck A | Mixer | Deck B]
      djSplitPct: savedSplitPct,
      skinId: savedSkin,
      activeDeckId: 'A',
      onAirDeck: 'A',
      snapMode: 'BAR',
      quantEnabled: true,
      quantMode: 'BEAT',
      clickAction: 'CUE',
      zoom: 1,
      linkZoom: false,
      playheadRatio: 0.5,
      activePhrase: 'INTRO',
      xfade: 0.0,
      masterVol: 0.90,
      muted: false,
      synthBeat: false,
      synth303Open: false,
      tr909Open: false,
      tr909Large: false,
      synthFreeLastMs: 0,
      synthFreeBeatPos: 0,
      midiStripOpen: false,
      synthLarge: false,
      clipDeckOpen: false,
      clipQuant: 'BEAT',    // 'BEAT' | 'BAR' | 'FREE'
      clipRoute: 'MSTR',    // 'MSTR' | 'A' | 'B'
      clipMasterVol: 0.85,
      lastClipBeatAbs: -1,
      lastClipBarAbs: -1,
      midiTool: 'NOTE',     // 'NOTE' | 'ACC' | 'SLD' | 'CUT' | 'MUTE' | 'ERASE'
      midiScope: 'BAR',     // 'BAR' | 'PAT'
      midiScaleLock: true,  // Acid Minor snap vs Chromatic
      midiBarStart: 0,      // First bar shown in the 4-bar piano-roll window
      midiFollow: true,     // Auto-page 4-bar window with playhead
      midiHoverText: '4-BAR PIANO ROLL • CLICK OR DRAG TO DRAW',
      synthDeckId: 'A',
      synthDrums: true,
      drumMode: 'FREE',     // 'FREE' (always pounds 909 grid) | 'CUE' (honors Cue Lab KICK:OFF/CLAP:OFF & BUILD rolls)
      drum909: {
        volume: 0.86,
        kickTune: 0.50,
        kickDecay: 0.50,
        snareSnap: 0.58,
        hatDecay: 0.45,
        patIdx: 0,
        editBank: 0,
        playBank: 0,
        chainLen: 8,
        autoFillEvery: 8,   // TR-08 style: 0 (MAN) | 2 | 4 | 8 | 16 measures
        manualFillBar: -1,
        fillArmed: false,
        wasFillBar: false,
        lastStepBarAbs: 0
      },
      nextSynthBeatTime: 0,
      nextSynthBeatIdx: 0,
      last303StepAbs: -1,
      lastDrumStepAbs: -1,
      last303RollAbs: -1,
      last303LedStep: -1,
      lastSynthCueRef: null,
      synthLights: true,
      fxEnv: { acidAccent: 0, acidStep: 0, acidCut: 0.42, drumKick: 0, drumClap: 0, clipVu: 0 },
      synth303: {
        wave: 'sawtooth',
        subOn: false,     // -12st Square sub-oscillator
        lfoDiv: 'OFF',    // 'OFF' | '2B' | '1/4' | '1/8' BPM-synced cutoff LFO
        mutateOn: false,  // Evolve 2 steps every 4 bars
        chaosRoll: false, // Momentary 1/32 acid stutter + pitch ratchet
        lastMidi: 33,
        volume: 0.10,     // dedicated 303 + 909 synth output gain (enters gently at 10%)
        tuning: 0.5,      // -12..+12 semitones
        cutoff: 0.42,     // 110..3800 Hz
        reso: 0.64,       // Q 1.5..26 (Devil Fish range)
        envMod: 0.72,     // sweep multiplier
        decay: 0.44,      // 0.08..0.75s
        accent: 0.76,     // accent boost
        overdrive: 0.28,  // Pre-VCF + DS-1 post-VCF diode saturation
        lpfMaster: 1.0,   // Dedicated 24dB/oct sub-zero post-303 LPF choke (18Hz..16kHz -> 0)
        drumLpf: 1.0,     // Dedicated 24dB/oct sub-zero 909 drums LPF choke (18Hz..16kHz -> 0)
        delayMix: 0.24,   // BPM-synced Ping-Pong BBD acid delay send
        feedback: 0.36,   // Delay regenerate + resonant Q boost
        delayDiv: '3/16', // '3/16' (dotted 8th) | '1/8' | '1/16'
        envMode: 'BUTTER', // 'BUTTER' | 'SNAP' | 'SWELL' | 'WOW'
        rootOffset: 0,   // semitone transpose via keybed
        forceAccent: false,
        forceSlide: false,
        patternIdx: 0,
        timeDiv: 1,       // 1 = 1x (16ths) | 2 = 1/2x (half-time) | 4 = 1/4x (quarter-time)
        twistIdx: 0,
        twistSnapshot: null,
        twistManualLocks: {},
        voice: null,
        synthBus: null,
        busDeckId: 'A',
        noiseBuf: null
      },
      audioCtx: null,
      masterGain: null,
      decks
    };
    const getSkin = () => SKIN_PRESETS[state.skinId] || SKIN_PRESETS.NEON;
    const initSk = applySkinVariables(state.skinId);
    decks.A.accentColor = initSk.accentA;
    decks.B.accentColor = initSk.accentB;

    const frameEl = document.createElement('div');
    frameEl.id = 'stage-cockpit-frame';
    frameEl.innerHTML = '<span class="hw-screw tl"></span><span class="hw-screw tr"></span><span class="hw-screw bl"></span><span class="hw-screw br"></span>';
    document.body.appendChild(frameEl);

    const deckEl = document.createElement('div');
    deckEl.id = 'cue-lab-deck';
    deckEl.innerHTML = `
      <div id="dj-splitter-handle" class="dj-split-handle" title="Drag to resize Stage vs DJ Decks (double-click: 50%)"></div>
      <span class="hw-screw tl"></span><span class="hw-screw tr"></span><span class="hw-screw bl"></span><span class="hw-screw br"></span>
      <div class="cl-row" style="margin-bottom:4px;">
        <div class="cl-group">
          <span class="cl-badge" id="cl-mode-badge">CUE LAB // STUDIO</span>
          <button id="cl-dj-toggle" class="cl-btn gold" title="Switch between Wide Single-Waveform Cue Lab and Split 3-Column DJ Mode">MODE: CUE LAB</button>
          <button id="cl-skin-btn" class="cl-btn" title="Cycle 10 studio hardware skins">SKIN: ${initSk.skinName || initSk.id}</button>
          <div id="cl-split-presets" class="cl-group" style="display:none;gap:2px;">
            <button id="cl-split-60" class="cl-btn dj-split-btn" data-split="60" title="60% Stage / 40% DJ">60</button>
            <button id="cl-split-50" class="cl-btn dj-split-btn" data-split="50" title="50% Stage / 50% DJ">50</button>
            <button id="cl-split-40" class="cl-btn dj-split-btn" data-split="40" title="40% Stage / 60% DJ">40</button>
            <button id="cl-split-30" class="cl-btn dj-split-btn" data-split="30" title="30% Stage / 70% DJ">30</button>
          </div>
          <button id="cl-focus-a" class="cl-btn active" style="display:none;">DECK A</button>
          <button id="cl-focus-b" class="cl-btn pink" style="display:none;">DECK B</button>
          <span id="cl-onair-banner" style="font-size:12px;font-weight:800;color:var(--cl-gold);display:none;">ON AIR: DECK A</span>
        </div>
        <div class="cl-group">
          <button id="cl-synth-btn" class="cl-btn" title="Open Logo-Free Silver TB-303 Acid Synth">303: OFF</button>
          <button id="cl-909-toggle" class="cl-btn" title="Open Classic Cream TR-909 Drum Machine">909: OFF</button>
          <button id="cl-midi-toggle" class="cl-btn" title="Toggle Timeline 303 MIDI Piano-Roll & Cutoff Envelope Strip">MIDI: OFF</button>
          <button id="cl-clips-toggle" class="cl-btn" title="Open Sample Deck C + 4-Bar 303 Resample Clip Bay">DECK C</button>
          <button id="cl-circus-toggle" class="cl-btn active" title="Toggle Synth + Sampler Audio-Reactive Stage Lights, Lasers & Dancer Circus Magic">CIRCUS: ON</button>
          <button id="cl-snap-mode" class="cl-btn active">SNAP: BAR</button>
          <button id="cl-quant-mode" class="cl-btn quant-btn active" title="Audio-Clock Quantized Jumps & Sync Start (click: BEAT/BAR/OFF)">QUANT: BEAT</button>
          <button id="cl-click-mode" class="cl-btn pink active">CLICK: +CUE</button>
          <button id="cl-zoom-btn" class="cl-btn">1x ZOOM</button>
          <button id="cl-export-btn" class="cl-btn active">EXPORT JSON</button>
          <button id="cl-close-btn" class="cl-btn">✕</button>
        </div>
      </div>

      <div id="cl-workstation" class="cl-workstation">
      <div id="cl-lane-A" class="cl-deck-lane focused-a">
        <div class="cl-row">
          <div class="cl-group">
            <span class="cl-badge">DECK A</span>
            <span id="cl-title-A" style="font-size:13px;font-weight:700;color:var(--cl-text);"></span>
            <button id="cl-drop-A" class="cl-btn">DROP AUDIO / JSON</button>
            <button id="cl-eject-A" class="cl-btn eject" title="Eject loaded audio file and reset Deck A back to clean synth/demo">⏏ EJECT</button>
            <input id="cl-file-A" type="file" accept="audio/*,.json,application/json" style="display:none;" />
          </div>
          <div class="cl-group" style="margin-left:auto;">
            <button id="cl-sync-A" class="cl-btn active" title="Sync Deck A to Global Master Clock">SYNC</button>
            <button id="cl-beat1-A" class="cl-btn gold">BEAT 1</button>
            <button id="cl-grid-btn-A" class="cl-btn" title="Open Beatgrid Tools (TAP / SET / ±1ms / ±0.01 / ×2 / LOCK)">GRID</button>
            <button id="cl-loop-A" class="cl-btn">LOOP: OFF</button>
            <button id="cl-in-A" class="cl-btn">IN</button>
            <button id="cl-out-A" class="cl-btn">OUT</button>
            <span id="cl-time-A" class="cl-time-read">00:00 / -01:02  +0.0%</span>
            <span id="cl-bar-A" style="font-size:13.5px;font-weight:800;color:var(--cl-gold);min-width:82px;text-align:center;">BAR 001.1</span>
          </div>
          <div class="cl-transport-dock">
            <button id="cl-bpm-dn-A" class="cl-btn">-1</button>
            <span id="cl-bpm-A" style="font-size:13px;font-weight:800;color:var(--cl-accent-a);min-width:68px;text-align:center;">124.00</span>
            <button id="cl-bpm-up-A" class="cl-btn">+1</button>
            <button id="cl-stop-A" class="cl-btn skip" title="Stop & Return Deck A to Start (BAR 001.1)">
              <svg width="13" height="11" viewBox="0 0 13 11" fill="currentColor"><rect x="1.2" y="2" width="2" height="7" rx="0.5"/><rect x="4.8" y="2" width="7" height="7" rx="1"/></svg>
            </button>
            <button id="cl-back-A" class="cl-btn skip" title="Back 1 Bar (double-click: Start)">
              <svg width="13" height="11" viewBox="0 0 13 11" fill="currentColor"><polygon points="6,1 1,5.5 6,10"/><polygon points="12,1 7,5.5 12,10"/></svg>
            </button>
            <button id="cl-play-A" class="cl-btn play" title="Play / Pause Deck A (Space)">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><polygon points="3,1.5 10.5,6 3,10.5"/></svg>
            </button>
            <button id="cl-cue-A" class="cl-btn cue-btn" title="Traktor CUE (set / hold preview / back-cue)">CUE</button>
            <button id="cl-cup-A" class="cl-btn" title="Toggle CUP (Cue-Play on release)">CUP</button>
            <button id="cl-fwd-A" class="cl-btn skip" title="Forward 1 Bar">
              <svg width="13" height="11" viewBox="0 0 13 11" fill="currentColor"><polygon points="1,1 6,5.5 1,10"/><polygon points="7,1 12,5.5 7,10"/></svg>
            </button>
            <button id="cl-nudge-dn-A" class="cl-btn" title="Nudge grid left 10ms">◄10ms</button>
            <button id="cl-nudge-up-A" class="cl-btn" title="Nudge grid right 10ms">10ms►</button>
          </div>
        </div>
        <div id="cl-grid-bar-A" class="cl-grid-bar">
          <div class="cl-group" style="gap:3px;">
            <button id="cl-grid-tap-A" class="cl-grid-btn" title="Tap tempo to set BPM">TAP</button>
            <button id="cl-grid-set-A" class="cl-grid-btn" title="Set Beatgrid Marker at Playhead">SET</button>
            <button id="cl-grid-ms-dn-A" class="cl-grid-btn" title="Shift grid -1ms">−1ms</button>
            <button id="cl-grid-ms-up-A" class="cl-grid-btn" title="Shift grid +1ms">+1ms</button>
          </div>
          <div class="cl-group" style="gap:3px;">
            <button id="cl-grid-bpm-dn-A" class="cl-grid-btn" title="Fine BPM -0.01">−0.01</button>
            <button id="cl-grid-bpm-up-A" class="cl-grid-btn" title="Fine BPM +0.01">+0.01</button>
            <button id="cl-grid-half-A" class="cl-grid-btn" title="Halve BPM (÷2)">÷2</button>
            <button id="cl-grid-dbl-A" class="cl-grid-btn" title="Double BPM (×2)">×2</button>
            <button id="cl-grid-lock-A" class="cl-grid-btn" title="Lock Beatgrid & BPM edits">LOCK</button>
          </div>
        </div>
        <div class="cl-overview-wrap" id="cl-ov-wrap-A"><canvas id="cl-ov-canvas-A" class="cl-ov-canvas"></canvas></div>
        <div class="cl-wave-wrap" id="cl-wrap-A">
          <canvas id="cl-canvas-A" class="cl-wave-canvas"></canvas>
          <div class="cl-wave-zoom-pill" id="cl-zpill-A">
            <button id="cl-zoom-dn-A" class="cl-zbtn" title="Zoom Out (More Bars)">−</button>
            <span id="cl-zoom-lbl-A" class="cl-zlbl" title="Click to Link Zoom across Deck A & B">8 BARS</span>
            <button id="cl-zoom-up-A" class="cl-zbtn" title="Zoom In (Fewer Bars)">+</button>
          </div>
        </div>
        <div class="dj-perf-row" id="cl-perf-A">
          <div class="dj-perf-blk">
            <span class="dj-perf-lbl">HOTCUES (SHIFT: DEL)</span>
            <div class="dj-hc-grid">
              <button id="cl-hc-A-0" class="dj-pad-btn hc-empty">1</button><button id="cl-hc-A-1" class="dj-pad-btn hc-empty">2</button><button id="cl-hc-A-2" class="dj-pad-btn hc-empty">3</button><button id="cl-hc-A-3" class="dj-pad-btn hc-empty">4</button>
              <button id="cl-hc-A-4" class="dj-pad-btn hc-empty">5</button><button id="cl-hc-A-5" class="dj-pad-btn hc-empty">6</button><button id="cl-hc-A-6" class="dj-pad-btn hc-empty">7</button><button id="cl-hc-A-7" class="dj-pad-btn hc-empty">8</button>
            </div>
          </div>
          <div class="dj-perf-blk">
            <span class="dj-perf-lbl">BEAT-JUMP</span>
            <div class="dj-bj-grid">
              <button id="cl-bj-A--16" class="dj-pad-btn" data-bj="-16">-16</button><button id="cl-bj-A--4" class="dj-pad-btn" data-bj="-4">-4</button><button id="cl-bj-A--1" class="dj-pad-btn" data-bj="-1">-1</button>
              <button id="cl-bj-A-1" class="dj-pad-btn" data-bj="1">+1</button><button id="cl-bj-A-4" class="dj-pad-btn" data-bj="4">+4</button><button id="cl-bj-A-16" class="dj-pad-btn" data-bj="16">+16</button>
            </div>
          </div>
          <div class="dj-perf-blk">
            <span class="dj-perf-lbl">AUTO-LOOP (<span id="cl-lsize-lbl-A">4B</span>)</span>
            <div class="dj-loop-stack">
              <div class="dj-loop-row">
                <button id="cl-lhalf-A" class="dj-pad-btn">/2</button>
                <button id="cl-ls-A-1" class="dj-pad-btn" data-ls="1">1</button><button id="cl-ls-A-2" class="dj-pad-btn" data-ls="2">2</button><button id="cl-ls-A-4" class="dj-pad-btn" data-ls="4">4</button><button id="cl-ls-A-8" class="dj-pad-btn" data-ls="8">8</button><button id="cl-ls-A-16" class="dj-pad-btn" data-ls="16">16</button>
                <button id="cl-ldbl-A" class="dj-pad-btn">x2</button>
              </div>
              <div class="dj-loop-row">
                <button id="cl-lin-A" class="dj-pad-btn">IN</button>
                <button id="cl-lout-A" class="dj-pad-btn">OUT</button>
                <button id="cl-lactive-A" class="dj-pad-btn" style="flex:1;">ACTIVE</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="cl-lane-B" class="cl-deck-lane" style="display:none;">
        <div class="cl-row">
          <div class="cl-group">
            <span class="cl-badge deck-b">DECK B</span>
            <span id="cl-title-B" style="font-size:13px;font-weight:700;color:var(--cl-text);"></span>
            <button id="cl-drop-B" class="cl-btn">DROP AUDIO / JSON</button>
            <button id="cl-eject-B" class="cl-btn eject" title="Eject loaded audio file and reset Deck B back to clean synth/demo">⏏ EJECT</button>
            <input id="cl-file-B" type="file" accept="audio/*,.json,application/json" style="display:none;" />
          </div>
          <div class="cl-group" style="margin-left:auto;">
            <button id="cl-sync-B" class="cl-btn active" title="Sync Deck B to Global Master Clock">SYNC</button>
            <button id="cl-beat1-B" class="cl-btn gold">BEAT 1</button>
            <button id="cl-grid-btn-B" class="cl-btn" title="Open Beatgrid Tools (TAP / SET / ±1ms / ±0.01 / ×2 / LOCK)">GRID</button>
            <button id="cl-loop-B" class="cl-btn">LOOP: OFF</button>
            <button id="cl-in-B" class="cl-btn">IN</button>
            <button id="cl-out-B" class="cl-btn">OUT</button>
            <span id="cl-time-B" class="cl-time-read">00:00 / -01:00  +0.0%</span>
            <span id="cl-bar-B" style="font-size:13.5px;font-weight:800;color:var(--cl-gold);min-width:82px;text-align:center;">BAR 001.1</span>
          </div>
          <div class="cl-transport-dock">
            <button id="cl-bpm-dn-B" class="cl-btn">-1</button>
            <span id="cl-bpm-B" style="font-size:13px;font-weight:800;color:var(--cl-accent-b-soft);min-width:68px;text-align:center;">126.00</span>
            <button id="cl-bpm-up-B" class="cl-btn">+1</button>
            <button id="cl-stop-B" class="cl-btn skip" title="Stop & Return Deck B to Start (BAR 001.1)">
              <svg width="13" height="11" viewBox="0 0 13 11" fill="currentColor"><rect x="1.2" y="2" width="2" height="7" rx="0.5"/><rect x="4.8" y="2" width="7" height="7" rx="1"/></svg>
            </button>
            <button id="cl-back-B" class="cl-btn skip" title="Back 1 Bar (double-click: Start)">
              <svg width="13" height="11" viewBox="0 0 13 11" fill="currentColor"><polygon points="6,1 1,5.5 6,10"/><polygon points="12,1 7,5.5 12,10"/></svg>
            </button>
            <button id="cl-play-B" class="cl-btn play deck-b" title="Play / Pause Deck B">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><polygon points="3,1.5 10.5,6 3,10.5"/></svg>
            </button>
            <button id="cl-cue-B" class="cl-btn cue-btn" title="Traktor CUE (set / hold preview / back-cue)">CUE</button>
            <button id="cl-cup-B" class="cl-btn" title="Toggle CUP (Cue-Play on release)">CUP</button>
            <button id="cl-fwd-B" class="cl-btn skip" title="Forward 1 Bar">
              <svg width="13" height="11" viewBox="0 0 13 11" fill="currentColor"><polygon points="1,1 6,5.5 1,10"/><polygon points="7,1 12,5.5 7,10"/></svg>
            </button>
            <button id="cl-nudge-dn-B" class="cl-btn" title="Nudge grid left 10ms">◄10ms</button>
            <button id="cl-nudge-up-B" class="cl-btn" title="Nudge grid right 10ms">10ms►</button>
          </div>
        </div>
        <div id="cl-grid-bar-B" class="cl-grid-bar">
          <div class="cl-group" style="gap:3px;">
            <button id="cl-grid-tap-B" class="cl-grid-btn" title="Tap tempo to set BPM">TAP</button>
            <button id="cl-grid-set-B" class="cl-grid-btn" title="Set Beatgrid Marker at Playhead">SET</button>
            <button id="cl-grid-ms-dn-B" class="cl-grid-btn" title="Shift grid -1ms">−1ms</button>
            <button id="cl-grid-ms-up-B" class="cl-grid-btn" title="Shift grid +1ms">+1ms</button>
          </div>
          <div class="cl-group" style="gap:3px;">
            <button id="cl-grid-bpm-dn-B" class="cl-grid-btn" title="Fine BPM -0.01">−0.01</button>
            <button id="cl-grid-bpm-up-B" class="cl-grid-btn" title="Fine BPM +0.01">+0.01</button>
            <button id="cl-grid-half-B" class="cl-grid-btn" title="Halve BPM (÷2)">÷2</button>
            <button id="cl-grid-dbl-B" class="cl-grid-btn" title="Double BPM (×2)">×2</button>
            <button id="cl-grid-lock-B" class="cl-grid-btn" title="Lock Beatgrid & BPM edits">LOCK</button>
          </div>
        </div>
        <div class="cl-overview-wrap" id="cl-ov-wrap-B"><canvas id="cl-ov-canvas-B" class="cl-ov-canvas"></canvas></div>
        <div class="cl-wave-wrap" id="cl-wrap-B">
          <canvas id="cl-canvas-B" class="cl-wave-canvas"></canvas>
          <div class="cl-wave-zoom-pill" id="cl-zpill-B">
            <button id="cl-zoom-dn-B" class="cl-zbtn" title="Zoom Out (More Bars)">−</button>
            <span id="cl-zoom-lbl-B" class="cl-zlbl" title="Click to Link Zoom across Deck A & B">8 BARS</span>
            <button id="cl-zoom-up-B" class="cl-zbtn" title="Zoom In (Fewer Bars)">+</button>
          </div>
        </div>
        <div class="dj-perf-row" id="cl-perf-B">
          <div class="dj-perf-blk">
            <span class="dj-perf-lbl">HOTCUES (SHIFT: DEL)</span>
            <div class="dj-hc-grid">
              <button id="cl-hc-B-0" class="dj-pad-btn hc-empty">1</button><button id="cl-hc-B-1" class="dj-pad-btn hc-empty">2</button><button id="cl-hc-B-2" class="dj-pad-btn hc-empty">3</button><button id="cl-hc-B-3" class="dj-pad-btn hc-empty">4</button>
              <button id="cl-hc-B-4" class="dj-pad-btn hc-empty">5</button><button id="cl-hc-B-5" class="dj-pad-btn hc-empty">6</button><button id="cl-hc-B-6" class="dj-pad-btn hc-empty">7</button><button id="cl-hc-B-7" class="dj-pad-btn hc-empty">8</button>
            </div>
          </div>
          <div class="dj-perf-blk">
            <span class="dj-perf-lbl">BEAT-JUMP</span>
            <div class="dj-bj-grid">
              <button id="cl-bj-B--16" class="dj-pad-btn" data-bj="-16">-16</button><button id="cl-bj-B--4" class="dj-pad-btn" data-bj="-4">-4</button><button id="cl-bj-B--1" class="dj-pad-btn" data-bj="-1">-1</button>
              <button id="cl-bj-B-1" class="dj-pad-btn" data-bj="1">+1</button><button id="cl-bj-B-4" class="dj-pad-btn" data-bj="4">+4</button><button id="cl-bj-B-16" class="dj-pad-btn" data-bj="16">+16</button>
            </div>
          </div>
          <div class="dj-perf-blk">
            <span class="dj-perf-lbl">AUTO-LOOP (<span id="cl-lsize-lbl-B">4B</span>)</span>
            <div class="dj-loop-stack">
              <div class="dj-loop-row">
                <button id="cl-lhalf-B" class="dj-pad-btn">/2</button>
                <button id="cl-ls-B-1" class="dj-pad-btn" data-ls="1">1</button><button id="cl-ls-B-2" class="dj-pad-btn" data-ls="2">2</button><button id="cl-ls-B-4" class="dj-pad-btn" data-ls="4">4</button><button id="cl-ls-B-8" class="dj-pad-btn" data-ls="8">8</button><button id="cl-ls-B-16" class="dj-pad-btn" data-ls="16">16</button>
                <button id="cl-ldbl-B" class="dj-pad-btn">x2</button>
              </div>
              <div class="dj-loop-row">
                <button id="cl-lin-B" class="dj-pad-btn">IN</button>
                <button id="cl-lout-B" class="dj-pad-btn">OUT</button>
                <button id="cl-lactive-B" class="dj-pad-btn" style="flex:1;">ACTIVE</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      <div class="cl-inspector">
        <div class="cl-section">
          <span class="cl-label" id="cl-insp-deck-lbl">PHRASE (DECK A)</span>
          <div class="cl-group" id="cl-phrase-pills"></div>
        </div>
        <div class="cl-section">
          <span class="cl-label">RHYTHM (LIT = ON)</span>
          <div class="cl-group">
            <button id="cl-rhythm-kick" class="cl-btn" title="Lit = Kick is ON for this cue">KICK: ON</button>
            <button id="cl-rhythm-clap" class="cl-btn" title="Lit = Clap is ON for this cue">CLAP: ON</button>
            <button id="cl-del-cue" class="cl-btn" style="border-color:rgba(255,95,95,0.6);color:#ff7b7b;">DEL</button>
          </div>
        </div>
        <div class="cl-section">
          <span class="cl-label" id="cl-intensity-title">INTENSITY BAND</span>
          <div class="cl-group">
            <div class="cl-meter" id="cl-intensity-meter"></div>
            <span id="cl-intensity-read" style="font-size:13.5px;font-weight:800;color:var(--cl-gold);min-width:64px;">14 / 20</span>
            <span id="cl-preset-read" style="font-size:12.5px;font-weight:800;color:var(--cl-accent-a);min-width:136px;"></span>
          </div>
        </div>
        <div class="cl-section">
          <span class="cl-label">SCENE &amp; FX (RIGHT-CLICK: AUTO)</span>
          <div class="cl-group">
            <button id="cl-fx-dance" class="cl-btn" title="Force Dance Style on this cue (Right-click: reset to AUTO)">DANCE: AUTO</button>
            <button id="cl-fx-scene" class="cl-btn">SCENE: AUTO</button>
            <button id="cl-fx-lights" class="cl-btn">LIGHTS: AUTO</button>
            <button id="cl-fx-laser" class="cl-btn">LASER: AUTO</button>
            <button id="cl-fx-smoke" class="cl-btn">SMOKE: AUTO</button>
            <button id="cl-fx-cryo" class="cl-btn">CRYO: AUTO</button>
            <button id="cl-fx-cameos" class="cl-btn">CAMEOS: AUTO</button>
            <button id="cl-fx-dancers" class="cl-btn">DANCERS: AUTO</button>
            <button id="cl-fx-loose" class="cl-btn">LOOSE: AUTO</button>
            <button id="cl-fx-jnco" class="cl-btn">JNCO: AUTO</button>
            <button id="cl-fx-break" class="cl-btn">BREAK: AUTO</button>
          </div>
        </div>
        <div class="cl-section">
          <span class="cl-label">TRACK REPERTOIRE (DANCES)</span>
          <div class="cl-group" id="cl-dance-rep">
            <button id="cl-dance-unison" class="cl-btn active" title="Include synchronized UNISON moves in track repertoire">UNISON</button>
            <button id="cl-dance-pattern" class="cl-btn active" title="Include staggered PATTERN crew moves in track repertoire">PATTERN</button>
            <button id="cl-dance-random" class="cl-btn active" title="Allow RANDOM multi-bar move rotations & shuffles">RANDOM</button>
            <button id="cl-dance-mj" class="cl-btn active" title="Include MJ style cues in track repertoire">MJ</button>
            <button id="cl-dance-salsa" class="cl-btn active" title="Include SALSA / Salsa-Line cues in track repertoire">SALSA</button>
            <button id="cl-dance-chaos" class="cl-btn active" title="Allow CHAOS high-energy (LV 17-20) modes in track repertoire">CHAOS</button>
            <button id="cl-dance-feels" class="cl-btn active" title="Allow FEELS chill glow/hug modes (LV 1-6) in track repertoire">FEELS</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(deckEl);

    // Classic Logo-Free Silver TB-303 Unit (pops up on left above Cue Lab waveforms)
    const tb303El = document.createElement('div');
    tb303El.id = 'tb303-rack';
    tb303El.innerHTML = `
      <span class="hw-screw tl"></span><span class="hw-screw tr"></span><span class="hw-screw bl"></span><span class="hw-screw br"></span>
      <div class="tb303-top">
        <span class="tb303-title">303 ACID</span>
        <div class="cl-group" style="gap:3px;">
          <button id="tb303-rtz-btn" class="tb303-mini-btn" title="Stop & Return 303 + 909 to Bar 1 / Pattern A">⏮■</button>
          <button id="tb303-play-btn" class="tb303-mini-btn" title="Play / Pause 303 + 909 Synth (auto-syncs to Deck when playing, or runs free at Master BPM)">▶ PLAY</button>
          <button id="tb303-deck-btn" class="tb303-mini-btn" title="Route 303 + 909 through Deck A or Deck B on DJM Mixer">CH: A</button>
          <button id="tb303-drums-btn" class="tb303-mini-btn lit" title="Toggle 909 Rhythm On / Off">+909</button>
          <button id="tb303-909ui-btn" class="tb303-mini-btn" title="Open / Close Classic Cream TR-909 Drum Rack">909 UI</button>
          <button id="tb303-wave-btn" class="tb303-mini-btn" title="Switch TB-303 VCO Waveform">SAW</button>
          <button id="tb303-sub-btn" class="tb303-mini-btn" title="Toggle -1 Octave Square Sub-Oscillator">SUB</button>
          <button id="tb303-env-btn" class="tb303-mini-btn lit" title="Cycle Filter Cutoff Envelope Shape (BUTTER / SNAP / SWELL / WOW)">ENV: BUTTER</button>
          <button id="tb303-lfo-btn" class="tb303-mini-btn" title="Cycle BPM-Synced Cutoff LFO (OFF / 2B / 1/4 / 1/8)">LFO: OFF</button>
          <button id="tb303-dlydiv-btn" class="tb303-mini-btn" title="Cycle Ping-Pong Delay Beat Subdivision">DLY: 3/16</button>
          <button id="tb303-mutate-btn" class="tb303-mini-btn" title="Evolve 2 random pattern steps every 4 bars">MUTATE</button>
          <button id="tb303-roll-btn" class="tb303-mini-btn" title="HOLD for 1/32 Chaos Stutter + Octave Ratchet">ROLL</button>
          <select id="tb303-bank-sel" class="tb303-mini-btn" title="Published TB-303 & Classic Acid Pattern Bank" style="max-width:116px;"></select>
          <button id="tb303-pat-btn" class="tb303-mini-btn" title="Next pattern in Bank">NEXT</button>
          <button id="tb303-rate-btn" class="tb303-mini-btn" title="Halve 303 Sequencer Speed (1x -> 1/2x -> 1/4x)">1x</button>
          <select id="tb303-twist-sel" class="tb303-mini-btn" title="Intensity & Timeline Knob Twist Automation Bank" style="max-width:112px;"></select>
          <button id="tb303-rand-btn" class="tb303-mini-btn" title="Generate new randomized 16-step acid pattern">RAND</button>
          <button id="tb303-midi-btn" class="tb303-mini-btn" title="Show / Hide Timeline 303 MIDI Strip">STRIP</button>
          <button id="tb303-circus-btn" class="tb303-mini-btn lit" title="Drive Stage Lights & Lasers with 303 + 909 + Deck C Audio">CIRCUS</button>
          <button id="tb303-size-btn" class="tb303-mini-btn" title="Toggle 2x Jumbo Size for 303 + MIDI Roll">2x</button>
          <button id="tb303-close-btn" class="tb303-mini-btn">✕</button>
        </div>
      </div>
      <div class="tb303-knobs" id="tb303-knobs"></div>
      <div class="tb303-keybed-wrap">
        <div class="tb303-led-rail" id="tb303-leds"></div>
        <div class="tb303-keys-row" id="tb303-keys"></div>
      </div>
    `;
    document.body.appendChild(tb303El);
    const $3 = (id) => tb303El.querySelector(`#${id}`);

    // Dedicated 4-Bar 303 MIDI Piano-Roll & Cutoff Automation Panel above TB-303
    const midiRackEl = document.createElement('div');
    midiRackEl.id = 'tb303-midi-rack';
    midiRackEl.innerHTML = `
      <span class="hw-screw tl"></span><span class="hw-screw tr"></span><span class="hw-screw bl"></span><span class="hw-screw br"></span>
      <div class="cl-midi-bar">
        <span class="cl-midi-tag">303 MIDI • 4-BAR ROLL</span>
        <div class="cl-group" style="gap:3px;">
          <button id="m303-prev" class="tb303-mini-btn" title="Previous 4 Bars">◄ 4B</button>
          <span id="m303-win" class="cl-midi-win">BAR 001–004</span>
          <button id="m303-next" class="tb303-mini-btn" title="Next 4 Bars">4B ►</button>
          <button id="m303-follow" class="tb303-mini-btn lit" title="Auto-page 4-bar window with playhead">FOLLOW</button>
          <button id="m303-scope" class="tb303-mini-btn lit" title="Edit per-bar Timeline Clips or Global 16-Step Pattern">BAR CLIP</button>
        </div>
        <div class="cl-group" style="gap:3px;">
          <button id="m303-tool-note" class="tb303-mini-btn lit" title="Draw MIDI notes (drag vertically for pitch, right-click to rest)">NOTE</button>
          <button id="m303-tool-acc" class="tb303-mini-btn" title="Paint Acid Accent">ACC</button>
          <button id="m303-tool-sld" class="tb303-mini-btn" title="Paint Legato Slide">SLD</button>
          <button id="m303-tool-cut" class="tb303-mini-btn" title="Draw Filter Cutoff automation curve">CUT ENV</button>
          <button id="m303-tool-mute" class="tb303-mini-btn" title="Mute / Unmute 303 on specific bars">MUTE BAR</button>
          <button id="m303-tool-erase" class="tb303-mini-btn" title="Erase notes / cutoff points">ERASE</button>
          <button id="m303-scale" class="tb303-mini-btn lit" title="Snap to Acid Minor scale or Chromatic">ACID</button>
          <button id="m303-stamp" class="tb303-mini-btn" title="Stamp active 303 loop across these 4 bars">STAMP 4B</button>
          <button id="m303-clr" class="tb303-mini-btn" title="Clear custom clips & cutoff curve in these 4 bars">CLR 4B</button>
          <button id="m303-size" class="tb303-mini-btn" title="Toggle 2x Jumbo Size for 303 + MIDI Roll">2x</button>
          <button id="m303-close" class="tb303-mini-btn" title="Hide 4-Bar MIDI Panel">✕</button>
        </div>
      </div>
      <div class="cl-midi-wrap" id="m303-wrap">
        <canvas id="m303-canvas" class="cl-midi-canvas"></canvas>
      </div>
      <div class="cl-midi-bar" style="padding-top:1px;">
        <span style="font-size:8.5px;color:#8fa0ba;font-weight:700;">CH <span id="m303-deck-lbl">A</span> • 64x 16TH STEPS • R-CLICK REST</span>
        <span id="m303-read" class="cl-midi-read">4-BAR PIANO ROLL • CLICK OR DRAG TO DRAW</span>
      </div>
    `;
    document.body.appendChild(midiRackEl);
    const $mr = (id) => midiRackEl.querySelector(`#${id}`);

    // Hybrid Sample Deck C (4 Audio Sampler Bays + 4 Live 303+909 Resample Slots)
    const clipRackEl = document.createElement('div');
    clipRackEl.id = 'clip-bay-rack';
    clipRackEl.innerHTML = `
      <span class="hw-screw tl"></span><span class="hw-screw tr"></span><span class="hw-screw bl"></span><span class="hw-screw br"></span>
      <div class="cb-top">
        <div class="cl-group" style="gap:5px;">
          <span class="cb-badge-c">C</span>
          <span style="font-size:9.5px;font-weight:900;letter-spacing:0.08em;color:#f1f6ff;">SAMPLE DECK C // CLIPS</span>
        </div>
        <div class="cl-group" style="gap:4px;">
          <button id="cb-quant-btn" class="tb303-mini-btn lit" title="Quantized Clip Launch Mode">Q: BEAT</button>
          <button id="cb-route-btn" class="tb303-mini-btn" title="Route Sample Deck C to Master or Deck A/B EQ & Filter">OUT: MSTR</button>
          <span id="cb-master-knob"></span>
          <button id="cb-close-btn" class="tb303-mini-btn" title="Hide Sample Deck C">✕</button>
        </div>
      </div>
      <div class="cb-upper-grid" id="cb-upper-grid"></div>
      <div class="cb-subhead">
        <span>303 + 909 RESAMPLE SLOTS</span>
        <span style="color:#8da2c2;font-weight:700;">REC 4B • DROP WAV/MP3 ON ANY SLOT</span>
      </div>
      <div class="cb-lower-grid" id="cb-lower-grid"></div>
    `;
    document.body.appendChild(clipRackEl);
    const $cb = (id) => clipRackEl.querySelector(`#${id}`);

    // Classic Cream/Stone Logo-Free TR-909 Rhythm Composer (docked right above Mixer / Sample Deck C)
    const tr909El = document.createElement('div');
    tr909El.id = 'tr909-rack';
    tr909El.innerHTML = `
      <span class="hw-screw tl"></span><span class="hw-screw tr"></span><span class="hw-screw bl"></span><span class="hw-screw br"></span>
      <div class="n9-top">
        <span class="n9-title">909 RHYTHM</span>
        <div class="cl-group" style="gap:3px;">
          <button id="n9-rtz-btn" class="tb303-mini-btn" title="Stop & Return 303 + 909 to Bar 1 / Pattern A">⏮■</button>
          <button id="n9-play-btn" class="tb303-mini-btn" title="Play / Pause 303 + 909 Rhythm">▶ PLAY</button>
          <button id="n9-power-btn" class="tb303-mini-btn lit" title="Mute / Unmute 909 Drums">909: ON</button>
          <button id="n9-mode-btn" class="tb303-mini-btn lit" title="FREE: Always play full 909 grid | CUE: Obey Cue Lab KICK:OFF & CLAP:OFF">FREE</button>
          <button id="n9-pat-btn" class="tb303-mini-btn" title="Cycle 909 Rhythm Presets">TECHNO</button>
          <button id="n9-clr-btn" class="tb303-mini-btn" title="Clear all steps in 909 grid">CLR</button>
          <button id="n9-size-btn" class="tb303-mini-btn" title="Toggle 2x Jumbo Size for 909 Drum Rack">2x</button>
          <button id="n9-close-btn" class="tb303-mini-btn" title="Hide 909 Rack">✕</button>
        </div>
      </div>
      <div class="n9-knobs" id="n9-knobs"></div>
      <div class="n9-bank-bar">
        <div class="n9-bank-row">
          <div class="cl-group" style="gap:2.5px;">
            <span class="n9-bank-lbl">PAT:</span>
            <button id="n9-bank-0" class="n9-bank-btn in-chain editing" title="Pattern A (Bar 1)">A</button>
            <button id="n9-bank-1" class="n9-bank-btn in-chain" title="Pattern B (Bar 2)">B</button>
            <button id="n9-bank-2" class="n9-bank-btn in-chain" title="Pattern C (Bar 3)">C</button>
            <button id="n9-bank-3" class="n9-bank-btn in-chain" title="Pattern D (Bar 4)">D</button>
            <button id="n9-bank-4" class="n9-bank-btn in-chain" title="Pattern E (Bar 5)">E</button>
            <button id="n9-bank-5" class="n9-bank-btn in-chain" title="Pattern F (Bar 6)">F</button>
            <button id="n9-bank-6" class="n9-bank-btn in-chain" title="Pattern G (Bar 7)">G</button>
            <button id="n9-bank-7" class="n9-bank-btn in-chain" title="Pattern H (Bar 8)">H</button>
            <button id="n9-bank-8" class="n9-bank-btn fl-slot" title="TR-08 Fill-In Pattern Slot (Edit your fill-in roll here)">FL</button>
          </div>
          <button id="n9-cpy-btn" class="tb303-mini-btn" title="Copy current pattern into next bank (A→H)">CPY→</button>
        </div>
        <div class="n9-bank-row">
          <div class="cl-group" style="gap:2.5px;">
            <span class="n9-bank-lbl">USE:</span>
            <button id="n9-len-1" class="n9-len-btn" title="1-bar loop (A)">1</button>
            <button id="n9-len-2" class="n9-len-btn" title="2-bar loop (A–B)">2</button>
            <button id="n9-len-3" class="n9-len-btn" title="3-bar loop (A–C)">3</button>
            <button id="n9-len-4" class="n9-len-btn" title="4-bar loop (A–D)">4</button>
            <button id="n9-len-5" class="n9-len-btn" title="5-bar loop (A–E)">5</button>
            <button id="n9-len-6" class="n9-len-btn" title="6-bar loop (A–F)">6</button>
            <button id="n9-len-7" class="n9-len-btn" title="7-bar loop (A–G)">7</button>
            <button id="n9-len-8" class="n9-len-btn lit" title="8-bar loop (A–H)">8</button>
          </div>
          <div class="cl-group" style="gap:3px;">
            <button id="n9-auto-btn" class="tb303-mini-btn lit" title="TR-08 Auto Fill-In Interval (MAN / 2B / 4B / 8B / 16B)">AUTO: 8B</button>
            <button id="n9-fill-btn" class="n9-fill-btn" title="Tap for instant Fill-In + Bar-1 Crash landing!">FILL!</button>
          </div>
        </div>
      </div>
      <div class="n9-matrix" id="n9-matrix"></div>
    `;
    document.body.appendChild(tr909El);
    const $n9 = (id) => tr909El.querySelector(`#${id}`);

    const TR909_ROWS = [
      { id: 'KICK', label: 'BD', title: '909 Bass Drum' },
      { id: 'SNARE', label: 'SD', title: '909 Snare Drum' },
      { id: 'CLAP', label: 'CP', title: '909 Hand Clap' },
      { id: 'CH', label: 'CH', title: '909 Closed Hi-Hat' },
      { id: 'OH', label: 'OH', title: '909 Open Hi-Hat' },
      { id: 'CRASH', label: 'CR', title: '909 Crash Cymbal' }
    ];
    const TR909_PRESETS = [
      {
        name: 'TECHNO',
        bars: [
          { KICK: [0, 4, 8, 12], SNARE: [], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12, 15], SNARE: [], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12], SNARE: [], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12], SNARE: [14, 15], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12], SNARE: [], CLAP: [4, 12], CH: [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12, 15], SNARE: [15], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12], SNARE: [], CLAP: [4, 12, 14], CH: [0, 1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12], SNARE: [11, 13, 14, 15], CLAP: [4, 12, 15], CH: [1, 3, 5, 7, 9], OH: [2, 6, 10], CRASH: [] }
        ],
        fill: { KICK: [0, 4], SNARE: [8, 10, 11, 12, 13, 14, 15], CLAP: [4, 12, 14, 15], CH: [1, 3, 5, 7], OH: [2, 6], CRASH: [] }
      },
      {
        name: 'ACID',
        bars: [
          { KICK: [0, 4, 8, 10, 12], SNARE: [4, 12], CLAP: [4, 12], CH: [1, 5, 9, 13], OH: [2, 6, 10, 14], CRASH: [0] },
          { KICK: [0, 4, 8, 12], SNARE: [4, 12], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 10, 12, 14], SNARE: [4, 12], CLAP: [4, 12], CH: [1, 5, 9, 13], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12], SNARE: [4, 12, 14, 15], CLAP: [4, 12], CH: [1, 5, 9, 13], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 10, 12], SNARE: [4, 12], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 12, 15], SNARE: [4, 12, 15], CLAP: [4, 12], CH: [1, 5, 9, 13], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8, 10, 12], SNARE: [4, 10, 12], CLAP: [4, 12, 14], CH: [1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 6, 10, 14], CRASH: [] },
          { KICK: [0, 4, 8], SNARE: [4, 10, 12, 13, 14, 15], CLAP: [4, 12, 15], CH: [1, 5, 9], OH: [2, 6, 10], CRASH: [] }
        ],
        fill: { KICK: [0, 4, 8], SNARE: [4, 10, 12, 13, 14, 15], CLAP: [4, 12, 15], CH: [1, 3, 5, 7], OH: [2, 6, 10], CRASH: [] }
      },
      {
        name: 'BROKEN',
        bars: [
          { KICK: [0, 3, 6, 10, 12], SNARE: [4, 12], CLAP: [4, 12], CH: [1, 5, 7, 9, 11, 15], OH: [2, 8, 14], CRASH: [] },
          { KICK: [0, 3, 6, 10, 14], SNARE: [4, 12], CLAP: [4, 12], CH: [1, 5, 7, 9, 11, 13, 15], OH: [2, 8], CRASH: [] },
          { KICK: [0, 3, 6, 10, 12], SNARE: [4, 9, 12], CLAP: [4, 12], CH: [1, 5, 7, 11, 15], OH: [2, 8, 14], CRASH: [] },
          { KICK: [0, 3, 6, 12], SNARE: [4, 12, 14, 15], CLAP: [4, 12], CH: [1, 5, 7, 9, 11], OH: [2, 8, 14], CRASH: [] },
          { KICK: [0, 3, 6, 10, 12], SNARE: [4, 12], CLAP: [4, 12], CH: [1, 3, 5, 7, 9, 11, 13, 15], OH: [2, 8, 14], CRASH: [] },
          { KICK: [0, 3, 6, 10, 14], SNARE: [4, 12, 14], CLAP: [4, 12], CH: [1, 5, 7, 9, 11, 15], OH: [2, 8], CRASH: [] },
          { KICK: [0, 3, 6, 10, 12, 14], SNARE: [4, 9, 12], CLAP: [4, 12, 15], CH: [1, 5, 7, 11, 13, 15], OH: [2, 8, 14], CRASH: [] },
          { KICK: [0, 3, 6], SNARE: [4, 9, 10, 12, 13, 14, 15], CLAP: [4, 12, 14], CH: [1, 5, 7], OH: [2, 8], CRASH: [] }
        ],
        fill: { KICK: [0, 3, 6], SNARE: [4, 9, 11, 12, 13, 14, 15], CLAP: [4, 12, 14], CH: [1, 5, 7], OH: [2, 8], CRASH: [] }
      }
    ];
    const tr909Banks = [{}, {}, {}, {}, {}, {}, {}, {}, {}]; // 0..7 = A..H, 8 = FL (Fill-In)
    const n9Pads = {};
    const n9Steps = {};
    let lastN9PlayStep = -1;

    function get909Grid(bankIdx) {
      if (bankIdx === 8) return tr909Banks[8];
      const idx = ((bankIdx || 0) % 8 + 8) % 8;
      return tr909Banks[idx];
    }

    function sync909BankButtons() {
      const d9 = state.drum909;
      for (let b = 0; b < 9; b++) {
        const btn = $n9(`n9-bank-${b}`);
        if (!btn) continue;
        if (b < 8) {
          btn.classList.toggle('in-chain', b < d9.chainLen);
          btn.classList.toggle('dimmed', b >= d9.chainLen);
        }
        btn.classList.toggle('editing', b === d9.editBank);
        btn.classList.toggle('playing', Boolean(state.synthBeat && b === d9.playBank));
      }
      for (let l = 1; l <= 8; l++) {
        const lb = $n9(`n9-len-${l}`);
        if (lb) lb.classList.toggle('lit', d9.chainLen === l);
      }
      const ab = $n9('n9-auto-btn');
      if (ab) {
        ab.textContent = d9.autoFillEvery > 0 ? `AUTO: ${d9.autoFillEvery}B` : 'AUTO: MAN';
        ab.classList.toggle('lit', d9.autoFillEvery > 0);
      }
      const fb = $n9('n9-fill-btn');
      if (fb) {
        const firing = Boolean(d9.fillArmed || (state.synthBeat && (d9.playBank === 8 || d9.manualFillBar >= 0)));
        fb.classList.toggle('firing', firing);
      }
    }

    function render909MatrixCells() {
      const curGrid = get909Grid(state.drum909.editBank);
      for (const r of TR909_ROWS) {
        const rowState = curGrid[r.id];
        const btns = n9Steps[r.id];
        if (!rowState || !btns) continue;
        for (let s = 0; s < 16; s++) btns[s].classList.toggle('on', Boolean(rowState[s]));
      }
    }

    function load909Preset(idx) {
      const safeIdx = ((idx % TR909_PRESETS.length) + TR909_PRESETS.length) % TR909_PRESETS.length;
      state.drum909.patIdx = safeIdx;
      const preset = TR909_PRESETS[safeIdx];
      for (let b = 0; b < 9; b++) {
        const srcBar = b === 8
          ? (preset.fill || (preset.bars && preset.bars[7]) || {})
          : ((preset.bars && preset.bars[b]) || (preset.bars && preset.bars[0]) || {});
        const target = tr909Banks[b];
        for (const r of TR909_ROWS) {
          const arr = new Array(16).fill(false);
          const onSteps = srcBar[r.id] || [];
          for (const s of onSteps) { if (s >= 0 && s < 16) arr[s] = true; }
          target[r.id] = arr;
        }
      }
      render909MatrixCells();
    }

    function flash909Pad(kind) {
      const pad = n9Pads[kind];
      if (!pad || !state.tr909Open) return;
      pad.classList.add('hit');
      clearTimeout(pad._hitTimer);
      pad._hitTimer = setTimeout(() => pad.classList.remove('hit'), 85);
    }

    function set909Playhead(step, bankIdx) {
      if (lastN9PlayStep >= 0 && lastN9PlayStep < 16) {
        for (const r of TR909_ROWS) {
          if (n9Steps[r.id] && n9Steps[r.id][lastN9PlayStep]) n9Steps[r.id][lastN9PlayStep].classList.remove('playhead');
        }
      }
      const showLed = step >= 0 && step < 16 && state.tr909Open && (typeof bankIdx !== 'number' || bankIdx === state.drum909.editBank);
      lastN9PlayStep = showLed ? step : -1;
      if (showLed) {
        for (const r of TR909_ROWS) {
          if (n9Steps[r.id] && n9Steps[r.id][step]) n9Steps[r.id][step].classList.add('playhead');
        }
      }
    }

    const n9KnobContainer = $n9('n9-knobs');
    if (n9KnobContainer) {
      createRotaryKnob(n9KnobContainer, '909 VOL', { size: 22, role: 'a', unipolar: true, defaultValue: state.drum909.volume, onChange: (v) => { state.drum909.volume = v; update303FxParams(); } });
      createRotaryKnob(n9KnobContainer, 'BD TUNE', { size: 22, silver: true, role: 'a', unipolar: true, defaultValue: state.drum909.kickTune, onChange: (v) => { state.drum909.kickTune = v; } });
      createRotaryKnob(n9KnobContainer, 'BD DEC', { size: 22, silver: true, role: 'a', unipolar: true, defaultValue: state.drum909.kickDecay, onChange: (v) => { state.drum909.kickDecay = v; } });
      createRotaryKnob(n9KnobContainer, 'SD SNAP', { size: 22, silver: true, role: 'a', unipolar: true, defaultValue: state.drum909.snareSnap, onChange: (v) => { state.drum909.snareSnap = v; } });
      createRotaryKnob(n9KnobContainer, 'OH DEC', { size: 22, silver: true, role: 'a', unipolar: true, defaultValue: state.drum909.hatDecay, onChange: (v) => { state.drum909.hatDecay = v; } });
    }

    const n9MatrixEl = $n9('n9-matrix');
    if (n9MatrixEl) {
      for (const r of TR909_ROWS) {
        const rowEl = document.createElement('div');
        rowEl.className = 'n9-row';
        const padBtn = document.createElement('button');
        padBtn.className = 'n9-pad';
        padBtn.textContent = r.label;
        padBtn.title = `Audition ${r.title}`;
        padBtn.addEventListener('click', () => {
          ensureAudioCtx();
          trigger909DrumHit(r.id, decks[state.synthDeckId] || decks.A);
        });
        rowEl.appendChild(padBtn);
        n9Pads[r.id] = padBtn;
        n9Steps[r.id] = [];
        for (let s = 0; s < 16; s++) {
          const stBtn = document.createElement('button');
          stBtn.className = 'n9-step' + ((Math.floor(s / 4) % 2 === 1) ? ' grp-alt' : '');
          stBtn.title = `${r.title} Step ${s + 1}`;
          stBtn.addEventListener('click', () => {
            const curGrid = get909Grid(state.drum909.editBank);
            if (!curGrid[r.id]) curGrid[r.id] = new Array(16).fill(false);
            curGrid[r.id][s] = !curGrid[r.id][s];
            stBtn.classList.toggle('on', curGrid[r.id][s]);
          });
          rowEl.appendChild(stBtn);
          n9Steps[r.id].push(stBtn);
        }
        n9MatrixEl.appendChild(rowEl);
      }
      load909Preset(0);
    }

    // Shared Clip Slot State (Upper 0..3 = Audio Sampler C, Lower 4..7 = Live 303+909 4-Bar Resample)
    const clipSlots = [
      { id: 0, row: 'upper', name: '01 SUB BOOM', loop: false, vol: 0.85, filter: 0, starter: 'SUB_BOOM', baseBpm: null },
      { id: 1, row: 'upper', name: '02 RAVE STAB', loop: false, vol: 0.82, filter: 0, starter: 'RAVE_STAB', baseBpm: null },
      { id: 2, row: 'upper', name: '03 DROID ACID', loop: true, vol: 0.78, filter: 0, starter: 'DROID_ACID', baseBpm: 124 },
      { id: 3, row: 'upper', name: '04 TECHHOUSE', loop: true, vol: 0.82, filter: 0, starter: 'TECHHOUSE', baseBpm: 124 },
      { id: 4, row: 'lower', name: 'S1 LIVE 303', loop: true, vol: 0.85, filter: 0, starter: null, baseBpm: 124 },
      { id: 5, row: 'lower', name: 'S2 RUMBLE', loop: true, vol: 0.85, filter: 0, starter: null, baseBpm: 124 },
      { id: 6, row: 'lower', name: 'S3 DROP HOOK', loop: true, vol: 0.85, filter: 0, starter: null, baseBpm: 124 },
      { id: 7, row: 'lower', name: 'S4 BREAK', loop: true, vol: 0.85, filter: 0, starter: null, baseBpm: 124 }
    ].map((s) => Object.assign(s, {
      audioBuffer: null, spectral: null, sourceNode: null, dsp: null,
      isPlaying: false, queued: false, isRecording: false, playStartTime: 0,
      el: null, waveCvs: null, nameEl: null, loopBtn: null, playBtn: null, recBtn: null,
      vuSegs: [], vuSmooth: 0, lastVuLit: -1
    }));

    const clipFileInput = document.createElement('input');
    clipFileInput.type = 'file';
    clipFileInput.accept = 'audio/*';
    clipFileInput.style.display = 'none';
    clipRackEl.appendChild(clipFileInput);
    let pendingClipSlot = null;

    let clipBus = null;
    function applyClipRoute() {
      const ctxA = state.audioCtx;
      if (!ctxA || !clipBus) return;
      try { clipBus.disconnect(); } catch (_e) {}
      setParam(clipBus.gain, state.clipMasterVol, 0.015);
      if (state.clipRoute === 'A' && decks.A.dsp) clipBus.connect(decks.A.dsp.trimGain);
      else if (state.clipRoute === 'B' && decks.B.dsp) clipBus.connect(decks.B.dsp.trimGain);
      else if (state.masterGain) clipBus.connect(state.masterGain);
    }

    function ensureClipSlotDsp(slot) {
      const ctxA = ensureAudioCtx();
      if (!ctxA) return null;
      if (!clipBus) {
        clipBus = ctxA.createGain();
        clipBus.gain.value = state.clipMasterVol;
        applyClipRoute();
      }
      if (!slot.dsp) {
        const lpf = ctxA.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 20000; lpf.Q.value = 0.85;
        const hpf = ctxA.createBiquadFilter(); hpf.type = 'highpass'; hpf.frequency.value = 18; hpf.Q.value = 0.85;
        const gainNode = ctxA.createGain(); gainNode.gain.value = slot.vol;
        const analyser = ctxA.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = 0.6;
        lpf.connect(hpf); hpf.connect(gainNode); gainNode.connect(analyser); analyser.connect(clipBus);
        slot.dsp = { lpf, hpf, gainNode, analyser, vuBytes: new Uint8Array(analyser.fftSize) };
      }
      return slot.dsp;
    }

    function applyClipSlotParams(slot) {
      if (!slot.dsp || !state.audioCtx) return;
      const f = slot.filter || 0;
      let lpfHz = 20000, hpfHz = 18, effGain = slot.vol;
      if (f < -0.03) {
        const frac = Math.max(0, 1 + f);
        lpfHz = 20 * Math.pow(20000 / 20, frac);
        if (frac < 0.08) effGain *= Math.max(0, frac / 0.08);
      } else if (f > 0.03) {
        hpfHz = 18 * Math.pow(9000 / 18, Math.min(1, f));
      }
      setParam(slot.dsp.lpf.frequency, lpfHz, 0.015);
      setParam(slot.dsp.hpf.frequency, hpfHz, 0.015);
      setParam(slot.dsp.gainNode.gain, effGain, 0.015);
    }

    function buildStarterClipBuffer(ctxA, kind) {
      const sr = ctxA.sampleRate || 44100;
      const barSec = (4 * 60) / 124; // 4-beat bar at 124 BPM
      const dur = kind === 'SUB_BOOM' ? 0.95 : (kind === 'RAVE_STAB' ? 0.55 : barSec);
      const len = Math.max(1024, Math.floor(sr * dur));
      const buf = ctxA.createBuffer(2, len, sr);
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        let lVal = 0, rVal = 0;
        if (kind === 'SUB_BOOM') {
          const phase = 2 * Math.PI * (34 * t + (94 / 6.5) * (1 - Math.exp(-6.5 * t)));
          const env = Math.min(1, t / 0.006) * Math.exp(-3.4 * t);
          lVal = rVal = Math.tanh(Math.sin(phase) * 1.4) * env * 0.78;
        } else if (kind === 'RAVE_STAB') {
          const env = Math.min(1, t / 0.004) * Math.exp(-7.2 * t);
          const freqs = [220, 261.63, 329.63, 392, 493.88];
          let sL = 0, sR = 0;
          for (let k = 0; k < freqs.length; k++) {
            const pL = ((t * freqs[k] * (1 + k * 0.0018)) % 1) * 2 - 1;
            const pR = ((t * freqs[k] * (1 - k * 0.0018)) % 1) * 2 - 1;
            sL += pL; sR += pR;
          }
          lVal = Math.tanh((sL / freqs.length) * 1.8) * env * 0.75;
          rVal = Math.tanh((sR / freqs.length) * 1.8) * env * 0.75;
        } else if (kind === 'DROID_ACID') {
          const stepIdx = Math.floor((t / dur) * 16);
          const st = ((t / dur) * 16) % 1;
          const notes = [55, 55, 110, 65.4, 82.4, 55, 110, 98, 55, 123.5, 110, 82.4, 55, 65.4, 110, 73.4];
          const f = notes[stepIdx % 16];
          const sw = ((t * f) % 1) * 2 - 1;
          const sweep = 0.5 + 0.5 * Math.sin(2 * Math.PI * t / dur * 2 + st * 4.5);
          const env = Math.exp(-st * 2.8);
          const sig = Math.tanh((sw * (0.45 + sweep * 0.85)) + Math.sin(2 * Math.PI * f * (3 + sweep * 5) * t) * 0.45 * sweep) * env * 0.58;
          lVal = sig; rVal = sig * (0.85 + 0.15 * Math.sin(t * 7));
        } else if (kind === 'TECHHOUSE') {
          const beatT = t % (dur / 4);
          const halfT = (t + dur / 8) % (dur / 4);
          const step16 = Math.floor((t / dur) * 16);
          const kick = Math.sin(2 * Math.PI * (46 * beatT + 14 * (1 - Math.exp(-26 * beatT)))) * Math.exp(-11 * beatT) * 0.82;
          const hat = (((Math.sin(i * 12.9898) * 43758.5453) % 1) * 2 - 1) * Math.exp(-34 * halfT) * 0.28;
          const bass = (step16 % 4 !== 0) ? Math.sin(2 * Math.PI * (step16 === 14 ? 65.4 : 55) * t) * Math.exp(-((t % (dur / 16)) * 18)) * 0.44 : 0;
          lVal = Math.tanh(kick + bass + hat * 0.9);
          rVal = Math.tanh(kick + bass + hat * 1.1);
        }
        L[i] = lVal; R[i] = rVal;
      }
      return buf;
    }

    function drawClipSlotWave(slot) {
      if (!slot || !slot.waveCvs) return;
      const cvs = slot.waveCvs, ctxW = cvs.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(60, cvs.clientWidth || 96), h = Math.max(18, cvs.clientHeight || 34);
      if (cvs.width !== Math.round(w * dpr) || cvs.height !== Math.round(h * dpr)) {
        cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
      }
      ctxW.save(); ctxW.setTransform(dpr, 0, 0, dpr, 0, 0); ctxW.clearRect(0, 0, w, h);
      const mid = h * 0.5;
      if (slot.spectral && slot.spectral.bins > 0) {
        const { bins, low, mid: midArr, high } = slot.spectral;
        const colW = Math.max(1.2, w / bins), half = h * 0.45;
        for (let i = 0; i < bins; i++) {
          const x = (i / bins) * w;
          const lH = low[i] * half, mH = midArr[i] * half * 0.85, hH = high[i] * half * 0.6;
          ctxW.fillStyle = '#2563eb'; ctxW.fillRect(x, mid - lH, colW, lH * 2);
          ctxW.fillStyle = slot.id % 2 === 0 ? '#22d3ee' : '#34d399';
          ctxW.fillRect(x, mid - mH, colW, mH * 2);
          if (hH > 0.8) { ctxW.fillStyle = '#f43f5e'; ctxW.fillRect(x, mid - hH, colW, hH * 2); }
        }
      } else {
        ctxW.strokeStyle = 'rgba(148,163,184,0.22)'; ctxW.lineWidth = 1;
        ctxW.beginPath(); ctxW.moveTo(0, mid); ctxW.lineTo(w, mid); ctxW.stroke();
      }
      if (slot.isPlaying && slot.audioBuffer && state.audioCtx) {
        const dDeck = decks[state.synthDeckId] || decks.A;
        const effBpm = Math.max(50, dDeck.syncToMaster ? getMasterBpm() : dDeck.bpm);
        const rate = (slot.loop && slot.baseBpm) ? (effBpm / slot.baseBpm) : 1.0;
        const elapsed = Math.max(0, (state.audioCtx.currentTime - slot.playStartTime) * rate);
        const frac = (elapsed % Math.max(0.05, slot.audioBuffer.duration)) / Math.max(0.05, slot.audioBuffer.duration);
        const px = frac * w;
        ctxW.strokeStyle = '#ffbe2e'; ctxW.lineWidth = 1.6;
        ctxW.beginPath(); ctxW.moveTo(px, 0); ctxW.lineTo(px, h); ctxW.stroke();
      }
      ctxW.restore();
    }

    function drawClipBayAllWaves() {
      for (const sl of clipSlots) drawClipSlotWave(sl);
    }

    function ensureClipDeckReady() {
      const ctxA = ensureAudioCtx();
      if (!ctxA) return;
      for (const sl of clipSlots) {
        if (!sl.audioBuffer && sl.starter) {
          sl.audioBuffer = buildStarterClipBuffer(ctxA, sl.starter);
          sl.spectral = extractSpectralBins(sl.audioBuffer, 110);
        }
      }
      drawClipBayAllWaves();
    }

    function stopClipSlot(slot) {
      slot.queued = false;
      slot.isPlaying = false;
      if (slot.sourceNode) {
        try { slot.sourceNode.onended = null; slot.sourceNode.stop(); } catch (_e) {}
        try { slot.sourceNode.disconnect(); } catch (_e) {}
        slot.sourceNode = null;
      }
      if (slot.el) slot.el.classList.remove('playing');
      if (slot.playBtn) { slot.playBtn.classList.remove('playing', 'queued'); slot.playBtn.textContent = '▶'; }
      drawClipSlotWave(slot);
    }

    function startClipSlotNow(slot) {
      const ctxA = ensureAudioCtx();
      if (!ctxA) return;
      if (!slot.audioBuffer && slot.starter) {
        slot.audioBuffer = buildStarterClipBuffer(ctxA, slot.starter);
        slot.spectral = extractSpectralBins(slot.audioBuffer, 110);
      }
      if (!slot.audioBuffer) return;
      stopClipSlot(slot);
      const dsp = ensureClipSlotDsp(slot);
      applyClipSlotParams(slot);
      const src = ctxA.createBufferSource();
      src.buffer = slot.audioBuffer;
      src.loop = Boolean(slot.loop);
      const dDeck = decks[state.synthDeckId] || decks.A;
      const effBpm = Math.max(50, dDeck.syncToMaster ? getMasterBpm() : dDeck.bpm);
      if (slot.loop && slot.baseBpm) {
        src.playbackRate.value = Math.max(0.5, Math.min(2.0, effBpm / slot.baseBpm));
      }
      src.connect(dsp.lpf);
      src.onended = () => {
        if (!slot.loop && slot.sourceNode === src) {
          slot.isPlaying = false; slot.sourceNode = null;
          if (slot.el) slot.el.classList.remove('playing');
          if (slot.playBtn) { slot.playBtn.classList.remove('playing', 'queued'); slot.playBtn.textContent = '▶'; }
          drawClipSlotWave(slot);
        }
      };
      slot.playStartTime = ctxA.currentTime;
      src.start(ctxA.currentTime);
      slot.sourceNode = src;
      slot.isPlaying = true;
      slot.queued = false;
      if (slot.el) slot.el.classList.add('playing');
      if (slot.playBtn) { slot.playBtn.classList.remove('queued'); slot.playBtn.classList.add('playing'); slot.playBtn.textContent = '■'; }
    }

    function triggerClipSlot(slot) {
      ensureAudioCtx();
      if (slot.isPlaying || slot.queued) {
        stopClipSlot(slot);
        return;
      }
      if (!slot.audioBuffer && !slot.starter) return;
      const masterDeck = decks[state.onAirDeck] || decks.A;
      if (state.clipQuant !== 'FREE' && masterDeck.isPlaying) {
        slot.queued = true;
        if (slot.playBtn) { slot.playBtn.classList.add('queued'); slot.playBtn.textContent = '•'; }
        return;
      }
      startClipSlotNow(slot);
    }

    async function loadAudioFileIntoClipSlot(slot, file) {
      if (!file) return;
      try {
        const ctxA = ensureAudioCtx();
        if (!ctxA) return;
        const decoded = await ctxA.decodeAudioData(await file.arrayBuffer());
        stopClipSlot(slot);
        slot.audioBuffer = decoded;
        slot.spectral = extractSpectralBins(decoded, 110);
        slot.baseBpm = decoded.duration >= 1.2 ? estimateAudioBpm(decoded) : null;
        slot.name = file.name.replace(/\.[^.]+$/, '').slice(0, 14).toUpperCase();
        if (slot.nameEl) slot.nameEl.textContent = slot.name;
        drawClipSlotWave(slot);
      } catch (_e) {}
    }

    createRotaryKnob($cb('cb-master-knob'), 'VOL', { size: 20, silver: true, role: 'gold', unipolar: true, defaultValue: state.clipMasterVol, onChange: (v) => { state.clipMasterVol = v; applyClipRoute(); } });

    clipFileInput.addEventListener('change', (e) => {
      if (pendingClipSlot && e.target.files && e.target.files[0]) loadAudioFileIntoClipSlot(pendingClipSlot, e.target.files[0]);
      pendingClipSlot = null; clipFileInput.value = '';
    });

    const upperGrid = $cb('cb-upper-grid'), lowerGrid = $cb('cb-lower-grid');
    for (const slot of clipSlots) {
      const card = document.createElement('div');
      card.className = 'cb-slot';
      const isLower = slot.row === 'lower';
      card.innerHTML = `
        <div class="cb-slot-head">
          <span class="cb-slot-name" title="Click to load WAV/MP3 or Drop audio onto pad">${slot.name}</span>
          ${isLower ? `<button class="cb-rec-btn" title="Capture 4 bars of live 303 + Twist + 909 into this slot">REC 4B</button>` : ''}
          <button class="cb-loop-btn ${slot.loop ? 'on' : ''}" title="Toggle Loop / 1-Shot">↻</button>
        </div>
        <canvas class="cb-wave"></canvas>
        <div class="cb-mixer-row">
          <button class="cb-play" title="Trigger / Stop Clip">▶</button>
          <span class="cb-pot-vol"></span>
          ${!isLower ? '<span class="cb-pot-flt"></span>' : ''}
          <div class="cb-vu-rail"></div>
        </div>
      `;
      (isLower ? lowerGrid : upperGrid).appendChild(card);
      slot.el = card;
      slot.nameEl = card.querySelector('.cb-slot-name');
      slot.waveCvs = card.querySelector('.cb-wave');
      slot.loopBtn = card.querySelector('.cb-loop-btn');
      slot.playBtn = card.querySelector('.cb-play');
      slot.recBtn = card.querySelector('.cb-rec-btn');
      const vuRail = card.querySelector('.cb-vu-rail');
      for (let k = 0; k < 6; k++) {
        const seg = document.createElement('span');
        seg.className = 'cb-vu-seg';
        vuRail.appendChild(seg);
        slot.vuSegs.push(seg);
      }
      createRotaryKnob(card.querySelector('.cb-pot-vol'), 'VOL', { size: 19, silver: false, role: 'b', unipolar: true, defaultValue: slot.vol, onChange: (v) => { slot.vol = v; applyClipSlotParams(slot); } });
      if (!isLower) {
        createRotaryKnob(card.querySelector('.cb-pot-flt'), 'FLT', { size: 19, silver: false, role: 'gold', unipolar: false, defaultValue: slot.filter, onChange: (v) => { slot.filter = v; applyClipSlotParams(slot); } });
      }
      slot.playBtn.addEventListener('click', () => triggerClipSlot(slot));
      slot.waveCvs.addEventListener('click', () => triggerClipSlot(slot));
      slot.loopBtn.addEventListener('click', () => {
        slot.loop = !slot.loop;
        slot.loopBtn.classList.toggle('on', slot.loop);
        if (slot.sourceNode) slot.sourceNode.loop = slot.loop;
      });
      slot.nameEl.addEventListener('click', () => { ensureAudioCtx(); pendingClipSlot = slot; clipFileInput.click(); });
      if (slot.recBtn) {
        slot.recBtn.addEventListener('click', () => render303FourBarCapture(slot));
      }
      card.addEventListener('dragover', (e) => { e.preventDefault(); card.classList.add('drag-over'); });
      card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
      card.addEventListener('drop', (e) => {
        e.preventDefault(); card.classList.remove('drag-over');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) loadAudioFileIntoClipSlot(slot, e.dataTransfer.files[0]);
      });
    }

    function schedule909HitAt(ctxA, destNode, noiseBuf, kind, now, d9Snap) {
      if (!ctxA || !destNode) return;
      const d9 = d9Snap || {};
      const kickTune = typeof d9.kickTune === 'number' ? d9.kickTune : 0.5;
      const kickDecay = typeof d9.kickDecay === 'number' ? d9.kickDecay : 0.5;
      const snareSnap = typeof d9.snareSnap === 'number' ? d9.snareSnap : 0.58;
      const hatDecay = typeof d9.hatDecay === 'number' ? d9.hatDecay : 0.45;
      if (kind === 'KICK') {
        const osc = ctxA.createOscillator(), env = ctxA.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(115 + kickTune * 75, now);
        osc.frequency.exponentialRampToValueAtTime(38 + kickTune * 18, now + 0.11);
        const kDur = 0.14 + kickDecay * 0.24;
        env.gain.setValueAtTime(0.60, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + kDur);
        osc.connect(env); env.connect(destNode);
        osc.start(now); osc.stop(now + kDur + 0.03);
      } else if (kind === 'CLAP' && noiseBuf) {
        const src = ctxA.createBufferSource(); src.buffer = noiseBuf;
        const bp = ctxA.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 1.4;
        const env = ctxA.createGain();
        env.gain.setValueAtTime(0.001, now);
        env.gain.setValueAtTime(0.34, now + 0.002); env.gain.exponentialRampToValueAtTime(0.05, now + 0.012);
        env.gain.setValueAtTime(0.30, now + 0.014); env.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        src.connect(bp); bp.connect(env); env.connect(destNode);
        src.start(now); src.stop(now + 0.19);
      } else if ((kind === 'CH' || kind === 'OH') && noiseBuf) {
        const src = ctxA.createBufferSource(); src.buffer = noiseBuf;
        const hp = ctxA.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7200;
        const env = ctxA.createGain();
        const dur = kind === 'OH' ? (0.07 + hatDecay * 0.18) : (0.025 + hatDecay * 0.045);
        env.gain.setValueAtTime(kind === 'OH' ? 0.15 : 0.09, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(hp); hp.connect(env); env.connect(destNode);
        src.start(now); src.stop(now + dur + 0.02);
      } else if (kind === 'SNARE' && noiseBuf) {
        const body = ctxA.createOscillator(), bEnv = ctxA.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(185, now);
        body.frequency.exponentialRampToValueAtTime(112, now + 0.08);
        bEnv.gain.setValueAtTime(0.24, now);
        bEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
        body.connect(bEnv); bEnv.connect(destNode);
        body.start(now); body.stop(now + 0.12);
        const src = ctxA.createBufferSource(); src.buffer = noiseBuf;
        const bp = ctxA.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 + snareSnap * 900; bp.Q.value = 1.0;
        const nEnv = ctxA.createGain();
        nEnv.gain.setValueAtTime(0.10 + snareSnap * 0.24, now);
        nEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        src.connect(bp); bp.connect(nEnv); nEnv.connect(destNode);
        src.start(now); src.stop(now + 0.13);
      } else if (kind === 'CRASH' && noiseBuf) {
        const src = ctxA.createBufferSource(); src.buffer = noiseBuf;
        const hp = ctxA.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3900;
        const env = ctxA.createGain();
        env.gain.setValueAtTime(0.28, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        src.connect(hp); hp.connect(env); env.connect(destNode);
        src.start(now); src.stop(now + 0.47);
      }
    }

    async function render303FourBarCapture(slot) {
      if (!slot || slot.isRecording) return;
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OAC) return;
      const ctxA = ensureAudioCtx();
      const sDeck = decks[state.synthDeckId] || decks.A;
      const effBpm = Math.max(50, sDeck.syncToMaster ? getMasterBpm() : sDeck.bpm);
      const sr = (ctxA && ctxA.sampleRate) || 44100;
      const stepSec = 15.0 / effBpm; // 16th-note duration
      const durSec = stepSec * 64;
      const totalSamples = Math.max(1024, Math.floor(durSec * sr));

      slot.isRecording = true;
      if (slot.recBtn) slot.recBtn.textContent = '...';
      try {
        const off = new OAC(2, totalSamples, sr);
        const nLen = Math.floor(sr * 0.48);
        const nBuf = off.createBuffer(1, nLen, sr);
        const nCh = nBuf.getChannelData(0);
        for (let i = 0; i < nLen; i++) nCh[i] = Math.random() * 2 - 1;

        const s3 = state.synth303;
        const acidBus = off.createGain();
        acidBus.gain.value = s3.volume * 1.35;
        acidBus.connect(off.destination);
        const drumBus = off.createGain();
        drumBus.gain.value = 0.88;
        drumBus.connect(off.destination);

        const gv = build303AudioGraph(off, acidBus, drumBus, effBpm);
        gv.osc.start(0); gv.osc.stop(durSec);
        gv.subOsc.start(0); gv.subOsc.stop(durSec);
        gv.lfoOsc.start(0); gv.lfoOsc.stop(durSec);

        const startBar = Math.max(0, state.midiBarStart || 0);
        const div = s3.timeDiv || 1;
        const timeStretch = div === 4 ? 1.85 : (div === 2 ? 1.38 : 1.0);
        const twistPreset = TB303_TWIST_BANK[s3.twistIdx];
        let lastCapCue = null;

        for (let g = 0; g < 64; g++) {
          const t = g * stepSec;
          const drumBar = startBar + Math.floor(g / 16);
          const drumStep = g % 16;
          const barOffset = Math.floor(g / 16);
          const capBank = resolve909BarBank(barOffset, false);
          const cue = findCueAtBeat(sDeck, drumBar, Math.floor(drumStep / 4));
          const enteringCue = cue && cue !== lastCapCue;
          if (cue) lastCapCue = cue;

          forEach909StepHit(drumStep, cue, enteringCue, capBank, (kind) => {
            schedule909HitAt(off, gv.drumSum, nBuf, kind, t, state.drum909);
          });

          if (g % div !== 0) continue;
          const aIdx = Math.floor(g / div);
          const barIdx = startBar + Math.floor(aIdx / 16);
          const step = aIdx % 16;
          const clip = sDeck.midiClips && sDeck.midiClips[barIdx];
          const cutArr = sDeck.midiCutEnv && sDeck.midiCutEnv[barIdx];
          const cutOvr = cutArr && typeof cutArr[step] === 'number' ? cutArr[step] : null;
          const st = (clip && clip.muted) ? null : ((clip && clip.steps && clip.steps[step]) || active303Steps[step]);

          let snapCut = s3.cutoff, snapReso = s3.reso, snapEnv = s3.envMod, snapDec = s3.decay, snapAcc = s3.accent;
          const intensity = cue ? (cue.intensity || 10) : 10;
          const phrase = cue ? cue.phrase : 'VERSE';
          if (twistPreset && typeof twistPreset.fn === 'function') {
            const tv = twistPreset.fn(barIdx * 4 + step * 0.25, Math.max(0, Math.min(1, (intensity - 1) / 19)), phrase);
            if (tv) {
              if (typeof tv.cutoff === 'number' && !s3.twistManualLocks.cutoff) snapCut = tv.cutoff;
              if (typeof tv.reso === 'number' && !s3.twistManualLocks.reso) snapReso = tv.reso;
              if (typeof tv.envMod === 'number' && !s3.twistManualLocks.envMod) snapEnv = tv.envMod;
              if (typeof tv.decay === 'number' && !s3.twistManualLocks.decay) snapDec = tv.decay;
              if (typeof tv.accent === 'number' && !s3.twistManualLocks.accent) snapAcc = tv.accent;
            }
          }

          if (!st || st.n < 0) {
            gv.vca.gain.setTargetAtTime(0.0001, t, 0.015);
            gv.lastHadSlide = false;
            continue;
          }
          schedule303StepOnVoice(gv, s3, {
            now: t,
            midiNote: 33 + st.n,
            isAcc: Boolean(st.acc || s3.forceAccent),
            hasSlide: Boolean(st.sld || s3.forceSlide),
            effCut: typeof cutOvr === 'number' ? Math.max(0, Math.min(1, cutOvr)) : snapCut,
            intensityFactor: 0.72 + (intensity / 20) * 0.56,
            reso: snapReso,
            envMod: snapEnv,
            accent: snapAcc,
            decSec: (0.08 + snapDec * 0.65) * timeStretch,
            cancelExisting: false,
            useExpRelease: false
          });
        }

        const rendered = await off.startRendering();
        stopClipSlot(slot);
        slot.audioBuffer = rendered;
        slot.spectral = extractSpectralBins(rendered, 110);
        slot.baseBpm = effBpm;
        slot.loop = true;
        if (slot.loopBtn) slot.loopBtn.classList.add('on');
        const patName = TB303_PATTERN_BANK[s3.patternIdx] ? TB303_PATTERN_BANK[s3.patternIdx].name.slice(3, 12) : 'ACID 4B';
        slot.name = `303 ${patName}`;
        if (slot.nameEl) slot.nameEl.textContent = slot.name;
        drawClipSlotWave(slot);
      } catch (_e) {}
      slot.isRecording = false;
      if (slot.recBtn) slot.recBtn.textContent = 'REC 4B';
    }

    function renderClipDeckFrame() {
      const masterDeck = decks[state.onAirDeck] || decks.A;
      if (masterDeck.isPlaying) {
        const bp = Math.max(0, secToBeatPos(masterDeck, getDeckPlaybackSec(masterDeck)));
        const beatAbs = Math.floor(bp), barAbs = Math.floor(beatAbs / 4);
        const beatTick = beatAbs !== state.lastClipBeatAbs;
        const barTick = barAbs !== state.lastClipBarAbs;
        if (beatTick) state.lastClipBeatAbs = beatAbs;
        if (barTick) state.lastClipBarAbs = barAbs;
        for (const sl of clipSlots) {
          if (!sl.queued) continue;
          if ((state.clipQuant === 'BEAT' && beatTick) || (state.clipQuant === 'BAR' && barTick) || state.clipQuant === 'FREE') {
            startClipSlotNow(sl);
          }
        }
      }
      let maxClipVu = 0;
      for (const sl of clipSlots) {
        if (sl.isPlaying && state.isOpen && state.clipDeckOpen) {
          drawClipSlotWave(sl);
        }
        let target = 0;
        if (sl.isPlaying && sl.dsp && sl.dsp.analyser && !state.muted) {
          sl.dsp.analyser.getByteTimeDomainData(sl.dsp.vuBytes);
          let peak = 0;
          for (let i = 0; i < sl.dsp.vuBytes.length; i++) {
            const v = Math.abs((sl.dsp.vuBytes[i] - 128) / 128);
            if (v > peak) peak = v;
          }
          target = Math.min(1, peak * 1.45);
        }
        sl.vuSmooth += (target - sl.vuSmooth) * (target > sl.vuSmooth ? 0.6 : 0.24);
        if (sl.vuSmooth < 0.01) sl.vuSmooth = 0;
        if (sl.isPlaying && sl.vuSmooth > maxClipVu) maxClipVu = sl.vuSmooth;
        if (!state.isOpen || !state.clipDeckOpen) continue;
        const lit = Math.round(sl.vuSmooth * 6);
        if (lit !== sl.lastVuLit) {
          sl.lastVuLit = lit;
          for (let k = 0; k < 6; k++) {
            if (!sl.vuSegs[k]) continue;
            sl.vuSegs[k].style.background = k < lit ? (k >= 5 ? '#ef4444' : (k >= 3 ? '#f59e0b' : '#22c55e')) : '#192130';
          }
        }
      }
      state.fxEnv.clipVu = maxClipVu;
    }

    const knob303Row = $3('tb303-knobs');
    const lockTwistKnob = (k) => { if (state.synth303.twistIdx > 0) state.synth303.twistManualLocks[k] = true; };
    const knobs303 = {};
    createRotaryKnob(knob303Row, 'VOL', { size: 23, silver: true, role: 'gold', unipolar: true, defaultValue: state.synth303.volume, onChange: (v) => { state.synth303.volume = v; update303FxParams(); } });
    createRotaryKnob(knob303Row, 'TUNE', { size: 23, silver: false, role: 'a', unipolar: true, defaultValue: state.synth303.tuning, onChange: (v) => { state.synth303.tuning = v; } });
    knobs303.cutoff = createRotaryKnob(knob303Row, 'CUT', { size: 23, silver: false, role: 'a', unipolar: true, defaultValue: state.synth303.cutoff, onChange: (v) => { lockTwistKnob('cutoff'); state.synth303.cutoff = v; drawDeckMidiStrip(decks[state.synthDeckId]); } });
    knobs303.reso = createRotaryKnob(knob303Row, 'RESO', { size: 23, silver: false, role: 'a', unipolar: true, defaultValue: state.synth303.reso, onChange: (v) => { lockTwistKnob('reso'); state.synth303.reso = v; } });
    knobs303.envMod = createRotaryKnob(knob303Row, 'ENV', { size: 23, silver: false, role: 'a', unipolar: true, defaultValue: state.synth303.envMod, onChange: (v) => { lockTwistKnob('envMod'); state.synth303.envMod = v; } });
    knobs303.decay = createRotaryKnob(knob303Row, 'DEC', { size: 23, silver: false, role: 'a', unipolar: true, defaultValue: state.synth303.decay, onChange: (v) => { lockTwistKnob('decay'); state.synth303.decay = v; } });
    knobs303.accent = createRotaryKnob(knob303Row, 'ACC', { size: 23, silver: false, role: 'a', unipolar: true, defaultValue: state.synth303.accent, onChange: (v) => { lockTwistKnob('accent'); state.synth303.accent = v; } });
    knobs303.overdrive = createRotaryKnob(knob303Row, 'DRIVE', { size: 23, silver: true, role: 'gold', unipolar: true, defaultValue: state.synth303.overdrive, onChange: (v) => { lockTwistKnob('overdrive'); state.synth303.overdrive = v; update303FxParams(); } });
    knobs303.lpfMaster = createRotaryKnob(knob303Row, '303LPF', { size: 23, silver: true, role: 'a', unipolar: true, defaultValue: state.synth303.lpfMaster, onChange: (v) => { state.synth303.lpfMaster = v; update303FxParams(); } });
    knobs303.drumLpf = createRotaryKnob(knob303Row, '909LPF', { size: 23, silver: true, role: 'gold', unipolar: true, defaultValue: state.synth303.drumLpf, onChange: (v) => { state.synth303.drumLpf = v; update303FxParams(); } });
    knobs303.delayMix = createRotaryKnob(knob303Row, 'DELAY', { size: 23, silver: true, role: 'b', unipolar: true, defaultValue: state.synth303.delayMix, onChange: (v) => { lockTwistKnob('delayMix'); state.synth303.delayMix = v; update303FxParams(); } });
    knobs303.feedback = createRotaryKnob(knob303Row, 'FDBK', { size: 23, silver: true, role: 'b', unipolar: true, defaultValue: state.synth303.feedback, onChange: (v) => { lockTwistKnob('feedback'); state.synth303.feedback = v; update303FxParams(); } });

    const leds303 = [];
    const ledRail = $3('tb303-leds');
    for (let i = 0; i < 16; i++) {
      const ld = document.createElement('span');
      ld.className = 'tb303-step-led';
      ledRail.appendChild(ld);
      leds303.push(ld);
    }

    const keys303Row = $3('tb303-keys');
    const whiteSpecs = [
      { lbl: 'C', off: 0 }, { lbl: 'D', off: 2 }, { lbl: 'E', off: 4 }, { lbl: 'F', off: 5 },
      { lbl: 'G', off: 7 }, { lbl: 'A', off: 9 }, { lbl: 'B', off: 11 }, { lbl: 'C+', off: 12 }
    ];
    const keyBtnsByOffset = {};
    for (const w of whiteSpecs) {
      const btn = document.createElement('button');
      btn.className = 'tb303-key white';
      btn.textContent = w.lbl;
      btn.title = `Transpose Acid Root (${w.lbl})`;
      btn.addEventListener('click', () => {
        ensureAudioCtx();
        state.synth303.rootOffset = w.off;
        audition303Note(33 + w.off);
        renderAllUI();
      });
      keys303Row.appendChild(btn);
      keyBtnsByOffset[w.off] = btn;
    }
    const accKeyBtn = document.createElement('button');
    accKeyBtn.className = 'tb303-key mod';
    accKeyBtn.textContent = 'ACC';
    accKeyBtn.title = 'Boost Acid Accent on all active steps';
    accKeyBtn.addEventListener('click', () => { state.synth303.forceAccent = !state.synth303.forceAccent; renderAllUI(); });
    keys303Row.appendChild(accKeyBtn);

    const sldKeyBtn = document.createElement('button');
    sldKeyBtn.className = 'tb303-key mod';
    sldKeyBtn.textContent = 'SLD';
    sldKeyBtn.title = 'Toggle Legato 303 Slide Glide';
    sldKeyBtn.addEventListener('click', () => { state.synth303.forceSlide = !state.synth303.forceSlide; renderAllUI(); });
    keys303Row.appendChild(sldKeyBtn);

    // 5 raised black sharp keys positioned cleanly across left 8 white keys (each ~10.6% of total row width)
    const blackSpecs = [
      { lbl: 'C#', off: 1, leftPct: 6.8 },
      { lbl: 'D#', off: 3, leftPct: 17.5 },
      { lbl: 'F#', off: 6, leftPct: 38.8 },
      { lbl: 'G#', off: 8, leftPct: 49.5 },
      { lbl: 'A#', off: 10, leftPct: 60.2 }
    ];
    for (const bk of blackSpecs) {
      const btn = document.createElement('button');
      btn.className = 'tb303-key black';
      btn.textContent = bk.lbl;
      btn.style.left = `${bk.leftPct}%`;
      btn.title = `Transpose Acid Root (${bk.lbl})`;
      btn.addEventListener('click', () => {
        ensureAudioCtx();
        state.synth303.rootOffset = bk.off;
        audition303Note(33 + bk.off);
        renderAllUI();
      });
      keys303Row.appendChild(btn);
      keyBtnsByOffset[bk.off] = btn;
    }

    // Logo-free DJM-S11 core vertical mixer (no Pioneer branding, no outer browse wings, no 8-pad sampler)
    const mixerEl = document.createElement('div');
    mixerEl.id = 'djm-mixer-rack';
    mixerEl.innerHTML = `
      <span class="hw-screw tl"></span><span class="hw-screw tr"></span><span class="hw-screw bl"></span><span class="hw-screw br"></span>
      <div class="s11-phase-wrap" title="Deck A vs Deck B Beat Phase Meter (center = 0.0ms phase lock)">
        <canvas id="s11-phase-canvas" width="204" height="14"></canvas>
      </div>
      <div class="s11-top-bar" id="s11-top-knobs"></div>
      <div class="s11-upper-grid">
        <div class="s11-knob-col" id="s11-knobs-A"></div>
        <div class="s11-screen-bezel">
          <canvas id="s11-screen-canvas" width="184" height="224"></canvas>
          <span id="s11-onair-read" style="font-size:9px;font-weight:800;color:var(--cl-accent-a);letter-spacing:0.06em;">STAGE: DECK A</span>
        </div>
        <div class="s11-knob-col" id="s11-knobs-B"></div>
      </div>
      <div class="s11-paddles">
        <button id="s11-pad-A" class="s11-paddle" title="Toggle CH A Bass Kill / Lock">KILL LO A</button>
        <button id="s11-mute-btn" class="cl-btn" style="padding:2px 6px;font-size:9px;">MSTR</button>
        <button id="s11-pad-B" class="s11-paddle" title="Toggle CH B Bass Kill / Lock">KILL LO B</button>
      </div>
      <div class="s11-fader-deck">
        <div class="s11-vu-bay"><div id="s11-vu-A" class="s11-vu-strip"></div></div>
        <div class="s11-vf-slot" id="s11-vf-A"></div>
        <div class="s11-vf-slot" id="s11-vf-B"></div>
        <div class="s11-vu-bay"><div id="s11-vu-B" class="s11-vu-strip"></div></div>
      </div>
      <div class="s11-xfade-bay">
        <div class="s11-xf-track" id="s11-xf-track" title="Full cross left/right (or fader OFF) swaps stage graphics on phrase">
          <div class="s11-xf-rail"></div>
          <div class="s11-xf-cap" id="s11-xf-cap"></div>
        </div>
      </div>
    `;
    const workstationEl = deckEl.querySelector('#cl-workstation');
    const laneBEl = deckEl.querySelector('#cl-lane-B');
    if (workstationEl && laneBEl) workstationEl.insertBefore(mixerEl, laneBEl);
    else deckEl.appendChild(mixerEl);

    const $d = (id) => deckEl.querySelector(`#${id}`);
    const $m = (id) => mixerEl.querySelector(`#${id}`);
    const screenCvs = $m('s11-screen-canvas');
    const screenCtx = screenCvs.getContext('2d');
    const phaseCvs = $m('s11-phase-canvas');
    const phaseCtx = phaseCvs ? phaseCvs.getContext('2d') : null;

    // Top row knurled TRIM A · MASTER · TRIM B dials
    const topBar = $m('s11-top-knobs');
    createRotaryKnob(topBar, 'TRIM A', { size: 22, silver: true, role: 'a', unipolar: true, defaultValue: 0.85, onChange: (v) => { ensureAudioCtx(); decks.A.trim = v; applyChannelDsp(decks.A); } });
    createRotaryKnob(topBar, 'MASTER', { size: 24, silver: false, role: 'gold', unipolar: true, defaultValue: 0.90, onChange: (v) => { ensureAudioCtx(); state.masterVol = v; if (v > 0 && state.muted) state.muted = false; applyCrossfadeGains(); renderAllUI(); } });
    createRotaryKnob(topBar, 'TRIM B', { size: 22, silver: true, role: 'b', unipolar: true, defaultValue: 0.85, onChange: (v) => { ensureAudioCtx(); decks.B.trim = v; applyChannelDsp(decks.B); } });

    // Dual vertical EQ + Silver Filter knurled dials around vertical waveform screen
    for (const id of ['A', 'B']) {
      const col = $m(`s11-knobs-${id}`);
      const d = decks[id];
      const role = id === 'A' ? 'a' : 'b';
      createRotaryKnob(col, 'HI', { size: 24, role, defaultValue: 0, onChange: (v) => { ensureAudioCtx(); d.eqHi = v; applyChannelDsp(d); } });
      createRotaryKnob(col, 'MID', { size: 24, role, defaultValue: 0, onChange: (v) => { ensureAudioCtx(); d.eqMid = v; applyChannelDsp(d); } });
      createRotaryKnob(col, 'LOW', { size: 24, role, defaultValue: 0, onChange: (v) => { ensureAudioCtx(); d.eqLow = v; applyChannelDsp(d); } });
      createRotaryKnob(col, 'FILTER', { size: 26, silver: true, role: 'gold', defaultValue: 0, onChange: (v) => { ensureAudioCtx(); d.filterSweep = v; applyChannelDsp(d); } });
    }

    // True vertical steel-cap channel faders (no CSS rotate layout bloat!)
    const faderCtrl = {
      A: createVerticalFader($m('s11-vf-A'), 1.0, (v) => { ensureAudioCtx(); decks.A.chFader = v; applyChannelDsp(decks.A); evaluateOnAirDeckHandoff(); }),
      B: createVerticalFader($m('s11-vf-B'), 1.0, (v) => { ensureAudioCtx(); decks.B.chFader = v; applyChannelDsp(decks.B); evaluateOnAirDeckHandoff(); })
    };

    // Custom pointer-drag Magvel Crossfader
    const xfTrack = $m('s11-xf-track');
    const xfCap = $m('s11-xf-cap');
    const paintXfade = () => {
      const usable = Math.max(20, (xfTrack.clientWidth || 172) - 18);
      xfCap.style.left = `${9 + state.xfade * usable}px`;
    };
    requestAnimationFrame(paintXfade);
    const handleXfX = (clientX) => {
      ensureAudioCtx();
      const r = xfTrack.getBoundingClientRect();
      const usable = Math.max(20, r.width - 18);
      state.xfade = Math.min(1, Math.max(0, (clientX - (r.left + 9)) / usable));
      paintXfade();
      applyCrossfadeGains();
    };
    xfTrack.addEventListener('mousedown', (e) => {
      e.preventDefault(); handleXfX(e.clientX);
      const mv = (ev) => handleXfX(ev.clientX);
      const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
      window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
    });
    xfTrack.addEventListener('dblclick', () => { state.xfade = state.xfade < 0.5 ? 1 : 0; paintXfade(); applyCrossfadeGains(); });

    // Phrase pills, numbered 1-20 buttons, & S11 center LEDs
    const phraseBtns = {};
    const phraseWrap = $d('cl-phrase-pills');
    for (const pKey of PHRASE_ORDER) {
      const def = PHRASE_DEFS[pKey];
      const b = document.createElement('button');
      b.className = 'cl-btn'; b.textContent = pKey;
      b.title = `${pKey} (Intensity ${def.min}–${def.max})`;
      b.addEventListener('click', () => onSelectPhrase(pKey));
      phraseWrap.appendChild(b); phraseBtns[pKey] = b;
    }
    const segBtns = [];
    const meterWrap = $d('cl-intensity-meter');
    for (let i = 1; i <= 20; i++) {
      const seg = document.createElement('button');
      seg.className = 'cl-seg'; seg.textContent = String(i);
      seg.title = `Intensity ${i} / 20`;
      seg.addEventListener('click', () => onSelectIntensity(i));
      meterWrap.appendChild(seg); segBtns.push(seg);
    }

    const vuColors = ['#22e58a', '#22e58a', '#22e58a', '#22e58a', '#22e58a', '#22e58a', '#ffc323', '#ffc323', '#ffc323', '#ff5844', '#ff5844', '#ff2e88'];
    const vuLeds = { A: [], B: [] }, lastVuCols = { A: new Array(12).fill(''), B: new Array(12).fill('') };
    for (const id of ['A', 'B']) {
      const strip = $m(`s11-vu-${id}`);
      for (let i = 0; i < 12; i++) {
        const led = document.createElement('span');
        led.className = 's11-led'; strip.appendChild(led); vuLeds[id].push(led);
      }
    }

    function getStageHeightPx() {
      if (!state.isOpen || !state.djMode) return window.innerHeight;
      const pct = Math.min(68, Math.max(30, Number(state.djSplitPct) || 50));
      return Math.max(200, Math.min(window.innerHeight - 250, Math.round(window.innerHeight * (pct / 100))));
    }

    function applyDjSplitLayout(persist) {
      const stageH = getStageHeightPx();
      document.documentElement.style.setProperty('--dj-split-top', `${stageH}px`);
      for (const p of [60, 50, 40, 30]) {
        const b = $d(`cl-split-${p}`);
        if (b) b.classList.toggle('active', Math.abs(state.djSplitPct - p) <= 2);
      }
      if (persist) {
        try { localStorage.setItem('miami_dj_split_pct', String(Math.round(state.djSplitPct))); } catch (_e) {}
      }
    }

    let cachedDeckRect = null, cachedMixerRect = null, cached303Rect = null, cachedMidiRect = null, cachedClipRect = null, cached909Rect = null;
    function updateOverlayRectCache() {
      if (!state.isOpen) {
        cachedDeckRect = null; cachedMixerRect = null; cached303Rect = null; cachedMidiRect = null; cachedClipRect = null; cached909Rect = null;
        frameEl.classList.remove('open');
        tb303El.classList.remove('open');
        midiRackEl.classList.remove('open');
        clipRackEl.classList.remove('open');
        tr909El.classList.remove('open');
        return;
      }
      applyDjSplitLayout(false);
      cachedDeckRect = deckEl.getBoundingClientRect();
      const desiredBottomTop = cachedDeckRect
        ? Math.max(40, Math.min(Math.round(cachedDeckRect.top), window.innerHeight - 318))
        : Math.round(Math.min(window.innerHeight * 0.5, window.innerHeight - 348));
      mixerEl.style.top = '';
      cachedMixerRect = state.djMode ? mixerEl.getBoundingClientRect() : null;
      frameEl.classList.toggle('open', Boolean(state.djMode));
      tb303El.classList.toggle('open', Boolean(state.synth303Open));
      tb303El.classList.toggle('big', Boolean(state.synthLarge));
      midiRackEl.classList.toggle('open', Boolean(state.midiStripOpen));
      midiRackEl.classList.toggle('big', Boolean(state.synthLarge));
      clipRackEl.classList.toggle('open', Boolean(state.clipDeckOpen));
      if (state.clipDeckOpen && cachedDeckRect) {
        if (state.djMode) {
          clipRackEl.style.top = '';
          clipRackEl.style.bottom = '';
        } else {
          clipRackEl.style.top = `${desiredBottomTop}px`;
          clipRackEl.style.bottom = '8px';
        }
        cachedClipRect = clipRackEl.getBoundingClientRect();
      } else {
        clipRackEl.style.top = '';
        clipRackEl.style.bottom = '';
        cachedClipRect = null;
      }
      tr909El.classList.toggle('open', Boolean(state.tr909Open));
      tr909El.classList.toggle('big', Boolean(state.tr909Large));
      if (state.tr909Open) {
        const n9AnchorTop = state.djMode
          ? Math.round(cachedDeckRect ? cachedDeckRect.top : getStageHeightPx())
          : ((state.clipDeckOpen && cachedClipRect) ? Math.round(cachedClipRect.top) : (cachedDeckRect ? Math.round(cachedDeckRect.top) : window.innerHeight - 350));
        tr909El.style.bottom = `${Math.max(10, Math.round(window.innerHeight - n9AnchorTop + 8))}px`;
        cached909Rect = tr909El.getBoundingClientRect();
      } else {
        cached909Rect = null;
      }
      if (state.synth303Open && cachedDeckRect) {
        const deckTop = Math.round(cachedDeckRect.top);
        tb303El.style.bottom = `${Math.max(10, Math.round(window.innerHeight - deckTop + 8))}px`;
        tb303El.style.top = 'auto';
        cached303Rect = tb303El.getBoundingClientRect();
      } else {
        cached303Rect = null;
      }
      const mWrapEl = $mr('m303-wrap');
      if (state.midiStripOpen && cachedDeckRect) {
        const anchorTop = cached303Rect ? Math.round(cached303Rect.top) : Math.round(cachedDeckRect.top);
        const gap = cached303Rect ? 6 : 8;
        if (mWrapEl) {
          if (state.djMode) {
            const hudSafeTop = window.innerWidth < 1680 ? 90 : 54;
            mWrapEl.style.height = `${Math.max(36, Math.min(state.synthLarge ? 180 : 96, anchorTop - hudSafeTop - 78))}px`;
          } else {
            mWrapEl.style.height = state.synthLarge
              ? `${Math.max(110, Math.min(204, anchorTop - 108))}px`
              : '';
          }
        }
        midiRackEl.style.bottom = `${Math.max(10, Math.round(window.innerHeight - anchorTop + gap))}px`;
        cachedMidiRect = midiRackEl.getBoundingClientRect();
      } else {
        if (mWrapEl) mWrapEl.style.height = '';
        cachedMidiRect = null;
      }
    }

    // Bulletproof Web Audio Graph (instant value assignment when suspended, smooth ramp when running)
    function setParam(param, val, tau) {
      if (!param || !state.audioCtx) return;
      if (state.audioCtx.state === 'running') {
        param.setTargetAtTime(val, state.audioCtx.currentTime, tau || 0.015);
      } else {
        param.value = val;
      }
    }

    function ensureAudioCtx() {
      if (!state.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) state.audioCtx = new AC();
      }
      const ctxA = state.audioCtx;
      if (!ctxA) return null;
      if (ctxA.state === 'suspended') ctxA.resume().catch(() => {});
      if (!state.masterGain) {
        state.masterGain = ctxA.createGain();
        state.masterGain.gain.value = state.muted ? 0 : state.masterVol;
        state.masterGain.connect(ctxA.destination);
      }
      for (const id of ['A', 'B']) {
        const d = decks[id];
        if (!d.dsp) {
          const trimGain = ctxA.createGain();
          const eqLow = ctxA.createBiquadFilter(); eqLow.type = 'lowshelf'; eqLow.frequency.value = 240;
          const eqMid = ctxA.createBiquadFilter(); eqMid.type = 'peaking'; eqMid.frequency.value = 1000; eqMid.Q.value = 0.85;
          const eqHigh = ctxA.createBiquadFilter(); eqHigh.type = 'highshelf'; eqHigh.frequency.value = 3500;
          const filter = ctxA.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 20000; filter.Q.value = 0.9;
          const chGain = ctxA.createGain();
          const xfGain = ctxA.createGain();
          const analyser = ctxA.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.65;
          trimGain.connect(eqLow); eqLow.connect(eqMid); eqMid.connect(eqHigh);
          eqHigh.connect(filter); filter.connect(chGain); chGain.connect(xfGain);
          xfGain.connect(analyser); analyser.connect(state.masterGain);
          d.dsp = { trimGain, eqLow, eqMid, eqHigh, filter, chGain, xfGain, analyser, vuBytes: new Uint8Array(analyser.fftSize) };
          applyChannelDsp(d);
        }
      }
      applyCrossfadeGains();
      return ctxA;
    }

    function applyChannelDsp(d) {
      if (!d.dsp || !state.audioCtx) return;
      const mapEqDb = (val) => (val <= -0.95 ? -44 : (val < 0 ? val * 32 : val * 6));
      setParam(d.dsp.trimGain.gain, Math.max(0, d.trim * 1.15), 0.015);
      setParam(d.dsp.eqHigh.gain, mapEqDb(d.eqHi), 0.015);
      setParam(d.dsp.eqMid.gain, mapEqDb(d.eqMid), 0.015);
      setParam(d.dsp.eqLow.gain, d.bassKill ? -44 : mapEqDb(d.eqLow), 0.015);

      if (Math.abs(d.filterSweep) < 0.05) {
        d.dsp.filter.type = 'lowpass';
        setParam(d.dsp.filter.frequency, 20000, 0.02);
      } else if (d.filterSweep < 0) {
        d.dsp.filter.type = 'lowpass';
        setParam(d.dsp.filter.frequency, 16000 * Math.pow(240 / 16000, -d.filterSweep), 0.02);
      } else {
        d.dsp.filter.type = 'highpass';
        setParam(d.dsp.filter.frequency, 30 * Math.pow(4200 / 30, d.filterSweep), 0.02);
      }
      setParam(d.dsp.chGain.gain, state.djMode ? d.chFader : 1.0, 0.015);
    }

    function applyCrossfadeGains() {
      const x = Math.min(1, Math.max(0, state.xfade));
      const gainA = state.djMode ? (x <= 0.02 ? 1.0 : (x >= 0.98 ? 0.0 : Math.cos(x * Math.PI * 0.5))) : 1.0;
      const gainB = state.djMode ? (x >= 0.98 ? 1.0 : (x <= 0.02 ? 0.0 : Math.sin(x * Math.PI * 0.5))) : 0.0;
      if (state.audioCtx) {
        if (decks.A.dsp) { setParam(decks.A.dsp.xfGain.gain, gainA, 0.015); setParam(decks.A.dsp.chGain.gain, state.djMode ? decks.A.chFader : 1.0, 0.015); }
        if (decks.B.dsp) { setParam(decks.B.dsp.xfGain.gain, gainB, 0.015); setParam(decks.B.dsp.chGain.gain, state.djMode ? decks.B.chFader : 1.0, 0.015); }
        if (state.masterGain) setParam(state.masterGain.gain, state.muted ? 0 : state.masterVol, 0.015);
      }
      if (state.djMode) evaluateOnAirDeckHandoff();
    }

    function evaluateOnAirDeckHandoff() {
      if (!state.djMode) { state.onAirDeck = 'A'; return; }
      const prev = state.onAirDeck;
      const x = state.xfade, fA = decks.A.chFader, fB = decks.B.chFader;
      if (x <= 0.03 && fA > 0.01) state.onAirDeck = 'A';
      else if (x >= 0.97 && fB > 0.01) state.onAirDeck = 'B';
      else if (prev === 'A' && fA <= 0.01 && fB >= 0.05) state.onAirDeck = 'B';
      else if (prev === 'B' && fB <= 0.01 && fA >= 0.05) state.onAirDeck = 'A';

      if (state.onAirDeck !== prev) {
        const liveDeck = decks[state.onAirDeck];
        liveDeck.lastTriggeredCueKey = null;
        if (callbacks.onCueMapChanged) callbacks.onCueMapChanged(buildExportPayload(liveDeck));
        if (!liveDeck.isPlaying) {
          const curBeat = Math.max(0, secToBeatPos(liveDeck, getDeckPlaybackSec(liveDeck)));
          const cue = findCueAtBeat(liveDeck, Math.floor(curBeat / 4), Math.floor(curBeat) % 4);
          if (cue && callbacks.onPreviewCue) callbacks.onPreviewCue(cue, liveDeck);
        }
        renderAllUI();
      }
    }

    // Logo-Free Monophonic TB-303 Acid Engine + Published Classic Acid Pattern Bank
    const TB303_PATTERN_BANK = [
      {
        name: '01 PHUTURE A1',
        steps: [
          { n: 0, acc: 1, sld: 0 }, { n: -1 }, { n: 0, acc: 0, sld: 1 }, { n: 12, acc: 1, sld: 0 },
          { n: -1 }, { n: 0, acc: 0, sld: 0 }, { n: 3, acc: 0, sld: 1 }, { n: 7, acc: 1, sld: 0 },
          { n: 0, acc: 0, sld: 0 }, { n: -1 }, { n: 12, acc: 1, sld: 1 }, { n: 10, acc: 0, sld: 0 },
          { n: 7, acc: 0, sld: 1 }, { n: 0, acc: 1, sld: 0 }, { n: 3, acc: 0, sld: 1 }, { n: -1 }
        ]
      },
      {
        name: '02 TECHNO WALK',
        steps: [
          { n: 0, acc: 1, sld: 0 }, { n: 0, acc: 0, sld: 0 }, { n: 7, acc: 0, sld: 1 }, { n: 0, acc: 1, sld: 0 },
          { n: 5, acc: 0, sld: 0 }, { n: 0, acc: 0, sld: 1 }, { n: 12, acc: 1, sld: 0 }, { n: 0, acc: 0, sld: 0 },
          { n: 3, acc: 0, sld: 1 }, { n: 0, acc: 0, sld: 0 }, { n: 7, acc: 1, sld: 0 }, { n: 10, acc: 0, sld: 1 },
          { n: 12, acc: 1, sld: 0 }, { n: 7, acc: 0, sld: 0 }, { n: 5, acc: 0, sld: 1 }, { n: 3, acc: 0, sld: 0 }
        ]
      },
      {
        name: '03 WAREHOUSE',
        steps: [
          { n: 0, acc: 1, sld: 1 }, { n: 12, acc: 0, sld: 0 }, { n: -1 }, { n: 0, acc: 0, sld: 0 },
          { n: -1 }, { n: 7, acc: 1, sld: 1 }, { n: 8, acc: 0, sld: 0 }, { n: -1 },
          { n: 0, acc: 1, sld: 0 }, { n: -1 }, { n: 0, acc: 0, sld: 1 }, { n: 3, acc: 1, sld: 0 },
          { n: -1 }, { n: 12, acc: 1, sld: 1 }, { n: 7, acc: 0, sld: 0 }, { n: 0, acc: 0, sld: 0 }
        ]
      },
      {
        name: '04 MIAMI ARP',
        steps: [
          { n: 0, acc: 1, sld: 0 }, { n: 12, acc: 0, sld: 1 }, { n: 15, acc: 1, sld: 0 }, { n: 12, acc: 0, sld: 0 },
          { n: 7, acc: 0, sld: 1 }, { n: 19, acc: 1, sld: 0 }, { n: 15, acc: 0, sld: 1 }, { n: 12, acc: 0, sld: 0 },
          { n: 0, acc: 1, sld: 0 }, { n: 12, acc: 0, sld: 0 }, { n: 14, acc: 0, sld: 1 }, { n: 15, acc: 1, sld: 0 },
          { n: 19, acc: 1, sld: 1 }, { n: 15, acc: 0, sld: 0 }, { n: 12, acc: 0, sld: 1 }, { n: 7, acc: 0, sld: 0 }
        ]
      },
      {
        name: '05 ACID TRACKS',
        steps: [
          { n: 0, acc: 1, sld: 0 }, { n: 0, acc: 0, sld: 0 }, { n: 13, acc: 1, sld: 1 }, { n: 13, acc: 0, sld: 0 },
          { n: 13, acc: 0, sld: 0 }, { n: 16, acc: 1, sld: 1 }, { n: 16, acc: 0, sld: 0 }, { n: 13, acc: 0, sld: 0 },
          { n: 0, acc: 1, sld: 0 }, { n: 0, acc: 0, sld: 0 }, { n: 13, acc: 1, sld: 1 }, { n: 13, acc: 0, sld: 0 },
          { n: 13, acc: 0, sld: 0 }, { n: 16, acc: 1, sld: 1 }, { n: 16, acc: 0, sld: 0 }, { n: 13, acc: 0, sld: 0 }
        ]
      },
      {
        name: '06 HIGHER STATE',
        steps: [
          { n: 2, acc: 1, sld: 0 }, { n: 2, acc: 0, sld: 1 }, { n: 17, acc: 1, sld: 0 }, { n: 2, acc: 0, sld: 0 },
          { n: 19, acc: 0, sld: 1 }, { n: 18, acc: 0, sld: 0 }, { n: 2, acc: 1, sld: 0 }, { n: 9, acc: 0, sld: 1 },
          { n: 2, acc: 0, sld: 0 }, { n: 14, acc: 1, sld: 1 }, { n: 17, acc: 0, sld: 0 }, { n: 2, acc: 0, sld: 0 },
          { n: 19, acc: 1, sld: 1 }, { n: 17, acc: 0, sld: 0 }, { n: 2, acc: 0, sld: 0 }, { n: 0, acc: 0, sld: 1 }
        ]
      },
      {
        name: '07 HARDFLOOR',
        steps: [
          { n: 2, acc: 1, sld: 0 }, { n: 2, acc: 0, sld: 1 }, { n: 17, acc: 0, sld: 1 }, { n: 18, acc: 1, sld: 1 },
          { n: 21, acc: 0, sld: 0 }, { n: 17, acc: 0, sld: 1 }, { n: 2, acc: 1, sld: 0 }, { n: 0, acc: 0, sld: 1 },
          { n: 2, acc: 1, sld: 0 }, { n: 14, acc: 0, sld: 1 }, { n: 16, acc: 1, sld: 1 }, { n: 14, acc: 0, sld: 0 },
          { n: 22, acc: 0, sld: 1 }, { n: 21, acc: 1, sld: 1 }, { n: 17, acc: 0, sld: 0 }, { n: 2, acc: 0, sld: 1 }
        ]
      },
      {
        name: '08 DA FUNK',
        steps: [
          { n: 7, acc: 0, sld: 1 }, { n: 22, acc: 0, sld: 0 }, { n: 7, acc: 0, sld: 1 }, { n: 17, acc: 0, sld: 0 },
          { n: 3, acc: 1, sld: 1 }, { n: 1, acc: 1, sld: 0 }, { n: 1, acc: 1, sld: 1 }, { n: 1, acc: 1, sld: 0 },
          { n: 3, acc: 0, sld: 1 }, { n: 3, acc: 0, sld: 0 }, { n: 17, acc: 0, sld: 1 }, { n: 19, acc: 1, sld: 1 },
          { n: 8, acc: 0, sld: 0 }, { n: 7, acc: 0, sld: 1 }, { n: 0, acc: 0, sld: 1 }, { n: 7, acc: 0, sld: 1 }
        ]
      },
      {
        name: '09 VOODOO RAY',
        steps: [
          { n: -1, acc: 1, sld: 0 }, { n: -1, acc: 1, sld: 0 }, { n: 15, acc: 1, sld: 1 }, { n: -1 },
          { n: 24, acc: 1, sld: 1 }, { n: 24, acc: 1, sld: 0 }, { n: -1 }, { n: 20, acc: 1, sld: 1 },
          { n: -1 }, { n: 20, acc: 0, sld: 0 }, { n: 20, acc: 0, sld: 0 }, { n: -1 },
          { n: 20, acc: 0, sld: 0 }, { n: 18, acc: 0, sld: 0 }, { n: 18, acc: 0, sld: 0 }, { n: 18, acc: 0, sld: 0 }
        ]
      },
      {
        name: '10 CONFUSION',
        steps: [
          { n: 12, acc: 1, sld: 0 }, { n: 12, acc: 0, sld: 0 }, { n: 0, acc: 0, sld: 1 }, { n: 12, acc: 0, sld: 0 },
          { n: -1 }, { n: 3, acc: 1, sld: 0 }, { n: 3, acc: 0, sld: 0 }, { n: -1 },
          { n: 3, acc: 0, sld: 0 }, { n: -1 }, { n: 15, acc: 1, sld: 0 }, { n: 15, acc: 0, sld: 0 },
          { n: 15, acc: 0, sld: 0 }, { n: 15, acc: 0, sld: 0 }, { n: -1 }, { n: 15, acc: 0, sld: 0 }
        ]
      },
      {
        // Engineered for delayed 2-pole VCF dispersion (WOW/BUTTER), Phrygian sub-rumble + slide->accent singing
        name: '11 AG SING+RUMBLE',
        steps: [
          { n: 0, acc: 0, sld: 1 }, { n: 1, acc: 0, sld: 1 }, { n: 0, acc: 1, sld: 0 }, { n: -1 },
          { n: 0, acc: 0, sld: 0 }, { n: -1 }, { n: 12, acc: 1, sld: 1 }, { n: 13, acc: 0, sld: 1 },
          { n: 7, acc: 1, sld: 1 }, { n: 19, acc: 1, sld: 0 }, { n: -1 }, { n: 10, acc: 0, sld: 1 },
          { n: 7, acc: 0, sld: 1 }, { n: 1, acc: 1, sld: 1 }, { n: 0, acc: 0, sld: 0 }, { n: 15, acc: 1, sld: 1 }
        ]
      }
    ];
    const TB303_PATTERNS = TB303_PATTERN_BANK.map((p) => p.steps);
    const bankSel = $3('tb303-bank-sel');
    if (bankSel) {
      bankSel.innerHTML = '';
      TB303_PATTERN_BANK.forEach((p, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = p.name;
        bankSel.appendChild(opt);
      });
    }
    let active303Steps = TB303_PATTERNS[0];

    const TB303_TWIST_BANK = [
      { id: 'OFF', name: 'TWIST: OFF', fn: null },
      {
        id: 'BLOSSOM',
        name: '01 ACID BLOSSOM',
        fn: (bp, intN, phrase) => {
          const tri16 = 1 - Math.abs(((bp % 64) / 32) - 1);
          const wave4 = 0.5 - 0.5 * Math.cos((bp / 16) * Math.PI * 2);
          const pBoost = phrase === 'DROP' ? 0.14 : (phrase === 'BREAKDOWN' ? -0.10 : 0);
          return {
            cutoff: 0.16 + tri16 * (0.42 + intN * 0.28) + pBoost,
            reso: 0.56 + tri16 * 0.26 + intN * 0.10,
            envMod: 0.90 - tri16 * 0.34,
            decay: 0.26 + wave4 * 0.40,
            accent: 0.62 + intN * 0.28
          };
        }
      },
      {
        id: 'SIREN',
        name: '02 BUILD SIREN',
        fn: (bp, intN, phrase) => {
          const barIn4 = (bp % 16) / 16;
          const ramp = Math.pow(barIn4, 1.55);
          const tailStutter = barIn4 > 0.75 ? (0.5 + 0.5 * Math.sin(bp * Math.PI * 4)) * 0.12 : 0;
          const isDrop = phrase === 'DROP';
          return {
            cutoff: isDrop ? (0.55 + Math.sin(bp * Math.PI) * 0.16) : (0.14 + ramp * (0.64 + intN * 0.20) + tailStutter),
            reso: 0.64 + ramp * 0.26,
            overdrive: 0.18 + intN * 0.42 + ramp * 0.24,
            delayMix: isDrop ? 0.16 : (0.14 + ramp * 0.46),
            feedback: isDrop ? 0.26 : (0.24 + ramp * 0.52)
          };
        }
      },
      {
        id: 'WOBBLE',
        name: '03 WOBBLE SOUR',
        fn: (bp, intN) => {
          const pump = 0.5 - 0.5 * Math.cos(bp * Math.PI);
          const offSpike = 0.5 - 0.5 * Math.sin(bp * Math.PI * 2);
          return {
            cutoff: 0.20 + pump * (0.36 + intN * 0.32),
            reso: 0.66 + offSpike * 0.26,
            envMod: 0.60 + pump * 0.32,
            decay: 0.18 + pump * 0.30,
            accent: 0.48 + offSpike * (0.32 + intN * 0.20)
          };
        }
      },
      {
        id: 'RUMBLE',
        name: '04 TECHNO RUMBLE',
        fn: (bp, intN, phrase) => {
          const tide = 0.5 - 0.5 * Math.cos((bp / 32) * Math.PI * 2);
          const bar4 = (bp % 16) > 13.5 ? 0.18 : 0;
          const isBrk = phrase === 'BREAKDOWN' || phrase === 'BUILD';
          return {
            cutoff: 0.12 + tide * (0.24 + intN * 0.20) + bar4,
            reso: 0.56 + tide * 0.22,
            overdrive: 0.36 + intN * 0.34 + bar4 * 0.4,
            delayMix: isBrk ? 0.50 : (0.22 + (1 - tide) * 0.22),
            feedback: isBrk ? 0.70 : (0.38 + (1 - tide) * 0.32),
            decay: 0.32 + tide * 0.22
          };
        }
      },
      {
        id: 'SCREAM',
        name: '05 RAVE SCREAMER',
        fn: (bp, intN) => {
          const jag = ((bp % 8) < 4) ? ((bp % 4) / 4) : (1 - ((bp % 4) / 4));
          const trig = 0.5 + 0.5 * Math.sin(bp * Math.PI * 1.5);
          return {
            cutoff: 0.26 + jag * (0.48 + intN * 0.24),
            reso: 0.76 + trig * 0.20,
            envMod: 0.68 + jag * 0.30,
            accent: 0.74 + intN * 0.24,
            overdrive: 0.38 + intN * 0.44,
            decay: 0.24 + trig * 0.32
          };
        }
      },
      {
        id: 'DUBWASH',
        name: '06 DUB ECHO WASH',
        fn: (bp, intN, phrase) => {
          const bar2 = (bp % 8) / 8;
          const bloom = Math.sin(bar2 * Math.PI);
          const wash = phrase === 'BREAKDOWN' || phrase === 'OUTRO' ? 1.0 : bloom;
          return {
            cutoff: 0.16 + bloom * (0.44 + intN * 0.16),
            decay: 0.28 + wash * 0.44,
            delayMix: 0.18 + wash * 0.52,
            feedback: 0.30 + wash * 0.52,
            reso: 0.52 + bloom * 0.24
          };
        }
      },
      {
        id: 'AUTOPILOT',
        name: '07 CUE AUTOPILOT',
        fn: (bp, intN, phrase) => {
          const wave4 = 0.5 - 0.5 * Math.cos((bp / 16) * Math.PI * 2);
          const ramp4 = (bp % 16) / 16;
          if (phrase === 'INTRO' || phrase === 'OUTRO') {
            return { cutoff: 0.16 + wave4 * 0.18, reso: 0.48, envMod: 0.52, decay: 0.34, accent: 0.45, overdrive: 0.16, delayMix: 0.34, feedback: 0.44 };
          }
          if (phrase === 'BREAKDOWN') {
            return { cutoff: 0.20 + wave4 * 0.36, reso: 0.62, envMod: 0.64, decay: 0.62, accent: 0.58, overdrive: 0.22, delayMix: 0.56, feedback: 0.72 };
          }
          if (phrase === 'BUILD') {
            return { cutoff: 0.24 + ramp4 * 0.68, reso: 0.68 + ramp4 * 0.24, envMod: 0.78, decay: 0.28 + (1 - ramp4) * 0.22, accent: 0.72 + ramp4 * 0.24, overdrive: 0.28 + ramp4 * 0.48, delayMix: 0.24 + ramp4 * 0.34, feedback: 0.40 + ramp4 * 0.36 };
          }
          if (phrase === 'DROP') {
            const p = 0.5 - 0.5 * Math.cos(bp * Math.PI);
            return { cutoff: 0.42 + p * (0.28 + intN * 0.24), reso: 0.78 + p * 0.16, envMod: 0.84, decay: 0.30 + p * 0.18, accent: 0.86 + intN * 0.14, overdrive: 0.46 + intN * 0.32, delayMix: 0.20, feedback: 0.34 };
          }
          return { cutoff: 0.26 + wave4 * (0.26 + intN * 0.22), reso: 0.60 + wave4 * 0.16, envMod: 0.70, decay: 0.40, accent: 0.68, overdrive: 0.28 + intN * 0.22, delayMix: 0.26, feedback: 0.38 };
        }
      }
    ];
    const twistSel = $3('tb303-twist-sel');
    if (twistSel) {
      twistSel.innerHTML = '';
      TB303_TWIST_BANK.forEach((tw, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = tw.name;
        twistSel.appendChild(opt);
      });
    }

    function apply303TwistAtBeat(beatPos, activeCue) {
      const s3 = state.synth303;
      const preset = TB303_TWIST_BANK[s3.twistIdx];
      if (!preset || typeof preset.fn !== 'function') return;
      const intensity = activeCue ? (activeCue.intensity || 10) : 10;
      const intN = Math.max(0, Math.min(1, (intensity - 1) / 19));
      const phrase = activeCue ? (activeCue.phrase || 'VERSE') : 'VERSE';
      const vals = preset.fn(beatPos, intN, phrase);
      if (!vals) return;
      for (const [k, raw] of Object.entries(vals)) {
        if (s3.twistManualLocks && s3.twistManualLocks[k]) continue;
        const clamped = Math.max(0.02, Math.min(0.98, raw));
        s3[k] = clamped;
        if (knobs303[k]) knobs303[k].setValue(clamped);
      }
    }

    function randomize303Pattern() {
      const scale = [0, 0, 3, 5, 7, 10, 12, 12, 15];
      const out = [];
      for (let i = 0; i < 16; i++) {
        if (i > 0 && Math.random() < 0.22) { out.push({ n: -1 }); continue; }
        const n = i === 0 ? 0 : scale[Math.floor(Math.random() * scale.length)];
        out.push({ n, acc: i % 4 === 0 || Math.random() < 0.30 ? 1 : 0, sld: Math.random() < 0.35 ? 1 : 0 });
      }
      active303Steps = out;
      decks.A.midiDirty = true; decks.B.midiDirty = true;
    }

    function mutate303Steps() {
      if (!Array.isArray(active303Steps) || active303Steps.length < 16) return;
      const scale = [0, 3, 5, 7, 10, 12, 15];
      const next = active303Steps.map((s) => Object.assign({}, s));
      for (let k = 0; k < 2; k++) {
        const idx = 1 + Math.floor(Math.random() * 15);
        const cur = next[idx];
        if (!cur || cur.n < 0) {
          next[idx] = { n: scale[Math.floor(Math.random() * scale.length)], acc: Math.random() < 0.4 ? 1 : 0, sld: Math.random() < 0.4 ? 1 : 0 };
        } else if (Math.random() < 0.5) {
          cur.n = cur.n >= 12 ? cur.n - 12 : cur.n + 12;
        } else {
          cur.acc = cur.acc ? 0 : 1;
          cur.sld = cur.sld ? 0 : 1;
        }
      }
      active303Steps = next;
      decks.A.midiDirty = true; decks.B.midiDirty = true;
    }

    const TB303_ENV_SHAPES = {
      BUTTER: { atk: 0.011, tau: 0.33, pole2Mul: 0.84, pole2Lag: 0.004, bounce: false },
      SNAP:   { atk: 0.002, tau: 0.22, pole2Mul: 0.96, pole2Lag: 0.000, bounce: false },
      SWELL:  { atk: 0.038, tau: 0.44, pole2Mul: 0.80, pole2Lag: 0.007, bounce: false },
      WOW:    { atk: 0.018, tau: 0.40, pole2Mul: 0.76, pole2Lag: 0.006, bounce: true }
    };

    function create24DbChokeStage(ctxA, initVal, destNode) {
      const input = ctxA.createGain(); input.gain.value = 1.0;
      const v = Math.max(0, Math.min(1, initVal));
      const hz = 18 * Math.pow(16000 / 18, v);
      const lpf1 = ctxA.createBiquadFilter(); lpf1.type = 'lowpass'; lpf1.frequency.value = hz; lpf1.Q.value = 0.85;
      const lpf2 = ctxA.createBiquadFilter(); lpf2.type = 'lowpass'; lpf2.frequency.value = hz * 0.92; lpf2.Q.value = 0.85;
      const choke = ctxA.createGain(); choke.gain.value = v < 0.08 ? Math.max(0, v / 0.08) : 1.0;
      input.connect(lpf1); lpf1.connect(lpf2); lpf2.connect(choke); choke.connect(destNode);
      return { input, lpf1, lpf2, choke };
    }

    function apply24DbChoke(stage, rawVal) {
      if (!stage) return;
      const v = Math.max(0, Math.min(1, rawVal));
      const hz = 18 * Math.pow(16000 / 18, v);
      const choke = v < 0.08 ? Math.max(0, v / 0.08) : 1.0;
      setParam(stage.lpf1.frequency, hz, 0.014);
      setParam(stage.lpf2.frequency, hz * 0.92, 0.014);
      setParam(stage.choke.gain, choke, 0.014);
    }

    function build303AudioGraph(ctxA, acidDest, drumDest, effBpm) {
      const s3 = state.synth303;
      const drv = s3.chaosRoll ? Math.min(1.0, s3.overdrive + 0.35) : s3.overdrive;
      const makeShaper = (fn) => {
        const ws = ctxA.createWaveShaper();
        const curve = new Float32Array(256);
        for (let i = 0; i < 256; i++) curve[i] = fn((i * 2) / 255 - 1);
        ws.curve = curve;
        return ws;
      };

      const osc = ctxA.createOscillator();
      osc.type = s3.wave;
      osc.frequency.value = 55;
      const subOsc = ctxA.createOscillator();
      subOsc.type = 'square';
      subOsc.frequency.value = 27.5;
      const subGain = ctxA.createGain();
      subGain.gain.value = s3.subOn ? 0.42 : 0.0;

      // Stage 1: Devil Fish pre-VCF overdrive + Cutoff LFO into 24dB/oct dual-pole resonant lowpass
      const preDrive = ctxA.createGain(); preDrive.gain.value = 1.0 + drv * 2.4;
      const preClip = makeShaper((x) => Math.tanh(x * 1.35));
      const vcf1 = ctxA.createBiquadFilter(); vcf1.type = 'lowpass'; vcf1.frequency.value = 420; vcf1.Q.value = 6;
      const vcf2 = ctxA.createBiquadFilter(); vcf2.type = 'lowpass'; vcf2.frequency.value = 420; vcf2.Q.value = 4;
      const lfoOsc = ctxA.createOscillator(); lfoOsc.type = 'sine';
      const lfoGain = ctxA.createGain();
      if (s3.lfoDiv !== 'OFF') {
        const lfoDivBeats = s3.lfoDiv === '2B' ? 8.0 : (s3.lfoDiv === '1/8' ? 0.5 : 1.0);
        lfoOsc.frequency.value = effBpm / (60.0 * lfoDivBeats);
        lfoGain.gain.value = 160 + s3.cutoff * 620;
      } else {
        lfoOsc.frequency.value = 1.0;
        lfoGain.gain.value = 0;
      }
      lfoOsc.connect(lfoGain); lfoGain.connect(vcf1.frequency); lfoGain.connect(vcf2.frequency);

      // Stage 2: Boss DS-1 style asymmetric diode clipping + tone rolloff -> VCA
      const distPreGain = ctxA.createGain(); distPreGain.gain.value = 1.0 + drv * 7.2;
      const postDist = makeShaper((x) => Math.tanh(x * 1.8 + 0.14 * x * x));
      const distPostComp = ctxA.createGain(); distPostComp.gain.value = 1.0 / (1.0 + drv * 1.35);
      const toneLP = ctxA.createBiquadFilter(); toneLP.type = 'lowpass'; toneLP.frequency.value = 8400 - drv * 5000;
      const vca = ctxA.createGain(); vca.gain.value = 0.0001;

      // Stage 4: Dedicated 24dB/oct Sub-Zero Master LPF Choke Stages (independent for 303+Delay & 909 Drums)
      const acidStage = create24DbChokeStage(ctxA, s3.lpfMaster, acidDest);
      const drumMasterGain = ctxA.createGain();
      drumMasterGain.gain.value = state.drum909.volume * 1.15;
      drumMasterGain.connect(drumDest);
      const drumStage = create24DbChokeStage(ctxA, s3.drumLpf, drumMasterGain);
      const acidSum = acidStage.input;

      osc.connect(preDrive);
      subOsc.connect(subGain); subGain.connect(preDrive);
      preDrive.connect(preClip);
      preClip.connect(vcf1); vcf1.connect(vcf2);
      vcf2.connect(distPreGain); distPreGain.connect(postDist);
      postDist.connect(distPostComp); distPostComp.connect(toneLP); toneLP.connect(vca);
      vca.connect(acidSum);

      // Stage 3: True Stereo Ping-Pong BBD Acid Delay (L -> R -> Fdbk -> L) with warm lowpass + limiter
      const beatMul = s3.delayDiv === '1/16' ? 0.25 : (s3.delayDiv === '1/8' ? 0.5 : 0.75);
      const dlyTime = Math.min(1.4, Math.max(0.05, (60.0 / effBpm) * beatMul));
      const delaySend = ctxA.createGain(); delaySend.gain.value = s3.delayMix * 0.76;
      const delayL = ctxA.createDelay(1.6); delayL.delayTime.value = dlyTime;
      const delayR = ctxA.createDelay(1.6); delayR.delayTime.value = dlyTime;
      const bbdL = ctxA.createBiquadFilter(); bbdL.type = 'lowpass'; bbdL.frequency.value = 2250; bbdL.Q.value = 0.7;
      const bbdR = ctxA.createBiquadFilter(); bbdR.type = 'lowpass'; bbdR.frequency.value = 2050; bbdR.Q.value = 0.7;
      const clipL = makeShaper((x) => Math.tanh(x * 1.4));
      const clipR = makeShaper((x) => Math.tanh(x * 1.4));
      const delayFdbk = ctxA.createGain(); delayFdbk.gain.value = Math.min(0.86, s3.feedback * 0.86);

      vca.connect(delaySend);
      delaySend.connect(delayL);
      delayL.connect(bbdL); bbdL.connect(clipL);
      clipL.connect(delayR);
      delayR.connect(bbdR); bbdR.connect(clipR);
      clipR.connect(delayFdbk); delayFdbk.connect(delayL);

      if (typeof ctxA.createStereoPanner === 'function') {
        const panL = ctxA.createStereoPanner(); panL.pan.value = -0.68;
        const panR = ctxA.createStereoPanner(); panR.pan.value = 0.68;
        clipL.connect(panL); panL.connect(acidSum);
        clipR.connect(panR); panR.connect(acidSum);
      } else {
        clipL.connect(acidSum);
        clipR.connect(acidSum);
      }

      return {
        osc, subOsc, subGain, preDrive, preClip, vcf1, vcf2, lfoOsc, lfoGain,
        distPreGain, postDist, distPostComp, toneLP, vca,
        acidStage, drumStage, drumMasterGain, drumSum: drumStage.input,
        delaySend, delayL, delayR, delayFdbk,
        lastHadSlide: false, lastFreq: 55
      };
    }

    function schedule303StepOnVoice(v, s3, params) {
      const now = params.now;
      const tuneSemi = (s3.tuning - 0.5) * 24 + s3.rootOffset;
      const freq = Math.max(24, Math.min(2200, 440 * Math.pow(2, (params.midiNote + tuneSemi - 69) / 12)));
      const baseCut = 26 * Math.pow(3600 / 26, params.effCut) * (params.intensityFactor || 1.0);
      const qVal = 1.2 + params.reso * (15.5 + s3.feedback * 9.5);
      const isAcc = Boolean(params.isAcc);
      const hasSlide = Boolean(params.hasSlide);
      const accAmt = isAcc ? (0.4 + params.accent * 1.15) : 0;
      const peakCut = Math.min(12500, baseCut * (1 + params.envMod * 4.2 + accAmt * 2.1));
      const decSec = params.decSec;

      if (params.cancelExisting) {
        v.osc.frequency.cancelScheduledValues(now);
        v.subOsc.frequency.cancelScheduledValues(now);
      }
      if (v.lastHadSlide) {
        const startFreq = params.cancelExisting ? Math.max(24, v.osc.frequency.value) : Math.max(24, v.lastFreq || 55);
        v.osc.frequency.setValueAtTime(startFreq, now);
        v.osc.frequency.exponentialRampToValueAtTime(freq, now + 0.055);
        v.subOsc.frequency.setValueAtTime(Math.max(12, startFreq * 0.5), now);
        v.subOsc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.055);
      } else {
        v.osc.frequency.setValueAtTime(freq, now);
        v.subOsc.frequency.setValueAtTime(freq * 0.5, now);
      }
      v.lastFreq = freq;

      v.vcf1.Q.setTargetAtTime(qVal * 0.74, now, 0.014);
      v.vcf2.Q.setTargetAtTime(qVal * 0.56, now, 0.014);

      const shp = TB303_ENV_SHAPES[s3.envMode] || TB303_ENV_SHAPES.BUTTER;
      const effAtk = isAcc && shp.bounce ? shp.atk * 1.35 : shp.atk;
      const poles = [
        { flt: v.vcf1, mul: 1.0, lag: 0 },
        { flt: v.vcf2, mul: shp.pole2Mul, lag: shp.pole2Lag }
      ];
      for (const p of poles) {
        const tPeak = now + effAtk + p.lag;
        const pTarget = Math.max(24, peakCut * p.mul);
        const pBase = Math.max(20, baseCut);
        if (params.cancelExisting) p.flt.frequency.cancelScheduledValues(now);
        if (!v.lastHadSlide) {
          const floorStart = params.cancelExisting ? Math.max(75, p.flt.frequency.value || pBase) : Math.max(24, pBase * 1.2);
          p.flt.frequency.setValueAtTime(Math.min(pTarget, floorStart), now);
          p.flt.frequency.linearRampToValueAtTime(pTarget, tPeak);
        } else {
          p.flt.frequency.setTargetAtTime(pTarget, now, Math.max(0.010, effAtk * 0.85));
        }
        if (shp.bounce && isAcc) {
          const midHold = pBase + (pTarget - pBase) * 0.42;
          p.flt.frequency.setTargetAtTime(midHold, tPeak, decSec * 0.18);
          p.flt.frequency.setTargetAtTime(pBase, tPeak + decSec * 0.24, decSec * shp.tau);
        } else {
          p.flt.frequency.setTargetAtTime(pBase, tPeak, Math.max(0.035, decSec * shp.tau));
        }
      }

      const ampPeak = isAcc ? 0.42 : 0.27;
      if (params.cancelExisting) v.vca.gain.cancelScheduledValues(now);
      if (!v.lastHadSlide) {
        v.vca.gain.setValueAtTime(params.cancelExisting ? Math.max(0.0001, v.vca.gain.value) : 0.0001, now);
        v.vca.gain.linearRampToValueAtTime(ampPeak, now + 0.006);
      } else {
        v.vca.gain.setTargetAtTime(ampPeak, now, 0.012);
      }
      if (!hasSlide) {
        if (params.useExpRelease) {
          v.vca.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.09, decSec * 0.95));
        } else {
          v.vca.gain.setTargetAtTime(0.0001, now + Math.max(0.04, decSec * 0.55), Math.max(0.025, decSec * 0.28));
        }
      }
      v.lastHadSlide = hasSlide;
    }

    function forEach909StepHit(step, activeCue, enteringCue, bankIdx, onHit) {
      if (!state.synthDrums) return;
      const bankGrid = get909Grid(bankIdx);
      const kickOff = Boolean(activeCue && activeCue.kickOff);
      const clapOff = Boolean(activeCue && activeCue.clapOff);
      const intensity = activeCue ? (activeCue.intensity || 10) : 10;
      const phrase = activeCue ? activeCue.phrase : 'VERSE';
      for (const r of TR909_ROWS) {
        const k = r.id;
        let hit = Boolean(bankGrid[k] && bankGrid[k][step]);
        if (state.drumMode === 'CUE') {
          if (k === 'KICK' && kickOff) hit = false;
          else if (k === 'CLAP' && clapOff) hit = false;
          else if (k === 'SNARE' && phrase === 'BUILD' && !clapOff && (step % 2 === 0 || intensity >= 13)) hit = true;
          else if (k === 'CRASH' && enteringCue && phrase === 'DROP') hit = true;
        }
        if (hit) onHit(k);
      }
    }

    function update303FxParams() {
      const s3 = state.synth303;
      if (!state.audioCtx) return;
      if (s3.synthBus) setParam(s3.synthBus.gain, s3.volume * 1.35, 0.015);
      const v = s3.voice;
      if (!v) return;
      const dDeck = decks[state.synthDeckId] || decks.A;
      const effBpm = Math.max(50, dDeck.syncToMaster ? getMasterBpm() : dDeck.bpm);
      const beatMul = s3.delayDiv === '1/16' ? 0.25 : (s3.delayDiv === '1/8' ? 0.5 : 0.75);
      const dlyTime = Math.min(1.4, Math.max(0.05, (60.0 / effBpm) * beatMul));
      const drv = s3.chaosRoll ? Math.min(1.0, s3.overdrive + 0.35) : s3.overdrive;

      setParam(v.subGain.gain, s3.subOn ? 0.42 : 0.0, 0.018);
      setParam(v.preDrive.gain, 1.0 + drv * 2.4, 0.015);
      setParam(v.distPreGain.gain, 1.0 + drv * 7.2, 0.015);
      setParam(v.distPostComp.gain, 1.0 / (1.0 + drv * 1.35), 0.015);
      setParam(v.toneLP.frequency, 8400 - drv * 5000, 0.02);
      apply24DbChoke(v.acidStage, s3.lpfMaster);
      apply24DbChoke(v.drumStage, s3.drumLpf);
      if (v.drumMasterGain) setParam(v.drumMasterGain.gain, state.drum909.volume * 1.15, 0.015);
      setParam(v.delaySend.gain, s3.delayMix * 0.76, 0.015);
      setParam(v.delayL.delayTime, dlyTime, 0.035);
      setParam(v.delayR.delayTime, dlyTime, 0.035);
      setParam(v.delayFdbk.gain, Math.min(0.86, s3.feedback * 0.86), 0.02);

      if (s3.lfoDiv === 'OFF') {
        setParam(v.lfoGain.gain, 0, 0.03);
      } else {
        const lfoDivBeats = s3.lfoDiv === '2B' ? 8.0 : (s3.lfoDiv === '1/8' ? 0.5 : 1.0);
        const lfoHz = effBpm / (60.0 * lfoDivBeats);
        setParam(v.lfoOsc.frequency, lfoHz, 0.03);
        setParam(v.lfoGain.gain, 160 + s3.cutoff * 620, 0.04);
      }
    }

    function ensure303Voice(deckRef) {
      const ctxA = ensureAudioCtx();
      if (!ctxA || !deckRef || !deckRef.dsp) return null;
      const s3 = state.synth303;
      if (!s3.noiseBuf) {
        const len = Math.floor(ctxA.sampleRate * 0.48);
        const buf = ctxA.createBuffer(1, len, ctxA.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
        s3.noiseBuf = buf;
      }
      if (!s3.synthBus) {
        s3.synthBus = ctxA.createGain();
        s3.synthBus.gain.value = s3.volume * 1.35;
        s3.synthBus.connect(deckRef.dsp.trimGain);
        s3.busDeckId = deckRef.id;
      } else if (s3.busDeckId !== deckRef.id) {
        try { s3.synthBus.disconnect(); } catch (_e) {}
        s3.synthBus.connect(deckRef.dsp.trimGain);
        if (s3.voice && s3.voice.drumMasterGain) {
          try { s3.voice.drumMasterGain.disconnect(); } catch (_e) {}
          s3.voice.drumMasterGain.connect(deckRef.dsp.trimGain);
        }
        s3.busDeckId = deckRef.id;
      }
      if (!s3.voice) {
        const dDeck = decks[state.synthDeckId] || deckRef;
        const effBpm = Math.max(50, dDeck.syncToMaster ? getMasterBpm() : dDeck.bpm);
        s3.voice = build303AudioGraph(ctxA, s3.synthBus, deckRef.dsp.trimGain, effBpm);
        s3.voice.osc.start();
        s3.voice.subOsc.start();
        s3.voice.lfoOsc.start();
        update303FxParams();
      }
      if (s3.voice.osc.type !== s3.wave) s3.voice.osc.type = s3.wave;
      return s3.voice;
    }

    function silence303Voice() {
      const s3 = state.synth303;
      if (s3.voice && state.audioCtx) {
        const now = state.audioCtx.currentTime;
        try {
          s3.voice.vca.gain.cancelScheduledValues(now);
          s3.voice.vca.gain.setTargetAtTime(0.0001, now, 0.015);
        } catch (_e) {}
        s3.voice.lastHadSlide = false;
      }
      if (state.last303LedStep !== -1) {
        if (leds303[state.last303LedStep]) leds303[state.last303LedStep].classList.remove('on');
        state.last303LedStep = -1;
      }
    }

    function trigger303StepSound(midiNote, isAcc, hasSlide, deckRef, intensityFactor, cutOverride) {
      const s3 = state.synth303;
      const effCut = typeof cutOverride === 'number' ? Math.max(0.0, Math.min(1, cutOverride)) : s3.cutoff;
      state.fxEnv.acidStep = Math.max(state.fxEnv.acidStep, 0.72 + effCut * 0.28);
      if (isAcc || s3.forceAccent) state.fxEnv.acidAccent = 1.0;
      state.fxEnv.acidCut = effCut;
      const v = ensure303Voice(deckRef);
      if (!v || !state.audioCtx || state.muted) return;
      const timeStretch = s3.chaosRoll ? 1.0 : (s3.timeDiv === 4 ? 1.85 : (s3.timeDiv === 2 ? 1.38 : 1.0));
      schedule303StepOnVoice(v, s3, {
        now: state.audioCtx.currentTime,
        midiNote,
        isAcc: isAcc || s3.forceAccent,
        hasSlide: hasSlide || s3.forceSlide,
        effCut,
        intensityFactor: intensityFactor || 1.0,
        reso: s3.reso,
        envMod: s3.envMod,
        accent: s3.accent,
        decSec: (0.08 + s3.decay * 0.65) * timeStretch,
        cancelExisting: true,
        useExpRelease: true
      });
    }

    function audition303Note(midiNote) {
      const targetDeck = decks[state.synthDeckId] || decks.A;
      trigger303StepSound(midiNote, true, false, targetDeck, 1.0);
    }

    function trigger909DrumHit(kind, deckRef) {
      if (kind === 'KICK') state.fxEnv.drumKick = 1.0;
      else if (kind === 'CLAP' || kind === 'SNARE' || kind === 'CRASH') state.fxEnv.drumClap = 1.0;
      flash909Pad(kind);
      const ctxA = ensureAudioCtx();
      if (!ctxA || !deckRef || !deckRef.dsp || state.muted) return;
      ensure303Voice(deckRef);
      const destNode = (state.synth303.voice && state.synth303.voice.drumSum) || state.synth303.synthBus || deckRef.dsp.trimGain;
      schedule909HitAt(ctxA, destNode, state.synth303.noiseBuf, kind, ctxA.currentTime, state.drum909);
    }

    function resolve909BarBank(barAbs, allowManual) {
      const d9 = state.drum909;
      const len = Math.max(1, Math.min(8, d9.chainLen || 1));
      const isManual = allowManual && (d9.manualFillBar === barAbs || (d9.fillArmed && barAbs >= 0));
      const isAuto = d9.autoFillEvery > 0 && ((barAbs + 1) % d9.autoFillEvery === 0);
      if (isManual || isAuto) return 8;
      return ((barAbs % len) + len) % len;
    }

    function triggerDrumStep(drumStepAbs, deckRef, activeCue) {
      const d9 = state.drum909;
      const step = ((drumStepAbs % 16) + 16) % 16;
      const barAbs = Math.max(0, Math.floor(drumStepAbs / 16));
      d9.lastStepBarAbs = barAbs;
      if (d9.fillArmed) {
        d9.manualFillBar = barAbs;
        d9.fillArmed = false;
      }
      if (d9.manualFillBar >= 0 && barAbs > d9.manualFillBar) {
        d9.manualFillBar = -1;
      }
      const bankIdx = resolve909BarBank(barAbs, true);
      const isFill = bankIdx === 8;
      const prevBank = d9.playBank;
      const prevFill = d9.wasFillBar;
      d9.playBank = bankIdx;
      d9.wasFillBar = isFill;
      if (prevBank !== bankIdx && state.tr909Open) sync909BankButtons();

      set909Playhead(step, bankIdx);
      const enteringCue = activeCue && activeCue !== state.lastSynthCueRef;
      if (activeCue) state.lastSynthCueRef = activeCue;
      forEach909StepHit(step, activeCue, enteringCue, bankIdx, (k) => trigger909DrumHit(k, deckRef));

      // TR-08 post-fill Beat-1 Crash landing when rolling back out of FL onto main groove
      if (prevFill && !isFill && step === 0 && state.synthDrums) {
        const curGrid = get909Grid(bankIdx);
        if (!(curGrid.CRASH && curGrid.CRASH[0])) trigger909DrumHit('CRASH', deckRef);
      }
    }

    function triggerAcidStep(stepAbs, deckRef, activeCue) {
      const barIdx = Math.max(0, Math.floor(stepAbs / 16));
      const step = ((stepAbs % 16) + 16) % 16;
      const intensity = activeCue ? (activeCue.intensity || 10) : 10;

      if (state.synth303.mutateOn && stepAbs > 0 && stepAbs % 64 === 0) {
        mutate303Steps();
      }

      const clip = deckRef && deckRef.midiClips && deckRef.midiClips[barIdx];
      const cutArr = deckRef && deckRef.midiCutEnv && deckRef.midiCutEnv[barIdx];
      const cutOverride = cutArr && typeof cutArr[step] === 'number' ? cutArr[step] : null;
      const patStep = (clip && clip.muted) ? null : ((clip && clip.steps && clip.steps[step]) || active303Steps[step]);
      if (patStep && patStep.n >= 0) {
        const iFactor = 0.72 + (intensity / 20) * 0.56;
        state.synth303.lastMidi = 33 + patStep.n;
        trigger303StepSound(state.synth303.lastMidi, patStep.acc, patStep.sld, deckRef, iFactor, cutOverride);
      } else {
        silence303Voice();
      }

      if (state.synth303Open && state.last303LedStep !== step) {
        if (state.last303LedStep >= 0 && leds303[state.last303LedStep]) leds303[state.last303LedStep].classList.remove('on');
        if (leds303[step]) {
          leds303[step].classList.add('on');
          leds303[step].classList.toggle('acc', Boolean(patStep && patStep.acc));
        }
        state.last303LedStep = step;
      }
    }

    function getMasterBpm() { return callbacks.getMasterBpm ? callbacks.getMasterBpm() : decks[state.onAirDeck].bpm; }
    function secToBeatPos(d, sec) { return ((sec - d.beatOriginSec) * d.bpm) / 60.0; }
    function beatPosToSec(d, beatPos) { return d.beatOriginSec + (beatPos * 60.0) / d.bpm; }
    function sortDeckCues(d) { d.cues.sort((a, b) => ((a.bar || 0) * 4 + (a.beat || 0)) - ((b.bar || 0) * 4 + (b.beat || 0))); }
    function getSelectedCue(d) { return d.cues.length ? d.cues[Math.min(d.cues.length - 1, Math.max(0, d.selectedCueIndex))] : null; }
    function findCueAtBeat(d, bars, beat) {
      sortDeckCues(d);
      let m = null;
      for (const c of d.cues) if ((c.bar || 0) < bars || ((c.bar || 0) === bars && (c.beat || 0) <= beat)) m = c;
      return m;
    }
    function updateCueLabel(cue) {
      if (!cue || !global.StageDancers || !global.StageDancers.resolveIntensityPreset) return;
      cue.presetLabel = global.StageDancers.resolveIntensityPreset(cue.intensity, { kickOff: Boolean(cue.kickOff), clapOff: Boolean(cue.clapOff), phraseType: cue.phrase }, cue.phrase).label;
    }
    function getActiveLoopRangeSec(d) {
      if (d.loopMode === 'OFF') return null;
      const dur = Math.max(1, d.durationSec), spb = 60.0 / d.bpm;
      if (d.loopMode === 'PHRASE') {
        sortDeckCues(d); const c = getSelectedCue(d), idx = c ? d.cues.indexOf(c) : -1;
        if (idx === -1) return null;
        const nxt = d.cues[idx + 1];
        const st = Math.min(dur - spb, Math.max(0, beatPosToSec(d, (c.bar || 0) * 4 + (c.beat || 0))));
        const en = Math.min(dur, Math.max(st + spb, nxt ? beatPosToSec(d, (nxt.bar || 0) * 4 + (nxt.beat || 0)) : dur));
        return { startSec: st, endSec: en };
      }
      if (d.loopMode === '4BAR' || d.loopMode === '8BAR') {
        const bars = d.loopMode === '8BAR' ? 8 : 4;
        const st = Math.min(dur - spb, Math.max(0, d.loopAnchorSec));
        return { startSec: st, endSec: Math.min(dur, Math.max(st + spb, st + bars * 4 * spb)) };
      }
      if (d.loopMode === 'INOUT') {
        const st = Math.min(dur - spb, Math.max(0, d.loopInSec));
        return { startSec: st, endSec: Math.min(dur, Math.max(st + spb, d.loopOutSec)) };
      }
      return null;
    }
    function getEffectiveRate(d) { return d.syncToMaster ? (getMasterBpm() / Math.max(40, d.bpm)) : 1.0; }

    const LOOP_BEAT_STEPS = [0.03125, 0.0625, 0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32];
    function formatLoopBeats(b) {
      if (b < 1) return `1/${Math.round(1 / Math.max(0.03125, b))}`;
      return `${b}`;
    }
    function getDeckClockNow(d) {
      return (d.audioBuffer && state.audioCtx && state.audioCtx.state === 'running')
        ? state.audioCtx.currentTime
        : (performance.now() / 1000);
    }
    function getVisualLatencySec() {
      const ctxA = state.audioCtx;
      if (!ctxA) return 0;
      const out = (typeof ctxA.outputLatency === 'number' ? ctxA.outputLatency : 0) + (typeof ctxA.baseLatency === 'number' ? ctxA.baseLatency : 0);
      return Math.min(0.08, Math.max(0, out));
    }
    function gridBeatLen(d) { return 60.0 / Math.max(40, d.bpm); }
    function snapSecIfOn(d, sec) {
      if (state.snapMode === 'FREE') return Math.min(d.durationSec, Math.max(0, sec));
      let bp = Math.max(0, secToBeatPos(d, sec));
      bp = state.snapMode === 'BAR' ? Math.round(bp / 4) * 4 : Math.round(bp);
      return Math.min(d.durationSec, Math.max(0, beatPosToSec(d, bp)));
    }
    function stopDeckSourceNodes(d) {
      if (d.scheduledJump) {
        const sj = d.scheduledJump;
        d.scheduledJump = null;
        if (sj.nextSrc) {
          try { sj.nextSrc.stop(); } catch (_e) {}
          try { sj.nextSrc.disconnect(); } catch (_e) {}
        }
        if (sj.nextGain) { try { sj.nextGain.disconnect(); } catch (_e) {} }
      }
      if (d.sourceNode) {
        try { d.sourceNode.stop(); } catch (_e) {}
        try { d.sourceNode.disconnect(); } catch (_e) {}
        d.sourceNode = null;
      }
      if (d.sourceGain) {
        try { d.sourceGain.disconnect(); } catch (_e) {}
        d.sourceGain = null;
      }
    }
    function applyLoopRangeToSource(d, src) {
      if (!src) return;
      const loop = getActiveLoopRangeSec(d);
      if (loop) {
        src.loop = true; src.loopStart = loop.startSec; src.loopEnd = loop.endSec;
      } else {
        src.loop = false;
      }
    }
    function createDeckSourceAt(d, ctxA, whenCtxTime, trackOffsetSec, crossfadeSec) {
      const rate = getEffectiveRate(d);
      const loop = getActiveLoopRangeSec(d);
      let startAt = Math.min(Math.max(0, d.durationSec - 0.05), Math.max(0, trackOffsetSec));
      if (loop && (startAt < loop.startSec || startAt >= loop.endSec)) startAt = loop.startSec;
      const src = ctxA.createBufferSource();
      src.buffer = d.audioBuffer;
      src.playbackRate.value = rate;
      if (loop) { src.loop = true; src.loopStart = loop.startSec; src.loopEnd = loop.endSec; }
      const fadeGain = ctxA.createGain();
      if (crossfadeSec > 0) {
        fadeGain.gain.setValueAtTime(0.0001, whenCtxTime);
        fadeGain.gain.linearRampToValueAtTime(1.0, whenCtxTime + crossfadeSec);
      } else {
        fadeGain.gain.setValueAtTime(1.0, whenCtxTime);
      }
      src.connect(fadeGain);
      fadeGain.connect(d.dsp.trimGain);
      src.start(whenCtxTime, startAt);
      return { src, fadeGain, startAt };
    }

    function getDeckPlaybackSec(d) {
      if (!d.isPlaying) return d.currentSec;
      const clockNow = getDeckClockNow(d);
      if (d.scheduledJump && clockNow >= d.scheduledJump.ctxTime) {
        const sj = d.scheduledJump;
        d.scheduledJump = null;
        if (d.sourceNode && d.sourceNode !== sj.nextSrc) {
          try { d.sourceNode.disconnect(); } catch (_e) {}
        }
        if (d.sourceGain && d.sourceGain !== sj.nextGain) {
          try { d.sourceGain.disconnect(); } catch (_e) {}
        }
        if (sj.nextSrc) d.sourceNode = sj.nextSrc;
        if (sj.nextGain) d.sourceGain = sj.nextGain;
        d.playStartTime = sj.ctxTime;
        d.playOffsetSec = sj.targetSec;
        d.lastTriggeredCueKey = null;
      }
      const loop = getActiveLoopRangeSec(d);
      const rate = getEffectiveRate(d);
      if (Math.abs(d.playbackRate - rate) > 0.0005) {
        d.playOffsetSec = d.playOffsetSec + (clockNow - d.playStartTime) * d.playbackRate;
        d.playStartTime = clockNow;
        d.playbackRate = rate;
        if (d.sourceNode && state.audioCtx) setParam(d.sourceNode.playbackRate, rate, 0.01);
      }
      let t = d.playOffsetSec + (clockNow - d.playStartTime) * d.playbackRate;
      if (loop && t >= loop.endSec) {
        const loopLen = Math.max(0.05, loop.endSec - loop.startSec);
        t = loop.startSec + ((t - loop.startSec) % loopLen);
      } else if (t >= d.durationSec) {
        t = t % Math.max(1, d.durationSec);
        if (d.audioBuffer && state.audioCtx) { restartDeckAudio(d, 0); return 0; }
      }
      d.currentSec = Math.max(0, t);
      return d.currentSec;
    }

    function restartDeckAudio(d, offsetSec) {
      stopDeckSourceNodes(d);
      const rate = getEffectiveRate(d);
      d.playbackRate = rate;
      if (!d.audioBuffer || !d.isPlaying) {
        d.playOffsetSec = offsetSec;
        d.playStartTime = performance.now() / 1000;
        return;
      }
      const ctxA = ensureAudioCtx();
      if (!ctxA || !d.dsp) return;

      const startSourceNow = () => {
        if (!d.isPlaying || !d.audioBuffer) return;
        const created = createDeckSourceAt(d, ctxA, ctxA.currentTime, d.currentSec, 0);
        d.sourceNode = created.src;
        d.sourceGain = created.fadeGain;
        d.playStartTime = ctxA.currentTime;
        d.playOffsetSec = created.startAt;
        d.currentSec = created.startAt;
      };

      d.currentSec = offsetSec;
      if (ctxA.state === 'suspended') {
        ctxA.resume().then(startSourceNow).catch(startSourceNow);
      } else {
        startSourceNow();
      }
    }

    function scheduleQuantizedJump(d, computeTargetFn, opts) {
      ensureAudioCtx();
      const rate = getEffectiveRate(d);
      if (!d.isPlaying || !state.quantEnabled || (opts && opts.immediate)) {
        const curSec = getDeckPlaybackSec(d);
        const curBp = secToBeatPos(d, curSec);
        const target = Math.min(d.durationSec, Math.max(0, computeTargetFn(curSec, curBp)));
        seekDeck(d, target);
        renderAllUI();
        return;
      }
      const clockNow = getDeckClockNow(d);
      const curPos = getDeckPlaybackSec(d);
      const lookaheadSec = 0.035;
      const aheadBeat = secToBeatPos(d, curPos + lookaheadSec * rate);
      const boundBeat = state.quantMode === 'BAR' ? Math.ceil(aheadBeat / 4) * 4 : Math.ceil(aheadBeat);
      const boundTrackSec = beatPosToSec(d, boundBeat);
      const waitRealSec = Math.max(0.025, (boundTrackSec - curPos) / Math.max(0.1, rate));
      const T = clockNow + waitRealSec;
      const targetSec = Math.min(d.durationSec, Math.max(0, computeTargetFn(boundTrackSec, boundBeat)));

      if (d.scheduledJump) {
        if (d.scheduledJump.nextSrc) {
          try { d.scheduledJump.nextSrc.stop(); } catch (_e) {}
          try { d.scheduledJump.nextSrc.disconnect(); } catch (_e) {}
        }
        if (d.scheduledJump.nextGain) { try { d.scheduledJump.nextGain.disconnect(); } catch (_e) {} }
      }
      let nextSrc = null, nextGain = null;
      if (d.audioBuffer && state.audioCtx && d.dsp) {
        const ctxA = state.audioCtx;
        const xfade = 0.004;
        const created = createDeckSourceAt(d, ctxA, T, targetSec, xfade);
        nextSrc = created.src; nextGain = created.fadeGain;
        if (d.sourceGain) {
          d.sourceGain.gain.setValueAtTime(1.0, T);
          d.sourceGain.gain.linearRampToValueAtTime(0.0001, T + xfade);
        }
        if (d.sourceNode) {
          try { d.sourceNode.stop(T + xfade + 0.002); } catch (_e) {}
        }
      }
      d.scheduledJump = { ctxTime: T, targetSec, nextSrc, nextGain };
      renderAllUI();
    }

    function computeAlignedSecToMaster(d) {
      if (!d.syncToMaster || !callbacks.getMasterSnap) return d.currentSec;
      const m = callbacks.getMasterSnap();
      if (!m) return d.currentSec;
      const targetBarPhase = ((m.beatInBar + m.beatPhase) % 4 + 4) % 4;
      const curBeat = secToBeatPos(d, getDeckPlaybackSec(d));
      const curBarPhase = ((curBeat % 4) + 4) % 4;
      let delta = targetBarPhase - curBarPhase;
      if (delta > 2) delta -= 4;
      if (delta < -2) delta += 4;
      return Math.min(d.durationSec, Math.max(0, beatPosToSec(d, Math.max(0, curBeat + delta))));
    }

    function seekDeck(d, sec) {
      if (d.scheduledJump) stopDeckSourceNodes(d);
      d.currentSec = Math.min(d.durationSec, Math.max(0, sec));
      d.lastTriggeredCueKey = null;
      if (d.isPlaying) {
        if (d.audioBuffer) restartDeckAudio(d, d.currentSec);
        else { d.playOffsetSec = d.currentSec; d.playStartTime = performance.now() / 1000; }
      }
      drawDeckWaveform(d);
    }

    function getSynthActiveBeatPos(td) {
      const d = td || decks[state.synthDeckId] || decks.A;
      if (d && !d.isPlaying && state.synthBeat) return Math.max(0, state.synthFreeBeatPos || 0);
      return Math.max(0, secToBeatPos(d, getDeckPlaybackSec(d)));
    }

    function stopAndReturnDeck(d) {
      ensureAudioCtx();
      d.isPlaying = false;
      d.cueHoldPlaying = false;
      d.hcHoldSlot = -1;
      d.vuSmooth = 0;
      stopDeckSourceNodes(d);
      const headSec = Math.max(0, d.beatOriginSec || 0);
      seekDeck(d, headSec);
      d.bgDirty = true; d.ovDirty = true;
      const startCue = findCueAtBeat(d, 0, 0) || (d.cues && d.cues[0]) || null;
      if (startCue) {
        d.selectedCueIndex = d.cues.indexOf(startCue);
        previewIfLive(d, startCue);
      }
      if (d.id === state.synthDeckId) {
        state.synthFreeBeatPos = 0;
        state.lastDrumStepAbs = -1;
        state.last303StepAbs = -1;
        state.last303RollAbs = -1;
        state.drum909.playBank = 0;
        state.drum909.manualFillBar = -1;
        state.drum909.wasFillBar = false;
        if (state.midiFollow) {
          state.midiBarStart = 0;
          d.midiDirty = true;
        }
        if (state.synthBeat) {
          state.synthFreeLastMs = performance.now();
          set909Playhead(0, 0);
        } else {
          set909Playhead(-1);
        }
      }
      renderAllUI();
      drawDeckWaveform(d);
      if (d.id === state.synthDeckId) drawDeckMidiStrip(d);
    }

    function toggleDeckPlay(d, forcePlay) {
      ensureAudioCtx();
      if (forcePlay !== false && d.isPlaying && (d.cueHoldPlaying || d.hcHoldSlot >= 0)) {
        // Latch preview if PLAY is pressed while holding CUE or a Hotcue
        d.cueHoldPlaying = false;
        d.hcHoldSlot = -1;
        renderAllUI();
        return;
      }
      if (d.isPlaying && forcePlay !== true) {
        d.currentSec = getDeckPlaybackSec(d);
        d.isPlaying = false;
        d.cueHoldPlaying = false;
        d.hcHoldSlot = -1;
        if (state.synthBeat && d.id === state.synthDeckId) {
          state.synthFreeBeatPos = Math.max(0, secToBeatPos(d, d.currentSec));
          state.synthFreeLastMs = performance.now();
        }
        stopDeckSourceNodes(d);
      } else {
        d.isPlaying = true;
        d.cueHoldPlaying = false;
        d.hcHoldSlot = -1;
        d.lastTriggeredCueKey = null;
        const other = decks[d.id === 'A' ? 'B' : 'A'];
        if (d.syncToMaster && state.quantEnabled && other && other.isPlaying && state.djMode) {
          // Quantize deck start cleanly onto the playing master deck's next beat/bar boundary in phase
          const mRate = getEffectiveRate(other);
          const mNow = getDeckClockNow(other);
          const mPos = getDeckPlaybackSec(other);
          const lookahead = 0.035;
          const aheadBeat = secToBeatPos(other, mPos + lookahead * mRate);
          const boundBeat = state.quantMode === 'BAR' ? Math.ceil(aheadBeat / 4) * 4 : Math.ceil(aheadBeat);
          const boundSec = beatPosToSec(other, boundBeat);
          const T = mNow + Math.max(0.025, (boundSec - mPos) / Math.max(0.1, mRate));
          const curBeatD = secToBeatPos(d, d.currentSec);
          const targetBeatPhase = ((boundBeat % 4) + 4) % 4;
          const nearestBarD = Math.max(0, Math.round(curBeatD / 4) * 4);
          const alignedStart = Math.min(d.durationSec, Math.max(0, beatPosToSec(d, nearestBarD + targetBeatPhase)));
          d.currentSec = alignedStart;
          d.playbackRate = getEffectiveRate(d);
          if (d.audioBuffer && state.audioCtx && d.dsp) {
            const ctxA = state.audioCtx;
            const created = createDeckSourceAt(d, ctxA, T, alignedStart, 0.004);
            d.sourceNode = created.src; d.sourceGain = created.fadeGain;
            d.playStartTime = T; d.playOffsetSec = created.startAt;
          } else {
            d.playStartTime = T; d.playOffsetSec = alignedStart;
          }
        } else {
          if (d.syncToMaster) d.currentSec = computeAlignedSecToMaster(d);
          if (d.audioBuffer) restartDeckAudio(d, d.currentSec);
          else { d.playOffsetSec = d.currentSec; d.playStartTime = performance.now() / 1000; }
        }
      }
      renderAllUI();
      drawDeckWaveform(d);
    }

    function renderDeckStaticCache(d, w, h, dpr) {
      if (d.bgCanvas.width !== Math.round(w * dpr) || d.bgCanvas.height !== Math.round(h * dpr)) {
        d.bgCanvas.width = Math.round(w * dpr); d.bgCanvas.height = Math.round(h * dpr);
      }
      d.bgCachedW = w; d.bgCachedH = h; d.bgCachedDpr = dpr; d.bgDirty = false;
      const bg = d.bgCtx;
      bg.save(); bg.setTransform(dpr, 0, 0, dpr, 0, 0); bg.clearRect(0, 0, w, h);

      const dur = Math.max(1, d.durationSec);
      const rulerH = state.djMode ? 19 : 25;
      const waveTop = rulerH + 4, waveH = h - waveTop - 4, midY = waveTop + waveH * 0.52;

      sortDeckCues(d);
      for (let i = 0; i < d.cues.length; i++) {
        const cue = d.cues[i], next = d.cues[i + 1];
        const x1 = (Math.max(0, beatPosToSec(d, (cue.bar || 0) * 4 + (cue.beat || 0))) / dur) * w;
        const x2 = Math.max(x1 + 2, ((next ? Math.min(dur, beatPosToSec(d, (next.bar || 0) * 4 + (next.beat || 0))) : dur) / dur) * w);
        const def = PHRASE_DEFS[cue.phrase] || PHRASE_DEFS.VERSE;
        bg.fillStyle = def.fill; bg.fillRect(x1, rulerH, x2 - x1, h - rulerH);
        if (i === d.selectedCueIndex && (!state.djMode || d.id === state.activeDeckId)) {
          bg.strokeStyle = def.color; bg.lineWidth = 1.6;
          bg.strokeRect(x1 + 0.8, rulerH + 0.8, x2 - x1 - 1.6, h - rulerH - 1.6);
        }
      }

      const sk = getSkin();
      const firstB = Math.floor(secToBeatPos(d, 0)), lastB = Math.ceil(secToBeatPos(d, dur));
      bg.font = state.djMode ? 'bold 9.5px monospace' : 'bold 11.5px monospace';
      for (let b = firstB; b <= lastB; b++) {
        if (b < 0) continue;
        const x = (beatPosToSec(d, b) / dur) * w;
        if (x < 0 || x > w) continue;
        const isBar = b % 4 === 0;
        if (!isBar && state.zoom < 2) continue;
        bg.strokeStyle = isBar ? sk.gridLine : sk.gridSub;
        bg.lineWidth = isBar ? 1.0 : 0.6;
        bg.beginPath(); bg.moveTo(x, rulerH); bg.lineTo(x, h); bg.stroke();
        if (isBar && (Math.floor(b / 4) % (state.zoom >= 2 ? 1 : 4) === 0)) {
          bg.fillStyle = sk.gridText;
          bg.fillText(String(Math.floor(b / 4) + 1).padStart(3, '0'), x + 3, state.djMode ? 12 : 15);
        }
      }

      if (d.spectral && d.spectral.bins > 0) {
        const { bins, low, mid, high } = d.spectral;
        const colW = Math.max(1.2, w / bins), half = waveH * 0.46;
        for (let i = 0; i < bins; i++) {
          const x = (i / bins) * w, lH = low[i] * half, mH = mid[i] * half * 0.85, hH = high[i] * half * 0.55;
          bg.fillStyle = sk.waveLow; bg.fillRect(x, midY - lH, colW, lH * 2);
          bg.fillStyle = d.id === 'B' ? sk.waveMidB : sk.waveMidA;
          bg.fillRect(x, midY - mH, colW, mH * 2);
          if (hH > 1.0) { bg.fillStyle = sk.waveHigh; bg.fillRect(x, midY - hH, colW, hH * 2); }
        }
      }

      for (let i = 0; i < d.cues.length; i++) {
        const cue = d.cues[i], x = (Math.max(0, beatPosToSec(d, (cue.bar || 0) * 4 + (cue.beat || 0))) / dur) * w;
        const def = PHRASE_DEFS[cue.phrase] || PHRASE_DEFS.VERSE;
        const isSel = i === d.selectedCueIndex && (!state.djMode || d.id === state.activeDeckId);
        bg.strokeStyle = def.color; bg.lineWidth = isSel ? 2.0 : 1.2;
        bg.beginPath(); bg.moveTo(x, 1); bg.lineTo(x, h); bg.stroke();
        const tag = `${cue.phrase} L${cue.intensity}`;
        bg.font = state.djMode ? 'bold 9.5px monospace' : 'bold 11px monospace';
        const tw = Math.max(48, bg.measureText(tag).width + 10);
        const th = state.djMode ? 15 : 19;
        bg.fillStyle = isSel ? def.color : sk.s11Bg;
        bg.fillRect(x, 1, tw, th); bg.strokeStyle = def.color; bg.lineWidth = 1.2; bg.strokeRect(x, 1, tw, th);
        bg.fillStyle = isSel ? '#050810' : def.color;
        bg.fillText(tag, x + 5, state.djMode ? 12 : 14);
        if (!state.djMode) {
          const next = d.cues[i + 1];
          const xEnd = next ? (Math.max(0, beatPosToSec(d, (next.bar || 0) * 4 + (next.beat || 0))) / dur) * w : w;
          const badges = [];
          if (cue.danceMode && cue.danceMode !== 'AUTO') badges.push(cue.danceMode);
          if (cue.sceneId) badges.push(cue.sceneId);
          if (cue.lightsMode) badges.push(`LGT:${cue.lightsMode}`);
          if (cue.laserMode) badges.push(`LSR:${cue.laserMode}`);
          if (cue.smokeMode) badges.push(`SMK:${cue.smokeMode}`);
          if (cue.cryoMode) badges.push(`CRY:${cue.cryoMode}`);
          if (typeof cue.cameos === 'boolean') badges.push(cue.cameos ? 'CAM:ON' : 'CAM:OFF');
          if (typeof cue.dancers === 'boolean') badges.push(cue.dancers ? 'DNC:ON' : 'EXIT');
          if (typeof cue.looseness === 'number') badges.push(`LS:${Math.round(cue.looseness * 100)}%`);
          if (cue.jncoMode && cue.jncoMode !== 'AUTO') badges.push(`JNCO:${cue.jncoMode}`);
          if (typeof cue.breakStep === 'number' && cue.breakStep > 0) badges.push(['1x', '1/2', '1/4', '1/8'][cue.breakStep] || 'BRK');
          if (badges.length > 0 && (xEnd - x) > 40) {
            bg.font = 'bold 8.5px monospace';
            let bx = x + 4;
            for (const bTxt of badges) {
              const bw = bg.measureText(bTxt).width + 7;
              if (bx + bw > xEnd - 3) break;
              bg.fillStyle = 'rgba(5, 8, 16, 0.85)'; bg.fillRect(bx, th + 4, bw, 13);
              bg.strokeStyle = def.color; bg.lineWidth = 0.8; bg.strokeRect(bx, th + 4, bw, 13);
              bg.fillStyle = '#f1f5f9'; bg.fillText(bTxt, bx + 3.5, th + 13);
              bx += bw + 3;
            }
          }
        }
      }

      const loop = getActiveLoopRangeSec(d);
      if (loop) {
        const lx1 = (loop.startSec / dur) * w, lx2 = Math.max(lx1 + 4, (loop.endSec / dur) * w);
        bg.fillStyle = sk.goldBg; bg.fillRect(lx1, rulerH, lx2 - lx1, h - rulerH);
        bg.strokeStyle = sk.gold; bg.lineWidth = 1.8; bg.setLineDash([4, 3]);
        bg.beginPath(); bg.moveTo(lx1, rulerH); bg.lineTo(lx1, h); bg.moveTo(lx2, rulerH); bg.lineTo(lx2, h); bg.stroke();
        bg.setLineDash([]); bg.fillStyle = sk.gold; bg.fillRect(lx1, rulerH, lx2 - lx1, 3);
      }
      bg.restore();
    }

    function midiNoteLabel(semitoneOffset) {
      const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
      const midi = Math.max(0, 33 + (state.synth303.rootOffset || 0) + semitoneOffset);
      return `${names[midi % 12]}${Math.floor(midi / 12) - 1}`;
    }

    function renderDeckMidiCache(d, w, h, dpr) {
      if (d.midiCanvas.width !== Math.round(w * dpr) || d.midiCanvas.height !== Math.round(h * dpr)) {
        d.midiCanvas.width = Math.round(w * dpr); d.midiCanvas.height = Math.round(h * dpr);
      }
      d.midiCachedW = w; d.midiCachedH = h; d.midiCachedDpr = dpr; d.midiDirty = false;
      const mc = d.midiCtx;
      if (!mc) return;
      mc.save(); mc.setTransform(dpr, 0, 0, dpr, 0, 0); mc.clearRect(0, 0, w, h);

      const sk = getSkin();
      const colMain = d.id === 'B' ? sk.accentBSoft : sk.accentA;
      const barStart = Math.max(0, state.midiBarStart || 0);
      const headerH = 16;
      const rollTop = headerH + 2;
      const rollH = Math.max(30, h - rollTop - 6);
      const colW = w / 64; // 4 bars * 16 steps = 64 crisp columns
      const barW = w / 4;

      // Top bar strip background
      mc.fillStyle = 'rgba(255, 255, 255, 0.05)';
      mc.fillRect(0, 0, w, headerH);

      // Horizontal octave / acid pitch guides
      const yForPitch = (n) => (h - 7) - (Math.max(0, Math.min(24, n)) / 24) * (rollH - 6);
      for (const nRef of [0, 7, 12, 19, 24]) {
        const gy = Math.round(yForPitch(nRef)) + 0.5;
        mc.strokeStyle = (nRef % 12 === 0) ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.05)';
        mc.lineWidth = 1;
        mc.beginPath(); mc.moveTo(0, gy); mc.lineTo(w, gy); mc.stroke();
      }

      for (let b = 0; b < 4; b++) {
        const barIdx = barStart + b;
        const bx = b * barW;
        if (b % 2 === 1) {
          mc.fillStyle = 'rgba(255, 255, 255, 0.025)';
          mc.fillRect(bx, headerH, barW, h - headerH);
        }

        const cue = findCueAtBeat(d, barIdx, 0);
        const def = cue ? (PHRASE_DEFS[cue.phrase] || PHRASE_DEFS.VERSE) : PHRASE_DEFS.VERSE;
        mc.save();
        mc.globalAlpha = 0.28; mc.fillStyle = def.fill;
        mc.fillRect(bx, 0, barW, headerH);
        mc.restore();

        const clip = d.midiClips && d.midiClips[barIdx];
        const isCustom = Boolean(clip && clip.steps);
        const isMuted = Boolean(clip && clip.muted);

        // Bar border + top highlight on customized clips
        mc.strokeStyle = isCustom ? colMain : 'rgba(255, 255, 255, 0.22)';
        mc.lineWidth = isCustom ? 1.4 : 1.0;
        mc.beginPath(); mc.moveTo(bx, 0); mc.lineTo(bx, h); mc.stroke();
        if (isCustom && !isMuted) {
          mc.fillStyle = colMain;
          mc.fillRect(bx, 0, barW, 2);
        }

        // Bar header label
        mc.font = 'bold 9px monospace';
        mc.fillStyle = isMuted ? '#ff7b7b' : (isCustom ? colMain : '#d8e4f5');
        const barTag = `B${String(barIdx + 1).padStart(3, '0')}${cue ? ' ' + cue.phrase.slice(0, 4) : ''}${isMuted ? ' MUTE' : (isCustom ? ' ★' : '')}`;
        mc.fillText(barTag, bx + 5, 11.5);

        if (isMuted) {
          mc.fillStyle = 'rgba(255, 55, 55, 0.14)';
          mc.fillRect(bx, headerH, barW, h - headerH);
          continue;
        }

        const steps = isCustom ? clip.steps : active303Steps;
        for (let s = 0; s < 16; s++) {
          const sx = bx + s * colW;
          if (s > 0) {
            const isBeat = s % 4 === 0;
            mc.strokeStyle = isBeat ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)';
            mc.lineWidth = isBeat ? 0.9 : 0.6;
            mc.beginPath(); mc.moveTo(sx, headerH); mc.lineTo(sx, h); mc.stroke();
          }

          const st = steps[s];
          if (!st || st.n < 0) continue;
          const ny = yForPitch(st.n);
          const isTall = h >= 145;
          const nh = st.acc ? (isTall ? 11 : 7.5) : (isTall ? 8.5 : 6);
          const nw = Math.max(4, colW - 1.6);

          mc.save();
          mc.globalAlpha = isCustom ? 0.98 : 0.62;
          mc.fillStyle = st.acc ? '#ffbe2e' : colMain;
          mc.fillRect(sx + 0.8, ny - nh * 0.5, nw, nh);
          mc.strokeStyle = st.acc ? '#fff0b8' : 'rgba(255,255,255,0.42)';
          mc.lineWidth = 0.8;
          mc.strokeRect(sx + 0.8, ny - nh * 0.5, nw, nh);

          if (st.sld) {
            const nxt = steps[(s + 1) % 16];
            const ny2 = (nxt && nxt.n >= 0) ? yForPitch(nxt.n) : ny;
            mc.strokeStyle = st.acc ? '#ffe28a' : '#ffffff';
            mc.lineWidth = 1.4;
            mc.beginPath();
            mc.moveTo(sx + nw * 0.8, ny);
            mc.lineTo(sx + colW + colW * 0.2, ny2);
            mc.stroke();
          }
          mc.restore();
        }
      }

      // Left-margin octave pitch reference labels
      mc.font = 'bold 8px monospace';
      mc.fillStyle = 'rgba(210, 224, 245, 0.55)';
      mc.fillText(midiNoteLabel(24), 3, Math.round(yForPitch(24)) + 7);
      mc.fillText(midiNoteLabel(12), 3, Math.round(yForPitch(12)) - 2);
      mc.fillText(midiNoteLabel(0), 3, Math.round(yForPitch(0)) - 2);

      // Cutoff Automation Envelope curve (live knob reference dashed line drawn in overlay)
      const yForCut = (cv) => (h - 6) - Math.max(0.02, Math.min(1, cv)) * (rollH - 4);
      mc.save();

      const envPts = [];
      for (let b = 0; b < 4; b++) {
        const barIdx = barStart + b;
        const arr = d.midiCutEnv && d.midiCutEnv[barIdx];
        if (!arr) continue;
        for (let s = 0; s < 16; s++) {
          if (typeof arr[s] !== 'number') continue;
          const cx = (b * 16 + s + 0.5) * colW;
          const cy = yForCut(arr[s]);
          envPts.push({ x: cx, y: cy, g: b * 16 + s });
        }
      }
      if (envPts.length > 0) {
        mc.strokeStyle = '#ff6238';
        mc.lineWidth = 2;
        mc.beginPath();
        for (let i = 0; i < envPts.length; i++) {
          const p = envPts[i];
          if (i === 0 || (p.g - envPts[i - 1].g) > 2) {
            if (i > 0) mc.stroke();
            mc.beginPath(); mc.moveTo(p.x, p.y);
          } else {
            mc.lineTo(p.x, p.y);
          }
        }
        mc.stroke();
        mc.fillStyle = '#ffae42';
        for (const p of envPts) mc.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
      mc.restore();
      mc.restore();
    }

    function drawDeckMidiStrip(d) {
      if (!state.isOpen || !state.midiStripOpen) return;
      const targetDeck = decks[state.synthDeckId] || decks.A;
      if (d && d !== targetDeck) return;
      const td = targetDeck;
      const mCvs = $mr('m303-canvas'), mWrap = $mr('m303-wrap');
      if (!mCvs || !mWrap) return;

      const beatPos = getSynthActiveBeatPos(td);
      const curBar = Math.floor(beatPos / 4);
      if (state.midiFollow && !state._midiPainting) {
        const winStart = Math.floor(curBar / 4) * 4;
        if (winStart !== state.midiBarStart) {
          state.midiBarStart = winStart;
          td.midiDirty = true;
          const winEl = $mr('m303-win');
          if (winEl) winEl.textContent = `BAR ${String(winStart + 1).padStart(3, '0')}–${String(winStart + 4).padStart(3, '0')}`;
        }
      }

      const mCtx = mCvs.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, mWrap.clientWidth || 552);
      const h = mWrap.clientHeight || 104;
      if (mCvs.width !== Math.round(w * dpr) || mCvs.height !== Math.round(h * dpr)) {
        mCvs.width = Math.round(w * dpr); mCvs.height = Math.round(h * dpr);
        td.midiDirty = true;
      }
      if (td.midiDirty || td.midiCachedW !== w || td.midiCachedH !== h || td.midiCachedDpr !== dpr) {
        renderDeckMidiCache(td, w, h, dpr);
      }

      mCtx.save(); mCtx.setTransform(dpr, 0, 0, dpr, 0, 0); mCtx.clearRect(0, 0, w, h);
      mCtx.drawImage(td.midiCanvas, 0, 0, w, h);

      // Live dashed horizontal CUT knob indicator (updates smoothly with Twist Automation!)
      const rollH = Math.max(30, h - 24);
      const liveCutY = (h - 6) - Math.max(0.02, Math.min(1, state.synth303.cutoff)) * (rollH - 4);
      mCtx.strokeStyle = state.synth303.twistIdx > 0 ? 'rgba(255, 158, 64, 0.62)' : 'rgba(255, 110, 64, 0.36)';
      mCtx.lineWidth = 1; mCtx.setLineDash([5, 4]);
      mCtx.beginPath(); mCtx.moveTo(0, liveCutY); mCtx.lineTo(w, liveCutY); mCtx.stroke();
      mCtx.setLineDash([]);

      const relBeat = beatPos - state.midiBarStart * 4;
      if (relBeat >= 0 && relBeat < 16) {
        const colW = w / 64;
        const stepInWin = Math.floor(relBeat * 4);
        const px = (relBeat / 16) * w;
        mCtx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        mCtx.fillRect(stepInWin * colW, 0, colW, h);
        mCtx.strokeStyle = '#ffffff'; mCtx.lineWidth = 1.6;
        mCtx.beginPath(); mCtx.moveTo(px, 0); mCtx.lineTo(px, h); mCtx.stroke();
      }
      mCtx.restore();
    }

    function renderDeckOverviewCache(d, w, h, dpr) {
      if (d.ovCanvas.width !== Math.round(w * dpr) || d.ovCanvas.height !== Math.round(h * dpr)) {
        d.ovCanvas.width = Math.round(w * dpr); d.ovCanvas.height = Math.round(h * dpr);
      }
      d.ovCachedW = w; d.ovCachedH = h; d.ovCachedDpr = dpr; d.ovDirty = false;
      const oc = d.ovCtx;
      if (!oc) return;
      oc.save(); oc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.clearRect(0, 0, w, h);

      const sk = getSkin();
      const dur = Math.max(1, d.durationSec);
      const waveH = h - 7, midY = waveH * 0.52;

      sortDeckCues(d);
      oc.font = 'bold 8px monospace';
      for (let i = 0; i < d.cues.length; i++) {
        const cue = d.cues[i], next = d.cues[i + 1];
        const x1 = (Math.max(0, beatPosToSec(d, (cue.bar || 0) * 4 + (cue.beat || 0))) / dur) * w;
        const x2 = Math.max(x1 + 2, ((next ? Math.min(dur, beatPosToSec(d, (next.bar || 0) * 4 + (next.beat || 0))) : dur) / dur) * w);
        const def = PHRASE_DEFS[cue.phrase] || PHRASE_DEFS.VERSE;
        oc.fillStyle = def.fill; oc.fillRect(x1, 0, x2 - x1, waveH);
        oc.fillStyle = def.color; oc.fillRect(x1, h - 6, x2 - x1, 6);
        if (x2 - x1 >= 34) {
          oc.fillStyle = '#050810';
          oc.fillText(cue.phrase, x1 + 3, h - 0.5);
        }
      }

      if (d.spectral && d.spectral.bins > 0) {
        const { bins, low, mid, high } = d.spectral;
        const colW = Math.max(1.0, w / bins), half = waveH * 0.44;
        const colMid = d.id === 'B' ? sk.waveMidB : sk.waveMidA;
        for (let i = 0; i < bins; i++) {
          const x = (i / bins) * w;
          const lH = (low[i] || 0) * half, mH = (mid[i] || 0) * half * 0.85, hH = (high[i] || 0) * half * 0.6;
          oc.fillStyle = sk.waveLow; oc.fillRect(x, midY - lH, colW, lH * 2);
          oc.fillStyle = colMid; oc.fillRect(x, midY - mH, colW, mH * 2);
          if (hH > 0.7) { oc.fillStyle = sk.waveHigh; oc.fillRect(x, midY - hH, colW, hH * 2); }
        }
      }
      oc.restore();
    }

    function drawDeckOverview(d, playSec) {
      if (!state.isOpen || !state.djMode) return;
      const ovWrap = $d(`cl-ov-wrap-${d.id}`), ovCvs = $d(`cl-ov-canvas-${d.id}`);
      if (!ovWrap || !ovCvs) return;
      const w = Math.max(180, ovWrap.clientWidth || 380), h = Math.max(20, ovWrap.clientHeight || 27);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (ovCvs.width !== Math.round(w * dpr) || ovCvs.height !== Math.round(h * dpr)) {
        ovCvs.width = Math.round(w * dpr); ovCvs.height = Math.round(h * dpr);
        d.ovDirty = true;
      }
      if (d.ovDirty || d.ovCachedW !== w || d.ovCachedH !== h || d.ovCachedDpr !== dpr) {
        renderDeckOverviewCache(d, w, h, dpr);
      }
      const sk = getSkin();
      const dur = Math.max(1, d.durationSec);
      const oCtx = ovCvs.getContext('2d');
      oCtx.save(); oCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      oCtx.clearRect(0, 0, w, h);
      oCtx.drawImage(d.ovCanvas, 0, 0, w, h);

      const loop = getActiveLoopRangeSec(d);
      if (loop) {
        const lx1 = (loop.startSec / dur) * w, lx2 = Math.max(lx1 + 3, (loop.endSec / dur) * w);
        oCtx.fillStyle = sk.goldBg; oCtx.fillRect(lx1, 0, lx2 - lx1, h - 6);
        oCtx.fillStyle = sk.gold; oCtx.fillRect(lx1, 0, lx2 - lx1, 2);
      }
      // Overview Main CUE + Hotcue dots
      if (d.mainCueSec > 0.01) {
        const mcx = Math.max(1, Math.min(w - 1, (d.mainCueSec / dur) * w));
        oCtx.fillStyle = '#ff9c2a';
        oCtx.fillRect(mcx - 1, 0, 2, h - 6);
      }
      if (Array.isArray(d.hotcues)) {
        for (let hi = 0; hi < 8; hi++) {
          const hc = d.hotcues[hi];
          if (!hc) continue;
          const hx = Math.max(1, Math.min(w - 1, (hc.sec / dur) * w));
          oCtx.fillStyle = hc.type === 'loop' ? sk.gold : (hc.type === 'grid' ? '#22e58a' : (d.id === 'B' ? sk.accentBSoft : sk.accentA));
          oCtx.fillRect(hx - 1.5, 1, 3, 5);
        }
      }

      const barSec = (4 * 60) / Math.max(40, d.bpm);
      const winSec = (d.zoomBars || 8) * barSec;
      const phFrac = state.playheadRatio || 0.5;
      const wx1 = Math.max(0, ((playSec - winSec * phFrac) / dur) * w);
      const wx2 = Math.min(w, ((playSec + winSec * (1 - phFrac)) / dur) * w);
      oCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      oCtx.lineWidth = 1;
      oCtx.strokeRect(wx1 + 0.5, 0.5, Math.max(4, wx2 - wx1), h - 7);

      const px = Math.max(0, Math.min(w, (playSec / dur) * w));
      oCtx.strokeStyle = sk.playhead; oCtx.lineWidth = 1.8;
      oCtx.beginPath(); oCtx.moveTo(px, 0); oCtx.lineTo(px, h); oCtx.stroke();
      oCtx.fillStyle = d.id === 'B' ? sk.accentB : sk.accentA;
      oCtx.beginPath(); oCtx.moveTo(px - 3.5, 0); oCtx.lineTo(px + 3.5, 0); oCtx.lineTo(px, 5); oCtx.closePath(); oCtx.fill();
      oCtx.restore();
    }

    function drawDjMainWaveform(d, wCtx, viewW, h, playSec, sk) {
      const dur = Math.max(1, d.durationSec);
      const spb = 60.0 / Math.max(40, d.bpm);
      const barSec = 4 * spb;
      const zoomBars = d.zoomBars || 8;
      const windowSec = zoomBars * barSec;
      const phRatio = state.playheadRatio || 0.5;
      const centerX = viewW * phRatio;
      const tStart = playSec - windowSec * phRatio;
      const tEnd = playSec + windowSec * (1 - phRatio);
      const pxPerSec = viewW / windowSec;
      const secToX = (sec) => (sec - tStart) * pxPerSec;

      const rulerH = 20;
      const waveTop = rulerH + 4;
      const waveH = Math.max(40, h - waveTop - 6);
      const midY = waveTop + waveH * 0.52;

      // Subtle ruler bar backing
      wCtx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      wCtx.fillRect(0, 0, viewW, rulerH);

      // Phrase sections intersecting window
      sortDeckCues(d);
      wCtx.font = 'bold 9.5px monospace';
      for (let i = 0; i < d.cues.length; i++) {
        const cue = d.cues[i], next = d.cues[i + 1];
        const sSec = Math.max(0, beatPosToSec(d, (cue.bar || 0) * 4 + (cue.beat || 0)));
        const eSec = next ? Math.min(dur, beatPosToSec(d, (next.bar || 0) * 4 + (next.beat || 0))) : dur;
        if (eSec < tStart || sSec > tEnd) continue;
        const x1 = Math.max(0, secToX(sSec)), x2 = Math.min(viewW, secToX(eSec));
        const def = PHRASE_DEFS[cue.phrase] || PHRASE_DEFS.VERSE;
        wCtx.fillStyle = def.fill;
        wCtx.fillRect(x1, rulerH, Math.max(1, x2 - x1), h - rulerH);
        const tag = `${cue.phrase} L${cue.intensity}`;
        const labelX = Math.max(x1 + 4, 6);
        if (labelX + 52 < x2) {
          const tw = wCtx.measureText(tag).width + 8;
          wCtx.fillStyle = sk.s11Bg; wCtx.fillRect(labelX - 2, 2, tw, 15);
          wCtx.strokeStyle = def.color; wCtx.lineWidth = 1; wCtx.strokeRect(labelX - 2, 2, tw, 15);
          wCtx.fillStyle = def.color;
          wCtx.fillText(tag, labelX + 2, 13);
        }
      }

      // Active Loop shaded region
      const loop = getActiveLoopRangeSec(d);
      if (loop && loop.endSec >= tStart && loop.startSec <= tEnd) {
        const lx1 = Math.max(0, secToX(loop.startSec)), lx2 = Math.min(viewW, secToX(loop.endSec));
        wCtx.fillStyle = sk.goldBg; wCtx.fillRect(lx1, rulerH, Math.max(2, lx2 - lx1), h - rulerH);
        wCtx.strokeStyle = sk.gold; wCtx.lineWidth = 1.6; wCtx.setLineDash([4, 3]);
        wCtx.beginPath(); wCtx.moveTo(secToX(loop.startSec), rulerH); wCtx.lineTo(secToX(loop.startSec), h);
        wCtx.moveTo(secToX(loop.endSec), rulerH); wCtx.lineTo(secToX(loop.endSec), h); wCtx.stroke();
        wCtx.setLineDash([]);
        wCtx.fillStyle = sk.gold; wCtx.fillRect(lx1, rulerH, Math.max(2, lx2 - lx1), 2.5);
      }

      // Beatgrid vertical lines from track beatOriginSec + bpm
      const firstBeat = Math.floor(secToBeatPos(d, Math.max(0, tStart)));
      const lastBeat = Math.ceil(secToBeatPos(d, Math.min(dur, tEnd)));
      const showBeats = zoomBars <= 16;
      const barStep = zoomBars >= 32 ? 4 : (zoomBars >= 16 ? 2 : 1);
      wCtx.font = 'bold 10px monospace';
      for (let b = firstBeat; b <= lastBeat; b++) {
        if (b < 0) continue;
        const btSec = beatPosToSec(d, b);
        if (btSec < 0 || btSec > dur) continue;
        const gx = Math.round(secToX(btSec)) + 0.5;
        if (gx < 0 || gx > viewW) continue;
        const isBar = b % 4 === 0;
        const barNum = Math.floor(b / 4);
        const isPhrase = isBar && (barNum % 4 === 0);
        if (!isBar && !showBeats) continue;
        wCtx.strokeStyle = isPhrase ? (d.id === 'B' ? sk.accentBSoft : sk.accentA) : (isBar ? sk.gridLine : sk.gridSub);
        wCtx.lineWidth = isPhrase ? 1.4 : (isBar ? 1.0 : 0.7);
        if (isPhrase) wCtx.globalAlpha = 0.65;
        wCtx.beginPath(); wCtx.moveTo(gx, rulerH); wCtx.lineTo(gx, h); wCtx.stroke();
        wCtx.globalAlpha = 1.0;
        if (isBar && (barNum % barStep === 0)) {
          wCtx.fillStyle = isPhrase ? sk.gold : sk.gridText;
          wCtx.fillText(String(barNum + 1), gx + 3, 13);
        }
      }

      // Zero-crossing horizontal hairline
      wCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      wCtx.lineWidth = 1;
      wCtx.beginPath(); wCtx.moveTo(0, midY); wCtx.lineTo(viewW, midY); wCtx.stroke();

      // Multi-Resolution 3-Band Peak Pyramid Waveform
      const lvl = pickPyramidLevel(d.spectral, windowSec, viewW);
      if (lvl && lvl.bins > 0) {
        const { bins, low, mid, high } = lvl;
        const half = waveH * 0.46;
        const colMid = d.id === 'B' ? sk.waveMidB : sk.waveMidA;
        const stepPx = viewW > 900 ? 1.5 : 1;
        const barW = stepPx > 1 ? 1.6 : 1.1;
        for (let px = 0; px < viewW; px += stepPx) {
          const s0 = tStart + (px / viewW) * windowSec;
          const s1 = tStart + ((px + stepPx) / viewW) * windowSec;
          if (s1 < 0 || s0 > dur) continue;
          const b0 = Math.max(0, Math.min(bins - 1, Math.floor((Math.max(0, s0) / dur) * bins)));
          const b1 = Math.max(b0, Math.min(bins - 1, Math.floor((Math.min(dur, s1) / dur) * bins)));
          let lMax = 0, mMax = 0, hMax = 0;
          for (let bi = b0; bi <= b1; bi++) {
            if (low[bi] > lMax) lMax = low[bi];
            if (mid[bi] > mMax) mMax = mid[bi];
            if (high[bi] > hMax) hMax = high[bi];
          }
          const lH = lMax * half, mH = mMax * half * 0.86, hH = hMax * half * 0.56;
          if (lH > 0.6) { wCtx.fillStyle = sk.waveLow; wCtx.fillRect(px, midY - lH, barW, lH * 2); }
          if (mH > 0.6) { wCtx.fillStyle = colMid; wCtx.fillRect(px, midY - mH, barW, mH * 2); }
          if (hH > 0.8) { wCtx.fillStyle = sk.waveHigh; wCtx.fillRect(px, midY - hH, barW, hH * 2); }
        }
      }

      // Cue markers inside window
      for (let i = 0; i < d.cues.length; i++) {
        const cue = d.cues[i], cxSec = beatPosToSec(d, (cue.bar || 0) * 4 + (cue.beat || 0));
        if (cxSec < tStart || cxSec > tEnd) continue;
        const cx = secToX(cxSec), def = PHRASE_DEFS[cue.phrase] || PHRASE_DEFS.VERSE;
        wCtx.strokeStyle = def.color; wCtx.lineWidth = i === d.selectedCueIndex ? 2.2 : 1.3;
        wCtx.beginPath(); wCtx.moveTo(cx, rulerH); wCtx.lineTo(cx, h); wCtx.stroke();
      }
      // Traktor Main CUE marker (amber triangle at top)
      if (typeof d.mainCueSec === 'number' && d.mainCueSec >= tStart && d.mainCueSec <= tEnd) {
        const mcx = secToX(d.mainCueSec);
        wCtx.strokeStyle = '#ff9c2a'; wCtx.lineWidth = 1.6;
        wCtx.beginPath(); wCtx.moveTo(mcx, rulerH); wCtx.lineTo(mcx, h); wCtx.stroke();
        wCtx.fillStyle = '#ff9c2a';
        wCtx.beginPath(); wCtx.moveTo(mcx - 5, rulerH); wCtx.lineTo(mcx + 5, rulerH); wCtx.lineTo(mcx, rulerH + 7); wCtx.closePath(); wCtx.fill();
      }
      // Hotcue numbered flags (1–8)
      if (Array.isArray(d.hotcues)) {
        wCtx.font = 'bold 9.5px monospace';
        for (let hi = 0; hi < 8; hi++) {
          const hc = d.hotcues[hi];
          if (!hc || hc.sec < tStart || hc.sec > tEnd) continue;
          const hx = secToX(hc.sec);
          const hcCol = hc.type === 'loop' ? sk.gold : (hc.type === 'grid' ? '#22e58a' : (d.id === 'B' ? sk.accentBSoft : sk.accentA));
          wCtx.strokeStyle = hcCol; wCtx.lineWidth = 1.6;
          wCtx.beginPath(); wCtx.moveTo(hx, rulerH); wCtx.lineTo(hx, h); wCtx.stroke();
          wCtx.fillStyle = hcCol;
          wCtx.fillRect(hx - 1, h - 16, 13, 13);
          wCtx.fillStyle = '#050810';
          wCtx.fillText(String(hi + 1), hx + 2.5, h - 6);
        }
      }

      // Crisp Fixed Center Playhead + top/bottom triangles
      wCtx.strokeStyle = sk.playhead; wCtx.lineWidth = 2;
      wCtx.beginPath(); wCtx.moveTo(centerX, 0); wCtx.lineTo(centerX, h); wCtx.stroke();
      const headAcc = d.id === 'B' ? sk.accentB : sk.accentA;
      wCtx.fillStyle = headAcc;
      wCtx.beginPath(); wCtx.moveTo(centerX - 5, 0); wCtx.lineTo(centerX + 5, 0); wCtx.lineTo(centerX, 7); wCtx.closePath(); wCtx.fill();
      wCtx.beginPath(); wCtx.moveTo(centerX - 4, h); wCtx.lineTo(centerX + 4, h); wCtx.lineTo(centerX, h - 5); wCtx.closePath(); wCtx.fill();
      if (d.gridLocked) {
        wCtx.fillStyle = sk.gold; wCtx.font = 'bold 9px monospace';
        wCtx.fillText('LOCKED', Math.max(8, viewW - 44), 13);
      }
    }

    let s11Dirty = true;
    function drawDeckWaveform(d) {
      s11Dirty = true;
      if (!state.isOpen) return;
      if (!state.djMode && d.id === 'B') return;
      const sk = getSkin();
      const wrap = $d(`cl-wrap-${d.id}`), cvs = $d(`cl-canvas-${d.id}`), wCtx = cvs.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewW = Math.max(240, wrap.clientWidth || 520);
      const h = wrap.clientHeight || (state.djMode ? 160 : 112);
      const playSec = getDeckPlaybackSec(d);

      if (state.djMode) {
        if (cvs.width !== Math.round(viewW * dpr) || cvs.height !== Math.round(h * dpr)) {
          cvs.width = Math.round(viewW * dpr); cvs.height = Math.round(h * dpr);
          cvs.style.width = `${viewW}px`; cvs.style.height = `${h}px`;
        }
        wCtx.save(); wCtx.setTransform(dpr, 0, 0, dpr, 0, 0); wCtx.clearRect(0, 0, viewW, h);
        drawDjMainWaveform(d, wCtx, viewW, h, playSec, sk);
        wCtx.restore();
        drawDeckOverview(d, playSec);
      } else {
        const w = Math.round(viewW * state.zoom);
        if (cvs.width !== Math.round(w * dpr) || cvs.height !== Math.round(h * dpr)) {
          cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
          cvs.style.width = `${w}px`; cvs.style.height = `${h}px`;
          d.bgDirty = true;
        }
        if (d.bgDirty || d.bgCachedW !== w || d.bgCachedH !== h || d.bgCachedDpr !== dpr) renderDeckStaticCache(d, w, h, dpr);
        const dur = Math.max(1, d.durationSec);
        wCtx.save(); wCtx.setTransform(dpr, 0, 0, dpr, 0, 0); wCtx.clearRect(0, 0, w, h);
        wCtx.drawImage(d.bgCanvas, 0, 0, w, h);

        const px = (playSec / dur) * w;
        wCtx.strokeStyle = sk.playhead; wCtx.lineWidth = 2;
        wCtx.beginPath(); wCtx.moveTo(px, 0); wCtx.lineTo(px, h); wCtx.stroke();
        wCtx.fillStyle = d.id === 'B' ? sk.accentB : sk.accentA;
        wCtx.beginPath(); wCtx.moveTo(px - 4, 0); wCtx.lineTo(px + 4, 0); wCtx.lineTo(px, 6); wCtx.closePath(); wCtx.fill();
        wCtx.restore();
      }

      drawDeckMidiStrip(d);

      const curB = Math.max(0, secToBeatPos(d, playSec));
      const lbl = `BAR ${String(Math.floor(curB / 4) + 1).padStart(3, '0')}.${(Math.floor(curB) % 4) + 1}`;
      if (lbl !== d.lastBarLabel) { d.lastBarLabel = lbl; $d(`cl-bar-${d.id}`).textContent = lbl; }
      const timeEl = $d(`cl-time-${d.id}`);
      if (timeEl && state.djMode) {
        const remSec = Math.max(0, d.durationSec - playSec);
        const pitchPct = ((getEffectiveRate(d) - 1) * 100);
        const pSign = pitchPct >= -0.05 ? '+' : '';
        timeEl.textContent = `${formatDeckClockSec(playSec)} / -${formatDeckClockSec(remSec)}  ${pSign}${pitchPct.toFixed(1)}%`;
      }
      if (state.djMode) updateDeckVu(d, playSec);
    }

    function drawS11VerticalScreen() {
      if (!state.isOpen || !state.djMode) return;
      s11Dirty = false;
      const sk = getSkin();
      const w = 184, h = 224;
      screenCtx.clearRect(0, 0, w, h);
      screenCtx.fillStyle = sk.s11Bg;
      screenCtx.fillRect(0, 0, w, h);

      // Top BPM telemetry header inside the S11 screen
      screenCtx.fillStyle = sk.s11Header;
      screenCtx.fillRect(0, 0, w, 28);
      screenCtx.font = 'bold 13.5px monospace';
      screenCtx.fillStyle = sk.accentA;
      screenCtx.fillText(`${decks.A.bpm.toFixed(0)}`, 12, 19);
      screenCtx.fillStyle = sk.accentBSoft;
      screenCtx.fillText(`${decks.B.bpm.toFixed(0)}`, 138, 19);
      screenCtx.fillStyle = sk.gold;
      screenCtx.font = 'bold 11px monospace';
      screenCtx.fillText(decks.A.syncToMaster || decks.B.syncToMaster ? 'SYNC' : 'FREE', 76, 18);

      // Dual parallel vertical beat-grid waveforms (Deck A Left | Deck B Right)
      const viewSec = 6.0; // 6-second vertical zoom window around center playline
      const midY = 124;
      const drawVertDeck = (d, centerX, colMid) => {
        const playSec = getDeckPlaybackSec(d);
        const dur = Math.max(1, d.durationSec);
        for (let y = 32; y < h - 6; y += 3) {
          const sampleSec = playSec + ((midY - y) / (h - 36)) * viewSec;
          if (sampleSec < 0 || sampleSec > dur) continue;
          const idx = Math.min(d.spectral.bins - 1, Math.max(0, Math.floor((sampleSec / dur) * d.spectral.bins)));
          const amp = Math.max(d.spectral.low[idx] || 0, d.spectral.mid[idx] || 0);
          const halfW = 3 + amp * 31;
          screenCtx.fillStyle = d.bassKill ? 'rgba(130, 150, 180, 0.38)' : sk.waveLow;
          screenCtx.fillRect(centerX - halfW, y, halfW * 2, 2);
          screenCtx.fillStyle = colMid;
          screenCtx.fillRect(centerX - halfW * 0.65, y, halfW * 1.3, 2);
        }
        // Beat grid ticks
        const spb = 60.0 / d.bpm;
        const firstBeat = Math.floor((playSec - viewSec * 0.6 - d.beatOriginSec) / spb);
        const lastBeat = Math.ceil((playSec + viewSec * 0.6 - d.beatOriginSec) / spb);
        for (let b = firstBeat; b <= lastBeat; b++) {
          const btSec = d.beatOriginSec + b * spb;
          const y = midY - ((btSec - playSec) / viewSec) * (h - 36);
          if (y < 32 || y >= h - 4) continue;
          const isBar = b % 4 === 0;
          screenCtx.strokeStyle = isBar ? sk.gold : sk.gridLine;
          screenCtx.lineWidth = isBar ? 1.8 : 1.0;
          screenCtx.beginPath(); screenCtx.moveTo(centerX - 38, y); screenCtx.lineTo(centerX + 38, y); screenCtx.stroke();
        }
      };

      drawVertDeck(decks.A, 46, sk.waveMidA);
      drawVertDeck(decks.B, 138, sk.waveMidB);

      // Center splitter & crisp center playhead line
      screenCtx.strokeStyle = sk.gridSub;
      screenCtx.lineWidth = 1;
      screenCtx.beginPath(); screenCtx.moveTo(92, 32); screenCtx.lineTo(92, h); screenCtx.stroke();
      screenCtx.strokeStyle = sk.playhead;
      screenCtx.lineWidth = 2.2;
      screenCtx.beginPath(); screenCtx.moveTo(0, midY); screenCtx.lineTo(w, midY); screenCtx.stroke();
      drawPhaseMeter();
    }

    function drawPhaseMeter() {
      if (!phaseCtx || !state.isOpen || !state.djMode) return;
      const sk = getSkin();
      const w = phaseCvs.width || 204, h = phaseCvs.height || 14;
      const secA = getDeckPlaybackSec(decks.A), secB = getDeckPlaybackSec(decks.B);
      const beatA = secToBeatPos(decks.A, secA), beatB = secToBeatPos(decks.B, secB);
      let diffBeats = ((beatB % 1) - (beatA % 1));
      if (diffBeats > 0.5) diffBeats -= 1;
      if (diffBeats < -0.5) diffBeats += 1;
      const refBpm = Math.max(40, decks.A.syncToMaster ? getMasterBpm() : decks.A.bpm);
      const diffMs = diffBeats * (60000 / refBpm);
      const inPhase = Math.abs(diffBeats) < 0.04;

      phaseCtx.clearRect(0, 0, w, h);
      phaseCtx.fillStyle = sk.s11Bg;
      phaseCtx.fillRect(0, 0, w, h);

      const midX = w * 0.5;
      phaseCtx.strokeStyle = 'rgba(255,255,255,0.22)';
      phaseCtx.lineWidth = 1;
      for (let t = -4; t <= 4; t++) {
        const tx = midX + (t / 4) * (w * 0.44);
        phaseCtx.beginPath(); phaseCtx.moveTo(tx, t === 0 ? 1 : 4); phaseCtx.lineTo(tx, h - 1); phaseCtx.stroke();
      }
      const barW = Math.max(4, Math.abs(diffBeats * 2) * (w * 0.42));
      const barX = diffBeats >= 0 ? midX : Math.max(2, midX - barW);
      phaseCtx.fillStyle = inPhase ? '#22e58a' : (diffBeats < 0 ? sk.accentA : sk.accentBSoft);
      phaseCtx.fillRect(inPhase ? midX - 4 : barX, 3, inPhase ? 8 : barW, h - 6);

      phaseCtx.fillStyle = '#ffffff';
      phaseCtx.fillRect(midX - 0.5, 1, 1, h - 2);
      phaseCtx.font = 'bold 8.5px monospace';
      phaseCtx.fillStyle = sk.accentA; phaseCtx.fillText('A', 3, 10.5);
      phaseCtx.fillStyle = sk.accentBSoft; phaseCtx.fillText('B', w - 9, 10.5);
      const msTxt = `${diffMs >= 0 ? '+' : ''}${diffMs.toFixed(0)}ms`;
      phaseCtx.fillStyle = inPhase ? '#5dffb3' : sk.gold;
      phaseCtx.fillText(msTxt, Math.round(midX + (diffBeats < 0 ? 12 : -40)), 10.5);
    }

    function updateDeckVu(d, playSec) {
      let target = 0;
      const synthLiveOnDeck = state.synthBeat && d.id === state.synthDeckId;
      if (d.isPlaying || synthLiveOnDeck) {
        if ((d.audioBuffer || synthLiveOnDeck) && d.dsp && d.dsp.analyser) {
          d.dsp.analyser.getByteTimeDomainData(d.dsp.vuBytes);
          let peak = 0, sumSq = 0;
          for (let i = 0; i < d.dsp.vuBytes.length; i++) {
            const v = (d.dsp.vuBytes[i] - 128) / 128;
            if (Math.abs(v) > peak) peak = Math.abs(v);
            sumSq += v * v;
          }
          target = Math.min(1.0, Math.sqrt(sumSq / d.dsp.vuBytes.length) * 1.9 + peak * 0.55);
        } else if (d.spectral && !state.muted) {
          const bin = Math.floor(Math.min(0.999, Math.max(0, playSec / Math.max(1, d.durationSec))) * d.spectral.bins);
          const env = Math.max(d.spectral.low[bin] || 0, (d.spectral.mid[bin] || 0) * 0.8);
          const xfG = d.id === 'A' ? Math.cos(state.xfade * Math.PI * 0.5) : Math.sin(state.xfade * Math.PI * 0.5);
          target = Math.min(1.0, env * d.chFader * xfG * state.masterVol * (d.bassKill ? 0.45 : 1.05));
        }
      }
      d.vuSmooth += (target - d.vuSmooth) * (target > d.vuSmooth ? 0.55 : 0.22);
      if (d.vuSmooth < 0.008) d.vuSmooth = 0;
      const litCount = Math.round(d.vuSmooth * 12);
      if (litCount - 1 >= d.vuPeakIdx) { d.vuPeakIdx = litCount - 1; d.vuPeakHoldFrames = 24; }
      else if (d.vuPeakHoldFrames > 0) d.vuPeakHoldFrames--;
      else if (d.vuPeakIdx >= 0) { d.vuPeakIdx--; d.vuPeakHoldFrames = 3; }

      const skVu = getSkin().vu || vuColors;
      const leds = vuLeds[d.id], prev = lastVuCols[d.id];
      for (let i = 0; i < 12; i++) {
        const on = i < litCount || i === d.vuPeakIdx;
        const col = on ? skVu[i] : 'rgba(255, 255, 255, 0.10)';
        if (prev[i] !== col) {
          prev[i] = col;
          leds[i].style.background = col;
          leds[i].style.boxShadow = on ? `0 0 5px ${col}` : 'none';
        }
      }
    }

    function renderAllUI() {
      s11Dirty = true;
      const dj = state.djMode;
      const sk = getSkin();
      deckEl.classList.toggle('dj-mode', dj);
      mixerEl.classList.toggle('open', state.isOpen && dj);
      if (document.body) {
        document.body.classList.toggle('cl-dj-open', state.isOpen && dj);
        document.body.classList.toggle('cl-clips-open', state.isOpen && state.clipDeckOpen);
      }

      $d('cl-mode-badge').textContent = dj ? `${sk.badgePrefix} // DJ MODE` : `${sk.badgePrefix} // STUDIO`;
      $d('cl-skin-btn').textContent = `SKIN: ${sk.skinName || sk.id}`;
      const splitPresetsEl = $d('cl-split-presets');
      if (splitPresetsEl) splitPresetsEl.style.display = dj ? '' : 'none';
      applyDjSplitLayout(false);
      const djBtn = $d('cl-dj-toggle');
      djBtn.textContent = dj ? 'MODE: DJ DECKS' : 'MODE: CUE LAB';
      djBtn.classList.toggle('active', dj);
      $d('cl-focus-a').style.display = dj ? '' : 'none';
      $d('cl-focus-b').style.display = dj ? '' : 'none';
      $d('cl-onair-banner').style.display = dj ? '' : 'none';
      $d('cl-lane-B').style.display = dj ? '' : 'none';
      $d('cl-synth-btn').textContent = state.synth303Open ? '303: ON' : '303: OFF';
      $d('cl-synth-btn').classList.toggle('active', state.synth303Open);
      if ($d('cl-909-toggle')) {
        $d('cl-909-toggle').textContent = state.tr909Open ? '909: ON' : '909: OFF';
        $d('cl-909-toggle').classList.toggle('active', state.tr909Open);
        $d('cl-909-toggle').classList.toggle('gold', state.tr909Open);
      }
      if ($3('tb303-play-btn')) {
        $3('tb303-play-btn').textContent = state.synthBeat ? '❚❚ STOP' : '▶ PLAY';
        $3('tb303-play-btn').classList.toggle('lit', state.synthBeat);
      }
      if ($3('tb303-909ui-btn')) $3('tb303-909ui-btn').classList.toggle('lit', state.tr909Open);
      if ($n9('n9-play-btn')) {
        $n9('n9-play-btn').textContent = state.synthBeat ? '❚❚ STOP' : '▶ PLAY';
        $n9('n9-play-btn').classList.toggle('lit', state.synthBeat);
      }
      if ($n9('n9-power-btn')) {
        $n9('n9-power-btn').textContent = state.synthDrums ? '909: ON' : '909: MUTE';
        $n9('n9-power-btn').classList.toggle('lit', state.synthDrums);
      }
      if ($n9('n9-mode-btn')) {
        $n9('n9-mode-btn').textContent = state.drumMode;
        $n9('n9-mode-btn').classList.toggle('lit', state.drumMode === 'FREE');
      }
      if ($n9('n9-pat-btn')) {
        const pObj = TR909_PRESETS[state.drum909.patIdx] || TR909_PRESETS[0];
        $n9('n9-pat-btn').textContent = pObj.name;
      }
      if ($n9('n9-size-btn')) $n9('n9-size-btn').classList.toggle('lit', state.tr909Large);
      sync909BankButtons();
      const midiBtn = $d('cl-midi-toggle');
      if (midiBtn) {
        midiBtn.textContent = state.midiStripOpen ? 'MIDI: ON' : 'MIDI: OFF';
        midiBtn.classList.toggle('active', state.midiStripOpen);
        midiBtn.classList.toggle('gold', state.midiStripOpen);
      }
      if ($3('tb303-midi-btn')) $3('tb303-midi-btn').classList.toggle('lit', state.midiStripOpen);
      if ($3('tb303-circus-btn')) $3('tb303-circus-btn').classList.toggle('lit', state.synthLights);
      if ($d('cl-circus-toggle')) {
        $d('cl-circus-toggle').textContent = state.synthLights ? 'CIRCUS: ON' : 'CIRCUS: OFF';
        $d('cl-circus-toggle').classList.toggle('active', state.synthLights);
        $d('cl-circus-toggle').classList.toggle('gold', state.synthLights);
      }
      if ($3('tb303-size-btn')) $3('tb303-size-btn').classList.toggle('lit', state.synthLarge);
      if ($mr('m303-size')) $mr('m303-size').classList.toggle('lit', state.synthLarge);
      if ($d('cl-clips-toggle')) {
        $d('cl-clips-toggle').textContent = state.clipDeckOpen ? 'DECK C: ON' : 'DECK C';
        $d('cl-clips-toggle').classList.toggle('active', state.clipDeckOpen);
        $d('cl-clips-toggle').classList.toggle('gold', state.clipDeckOpen);
      }
      if ($cb('cb-quant-btn')) {
        $cb('cb-quant-btn').textContent = `Q: ${state.clipQuant}`;
        $cb('cb-quant-btn').classList.toggle('lit', state.clipQuant !== 'FREE');
      }
      if ($cb('cb-route-btn')) {
        $cb('cb-route-btn').textContent = state.clipRoute === 'MSTR' ? 'OUT: MSTR' : `OUT: CH ${state.clipRoute}`;
        $cb('cb-route-btn').classList.toggle('lit', state.clipRoute !== 'MSTR');
      }
      if ($mr('m303-win')) $mr('m303-win').textContent = `BAR ${String(state.midiBarStart + 1).padStart(3, '0')}–${String(state.midiBarStart + 4).padStart(3, '0')}`;
      if ($mr('m303-follow')) $mr('m303-follow').classList.toggle('lit', state.midiFollow);
      if ($mr('m303-scope')) {
        $mr('m303-scope').textContent = state.midiScope === 'BAR' ? 'BAR CLIP' : 'LOOP PAT';
        $mr('m303-scope').classList.toggle('lit', state.midiScope === 'BAR');
      }
      const mToolMap = { note: 'NOTE', acc: 'ACC', sld: 'SLD', cut: 'CUT', mute: 'MUTE', erase: 'ERASE' };
      for (const [k, val] of Object.entries(mToolMap)) {
        if ($mr(`m303-tool-${k}`)) $mr(`m303-tool-${k}`).classList.toggle('lit', state.midiTool === val);
      }
      if ($mr('m303-scale')) {
        $mr('m303-scale').textContent = state.midiScaleLock ? 'ACID' : 'CHROM';
        $mr('m303-scale').classList.toggle('lit', state.midiScaleLock);
      }
      if ($mr('m303-deck-lbl')) $mr('m303-deck-lbl').textContent = state.synthDeckId;
      if ($mr('m303-read')) $mr('m303-read').textContent = state.midiHoverText;

      $3('tb303-deck-btn').textContent = `CH: ${state.synthDeckId}`;
      $3('tb303-deck-btn').classList.toggle('lit', state.synthDeckId === 'B');
      $3('tb303-drums-btn').textContent = state.synthDrums ? '+909' : 'SOLO';
      $3('tb303-drums-btn').classList.toggle('lit', state.synthDrums);
      $3('tb303-wave-btn').textContent = state.synth303.wave === 'sawtooth' ? 'SAW' : 'SQR';
      $3('tb303-wave-btn').classList.toggle('lit', state.synth303.wave === 'square');
      $3('tb303-sub-btn').classList.toggle('lit', state.synth303.subOn);
      $3('tb303-env-btn').textContent = `ENV: ${state.synth303.envMode}`;
      $3('tb303-env-btn').classList.toggle('lit', state.synth303.envMode !== 'SNAP');
      $3('tb303-lfo-btn').textContent = `LFO: ${state.synth303.lfoDiv}`;
      $3('tb303-lfo-btn').classList.toggle('lit', state.synth303.lfoDiv !== 'OFF');
      $3('tb303-dlydiv-btn').textContent = `DLY: ${state.synth303.delayDiv}`;
      $3('tb303-dlydiv-btn').classList.toggle('lit', state.synth303.delayMix > 0.02);
      $3('tb303-mutate-btn').classList.toggle('lit', state.synth303.mutateOn);
      $3('tb303-roll-btn').classList.toggle('lit', state.synth303.chaosRoll);
      if ($3('tb303-bank-sel')) $3('tb303-bank-sel').value = String(state.synth303.patternIdx);
      if ($3('tb303-twist-sel')) {
        $3('tb303-twist-sel').value = String(state.synth303.twistIdx);
        $3('tb303-twist-sel').classList.toggle('lit', state.synth303.twistIdx > 0);
      }
      $3('tb303-pat-btn').textContent = `PAT►`;
      if ($3('tb303-rate-btn')) {
        const td = state.synth303.timeDiv || 1;
        $3('tb303-rate-btn').textContent = td === 1 ? '1x' : `1/${td}x`;
        $3('tb303-rate-btn').classList.toggle('lit', td > 1);
      }
      for (const [offStr, btn] of Object.entries(keyBtnsByOffset)) {
        btn.classList.toggle('active-root', Number(offStr) === state.synth303.rootOffset);
      }
      accKeyBtn.classList.toggle('lit', state.synth303.forceAccent);
      sldKeyBtn.classList.toggle('lit', state.synth303.forceSlide);

      const ad = decks[state.activeDeckId];
      $d('cl-focus-a').classList.toggle('active', state.activeDeckId === 'A');
      $d('cl-focus-b').classList.toggle('active', state.activeDeckId === 'B');
      $d('cl-lane-A').classList.toggle('focused-a', !dj || state.activeDeckId === 'A');
      $d('cl-lane-B').classList.toggle('focused-b', dj && state.activeDeckId === 'B');
      $d('cl-onair-banner').textContent = `ON AIR: DECK ${state.onAirDeck}`;
      $d('cl-onair-banner').style.color = state.onAirDeck === 'A' ? sk.accentA : sk.accentBSoft;
      $m('s11-onair-read').textContent = `STAGE: DECK ${state.onAirDeck}`;
      $m('s11-onair-read').style.color = state.onAirDeck === 'A' ? sk.accentA : sk.accentBSoft;

      $d('cl-snap-mode').textContent = `SNAP: ${state.snapMode}`;
      if ($d('cl-quant-mode')) {
        $d('cl-quant-mode').textContent = state.quantEnabled ? `QUANT: ${state.quantMode}` : 'QUANT: OFF';
        $d('cl-quant-mode').classList.toggle('active', Boolean(state.quantEnabled));
      }
      $d('cl-click-mode').textContent = state.clickAction === 'CUE' ? 'CLICK: +CUE' : 'CLICK: SEEK';
      $d('cl-click-mode').classList.toggle('active', state.clickAction === 'CUE');
      $d('cl-zoom-btn').textContent = dj ? `${ad.zoomBars || 8} BARS` : `${state.zoom}x ZOOM`;

      for (const id of ['A', 'B']) {
        const d = decks[id];
        const zLbl = $d(`cl-zoom-lbl-${id}`);
        if (zLbl) {
          const zb = d.zoomBars || 8;
          zLbl.textContent = `${zb} ${zb === 1 ? 'BAR' : 'BARS'}`;
          zLbl.classList.toggle('linked', Boolean(state.linkZoom));
        }
        $d(`cl-title-${id}`).textContent = d.trackName;
        if ($d(`cl-eject-${id}`)) $d(`cl-eject-${id}`).classList.toggle('loaded', Boolean(d.audioBuffer));
        $d(`cl-bpm-${id}`).textContent = dj ? `${(d.syncToMaster ? getMasterBpm() : d.bpm).toFixed(2)}` : `${d.bpm.toFixed(0)} BPM`;
        if ($d(`cl-grid-btn-${id}`)) $d(`cl-grid-btn-${id}`).classList.toggle('active', Boolean(d.gridPanelOpen));
        if ($d(`cl-grid-bar-${id}`)) $d(`cl-grid-bar-${id}`).classList.toggle('open', Boolean(dj && d.gridPanelOpen));
        if ($d(`cl-grid-lock-${id}`)) $d(`cl-grid-lock-${id}`).classList.toggle('locked', Boolean(d.gridLocked));
        if ($d(`cl-cue-${id}`)) $d(`cl-cue-${id}`).classList.toggle('lit', Boolean(d.cueHoldPlaying || (Math.abs((d.currentSec || 0) - (d.mainCueSec || 0)) <= 0.04 && !d.isPlaying)));
        if ($d(`cl-cup-${id}`)) $d(`cl-cup-${id}`).classList.toggle('active', Boolean(d.cupMode));
        if ($d(`cl-lsize-lbl-${id}`)) $d(`cl-lsize-lbl-${id}`).textContent = `${formatLoopBeats(d.loopBeats || 4)}B`;
        for (const sz of [1, 2, 4, 8, 16]) {
          const sb = $d(`cl-ls-${id}-${sz}`);
          if (sb) sb.classList.toggle('lit', Boolean(d.loopMode === 'INOUT' && Math.abs((d.loopBeats || 4) - sz) < 0.001));
        }
        if ($d(`cl-lactive-${id}`)) $d(`cl-lactive-${id}`).classList.toggle('lit', d.loopMode !== 'OFF');
        if ($d(`cl-lin-${id}`)) $d(`cl-lin-${id}`).classList.toggle('lit', d.loopMode === 'INOUT');
        if ($d(`cl-lout-${id}`)) $d(`cl-lout-${id}`).classList.toggle('lit', d.loopMode === 'INOUT');
        for (let hi = 0; hi < 8; hi++) {
          const hb = $d(`cl-hc-${id}-${hi}`);
          if (!hb) continue;
          const hc = d.hotcues && d.hotcues[hi];
          hb.classList.remove('hc-empty', 'hc-cue-a', 'hc-cue-b', 'hc-loop', 'hc-grid', 'quant-wait');
          if (!hc) {
            hb.classList.add('hc-empty');
            hb.textContent = String(hi + 1);
            hb.title = `Hotcue ${hi + 1} (empty: click to set)`;
          } else {
            hb.classList.add(hc.type === 'loop' ? 'hc-loop' : (hc.type === 'grid' ? 'hc-grid' : (id === 'B' ? 'hc-cue-b' : 'hc-cue-a')));
            hb.textContent = hc.type === 'loop' ? `${hi + 1}↻` : String(hi + 1);
            hb.title = `Hotcue ${hi + 1} (${hc.type.toUpperCase()} @ ${formatDeckClockSec(hc.sec)} — Shift/Right-click to clear)`;
          }
        }
        $d(`cl-sync-${id}`).classList.toggle('active', d.syncToMaster);
        $d(`cl-sync-${id}`).classList.toggle('gold', d.syncToMaster);
        $m(`s11-pad-${id}`).classList.toggle(id === 'A' ? 'on-a' : 'on-b', d.bassKill);
        const loopLabels = { OFF: 'LOOP: OFF', PHRASE: 'LOOP: PHRASE', '4BAR': 'LOOP: 4B', '8BAR': 'LOOP: 8B', INOUT: 'LOOP: IN/OUT' };
        const lBtn = $d(`cl-loop-${id}`);
        lBtn.textContent = loopLabels[d.loopMode] || 'LOOP: OFF';
        lBtn.classList.toggle('gold', d.loopMode !== 'OFF');
        $d(`cl-in-${id}`).classList.toggle('active', d.loopMode === 'INOUT');
        $d(`cl-out-${id}`).classList.toggle('active', d.loopMode === 'INOUT');
        const pBtn = $d(`cl-play-${id}`);
        pBtn.classList.toggle('playing', d.isPlaying);
        pBtn.innerHTML = d.isPlaying
          ? '<svg width="11" height="11" viewBox="0 0 11 11" fill="currentColor"><rect x="1.5" y="1.5" width="3" height="8" rx="0.6"/><rect x="6.5" y="1.5" width="3" height="8" rx="0.6"/></svg>'
          : '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><polygon points="3,1.5 10.5,6 3,10.5"/></svg>';
      }

      const muteBtn = $m('s11-mute-btn');
      muteBtn.textContent = state.muted ? 'MUTED' : 'MSTR';
      muteBtn.classList.toggle('pink', state.muted);
      muteBtn.classList.toggle('active', state.muted);

      const cue = getSelectedCue(ad);
      const phrase = cue ? (cue.phrase || 'VERSE') : state.activePhrase;
      const def = PHRASE_DEFS[phrase] || PHRASE_DEFS.VERSE;
      $d('cl-insp-deck-lbl').textContent = dj ? `PHRASE (DECK ${ad.id})` : 'PHRASE TYPE';
      for (const pKey of PHRASE_ORDER) {
        const b = phraseBtns[pKey], pDef = PHRASE_DEFS[pKey], isSel = cue && cue.phrase === pKey;
        b.style.borderColor = isSel ? pDef.color : sk.btnBorder;
        b.style.color = isSel ? (sk.isLight ? '#11161f' : '#ffffff') : pDef.color;
        b.style.background = isSel ? pDef.fill : sk.btnBg;
      }
      const intensity = cue ? clampToPhrase(phrase, cue.intensity) : def.def;
      $d('cl-intensity-title').textContent = `${phrase} (LV ${def.min}–${def.max})`;
      $d('cl-intensity-read').textContent = `${intensity} / 20`;
      const preset = global.StageDancers && global.StageDancers.resolveIntensityPreset
        ? global.StageDancers.resolveIntensityPreset(intensity, { kickOff: Boolean(cue && cue.kickOff), clapOff: Boolean(cue && cue.clapOff), phraseType: phrase, dances: ad.dances }, phrase)
        : { label: 'STAGE' };
      $d('cl-preset-read').textContent = preset.label;

      const repList = Array.isArray(ad.dances) ? ad.dances : ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS'];
      for (const dk of ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS']) {
        const db = $d(`cl-dance-${dk.toLowerCase()}`);
        if (db) db.classList.toggle('active', repList.includes(dk));
      }

      for (let i = 1; i <= 20; i++) {
        const seg = segBtns[i - 1], allowed = i >= def.min && i <= def.max, lit = allowed && i <= intensity, col = segmentColor(i, sk);
        seg.classList.toggle('locked', !allowed);
        if (!allowed) { seg.style.background = ''; seg.style.color = '#7c92b0'; seg.style.borderColor = sk.segIdleBorder; seg.style.boxShadow = 'none'; }
        else if (lit) { seg.style.background = col; seg.style.color = '#080b12'; seg.style.borderColor = '#ffffff'; seg.style.boxShadow = `0 0 10px ${col}, inset 0 1px 0 rgba(255,255,255,0.6)`; }
        else { seg.style.background = sk.segIdleBg; seg.style.color = sk.isLight ? '#2c3648' : col; seg.style.borderColor = sk.segIdleBorder; seg.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 3px rgba(0,0,0,0.68)'; }
      }

      const kickOn = !Boolean(cue && cue.kickOff);
      const clapOn = !Boolean(cue && cue.clapOff);
      const kickBtn = $d('cl-rhythm-kick');
      const clapBtn = $d('cl-rhythm-clap');
      kickBtn.textContent = kickOn ? 'KICK: ON' : 'KICK: OFF';
      kickBtn.classList.remove('pink');
      kickBtn.classList.toggle('active', kickOn);
      clapBtn.textContent = clapOn ? 'CLAP: ON' : 'CLAP: OFF';
      clapBtn.classList.remove('pink');
      clapBtn.classList.toggle('active', clapOn);
      const setFxBtnState = (id, prefix, valText, autoText, useGold) => {
        const el = $d(id);
        if (!el) return;
        const isSet = valText !== null && valText !== undefined && valText !== 'AUTO';
        el.textContent = isSet ? `${prefix}: ${valText}` : `${prefix}: AUTO (${autoText})`;
        el.classList.toggle('active', isSet && !useGold);
        el.classList.toggle('gold', Boolean(isSet && useGold));
      };
      const brkLabels = ['1x', '1/2', '1/4', '1/8'];
      const autoDance = preset.mode === 'SINGLE' ? (preset.moveName || 'HOUSE') : (preset.mode || 'AUTO');
      setFxBtnState('cl-fx-dance', 'DANCE', cue && cue.danceMode ? cue.danceMode : null, autoDance, true);
      setFxBtnState('cl-fx-scene', 'SCENE', cue && cue.sceneId ? cue.sceneId : null, 'KEEP', false);
      setFxBtnState('cl-fx-lights', 'LIGHTS', cue && cue.lightsMode ? cue.lightsMode : null, preset.lightsMode || 'OFF', false);
      setFxBtnState('cl-fx-laser', 'LASER', cue && cue.laserMode ? cue.laserMode : null, preset.laserMode || 'OFF', false);
      setFxBtnState('cl-fx-smoke', 'SMOKE', cue && cue.smokeMode ? cue.smokeMode : null, preset.smokeMode || 'OFF', false);
      setFxBtnState('cl-fx-cryo', 'CRYO', cue && cue.cryoMode ? cue.cryoMode : null, preset.cryoMode || 'OFF', true);
      setFxBtnState('cl-fx-cameos', 'CAMEOS', (cue && typeof cue.cameos === 'boolean') ? (cue.cameos ? 'ON' : 'OFF') : null, preset.showCameos ? 'ON' : 'OFF', false);
      setFxBtnState('cl-fx-dancers', 'DANCERS', (cue && typeof cue.dancers === 'boolean') ? (cue.dancers ? 'ON' : 'EXIT') : null, 'ON', true);
      setFxBtnState('cl-fx-loose', 'LOOSE', (cue && typeof cue.looseness === 'number') ? `${Math.round(cue.looseness * 100)}%` : null, `${Math.round((preset.looseness || 0) * 100)}%`, false);
      setFxBtnState('cl-fx-jnco', 'JNCO', cue && cue.jncoMode && cue.jncoMode !== 'AUTO' ? cue.jncoMode : null, 'AUTO', false);
      setFxBtnState('cl-fx-break', 'BREAK', (cue && typeof cue.breakStep === 'number' && brkLabels[cue.breakStep]) ? brkLabels[cue.breakStep] : null, '1x', true);

      requestAnimationFrame(() => {
        updateOverlayRectCache();
        if (dj) { faderCtrl.A.repaint(); faderCtrl.B.repaint(); paintXfade(); }
      });
    }

    function previewIfLive(d, cue) {
      if (cue && d.id === state.onAirDeck && callbacks.onPreviewCue) callbacks.onPreviewCue(cue, d);
    }
    function syncManifestForDeck(d) {
      if (d.id === state.onAirDeck && callbacks.onCueMapChanged) callbacks.onCueMapChanged(buildExportPayload(d));
    }
    function onSelectPhrase(pKey) {
      state.activePhrase = pKey;
      const d = decks[state.activeDeckId], cue = getSelectedCue(d);
      if (cue) {
        cue.phrase = pKey; cue.intensity = clampToPhrase(pKey, cue.intensity);
        if (!cue._rhythmLocked) {
          cue.kickOff = Boolean(PHRASE_DEFS[pKey].kickOff);
          cue.clapOff = Boolean(PHRASE_DEFS[pKey].clapOff);
        }
        updateCueLabel(cue); d.bgDirty = true; d.ovDirty = true; syncManifestForDeck(d); previewIfLive(d, cue);
      }
      renderAllUI(); drawDeckWaveform(d);
    }
    function onSelectIntensity(lv) {
      const d = decks[state.activeDeckId], cue = getSelectedCue(d);
      if (!cue) return;
      const def = PHRASE_DEFS[cue.phrase] || PHRASE_DEFS.VERSE;
      if (lv < def.min || lv > def.max) return;
      cue.intensity = lv; updateCueLabel(cue); d.bgDirty = true; d.ovDirty = true; syncManifestForDeck(d); previewIfLive(d, cue); renderAllUI(); drawDeckWaveform(d);
    }

    let dragState = null;
    function snapBeatFromX(d, x, w) {
      const dur = Math.max(1, d.durationSec);
      let bp = Math.max(0, secToBeatPos(d, Math.min(dur, Math.max(0, (x / w) * dur))));
      if (state.snapMode === 'BAR') bp = Math.round(bp / 4) * 4;
      else if (state.snapMode === 'BEAT') bp = Math.round(bp);
      return bp;
    }
    function findCueNearX(d, clickX, w, clickY) {
      const dur = Math.max(1, d.durationSec), limY = state.djMode ? 20 : 25;
      for (let i = 0; i < d.cues.length; i++) {
        const cue = d.cues[i], x = (Math.max(0, beatPosToSec(d, (cue.bar || 0) * 4 + (cue.beat || 0))) / dur) * w;
        if (Math.abs(clickX - x) <= 13 || (clickX >= x && clickX <= x + 76 && clickY <= limY)) return i;
      }
      return -1;
    }
    function cycleLoopForDeck(d, forcedMode) {
      const order = ['OFF', 'PHRASE', '4BAR', '8BAR', 'INOUT'];
      const next = forcedMode || order[(order.indexOf(d.loopMode) + 1) % order.length];
      if (next === '4BAR' || next === '8BAR') {
        const curB = Math.max(0, secToBeatPos(d, getDeckPlaybackSec(d)));
        d.loopAnchorSec = Math.max(0, beatPosToSec(d, Math.floor(curB / 4) * 4));
      }
      d.loopMode = next; d.bgDirty = true;
      const loop = getActiveLoopRangeSec(d);
      if (loop && (d.currentSec < loop.startSec || d.currentSec >= loop.endSec)) seekDeck(d, loop.startSec);
      else if (d.isPlaying && d.audioBuffer) restartDeckAudio(d, getDeckPlaybackSec(d));
      renderAllUI(); drawDeckWaveform(d);
    }

    const GRID_STORE_KEY = 'miami_track_grids';
    function saveTrackGrid(d) {
      if (!d || !d.trackKey) return;
      try {
        const all = JSON.parse(localStorage.getItem(GRID_STORE_KEY) || '{}');
        all[d.trackKey] = {
          bpm: Number(d.bpm.toFixed(2)),
          beatOriginSec: Number(d.beatOriginSec.toFixed(4)),
          locked: Boolean(d.gridLocked),
          mainCueSec: Number((d.mainCueSec || 0).toFixed(4)),
          hotcues: Array.isArray(d.hotcues) ? d.hotcues.map((h) => h ? Object.assign({}, h) : null) : new Array(8).fill(null)
        };
        localStorage.setItem(GRID_STORE_KEY, JSON.stringify(all));
      } catch (_e) {}
    }
    function loadTrackGrid(d) {
      if (!d || !d.trackKey) return false;
      try {
        const all = JSON.parse(localStorage.getItem(GRID_STORE_KEY) || '{}');
        const g = all[d.trackKey];
        if (g && typeof g.bpm === 'number') {
          d.bpm = Math.min(240, Math.max(40, g.bpm));
          if (typeof g.beatOriginSec === 'number') d.beatOriginSec = g.beatOriginSec;
          d.gridLocked = Boolean(g.locked);
          if (typeof g.mainCueSec === 'number') d.mainCueSec = g.mainCueSec;
          if (Array.isArray(g.hotcues) && g.hotcues.length === 8) d.hotcues = g.hotcues;
          return true;
        }
      } catch (_e) {}
      return false;
    }
    function mutateDeckGrid(d, fn) {
      if (!d || d.gridLocked) return;
      fn();
      d.bpm = Math.round(Math.min(240, Math.max(40, d.bpm)) * 100) / 100;
      if (!d.audioBuffer) d.durationSec = (d.totalBars * 4 * 60) / d.bpm;
      else d.totalBars = Math.max(8, Math.ceil((d.durationSec * d.bpm) / 240));
      d.lastTriggeredCueKey = null; d.bgDirty = true; d.ovDirty = true; d.midiDirty = true;
      saveTrackGrid(d);
      if (!d.syncToMaster && d.id === state.onAirDeck && callbacks.onBpmChanged) callbacks.onBpmChanged(d.bpm);
      renderAllUI(); drawDeckWaveform(d);
    }

    function ejectDeckAudio(d) {
      if (!d) return;
      stopDeckSourceNodes(d);
      d.isPlaying = false;
      d.cueHoldPlaying = false;
      d.hcHoldSlot = -1;
      d.vuSmooth = 0; d.vuPeakIdx = -1; d.vuPeakHoldFrames = 0;
      const defBpm = d.id === 'B' ? 126 : 124;
      const seedOffset = d.id === 'B' ? 2.3 : 0;
      d.audioBuffer = null;
      d.bpm = defBpm;
      d.beatOriginSec = 0;
      d.gridLocked = false;
      d.mainCueSec = 0;
      d.hotcues = new Array(8).fill(null);
      d.loopBeats = 4;
      d.totalBars = 32;
      d.durationSec = (32 * 4 * 60) / defBpm;
      d.trackId = `DEMO_DECK_${d.id}`;
      d.trackKey = `DEMO_DECK_${d.id}`;
      d.trackName = `DECK_${d.id}_HOUSE_${defBpm}.SYNTH`;
      d.spectral = buildDemoSpectralBins(32, defBpm, seedOffset);
      d.cues = buildDemoTrackCues(d.id);
      d.dances = ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS'];
      d.selectedCueIndex = 0;
      d.currentSec = 0;
      d.playOffsetSec = 0;
      d.lastTriggeredCueKey = null;
      d.loopMode = 'OFF';
      d.bgDirty = true;
      d.ovDirty = true;
      d.midiDirty = true;
      if (!d.syncToMaster && d.id === state.onAirDeck && callbacks.onBpmChanged) callbacks.onBpmChanged(d.bpm);
      syncManifestForDeck(d);
      renderAllUI();
      drawDeckWaveform(d);
    }

    async function handleFileForDeck(d, file) {
      if (!file) return;
      if (file.name.toLowerCase().endsWith('.json') || file.type === 'application/json') {
        try { importJsonCueMap(d, JSON.parse(await file.text()), file.name); } catch (_e) {}
        return;
      }
      try {
        const ctxA = ensureAudioCtx();
        if (!ctxA) return;
        const decoded = await ctxA.decodeAudioData(await file.arrayBuffer());
        if (d.isPlaying) {
          if (d.sourceNode) { try { d.sourceNode.stop(); } catch (_e) {} d.sourceNode = null; }
          d.isPlaying = false;
        }
        d.audioBuffer = decoded; d.durationSec = decoded.duration;
        d.trackId = file.name.replace(/\.[^.]+$/, '').replace(/\s+/g, '_').toUpperCase();
        const cacheKey = `${file.name}_${file.size || 0}_${Math.round(decoded.duration * 1000)}`;
        d.trackKey = cacheKey;
        d.trackName = file.name; d.currentSec = 0; d.gridLocked = false; d.mainCueSec = 0; d.hotcues = new Array(8).fill(null);
        if (!loadTrackGrid(d)) {
          d.bpm = estimateAudioBpm(decoded);
          d.beatOriginSec = estimateGridAnchorSec(decoded, d.bpm);
          d.mainCueSec = d.beatOriginSec;
          saveTrackGrid(d);
        }
        d.totalBars = Math.max(8, Math.ceil((decoded.duration * d.bpm) / 240));
        d.spectral = extractSpectralBins(decoded, null, cacheKey);
        d.cues = [{ bar: 0, beat: 0, phrase: 'INTRO', intensity: 2, kickOff: true, clapOff: true, mode: 'INTENSITY', presetLabel: 'SWAY CHILL' }];
        d.dances = ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS'];
        d.selectedCueIndex = 0; d.bgDirty = true; d.ovDirty = true; d.midiDirty = true;
        if (!d.syncToMaster && d.id === state.onAirDeck && callbacks.onBpmChanged) callbacks.onBpmChanged(d.bpm);
        syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d);
      } catch (_e) {}
    }

    function setDeckZoomBars(d, nextBars) {
      const clamped = ZOOM_BARS_STEPS.includes(nextBars) ? nextBars : 8;
      if (state.linkZoom) {
        decks.A.zoomBars = clamped;
        decks.B.zoomBars = clamped;
      } else {
        d.zoomBars = clamped;
      }
      renderAllUI();
      drawDeckWaveform(decks.A);
      if (state.djMode) drawDeckWaveform(decks.B);
    }

    function stepDeckZoom(d, dir) {
      const curIdx = ZOOM_BARS_STEPS.indexOf(d.zoomBars || 8);
      const nextIdx = Math.max(0, Math.min(ZOOM_BARS_STEPS.length - 1, (curIdx === -1 ? 3 : curIdx) + dir));
      setDeckZoomBars(d, ZOOM_BARS_STEPS[nextIdx]);
    }

    const deckCtrl = { A: {}, B: {} };
    for (const id of ['A', 'B']) {
      const d = decks[id], cvs = $d(`cl-canvas-${id}`), wrapEl = $d(`cl-wrap-${id}`), ovCvs = $d(`cl-ov-canvas-${id}`), lane = $d(`cl-lane-${id}`), fileIn = $d(`cl-file-${id}`);
      if ($d(`cl-zoom-dn-${id}`)) $d(`cl-zoom-dn-${id}`).addEventListener('click', (e) => { e.stopPropagation(); state.activeDeckId = id; stepDeckZoom(d, 1); });
      if ($d(`cl-zoom-up-${id}`)) $d(`cl-zoom-up-${id}`).addEventListener('click', (e) => { e.stopPropagation(); state.activeDeckId = id; stepDeckZoom(d, -1); });
      if ($d(`cl-zoom-lbl-${id}`)) $d(`cl-zoom-lbl-${id}`).addEventListener('click', (e) => { e.stopPropagation(); state.linkZoom = !state.linkZoom; if (state.linkZoom) setDeckZoomBars(d, d.zoomBars || 8); else renderAllUI(); });

      if (ovCvs) {
        ovCvs.addEventListener('mousedown', (e) => {
          state.activeDeckId = id;
          const rect = ovCvs.getBoundingClientRect(), x = e.clientX - rect.left, w = rect.width || 1;
          dragState = { deck: d, canvas: ovCvs, type: 'overview', cueRef: null, startX: x, moved: false };
          seekDeck(d, beatPosToSec(d, snapBeatFromX(d, x, w)));
          renderAllUI();
        });
      }

      if (wrapEl) {
        wrapEl.addEventListener('wheel', (e) => {
          if (!state.djMode) return;
          e.preventDefault();
          state.activeDeckId = id;
          if (!d.isPlaying && Math.abs(e.deltaX) > Math.abs(e.deltaY) && !e.ctrlKey) {
            const winSec = (d.zoomBars || 8) * (4 * 60 / Math.max(40, d.bpm));
            const dt = (e.deltaX / Math.max(120, wrapEl.clientWidth || 400)) * winSec * 0.5;
            seekDeck(d, getDeckPlaybackSec(d) + dt);
            return;
          }
          if (Math.abs(e.deltaY) >= 2) stepDeckZoom(d, e.deltaY > 0 ? 1 : -1);
        }, { passive: false });
      }

      cvs.addEventListener('mousedown', (e) => {
        state.activeDeckId = id;
        const rect = cvs.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top, w = rect.width || 1;
        if (state.djMode) {
          dragState = {
            deck: d, canvas: cvs, type: ((e.shiftKey || e.altKey) && !d.gridLocked) ? 'dj-grid' : 'dj-wave',
            cueRef: null, startX: x, lastX: x, startPlaySec: getDeckPlaybackSec(d), moved: false
          };
          renderAllUI();
          return;
        }
        const hitIdx = findCueNearX(d, x, w, y);
        if (hitIdx !== -1) {
          d.selectedCueIndex = hitIdx; const cue = d.cues[hitIdx];
          dragState = { deck: d, canvas: cvs, type: 'cue', cueRef: cue, startX: x, moved: false };
          d.bgDirty = true; seekDeck(d, Math.max(0, beatPosToSec(d, (cue.bar || 0) * 4 + (cue.beat || 0))));
          previewIfLive(d, cue); renderAllUI(); drawDeckWaveform(d); return;
        }
        if (y <= (state.djMode ? 20 : 25)) {
          dragState = { deck: d, canvas: cvs, type: 'scrub', cueRef: null, startX: x, moved: false };
          seekDeck(d, beatPosToSec(d, snapBeatFromX(d, x, w)));
        } else {
          dragState = { deck: d, canvas: cvs, type: 'click', cueRef: null, startX: x, moved: false };
        }
        renderAllUI();
      });

      $d(`cl-stop-${id}`).addEventListener('click', () => {
        state.activeDeckId = id;
        stopAndReturnDeck(d);
      });
      $d(`cl-back-${id}`).addEventListener('click', () => {
        state.activeDeckId = id;
        const barSec = (4 * 60) / d.bpm;
        seekDeck(d, Math.max(0, getDeckPlaybackSec(d) - barSec));
        renderAllUI(); drawDeckWaveform(d);
      });
      $d(`cl-back-${id}`).addEventListener('dblclick', () => {
        state.activeDeckId = id;
        seekDeck(d, Math.max(0, d.beatOriginSec));
        renderAllUI(); drawDeckWaveform(d);
      });
      $d(`cl-play-${id}`).addEventListener('click', () => { state.activeDeckId = id; toggleDeckPlay(d); });
      const handleCueDown = () => {
        state.activeDeckId = id;
        ensureAudioCtx();
        const curSec = getDeckPlaybackSec(d);
        if (d.cupMode) {
          seekDeck(d, d.mainCueSec || 0);
          d.isPlaying = true; d.cueHoldPlaying = true;
          if (d.audioBuffer) restartDeckAudio(d, d.currentSec);
          else { d.playOffsetSec = d.currentSec; d.playStartTime = performance.now() / 1000; }
          renderAllUI(); drawDeckWaveform(d);
          return;
        }
        if (d.isPlaying) {
          d.isPlaying = false; d.cueHoldPlaying = false;
          stopDeckSourceNodes(d);
          seekDeck(d, d.mainCueSec || 0);
          renderAllUI(); drawDeckWaveform(d);
        } else if (Math.abs(curSec - (d.mainCueSec || 0)) > 0.03) {
          d.mainCueSec = snapSecIfOn(d, curSec);
          seekDeck(d, d.mainCueSec);
          saveTrackGrid(d); syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d);
        } else {
          d.isPlaying = true; d.cueHoldPlaying = true;
          if (d.audioBuffer) restartDeckAudio(d, d.mainCueSec || 0);
          else { d.playOffsetSec = d.mainCueSec || 0; d.playStartTime = performance.now() / 1000; }
          renderAllUI(); drawDeckWaveform(d);
        }
      };
      const handleCueUp = () => {
        if (!d.cueHoldPlaying) return;
        d.cueHoldPlaying = false;
        if (d.cupMode) {
          if (state.quantEnabled) {
            toggleDeckPlay(d, false);
            toggleDeckPlay(d, true);
          }
          renderAllUI();
          return;
        }
        d.isPlaying = false;
        stopDeckSourceNodes(d);
        seekDeck(d, d.mainCueSec || 0);
        renderAllUI(); drawDeckWaveform(d);
      };
      if ($d(`cl-cue-${id}`)) {
        $d(`cl-cue-${id}`).addEventListener('mousedown', (e) => { e.preventDefault(); handleCueDown(); });
        $d(`cl-cue-${id}`).addEventListener('mouseup', handleCueUp);
        $d(`cl-cue-${id}`).addEventListener('mouseleave', () => { if (!d.cupMode && d.cueHoldPlaying) handleCueUp(); });
      }
      if ($d(`cl-cup-${id}`)) $d(`cl-cup-${id}`).addEventListener('click', () => { d.cupMode = !d.cupMode; renderAllUI(); });

      const triggerHotcueDown = (hi, shiftDel) => {
        state.activeDeckId = id;
        ensureAudioCtx();
        if (shiftDel) {
          d.hotcues[hi] = null;
          saveTrackGrid(d); syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d);
          return;
        }
        const hc = d.hotcues[hi];
        const curSec = getDeckPlaybackSec(d);
        if (!hc) {
          const snapped = snapSecIfOn(d, curSec);
          d.hotcues[hi] = d.loopMode !== 'OFF'
            ? { sec: snapped, type: 'loop', loopLenBeats: d.loopBeats || 4 }
            : { sec: snapped, type: 'cue' };
          saveTrackGrid(d); syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d);
          return;
        }
        if (hc.type === 'loop' && hc.loopLenBeats) {
          d.loopBeats = hc.loopLenBeats;
          d.loopInSec = hc.sec;
          d.loopOutSec = Math.min(d.durationSec, hc.sec + hc.loopLenBeats * gridBeatLen(d));
          d.loopMode = 'INOUT';
        }
        if (d.isPlaying) {
          scheduleQuantizedJump(d, () => hc.sec);
        } else {
          d.hcHoldSlot = hi;
          d.isPlaying = true;
          d.currentSec = hc.sec;
          if (d.audioBuffer) restartDeckAudio(d, hc.sec);
          else { d.playOffsetSec = hc.sec; d.playStartTime = performance.now() / 1000; }
          renderAllUI(); drawDeckWaveform(d);
        }
      };
      const triggerHotcueUp = (hi) => {
        if (d.hcHoldSlot !== hi) return;
        d.hcHoldSlot = -1;
        d.isPlaying = false;
        stopDeckSourceNodes(d);
        renderAllUI(); drawDeckWaveform(d);
      };

      // Hotcues 1-8 (set, quantized jump while playing, hold-preview while paused, Shift/right-click delete)
      for (let hi = 0; hi < 8; hi++) {
        const hb = $d(`cl-hc-${id}-${hi}`);
        if (!hb) continue;
        hb.addEventListener('contextmenu', (e) => { e.preventDefault(); d.hotcues[hi] = null; saveTrackGrid(d); syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d); });
        hb.addEventListener('mousedown', (e) => { e.preventDefault(); triggerHotcueDown(hi, e.shiftKey); });
        const releaseHc = () => triggerHotcueUp(hi);
        hb.addEventListener('mouseup', releaseHc);
        hb.addEventListener('mouseleave', releaseHc);
      }

      // Beat-Jump (-16, -4, -1, +1, +4, +16 with phase preservation & hold-to-repeat)
      const fireBeatJump = (delta) => {
        state.activeDeckId = id;
        ensureAudioCtx();
        scheduleQuantizedJump(d, (refSec) => refSec + delta * gridBeatLen(d));
      };
      deckCtrl[id] = { cueDown: handleCueDown, cueUp: handleCueUp, hcDown: triggerHotcueDown, hcUp: triggerHotcueUp, beatJump: fireBeatJump };
      for (const delta of [-16, -4, -1, 1, 4, 16]) {
        const jb = $d(`cl-bj-${id}-${delta}`);
        if (!jb) continue;
        let repTimer = null;
        jb.addEventListener('mousedown', (e) => {
          e.preventDefault();
          fireBeatJump(delta);
          clearInterval(repTimer);
          repTimer = setInterval(() => {
            if (!d.scheduledJump) fireBeatJump(delta);
          }, Math.max(180, Math.round(gridBeatLen(d) * 520)));
        });
        const clearRep = () => { if (repTimer) { clearInterval(repTimer); repTimer = null; } };
        jb.addEventListener('mouseup', clearRep);
        jb.addEventListener('mouseleave', clearRep);
      }

      // Seamless Auto-Loop controls (1/32 .. 32, /2, x2, IN, OUT, ACTIVE)
      const triggerAutoLoop = (beats) => {
        state.activeDeckId = id;
        ensureAudioCtx();
        d.loopBeats = Math.min(32, Math.max(0.03125, beats));
        const curSec = getDeckPlaybackSec(d);
        const startSec = state.snapMode !== 'FREE' ? beatPosToSec(d, Math.floor(Math.max(0, secToBeatPos(d, curSec)))) : curSec;
        d.loopInSec = Math.max(0, startSec);
        d.loopOutSec = Math.min(d.durationSec, d.loopInSec + d.loopBeats * gridBeatLen(d));
        d.loopMode = 'INOUT';
        d.bgDirty = true; d.ovDirty = true;
        applyLoopRangeToSource(d, d.sourceNode);
        renderAllUI(); drawDeckWaveform(d);
      };
      const scaleAutoLoop = (factor) => {
        state.activeDeckId = id;
        const curIdx = LOOP_BEAT_STEPS.indexOf(d.loopBeats || 4);
        const idx = curIdx === -1 ? 7 : curIdx;
        const nextIdx = Math.max(0, Math.min(LOOP_BEAT_STEPS.length - 1, idx + (factor > 1 ? 1 : -1)));
        d.loopBeats = LOOP_BEAT_STEPS[nextIdx];
        if (d.loopMode === 'INOUT') {
          d.loopOutSec = Math.min(d.durationSec, d.loopInSec + d.loopBeats * gridBeatLen(d));
          const cur = getDeckPlaybackSec(d);
          if (cur >= d.loopOutSec) seekDeck(d, d.loopInSec + ((cur - d.loopInSec) % Math.max(0.02, d.loopOutSec - d.loopInSec)));
          else applyLoopRangeToSource(d, d.sourceNode);
          d.bgDirty = true; d.ovDirty = true;
        }
        renderAllUI(); drawDeckWaveform(d);
      };
      for (const sz of [1, 2, 4, 8, 16]) {
        const sb = $d(`cl-ls-${id}-${sz}`);
        if (sb) sb.addEventListener('click', () => triggerAutoLoop(sz));
      }
      if ($d(`cl-lhalf-${id}`)) $d(`cl-lhalf-${id}`).addEventListener('click', () => scaleAutoLoop(0.5));
      if ($d(`cl-ldbl-${id}`)) $d(`cl-ldbl-${id}`).addEventListener('click', () => scaleAutoLoop(2.0));
      if ($d(`cl-lin-${id}`)) $d(`cl-lin-${id}`).addEventListener('click', () => $d(`cl-in-${id}`).click());
      if ($d(`cl-lout-${id}`)) $d(`cl-lout-${id}`).addEventListener('click', () => $d(`cl-out-${id}`).click());
      if ($d(`cl-lactive-${id}`)) $d(`cl-lactive-${id}`).addEventListener('click', () => {
        if (d.loopMode === 'OFF') {
          if (d.loopOutSec > d.loopInSec + 0.02) {
            d.loopMode = 'INOUT'; d.bgDirty = true; d.ovDirty = true;
            applyLoopRangeToSource(d, d.sourceNode); renderAllUI(); drawDeckWaveform(d);
          } else triggerAutoLoop(d.loopBeats || 4);
        } else {
          d.loopMode = 'OFF'; d.bgDirty = true; d.ovDirty = true;
          applyLoopRangeToSource(d, d.sourceNode); renderAllUI(); drawDeckWaveform(d);
        }
      });
      $d(`cl-fwd-${id}`).addEventListener('click', () => {
        state.activeDeckId = id;
        const barSec = (4 * 60) / d.bpm;
        seekDeck(d, Math.min(Math.max(0, d.durationSec - 0.1), getDeckPlaybackSec(d) + barSec));
        renderAllUI(); drawDeckWaveform(d);
      });
      $d(`cl-drop-${id}`).addEventListener('click', () => { ensureAudioCtx(); fileIn.click(); });
      if ($d(`cl-eject-${id}`)) $d(`cl-eject-${id}`).addEventListener('click', () => { state.activeDeckId = id; ejectDeckAudio(d); });
      fileIn.addEventListener('change', (e) => { if (e.target.files && e.target.files[0]) handleFileForDeck(d, e.target.files[0]); fileIn.value = ''; });
      lane.addEventListener('dragover', (e) => { e.preventDefault(); lane.classList.add('drag-over'); });
      lane.addEventListener('dragleave', () => lane.classList.remove('drag-over'));
      lane.addEventListener('drop', (e) => { e.preventDefault(); lane.classList.remove('drag-over'); if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFileForDeck(d, e.dataTransfer.files[0]); });

      $d(`cl-bpm-dn-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.bpm = Math.max(40, d.bpm - 1); }));
      $d(`cl-bpm-up-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.bpm = Math.min(240, d.bpm + 1); }));
      $d(`cl-sync-${id}`).addEventListener('click', () => { d.syncToMaster = !d.syncToMaster; if (d.syncToMaster) d.currentSec = computeAlignedSecToMaster(d); renderAllUI(); });
      $d(`cl-beat1-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.beatOriginSec = getDeckPlaybackSec(d); }));
      $d(`cl-nudge-dn-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.beatOriginSec = Math.max(-4, d.beatOriginSec - 0.01); }));
      $d(`cl-nudge-up-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.beatOriginSec = Math.max(-4, d.beatOriginSec + 0.01); }));
      if ($d(`cl-grid-btn-${id}`)) $d(`cl-grid-btn-${id}`).addEventListener('click', () => { d.gridPanelOpen = !d.gridPanelOpen; renderAllUI(); drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); });
      if ($d(`cl-grid-ms-dn-${id}`)) $d(`cl-grid-ms-dn-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.beatOriginSec = Math.max(-4, d.beatOriginSec - 0.001); }));
      if ($d(`cl-grid-ms-up-${id}`)) $d(`cl-grid-ms-up-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.beatOriginSec = Math.max(-4, d.beatOriginSec + 0.001); }));
      if ($d(`cl-grid-bpm-dn-${id}`)) $d(`cl-grid-bpm-dn-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.bpm -= 0.01; }));
      if ($d(`cl-grid-bpm-up-${id}`)) $d(`cl-grid-bpm-up-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.bpm += 0.01; }));
      if ($d(`cl-grid-half-${id}`)) $d(`cl-grid-half-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.bpm *= 0.5; }));
      if ($d(`cl-grid-dbl-${id}`)) $d(`cl-grid-dbl-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => { d.bpm *= 2.0; }));
      if ($d(`cl-grid-set-${id}`)) $d(`cl-grid-set-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => {
        const playSec = getDeckPlaybackSec(d);
        const barSec = (4 * 60) / Math.max(40, d.bpm);
        d.beatOriginSec = playSec < barSec ? playSec : (playSec % barSec);
      }));
      if ($d(`cl-grid-tap-${id}`)) $d(`cl-grid-tap-${id}`).addEventListener('click', () => mutateDeckGrid(d, () => {
        const now = performance.now();
        if (d.tapTimes.length && now - d.tapTimes[d.tapTimes.length - 1] > 2000) d.tapTimes = [];
        d.tapTimes.push(now);
        if (d.tapTimes.length > 5) d.tapTimes.shift();
        if (d.tapTimes.length >= 2) {
          let sum = 0;
          for (let t = 1; t < d.tapTimes.length; t++) sum += d.tapTimes[t] - d.tapTimes[t - 1];
          const avgMs = sum / (d.tapTimes.length - 1);
          if (avgMs > 240 && avgMs < 1500) d.bpm = 60000 / avgMs;
        }
      }));
      if ($d(`cl-grid-lock-${id}`)) $d(`cl-grid-lock-${id}`).addEventListener('click', () => {
        d.gridLocked = !d.gridLocked; saveTrackGrid(d); renderAllUI(); drawDeckWaveform(d);
      });
      $d(`cl-loop-${id}`).addEventListener('click', () => cycleLoopForDeck(d));
      $d(`cl-in-${id}`).addEventListener('click', () => {
        const cb = Math.max(0, secToBeatPos(d, getDeckPlaybackSec(d)));
        d.loopInSec = Math.max(0, beatPosToSec(d, Math.round(cb / 4) * 4));
        if (d.loopOutSec <= d.loopInSec + 60 / d.bpm) d.loopOutSec = Math.min(d.durationSec, d.loopInSec + (16 * 60) / d.bpm);
        cycleLoopForDeck(d, 'INOUT');
      });
      $d(`cl-out-${id}`).addEventListener('click', () => {
        const cb = Math.max(0, secToBeatPos(d, getDeckPlaybackSec(d)));
        const outS = Math.max(0, beatPosToSec(d, Math.max(1, Math.round(cb / 4) * 4)));
        if (outS <= d.loopInSec + 60 / d.bpm) d.loopInSec = Math.max(0, outS - (16 * 60) / d.bpm);
        d.loopOutSec = outS; cycleLoopForDeck(d, 'INOUT');
      });
      $m(`s11-pad-${id}`).addEventListener('click', () => { ensureAudioCtx(); d.bassKill = !d.bassKill; applyChannelDsp(d); renderAllUI(); });
    }

    // Unified 4-Bar 303 MIDI Piano-Roll & Cutoff Envelope Interaction
    {
      const mCvs = $mr('m303-canvas');
      const ACID_SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
      const getTargetDeck = () => decks[state.synthDeckId] || decks.A;
      const ensureBarClip = (d, barIdx) => {
        if (!d.midiClips[barIdx]) {
          d.midiClips[barIdx] = { muted: false, steps: active303Steps.map((s) => Object.assign({}, s)) };
        } else if (!d.midiClips[barIdx].steps) {
          d.midiClips[barIdx].steps = active303Steps.map((s) => Object.assign({}, s));
        }
        return d.midiClips[barIdx];
      };
      const yToMidiPitch = (y, h) => {
        if (y >= h - 4) return -1;
        const rollH = Math.max(30, h - 24);
        const frac = Math.max(0, Math.min(1, ((h - 7) - y) / Math.max(10, rollH - 6)));
        const raw = Math.round(frac * 24);
        if (!state.midiScaleLock) return Math.max(0, Math.min(24, raw));
        let best = ACID_SCALE[0], bestD = Math.abs(raw - best);
        for (const s of ACID_SCALE) {
          const df = Math.abs(raw - s);
          if (df < bestD) { bestD = df; best = s; }
        }
        return best;
      };
      const yToCutVal = (y, h) => {
        const rollH = Math.max(30, h - 24);
        return Math.max(0.04, Math.min(1.0, ((h - 6) - y) / Math.max(10, rollH - 4)));
      };

      let midiDrag = null;
      const paintMidiAt = (e, isDown) => {
        if (!mCvs) return;
        const d = getTargetDeck();
        const rect = mCvs.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width - 0.1, e.clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
        const stepInWin = Math.max(0, Math.min(63, Math.floor((x / Math.max(1, rect.width)) * 64)));
        const bar = state.midiBarStart + Math.floor(stepInWin / 16);
        const step = stepInWin % 16;
        const stepAbs = bar * 16 + step;
        const isRight = (e.buttons & 2) === 2 || e.button === 2;
        const tool = isRight ? 'ERASE' : state.midiTool;

        if (tool === 'CUT') {
          const cutV = yToCutVal(y, rect.height);
          const prevAbs = midiDrag && typeof midiDrag.lastCutAbs === 'number' ? midiDrag.lastCutAbs : stepAbs;
          const prevV = midiDrag && typeof midiDrag.lastCutVal === 'number' ? midiDrag.lastCutVal : cutV;
          const lo = Math.min(prevAbs, stepAbs), hi = Math.max(prevAbs, stepAbs);
          for (let a = lo; a <= hi; a++) {
            const b = Math.floor(a / 16), st = a % 16;
            const frac = prevAbs === stepAbs ? 1 : (a - prevAbs) / (stepAbs - prevAbs);
            if (!d.midiCutEnv[b]) d.midiCutEnv[b] = Array(16).fill(null);
            d.midiCutEnv[b][st] = Math.max(0.04, Math.min(1.0, prevV + (cutV - prevV) * frac));
          }
          if (midiDrag) { midiDrag.lastCutAbs = stepAbs; midiDrag.lastCutVal = cutV; }
          state.midiHoverText = `B${String(bar + 1).padStart(3, '0')}.${Math.floor(step / 4) + 1} • CUT ENV ${Math.round(cutV * 100)}%`;
        } else if (tool === 'MUTE') {
          const clip = ensureBarClip(d, bar);
          if (isDown && midiDrag) midiDrag.muteVal = !clip.muted;
          clip.muted = midiDrag && typeof midiDrag.muteVal === 'boolean' ? midiDrag.muteVal : !clip.muted;
          state.midiHoverText = `BAR ${String(bar + 1).padStart(3, '0')} • 303 ${clip.muted ? 'MUTED' : 'ACTIVE'}`;
        } else {
          const isPatScope = state.midiScope === 'PAT';
          const arr = isPatScope ? active303Steps : ensureBarClip(d, bar).steps;
          const cur = arr[step] || { n: -1, acc: 0, sld: 0 };
          if (tool === 'ERASE') {
            if (isPatScope) {
              arr[step] = { n: -1, acc: 0, sld: 0 };
            } else {
              cur.n = -1; cur.acc = 0; cur.sld = 0; arr[step] = cur;
              if (d.midiCutEnv[bar]) d.midiCutEnv[bar][step] = null;
            }
            state.midiHoverText = `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • REST`;
          } else if (tool === 'ACC') {
            if (isDown && midiDrag) midiDrag.toggleVal = cur.acc ? 0 : 1;
            const nv = midiDrag && typeof midiDrag.toggleVal === 'number' ? midiDrag.toggleVal : (cur.acc ? 0 : 1);
            if (cur.n >= 0) cur.acc = nv;
            arr[step] = cur;
            state.midiHoverText = `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • ACC ${nv ? 'ON' : 'OFF'}`;
          } else if (tool === 'SLD') {
            if (isDown && midiDrag) midiDrag.toggleVal = cur.sld ? 0 : 1;
            const nv = midiDrag && typeof midiDrag.toggleVal === 'number' ? midiDrag.toggleVal : (cur.sld ? 0 : 1);
            if (cur.n >= 0) cur.sld = nv;
            arr[step] = cur;
            state.midiHoverText = `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • SLIDE ${nv ? 'ON' : 'OFF'}`;
          } else {
            const pitch = yToMidiPitch(y, rect.height);
            const sameStep = midiDrag && midiDrag.lastStepAbs === stepAbs && midiDrag.lastPitch === pitch;
            if (isDown && cur.n === pitch && pitch >= 0) {
              arr[step] = { n: -1, acc: 0, sld: 0 };
              state.midiHoverText = `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • REST`;
            } else {
              const nextNote = { n: pitch, acc: cur.n >= 0 ? cur.acc : (step % 4 === 0 ? 1 : 0), sld: cur.n >= 0 ? cur.sld : 0 };
              arr[step] = nextNote;
              if (pitch >= 0 && !sameStep) {
                ensureAudioCtx();
                audition303Note(33 + pitch);
              }
              state.midiHoverText = pitch >= 0
                ? `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • ${midiNoteLabel(pitch)}${nextNote.acc ? ' ACC' : ''}${nextNote.sld ? ' SLD' : ''}`
                : `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • REST`;
            }
            if (midiDrag) { midiDrag.lastStepAbs = stepAbs; midiDrag.lastPitch = pitch; }
          }
          if (!isPatScope && d.midiClips[bar]) d.midiClips[bar].muted = false;
        }
        decks.A.midiDirty = true; decks.B.midiDirty = true;
        renderAllUI(); drawDeckMidiStrip(d);
      };

      if (mCvs) {
        mCvs.addEventListener('contextmenu', (e) => e.preventDefault());
        mCvs.addEventListener('mousedown', (e) => {
          e.preventDefault();
          state._midiPainting = true;
          midiDrag = { deck: getTargetDeck() };
          paintMidiAt(e, true);
        });
        mCvs.addEventListener('mousemove', (e) => {
          if (midiDrag) return;
          const rect = mCvs.getBoundingClientRect();
          const x = Math.max(0, Math.min(rect.width - 0.1, e.clientX - rect.left));
          const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
          const stepInWin = Math.max(0, Math.min(63, Math.floor((x / Math.max(1, rect.width)) * 64)));
          const bar = state.midiBarStart + Math.floor(stepInWin / 16), step = stepInWin % 16;
          if (state.midiTool === 'CUT') {
            state.midiHoverText = `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • CUT ${Math.round(yToCutVal(y, rect.height) * 100)}%`;
          } else {
            const p = yToMidiPitch(y, rect.height);
            state.midiHoverText = `B${String(bar + 1).padStart(3, '0')} S${String(step + 1).padStart(2, '0')} • ${p >= 0 ? midiNoteLabel(p) : 'REST'}`;
          }
          if ($mr('m303-read')) $mr('m303-read').textContent = state.midiHoverText;
        });
        window.addEventListener('mousemove', (e) => { if (midiDrag) paintMidiAt(e, false); });
        window.addEventListener('mouseup', () => {
          if (!midiDrag) return;
          state._midiPainting = false;
          const d = midiDrag.deck; midiDrag = null;
          if (d) syncManifestForDeck(d);
        });
      }

      const bindTool = (btnKey, toolVal) => {
        const el = $mr(`m303-tool-${btnKey}`);
        if (el) el.addEventListener('click', () => { state.midiTool = toolVal; renderAllUI(); });
      };
      bindTool('note', 'NOTE'); bindTool('acc', 'ACC'); bindTool('sld', 'SLD');
      bindTool('cut', 'CUT'); bindTool('mute', 'MUTE'); bindTool('erase', 'ERASE');

      $mr('m303-prev').addEventListener('click', () => {
        state.midiFollow = false;
        state.midiBarStart = Math.max(0, state.midiBarStart - 4);
        decks.A.midiDirty = true; decks.B.midiDirty = true;
        renderAllUI(); drawDeckMidiStrip(getTargetDeck());
      });
      $mr('m303-next').addEventListener('click', () => {
        const d = getTargetDeck();
        const maxWin = Math.max(0, Math.floor((Math.max(4, secToBeatPos(d, d.durationSec) / 4) - 1) / 4) * 4);
        state.midiFollow = false;
        state.midiBarStart = Math.min(maxWin, state.midiBarStart + 4);
        decks.A.midiDirty = true; decks.B.midiDirty = true;
        renderAllUI(); drawDeckMidiStrip(d);
      });
      $mr('m303-follow').addEventListener('click', () => {
        state.midiFollow = !state.midiFollow;
        const d = getTargetDeck();
        if (state.midiFollow) {
          const curBar = Math.floor(Math.max(0, secToBeatPos(d, getDeckPlaybackSec(d))) / 4);
          state.midiBarStart = Math.floor(curBar / 4) * 4;
          d.midiDirty = true;
        }
        renderAllUI(); drawDeckMidiStrip(d);
      });
      $mr('m303-scope').addEventListener('click', () => { state.midiScope = state.midiScope === 'BAR' ? 'PAT' : 'BAR'; renderAllUI(); });
      $mr('m303-scale').addEventListener('click', () => { state.midiScaleLock = !state.midiScaleLock; renderAllUI(); });
      $mr('m303-stamp').addEventListener('click', () => {
        const d = getTargetDeck();
        for (let b = 0; b < 4; b++) {
          d.midiClips[state.midiBarStart + b] = { muted: false, steps: active303Steps.map((s) => Object.assign({}, s)) };
        }
        d.midiDirty = true;
        state.midiHoverText = `STAMPED PAT ${state.synth303.patternIdx + 1} → BAR ${String(state.midiBarStart + 1).padStart(3, '0')}–${String(state.midiBarStart + 4).padStart(3, '0')}`;
        syncManifestForDeck(d); renderAllUI(); drawDeckMidiStrip(d);
      });
      $mr('m303-clr').addEventListener('click', () => {
        const d = getTargetDeck();
        for (let b = 0; b < 4; b++) {
          delete d.midiClips[state.midiBarStart + b];
          delete d.midiCutEnv[state.midiBarStart + b];
        }
        d.midiDirty = true;
        state.midiHoverText = `CLEARED BAR ${String(state.midiBarStart + 1).padStart(3, '0')}–${String(state.midiBarStart + 4).padStart(3, '0')}`;
        syncManifestForDeck(d); renderAllUI(); drawDeckMidiStrip(d);
      });
      $mr('m303-close').addEventListener('click', () => {
        state.midiStripOpen = false;
        renderAllUI();
        requestAnimationFrame(updateOverlayRectCache);
      });
      const toggleSynthLarge = () => {
        state.synthLarge = !state.synthLarge;
        decks.A.midiDirty = true; decks.B.midiDirty = true;
        renderAllUI();
        requestAnimationFrame(() => {
          updateOverlayRectCache();
          drawDeckMidiStrip(getTargetDeck());
        });
      };
      $mr('m303-size').addEventListener('click', toggleSynthLarge);
      $3('tb303-size-btn').addEventListener('click', toggleSynthLarge);
    }

    window.addEventListener('mousemove', (e) => {
      if (!dragState) return;
      const d = dragState.deck, rect = dragState.canvas.getBoundingClientRect(), x = e.clientX - rect.left, w = rect.width || 1;
      if (Math.abs(x - dragState.startX) > 4) dragState.moved = true;
      if (dragState.type === 'overview') {
        seekDeck(d, beatPosToSec(d, snapBeatFromX(d, x, w)));
      } else if (dragState.type === 'dj-grid') {
        const dx = x - dragState.lastX;
        dragState.lastX = x;
        const winSec = (d.zoomBars || 8) * (4 * 60 / Math.max(40, d.bpm));
        d.beatOriginSec += (dx / w) * winSec;
        d.bgDirty = true; d.ovDirty = true; d.midiDirty = true;
        drawDeckWaveform(d);
      } else if (dragState.type === 'dj-wave') {
        if (dragState.moved && (!d.isPlaying || e.shiftKey)) {
          const dx = x - dragState.lastX;
          dragState.lastX = x;
          const winSec = (d.zoomBars || 8) * (4 * 60 / Math.max(40, d.bpm));
          seekDeck(d, getDeckPlaybackSec(d) - (dx / w) * winSec);
        }
      } else if (dragState.type === 'cue' && dragState.cueRef && dragState.moved) {
        const bp = snapBeatFromX(d, x, w), nb = Math.floor(bp / 4), nbt = Math.round(bp) % 4;
        if (dragState.cueRef.bar !== nb || (dragState.cueRef.beat || 0) !== nbt) {
          dragState.cueRef.bar = nb; dragState.cueRef.beat = nbt;
          sortDeckCues(d); d.selectedCueIndex = d.cues.indexOf(dragState.cueRef);
          d.bgDirty = true; d.ovDirty = true; seekDeck(d, beatPosToSec(d, nb * 4 + nbt)); renderAllUI();
        }
      } else if (dragState.type === 'scrub') {
        seekDeck(d, beatPosToSec(d, snapBeatFromX(d, x, w)));
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (!dragState) return;
      const cur = dragState; dragState = null; const d = cur.deck;
      if (cur.type === 'overview') { syncManifestForDeck(d); return; }
      if (cur.type === 'dj-grid') {
        saveTrackGrid(d); syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d);
        return;
      }
      if (cur.type === 'dj-wave') {
        if (!cur.moved) {
          const rect = cur.canvas.getBoundingClientRect(), x = e.clientX - rect.left, w = rect.width || 1;
          const winSec = (d.zoomBars || 8) * (4 * 60 / Math.max(40, d.bpm));
          const centerX = w * (state.playheadRatio || 0.5);
          let targetSec = getDeckPlaybackSec(d) + ((x - centerX) / w) * winSec;
          if (state.snapMode !== 'FREE') {
            let bp = Math.max(0, secToBeatPos(d, targetSec));
            bp = state.snapMode === 'BAR' ? Math.round(bp / 4) * 4 : Math.round(bp);
            targetSec = beatPosToSec(d, bp);
          }
          seekDeck(d, Math.min(d.durationSec, Math.max(0, targetSec)));
        }
        renderAllUI();
        return;
      }
      if (cur.type === 'cue' && cur.moved) { syncManifestForDeck(d); if (cur.cueRef) previewIfLive(d, cur.cueRef); return; }
      if (cur.type === 'click' && !cur.moved) {
        const rect = cur.canvas.getBoundingClientRect(), x = e.clientX - rect.left, w = rect.width || 1;
        const bp = snapBeatFromX(d, x, w); seekDeck(d, beatPosToSec(d, bp));
        if (state.clickAction === 'CUE') {
          const bar = Math.floor(bp / 4), beat = Math.round(bp) % 4;
          const ex = d.cues.findIndex(c => c.bar === bar && (c.beat || 0) === beat);
          if (ex !== -1) { d.selectedCueIndex = ex; d.bgDirty = true; d.ovDirty = true; previewIfLive(d, d.cues[ex]); }
          else {
            const phrase = state.activePhrase || 'VERSE', def = PHRASE_DEFS[phrase] || PHRASE_DEFS.VERSE;
            const nc = { bar, beat, phrase, intensity: def.def, kickOff: Boolean(def.kickOff), clapOff: Boolean(def.clapOff), mode: 'INTENSITY' };
            updateCueLabel(nc); d.cues.push(nc); sortDeckCues(d);
            d.selectedCueIndex = d.cues.indexOf(nc); d.bgDirty = true; d.ovDirty = true; syncManifestForDeck(d); previewIfLive(d, nc);
          }
          renderAllUI(); drawDeckWaveform(d);
        } else {
          const enc = findCueAtBeat(d, Math.floor(bp / 4), Math.round(bp) % 4) || d.cues[0];
          if (enc) {
            d.selectedCueIndex = d.cues.indexOf(enc);
            d.bgDirty = true; d.ovDirty = true;
            previewIfLive(d, enc);
            renderAllUI(); drawDeckWaveform(d);
          }
        }
      }
    });

    // Mode switch, Skin Switcher, & top header wiring
    $d('cl-skin-btn').addEventListener('click', () => {
      state.skinId = SKIN_ORDER[(SKIN_ORDER.indexOf(state.skinId) + 1) % SKIN_ORDER.length];
      const sk = applySkinVariables(state.skinId);
      try { localStorage.setItem('miami_cue_skin', state.skinId); } catch (_e) {}
      decks.A.accentColor = sk.accentA;
      decks.B.accentColor = sk.accentB;
      decks.A.bgDirty = true;
      decks.B.bgDirty = true;
      decks.A.ovDirty = true;
      decks.B.ovDirty = true;
      decks.A.midiDirty = true;
      decks.B.midiDirty = true;
      lastVuCols.A.fill('');
      lastVuCols.B.fill('');
      renderAllUI();
      drawDeckWaveform(decks.A);
      if (state.djMode) { drawDeckWaveform(decks.B); drawS11VerticalScreen(); }
      if (callbacks.onSkinChanged) callbacks.onSkinChanged(sk);
    });
    $d('cl-dj-toggle').addEventListener('click', () => {
      state.djMode = !state.djMode;
      if (!state.djMode) { state.activeDeckId = 'A'; state.onAirDeck = 'A'; }
      decks.A.bgDirty = true; decks.B.bgDirty = true;
      applyCrossfadeGains();
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); if (state.djMode) { drawDeckWaveform(decks.B); drawS11VerticalScreen(); } paintXfade(); });
    });
    for (const p of [60, 50, 40, 30]) {
      const b = $d(`cl-split-${p}`);
      if (b) {
        b.addEventListener('click', () => {
          state.djSplitPct = p;
          applyDjSplitLayout(true);
          decks.A.bgDirty = true; decks.B.bgDirty = true;
          requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); paintXfade(); });
        });
      }
    }
    {
      const splitHandle = $d('dj-splitter-handle');
      let splitDragging = false;
      const updateSplitFromClientY = (clientY) => {
        const rawPct = (clientY / Math.max(300, window.innerHeight)) * 100;
        state.djSplitPct = Math.round(Math.min(68, Math.max(30, rawPct)) * 10) / 10;
        applyDjSplitLayout(true);
        decks.A.bgDirty = true; decks.B.bgDirty = true;
        updateOverlayRectCache();
        drawDeckWaveform(decks.A);
        if (state.djMode) drawDeckWaveform(decks.B);
      };
      if (splitHandle) {
        splitHandle.addEventListener('mousedown', (e) => {
          if (!state.djMode) return;
          e.preventDefault();
          splitDragging = true;
          splitHandle.classList.add('dragging');
        });
        splitHandle.addEventListener('dblclick', () => {
          if (!state.djMode) return;
          state.djSplitPct = 50;
          applyDjSplitLayout(true);
          decks.A.bgDirty = true; decks.B.bgDirty = true;
          requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); drawDeckWaveform(decks.B); paintXfade(); });
        });
        window.addEventListener('mousemove', (e) => {
          if (!splitDragging) return;
          updateSplitFromClientY(e.clientY);
        });
        window.addEventListener('mouseup', () => {
          if (!splitDragging) return;
          splitDragging = false;
          splitHandle.classList.remove('dragging');
          paintXfade();
        });
      }
    }
    function toggleSynthPlay(forceState) {
      ensureAudioCtx();
      const next = typeof forceState === 'boolean' ? forceState : !state.synthBeat;
      state.synthBeat = next;
      state.lastDrumStepAbs = -1;
      state.last303StepAbs = -1;
      state.last303RollAbs = -1;
      if (!next) {
        state.drum909.manualFillBar = -1;
        state.drum909.wasFillBar = false;
        silence303Voice();
        set909Playhead(-1);
      } else {
        const sDeck = decks[state.synthDeckId] || decks.A;
        state.synthFreeLastMs = performance.now();
        if (sDeck && sDeck.isPlaying) {
          state.synthFreeBeatPos = Math.max(0, secToBeatPos(sDeck, getDeckPlaybackSec(sDeck)));
        }
      }
      renderAllUI();
    }

    $d('cl-synth-btn').addEventListener('click', () => {
      ensureAudioCtx();
      state.synth303Open = !state.synth303Open;
      if (state.synth303Open) {
        state.midiStripOpen = true;
      } else if (!state.tr909Open) {
        state.synthBeat = false;
        silence303Voice();
        set909Playhead(-1);
      }
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); });
    });
    const toggle909Rack = (forceOpen) => {
      ensureAudioCtx();
      state.tr909Open = typeof forceOpen === 'boolean' ? forceOpen : !state.tr909Open;
      if (state.tr909Open) state.synthDrums = true;
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); });
    };
    function stopAndReturnSynth() {
      toggleSynthPlay(false);
      state.synthFreeBeatPos = 0;
      state.drum909.playBank = 0;
      state.midiBarStart = 0;
      const sDeck = decks[state.synthDeckId] || decks.A;
      if (sDeck) {
        sDeck.midiDirty = true;
        drawDeckMidiStrip(sDeck);
      }
      renderAllUI();
    }

    if ($d('cl-909-toggle')) $d('cl-909-toggle').addEventListener('click', () => toggle909Rack());
    if ($3('tb303-909ui-btn')) $3('tb303-909ui-btn').addEventListener('click', () => toggle909Rack());
    if ($3('tb303-rtz-btn')) $3('tb303-rtz-btn').addEventListener('click', stopAndReturnSynth);
    if ($3('tb303-play-btn')) $3('tb303-play-btn').addEventListener('click', () => toggleSynthPlay());
    if ($n9('n9-rtz-btn')) $n9('n9-rtz-btn').addEventListener('click', stopAndReturnSynth);
    if ($n9('n9-play-btn')) $n9('n9-play-btn').addEventListener('click', () => toggleSynthPlay());
    if ($n9('n9-power-btn')) $n9('n9-power-btn').addEventListener('click', () => { ensureAudioCtx(); state.synthDrums = !state.synthDrums; renderAllUI(); });
    if ($n9('n9-mode-btn')) $n9('n9-mode-btn').addEventListener('click', () => { state.drumMode = state.drumMode === 'FREE' ? 'CUE' : 'FREE'; renderAllUI(); });
    if ($n9('n9-pat-btn')) $n9('n9-pat-btn').addEventListener('click', () => { load909Preset(state.drum909.patIdx + 1); renderAllUI(); });
    if ($n9('n9-clr-btn')) $n9('n9-clr-btn').addEventListener('click', () => {
      const curGrid = get909Grid(state.drum909.editBank);
      for (const r of TR909_ROWS) curGrid[r.id] = new Array(16).fill(false);
      render909MatrixCells();
    });
    for (let b = 0; b < 9; b++) {
      const bankBtn = $n9(`n9-bank-${b}`);
      if (bankBtn) {
        bankBtn.addEventListener('click', () => {
          state.drum909.editBank = b;
          render909MatrixCells();
          if (state.synthBeat && b !== state.drum909.playBank) set909Playhead(-1);
          sync909BankButtons();
        });
      }
    }
    for (let l = 1; l <= 8; l++) {
      const lenBtn = $n9(`n9-len-${l}`);
      if (lenBtn) {
        lenBtn.addEventListener('click', () => {
          state.drum909.chainLen = l;
          if (state.drum909.playBank < 8) state.drum909.playBank = state.drum909.playBank % l;
          if (state.drum909.editBank < 8 && state.drum909.editBank >= l) {
            state.drum909.editBank = 0;
            render909MatrixCells();
          }
          sync909BankButtons();
        });
      }
    }
    if ($n9('n9-cpy-btn')) $n9('n9-cpy-btn').addEventListener('click', () => {
      const srcIdx = state.drum909.editBank;
      const dstIdx = srcIdx === 8 ? 0 : (srcIdx + 1) % 8;
      const srcGrid = get909Grid(srcIdx);
      const dstGrid = get909Grid(dstIdx);
      for (const r of TR909_ROWS) {
        dstGrid[r.id] = (srcGrid[r.id] || new Array(16).fill(false)).slice();
      }
      state.drum909.editBank = dstIdx;
      if (dstIdx < 8 && state.drum909.chainLen < dstIdx + 1) state.drum909.chainLen = dstIdx + 1;
      render909MatrixCells();
      sync909BankButtons();
    });
    if ($n9('n9-auto-btn')) $n9('n9-auto-btn').addEventListener('click', () => {
      const opts = [0, 2, 4, 8, 16];
      const d9 = state.drum909;
      d9.autoFillEvery = opts[(opts.indexOf(d9.autoFillEvery) + 1) % opts.length];
      sync909BankButtons();
    });
    if ($n9('n9-fill-btn')) $n9('n9-fill-btn').addEventListener('click', () => {
      ensureAudioCtx();
      const d9 = state.drum909;
      if (!state.synthBeat) {
        d9.fillArmed = !d9.fillArmed;
      } else if (d9.manualFillBar >= 0) {
        d9.manualFillBar = -1;
      } else {
        const curStep = Math.max(0, state.lastDrumStepAbs || 0);
        const curBarAbs = Math.floor(curStep / 16);
        d9.manualFillBar = (curStep % 16) <= 11 ? curBarAbs : (curBarAbs + 1);
      }
      sync909BankButtons();
    });
    if ($n9('n9-size-btn')) $n9('n9-size-btn').addEventListener('click', () => {
      state.tr909Large = !state.tr909Large;
      renderAllUI();
      requestAnimationFrame(updateOverlayRectCache);
    });
    if ($n9('n9-close-btn')) $n9('n9-close-btn').addEventListener('click', () => toggle909Rack(false));
    const toggleMidiStrip = () => {
      state.midiStripOpen = !state.midiStripOpen;
      decks.A.midiDirty = true; decks.B.midiDirty = true;
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); });
    };
    $d('cl-midi-toggle').addEventListener('click', toggleMidiStrip);
    $3('tb303-midi-btn').addEventListener('click', toggleMidiStrip);
    const toggleCircusLights = () => {
      state.synthLights = !state.synthLights;
      renderAllUI();
    };
    $d('cl-circus-toggle').addEventListener('click', toggleCircusLights);
    $3('tb303-circus-btn').addEventListener('click', toggleCircusLights);
    $d('cl-clips-toggle').addEventListener('click', () => {
      ensureAudioCtx();
      state.clipDeckOpen = !state.clipDeckOpen;
      if (state.clipDeckOpen) ensureClipDeckReady();
      decks.A.bgDirty = true; decks.B.bgDirty = true;
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); drawClipBayAllWaves(); });
    });
    $cb('cb-close-btn').addEventListener('click', () => {
      state.clipDeckOpen = false;
      decks.A.bgDirty = true; decks.B.bgDirty = true;
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); });
    });
    $cb('cb-quant-btn').addEventListener('click', () => {
      const q = ['BEAT', 'BAR', 'FREE'];
      state.clipQuant = q[(q.indexOf(state.clipQuant) + 1) % q.length];
      renderAllUI();
    });
    $cb('cb-route-btn').addEventListener('click', () => {
      const r = ['MSTR', 'A', 'B'];
      state.clipRoute = r[(r.indexOf(state.clipRoute) + 1) % r.length];
      applyClipRoute();
      renderAllUI();
    });
    $3('tb303-close-btn').addEventListener('click', () => {
      state.synth303Open = false;
      if (!state.tr909Open) {
        state.synthBeat = false;
        silence303Voice();
        set909Playhead(-1);
      }
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); });
    });
    $3('tb303-deck-btn').addEventListener('click', () => {
      ensureAudioCtx();
      state.synthDeckId = state.synthDeckId === 'A' ? 'B' : 'A';
      if (state.synthDeckId === 'B' && !state.djMode) {
        state.djMode = true;
        applyCrossfadeGains();
      }
      if (state.audioCtx && state.synth303.voice) ensure303Voice(decks[state.synthDeckId]);
      decks.A.midiDirty = true; decks.B.midiDirty = true;
      renderAllUI();
      requestAnimationFrame(() => { updateOverlayRectCache(); drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); });
    });
    $3('tb303-drums-btn').addEventListener('click', () => { state.synthDrums = !state.synthDrums; renderAllUI(); });
    $3('tb303-wave-btn').addEventListener('click', () => { state.synth303.wave = state.synth303.wave === 'sawtooth' ? 'square' : 'sawtooth'; renderAllUI(); });
    $3('tb303-sub-btn').addEventListener('click', () => { state.synth303.subOn = !state.synth303.subOn; update303FxParams(); renderAllUI(); });
    $3('tb303-env-btn').addEventListener('click', () => {
      const envs = ['BUTTER', 'SNAP', 'SWELL', 'WOW'];
      state.synth303.envMode = envs[(envs.indexOf(state.synth303.envMode) + 1) % envs.length];
      renderAllUI();
    });
    $3('tb303-lfo-btn').addEventListener('click', () => {
      const lfos = ['OFF', '2B', '1/4', '1/8'];
      state.synth303.lfoDiv = lfos[(lfos.indexOf(state.synth303.lfoDiv) + 1) % lfos.length];
      update303FxParams();
      renderAllUI();
    });
    $3('tb303-dlydiv-btn').addEventListener('click', () => {
      const divs = ['3/16', '1/8', '1/16'];
      state.synth303.delayDiv = divs[(divs.indexOf(state.synth303.delayDiv) + 1) % divs.length];
      update303FxParams();
      renderAllUI();
    });
    $3('tb303-mutate-btn').addEventListener('click', () => { state.synth303.mutateOn = !state.synth303.mutateOn; renderAllUI(); });
    const setChaosRoll = (active) => {
      if (state.synth303.chaosRoll === active) return;
      state.synth303.chaosRoll = active;
      update303FxParams();
      renderAllUI();
    };
    const rollBtn = $3('tb303-roll-btn');
    rollBtn.addEventListener('mousedown', (e) => { e.preventDefault(); ensureAudioCtx(); setChaosRoll(true); });
    rollBtn.addEventListener('touchstart', (e) => { e.preventDefault(); ensureAudioCtx(); setChaosRoll(true); }, { passive: false });
    window.addEventListener('mouseup', () => setChaosRoll(false));
    window.addEventListener('touchend', () => setChaosRoll(false));
    const select303BankPattern = (idx) => {
      const nextIdx = ((idx % TB303_PATTERNS.length) + TB303_PATTERNS.length) % TB303_PATTERNS.length;
      state.synth303.patternIdx = nextIdx;
      active303Steps = TB303_PATTERNS[nextIdx];
      state.midiHoverText = `BANK: ${TB303_PATTERN_BANK[nextIdx].name}`;
      decks.A.midiDirty = true; decks.B.midiDirty = true;
      renderAllUI(); drawDeckWaveform(decks[state.synthDeckId] || decks.A);
    };
    if (bankSel) {
      bankSel.addEventListener('change', (e) => select303BankPattern(Number(e.target.value) || 0));
    }
    $3('tb303-pat-btn').addEventListener('click', () => select303BankPattern(state.synth303.patternIdx + 1));
    $3('tb303-rate-btn').addEventListener('click', () => {
      const divs = [1, 2, 4];
      state.synth303.timeDiv = divs[(divs.indexOf(state.synth303.timeDiv || 1) + 1) % divs.length];
      state.last303StepAbs = -1;
      state.midiHoverText = state.synth303.timeDiv === 1 ? '303 RATE: 1x (16TH)' : `303 RATE: 1/${state.synth303.timeDiv}x HALF-TIME`;
      renderAllUI();
    });
    const TWIST_KEYS = ['cutoff', 'reso', 'envMod', 'decay', 'accent', 'overdrive', 'delayMix', 'feedback'];
    const select303TwistPreset = (idx) => {
      const s3 = state.synth303;
      const nextIdx = Math.max(0, Math.min(TB303_TWIST_BANK.length - 1, idx));
      if (s3.twistIdx === 0 && nextIdx > 0) {
        const snap = {};
        for (const k of TWIST_KEYS) snap[k] = s3[k];
        s3.twistSnapshot = snap;
      }
      s3.twistIdx = nextIdx;
      s3.twistManualLocks = {};
      if (nextIdx === 0 && s3.twistSnapshot) {
        for (const k of TWIST_KEYS) {
          const val = s3.twistSnapshot[k];
          if (typeof val === 'number') {
            s3[k] = val;
            if (knobs303[k]) knobs303[k].setValue(val);
          }
        }
        s3.twistSnapshot = null;
      } else if (nextIdx > 0) {
        const sd = decks[state.synthDeckId] || decks.A;
        const bp = getSynthActiveBeatPos(sd);
        const sc = findCueAtBeat(sd, Math.floor(bp / 4), Math.floor(bp) % 4);
        apply303TwistAtBeat(bp, sc);
      }
      update303FxParams();
      state.midiHoverText = nextIdx === 0 ? 'KNOB TWIST: MANUAL' : `TWIST: ${TB303_TWIST_BANK[nextIdx].name}`;
      renderAllUI(); drawDeckWaveform(decks[state.synthDeckId] || decks.A);
    };
    if (twistSel) {
      twistSel.addEventListener('change', (e) => select303TwistPreset(Number(e.target.value) || 0));
    }
    $3('tb303-rand-btn').addEventListener('click', () => { randomize303Pattern(); renderAllUI(); drawDeckWaveform(decks[state.synthDeckId] || decks.A); });
    $m('s11-mute-btn').addEventListener('click', () => { state.muted = !state.muted; applyCrossfadeGains(); renderAllUI(); });
    $d('cl-focus-a').addEventListener('click', () => { state.activeDeckId = 'A'; decks.A.bgDirty = true; decks.B.bgDirty = true; renderAllUI(); drawDeckWaveform(decks.A); drawDeckWaveform(decks.B); });
    $d('cl-focus-b').addEventListener('click', () => { state.activeDeckId = 'B'; decks.A.bgDirty = true; decks.B.bgDirty = true; renderAllUI(); drawDeckWaveform(decks.A); drawDeckWaveform(decks.B); });
    $d('cl-close-btn').addEventListener('click', () => setOpen(false));
    $d('cl-snap-mode').addEventListener('click', () => { const m = ['BAR', 'BEAT', 'FREE']; state.snapMode = m[(m.indexOf(state.snapMode) + 1) % m.length]; renderAllUI(); });
    if ($d('cl-quant-mode')) {
      $d('cl-quant-mode').addEventListener('click', () => {
        if (!state.quantEnabled) { state.quantEnabled = true; state.quantMode = 'BEAT'; }
        else if (state.quantMode === 'BEAT') { state.quantMode = 'BAR'; }
        else { state.quantEnabled = false; }
        renderAllUI();
      });
    }
    $d('cl-click-mode').addEventListener('click', () => { state.clickAction = state.clickAction === 'CUE' ? 'SEEK' : 'CUE'; renderAllUI(); });
    $d('cl-zoom-btn').addEventListener('click', () => {
      if (state.djMode) {
        const ad = decks[state.activeDeckId];
        const idx = ZOOM_BARS_STEPS.indexOf(ad.zoomBars || 8);
        setDeckZoomBars(ad, ZOOM_BARS_STEPS[(idx + 1) % ZOOM_BARS_STEPS.length]);
        return;
      }
      const z = [1, 2, 4, 8]; state.zoom = z[(z.indexOf(state.zoom) + 1) % z.length]; decks.A.bgDirty = true; decks.B.bgDirty = true; decks.A.midiDirty = true; decks.B.midiDirty = true; renderAllUI(); drawDeckWaveform(decks.A); drawDeckWaveform(decks.B);
    });

    $d('cl-rhythm-kick').addEventListener('click', () => { const d = decks[state.activeDeckId], c = getSelectedCue(d); if (!c) return; c.kickOff = !c.kickOff; c._rhythmLocked = true; updateCueLabel(c); syncManifestForDeck(d); previewIfLive(d, c); renderAllUI(); });
    $d('cl-rhythm-clap').addEventListener('click', () => { const d = decks[state.activeDeckId], c = getSelectedCue(d); if (!c) return; c.clapOff = !c.clapOff; c._rhythmLocked = true; updateCueLabel(c); syncManifestForDeck(d); previewIfLive(d, c); renderAllUI(); });
    const deleteActiveCue = () => {
      const d = decks[state.activeDeckId]; if (d.cues.length <= 1) return;
      d.cues.splice(d.selectedCueIndex, 1); d.selectedCueIndex = Math.max(0, d.selectedCueIndex - 1);
      d.bgDirty = true; d.ovDirty = true; syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d);
    };
    $d('cl-del-cue').addEventListener('click', deleteActiveCue);

    const cycleCueProp = (prop, opts) => {
      const d = decks[state.activeDeckId], c = getSelectedCue(d); if (!c) return;
      const nxt = opts[(opts.indexOf(c[prop] === undefined ? 'AUTO' : c[prop]) + 1) % opts.length];
      if (nxt === 'AUTO') delete c[prop]; else c[prop] = nxt;
      d.bgDirty = true; d.ovDirty = true;
      syncManifestForDeck(d); previewIfLive(d, c); renderAllUI(); drawDeckWaveform(d);
    };
    const bindResetAuto = (id, prop) => {
      const el = $d(id);
      if (!el) return;
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const d = decks[state.activeDeckId], c = getSelectedCue(d); if (!c) return;
        delete c[prop];
        d.bgDirty = true; d.ovDirty = true;
        syncManifestForDeck(d); previewIfLive(d, c); renderAllUI(); drawDeckWaveform(d);
      });
    };
    if ($d('cl-fx-dance')) {
      $d('cl-fx-dance').addEventListener('click', () => cycleCueProp('danceMode', ['AUTO', 'HOUSE', '2-STEP', 'SHIMMY', 'PATTERN', 'MJ', 'SALSA', 'CHAOS', 'FEELS']));
      bindResetAuto('cl-fx-dance', 'danceMode');
    }
    $d('cl-fx-scene').addEventListener('click', () => cycleCueProp('sceneId', ['AUTO', ...(callbacks.getSceneOrder ? callbacks.getSceneOrder() : ['CLUB', 'BEACH', 'ROOFTOP', 'VIKING', 'TOKYO', 'SALSA', 'TERRACE'])]));
    bindResetAuto('cl-fx-scene', 'sceneId');
    $d('cl-fx-lights').addEventListener('click', () => cycleCueProp('lightsMode', ['AUTO', 'OFF', '1', '2', '3']));
    bindResetAuto('cl-fx-lights', 'lightsMode');
    $d('cl-fx-laser').addEventListener('click', () => cycleCueProp('laserMode', ['AUTO', 'OFF', '1', '2', '3']));
    bindResetAuto('cl-fx-laser', 'laserMode');
    $d('cl-fx-smoke').addEventListener('click', () => cycleCueProp('smokeMode', ['AUTO', 'OFF', 'ON', 'PULSE']));
    bindResetAuto('cl-fx-smoke', 'smokeMode');
    $d('cl-fx-cryo').addEventListener('click', () => cycleCueProp('cryoMode', ['AUTO', 'OFF', 'BLAST', 'RIP']));
    bindResetAuto('cl-fx-cryo', 'cryoMode');
    $d('cl-fx-cameos').addEventListener('click', () => {
      const d = decks[state.activeDeckId], c = getSelectedCue(d); if (!c) return;
      if (c.cameos === undefined) c.cameos = true; else if (c.cameos === true) c.cameos = false; else delete c.cameos;
      d.bgDirty = true; d.ovDirty = true;
      syncManifestForDeck(d); previewIfLive(d, c); renderAllUI(); drawDeckWaveform(d);
    });
    bindResetAuto('cl-fx-cameos', 'cameos');
    $d('cl-fx-dancers').addEventListener('click', () => {
      const d = decks[state.activeDeckId], c = getSelectedCue(d); if (!c) return;
      if (c.dancers === undefined) c.dancers = false; else if (c.dancers === false) c.dancers = true; else delete c.dancers;
      d.bgDirty = true; d.ovDirty = true;
      syncManifestForDeck(d); previewIfLive(d, c); renderAllUI(); drawDeckWaveform(d);
    });
    bindResetAuto('cl-fx-dancers', 'dancers');
    $d('cl-fx-loose').addEventListener('click', () => cycleCueProp('looseness', ['AUTO', 0, 0.35, 0.7, 1.0]));
    bindResetAuto('cl-fx-loose', 'looseness');
    $d('cl-fx-jnco').addEventListener('click', () => cycleCueProp('jncoMode', ['AUTO', 'ON', 'OFF']));
    bindResetAuto('cl-fx-jnco', 'jncoMode');
    $d('cl-fx-break').addEventListener('click', () => cycleCueProp('breakStep', ['AUTO', 0, 1, 2, 3]));
    bindResetAuto('cl-fx-break', 'breakStep');
    for (const dk of ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS']) {
      const db = $d(`cl-dance-${dk.toLowerCase()}`);
      if (db) {
        db.addEventListener('click', () => {
          const d = decks[state.activeDeckId];
          if (!Array.isArray(d.dances)) d.dances = ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS'];
          const idx = d.dances.indexOf(dk);
          if (idx !== -1) {
            if (d.dances.length <= 1) return; // keep at least 1 dance active
            d.dances.splice(idx, 1);
          } else {
            d.dances.push(dk);
          }
          syncManifestForDeck(d);
          const curCue = getSelectedCue(d);
          if (curCue) previewIfLive(d, curCue);
          renderAllUI();
        });
      }
    }

    function importJsonCueMap(d, parsed, filename) {
      let mapObj = parsed, tid = d.trackId;
      if (parsed && parsed.trackCueMaps && typeof parsed.trackCueMaps === 'object') {
        const ks = Object.keys(parsed.trackCueMaps); if (ks.length > 0) { tid = ks[0]; mapObj = parsed.trackCueMaps[tid]; }
      }
      if (!mapObj || !Array.isArray(mapObj.cues)) return;
      d.trackId = tid || (filename ? filename.replace(/\.json$/i, '') : d.trackId);
      d.trackName = mapObj.title || d.trackId;
      if (typeof mapObj.bpm === 'number') d.bpm = mapObj.bpm;
      if (typeof mapObj.beatOriginSec === 'number') d.beatOriginSec = mapObj.beatOriginSec;
      if (typeof mapObj.gridLocked === 'boolean') d.gridLocked = mapObj.gridLocked;
      if (typeof mapObj.mainCueSec === 'number') d.mainCueSec = mapObj.mainCueSec;
      d.hotcues = (Array.isArray(mapObj.hotcues) && mapObj.hotcues.length === 8)
        ? mapObj.hotcues.map((h) => h ? Object.assign({}, h) : null)
        : new Array(8).fill(null);
      saveTrackGrid(d);
      d.cues = mapObj.cues.map((c) => {
        const phrase = PHRASE_DEFS[c.phrase] ? c.phrase : 'VERSE';
        const def = PHRASE_DEFS[phrase];
        const kickOff = typeof c.kickOff === 'boolean' ? c.kickOff : Boolean(def.kickOff);
        const clapOff = typeof c.clapOff === 'boolean' ? c.clapOff : (typeof c.noClap === 'boolean' ? c.noClap : Boolean(def.clapOff));
        const copy = Object.assign({}, c, { bar: Math.max(0, Number(c.bar) || 0), beat: Math.max(0, Math.min(3, Number(c.beat) || 0)), phrase, intensity: clampToPhrase(phrase, c.intensity), kickOff, clapOff });
        if (copy.danceMode === 'AUTO') delete copy.danceMode;
        updateCueLabel(copy); return copy;
      });
      d.midiClips = (mapObj.midiClips && typeof mapObj.midiClips === 'object') ? mapObj.midiClips : {};
      d.midiCutEnv = (mapObj.midiCutEnv && typeof mapObj.midiCutEnv === 'object') ? mapObj.midiCutEnv : {};
      d.dances = global.StageDancers && global.StageDancers.normalizeDanceRepertoire
        ? global.StageDancers.normalizeDanceRepertoire(mapObj.dances)
        : (Array.isArray(mapObj.dances) && mapObj.dances.length ? mapObj.dances.slice() : ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS']);
      sortDeckCues(d); d.selectedCueIndex = 0; d.bgDirty = true; d.ovDirty = true; d.midiDirty = true;
      syncManifestForDeck(d); renderAllUI(); drawDeckWaveform(d);
    }

    function buildExportPayload(targetDeck) {
      const d = targetDeck || decks[state.activeDeckId];
      sortDeckCues(d);
      const entry = {
        title: d.trackName, bpm: d.bpm, beatOriginSec: Number(d.beatOriginSec.toFixed(4)), onEnd: 'loop',
        dances: (Array.isArray(d.dances) && d.dances.length ? d.dances : ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS']).slice(),
        cues: d.cues.map((c) => {
          const e = { bar: Math.max(0, c.bar || 0), beat: Math.max(0, c.beat || 0), phrase: c.phrase, intensity: c.intensity, kickOff: Boolean(c.kickOff), clapOff: Boolean(c.clapOff), mode: 'INTENSITY' };
          if (c.danceMode && c.danceMode !== 'AUTO') e.danceMode = c.danceMode;
          if (c.sceneId) e.sceneId = c.sceneId; if (c.lightsMode) e.lightsMode = c.lightsMode;
          if (c.laserMode) e.laserMode = c.laserMode; if (c.smokeMode) e.smokeMode = c.smokeMode;
          if (c.cryoMode) e.cryoMode = c.cryoMode;
          if (typeof c.cameos === 'boolean') e.cameos = c.cameos;
          if (typeof c.dancers === 'boolean') e.dancers = c.dancers;
          if (typeof c.looseness === 'number') e.looseness = c.looseness;
          if (c.jncoMode && c.jncoMode !== 'AUTO') e.jncoMode = c.jncoMode;
          if (typeof c.breakStep === 'number' && c.breakStep > 0) e.breakStep = c.breakStep;
          return e;
        })
      };
      if (d.gridLocked) entry.gridLocked = true;
      if (d.mainCueSec && d.mainCueSec > 0.001) entry.mainCueSec = Number(d.mainCueSec.toFixed(4));
      if (Array.isArray(d.hotcues) && d.hotcues.some(Boolean)) entry.hotcues = d.hotcues.map((h) => h ? Object.assign({}, h) : null);
      if (d.midiClips && Object.keys(d.midiClips).length > 0) entry.midiClips = d.midiClips;
      if (d.midiCutEnv && Object.keys(d.midiCutEnv).length > 0) entry.midiCutEnv = d.midiCutEnv;
      return { trackCueMaps: { [d.trackId]: entry } };
    }

    $d('cl-export-btn').addEventListener('click', () => {
      const d = decks[state.activeDeckId];
      const blob = new Blob([JSON.stringify(buildExportPayload(d), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `${d.trackId.toLowerCase()}-cuemap.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      syncManifestForDeck(d); $d('cl-preset-read').textContent = `EXPORTED DECK ${d.id}!`; setTimeout(renderAllUI, 1400);
    });

    window.addEventListener('resize', () => {
      decks.A.bgDirty = true; decks.B.bgDirty = true;
      decks.A.ovDirty = true; decks.B.ovDirty = true;
      decks.A.midiDirty = true; decks.B.midiDirty = true;
      updateOverlayRectCache();
      if (state.isOpen) { drawDeckWaveform(decks.A); if (state.djMode) drawDeckWaveform(decks.B); }
    });

    window.addEventListener('keydown', (e) => {
      if (!state.isOpen || e.metaKey || e.ctrlKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const d = decks[state.activeDeckId];
      if (e.code === 'Space') { e.preventDefault(); toggleDeckPlay(d); return; }
      if (e.key === 'l' || e.key === 'L') { cycleLoopForDeck(d, d.loopMode === 'OFF' ? 'PHRASE' : 'OFF'); return; }
      if (e.key === 'm' || e.key === 'M') { state.muted = !state.muted; applyCrossfadeGains(); renderAllUI(); return; }
      if (!state.djMode) {
        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteActiveCue(); }
        return;
      }
      if (e.repeat) return;
      if (e.code === 'Minus') { stepDeckZoom(d, 1); return; }
      if (e.code === 'Equal') { stepDeckZoom(d, -1); return; }
      for (const dkId of ['A', 'B']) {
        const km = DJ_KEYMAP[dkId], target = decks[dkId], ctrl = deckCtrl[dkId];
        if (!km || !ctrl) continue;
        if (e.code === km.cue) { e.preventDefault(); ctrl.cueDown(); return; }
        if (e.code === km.play) { e.preventDefault(); state.activeDeckId = dkId; toggleDeckPlay(target); return; }
        if (e.code === km.jumpBack) { e.preventDefault(); ctrl.beatJump(e.shiftKey ? -16 : (e.altKey ? -1 : -4)); return; }
        if (e.code === km.jumpFwd) { e.preventDefault(); ctrl.beatJump(e.shiftKey ? 16 : (e.altKey ? 1 : 4)); return; }
        const hcIdx = km.hotcues.indexOf(e.code);
        if (hcIdx !== -1 && e.shiftKey === km.requireShiftForHotcues) {
          e.preventDefault();
          ctrl.hcDown(hcIdx, e.altKey);
          return;
        }
      }
    });
    window.addEventListener('keyup', (e) => {
      if (!state.isOpen || !state.djMode) return;
      for (const dkId of ['A', 'B']) {
        const km = DJ_KEYMAP[dkId], ctrl = deckCtrl[dkId];
        if (!km || !ctrl) continue;
        if (e.code === km.cue) ctrl.cueUp();
        const hcIdx = km.hotcues.indexOf(e.code);
        if (hcIdx !== -1) ctrl.hcUp(hcIdx);
      }
    });

    function setOpen(open) {
      state.isOpen = Boolean(open);
      deckEl.classList.toggle('open', state.isOpen);
      mixerEl.classList.toggle('open', state.isOpen && state.djMode);
      if (document.body) {
        document.body.classList.toggle('cl-dj-open', state.isOpen && state.djMode);
        document.body.classList.toggle('cl-clips-open', state.isOpen && state.clipDeckOpen);
      }
      if (state.isOpen) {
        decks.A.bgDirty = true; decks.B.bgDirty = true;
        decks.A.ovDirty = true; decks.B.ovDirty = true;
        syncManifestForDeck(decks[state.onAirDeck]);
        renderAllUI();
        requestAnimationFrame(() => {
          updateOverlayRectCache();
          drawDeckWaveform(decks.A);
          if (state.djMode) drawDeckWaveform(decks.B);
        });
      } else {
        updateOverlayRectCache();
      }
      if (callbacks.onOpenChanged) callbacks.onOpenChanged(state.isOpen);
    }

    function tickPlayback() {
      const anySynthOrClip = state.synthBeat || clipSlots.some((s) => s.isPlaying || s.vuSmooth > 0);
      if (!state.isOpen && !decks.A.isPlaying && !decks.B.isPlaying && !anySynthOrClip) return null;
      if (state.isOpen) {
        const aBusy = decks.A.isPlaying || decks.A.bgDirty || (state.djMode && decks.A.vuSmooth > 0) || (state.synthBeat && state.synthDeckId === 'A');
        const bBusy = state.djMode && (decks.B.isPlaying || decks.B.bgDirty || decks.B.vuSmooth > 0 || (state.synthBeat && state.synthDeckId === 'B'));
        if (aBusy) drawDeckWaveform(decks.A);
        if (bBusy) drawDeckWaveform(decks.B);
        const sDeckObj = decks[state.synthDeckId] || decks.A;
        if (state.midiStripOpen && !aBusy && !bBusy && (state.synthBeat || sDeckObj.midiDirty)) {
          drawDeckMidiStrip(sDeckObj);
        }
        if (state.djMode && (decks.A.isPlaying || decks.B.isPlaying || s11Dirty)) {
          drawS11VerticalScreen();
        }
      } else {
        if (decks.A.isPlaying) getDeckPlaybackSec(decks.A);
        if (decks.B.isPlaying) getDeckPlaybackSec(decks.B);
      }
      renderClipDeckFrame();

      const anyClipPlaying = clipSlots.some((s) => s.isPlaying);
      if (state.synthBeat || anyClipPlaying) {
        const sDeck = decks[state.synthDeckId] || decks.A;
        const nowMs = performance.now();
        let sBeatPos;
        if (sDeck.isPlaying) {
          sBeatPos = Math.max(0, secToBeatPos(sDeck, getDeckPlaybackSec(sDeck)));
          state.synthFreeBeatPos = sBeatPos;
          state.synthFreeLastMs = nowMs;
        } else {
          const dtSec = state.synthFreeLastMs ? Math.max(0, Math.min(0.1, (nowMs - state.synthFreeLastMs) / 1000)) : 0;
          state.synthFreeLastMs = nowMs;
          state.synthFreeBeatPos += dtSec * (getMasterBpm() / 60);
          sBeatPos = state.synthFreeBeatPos;
        }
        if (state.synthBeat) {
          const sCue = sDeck.isPlaying
            ? findCueAtBeat(sDeck, Math.floor(sBeatPos / 4), Math.floor(sBeatPos) % 4)
            : null;
          if (state.synth303.twistIdx > 0) {
            apply303TwistAtBeat(sBeatPos, sCue);
            update303FxParams();
          }
          if (state.synth303.chaosRoll) {
            const curRollAbs = Math.floor(sBeatPos * 8); // 1/32nd-note acid ratchet!
            if (curRollAbs !== state.last303RollAbs) {
              state.last303RollAbs = curRollAbs;
              update303FxParams();
              const octBump = curRollAbs % 2 === 1 ? 12 : 0;
              trigger303StepSound(state.synth303.lastMidi + octBump, true, false, sDeck, 1.45);
              if (state.synthDrums && !(state.drumMode === 'CUE' && sCue && sCue.clapOff)) trigger909DrumHit('SNARE', sDeck);
            }
          } else {
            const curDrumAbs = Math.floor(sBeatPos * 4);
            if (curDrumAbs !== state.lastDrumStepAbs) {
              state.lastDrumStepAbs = curDrumAbs;
              triggerDrumStep(curDrumAbs, sDeck, sCue);
            }
            const curAcidAbs = Math.floor((sBeatPos * 4) / (state.synth303.timeDiv || 1));
            if (curAcidAbs !== state.last303StepAbs) {
              state.last303StepAbs = curAcidAbs;
              update303FxParams();
              triggerAcidStep(curAcidAbs, sDeck, sCue);
            }
          }
        }
      } else {
        state.synthFreeLastMs = 0;
      }

      // Decay audio-reactive light envelopes cleanly every frame
      const env = state.fxEnv;
      env.acidAccent = env.acidAccent > 0.01 ? env.acidAccent * 0.84 : 0;
      env.acidStep = env.acidStep > 0.01 ? env.acidStep * 0.88 : 0;
      env.drumKick = env.drumKick > 0.01 ? env.drumKick * 0.78 : 0;
      env.drumClap = env.drumClap > 0.01 ? env.drumClap * 0.76 : 0;
      const sDeck = decks[state.synthDeckId] || decks.A;
      const synthLive = Boolean(state.synthBeat);
      const onDeck = decks[state.onAirDeck] || decks.A;
      const synthFx = state.synthLights && (synthLive || anyClipPlaying || onDeck.isPlaying)
        ? {
            active: Boolean(synthLive || anyClipPlaying || env.vu > 0.04 || env.acidStep > 0.04 || env.drumKick > 0.04),
            acidAccent: env.acidAccent,
            acidStep: env.acidStep,
            acidCut: synthLive ? state.synth303.cutoff : env.acidCut,
            acidPitch: Math.max(0, Math.min(1, ((state.synth303.lastMidi || 33) - 33) / 24)),
            drumKick: env.drumKick,
            drumClap: env.drumClap,
            clipVu: env.clipVu,
            vu: Math.max(onDeck.vuSmooth || 0, env.clipVu || 0),
            isRoll: Boolean(synthLive && state.synth303.chaosRoll)
          }
        : null;
      if (synthFx) {
        synthFx.active = Boolean(synthLive || anyClipPlaying || synthFx.vu > 0.04 || env.acidStep > 0.04 || env.drumKick > 0.04);
      }

      if (!onDeck.isPlaying) {
        if (state.synthBeat || anyClipPlaying) {
          const synthBpm = getMasterBpm();
          const bp = Math.max(0, state.synthFreeBeatPos || 0);
          return {
            isPlaying: true,
            onAirDeck: onDeck.id,
            isSyncedToGlobal: true,
            bpm: synthBpm,
            totalBeats: bp,
            beatPhase: bp % 1,
            beatInBar: Math.floor(bp) % 4,
            totalBars: Math.floor(bp / 4),
            loopLenBeats: 0,
            triggeredCue: null,
            synthFx
          };
        }
        return synthFx ? { isPlaying: false, synthFx } : null;
      }
      const d = onDeck;

      const sec = getDeckPlaybackSec(d);
      const loop = getActiveLoopRangeSec(d);
      const beatPos = Math.max(0, secToBeatPos(d, sec));
      const loopLenBeats = loop ? Math.max(0.25, ((loop.endSec - loop.startSec) * d.bpm) / 60.0) : 0;
      const totalBars = Math.floor(beatPos / 4), beatInBar = Math.floor(beatPos) % 4, beatPhase = beatPos % 1;

      const matched = findCueAtBeat(d, totalBars, beatInBar);

      let triggeredCue = null;
      if (matched) {
        const key = `${d.id}:${matched.bar}:${matched.beat || 0}:${matched.phrase}:${matched.intensity}:${Boolean(matched.kickOff)}:${Boolean(matched.clapOff)}`;
        if (key !== d.lastTriggeredCueKey) { d.lastTriggeredCueKey = key; triggeredCue = matched; }
      }

      return {
        isPlaying: true,
        onAirDeck: d.id,
        isSyncedToGlobal: d.syncToMaster,
        bpm: d.syncToMaster ? getMasterBpm() : d.bpm,
        totalBeats: beatPos,
        beatPhase,
        beatInBar,
        totalBars,
        loopLenBeats,
        triggeredCue,
        trackDances: (d.dances || ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS']).slice(),
        synthFx
      };
    }

    function isPointInOverlay(xPx, yPx) {
      if (!state.isOpen) return false;
      const hit = (r) => r && xPx >= r.left - 6 && xPx <= r.right + 6 && yPx >= r.top - 6 && yPx <= r.bottom + 6;
      return hit(cachedDeckRect) || hit(cachedMixerRect) || hit(cached303Rect) || hit(cachedMidiRect) || hit(cachedClipRect) || hit(cached909Rect);
    }

    return {
      state, decks, PHRASE_DEFS, setOpen, toggleOpen: () => setOpen(!state.isOpen),
      getDeckTopPx: () => (cachedDeckRect ? cachedDeckRect.top : Infinity),
      getStageHeightPx,
      isPointInOverlay, tickPlayback, buildExportPayload
    };
  }

  global.StageCueLab = { createCueLab, PHRASE_DEFS };
})(window);
