import {continueRender, delayRender, staticFile} from 'remotion';

// Palette taken from the reference's warm parchment maps (see docs/pilot/shotlist.md, "Look").
export const C = {
  paper: '#e9dcbc',
  paperDark: '#d8c69d',
  ink: '#2b221c',
  red: '#b3352b',
  sea: '#9fb7c8',
  seaDeep: '#86a3b8',
  land: '#e6d3a5',
  landEdge: '#7d6a4f',
  ph: '#df7e66',
  spain: '#e2b45a',
  yellow: '#f2c230',
  night: '#14151b',
};

// Type (2026-12-10, after a search for faces that fit the Rizal era; all SIL OFL from Google Fonts, see licenses.csv):
// Bodoni Moda for titles: the Didone style that 19th-century Spanish printing took from Bodoni.
// Old Standard TT for text and labels: drawn after late-19th-century "Modern" book type, the type of Rizal's own books.
// Pinyon Script for handwriting: a copperplate hand, as in the period's letters and registers.
// Funnel Sans for the present-day screens of Act V (the team's own sites use it).
export const F = {
  title: 'BodoniModa',
  label: 'OldStandard',
  body: 'OldStandard',
  serif: 'OldStandard',
  script: 'PinyonScript',
  ui: 'FunnelSans',
};

const FONTS: [string, string, string, string][] = [
  [F.title, 'fonts/BodoniModa.ttf', '400 900', 'normal'],
  [F.title, 'fonts/BodoniModa-Italic.ttf', '400 900', 'italic'],
  [F.body, 'fonts/OldStandard-Regular.ttf', '400', 'normal'],
  [F.body, 'fonts/OldStandard-Italic.ttf', '400', 'italic'],
  [F.body, 'fonts/OldStandard-Bold.ttf', '700', 'normal'],
  [F.script, 'fonts/PinyonScript-Regular.ttf', '400', 'normal'],
  [F.ui, 'fonts/FunnelSans.ttf', '300 800', 'normal'],
];

// Load fonts once, before the first frame is captured, so no frame renders with a fallback font.
const handle = delayRender('fonts');
Promise.all(
  FONTS.map(([family, file, weight, style]) =>
    new FontFace(family, `url(${staticFile(file)})`, {weight, style}).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(handle));
