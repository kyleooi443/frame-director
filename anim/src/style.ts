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

export const F = {
  title: 'NotoSerifDisplay',
  label: 'NotoSansXCond',
  body: 'NotoSans',
  serif: 'NotoSerif',
};

const FONTS: [string, string, string, string][] = [
  [F.title, 'fonts/NotoSerifDisplay-Black.ttf', '900', 'normal'],
  [F.title, 'fonts/NotoSerifDisplay-Regular.ttf', '400', 'normal'],
  [F.title, 'fonts/NotoSerifDisplay-Italic.ttf', '400', 'italic'],
  [F.label, 'fonts/NotoSans-ExtraCondensedBlack.ttf', '900', 'normal'],
  [F.body, 'fonts/NotoSans-SemiBold.ttf', '600', 'normal'],
  [F.body, 'fonts/NotoSans-Bold.ttf', '700', 'normal'],
  [F.serif, 'fonts/NotoSerif-Regular.ttf', '400', 'normal'],
  [F.serif, 'fonts/NotoSerif-Italic.ttf', '400', 'italic'],
];

// Load fonts once, before the first frame is captured, so no frame renders with a fallback font.
const handle = delayRender('fonts');
Promise.all(
  FONTS.map(([family, file, weight, style]) =>
    new FontFace(family, `url(${staticFile(file)})`, {weight, style}).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(handle));
