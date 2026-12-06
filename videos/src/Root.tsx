import {Composition} from 'remotion';
import {Demo, DEMO_FRAMES} from './Demo';

/** Las mismas escenas en dos formatos: horizontal (PC y presentación) y vertical (celular). */
export const Root: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={DEMO_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="DemoVertical" component={Demo} durationInFrames={DEMO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
