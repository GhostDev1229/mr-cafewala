import * as S from './shaders.js';
import { quad } from './geometry.js';
import { compose } from './math.js';

/** Small WebGL2 renderer: opaque pass, contact shadows, translucent pass, particles, bloom, grade. */
export function createRenderer(canvas, { quality = 'high' } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const hdr = !!gl.getExtension('EXT_color_buffer_float');
  const samples = Math.min(quality === 'high' ? 4 : 2, gl.getParameter(gl.MAX_SAMPLES));
  const owned = { programs: [], buffers: [], vaos: [], textures: [], fbos: [], rbos: [] };
  const meshCache = new Map();

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i).name;
      u[name] = gl.getUniformLocation(p, name);
    }
    owned.programs.push(p);
    return { p, u };
  }

  const mesh = program(S.meshVS, S.meshFS);
  const shadow = program(S.meshVS, S.shadowFS);
  const points = program(S.pointVS, S.pointFS);
  const blur = program(S.screenVS, S.blurFS);
  const composite = program(S.screenVS, S.compositeFS);
  const emptyVao = gl.createVertexArray();
  owned.vaos.push(emptyVao);

  function buffer(target, data, usage = gl.STATIC_DRAW) {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, usage);
    owned.buffers.push(b);
    return b;
  }

  /** Geometry is uploaded once, on first use. */
  function upload(geo) {
    let m = meshCache.get(geo);
    if (m) return m;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    [geo.pos, geo.nor, geo.col].forEach((data, i) => {
      buffer(gl.ARRAY_BUFFER, data);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    buffer(gl.ELEMENT_ARRAY_BUFFER, geo.idx);
    gl.bindVertexArray(null);
    owned.vaos.push(vao);
    m = { vao, count: geo.idx.length };
    meshCache.set(geo, m);
    return m;
  }

  const MAX_POINTS = 600;
  const pointData = new Float32Array(MAX_POINTS * 8);
  const pointVao = gl.createVertexArray();
  owned.vaos.push(pointVao);
  gl.bindVertexArray(pointVao);
  const pointBuffer = buffer(gl.ARRAY_BUFFER, pointData.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
  }
  gl.bindVertexArray(null);
  const floor = quad(1);

  let W = 0, H = 0, targets = null;
  function texture(w, h) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, hdr ? gl.RGBA16F : gl.RGBA8, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  }
  function renderbuffer(format, attach) {
    const r = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, r);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attach, gl.RENDERBUFFER, r);
    return r;
  }
  function freeTargets() {
    if (!targets) return;
    [targets.scene, targets.a, targets.b].forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); });
    gl.deleteFramebuffer(targets.msaa);
    targets.rbs.forEach((r) => gl.deleteRenderbuffer(r));
    targets = null;
  }
  function resize(w, h) {
    if (w === W && h === H) return;
    W = canvas.width = Math.max(2, w);
    H = canvas.height = Math.max(2, h);
    freeTargets();
    const msaa = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa);
    const rbs = [renderbuffer(hdr ? gl.RGBA16F : gl.RGBA8, gl.COLOR_ATTACHMENT0), renderbuffer(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)];
    const bw = Math.max(1, W >> 2), bh = Math.max(1, H >> 2);
    targets = { msaa, rbs, scene: texture(W, H), a: texture(bw, bh), b: texture(bw, bh) };
  }

  function draw(prog, item) {
    const m = upload(item.geo);
    gl.uniformMatrix4fv(prog.u.uModel, false, item.model);
    gl.bindVertexArray(m.vao);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
  }
  function material(item) {
    const m = item.mat, u = mesh.u;
    gl.uniform3fv(u.uColor, m.color);
    gl.uniform3fv(u.uColor2, m.color2 || m.color);
    gl.uniform1f(u.uRough, m.rough ?? 0.6);
    gl.uniform1f(u.uMetal, m.metal ?? 0);
    gl.uniform1f(u.uBump, m.bump ?? 0);
    gl.uniform1f(u.uFreq, m.freq ?? 6);
    gl.uniform1f(u.uMix, m.mix ?? 0);
    gl.uniform1f(u.uEmit, m.emit ?? 0);
    gl.uniform1f(u.uAlpha, m.alpha ?? 1);
    gl.uniform1f(u.uTrans, m.trans ?? 0);
    gl.uniform1f(u.uSwirl, m.swirl ?? 0);
    gl.uniform1f(u.uFade, item.fade);
    gl.uniform3fv(u.uKey, item.light.key);
    gl.uniform3fv(u.uRim, item.light.rim);
    gl.uniform3fv(u.uFill, item.light.fill);
    gl.uniform3fv(u.uKeyDir, item.light.keyDir);
  }

  function render({ vp, eye, items, shadows, particles, glow, center, time, grain }) {
    if (!targets || gl.isContextLost()) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.msaa);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);

    const setMesh = () => {
      gl.useProgram(mesh.p);
      gl.uniformMatrix4fv(mesh.u.uVP, false, vp);
      gl.uniform3fv(mesh.u.uEye, eye);
      gl.uniform3f(mesh.u.uRimDir, -0.7, 0.45, -0.6);
      gl.uniform1f(mesh.u.uTime, time);
    };
    setMesh();
    const glass = [];
    for (const it of items) {
      if ((it.mat.alpha ?? 1) < 1) glass.push(it);
      else { material(it); draw(mesh, it); }
    }

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(shadow.p);
    gl.uniformMatrix4fv(shadow.u.uVP, false, vp);
    for (const s of shadows) {
      gl.uniform1f(shadow.u.uAlpha, s.alpha);
      draw(shadow, { geo: floor, model: compose(s.pos, [0, 0, 0], [s.size, 1, s.size]) });
    }
    if (glass.length) {
      setMesh();
      gl.depthMask(true);
      const dist = (it) => Math.hypot(it.model[12] - eye[0], it.model[13] - eye[1], it.model[14] - eye[2]);
      glass.sort((a, b) => dist(b) - dist(a));
      for (const it of glass) { material(it); draw(mesh, it); }
      gl.depthMask(false);
    }

    const n = Math.min(particles.length, MAX_POINTS);
    if (n) {
      gl.useProgram(points.p);
      gl.uniformMatrix4fv(points.u.uVP, false, vp);
      gl.uniform1f(points.u.uScale, H * 1.6);
      gl.bindVertexArray(pointVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // two batches: soft vapour, then crisp glints
      for (const [soft, sharp] of [[1.25, false], [0.6, true]]) {
        let c = 0;
        for (let i = 0; i < n; i++) {
          const q = particles[i];
          if (!!q.sharp === sharp) { pointData.set([...q.p, q.size, ...q.color, q.a], c * 8); c++; }
        }
        if (!c) continue;
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pointData.subarray(0, c * 8));
        gl.uniform1f(points.u.uSoft, soft);
        gl.drawArrays(gl.POINTS, 0, c);
      }
    }

    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets.msaa);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, targets.scene.f);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    gl.bindVertexArray(emptyVao);
    gl.useProgram(blur.p);
    gl.activeTexture(gl.TEXTURE0);
    const pass = (src, dst, dx, dy, cut) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f);
      gl.viewport(0, 0, dst.w, dst.h);
      gl.bindTexture(gl.TEXTURE_2D, src.t);
      gl.uniform2f(blur.u.uStep, dx / dst.w, dy / dst.h);
      gl.uniform1f(blur.u.uCut, cut);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    pass(targets.scene, targets.a, 1, 0, hdr ? 0.85 : 0.75);
    pass(targets.a, targets.b, 0, 1, 0);
    pass(targets.b, targets.a, 2, 0, 0);
    pass(targets.a, targets.b, 0, 2, 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(composite.p);
    gl.bindTexture(gl.TEXTURE_2D, targets.scene.t);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, targets.b.t);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(composite.u.uScene, 0);
    gl.uniform1i(composite.u.uBloom, 1);
    gl.uniform3fv(composite.u.uGlow, glow);
    gl.uniform2fv(composite.u.uCenter, center);
    gl.uniform1f(composite.u.uAspect, W / H);
    gl.uniform1f(composite.u.uTime, time);
    gl.uniform1f(composite.u.uGrain, grain);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function dispose() {
    freeTargets();
    owned.buffers.forEach((b) => gl.deleteBuffer(b));
    owned.vaos.forEach((v) => gl.deleteVertexArray(v));
    owned.programs.forEach((p) => gl.deleteProgram(p));
    meshCache.clear();
  }

  return { resize, render, dispose };
}
