"use client";

import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import { buildLattice } from "@/lib/motion/lattice";
import { modelMatrix, perspective, type Mat4 } from "@/lib/motion/mat4";

/**
 * The hero's 3D layer: the poster's hairline diagram extruded into a structural
 * lattice, scrubbed by scroll position and never by a scroll-jacked timeline.
 *
 * It is drawn with WebGL2 directly — three buffer objects, one program, three
 * draw calls — because no 3D library fits the Stage 14 budget. Measured on this
 * build: React Three Fiber 236.3KB gzipped, three's own renderer 129.8KB, this
 * module under 10KB (D97). The aesthetic is 1px ink rules and one signal-blue
 * pulse, which is exactly what a line-drawing renderer is for.
 *
 * Loaded only after the capability gate allows WebGL, and it still hands the
 * poster back when the measured frame time collapses.
 */

/** DESIGN_DIRECTION section 6 tokens, normalised for gl.uniform3f. */
const INK: readonly [number, number, number] = [0x0a / 255, 0x0a / 255, 0x0b / 255];
const SIGNAL: readonly [number, number, number] = [0x23 / 255, 0x37 / 255, 0xff / 255];

const FOV_DEGREES = 36;
const CAMERA_DISTANCE = 9;
const MAX_PIXEL_RATIO = 1.5;
const FRAME_BUDGET_WARMUP_SECONDS = 1.5;
const FRAME_BUDGET_SAMPLES = 120;
const FRAME_BUDGET_MIN_FPS = 45;
const PULSE_LOOP_SECONDS = 6;
const PULSE_TAIL = 0.06;

const VERTEX_SHADER = `#version 300 es
in vec3 aPosition;
uniform mat4 uProjection;
uniform mat4 uModel;
void main() {
  gl_Position = uProjection * uModel * vec4(aPosition, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform vec3 uColor;
uniform float uAlpha;
out vec4 fragColor;
void main() {
  fragColor = vec4(uColor, uAlpha);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    throw new Error("shader compile");
  }
  return shader;
}

function buildProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) throw new Error("program");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error("program link");
  }
  return program;
}

function createBuffer(gl: WebGL2RenderingContext, data: Float32Array): WebGLBuffer {
  const buffer = gl.createBuffer();
  if (!buffer) throw new Error("buffer");
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return buffer;
}

export type HeroSceneProps = {
  /** 0 at the hero's top edge, 1 once it has passed the viewport. */
  progress: MutableRefObject<number>;
  onCollapse: () => void;
};

export function HeroScene({ progress, onCollapse }: HeroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      onCollapse();
      return;
    }

    const { nodes, edges, pulsePath } = buildLattice();

    const latticePositions = new Float32Array(edges.length * 6);
    edges.forEach(([from, to], index) => {
      latticePositions.set(nodes[from], index * 6);
      latticePositions.set(nodes[to], index * 6 + 3);
    });

    // The accent path and its travelling pulse are lines, not spheres: the
    // subject is a drawing of a structure, and a 1px rule is the brand's mark.
    const accentPositions = new Float32Array((pulsePath.length - 1) * 6);
    for (let index = 0; index < pulsePath.length - 1; index += 1) {
      accentPositions.set(pulsePath[index], index * 6);
      accentPositions.set(pulsePath[index + 1], index * 6 + 3);
    }

    let program: WebGLProgram;
    let latticeBuffer: WebGLBuffer;
    let accentBuffer: WebGLBuffer;
    let pulseBuffer: WebGLBuffer;
    try {
      program = buildProgram(gl);
      latticeBuffer = createBuffer(gl, latticePositions);
      accentBuffer = createBuffer(gl, accentPositions);
      pulseBuffer = createBuffer(gl, new Float32Array(6));
    } catch {
      onCollapse();
      return;
    }

    const position = gl.getAttribLocation(program, "aPosition");
    const uProjection = gl.getUniformLocation(program, "uProjection");
    const uModel = gl.getUniformLocation(program, "uModel");
    const uColor = gl.getUniformLocation(program, "uColor");
    const uAlpha = gl.getUniformLocation(program, "uAlpha");

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.enableVertexAttribArray(position);

    const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    let projection = perspective(FOV_DEGREES, 1, 0.1, 100);

    const resize = () => {
      const width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
      const height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      projection = perspective(FOV_DEGREES, width / height, 0.1, 100);
      gl.viewport(0, 0, width, height);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const draw = (
      buffer: WebGLBuffer,
      count: number,
      color: readonly [number, number, number],
      alpha: number,
    ) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
      gl.uniform3f(uColor, color[0], color[1], color[2]);
      gl.uniform1f(uAlpha, alpha);
      gl.drawArrays(gl.LINES, 0, count);
    };

    const started = performance.now();
    let last = started;
    let frame = 0;
    let sampleCount = 0;
    let sampleTime = 0;
    let rotationY = -0.36;
    const pulsePositions = new Float32Array(6);

    const pointAt = (t: number): readonly [number, number, number] => {
      const clamped = Math.min(Math.max(t, 0), 0.999_999);
      const scaled = clamped * (pulsePath.length - 1);
      const index = Math.floor(scaled);
      const fraction = scaled - index;
      const from = pulsePath[index];
      const to = pulsePath[index + 1];
      return [
        from[0] + (to[0] - from[0]) * fraction,
        from[1] + (to[1] - from[1]) * fraction,
        from[2] + (to[2] - from[2]) * fraction,
      ];
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (document.visibilityState === "hidden") return;

      const elapsed = (now - started) / 1000;

      // Scroll position, not a scroll-jacked timeline, drives the turn.
      const targetY = -0.36 + progress.current * 0.72;
      rotationY += (targetY - rotationY) * Math.min(1, delta * 4);
      const model: Mat4 = modelMatrix(
        0.2 - progress.current * 0.24,
        rotationY,
        Math.sin(elapsed * 0.12) * 0.03,
        CAMERA_DISTANCE,
      );

      const cycles = (elapsed % PULSE_LOOP_SECONDS) / PULSE_LOOP_SECONDS;
      const head = pointAt(cycles);
      const tail = pointAt(cycles - PULSE_TAIL);
      pulsePositions.set(tail, 0);
      pulsePositions.set(head, 3);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix4fv(uProjection, false, projection);
      gl.uniformMatrix4fv(uModel, false, model);

      draw(latticeBuffer, latticePositions.length / 3, INK, 0.22);
      draw(accentBuffer, accentPositions.length / 3, SIGNAL, 0.45);

      gl.bindBuffer(gl.ARRAY_BUFFER, pulseBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pulsePositions);
      draw(pulseBuffer, 2, SIGNAL, 1);

      // Below 45fps the canvas costs more than it earns: hand back to the poster.
      if (elapsed < FRAME_BUDGET_WARMUP_SECONDS) return;
      sampleCount += 1;
      sampleTime += delta;
      if (sampleCount >= FRAME_BUDGET_SAMPLES) {
        const average = sampleTime / sampleCount;
        sampleCount = 0;
        sampleTime = 0;
        if (average > 1 / FRAME_BUDGET_MIN_FPS) onCollapse();
      }
    };
    frame = requestAnimationFrame(tick);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      onCollapse();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(pulseBuffer);
      gl.deleteBuffer(accentBuffer);
      gl.deleteBuffer(latticeBuffer);
      gl.deleteProgram(program);
    };
  }, [onCollapse, progress]);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}

