# Como adicionar termos e imagens

Todos os jogos (Memória, Caça-palavras, Forca e Queda) usam o mesmo catálogo
de termos: `src/games/content/termos.json`. Cada termo tem um nome e uma
imagem. As imagens **não ficam no repositório**: ficam no **Vercel Blob**
(store `imagens-anatomia`, na conta Vercel do projeto), e o `termos.json`
guarda só o endereço de cada uma.

Resumo: **preparar a imagem → subir no Blob → copiar a URL → acrescentar o
termo no fim do `termos.json` → testar → commit.**

## 1. Preparar a imagem

- **Formato:** PNG, JPG ou WebP.
- **Tamanho:** cerca de 800 px no lado maior e, de preferência, **menos de
  300 KB**. A Queda carrega a imagem original, sem otimização, e imagens
  pesadas atrasam o início da partida no celular. Para reduzir, use por
  exemplo o [Squoosh](https://squoosh.app).
- **Enquadramento:** a estrutura centralizada, com pouca margem. Os cards são
  quase quadrados e a imagem é encaixada inteira (sem cortar).
- **Fundo branco é bem-vindo:** os cards mostram as imagens numa moldura
  branca, nos dois temas (claro e escuro).
- **Sem o nome da estrutura escrito na imagem**: entregaria a resposta.
  Setas ou destaques indicando a região são ótimos.
- **Direitos de uso:** use imagens próprias, com licença livre ou com
  autorização de quem as produziu.

## 2. Nomear o arquivo

Letras minúsculas, sem acentos, sem espaços, palavras separadas por hífen. O
ideal é usar o mesmo texto do `id` do termo (passo 4):

```
biceps-braquial.png        ✔
Bíceps Braquial (1).PNG    ✘
```

## 3. Subir no Vercel Blob

1. Entre em [vercel.com](https://vercel.com) com a conta do projeto.
2. *Storage* → store **`imagens-anatomia`**.
3. Entre na pasta da categoria (por exemplo `musculos/` → `superiores/`, ou
   `ossos/`). Para uma categoria nova, use **New folder**, com nome no mesmo
   padrão do passo 2.
4. **Upload** → escolha o arquivo.
5. Clique no arquivo enviado e **copie a URL** dele. Ela começa com
   `https://y1bp0f7aayqnrbef.public.blob.vercel-storage.com/`. Copie em vez de
   montar a URL à mão (o painel pode acrescentar algo ao nome).
6. Abra a URL numa aba anônima do navegador: a imagem deve aparecer.

**Para trocar uma imagem que já está em uso**, suba o arquivo novo com
**outro nome** (por exemplo `biceps-braquial-2.png`) e troque a URL no
`termos.json`. Sobrescrever o arquivo com o mesmo nome funciona, mas o
navegador e a rede de distribuição da Vercel podem continuar mostrando a
versão antiga por bastante tempo.

**Para apagar uma imagem do Blob**, primeiro tire-a do `termos.json` e
publique o site; só depois apague o arquivo.

## 4. Acrescentar o termo no `termos.json`

Abra `src/games/content/termos.json` e acrescente uma entrada **no fim da
lista** (antes do `]` final; lembre da vírgula depois da entrada anterior):

```json
  {
    "id": "biceps-braquial",
    "display": "Bíceps Braquial",
    "dica": "Flexão do cotovelo",
    "imagem": "https://y1bp0f7aayqnrbef.public.blob.vercel-storage.com/musculos/superiores/biceps-braquial.png"
  }
```

| Campo | Regra |
| :--- | :--- |
| `id` | Identificador permanente: minúsculas, sem acentos, números e hífens. Único no catálogo. **Nunca mude o `id` de um termo existente.** |
| `display` | Nome mostrado ao jogador, com acentos e maiúsculas. **Só letras e espaços** (sem hífen, número ou parênteses), e **no máximo 24 letras** sem contar os espaços, para caber no caça-palavras. |
| `dica` | Opcional. Frase curta usada na Forca e na Queda. |
| `imagem` | Obrigatória. A URL copiada no passo 3. Termo sem imagem é ignorado por todos os jogos. |

Regras do catálogo:

- **Sempre acrescente no fim.** Não reordene a lista nem remova termos: o
  desafio diário e a Memória dependem da ordem.
- Corrigir o `display`, a `dica` ou a `imagem` de um termo existente pode;
  mudar o `id`, não.

## 5. Testar

```bash
npm test
```

O teste `src/games/content/termos.test.ts` confere o catálogo: `id`
repetido ou fora do padrão, nome com caractere inválido ou longo demais,
imagem fora do Blob. Se algo estiver errado, a mensagem diz qual termo.

Depois, abra o site localmente (`npm run dev`) e jogue **no modo Treino**
(não grava nada no banco) até o termo novo aparecer. Confira a imagem nos
temas claro e escuro.

## 6. Publicar

Faça o commit na branch `dev`, confira o deploy de preview na Vercel e só
então leve para a `main`:

```bash
git switch dev
git add src/games/content/termos.json
git commit -m "feat: adiciona o termo Bíceps Braquial"
git push origin dev
```
