import { cv } from '../basics.js';
// The 3D context, and the two things everything in it is made of: programs, and textures that can be drawn into.
export const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
// Compiled while the files arrive. Asking for the result before it is there would hold up the page, and the opening line with it: on Windows this can take a while.
export const prog = async (v, f, names) => {
  const p = gl.createProgram(),
    both = [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f]
    ].map(([t, s]) => {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      gl.attachShader(p, h);
      return h;
    });
  names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  while (ext && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 10));
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error([...both.map(h => gl.getShaderInfoLog(h)), gl.getProgramInfoLog(p)].join('\n'));
  const c = {};
  return { p, u: n => (c[n] ??= gl.getUniformLocation(p, n)) };
};
export const surface = mip => {
  const t = gl.createTexture(),
    b = gl.createFramebuffer(),
    z = gl.createRenderbuffer(),
    T = {
      t,
      b,
      size(w, h, i, f, y, depth) {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, y, null);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST],
          [gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.bindFramebuffer(gl.FRAMEBUFFER, b);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        if (depth) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, z);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
        }
      }
    };
  return T;
};
