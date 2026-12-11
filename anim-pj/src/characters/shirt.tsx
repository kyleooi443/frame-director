import {INK, Line, Part, type View} from './ink';

/** Plain untucked collarless shirt, worn by Pepe and Paciano. */
export const Shirt: React.FC<{view: View; color: string; light: string; band: string}> = ({view, color, light, band}) => {
  if (view === 'side') {
    return (
      <>
        <Part id="shirt" d="M-34 340 C-78 356 -94 398 -96 452 C-96 530 -100 610 -106 690 C-56 712 60 714 114 692 C106 610 104 530 102 460 C100 398 86 358 46 342 Z" fill={color} light={light} shade={0.3}>
          <Line d="M-88 420 C-78 470 -78 530 -84 580" w={3} />
          <Line d="M92 596 C72 612 52 616 36 612" />
          <Line d="M-90 640 C-76 650 -60 652 -46 648" w={3} />
        </Part>
        <Part id="neckband" d="M-72 336 L48 336 L46 360 C6 378 -36 384 -72 374 Z" fill={band} shade={0.3} ink={7} />
      </>
    );
  }
  return (
    <>
      <Part id="shirt" d="M0 342 L-64 346 C-106 352 -124 370 -128 402 C-132 500 -134 600 -144 690 C-96 712 -40 714 0 708 C40 714 96 712 144 690 C134 600 132 500 128 402 C124 370 106 352 64 346 Z" fill={color} light={light} shade={0.3}>
        {view === 'front' ? (
          <>
            <Line d="M-14 384 V560 H16 V384" w={4} />
            {[420, 468, 516].map((y) => <circle key={y} cx={1} cy={y} r={5} fill={INK} />)}
            <Line d="M-30 600 C-50 612 -72 618 -92 616" />
            <Line d="M36 590 C58 606 78 612 98 610" w={3} />
          </>
        ) : (
          <>
            <Line d="M-96 420 C-40 436 40 436 96 420" />
            <Line d="M-20 432 C-26 520 -24 600 -30 660" w={3} />
            <Line d="M22 432 C28 510 24 580 32 640" w={3} />
          </>
        )}
      </Part>
      <Part id="neckband" d={view === 'front' ? 'M-58 334 H58 C54 372 26 392 0 396 C-26 392 -54 372 -58 334 Z' : 'M-58 334 H58 L58 366 C24 380 -24 380 -58 366 Z'} fill={band} shade={0.3} ink={7} />
    </>
  );
};
