// gl-utils.js : petites fonctions utilitaires pour WebGL 2.
// Vous les avez écrites vous-même au TP 1 ; à partir du TP 2 on les importe :
//   import { getContext, createProgram } from "./lib/gl-utils.js";

/**
 * Récupère le contexte WebGL 2 d'un canvas.
 * @param {HTMLCanvasElement|string} canvas  l'élément ou son id
 * @returns {WebGL2RenderingContext}
 */
export function getContext(canvas) {
  if (typeof canvas === "string") canvas = document.getElementById(canvas);
  const gl = canvas.getContext("webgl2");
  if (!gl) throw new Error("WebGL 2 n'est pas disponible dans ce navigateur.");
  return gl;
}

/**
 * Compile un shader. En cas d'erreur, affiche le code numéroté et le message du compilateur.
 * @param {WebGL2RenderingContext} gl
 * @param {number} type  gl.VERTEX_SHADER ou gl.FRAGMENT_SHADER
 * @param {string} source  code GLSL
 */
export function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    const nom = type === gl.VERTEX_SHADER ? "vertex shader" : "fragment shader";
    const numerote = source.split("\n").map((l, i) => `${String(i + 1).padStart(3)} | ${l}`).join("\n");
    gl.deleteShader(shader);
    throw new Error(`Erreur de compilation du ${nom} :\n${log}\n${numerote}`);
  }
  return shader;
}

/**
 * Compile les deux shaders et les relie en un programme.
 * @returns {WebGLProgram}
 */
export function createProgram(gl, vertexSource, fragmentSource) {
  const vs = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  // une fois le programme relié, les shaders ne servent plus
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error("Erreur d'édition de liens du programme :\n" + log);
  }
  return program;
}

/**
 * Met la taille interne du canvas (en pixels) en accord avec sa taille affichée (CSS).
 * À appeler au début de chaque image. Renvoie true si la taille a changé.
 */
export function resizeCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    return true;
  }
  return false;
}

/**
 * Charge une image. S'utilise avec await :  const img = await loadImage("img/caisse.png");
 * @returns {Promise<HTMLImageElement>}
 */
export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Impossible de charger l'image « ${url} ». Le chemin est-il correct ? La page est-elle servie par Live Server ?`));
    img.src = url;
  });
}

/**
 * Affiche une erreur en clair au-dessus du canvas (en plus de la console).
 */
export function showError(err) {
  console.error(err);
  const pre = document.createElement("pre");
  pre.textContent = err.message || String(err);
  pre.style.cssText = "position:fixed;left:0;right:0;bottom:0;max-height:50vh;overflow:auto;margin:0;padding:12px;background:#2a0f12;color:#ffb4b4;font:13px/1.4 monospace;z-index:10";
  document.body.appendChild(pre);
}
