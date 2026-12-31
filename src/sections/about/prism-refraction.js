/*
 * The Prism Warp shader adapts the refraction, dispersion and rim math from
 * https://github.com/LemonFace0309/charles-skills/blob/b909ba23f47edd0073098d5b24149350d65cff03/skills/drops/charles-liquid-glass/kit/liquid-glass.js
 * Copyright (c) 2026 Charles Liu
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const vertex = `#version 300 es
out vec2 coordinate;
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  coordinate = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D artwork;
uniform vec4 imageMap;
uniform float screenBlend;
uniform float pixel;
in vec2 coordinate;
out vec4 color;

vec3 source(vec2 point) {
  vec2 uv = imageMap.xy + point * imageMap.zw;
  vec3 backdrop = vec3(.09, .034, .155);
  if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return backdrop;
  vec3 original = texture(artwork, uv).rgb;
  vec3 screened = 1.0 - (1.0 - backdrop) * (1.0 - original);
  return mix(original, screened, screenBlend);
}

void main() {
  const float radius = 140.3 / 611.0;
  vec2 center = coordinate - 0.5;
  vec2 corner = abs(center) - vec2(.487 - radius);
  float distanceToEdge = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - radius;
  float coverage = 1.0 - smoothstep(-pixel, pixel, distanceToEdge);
  if (coverage <= 0.0) { color = vec4(0.0); return; }

  float fromEdge = max(-distanceToEdge, 0.0);
  float bevel = clamp(1.0 - fromEdge / (195.7 / 611.0), 0.0, 1.0);
  float shift = (197.6 / 611.0) * pow(bevel, 3.593);
  vec2 aim = normalize(center + vec2(.00001));
  vec3 glass = vec3(
    source(coordinate - aim * shift * 1.094).r,
    source(coordinate - aim * shift).g,
    source(coordinate - aim * shift * .9055).b
  );

  float light = pow(clamp(1.0 - fromEdge / (188.7 / 611.0), 0.0, 1.0), 1.22);
  glass = glass * .9946 + light * (.0015 + .0148 * dot(aim, vec2(.497, -.868)));
  float rimWidth = (1.89 / 611.0) * (1.0 + .9 * max(-aim.y, 0.0));
  float rim = clamp((rimWidth - fromEdge) / (1.66 / 611.0) + .5, 0.0, 1.0) * .885;
  color = vec4(mix(glass, vec3(1.0), rim), coverage);
}`;

/** @param {WebGL2RenderingContext} gl @param {number} type @param {string} source */
function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  throw new Error("Prism shader compilation failed");
}

/** @param {HTMLCanvasElement} canvas @param {HTMLImageElement} artwork */
export function attachPrism(canvas, artwork) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  });
  if (!gl) return;

  const program = gl.createProgram();
  const texture = gl.createTexture();
  const discard = () => {
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  };
  try {
    const vert = compile(gl, gl.VERTEX_SHADER, vertex);
    gl.attachShader(program, vert);
    gl.deleteShader(vert);
    const frag = compile(gl, gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, frag);
    gl.deleteShader(frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Prism program linking failed");

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, artwork);
  } catch (error) {
    discard();
    throw error;
  }

  const region = canvas.parentElement;
  const stage = region.parentElement;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const imageMap = gl.getUniformLocation(program, "imageMap");
  const screenBlend = gl.getUniformLocation(program, "screenBlend");
  const pixel = gl.getUniformLocation(program, "pixel");
  let frame = 0;
  let offsetX = 0;
  let offsetY = 0;

  function paint() {
    const source = artwork.getBoundingClientRect();
    if (!source.width || !source.height) return;
    canvas.style.translate = `${offsetX}px ${offsetY}px`;
    const lens = canvas.getBoundingClientRect();
    const fit = Math.min(source.width / artwork.naturalWidth, source.height / artwork.naturalHeight);
    const imageWidth = artwork.naturalWidth * fit;
    const imageHeight = artwork.naturalHeight * fit;
    const imageLeft = source.left + (source.width - imageWidth) / 2;
    const imageTop = source.top + (source.height - imageHeight) / 2;
    const resolution = Math.max(1, Math.round(lens.width * Math.min(window.devicePixelRatio, 1.5)));
    if (canvas.width !== resolution || canvas.height !== resolution) {
      canvas.width = resolution;
      canvas.height = resolution;
    }
    gl.viewport(0, 0, resolution, resolution);
    gl.useProgram(program);
    gl.uniform4f(imageMap, (lens.left - imageLeft) / imageWidth, (lens.top - imageTop) / imageHeight, lens.width / imageWidth, lens.height / imageHeight);
    gl.uniform1f(screenBlend, getComputedStyle(artwork.parentElement).mixBlendMode === "screen" ? 1 : 0);
    gl.uniform1f(pixel, .75 / resolution);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.setAttribute("data-refracting", "");
  }

  function schedulePaint() {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(paint);
  }

  /** @param {PointerEvent} event */
  function followPointer(event) {
    if (!fine.matches || event.pointerType === "touch") return;
    const bounds = region.getBoundingClientRect();
    offsetX = Math.max(-24, Math.min(24, (event.clientX - bounds.left - bounds.width * .65) * .12));
    offsetY = Math.max(-20, Math.min(20, (event.clientY - bounds.top - bounds.height * .54) * .12));
    schedulePaint();
  }

  function reset() {
    offsetX = 0;
    offsetY = 0;
    schedulePaint();
  }

  const resize = new ResizeObserver(schedulePaint);
  resize.observe(region);
  stage.addEventListener("pointermove", followPointer);
  stage.addEventListener("pointerleave", reset);
  paint();

  return () => {
    window.cancelAnimationFrame(frame);
    resize.disconnect();
    stage.removeEventListener("pointermove", followPointer);
    stage.removeEventListener("pointerleave", reset);
    canvas.removeAttribute("data-refracting");
    canvas.style.removeProperty("translate");
    discard();
  };
}
