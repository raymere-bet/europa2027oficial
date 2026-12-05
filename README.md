# Trio pelo Mundo — funil de pedido

Site estático, sem build e sem dependências de instalação. Três páginas ligadas em
sequência: `index.html` (landing) → `quiz.html` → `pagamento.html`.

## Estrutura

| Arquivo | Função |
| --- | --- |
| `index.html` | Landing com a grade de produtos. Cada botão guarda a família no `localStorage` e abre o quiz. |
| `quiz.html` / `quiz.js` / `quiz.css` | Seis etapas, revisão, tela de verificação de 5 segundos e dois parceiros com contato parcialmente escondido. |
| `pagamento.html` / `pagamento.js` / `pagamento.css` | Dados bancários, botões de copiar, envio do comprovante e tela final de verificação em loop. |
| `dados-paises.js` | Lista de países com código ISO e prefixo telefônico. |
| `styles.css` | Tokens de cor, tipografia e layout. Fonte única de verdade visual. |
| `img/` | Imagens dos produtos, do comprovante Wise, o logo e arquivos auxiliares. |

O logo fica em `img/logo.png` e aparece no cabeçalho, no rodapé (em bloco branco)
e como favicon. Troque o arquivo mantendo o mesmo nome e as proporções quadradas.

## Como trocar as imagens dos produtos

Cada produto usa um arquivo próprio em `img/`, sempre com o nome em minúsculas e
sem espaços. Basta substituir o arquivo mantendo o mesmo nome, ou trocar o
caminho nos três lugares em que ele aparece:

1. O `src` e o `alt` do card em `index.html`.
2. O `src` e o `alt` do botão de mesmo `data-produto`.
3. O objeto correspondente em `PRODUTOS`, dentro de `quiz.js` (usado na revisão).

Recomendações:

1. Imagem quadrada, 800 x 800 px, JPG com fundo branco e menos de 200 KB.
2. O card recorta em 1:1 com `object-fit: cover`; mantenha o assunto centralizado.
3. Escreva sempre um `alt` curto e descritivo em português.

Para trocar a imagem que fica abaixo dos dados bancários, substitua
`img/wise.png`. O arquivo é exibido em largura total, com cantos de 8 px.

## Como trocar o IBAN e os dados bancários

Os valores ficam no bloco `<dl class="banco">` de `pagamento.html`, cada um em um
`<span>` com `id` próprio. O botão ao lado copia exatamente o texto do `span`.

1. `v-nome` — titular da conta.
2. `v-iban` — IBAN, com espaços a cada quatro caracteres.
3. `v-swift` — código Swift/BIC.
4. `v-banco` — banco e endereço.
5. `v-montante` — valor da taxa.
6. `v-referencia` — preenchido automaticamente com o primeiro nome do cliente.

Ao trocar o valor, ajuste também o `aria-label` do botão correspondente, para que
leitores de tela anunciem o campo certo. O IBAN aparece só nessa página; não há
link de pagamento em nenhuma outra tela.

## Publicar no Netlify Drop

1. Confirme que os arquivos estão na pasta do projeto, com `index.html` na raiz.
2. Acesse `app.netlify.com/drop` no navegador do computador.
3. Arraste a pasta inteira (ou o arquivo `.zip` gerado) para a área de envio.
4. Aguarde o upload e o processamento; o Netlify devolve um endereço público.
5. Abra o endereço no celular e percorra o funil inteiro antes de divulgar.
6. Para usar domínio próprio, abra `Domain settings` e siga a verificação de DNS.

O site é 100% estático: não há formulário no servidor, banco de dados nem
variáveis de ambiente. O comprovante fica apenas na memória da página aberta.

## Observações técnicas

1. Todos os arquivos estão em UTF-8, com `meta charset`, viewport, título,
   descrição e Open Graph.
2. O progresso do quiz fica em `localStorage`, nas chaves `eurodocs.quiz`,
   `eurodocs.produto` e `eurodocs.familia`.
3. Nenhuma etapa depende de framework, de build ou de JavaScript de terceiros. A
   única requisição externa é a fonte Inter, com fallback para a fonte do sistema.
4. As bandeiras vêm de `flagcdn.com`, carregadas por código ISO.
