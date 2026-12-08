# Sistema Integrado — EREF Iva Ferreira

Um único sistema para **Secretaria**, **Pedagógico** e **Biblioteca**. Ele substitui os três
sites separados (`secretaria`, `pedagogico` e `biblioteca`.erefivaferreira.com).

- **Tela de entrada:** a pessoa escolhe **Secretaria**, **Coordenação** ou **Biblioteca** e só então vê o login daquele setor.
  Depois do login, o sistema abre direto no setor escolhido. Quem não tem acesso ao setor recebe um aviso e não entra.
- **Identidade da escola:** logo da EREF Iva Ferreira na tela de entrada, no topo do sistema, no ícone do navegador e nos relatórios impressos.
- **Abas no topo:** Início · Secretaria · Pedagógico · Biblioteca. Cada aba tem o seu menu lateral.
- **Um só login.** Cada usuário vê só os setores liberados para ele. Os outros aparecem com cadeado.
- **Tela inicial integrada:** números de cada setor e alertas, como protocolos em aberto, ocorrências graves e livros atrasados.
- **Busca global** (tecla `/`): procura alunos, ofícios, protocolos, livros, ocorrências etc. em todos os setores liberados.
- **Os dados não mudaram de lugar.** O sistema usa os mesmos bancos Firebase dos sites antigos, então nada foi migrado nem perdido.
- Funciona no computador e no celular. Não precisa instalar nada nem fazer *build*: são arquivos estáticos (GitHub Pages).

## O que cada setor tem

| Setor | Funções (todas as do site antigo, mais melhorias) |
|---|---|
| Secretaria | Painel, Ofícios, Transferências, Atendimento, Protocolo (com número automático e troca de status), Arquivo Digital, Impressões, Documentos para imprimir, Relatórios por período |
| Pedagógico | Painel com ranking de turmas, Alunos, Ocorrências de alunos e de professores (com filtros), Diário da Coordenação, Saída Antecipada, Relatórios por período e turma |
| Biblioteca | Painel, Acervo (cadastrar, editar, excluir), Alunos leitores, Novo empréstimo, Histórico/Baixa, Pendências, Relatórios |

Todo relatório abre pronto para imprimir. Para gerar o PDF, escolha **"Salvar como PDF"** na janela de impressão.

## Usuários e permissões

Ficam em [`js/config.js`](js/config.js), na lista `USUARIOS`. São dois tipos de conta:

1. **Firebase Authentication** (campo `email`): `secretaria`, `admin`, `diretor`. A senha é a mesma do antigo site da Secretaria e se troca no console do Firebase (Authentication).
2. **Conta local** (campo `hash`): `thiago.nunes`, `michelle.herculano`, `coordenacao` (as senhas do antigo Pedagógico) e a nova conta `biblioteca`.
   O arquivo guarda apenas um código (hash) da senha, nunca a senha em si.
   Para criar ou trocar uma senha, abra `ferramentas/gerar-senha.html`, gere o código e cole no campo `hash`.

| Usuário | Setores |
|---|---|
| admin, diretor | Secretaria, Pedagógico, Biblioteca |
| secretaria | Secretaria, Biblioteca |
| thiago.nunes, michelle.herculano, coordenacao | Pedagógico, Biblioteca |
| biblioteca | Biblioteca |

Para mudar o acesso de alguém, edite a lista `modulos` do usuário.

### Esqueci minha senha

Na tela de login há o link **Esqueci minha senha**. A pessoa informa usuário, nome e um contato (WhatsApp, telefone ou e-mail),
e o pedido é gravado na coleção `solicitacoes_senha` (banco `eref`). A senha **não** é enviada automaticamente.

Os pedidos aparecem na tela **Início** dos usuários listados em `GESTORES_ACESSO` (em `js/config.js`), com o botão
**Como resolver**, que mostra o passo a passo certo para cada tipo de conta, e o botão **Resolvido**.

- **Conta do Firebase** (`secretaria`, `admin`, `diretor`): os e-mails são internos e não recebem mensagens. No console do Firebase,
  exclua o usuário e crie de novo com o mesmo e-mail e a nova senha.
- **Conta local**: gere o novo código em `ferramentas/gerar-senha.html` e troque o `hash` do usuário em `js/config.js`.

## Implantação (publicar no ar)

