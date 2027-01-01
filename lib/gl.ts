// What every liquid drawing stands on: the logo, the fruit swirl, the pour and the flags.

/** A color from the data files, as the three parts a drawing takes. */
export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float soft(vec2 p){ return noise(p)*.7+noise(mat2(1.5,1.1,-1.1,1.5)*p+5.)*.3; }
`;

const WHOLE_CANVAS = `in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0,1); }`;
const sharpness = () => Math.min(devicePixelRatio || 1, 2);

type Value = WebGLTexture | number | readonly number[];
type Values = Record<string, Value>;
type Paint = (values: Values) => void;
type Sheet = { texture: WebGLTexture; frame: WebGLFramebuffer };
/** Two sheets of the same thing: one is read while the other is drawn. */
export type Pair = { size: number; read: Sheet; write: Sheet };
export type Kit = NonNullable<ReturnType<typeof glKit>>;

/** `null` where a browser can't draw this: what stands under the canvas shows instead. */
export function glKit(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true });
  const floats = gl?.getExtension("EXT_color_buffer_float");
  if (!gl || !(floats || gl.getExtension("EXT_color_buffer_half_float"))) return null;
  // Without these, a phone keeps the places in less detail
  const exact = Boolean(floats && gl.getExtension("OES_texture_float_linear"));

  /** What to give back when the drawing stops: the canvas itself is used again when its page comes back. */
  const made: (() => void)[] = [];

  const program = (fragment: string, vertex = WHOLE_CANVAS): Paint => {
    const all = gl.createProgram();
    made.push(() => gl.deleteProgram(all));
    const parts = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, `precision highp float;\n${fragment}`],
    ] as const;
    for (const [type, source] of parts) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, `#version 300 es\n${source}`);
      gl.compileShader(shader);
      // Asking makes the browser wait for the answer, so the live site doesn't
      if (process.env.NODE_ENV !== "production" && !gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? "A drawing didn't compile");
      gl.attachShader(all, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(all, 0, "p");
    gl.bindAttribLocation(all, 1, "along");
    gl.linkProgram(all);
    return (values) => {
      gl.useProgram(all);
      let unit = 0;
      for (const [name, value] of Object.entries(values)) {
        const at = gl.getUniformLocation(all, name);
        if (value instanceof WebGLTexture) {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, value);
          gl.uniform1i(at, unit++);
        } else if (typeof value === "number") gl.uniform1f(at, value);
        else if ((value as readonly number[]).length === 2) gl.uniform2fv(at, value as number[]);
        else gl.uniform3fv(at, value as number[]);
      }
    };
  };

  const buffer = () => {
    const one = gl.createBuffer();
    made.push(() => gl.deleteBuffer(one));
    return one;
  };
  const corners = buffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const texture = (smaller: number) => {
    const one = gl.createTexture();
    made.push(() => gl.deleteTexture(one));
    gl.bindTexture(gl.TEXTURE_2D, one);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smaller);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return one;
  };
  const sheet = (size: number, fine: boolean): Sheet => {
    const one = texture(gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, fine ? gl.RGBA32F : gl.RGBA16F, size, size, 0, gl.RGBA, fine ? gl.FLOAT : gl.HALF_FLOAT, null);
    const frame = gl.createFramebuffer();
    made.push(() => gl.deleteFramebuffer(frame));
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, one, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture: one, frame };
  };
  const fill = (frame: WebGLFramebuffer | null, width: number, height: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, width, height);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    gl,
    program,
    buffer,
    pair: (size: number, places = false): Pair => ({ size, read: sheet(size, places && exact), write: sheet(size, places && exact) }),
    /** Draws the next state of a pair. */
    next(paint: Paint, pair: Pair, values: Values) {
      paint(values);
      fill(pair.write.frame, pair.size, pair.size);
      [pair.read, pair.write] = [pair.write, pair.read];
    },
    show(paint: Paint, values: Values) {
      paint(values);
      fill(null, canvas.width, canvas.height);
    },
    picture(image: TexImageSource) {
      const one = texture(gl.LINEAR_MIPMAP_LINEAR);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      return one;
    },
    /** One number for each spot of a square. */
    numbers(size: number, values: Float32Array) {
      const one = texture(gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, size, size, 0, gl.RED, gl.FLOAT, values);
      return one;
    },
    release: () => made.splice(0).forEach((giveBack) => giveBack()),
  };
}

/** Keeps a canvas as sharp as the screen, and tells when its size changes. */
export function fitCanvas(canvas: HTMLCanvasElement, changed: (width: number, height: number, sharp: number) => void): () => void {
  const watch = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const sharp = sharpness();
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    changed(width, height, sharp);
  });
  watch.observe(canvas);
  return () => watch.disconnect();
}

/** A picture a drawing needs, ready to use. */
export async function loadPicture(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}
