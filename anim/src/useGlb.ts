import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {Group} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

// Load a .glb from media/ (Remotion's public folder, see remotion.config.ts) and hold the render until it is ready.
export const useGlb = (path: string): Group | null => {
  const [scene, setScene] = useState<Group | null>(null);
  const [handle] = useState(() => delayRender(`Loading ${path}`));
  useEffect(() => {
    new GLTFLoader().load(
      staticFile(path),
      (gltf) => {
        setScene(gltf.scene);
        continueRender(handle);
      },
      undefined,
      (err) => cancelRender(err),
    );
  }, [path, handle]);
  return scene;
};