Recomendado: um endereço novo, **sistema.erefivaferreira.com**, e os três endereços antigos redirecionando para ele.

1. **Criar o repositório** `sistema` no GitHub (público, para usar o GitHub Pages grátis) e enviar estes arquivos.
2. No repositório: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
   Em *Custom domain*, informe `sistema.erefivaferreira.com` e marque **Enforce HTTPS** quando ficar disponível.
   (Isso cria o arquivo `CNAME` automaticamente.)
3. **No painel do domínio (Namecheap → Domain List → Manage → Advanced DNS)**, adicione:
   `Tipo: CNAME Record · Host: sistema · Value: thiagosantos-tech.github.io. · TTL: Automatic`
4. Depois que o novo endereço abrir, **substitua o `index.html`** de cada repositório antigo pelo arquivo
   correspondente em [`implantacao/redirecionamentos/`](implantacao/redirecionamentos/). Mantenha o arquivo `CNAME` de cada um.
   Quem abrir o endereço antigo cai direto na aba certa do sistema novo.
5. **Firebase:** no console do projeto `erefif-20e2c`, em *Authentication → Settings → Authorized domains*,
   adicione `sistema.erefivaferreira.com`. Sem isso, o login dos usuários `secretaria`, `admin` e `diretor` não funciona no endereço novo.

Se preferir outro endereço, troque `sistema.erefivaferreira.com` nos passos acima e nos arquivos de redirecionamento.

## Segurança: recomendações importantes

- **As senhas do antigo site Pedagógico estavam escritas em texto aberto num repositório público** e devem ser consideradas expostas.
  Troque-as pela ferramenta `ferramentas/gerar-senha.html`. O ideal é migrar essas contas para o Firebase Authentication:
  crie o usuário no console e troque `hash` por `email` em `js/config.js`.
- Contas locais protegem a **tela**, não o banco. Hoje os bancos da Biblioteca e do Pedagógico aceitam gravação sem login,
  porque os sites antigos já funcionavam assim. O próximo passo é ajustar as **Regras do Firestore** para exigir login
  (`request.auth != null`), depois de migrar todas as contas para o Firebase Authentication.
- Todo texto digitado é exibido de forma segura. Os sites antigos permitiam injetar código pelas caixas de texto.

## Estrutura dos arquivos

```
index.html              página única (escolha do setor + login + sistema)
css/app.css             visual de todo o sistema
js/config.js            usuários, permissões, turmas
js/firebase.js          conexão com os dois bancos Firebase
js/store.js             leitura/gravação (com cache)
js/auth.js              login unificado
js/sha256.js            conferência de senha das contas locais (funciona com e sem HTTPS)
js/acesso.js            "Esqueci minha senha": pedido e painel dos gestores
js/ui.js                componentes: janelas, tabelas, avisos, datas, impressão
js/registros.js         tela genérica de lista + busca + filtros + cadastro
js/app.js               abas, menu, rotas, tela inicial, busca global
js/modules/             secretaria.js · pedagogico.js · biblioteca.js
img/                    logo, selo e ícones da escola
ferramentas/            gerar-senha.html
implantacao/            páginas de redirecionamento dos sites antigos
testes/                 teste automático com Firebase falso (não toca nos dados reais)
```

## Bancos de dados (sem alteração)

| Banco | Projeto Firebase | Coleções |
|---|---|---|
| `eref` | erefif-20e2c | Secretaria: `oficios`, `transferencias`, `atendimentos`, `protocolos`, `arquivos`, `impressoes` · Biblioteca: `books`, `students`, `loans` |
| `ped` | gen-lang-client-0113178044 (banco `ai-studio-…`) | `students`, `occurrences`, `teacher_occurrences`, `diary`, `early_exits` |

Registros novos ganham o campo `createdAt`, que ajuda a ordenar. Os registros antigos continuam funcionando sem ele.

## Testes

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

```bash
SENHA_BIBLIOTECA='...' SENHA_COORDENACAO='...' node testes/teste.js
```

As senhas reais nunca ficam escritas nos arquivos: passe-as só na hora de rodar o teste.

O teste abre o sistema num navegador real (Playwright) com um **Firebase falso em memória** e dados fictícios.
Ele cobre login, permissões, cadastro em todos os setores, empréstimo/devolução, busca global, proteção contra
injeção de código, celular e falta de conexão.
