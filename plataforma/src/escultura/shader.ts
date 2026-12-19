// Escultura de la portada: un anillo de titanio con sección triangular redondeada que gira
// un tercio de vuelta a lo largo de su recorrido. Así, las tres caras terminan siendo una sola
// superficie continua: tres disciplinas, una misma pieza.
//
// Se dibuja con raymarching sobre un triángulo que cubre la pantalla (sin geometría ni texturas
// externas). La "galería" es analítica: tres softboxes de estudio, un piso negro brillante con
// el cono de luz cenital y el nombre en una pared detrás de la cámara, que la pieza refleja.

export const VERTICE = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENTO = /* glsl */ `#version 300 es
precision highp float;

uniform vec2 uRes;        // tamaño del lienzo en píxeles
uniform float uTime;      // tiempo en segundos (se congela con movimiento reducido)
uniform float uIntro;     // 0..1: encendido de las luces de la galería
uniform float uCalidad;   // 0 = baja, 1 = alta
uniform vec2 uEncuadre;   // corrimiento óptico del objeto en pantalla (unidades de alto)
uniform float uDist;      // distancia de la cámara
uniform vec2 uLuz;        // desplazamiento de la luz principal (sigue al puntero)
uniform sampler2D uNombre;

// forma (calculada en la CPU a partir del scroll)
uniform mat3 uObj;        // rotación del objeto
uniform float uR;         // radio del anillo
uniform float ur;         // tamaño de la sección
uniform float uRedondeo;  // redondeo de las aristas
uniform float uCirculo;   // 0 = sección triangular, 1 = sección circular
uniform float uFlujo;     // amplitud del flujo líquido
uniform float uGiro;      // fase del giro de la sección
uniform float uTorsion;   // vueltas de la sección por vuelta del anillo (múltiplo de 1/3)
uniform float uExpo;      // exposición general

out vec4 fragColor;

const float PISO = -1.34;
const vec3 F0 = vec3(0.58, 0.575, 0.565);   // titanio pulido, casi plata

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// triángulo equilátero (distancia firmada, Inigo Quilez)
float sdTri(vec2 p, float r) {
  const float k = 1.7320508;
  p.x = abs(p.x) - r;
  p.y = p.y + r / k;
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) * 0.5;
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y);
}

float mapa(vec3 p) {
  p = uObj * p;
  float ang = atan(p.z, p.x);
  vec2 q = vec2(length(p.xz) - uR, p.y);
  q = rot(ang * uTorsion + uGiro) * q;
  float tri = sdTri(q, ur) - uRedondeo;
  float cir = length(q) - (ur * 0.60 + uRedondeo);
  float d = mix(tri, cir, uCirculo);
  // flujo líquido lento: invariante al giro de la sección para no dejar costuras
  d += uFlujo * sin(ang * 3.0 - uTime * 0.55) * sin(length(q) * 9.0 - uTime * 0.8);
  return d;
}

vec3 normalEn(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0007;
  return normalize(e.xyy * mapa(p + e.xyy) + e.yyx * mapa(p + e.yyx) + e.yxy * mapa(p + e.yxy) + e.xxx * mapa(p + e.xxx));
}

vec2 esfera(vec3 ro, vec3 rd, float r) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - r * r;
  float h = b * b - c;
  if (h < 0.0) return vec2(-1.0);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}

float radioLimite() { return uR + ur * 1.25 + uRedondeo + uFlujo + 0.06; }

float marchar(vec3 ro, vec3 rd, int pasos) {
  vec2 lim = esfera(ro, rd, radioLimite());
  if (lim.y < 0.0) return -1.0;
  float t = max(lim.x, 0.0);
  for (int i = 0; i < 110; i++) {
    if (i >= pasos) break;
    float d = mapa(ro + rd * t);
    if (abs(d) < 0.0006 * (1.0 + t * 0.15)) return t;
    t += d * 0.82;
    if (t > lim.y) break;
  }
  return -1.0;
}

float oclusion(vec3 p, vec3 n) {
  float o = 0.0, s = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.025 * float(i * i);
    o += (h - mapa(p + n * h)) * s;
    s *= 0.62;
  }
  return clamp(1.0 - 1.8 * o, 0.0, 1.0);
}

float sombraSuave(vec3 ro, vec3 rd) {
  float res = 1.0, t = 0.03;
  for (int i = 0; i < 28; i++) {
    float h = mapa(ro + rd * t);
    res = min(res, 4.0 * h / t);
    t += clamp(h, 0.025, 0.3);
    if (res < 0.003 || t > 5.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

// ---------------------------------------------------------------- iluminación de estudio
float encKey() { return smoothstep(0.05, 0.55, uIntro); }
float encRim() { return smoothstep(0.30, 0.80, uIntro); }
float encFill() { return smoothstep(0.50, 1.00, uIntro); }
float encPiso() { return smoothstep(0.00, 0.35, uIntro); }

// rectángulo emisor ubicado en el espacio: centro c, normal n (mira hacia la escena), ejes u y v
vec3 softbox(vec3 o, vec3 d, vec3 c, vec3 n, vec3 u, vec3 v, vec2 medio, vec3 col, float blando) {
  float den = dot(d, n);
  if (den > -1e-4) return vec3(0.0);
  float t = dot(c - o, n) / den;
  if (t < 0.0) return vec3(0.0);
  vec3 h = o + d * t - c;
  vec2 uv = vec2(dot(h, u), dot(h, v)) / medio;
  float s = blando * (0.35 + t * 0.12);
  float mx = 1.0 - smoothstep(1.0 - s, 1.0 + s, abs(uv.x));
  float my = 1.0 - smoothstep(1.0 - s, 1.0 + s, abs(uv.y));
  float centro = 0.82 + 0.18 * (1.0 - 0.5 * dot(uv, uv));
  return col * mx * my * centro;
}

vec3 paredNombre(vec3 o, vec3 d, float rugoso) {
  if (d.z <= 0.0) return vec3(0.0);
  float t = (11.0 - o.z) / d.z;
  vec3 h = o + d * t;
  vec2 uv = vec2(h.x / 9.0, (h.y - 0.6) / 2.2) * 0.5 + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
  float a = textureLod(uNombre, vec2(uv.x, 1.0 - uv.y), rugoso * 6.0).r;
  return vec3(0.95, 0.93, 0.88) * a * 0.42 * encFill();
}

vec3 pisoColor(vec3 p) {
  float r2 = dot(p.xz, p.xz);
  float charco = exp(-r2 * 0.42) * 0.95 + exp(-r2 * 0.05) * 0.10;
  return vec3(0.055, 0.055, 0.058) * charco * encPiso();
}

vec3 entorno(vec3 o, vec3 d, float rugoso) {
  float b = 0.35 + rugoso * 4.0;
  vec3 col = vec3(0.0);
  // luz principal: softbox cenital apenas delante del objeto
  col += softbox(o, d, vec3(uLuz.x * 0.9, 3.7, 1.0 + uLuz.y * 0.5), normalize(vec3(0.0, -1.0, -0.18)), vec3(1.0, 0.0, 0.0), normalize(vec3(0.0, -0.18, 1.0)),
                 vec2(2.6, 1.7), vec3(1.0, 0.985, 0.955) * 4.6 * encKey(), b);
  // relleno: tira vertical a la izquierda
  col += softbox(o, d, vec3(-4.4, 0.7, 1.3), vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0),
                 vec2(0.65, 2.8), vec3(0.93, 0.94, 0.96) * 1.9 * encFill(), b);
  // contraluces: dos tiras detrás que dibujan el contorno; la derecha, fría (el único azul de la escena)
  col += softbox(o, d, vec3(3.0, 0.9, -4.2), normalize(vec3(-0.55, 0.0, 1.0)), normalize(vec3(1.0, 0.0, 0.55)), vec3(0.0, 1.0, 0.0),
                 vec2(0.5, 2.8), vec3(0.40, 0.55, 1.0) * 5.0 * encRim(), b);
  col += softbox(o, d, vec3(-3.4, 1.1, -4.0), normalize(vec3(0.6, 0.0, 1.0)), normalize(vec3(1.0, 0.0, -0.6)), vec3(0.0, 1.0, 0.0),
                 vec2(0.45, 2.6), vec3(0.95, 0.95, 0.97) * 3.0 * encRim(), b);
  // gran panel tenue detrás de la cámara (degradé vertical): dibuja el volumen de las caras frontales
  col += softbox(o, d, vec3(0.0, 1.6, 12.0), vec3(0.0, 0.0, -1.0), vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0),
                 vec2(8.0, 4.4), vec3(1.0) * 0.30 * encFill(), b * 1.4) * smoothstep(-0.12, 0.5, d.y + 0.1);
  col += paredNombre(o, d, rugoso);
  // piso y fondo
  if (d.y < 0.0) {
    float t = (PISO - o.y) / d.y;
    vec3 p = o + d * t;
    col += pisoColor(p) * exp(-max(t - 3.0, 0.0) * 0.12);
  }
  return col;
}

vec3 sombrearMetal(vec3 p, vec3 rd, vec3 n, bool secundario) {
  vec3 v = -rd;
  vec3 r = reflect(rd, n);
  float ndv = max(dot(n, v), 0.0);
  float rugoso = 0.11;
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - ndv, 5.0);
  vec3 refl = entorno(p + n * 0.002, r, rugoso);
  // un rebote sobre la propia pieza (interior del anillo)
  if (!secundario && uCalidad > 0.5) {
    float t2 = marchar(p + n * 0.004, r, 48);
    if (t2 > 0.0) {
      vec3 p2 = p + n * 0.004 + r * t2;
      vec3 n2 = normalEn(p2);
      vec3 r2 = reflect(r, n2);
      float nd2 = max(dot(n2, -r), 0.0);
      vec3 F2 = F0 + (1.0 - F0) * pow(1.0 - nd2, 5.0);
      refl = entorno(p2 + n2 * 0.002, r2, rugoso) * F2;
    }
  }
  float ao = oclusion(p, n);
  return refl * F * mix(0.55, 1.0, ao);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = (frag - 0.5 * uRes) / uRes.y;
  vec2 uvc = uv - uEncuadre;

  // cámara: teleobjetivo, apenas por encima del objeto
  vec3 ro = vec3(0.0, 0.62, uDist);
  vec3 objetivo = vec3(0.0, -0.06, 0.0);
  vec3 fw = normalize(objetivo - ro);
  vec3 ri = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(ri, fw);
  vec3 rd = normalize(uvc.x * ri + uvc.y * up + 1.9 * fw);

  vec3 col;
  int pasos = uCalidad > 0.5 ? 96 : 64;
  float t = marchar(ro, rd, pasos);
  if (t > 0.0) {
    vec3 p = ro + rd * t;
    vec3 n = normalEn(p);
    col = sombrearMetal(p, rd, n, false);
  } else if (rd.y < 0.0) {
    // piso negro brillante: charco de luz, sombra de contacto y reflejo de la pieza
    float tp = (PISO - ro.y) / rd.y;
    vec3 p = ro + rd * tp;
    col = pisoColor(p);
    float r2 = dot(p.xz, p.xz);
    if (r2 < 5.0) col *= mix(0.4, 1.0, sombraSuave(p + vec3(0.0, 0.002, 0.0), normalize(vec3(0.0, 1.0, 0.12))));
    vec3 rr = reflect(rd, vec3(0.0, 1.0, 0.0));
    float tr = marchar(p, rr, uCalidad > 0.5 ? 56 : 36);
    if (tr > 0.0) {
      vec3 q = p + rr * tr;
      vec3 nq = normalEn(q);
      float fres = 0.05 + 0.25 * pow(1.0 - max(dot(-rd, vec3(0.0, 1.0, 0.0)), 0.0), 5.0);
      float desv = exp(-tr * 0.9);
      col += sombrearMetal(q, rr, nq, true) * fres * desv * 1.6;
    }
    col *= exp(-max(tp - uDist, 0.0) * 0.08);
  } else {
    col = vec3(0.0);
  }

  // haz del cono de luz cenital, continuo sobre piso y fondo (muy sutil)
  float halo = exp(-pow(uvc.x * 2.6, 2.0)) * smoothstep(-0.55, 0.75, uvc.y) * 0.0045 * encKey();
  col += vec3(halo);

  // tono, viñeta y grano
  col = 1.0 - exp(-col * uExpo);
  col = pow(col, vec3(0.4545));
  float vin = smoothstep(1.25, 0.2, length(uv * vec2(0.85, 1.15)));
  col *= mix(0.72, 1.0, vin);
  col = max(col, vec3(0.040, 0.040, 0.043) * (0.7 + 0.3 * vin));
  col += (hash12(frag + fract(uTime * 7.31) * 113.0) - 0.5) * (2.2 / 255.0);
  fragColor = vec4(col, 1.0);
}
`;
