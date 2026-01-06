import React, { useEffect, useRef } from 'react';

interface RainEffectProps {
  bgImage: string;
}

const RainEffect: React.FC<RainEffectProps> = ({ bgImage }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Use WebGL 2 for better mipmapping/textureLod support
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      console.error('WebGL 2 not supported');
      return;
    }

    // --- Shader Sources ---

    const vsSource = `#version 300 es
      in vec4 aPosition;
      void main() {
        gl_Position = aPosition;
      }
    `;

    // Ported from "Heartfelt" by BigWings (Martijn Steinrucken) on Shadertoy
    // Modified for WebGL ES 3.0 context and removed the "Heart" shape specific logic
    // to focus on the atmospheric glass rain effect.
    const fsSource = `#version 300 es
      precision highp float;

      uniform vec2 uResolution;
      uniform float uTime;
      uniform sampler2D uTexture;
      
      out vec4 fragColor;

      #define S(a, b, t) smoothstep(a, b, t)
      
      vec3 N13(float p) {
         vec3 p3 = fract(vec3(p) * vec3(.1031,.11369,.13787));
         p3 += dot(p3, p3.yzx + 19.19);
         return fract(vec3((p3.x + p3.y)*p3.z, (p3.x+p3.z)*p3.y, (p3.y+p3.z)*p3.x));
      }

      float N(float t) {
          return fract(sin(t*12345.564)*7658.76);
      }

      float Saw(float b, float t) {
          return S(0., b, t)*S(1., b, t);
      }

      vec2 DropLayer2(vec2 uv, float t) {
          vec2 UV = uv;
          
          uv.y += t*0.75;
          vec2 a = vec2(6., 1.);
          vec2 grid = a*2.;
          vec2 id = floor(uv*grid);
          
          float colShift = N(id.x); 
          uv.y += colShift;
          
          id = floor(uv*grid);
          vec3 n = N13(id.x*35.2+id.y*2376.1);
          vec2 st = fract(uv*grid)-vec2(.5, 0);
          
          float x = n.x-.5;
          
          float y = UV.y*20.;
          float wiggle = sin(y+sin(y));
          x += wiggle*(.5-abs(x))*(n.z-.5);
          x *= .7;
          float ti = fract(t+n.z);
          y = (Saw(.85, ti)-.5)*.9+.5;
          vec2 p = vec2(x, y);
          
          float d = length((st-p)*a.yx);
          
          float mainDrop = S(.4, .0, d);
          
          float r = sqrt(S(1., y, st.y));
          float cd = abs(st.x-x);
          float trail = S(.23*r, .15*r*r, cd);
          float trailFront = S(-.02, .02, st.y-y);
          trail *= trailFront*r*r;
          
          y = UV.y;
          float trail2 = S(.2*r, .0, cd);
          float droplets = max(0., (sin(y*(1.-y)*120.)-st.y))*trail2*trailFront*n.z;
          y = fract(y*10.)+(st.y-.5);
          float dd = length(st-vec2(x, y));
          droplets = S(.3, 0., dd);
          float m = mainDrop+droplets*r*trailFront;
          
          return vec2(m, trail);
      }

      float StaticDrops(vec2 uv, float t) {
          uv *= 40.;
          vec2 id = floor(uv);
          uv = fract(uv)-.5;
          vec3 n = N13(id.x*107.45+id.y*3543.654);
          vec2 p = (n.xy-.5)*.7;
          float d = length(uv-p);
          float fade = Saw(.025, fract(t+n.z));
          float c = S(.3, 0., d)*fract(n.z*10.)*fade;
          return c;
      }

      vec2 Drops(vec2 uv, float t, float l0, float l1, float l2) {
          float s = StaticDrops(uv, t)*l0; 
          vec2 m1 = DropLayer2(uv, t)*l1;
          vec2 m2 = DropLayer2(uv*1.85, t)*l2;
          float c = s+m1.x+m2.x;
          c = S(.3, 1., c);
          return vec2(c, max(m1.y*l0, m2.y*l1));
      }

      void main() {
          vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
          vec2 UV = gl_FragCoord.xy / uResolution.xy;
          
          // Fix texture coordinates for WebGL (flip Y if needed, but usually image load handles it)
          // Here we assume standard UV mapping.
          
          float T = uTime + 2.0; // Offset time slightly
          float t = T * 0.2;
          
          float rainAmount = 0.8; // Fixed amount for atmosphere
          
          float maxBlur = 4.0;
          float minBlur = 2.0;
          
          float zoom = -cos(T * 0.1) * 0.1; // Slight breathing zoom
          uv *= 0.9 + zoom;
          
          float staticDrops = S(-.5, 1., rainAmount) * 2.;
          float layer1 = S(.25, .75, rainAmount);
          float layer2 = S(.0, .5, rainAmount);
          
          vec2 c = Drops(uv, t, staticDrops, layer1, layer2);
          
          // Cheap normals for refraction
          vec2 e = vec2(.001, 0.);
          float cx = Drops(uv+e, t, staticDrops, layer1, layer2).x;
          float cy = Drops(uv+e.yx, t, staticDrops, layer1, layer2).x;
          vec2 n = vec2(cx-c.x, cy-c.x);
          
          // Focus logic: where there is a drop or trail, it's clear (minBlur), otherwise foggy (maxBlur)
          // Note: c.y is the trail mask
          float focus = mix(maxBlur, minBlur, S(.1, .2, c.x));
          
          // In WebGL 2, textureLod requires the third parameter (bias/lod)
          // 0 is full res, higher is blurrier (using mipmaps)
          vec3 col = textureLod(uTexture, UV + n, focus).rgb;
          
          // Post processing
          // Subtle color grade for the "wet" look
          col *= 1.05; 
          
          // Vignette
          col *= 1. - dot(uv, uv) * 0.5;

          fragColor = vec4(col, 1.0);
      }
    `;

    // --- WebGL Setup ---

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertShader = compileShader(gl.VERTEX_SHADER, vsSource);
    const fragShader = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vertShader || !fragShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Buffers (Full screen quad)
    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionAttributeLocation = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    // Uniforms
    const resolutionUniformLocation = gl.getUniformLocation(program, 'uResolution');
    const timeUniformLocation = gl.getUniformLocation(program, 'uTime');
    const textureUniformLocation = gl.getUniformLocation(program, 'uTexture');

    // --- Texture Loading ---
    
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    
    // Set parameters for NPOT (Non-Power-Of-Two) texture support in WebGL 2
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // Use Linear Mipmap Linear for smooth blurring (requires generateMipmap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Placeholder 1x1 pixel while loading
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));

    const image = new Image();
    image.crossOrigin = "Anonymous"; // Important for Unsplash images
    image.src = bgImage;
    image.onload = () => {
      if (!gl) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      // Flip Y for WebGL coordinates
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
    };

    // --- Animation Loop ---

    let startTime = performance.now();
    let animationId: number;

    const render = () => {
      // Handle Resize
      const displayWidth = window.innerWidth;
      const displayHeight = window.innerHeight;
      
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      }

      gl.uniform2f(resolutionUniformLocation, canvas.width, canvas.height);
      gl.uniform1f(timeUniformLocation, (performance.now() - startTime) / 1000);
      gl.uniform1i(textureUniformLocation, 0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      gl.deleteProgram(program);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
      gl.deleteTexture(texture);
      gl.deleteBuffer(positionBuffer);
    };
  }, [bgImage]);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 z-0 w-full h-full transition-opacity duration-1000" 
      style={{ opacity: 1 }}
    />
  );
};

export default RainEffect;