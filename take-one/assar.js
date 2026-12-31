// Material que recebe luz já calculada (textura ou por ponto). O sol pode vir pronto na luz ou bater ao vivo, com sombra nítida.
import * as T from 'three';
export const LUZ = 8, LM = LUZ * Math.PI * 1.15;
const maps = T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance\s*\+=[^;]*;/g, '');
export function assar(m, mapa, sol = false) {
  m.envMapIntensity = m.userData.reflexo ?? .8; if (mapa) { m.lightMap = mapa; m.lightMapIntensity = LM; }
  m.onBeforeCompile = s => {
    if (!mapa) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 luz; varying vec3 vLuz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLuz=luz.rgb*luz.rgb;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLuz;'); }
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', `${mapa ? '' : `irradiance += vLuz*${LM.toFixed(4)};`}\n${sol ? 'irradiance += reflectedLight.directDiffuse*3.6/max(material.diffuseColor,vec3(.02));\n' : ''}${maps}\nirradiance = max(irradiance, vec3(.20,.185,.165)); irradiance *= 2.1/(1.+dot(irradiance,vec3(.085))); // o olho se acostuma com o escuro de dentro sem estourar a varanda\nradiance *= clamp(dot(irradiance,vec3(.12)),.10,1.);`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse=vec3(0.); reflectedLight.directSpecular=vec3(0.);');
  }; m.customProgramCacheKey = () => 'mare' + !!mapa + sol; return m;
}
