"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const SIZE_W = 32;
const SIZE_H = 16;
const COUNT  = SIZE_W * SIZE_H;

const SIM_FRAG = `
  precision highp float;
  uniform sampler2D uPositions;
  uniform float     uTime;
  uniform vec2      uMouse;
  uniform vec2      uRes;

  float rand(vec2 co) {
    return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 uv   = gl_FragCoord.xy / uRes;
    vec4 data = texture2D(uPositions, uv);
    vec2 pos  = data.xy;
    vec2 vel  = data.zw;

    // gravity — downward pull
    vel.y -= 0.0000022;
    // very slight constant leftward drift
    vel.x -= 0.000000015;
    // stronger left push near lower screen area (subtle wind from right)
    float lowerFall = 1.0 - smoothstep(-1.2, 0.8, pos.y);
    vel.x -= lowerFall * 0.00000045;
    // subtle mouse interaction: nearby particles drift slightly sideways
    vec2 toParticle = pos - uMouse;
    float mouseDist = length(toParticle);
    float mouseInfluence = smoothstep(0.75, 0.0, mouseDist);
    vel.x += sign(toParticle.x) * mouseInfluence * 0.0000034;
    vel.y += mouseInfluence * 0.0000009;
    // side-to-side dance: two oscillators for irregular flutter
    vel.x += sin(uTime * 0.55 + uv.y * 18.0) * 0.0000008;
    vel.x += sin(uTime * 1.40 + uv.x * 11.0) * 0.0000004;
    // subtle vertical bob
    vel.y += cos(uTime * 0.28 + uv.x * 14.0) * 0.0000012;
    vel   *= 0.9988;
    pos   += vel;

    if (pos.y < -1.35 || pos.x < -1.5) {
      float r1 = rand(uv + fract(uTime * 0.073));
      float r2 = rand(uv + fract(uTime * 0.073) + 0.37);
      float r3 = rand(uv + fract(uTime * 0.073) + 0.71);
      float r4 = rand(uv + fract(uTime * 0.073) + 1.13);
      // spawn above & right of screen, but slightly closer to frame
      pos = vec2(1.0 + r1 * 0.6, 1.2 + r2 * 0.5);
      vel = vec2(-0.000018 - r3 * 0.000018, -0.000065 - r4 * 0.000065);
    }

    gl_FragColor = vec4(pos, vel);
  }
`;

const LIFE_FRAG = `
  precision highp float;
  uniform sampler2D uPositions;
  uniform sampler2D uLife;
  uniform vec2      uRes;

  void main() {
    vec2  uv   = gl_FragCoord.xy / uRes;
    vec2  pos  = texture2D(uPositions, uv).xy;
    float life = texture2D(uLife, uv).r;

    if (pos.y < -1.35 || pos.x < -1.5) {
      life = 0.0;
    } else if (pos.y < -1.05 || pos.x < -1.1) {
      life = max(life - 0.028, 0.0);
    } else {
      life = min(life + 0.012, 1.0);
    }

    gl_FragColor = vec4(life, 0.0, 0.0, 1.0);
  }
`;

const RENDER_VERT = `
  attribute     vec2      aUV;
  attribute     float     aRotation;
  uniform       sampler2D uPositions;
  uniform       sampler2D uLife;
  varying       float     vAngle;
  varying       float     vLife;

  void main() {
    vec2  pos    = texture2D(uPositions, aUV).xy;
    float life   = texture2D(uLife, aUV).r;
    vAngle       = aRotation;
    vLife        = life;
    gl_Position  = vec4(pos, 0.0, 1.0);
    gl_PointSize = 14.0 * life;
  }
`;

const RENDER_FRAG = `
  varying float vAngle;
  varying float vLife;

  void main() {
    if (vLife < 0.01) discard;

    vec2  p = (gl_PointCoord - 0.5) * 2.0;
    float c = cos(vAngle), s = sin(vAngle);
    p = mat2(c, -s, s, c) * p;

    float t    = max(1.0 - p.y * p.y, 0.0);
    float body = p.x * p.x / max(0.28 * t, 0.0001) + p.y * p.y;
    if (body > 1.0) discard;

    float alpha = smoothstep(1.0, 0.6, body) * 0.72 * vLife;
    float vein  = 1.0 - smoothstep(0.0, 0.06 * t + 0.01, abs(p.x));
    vec3  base  = vec3(0.694, 0.584, 0.416);
    vec3  col   = mix(base, base * 1.22, vein * 0.35);

    gl_FragColor = vec4(col, alpha);
  }
`;

