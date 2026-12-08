import type { Metadata } from "next";
import Link from "next/link";
import {
  Contato,
  Lista,
  LegalPage,
  Secao,
} from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Termos de Uso | AnatoMatch",
  description: "Regras para usar a plataforma de jogos de anatomia AnatoMatch.",
};

export default function TermosPage() {
  return (
    <LegalPage titulo="Termos de Uso">
      <Secao titulo="1. Aceite">
        <p>
          Ao usar o AnatoMatch (Anato Games) ou entrar com a sua conta Google,
          você concorda com estes Termos e com a{" "}
          <Link
            href="/privacidade"
            className="font-medium text-brand underline"
          >
            Política de Privacidade
          </Link>
          . Se não concordar, não use a plataforma.
        </p>
      </Secao>

      <Secao titulo="2. O que é a plataforma">
        <p>
          O AnatoMatch é uma plataforma educacional gratuita, mantida pela
          equipe de Computação da UFJ, com jogos para estudar anatomia: Memória,
          Caça-Palavras e Forca. Ela está em desenvolvimento (versão de
          protótipo): recursos, conteúdos e regras podem mudar, e o serviço pode
          ficar indisponível ou apresentar erros.
        </p>
      </Secao>

      <Secao titulo="3. Modos de jogo">
        <Lista>
          <li>
            <b>Treino:</b> partidas livres, sem login e sem registro de
            resultados.
          </li>
          <li>
            <b>Diário:</b> exige login. O desafio é o mesmo para todos no dia
            (fuso de São Paulo), com <b>uma partida concluída por dia</b> em
            cada jogo. O resultado é definitivo e não pode ser refeito ou
            alterado.
          </li>
        </Lista>
      </Secao>

      <Secao titulo="4. Conta e login">
        <Lista>
          <li>O acesso é feito exclusivamente com uma conta Google.</li>
          <li>
            Você é responsável pela segurança da sua conta Google e por tudo
            que ocorrer nela dentro da plataforma.
          </li>
          <li>
            Após o primeiro login, você informa o seu vínculo com a anatomia
            (e, se for estudante, curso e período opcionais). Essa informação é
            usada em estudos sobre a plataforma e não concede privilégios nos
            jogos.
          </li>
        </Lista>
      </Secao>

      <Secao titulo="5. Ranking">
        <p>
          Ao concluir o desafio diário, seu primeiro nome, pontuação e tempo
          podem aparecer no Ranking do dia, visível a qualquer visitante. Veja
          os detalhes na Política de Privacidade.
        </p>
      </Secao>

      <Secao titulo="6. Uso adequado">
        <p>É proibido:</p>
        <Lista>
          <li>
            usar robôs, scripts, automações ou qualquer meio para obter
            pontuação ou tempo que não sejam seus;
          </li>
          <li>
            enviar resultados falsos, alterar requisições ou explorar falhas
            para fraudar pontuação, sequência ou ranking;
          </li>
          <li>
            tentar acessar contas, dados ou áreas do sistema sem autorização,
            ou sobrecarregar a infraestrutura;
          </li>
          <li>
            copiar, revender ou redistribuir o conteúdo da plataforma fora do
            uso pessoal e educacional.
          </li>
        </Lista>
        <p>
          Podemos remover resultados suspeitos do ranking e suspender ou
          excluir contas que violem estes Termos, sem aviso prévio nos casos
          mais graves.
        </p>
      </Secao>

      <Secao titulo="7. Conteúdo educacional">
        <p>
          Os termos e imagens anatômicas têm finalidade exclusivamente
          didática. Fazemos o possível para que sejam corretos, mas podem conter
          erros ou simplificações. A plataforma <b>não substitui</b> livros,
          atlas, aulas, orientação docente nem avaliação ou aconselhamento de
          profissionais de saúde.
        </p>
        <p>
          Imagens e outros materiais podem pertencer a terceiros e são exibidos
          para fins educacionais. Se você é titular de um direito e deseja
          solicitar a remoção ou a correção de algum conteúdo, entre em
          contato.
        </p>
      </Secao>

      <Secao titulo="8. Propriedade intelectual">
        <p>
          O código, o design, os ícones, as marcas e a organização da
          plataforma pertencem à equipe do projeto ou aos respectivos titulares.
          Estes Termos não transferem a você nenhum direito de propriedade
          intelectual; você recebe apenas permissão pessoal, limitada e
          revogável para usar a plataforma.
        </p>
      </Secao>

      <Secao titulo="9. Limitação de responsabilidade">
        <p>
          A plataforma é oferecida &quot;no estado em que se encontra&quot;,
          sem garantia de disponibilidade contínua, de ausência de erros ou de
          preservação permanente de pontuações e sequências. Na medida
          permitida pela lei, a equipe não responde por perdas decorrentes de
          indisponibilidade, falhas, perda de progresso ou uso indevido da
          plataforma, sem prejuízo dos direitos que a lei garante a você.
        </p>
      </Secao>

      <Secao titulo="10. Alterações e encerramento">
        <p>
          Podemos alterar estes Termos, mudar ou encerrar recursos ou a
          plataforma a qualquer momento. A data da última atualização fica no
          topo da página. Continuar usando o serviço após uma alteração
          significa que você concorda com a nova versão.
        </p>
      </Secao>

      <Secao titulo="11. Lei aplicável e contato">
        <p>
          Estes Termos são regidos pelas leis da República Federativa do
          Brasil. Dúvidas, pedidos sobre dados pessoais ou solicitações de
          remoção de conteúdo:
        </p>
        <Contato />
      </Secao>
    </LegalPage>
  );
}
