import {createContext, useContext} from 'react';

/** True while the clean clips are drawn: the picture alone, without anything laid over it. */
export const Clean = createContext(false);

/** Things laid over the picture: captions, names, titles, labels and cards. The clean clips leave them out. Text written on a paper, map, board or phone in the scene is not an overlay. */
export const Overlay: React.FC<{children: React.ReactNode}> = ({children}) => (useContext(Clean) ? null : <>{children}</>);