function GPGPUParticles() {
  const { gl }   = useThree();
  const initDone = useRef(false);
  const pingPong = useRef(0);
  const mousePos = useRef(new THREE.Vector2(2.0, 2.0));

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = 1 - (event.clientY / window.innerHeight) * 2;
      mousePos.current.set(x, y);
    };

    window.addEventListener("pointermove", handlePointerMove);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  const res = useMemo(() => {
    const rtOpts = {
      type:        THREE.FloatType as THREE.TextureDataType,
      format:      THREE.RGBAFormat as THREE.PixelFormat,
      minFilter:   THREE.NearestFilter,
      magFilter:   THREE.NearestFilter,
      depthBuffer: false,
    };
    const rtPosA   = new THREE.WebGLRenderTarget(SIZE_W, SIZE_H, rtOpts);
    const rtPosB   = new THREE.WebGLRenderTarget(SIZE_W, SIZE_H, rtOpts);
    const rtLifeA  = new THREE.WebGLRenderTarget(SIZE_W, SIZE_H, rtOpts);
    const rtLifeB  = new THREE.WebGLRenderTarget(SIZE_W, SIZE_H, rtOpts);

    const quad   = new THREE.PlaneGeometry(2, 2);
    const simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const simScene = new THREE.Scene();
    const simMat   = new THREE.ShaderMaterial({
      vertexShader:   `void main(){ gl_Position = vec4(position, 1.0); }`,
      fragmentShader: SIM_FRAG,
      uniforms: {
        uPositions: { value: null },
        uTime:      { value: 0 },
        uMouse:     { value: new THREE.Vector2(2.0, 2.0) },
        uRes:       { value: new THREE.Vector2(SIZE_W, SIZE_H) },
      },
    });
    simScene.add(new THREE.Mesh(quad, simMat));

    const lifeScene = new THREE.Scene();
    const lifeMat   = new THREE.ShaderMaterial({
      vertexShader:   `void main(){ gl_Position = vec4(position, 1.0); }`,
      fragmentShader: LIFE_FRAG,
      uniforms: {
        uPositions: { value: null },
        uLife:      { value: null },
        uRes:       { value: new THREE.Vector2(SIZE_W, SIZE_H) },
      },
    });
    lifeScene.add(new THREE.Mesh(quad.clone(), lifeMat));

    const posData = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i++) {
      const vx = -0.000018 - Math.random() * 0.000018;
      const vy = -0.000065 - Math.random() * 0.000065;
      posData[i * 4 + 0] = 1.0 + Math.random() * 0.6;
      posData[i * 4 + 1] = 1.3 + Math.random() * 0.6;
      posData[i * 4 + 2] = vx;
      posData[i * 4 + 3] = vy;
    }
    const initPosTex = new THREE.DataTexture(posData, SIZE_W, SIZE_H, THREE.RGBAFormat, THREE.FloatType);
    initPosTex.needsUpdate = true;

    const lifeData = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i++) lifeData[i * 4] = 0.0;
    const initLifeTex = new THREE.DataTexture(lifeData, SIZE_W, SIZE_H, THREE.RGBAFormat, THREE.FloatType);
    initLifeTex.needsUpdate = true;

    const uvs       = new Float32Array(COUNT * 2);
    const rotations = new Float32Array(COUNT);
    for (let r = 0; r < SIZE_H; r++)
      for (let c = 0; c < SIZE_W; c++) {
        const i = r * SIZE_W + c;
        uvs[i * 2 + 0] = (c + 0.5) / SIZE_W;
        uvs[i * 2 + 1] = (r + 0.5) / SIZE_H;
        rotations[i]   = Math.random() * Math.PI * 2;
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("aUV",       new THREE.BufferAttribute(uvs, 2));
    geo.setAttribute("aRotation", new THREE.BufferAttribute(rotations, 1));
    geo.setAttribute("position",  new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));

    const renderMat = new THREE.ShaderMaterial({
      vertexShader:   RENDER_VERT,
      fragmentShader: RENDER_FRAG,
      uniforms: { uPositions: { value: null }, uLife: { value: null } },
      transparent: true,
      depthWrite:  false,
    });

    return {
      rtPosA, rtPosB, rtLifeA, rtLifeB,
      simScene, simCam, simMat,
      lifeScene, lifeMat,
      initPosTex, initLifeTex,
      renderMat,
      points: new THREE.Points(geo, renderMat),
    };
  }, []);

  useFrame(({ clock }) => {
    if (!initDone.current) {
      res.simMat.uniforms.uPositions.value = res.initPosTex;
      gl.setRenderTarget(res.rtPosA);
      gl.render(res.simScene, res.simCam);

      res.lifeMat.uniforms.uPositions.value = res.rtPosA.texture;
      res.lifeMat.uniforms.uLife.value      = res.initLifeTex;
      gl.setRenderTarget(res.rtLifeA);
      gl.render(res.lifeScene, res.simCam);

      gl.setRenderTarget(null);
      res.renderMat.uniforms.uPositions.value = res.rtPosA.texture;
      res.renderMat.uniforms.uLife.value      = res.rtLifeA.texture;
      initDone.current = true;
      return;
    }

    const readPos   = pingPong.current === 0 ? res.rtPosA  : res.rtPosB;
    const writePos  = pingPong.current === 0 ? res.rtPosB  : res.rtPosA;
    const readLife  = pingPong.current === 0 ? res.rtLifeA : res.rtLifeB;
    const writeLife = pingPong.current === 0 ? res.rtLifeB : res.rtLifeA;

    res.simMat.uniforms.uPositions.value = readPos.texture;
    res.simMat.uniforms.uTime.value      = clock.elapsedTime;
    res.simMat.uniforms.uMouse.value.copy(mousePos.current);
    gl.setRenderTarget(writePos);
    gl.render(res.simScene, res.simCam);

    res.lifeMat.uniforms.uPositions.value = readPos.texture;
    res.lifeMat.uniforms.uLife.value      = readLife.texture;
    gl.setRenderTarget(writeLife);
    gl.render(res.lifeScene, res.simCam);

    gl.setRenderTarget(null);
    res.renderMat.uniforms.uPositions.value = writePos.texture;
    res.renderMat.uniforms.uLife.value      = writeLife.texture;
    pingPong.current = 1 - pingPong.current;
  });

  return <primitive object={res.points} />;
}

export default function ParticleField() {
  return (
    <Canvas
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      gl={{ antialias: false, alpha: true }}
    >
      <GPGPUParticles />
    </Canvas>
  );
}