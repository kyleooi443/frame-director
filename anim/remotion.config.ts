import {Config} from '@remotion/cli/config';

// GL backend per machine (lessons.md): the Mac hangs on Chrome's default and needs ANGLE;
// the Linux edit machine (AMD iGPU) cannot create a WebGL context with ANGLE but works with Vulkan.
Config.setChromiumOpenGlRenderer(process.platform === 'linux' ? 'vulkan' : 'angle');
// Images, fonts, narration and .glb files live in media/ (not in git); serve it as the public folder.
Config.setPublicDir('../media');
