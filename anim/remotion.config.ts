import {Config} from '@remotion/cli/config';

// Chrome's default GL backend hangs on our Mac before the first frame; ANGLE renders (lessons.md, 2026-12-09).
Config.setChromiumOpenGlRenderer('angle');
