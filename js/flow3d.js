/* ===== Signal field =====
 * One canvas and one treatment on every page: the 2D traces in atmosphere.js.
 * Reduced motion draws nothing and leaves the CSS wash. No per-page scene
 * switch and no WebGL import.
 */

const canvas = document.getElementById('flow3d');
if (!canvas) throw new Error('no canvas');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = window.matchMedia('(pointer: coarse)').matches;

document.body.dataset.scene = 'flow';
delete document.body.dataset.tone;
document.body.dataset.sceneActive = 'flow';

const { startAtmosphere } = await import('./atmosphere.js');
startAtmosphere(canvas, { reduced, coarse });
