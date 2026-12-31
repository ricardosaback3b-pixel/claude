// O ar da cena: poeira que brilha no sol e raios de luz que vazam por palmeiras, prédios e janelas.
import * as T from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export function criarPoeira(n = 900) { // caixa de 9 m que acompanha a câmera; dentro do apartamento só brilha no facho da janela
  const p = new Float32Array(n * 4); for (let i = 0; i < p.length; i++) p[i] = Math.random(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('s', new T.BufferAttribute(p, 4));
  const u = { t: { value: 0 }, sol: { value: new T.Vector3(0, 1, 0) }, cor: { value: new T.Color(1, .8, .55) }, forca: { value: 0 }, apto: { value: new T.Vector4(0, 0, 0, 0) }, tela: { value: 900 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute vec4 s; uniform float t, tela; uniform vec3 sol; uniform vec4 apto; varying float vA;
    void main(){ vec3 o = s.xyz*9. + vec3(sin(t*.11+s.w*40.)*.6+t*.05, sin(t*.17+s.w*70.)*.35-t*.015, cos(t*.13+s.w*55.)*.6); vec3 w = cameraPosition + mod(o - cameraPosition, 9.) - 4.5; vA = 1.;
      if (apto.w > .5) { vec3 l = vec3(apto.z - w.z, w.y - apto.y, w.x - apto.x), d = vec3(-sol.z, sol.y, sol.x); float k = -l.z/d.z; vec3 q = l + d*k; bool vao = (q.x>-3.9&&q.x<.6)||(q.x>1.7&&q.x<4.05); vA = (l.z>0.&&l.z<9.4&&l.y>0.&&l.y<2.7&&q.y>0.&&q.y<2.4&&vao) ? 1.6 : .0; if (l.z<0.) vA=.25; }
      vec4 v = viewMatrix*vec4(w,1.); float z = -v.z; vA *= smoothstep(.25,.8,z)*(1.-smoothstep(3.2,4.4,z))*(.35+.65*pow(max(0.,dot(normalize(w-cameraPosition),sol)),2.))*(.6+.4*sin(t*1.7+s.w*90.)); gl_Position = projectionMatrix*v; gl_PointSize = clamp(tela*.0022*(.6+s.w)/z, 1., 7.); }`,
    fragmentShader: 'uniform vec3 cor; uniform float forca; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(cor*forca*vA*smoothstep(.5,.05,d),1.); }' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.visible = false; return { o, u };
}
export function criarRaios() { // luz volumétrica em espaço de tela, a partir de onde o sol está no quadro
  return new ShaderPass({ uniforms: { tDiffuse: { value: null }, p: { value: new T.Vector2(.5, .5) }, f: { value: 0 }, cor: { value: new T.Color(1, .8, .55) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform vec2 p; uniform float f; uniform vec3 cor;
    void main(){ vec4 c=texture2D(tDiffuse,u); if(f<.001){ gl_FragColor=c; return; } vec2 d=(p-u); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), s=0., w=1.;
      for(int i=0;i<18;i++){ vec2 q=u+d*(float(i)+j)/18.*.92; vec3 a=texture2D(tDiffuse,clamp(q,.001,.999)).rgb; s+=smoothstep(.75,2.2,dot(a,vec3(.3,.59,.11)))*w; w*=.955; } gl_FragColor=vec4(c.rgb+cor*s/18.*f*(1.-smoothstep(.2,1.25,length(d))),c.a); }` });
}
