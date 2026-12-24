import { marks } from './pen.js';
import journey from './journey.js';
import mail from './mail.js';
import proxy from './proxy.js';
import trial from './trial.js';
// The designed works, drawn by code: the number of the work, and its drawing.
export const DRAWINGS = { 0: journey, 3: mail, 5: proxy, 6: trial };
// draws one of them at a moment of its story; a is how far the architecture around it has grown
export const drawWork = (c, i, t, a = 0) => {
  const g = c.getContext('2d'),
    k = c.width / 1280;
  g.save();
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, 1281, 721);
  marks.length = 0;
  DRAWINGS[i].draw(g, t, a);
  g.restore();
  return g;
};
