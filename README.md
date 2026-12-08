# Sistema Integrado — EREF Iva Ferreira

Um único sistema para **Secretaria**, **Pedagógico** e **Biblioteca**. Ele substitui os três
sites separados (`secretaria`, `pedagogico` e `biblioteca`.erefivaferreira.com).

- **Tela de entrada:** a pessoa escolhe **Direção**, **Secretaria**, **Coordenação** ou **Biblioteca** e só então vê o login daquele setor.
  A **Direção** é só para quem acessa todos os setores (`admin` e `diretor`) e abre na visão geral da escola.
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

Todas as contas entram pelo **Firebase Authentication** do projeto `erefif-20e2c`. O usuário digitado na tela
(ex.: `thiago.nunes`) é ligado a um e-mail interno (ex.: `thiago.nunes@eref.ivaferreira`) em [`js/config.js`](js/config.js).
A senha fica só no Firebase. Para criar uma conta ou trocar uma senha, use o console (Authentication → Usuários).

| Usuário | Setores |
|---|---|
| admin, diretor | Secretaria, Pedagógico, Biblioteca |
| secretaria | Secretaria, Biblioteca |
| thiago.nunes, michelle.herculano, coordenacao | Pedagógico, Biblioteca |
| biblioteca | Biblioteca |

**Quem bloqueia de verdade é o banco**: as regras em [`firestore.rules`](firestore.rules) liberam cada coleção só para
os e-mails daquele setor. Para mudar o acesso de alguém, altere a lista `modulos` em `js/config.js` **e** a lista
correspondente em `firestore.rules`, depois publique as regras no console (Firestore Database → Regras).

O cadastro de contas pelo site está desligado no Firebase (Authentication → Configurações → Ações do usuário):
contas novas só podem ser criadas pelo console.

### Trocar minha senha

Depois de entrar, qualquer pessoa pode trocar a própria senha no menu lateral (**Trocar minha senha**).
Por segurança, o sistema pede a senha atual antes de aceitar a nova (mínimo de 8 caracteres, com letras e números).

### Esqueci minha senha

Na tela de login há o link **Esqueci minha senha**. A pessoa informa usuário, nome e um contato (WhatsApp, telefone ou e-mail),
e o pedido é gravado na coleção `solicitacoes_senha` (banco `eref`). A senha **não** é enviada automaticamente.

Os pedidos aparecem na tela **Início** dos usuários listados em `GESTORES_ACESSO` (em `js/config.js`), com o botão
**Como resolver**, que mostra o passo a passo certo para cada tipo de conta, e o botão **Resolvido**.

Os e-mails das contas são internos e não recebem mensagens. Para trocar a senha, no console do Firebase exclua o usuário
e crie de novo com o mesmo e-mail e a nova senha.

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

## Segurança

- Só entra quem tem conta no Firebase Authentication, e cada setor só lê e grava as próprias coleções (`firestore.rules`).
- Sem login, a única ação permitida no banco é **enviar** um pedido de nova senha. Os pedidos só podem ser lidos pelos gestores.
- O antigo banco do site Pedagógico (projeto `gen-lang-client-0113178044`) foi copiado para este projeto
  (coleções `ped_*`) e ficou **bloqueado**, guardado como cópia de segurança.
- Todo texto digitado é exibido de forma segura (sem injeção de código).
- Nunca escreva senhas em arquivos do repositório: ele é público.

## Estrutura dos arquivos

```
index.html              página única (escolha do setor + login + sistema)
css/app.css             visual de todo o sistema
js/config.js            usuários, permissões, turmas
js/firebase.js          conexão com o Firebase (um projeto só)
firestore.rules         regras de acesso do banco, por setor
js/store.js             leitura/gravação (com cache)
js/auth.js              login unificado
js/acesso.js            "Esqueci minha senha": pedido e painel dos gestores
js/ui.js                componentes: janelas, tabelas, avisos, datas, impressão
js/registros.js         tela genérica de lista + busca + filtros + cadastro
js/app.js               abas, menu, rotas, tela inicial, busca global
js/modules/             secretaria.js · pedagogico.js · biblioteca.js
img/                    logo, selo e ícones da escola
implantacao/            páginas de redirecionamento dos sites antigos
testes/                 teste automático com Firebase falso (não toca nos dados reais)
```

## Banco de dados

Projeto Firebase `erefif-20e2c`, banco `(default)`:

| Setor | Coleções |
|---|---|
| Secretaria | `oficios`, `transferencias`, `atendimentos`, `protocolos`, `arquivos`, `impressoes` |
| Biblioteca | `books`, `students`, `loans` |
| Pedagógico | `ped_students`, `ped_occurrences`, `ped_teacher_occurrences`, `ped_diary`, `ped_early_exits` |
| Acesso | `solicitacoes_senha` |

Registros novos ganham o campo `createdAt`, que ajuda a ordenar. Os registros antigos continuam funcionando sem ele.

## Testes

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

```bash
node testes/teste.js
```

O teste abre o sistema num navegador real (Playwright) com um **Firebase falso em memória** e dados fictícios.
Ele cobre login, permissões, cadastro em todos os setores, empréstimo/devolução, busca global, proteção contra
injeção de código, celular e falta de conexão.
