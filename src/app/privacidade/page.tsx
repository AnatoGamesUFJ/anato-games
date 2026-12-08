import type { Metadata } from "next";
import Link from "next/link";
import { COLETA_AUTORIZADA } from "@/lib/metricas/config";
import {
  Contato,
  Lista,
  LegalPage,
  Secao,
} from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Política de Privacidade | AnatoMatch",
  description: "Como o AnatoMatch coleta, usa e protege os seus dados.",
};

export default function PrivacidadePage() {
  return (
    <LegalPage titulo="Política de Privacidade">
      <Secao titulo="1. Sobre esta política">
        <p>
          O AnatoMatch (Anato Games) é uma plataforma educacional de jogos de
          anatomia, mantida pela equipe de Computação da UFJ. Esta política
          explica quais dados pessoais tratamos, para quê, com quem os
          compartilhamos e quais são os seus direitos, em conformidade com a Lei
          Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).
        </p>
        <p>
          Você pode jogar o modo <b>Treino</b> sem conta. O login só é
          necessário para o desafio <b>Diário</b>, que guarda pontuação,
          sequência e participa do ranking.
        </p>
        {!COLETA_AUTORIZADA && (
          <p>
            <b>No momento, a coleta de dados para pesquisa está desativada</b>:
            não pedimos o seu vínculo, não registramos as partidas para
            análise e não usamos o PostHog. Ela só será ligada depois da
            aprovação do projeto pelo Comitê de Ética em Pesquisa. As seções a
            seguir descrevem o que passará a ser coletado a partir de então.
          </p>
        )}
      </Secao>

      <Secao titulo="2. Dados que coletamos">
        <p>
          <b>Ao entrar com o Google</b>, recebemos da sua conta Google e
          gravamos no nosso banco de dados:
        </p>
        <Lista>
          <li>identificador da conta Google;</li>
          <li>nome;</li>
          <li>endereço de e-mail;</li>
          <li>URL da foto de perfil;</li>
        </Lista>
        <p>
          <b>Logo após o primeiro login</b>, pedimos que você informe o seu
          vínculo com a anatomia (estudante, professor(a), profissional da
          saúde/outro vínculo ou público geral) e, se for estudante, o curso e
          o período (ambos opcionais). O domínio do e-mail só é usado para
          sugerir uma opção; quem escolhe é você, e dá para alterar depois no
          menu da conta.
        </p>
        <p>
          Nome e foto são atualizados a cada novo login. Não recebemos nem
          guardamos a sua senha do Google.
        </p>
        <p>
          <b>Ao jogar o desafio Diário</b>, guardamos, para cada jogo (Memória,
          Caça-Palavras e Forca):
        </p>
        <Lista>
          <li>data da última partida diária concluída;</li>
          <li>pontuação do dia, maior pontuação e melhor tempo em vitória;</li>
          <li>tempo da partida do dia e se você venceu;</li>
          <li>sequência atual e maior sequência de dias seguidos;</li>
          <li>
            um registro do estado final da partida (por exemplo, palavras
            encontradas, letras escolhidas ou cartas pareadas), usado para
            mostrar o seu resultado quando você volta no mesmo dia.
          </li>
        </Lista>
        <p>
          <b>Dados de uso, para pesquisa.</b> Em cada partida (Diário ou
          Treino, com ou sem login) registramos: jogo e modo, início e fim,
          duração, pontuação, se venceu ou abandonou e o tipo de aparelho
          (celular, tablet ou computador). No Diário também registramos, para
          cada termo anatômico, se você acertou, quantos erros cometeu e o
          tempo até acertar. Esses registros <b>não guardam nome, e-mail nem
          foto</b>: quando você está logado, a partida é ligada a um código
          pseudônimo (gerado a partir da sua conta, sem como voltar a ela sem
          uma chave secreta da equipe) e ao vínculo, curso e período
          informados. Sem login, a partida fica ligada só a um código da aba do
          navegador, apagado ao fechá-la.
        </p>
        <p>
          Também registramos como o site é usado (páginas vistas, cliques e
          gravações da tela durante a navegação) com a ferramenta PostHog. Os
          campos de texto, seu nome e sua foto são ocultados nessas gravações,
          e nada disso é ligado ao seu nome ou e-mail, apenas ao mesmo código
          pseudônimo.
        </p>
        <p>
          <b>No seu navegador</b>, usamos o armazenamento de sessão para
          lembrar o nome informado no jogo da Memória enquanto a aba estiver
          aberta, e cookies de sessão do sistema de login (NextAuth) para manter
          você conectado. Esses cookies são necessários ao funcionamento do
          login. As ferramentas de métricas usam só o armazenamento de sessão
          (apagado ao fechar a aba), sem cookies. Não usamos cookies de
          publicidade.
        </p>
      </Secao>

      <Secao titulo="3. Para que usamos os dados">
        <Lista>
          <li>identificar você e manter a sua sessão;</li>
          <li>
            salvar o resultado do desafio diário e impedir mais de uma partida
            por dia;
          </li>
          <li>calcular pontuação, recordes e sequência de dias;</li>
          <li>montar o Ranking do dia;</li>
          <li>
            realizar estudos sobre a usabilidade da plataforma e sobre o
            aprendizado de anatomia com os jogos, com dados pseudonimizados;
          </li>
          <li>manter a segurança e o bom funcionamento da plataforma.</li>
        </Lista>
        <p>
          Não vendemos seus dados e não os usamos para publicidade ou perfis
          de marketing.
        </p>
      </Secao>

      <Secao titulo="4. Ranking do dia: o que é público">
        <p>
          O Ranking do dia pode ser visto por qualquer visitante, inclusive sem
          login. Ele mostra apenas quem concluiu o desafio diário daquele jogo
          no dia, com <b>primeiro nome</b>, <b>pontuação</b> e <b>tempo</b>. O
          nome completo, o e-mail e a foto não são enviados ao navegador nessa
          tela. O ranking mostra até 50 posições e recomeça a cada dia.
        </p>
        <p>
          Se não quiser aparecer no ranking, não conclua o desafio diário; o
          modo Treino não entra no ranking.
        </p>
      </Secao>

      <Secao titulo="5. Base legal">
        <p>
          Tratamos os dados para executar o serviço que você solicita ao criar
          a conta e jogar (art. 7º, V, da LGPD) e com base no seu consentimento
          ao entrar com o Google (art. 7º, I). Os dados de uso são tratados
          para a realização de estudos por instituição de pesquisa, de forma
          pseudonimizada (art. 7º, IV), e por legítimo interesse na melhoria
          da plataforma (art. 7º, IX). Alguns dados técnicos são tratados por
          legítimo interesse na segurança e na estabilidade do serviço (art.
          7º, IX).
        </p>
      </Secao>

      <Secao titulo="6. Com quem compartilhamos">
        <p>Usamos fornecedores para operar a plataforma:</p>
        <Lista>
          <li>
            <b>Google</b>: autenticação (login com o Google). A foto de perfil
            é carregada diretamente dos servidores do Google;
          </li>
          <li>
            <b>TiDB (banco de dados em nuvem)</b>: armazenamento de contas e
            progresso;
          </li>
          <li>
            <b>PostHog</b>: análise de uso do site (páginas, cliques e
            gravações de sessão), sem nome nem e-mail;
          </li>
          <li>
            <b>Vercel</b>: hospedagem da aplicação, que, como em provedores de
            hospedagem em geral, pode registrar dados técnicos de acesso, como
            endereço IP e tipo de navegador.
          </li>
        </Lista>
        <p>
          Esses fornecedores podem processar dados fora do Brasil. Também podemos
          divulgar dados quando exigido por lei ou ordem de autoridade.
        </p>
      </Secao>

      <Secao titulo="7. Por quanto tempo guardamos">
        <p>
          Mantemos os dados da conta e o progresso enquanto a conta existir ou
          for necessário para o serviço. Ao pedir a exclusão, removemos ou
          anonimizamos os dados, salvo se a lei exigir guarda por mais tempo.
          Os dados de uso pseudonimizados são mantidos enquanto forem úteis
          aos estudos sobre a plataforma.
        </p>
      </Secao>

      <Secao titulo="8. Seus direitos">
        <p>Conforme o art. 18 da LGPD, você pode, a qualquer momento:</p>
        <Lista>
          <li>confirmar se tratamos seus dados e acessá-los;</li>
          <li>corrigir dados incompletos, inexatos ou desatualizados;</li>
          <li>
            pedir anonimização, bloqueio ou eliminação de dados desnecessários
            ou tratados em desconformidade;
          </li>
          <li>pedir a portabilidade dos dados;</li>
          <li>pedir a exclusão dos dados tratados com base no consentimento;</li>
          <li>revogar o consentimento;</li>
          <li>
            saber com quem compartilhamos os dados e as consequências de não
            consentir.
          </li>
        </Lista>
        <p>
          Hoje a plataforma não tem um botão de exclusão de conta: faça o
          pedido pelo canal de contato abaixo.
        </p>
        <Contato />
      </Secao>

      <Secao titulo="9. Segurança">
        <p>
          Adotamos medidas técnicas razoáveis: login delegado ao Google (sem
          senha própria), conexão criptografada com o banco, validação dos
          resultados no servidor e consultas parametrizadas. Nenhum sistema é
          totalmente imune a falhas; em caso de incidente relevante,
          comunicaremos os afetados conforme a LGPD.
        </p>
      </Secao>

      <Secao titulo="10. Crianças e adolescentes">
        <p>
          A plataforma é voltada a estudantes de nível superior. Menores de 18
          anos devem usá-la com o conhecimento e o consentimento dos
          responsáveis.
        </p>
      </Secao>

      <Secao titulo="11. Alterações">
        <p>
          Podemos atualizar esta política. A data da última atualização fica
          no topo da página. Mudanças relevantes serão destacadas na
          plataforma.
        </p>
        <p>
          Veja também os{" "}
          <Link href="/termos" className="font-medium text-brand underline">
            Termos de Uso
          </Link>
          .
        </p>
      </Secao>
    </LegalPage>
  );
}
