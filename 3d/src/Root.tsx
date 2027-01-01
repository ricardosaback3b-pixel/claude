import { Capsula, CapsulaLimpo, CAPSULA_FRAMES } from "./eps/Capsula";
import { PneuVideo, PneuLimpo, PNEU_FRAMES } from "./eps/Pneu";
import React from "react";
import { Composition } from "remotion";
import { Relogio } from "./Video";
import { Mascote } from "./Mascote";
import { Rosto, ROSTO_FRAMES } from "./eps/Rosto";
import { Palavra, PalavraHCapa, PALAVRA_FRAMES } from "./eps/Palavra";
import { Mentira, MENTIRA_FRAMES } from "./eps/Mentira";
import { Huss, HUSS_FRAMES } from "./eps/Huss";
import { Poco, POCO_FRAMES, PocoCapa } from "./eps/Poco";
import { Trem, TREM_FRAMES, TremCapa } from "./eps/Trem";
import { Divida, DIVIDA_FRAMES, DividaCapa } from "./eps/Divida";
import { EseBuraco, ESEBURACO_FRAMES, EseBuracoCapa } from "./eps/EseBuraco";
import { Resenha, ResenhaLimpo, RESENHA_FRAMES } from "./eps/Resenha";
import { Bailao, BailaoLimpo, BAILAO_FRAMES } from "./eps/Bailao";
import { Grito, GritoLimpo, GRITO_FRAMES } from "./eps/Grito";
import { EseMeia, ESEMEIA_FRAMES, EseMeiaCapa } from "./eps/EseMeia";
import { EseBexigas, ESEBEXIGAS_FRAMES, EseBexigasCapa } from "./eps/EseBexigas";
import { Natal, NATAL_FRAMES, NatalCapa } from "./eps/Natal";
import { Rei, REI_FRAMES, ReiCapa, ReiEdit, REI_EDIT_FRAMES } from "./eps/Rei";
import { Toque, TOQUE_FRAMES, ToqueCapa } from "./eps/Toque";
import { Toque2, TOQUE2_FRAMES, Toque2Capa } from "./eps/Toque2";
import { Toque3, TOQUE3_FRAMES, Toque3Capa } from "./eps/Toque3";
import { Cubo, CUBO_FRAMES, CuboLimpo } from "./eps/Cubo";
import { Cor, COR_FRAMES, CorLimpo } from "./eps/Cor";
import { Vila, VILA_FRAMES, VilaLimpo } from "./eps/Vila";
import { Divida2, DIVIDA2_FRAMES, DividaCapa2 } from "./eps/Divida2";
import { Divida3, DIVIDA3_FRAMES, DividaCapa3 } from "./eps/Divida3";
import { TesteV2 } from "./eps/TesteV2";
import { TesteR6 } from "./eps/TesteR6";
import { TesteR6Anim } from "./eps/TesteR6Anim";
import { TesteLuz } from "./eps/TesteLuz";
import { Predio, PREDIO_FRAMES, PredioCapa } from "./eps/Predio";
import { Vlog20261221, VLOG1221_FRAMES, Vlog20261221Capa } from "./eps/Vlog20261221";
import { Elevador, ELEVADOR_FRAMES, ElevadorCapa } from "./eps/Elevador";
import { ExplicaAviao, AVIAO_FRAMES, ExplicaAviaoCapa } from "./eps/ExplicaAviao";
import { Espirro, EspirroLimpo, ESPIRRO_FRAMES } from "./eps/Espirro";
import { ExplicaAirbag, AIRBAG_FRAMES, ExplicaAirbagCapa } from "./eps/ExplicaAirbag";
export const Root: React.FC = () => (
  <>
  <Composition id="Mascote" component={Mascote} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Relogio" component={Relogio} durationInFrames={1622} fps={30} width={1080} height={1920} />
  <Composition id="Espirro" component={Espirro} durationInFrames={ESPIRRO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EspirroLimpo" component={EspirroLimpo} durationInFrames={ESPIRRO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Rosto" component={Rosto} durationInFrames={ROSTO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Palavra" component={Palavra} durationInFrames={PALAVRA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="PalavraH" component={Palavra} durationInFrames={PALAVRA_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="PalavraHCapa" component={PalavraHCapa} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Mentira" component={Mentira} durationInFrames={MENTIRA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="TesteLuz" component={TesteLuz} durationInFrames={150} fps={30} width={1080} height={1920} />
  <Composition id="TesteR6Anim" component={TesteR6Anim} durationInFrames={150} fps={30} width={1080} height={1920} />
  <Composition id="TesteR6" component={TesteR6} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="TesteV2" component={TesteV2} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Huss" component={Huss} durationInFrames={HUSS_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="PocoCapa" component={PocoCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Poco" component={Poco} durationInFrames={POCO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="PredioCapa" component={PredioCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Predio" component={Predio} durationInFrames={PREDIO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Vlog20261221" component={Vlog20261221} durationInFrames={VLOG1221_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Vlog20261221Capa" component={Vlog20261221Capa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Trem" component={Trem} durationInFrames={TREM_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="TremCapa" component={TremCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Toque" component={Toque} durationInFrames={TOQUE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ToqueCapa" component={ToqueCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Toque2" component={Toque2} durationInFrames={TOQUE2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Toque2Capa" component={Toque2Capa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Toque3" component={Toque3} durationInFrames={TOQUE3_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Toque3Capa" component={Toque3Capa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Cubo" component={Cubo} durationInFrames={CUBO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="CuboLimpo" component={CuboLimpo} durationInFrames={CUBO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Cor" component={Cor} durationInFrames={COR_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="CorLimpo" component={CorLimpo} durationInFrames={COR_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Vila" component={Vila} durationInFrames={VILA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="VilaLimpo" component={VilaLimpo} durationInFrames={VILA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EseBuraco" component={EseBuraco} durationInFrames={ESEBURACO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EseBuracoCapa" component={EseBuracoCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Capsula" component={Capsula} durationInFrames={CAPSULA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="CapsulaLimpo" component={CapsulaLimpo} durationInFrames={CAPSULA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Resenha" component={Resenha} durationInFrames={RESENHA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ResenhaLimpo" component={ResenhaLimpo} durationInFrames={RESENHA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Bailao" component={Bailao} durationInFrames={BAILAO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="BailaoLimpo" component={BailaoLimpo} durationInFrames={BAILAO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Grito" component={Grito} durationInFrames={GRITO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="GritoLimpo" component={GritoLimpo} durationInFrames={GRITO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Pneu" component={PneuVideo} durationInFrames={PNEU_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="PneuLimpo" component={PneuLimpo} durationInFrames={PNEU_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EseMeia" component={EseMeia} durationInFrames={ESEMEIA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EseMeiaCapa" component={EseMeiaCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="EseBexigas" component={EseBexigas} durationInFrames={ESEBEXIGAS_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EseBexigasCapa" component={EseBexigasCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Divida" component={Divida} durationInFrames={DIVIDA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Rei" component={Rei} durationInFrames={REI_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ReiEdit" component={ReiEdit} durationInFrames={REI_EDIT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Natal" component={Natal} durationInFrames={NATAL_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="NatalCapa" component={NatalCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ReiCapa" component={ReiCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="DividaCapa" component={DividaCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Divida2" component={Divida2} durationInFrames={DIVIDA2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Divida3" component={Divida3} durationInFrames={DIVIDA3_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="DividaCapa3" component={DividaCapa3} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="DividaCapa2" component={DividaCapa2} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Elevador" component={Elevador} durationInFrames={ELEVADOR_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ExplicaAviao" component={ExplicaAviao} durationInFrames={AVIAO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ExplicaAviaoCapa" component={ExplicaAviaoCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ExplicaAirbag" component={ExplicaAirbag} durationInFrames={AIRBAG_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ExplicaAirbagCapa" component={ExplicaAirbagCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ElevadorCapa" component={ElevadorCapa} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
