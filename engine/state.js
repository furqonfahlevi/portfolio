import { address } from './places.js';
// What the parts of the engine share: where the visitor is, what is open, and how the picture is framed.
const lost = address() === 'lost'; // an address that does not exist is Home with an empty frame in front of it (lost.js)
export const state = {
  here: lost ? 'home' : address(),
  lost,
  jump: false, // the camera goes straight to its new place
  homeY: 0, // how far Home was scrolled when it was left, for the Back button
  menu: false, // the menu is open

  // Home
  p: 0, // how far the camera has come: 1 is the entrance of the building, see building.js
  walked: 0, // how far along the corridor
  homing: null, // the way back to the front, 0 to 1
  lamps: [
    [0, 0],
    [0, 0]
  ], // how far the lamps were dragged, in metres on the floor
  lean: [0, 0], // how far the lamps lean towards the mouse

  // Works
  work: -1, // the work that is open, -1 for none
  pointed: -1, // the work pointed at on the wall
  stand: null, // where the camera is
  shown: Array(7).fill(1), // how much of each work shows

  // reading a designed work
  read: 0, // how far the text has come up, 0 to 1
  note: null, // the paragraph that is read now: its element, its part, its stretch of the story
  next: null, // the paragraph that takes its place as soon as the scroll stays with it
  leaving: false, // the text is on its way out

  // Contact
  hour: 12, // in Jakarta
  dusk: 0,

  // the picture
  W: 0,
  H: 0, // its size in pixels; H is the part the framing is made for
  dirty: false, // something changed, so it has to be drawn again
  drawn: null, // called when the next picture is there
  pull: 0, // while the menu is open the camera stands a step back
  creep: false, // that step is almost done
  project: null, // turns a point in the room into one on the screen; null without 3D
  // set by the loop once there is 3D
  wake: () => {}, // draw until everything stands still
  redo: () => {}, // the same picture, from its first sample
  again: () => {}, // back at the front, without the walk through every room
  shot: () => {} // the picture on screen, ready to be copied in the same moment
};
export const flat = () => document.body.classList.contains('flat'), // no 3D here: sketches instead, see sketches.js
  tall = () => innerWidth < innerHeight;
