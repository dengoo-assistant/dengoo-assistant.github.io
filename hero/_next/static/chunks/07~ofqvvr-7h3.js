(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,51676,e=>{"use strict";var t=e.i(43476),a=e.i(71645);let i=`
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`,o=`
precision highp float;
uniform vec2 u_res;
uniform vec2 u_ptr;
uniform float u_time;
uniform float u_reveal;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}

float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<6;i++){ v += a*noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

/* the D of the ENGOO mark as a signed field */
float markD(vec2 p){
  vec2 q = p;
  q.x -= 0.06;
  float bar = length(max(abs(q - vec2(-0.30, 0.0)) - vec2(0.115, 0.40), 0.0)) - 0.02;
  float bowl = length(max(abs(q - vec2(0.02, 0.0)) - vec2(0.34, 0.40), 0.0)) - 0.02;
  bowl = max(bowl, -(length(q - vec2(0.02, 0.0)) - 0.34));
  return min(bar, bowl);
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*u_res) / min(u_res.x, u_res.y);
  vec2 m = u_ptr;
  float t = u_time * 0.12;

  /* the field is pulled toward the pointer, so the material follows attention */
  float d = length(uv - m);
  vec2 pull = (uv - m) * 0.22 * exp(-d*2.4);
  vec2 p = uv - pull;

  /* domain warp: two octaves of flow, slow and heavy like silk */
  vec2 q = vec2(fbm(p*2.1 + vec2(0.0, t)), fbm(p*2.1 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p*2.1 + 2.4*q + vec2(1.7, 9.2) + t*1.3),
                fbm(p*2.1 + 2.4*q + vec2(8.3, 2.8) - t*1.1));
  float f = fbm(p*2.1 + 2.6*r);

  /* the mark: inside it the material is denser and lit, outside it falls away */
  float md = markD(uv);
  float inside = smoothstep(-0.04, 0.02, md);
  float rim = smoothstep(0.045, 0.0, abs(md));

  /* palette: deep navy → electric blue → cyan → violet */
  vec3 deep = vec3(0.016, 0.020, 0.035);
  vec3 blue = vec3(0.145, 0.388, 0.921);
  vec3 cyan = vec3(0.133, 0.827, 0.933);
  vec3 violet = vec3(0.545, 0.361, 0.965);

  float g = clamp(f*1.15 + 0.15, 0.0, 1.0);
  vec3 col = mix(deep, blue, smoothstep(0.15, 0.75, g));
  col = mix(col, cyan, smoothstep(0.55, 0.95, g) * 0.85);
  col = mix(col, violet, smoothstep(0.72, 1.0, r.x) * 0.55);

  /* shading: take a gradient of the field as a normal, light it, add a caustic band */
  float e = 0.006;
  float fx = fbm((p + vec2(e, 0.0))*2.1 + 2.6*r) - f;
  float fy = fbm((p + vec2(0.0, e))*2.1 + 2.6*r) - f;
  vec3 n = normalize(vec3(-fx*8.0, -fy*8.0, 1.0));
  vec3 L = normalize(vec3(cos(t*0.6)*0.6, sin(t*0.5)*0.5, 0.75));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float caustic = pow(abs(sin(f*14.0 + t*2.0)), 6.0);
  col *= (0.55 + 0.85*diff);
  col += caustic * vec3(0.35, 0.7, 1.0) * 0.55;
  vec2 lp = vec2(cos(t*0.9), sin(t*0.7)) * 0.9;
  float spec = pow(max(0.0, 1.0 - length(uv - lp)*0.85), 6.0);
  col += spec * vec3(0.55, 0.78, 1.0) * 0.85;

  /* inside the mark the material is alive; outside it is a whisper */
  vec3 outside = deep*0.55 + col*0.045;
  col = mix(outside, col*1.35, inside);
  col += rim * vec3(0.35, 0.72, 1.0) * 0.55;

  /* pointer heat */
  col += exp(-d*3.2) * vec3(0.12, 0.22, 0.42) * 0.9;

  /* vignette, grain, reveal */
  float vig = smoothstep(1.35, 0.25, length(uv));
  col *= mix(0.55, 1.0, vig);
  col += (hash(gl_FragCoord.xy + u_time) - 0.5) * 0.022;
  col *= u_reveal;

  gl_FragColor = vec4(col, 1.0);
}
`;e.s(["default",0,function(){let e=(0,a.useRef)(null),[r,l]=(0,a.useState)(!1);return(0,a.useEffect)(()=>{let t=e.current;if(!t)return;let a=window.matchMedia("(prefers-reduced-motion: reduce)").matches,r=t.getContext("webgl",{antialias:!1,alpha:!1,powerPreference:"low-power"});if(!r)return void l(!0);let n=(e,t)=>{let a=r.createShader(e);return r.shaderSource(a,t),r.compileShader(a),a},s=r.createProgram();if(r.attachShader(s,n(r.VERTEX_SHADER,i)),r.attachShader(s,n(r.FRAGMENT_SHADER,o)),r.linkProgram(s),!r.getProgramParameter(s,r.LINK_STATUS))return void l(!0);r.useProgram(s);let c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW);let m=r.getAttribLocation(s,"p");r.enableVertexAttribArray(m),r.vertexAttribPointer(m,2,r.FLOAT,!1,0,0);let f=r.getUniformLocation(s,"u_res"),d=r.getUniformLocation(s,"u_ptr"),h=r.getUniformLocation(s,"u_time"),v=r.getUniformLocation(s,"u_reveal"),u={x:0,y:.1},p={...u},g=0,x=performance.now(),b=!0,w=0,y=Math.min(window.devicePixelRatio||1,1.5),A=()=>{let e=Math.floor(t.clientWidth*y),a=Math.floor(t.clientHeight*y);(t.width!==e||t.height!==a)&&(t.width=e,t.height=a,r.viewport(0,0,e,a))};A(),window.addEventListener("resize",A);let _=e=>{let a=t.getBoundingClientRect(),i=Math.min(a.width,a.height);p={x:(e.clientX-a.left-a.width/2)/i,y:-((e.clientY-a.top-a.height/2)/i)}};window.addEventListener("pointermove",_,{passive:!0});let N=new IntersectionObserver(([e])=>{b=e.isIntersecting},{threshold:.01});N.observe(t);let R=e=>{g=requestAnimationFrame(R),b&&(A(),u.x+=(p.x-u.x)*.06,u.y+=(p.y-u.y)*.06,w+=(1-w)*.045,r.uniform2f(f,t.width,t.height),r.uniform2f(d,u.x,u.y),r.uniform1f(h,a?12:(e-x)/1e3),r.uniform1f(v,a?1:w),r.drawArrays(r.TRIANGLES,0,3))};return a?(r.uniform2f(f,t.width,t.height),r.uniform2f(d,0,.1),r.uniform1f(h,12),r.uniform1f(v,1),r.drawArrays(r.TRIANGLES,0,3)):g=requestAnimationFrame(R),()=>{cancelAnimationFrame(g),window.removeEventListener("resize",A),window.removeEventListener("pointermove",_),N.disconnect()}},[]),(0,t.jsxs)("section",{className:"relative z-10 min-h-[92vh] flex items-center overflow-hidden",children:[(0,t.jsx)("canvas",{ref:e,className:"absolute inset-0 w-full h-full","aria-hidden":"true"}),r&&(0,t.jsx)("div",{className:"absolute inset-0",style:{background:"radial-gradient(60% 60% at 50% 40%, rgba(37,99,235,0.35), rgba(34,211,238,0.12) 45%, #050506 78%)"}}),(0,t.jsx)("div",{className:"absolute inset-0",style:{background:"radial-gradient(75% 60% at 50% 50%, transparent 30%, rgba(5,5,6,0.55) 100%)"}}),(0,t.jsxs)("div",{className:"shell relative",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70 mb-8",children:[(0,t.jsxs)("span",{className:"relative inline-block w-2 h-2",children:[(0,t.jsx)("span",{className:"absolute inset-0 rounded-full bg-cyan-300 animate-ping opacity-75"}),(0,t.jsx)("span",{className:"relative block w-2 h-2 rounded-full bg-cyan-300"})]}),"Open to remote Flutter roles"]}),(0,t.jsxs)("h1",{className:"display-1 mb-8",style:{mixBlendMode:"difference",color:"#fff"},children:["Mahmoud",(0,t.jsx)("br",{}),"Eldengawy"]}),(0,t.jsx)("p",{className:"lede measure mb-10 text-white/80",children:"Flutter developer. 20+ apps shipped on both stores, three companies, and a habit of finishing the whole product."}),(0,t.jsxs)("div",{className:"flex flex-wrap items-center gap-4",children:[(0,t.jsx)("a",{href:"#work",className:"interactive bg-white text-black px-6 py-3 rounded-full text-sm font-semibold",children:"Explore the work"}),(0,t.jsx)("a",{href:"mailto:eldengaawy@gmail.com",className:"interactive text-sm text-white/70 hover:text-white transition-colors",children:"eldengaawy@gmail.com"})]})]})]})}])}]);