import {Config} from '@remotion/cli/config';

// Chrome's default GL backend hangs on our Mac before the first frame; ANGLE renders (lessons.md, 2026-12-09).
Config.setChromiumOpenGlRenderer('angle');
// Serve the repo's media/ folder (not in git) as the public folder, so staticFile('characters/...') works.
Config.setPublicDir('../media');
// Render at 3840x2160, twice the 1920x1080 layout. For a quick preview, add --scale=0.5 to the command.
Config.setScale(2);
// Higher frame quality than Remotion's default of 80, so ink edges stay clean.
Config.setJpegQuality(95);
Config.setCrf(16);
