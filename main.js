// TP 4 · Transformations (étapes 2 à 4)
// Commencez par compléter m3.js et vérifiez-le avec tests.html (étape 1).
import { getContext, createProgram, showError } from "./lib/gl-utils.js";
import * as m3 from "./m3.js";

try {
  const canvas = document.getElementById("canvas");
  const gl = getContext(canvas);

  const vertexSource = `#version 300 es
in vec2 a_position;
in vec3 a_couleur;
// TODO 2.2 : 
uniform mat3 u_matrice;
out vec3 v_couleur;

void main() {
  v_couleur = a_couleur;
  // TODO 2.2 : appliquer u_matrice à la position, en coordonnées homogènes (x, y, 1)
  vec3 p = u_matrice * vec3(a_position, 1.0);
  gl_Position = vec4(p.xy, 0.0, 1.0);
}`;

  const fragmentSource = `#version 300 es
precision highp float;
in vec3 v_couleur;
out vec4 couleur;
void main() {
  couleur = vec4(v_couleur, 1.0);
}`;

  const program = createProgram(gl, vertexSource, fragmentSource);
  // TODO 2.3 : emplacement de l'uniform u_matrice
  const locMatrice = gl.getUniformLocation(program, "u_matrice");
  const F = Float32Array.BYTES_PER_ELEMENT;

  // Un rectangle de 200 × 120 pixels, CENTRÉ sur l'origine de son propre repère,
  // avec un coin jaune pour repérer son orientation.
  const sommets = new Float32Array([
    //  x     y      r    g    b
    -100, -60,   1.0, 0.85, 0.2,   // 0 : coin haut gauche (y vers le bas en pixels)
     100, -60,   1.0, 0.45, 0.2,   // 1
     100,  60,   0.8, 0.2, 0.3,    // 2
    -100,  60,   1.0, 0.45, 0.2,   // 3
  ]);
  const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, sommets, gl.STATIC_DRAW);
  const locPosition = gl.getAttribLocation(program, "a_position");
  const locCouleur = gl.getAttribLocation(program, "a_couleur");
  gl.enableVertexAttribArray(locPosition);
  gl.vertexAttribPointer(locPosition, 2, gl.FLOAT, false, 5 * F, 0);
  gl.enableVertexAttribArray(locCouleur);
  gl.vertexAttribPointer(locCouleur, 3, gl.FLOAT, false, 5 * F, 2 * F);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  // Curseurs
  const curseurs = ["tx", "ty", "angle", "echelle"].map((id) => document.getElementById(id));
  for (const c of curseurs) c.addEventListener("input", dessiner);
  const [cTx, cTy, cAngle, cEchelle] = curseurs;

  function dessiner() {
    const tx = Number(cTx.value), ty = Number(cTy.value);
    const angle = (Number(cAngle.value) * Math.PI) / 180;
    const s = Number(cEchelle.value);
    for (const c of curseurs) document.getElementById(c.id + "-v").textContent = c.value;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.08, 0.1, 0.2, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(vao);

    // TODO 2.4 : M = P (projection seule), envoyée avec gl.uniformMatrix3fv(locMatrice, false, M)
    const P = m3.projection(canvas.width, canvas.height);
    //gl.uniformMatrix3fv(locMatrice, false, P);
    // TODO 3   : M = P · T · R · S avec les valeurs des curseurs (m3.mul)
    const M = m3.mul(P, m3.translation(tx,ty), m3.rotation(angle), m3.scaling(s, s));
    gl.uniformMatrix3fv(locMatrice, false, M);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);

    // TODO 4 : un petit rectangle (échelle 0.2) qui tourne autour du coin haut gauche du grand,
    //          à 50 pixels de ce coin, deux fois plus vite que le grand rectangle.
    const coin = m3.mul(M, m3.translation(-100, -60), m3.rotation(2*angle), m3.translation(50, 0), m3.scaling(0.2, 0.2));
    gl.uniformMatrix3fv(locMatrice, false, coin);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  dessiner();
} catch (e) {
  showError(e);
}
