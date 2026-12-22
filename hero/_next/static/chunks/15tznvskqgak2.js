(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,84361,e=>{"use strict";var t=e.i(43476),o=e.i(71645);let a=`
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`,i=`
precision highp float;

uniform vec2  u_res;
uniform vec2  u_ptr;
uniform float u_time;
uniform float u_reveal;
uniform float u_spin;
uniform float u_scale;
uniform vec2  u_shift;
uniform float u_gain;

const vec3 PAGE = vec3(0.0196, 0.0196, 0.0235);
const vec3 CYAN = vec3(0.133, 0.827, 0.933);
const vec3 BLUE = vec3(0.145, 0.388, 0.921);

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float noise3(vec3 p){ return mix(noise(p.xy + p.z*13.7), noise(p.yz + p.x*7.1), 0.5); }
float fbm3(vec3 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<4;i++){ v += a*noise3(p); p *= 2.03; a *= 0.5; }
  return v;
}

/* studio environment: dark floor, cool horizon, a warm key and a cyan strip */
vec3 envColor(vec3 d){
  float up = clamp(d.y*0.5+0.5, 0.0, 1.0);
  /* a dark room with one large softbox above and a cool strip at the side:
     this is what the metal actually shows, so it is what makes it metal */
  vec3 c = mix(vec3(0.16, 0.19, 0.24), vec3(0.02, 0.025, 0.04), smoothstep(0.45, 1.0, up));
  float band = smoothstep(0.30, 0.0, abs(d.y - 0.05)) * 0.55;
  c += vec3(0.75, 0.80, 0.90) * band * 1.4;
  float box = pow(max(dot(d, normalize(vec3(-0.30, 0.90, 0.35))), 0.0), 6.0);
  float strip = pow(max(dot(d, normalize(vec3(0.92, 0.06, 0.30))), 0.0), 8.0);
  c += vec3(1.0, 0.99, 0.96) * box * 7.0;
  c += CYAN * strip * 1.5;
  return c;
}

float sdRoundBox(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

/* the D of the mark, in its own plane */
float sdD(vec2 p){
  float stem = sdRoundBox(p - vec2(-0.30, 0.0), vec2(0.085, 0.38), 0.03);
  float ring = abs(length(p) - 0.275) - 0.045;
  float bowl = max(ring, -(p.x + 0.22));
  return min(stem, bowl);
}

float map(vec3 p){
  float a = u_spin;
  float ca = cos(a), sa = sin(a);
  float rx = p.x*ca - p.z*sa;
  float rz = p.x*sa + p.z*ca;
  float d = max(sdD(vec2(rx, p.y)), abs(rz) - 0.24);
  d -= 0.02;
  float flow = fbm3(vec3(rx*1.6, p.y*1.6, rz*1.6) + vec3(u_time*0.10, u_time*0.05, 0.0));
  d += (flow - 0.5) * 0.006;
  d += sin(p.y*7.0 + u_time*1.1 + flow*6.0) * 0.0035;
  return d;
}

vec3 normalAt(vec3 p){
  vec2 e = vec2(0.0014, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)
  ));
}

float softShadow(vec3 ro, vec3 rd){
  float res = 1.0, t = 0.04;
  for(int i=0;i<22;i++){
    float h = map(ro + rd*t);
    res = min(res, 9.0*h/t);
    t += clamp(h, 0.02, 0.22);
    if(res < 0.02 || t > 3.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

float ao(vec3 p, vec3 n){
  float occ = 0.0, sca = 1.0;
  for(int i=0;i<4;i++){
    float h = 0.02 + 0.09*float(i);
    occ += (h - map(p + n*h)) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 2.4*occ, 0.0, 1.0);
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*u_res) / min(u_res.x, u_res.y);
  uv = uv / max(u_scale, 0.4) + u_shift;

  vec3 ro = vec3(0.22 + u_ptr.x*0.16, 0.30 + u_ptr.y*0.10, 1.78);
  vec3 tgt = vec3(0.0, 0.0, 0.0);
  vec3 f = normalize(tgt - ro);
  vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), f));
  vec3 u = cross(f, r);
  vec3 rd = normalize(uv.x*r + uv.y*u + 1.6*f);

  float t = 0.0;
  bool hit = false;
  for(int i=0;i<110;i++){
    vec3 p = ro + rd*t;
    float d = map(p);
    if(d < 0.0010){ hit = true; break; }
    if(t > 5.0) break;
    t += d*0.8;
  }

  vec3 col = PAGE;

  /* floor with a contact shadow, so the object sits in space */
  float floorY = -0.66;
  if(rd.y < -0.001){
    float tf = (floorY - ro.y) / rd.y;
    if(tf > 0.0 && (!hit || tf < t)){
      vec3 fp = ro + rd*tf;
      float fade = smoothstep(1.15, 0.10, length(fp.xy));
      vec3 ld = normalize(vec3(-0.35, 0.85, 0.4));
      float occ = 0.0, tt = 0.04;
      for(int i=0;i<20;i++){
        float hh = map(fp + ld*tt);
        occ = max(occ, 0.05/max(hh, 0.001) * exp(-tt));
        tt += clamp(hh, 0.02, 0.2);
        if(tt > 2.0) break;
      }
      float sh = clamp(1.0 - occ*0.5, 0.0, 1.0);
      vec3 fcol = vec3(0.030, 0.033, 0.040) * sh;
      col = mix(col, fcol, fade*0.9);
    }
  }

  if(hit){
    vec3 p = ro + rd*t;
    vec3 n = normalAt(p);

    vec3 keyDir = normalize(vec3(-0.35, 0.85, 0.4));
    vec3 fillDir = normalize(vec3(0.8, -0.2, 0.5));

    float key = max(dot(n, keyDir), 0.0);
    float fill = max(dot(n, fillDir), 0.0);
    float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    float occ = ao(p, n);
    float sh = softShadow(p + n*0.02, keyDir);

    /* metal: almost no diffuse, the reflection is the material */
    vec3 tint = mix(vec3(0.80, 0.84, 0.90), vec3(0.97, 0.98, 1.0), smoothstep(-0.45, 0.45, p.y));
    col = tint * (0.10 + 0.14*occ);
    col += key * sh * vec3(0.9, 0.94, 1.0) * 0.16;
    col += fill * occ * BLUE * 0.18;

    vec3 refl = reflect(rd, n);
    col = envColor(refl) * tint * (1.15 + 0.9*fres) + col * 0.6;

    vec3 h = normalize(keyDir - rd);
    col += pow(max(dot(n, h), 0.0), 140.0) * vec3(1.0) * 2.6;
    col += pow(fres, 2.0) * mix(CYAN, vec3(1.0), 0.35) * 0.8;
  }

  float edgeFade = smoothstep(1.7, 0.9, length(uv*vec2(1.0, 1.2)));
  col = mix(PAGE, col, edgeFade);
  col += (hash(gl_FragCoord.xy + u_time) - 0.5) * 0.010;
  col *= u_reveal * u_gain;

  gl_FragColor = vec4(col, 1.0);
}
`;e.s(["default",0,function(){let e=(0,o.useRef)(null),[r,n]=(0,o.useState)(!1),[l,c]=(0,o.useState)(!1);return(0,o.useEffect)(()=>{let t=e.current;if(!t)return;let o=window.matchMedia("(prefers-reduced-motion: reduce)").matches,r=t.getContext("webgl",{antialias:!1,alpha:!1,powerPreference:"high-performance"});if(!r)return void n(!0);let l=(e,t)=>{let o=r.createShader(e);return(r.shaderSource(o,t),r.compileShader(o),r.getShaderParameter(o,r.COMPILE_STATUS))?o:(n(!0),null)},s=l(r.VERTEX_SHADER,a),f=l(r.FRAGMENT_SHADER,i);if(!s||!f)return;let m=r.createProgram();if(r.attachShader(m,s),r.attachShader(m,f),r.linkProgram(m),!r.getProgramParameter(m,r.LINK_STATUS))return void n(!0);r.useProgram(m);let h=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,h),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW);let d=r.getAttribLocation(m,"p");r.enableVertexAttribArray(d),r.vertexAttribPointer(d,2,r.FLOAT,!1,0,0);let p=r.getUniformLocation(m,"u_res"),v=r.getUniformLocation(m,"u_ptr"),u=r.getUniformLocation(m,"u_time"),x=r.getUniformLocation(m,"u_reveal"),g=r.getUniformLocation(m,"u_spin"),w=r.getUniformLocation(m,"u_scale"),y=r.getUniformLocation(m,"u_shift"),b=r.getUniformLocation(m,"u_gain"),_={x:0,y:0},A={x:0,y:0},k=.35,E=.16,L=.16,z=0,N=!0,R=0,S=performance.now(),j=Math.min(window.devicePixelRatio||1,1.4),F=()=>{let e=Math.max(1,Math.floor(t.clientWidth*j)),o=Math.max(1,Math.floor(t.clientHeight*j));(t.width!==e||t.height!==o)&&(t.width=e,t.height=o,r.viewport(0,0,e,o))};F(),window.addEventListener("resize",F);let P=e=>{let o=t.getBoundingClientRect(),a=Math.min(o.width,o.height);A={x:(e.clientX-o.left-o.width/2)/a,y:-((e.clientY-o.top-o.height/2)/a)}};window.addEventListener("pointermove",P,{passive:!0});let U=()=>{c(0==(L=L>.02?0:.16))};t.addEventListener("click",U);let T=new IntersectionObserver(([e])=>{N=e.isIntersecting},{threshold:.01});T.observe(t);let C=e=>{z=requestAnimationFrame(C),N&&(F(),E+=(L-E)*.05,k+=.016*E,_.x+=(A.x-_.x)*.05,_.y+=(A.y-_.y)*.05,R=Math.min(1,(e-S)/700),r.uniform2f(p,t.width,t.height),r.uniform2f(v,_.x,_.y),r.uniform1f(u,o?6:(e-S)/1e3),r.uniform1f(x,o?1:R),r.uniform1f(g,k),r.uniform1f(w,t.clientWidth<768?1.15:.42),r.uniform2f(y,t.clientWidth<768?0:-.46,t.clientWidth<768?-.34:-.04),r.uniform1f(b,t.clientWidth<768?1.15:1),r.drawArrays(r.TRIANGLES,0,3))};return o?(r.uniform2f(p,t.width,t.height),r.uniform2f(v,0,0),r.uniform1f(u,6),r.uniform1f(x,1),r.uniform1f(g,.6),r.uniform1f(w,t.clientWidth<768?1.85:1),r.drawArrays(r.TRIANGLES,0,3)):z=requestAnimationFrame(C),()=>{cancelAnimationFrame(z),window.removeEventListener("resize",F),window.removeEventListener("pointermove",P),t.removeEventListener("click",U),T.disconnect()}},[]),(0,t.jsxs)("section",{className:"relative z-10 min-h-[92vh] flex items-end overflow-hidden",style:{background:"#050506"},children:[(0,t.jsx)("canvas",{ref:e,className:"absolute inset-0 w-full h-full cursor-pointer","aria-hidden":"true"}),r&&(0,t.jsx)("div",{className:"absolute inset-0",style:{background:"radial-gradient(55% 55% at 55% 45%, rgba(34,211,238,0.16), rgba(37,99,235,0.10) 45%, #050506 80%)"}}),(0,t.jsxs)("div",{className:"shell relative pb-16 pointer-events-none",children:[(0,t.jsxs)("h1",{className:"display-1 mb-6",children:["Mahmoud",(0,t.jsx)("br",{}),"Eldengawy"]}),(0,t.jsxs)("div",{className:"flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60 mb-6",children:[(0,t.jsxs)("span",{className:"relative inline-block w-2 h-2",children:[(0,t.jsx)("span",{className:"absolute inset-0 rounded-full bg-cyan-300 animate-ping opacity-70"}),(0,t.jsx)("span",{className:"relative block w-2 h-2 rounded-full bg-cyan-300"})]}),"Open to remote Flutter roles"]}),(0,t.jsx)("p",{className:"lede measure mb-8 text-white/70",children:"Flutter developer. 20+ apps shipped on both stores, three companies, and a habit of finishing the whole product."}),(0,t.jsxs)("div",{className:"flex flex-wrap items-center gap-4 pointer-events-auto",children:[(0,t.jsx)("a",{href:"#work",className:"interactive bg-white text-black px-6 py-3 rounded-full text-sm font-semibold",children:"Explore the work"}),(0,t.jsx)("a",{href:"mailto:eldengaawy@gmail.com",className:"interactive text-sm text-white/60 hover:text-white transition-colors",children:"eldengaawy@gmail.com"})]})]}),(0,t.jsx)("div",{className:"absolute bottom-6 right-6 text-[10px] uppercase tracking-[0.22em] text-white/35 pointer-events-none",children:l?"held · click to release":"click the mark to hold it"})]})}])}]);