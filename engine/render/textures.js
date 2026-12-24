import { ROOM } from '../scene/building.js';
import { DRAWINGS, drawWork } from '../drawings/index.js';
import { gl } from './gl.js';
import { picture } from '../scene/statue.js';
const BUILT = [1, 2, 4]; // the works whose picture is in FILES, in the same order
// The seven pictures: four are drawn here, three were loaded.
export const pictures = async art => {
  await Promise.race([
    Promise.all(
      ['700 40px Geist', "500 40px 'JetBrains Mono'", "40px 'Geist Mono'"].map(f => document.fonts.load(f))
    ).catch(() => {}),
    new Promise(f => setTimeout(f, 2500))
  ]);
  return Promise.all(
    ROOM.map(async (_, k) => {
      if (DRAWINGS[k]) {
        const c = document.createElement('canvas');
        c.width = 1280;
        c.height = 720;
        const g = drawWork(c, k, 0);
        g.globalCompositeOperation = 'destination-over';
        g.fillRect(0, 0, 1280, 720);
        return c;
      }
      return picture(art[BUILT.indexOf(k)]);
    })
  );
};
// Hung on the wall, one layer each.
export const hangWorks = art => {
  const at = gl.createTexture();
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, at);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, 1280, 720, 7);
  art.forEach((m, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 1280, 720, 1, gl.RGBA, gl.UNSIGNED_BYTE, m));
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.activeTexture(gl.TEXTURE0);
};
// The map of the hair, for the program that draws the statue.
export const layHair = (map, G) => {
  gl.activeTexture(gl.TEXTURE6);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, map.w, map.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, map.d);
  gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const e = gl.getExtension('EXT_texture_filter_anisotropic');
  if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(G.p);
  gl.uniform1i(G.u('uMap'), 6);
};
