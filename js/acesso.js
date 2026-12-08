// ============================================================================
// RECUPERAÇÃO DE SENHA
// Quem esqueceu a senha envia um PEDIDO pela tela de login. O pedido fica na
// coleção "solicitacoes_senha" (banco eref) e aparece na tela inicial dos
// gestores (GESTORES_ACESSO em config.js), que combinam a nova senha com a
// pessoa e marcam o pedido como resolvido.
// ============================================================================
import { USUARIOS, MODULOS, GESTORES_ACESSO } from './config.js';
import * as store from './store.js';
import { esc, icone, abrirModal, abrirFormulario, erroUsuario, aviso, erroAoSalvar, fmtDataHora, maisRecentes, delegar } from './ui.js';

const COLECAO = 'solicitacoes_senha';
const CHAVE_ULTIMO_PEDIDO = 'eref_ultimo_pedido_senha';
const INTERVALO_MINIMO = 2 * 60 * 1000; // evita pedidos repetidos em sequência

const curto = (v, max) => String(v ?? '').trim().slice(0, max);

/** Abre a janela "Esqueci minha senha". */
export function pedirNovaSenha({ usuario = '', setor = '' } = {}) {
    const campos = [
        { nome: 'usuario', rotulo: 'Seu usuário', obrigatorio: true, dica: 'ex.: maria.silva', inteiro: true },
        { nome: 'nome', rotulo: 'Seu nome completo', obrigatorio: true, inteiro: true },
        { nome: 'contato', rotulo: 'WhatsApp, telefone ou e-mail', obrigatorio: true, inteiro: true,
          ajuda: 'A direção vai usar esse contato para combinar a nova senha com você.' },
        { nome: 'mensagem', rotulo: 'Observação (opcional)', tipo: 'textarea', linhas: 2, inteiro: true }
    ];
    abrirFormulario({
        titulo: 'Esqueci minha senha',
        campos,
        valores: { usuario },
        botao: 'Enviar pedido',
        largura: 480,
        aoAbrir: form => {
            form.insertAdjacentHTML('afterbegin', `<p class="nota nota-destaque">${icone('shield', 16)}
                <span>Por segurança, a senha não é enviada automaticamente. Seu pedido vai para a direção da escola,
                que confere quem é você e combina a nova senha pessoalmente ou pelo contato informado.</span></p>`);
            if (usuario) form.elements.nome.focus();
        },
        aoSalvar: async dados => {
            let ultimo = 0;
            try { ultimo = Number(localStorage.getItem(CHAVE_ULTIMO_PEDIDO)) || 0; } catch { /* sem armazenamento */ }
            if (Date.now() - ultimo < INTERVALO_MINIMO) {
                throw erroUsuario('Seu pedido já foi enviado há pouco. Aguarde o contato da direção.');
            }
            const pedido = {
                usuario: curto(dados.usuario, 60).toLowerCase(),
                nome: curto(dados.nome, 120),
                contato: curto(dados.contato, 120),
                mensagem: curto(dados.mensagem, 500),
                setor: MODULOS[setor] ? setor : '',
                status: 'pendente'
            };
            if (pedido.nome.length < 3) throw erroUsuario('Escreva seu nome completo.');
            if (pedido.contato.length < 6) throw erroUsuario('Informe um WhatsApp, telefone ou e-mail válido.');
            await store.adicionar('eref', COLECAO, pedido);
            try { localStorage.setItem(CHAVE_ULTIMO_PEDIDO, String(Date.now())); } catch { /* sem armazenamento */ }
            abrirModal({
                titulo: 'Pedido enviado',
                largura: 440,
                conteudo: `<div class="confirmacao-ok">
                    <span>${icone('check', 28)}</span>
                    <p><strong>Recebemos seu pedido.</strong></p>
                    <p>A direção da escola vai entrar em contato pelo número ou e-mail informado para combinar a sua nova senha.</p>
                    <button type="button" class="btn btn-primario" data-fechar>Entendi</button>
                </div>`
            });
        }
    });
}

export const ehGestor = sessao => !!sessao && GESTORES_ACESSO.includes(sessao.usuario);

function tipoConta(usuario) {
    const c = USUARIOS[usuario];
    if (!c) return 'inexistente';
    return c.email ? 'firebase' : 'local';
}

function comoResolver(pedido) {
    const conta = USUARIOS[pedido.usuario];
    const tipo = tipoConta(pedido.usuario);
    const passos = {
        firebase: `<p>O usuário <strong>${esc(pedido.usuario)}</strong> entra pelo <strong>Firebase</strong> (e-mail <span class="mono">${esc(conta?.email)}</span>).</p>
            <ol class="passos">
                <li>Abra o <a href="https://console.firebase.google.com/project/erefif-20e2c/authentication/users" target="_blank" rel="noopener">console do Firebase → Authentication → Usuários</a>.</li>
                <li>Exclua o usuário com o e-mail <span class="mono">${esc(conta?.email)}</span>.</li>
                <li>Clique em <strong>Adicionar usuário</strong> e crie de novo com o <strong>mesmo e-mail</strong> e a nova senha.</li>
                <li>Passe a nova senha para a pessoa pessoalmente ou pelo contato do pedido.</li>
            </ol>
            <p class="nota">O e-mail dessas contas é interno e não recebe mensagens. Por isso a opção "redefinir senha por e-mail" do Firebase não funciona para elas.</p>`,
        local: `<p>O usuário <strong>${esc(pedido.usuario)}</strong> é uma <strong>conta local</strong> do sistema.</p>
            <ol class="passos">
                <li>Abra a ferramenta <a href="ferramentas/gerar-senha.html" target="_blank" rel="noopener">Gerar senha</a>, digite o usuário <span class="mono">${esc(pedido.usuario)}</span> e a nova senha.</li>
                <li>Copie o código gerado e atualize o campo <span class="mono">hash</span> desse usuário em <span class="mono">js/config.js</span> (ou envie o código para quem cuida do sistema).</li>
                <li>Passe a nova senha para a pessoa pessoalmente ou pelo contato do pedido.</li>
            </ol>`,
        inexistente: `<p>O usuário <strong>${esc(pedido.usuario)}</strong> não existe no sistema.</p>
            <p>Entre em contato com a pessoa para confirmar qual é o usuário correto. Se ela ainda não tiver acesso, crie a conta em <span class="mono">js/config.js</span>.</p>`
    };
    abrirModal({ titulo: 'Como resolver este pedido', largura: 560, conteudo: `${passos[tipo]}
        <div class="form-acoes"><button type="button" class="btn btn-claro" data-fechar>Fechar</button></div>` });
}

/** Bloco da tela inicial com os pedidos pendentes (só para gestores). */
export async function painelPedidos(el, sessao) {
    if (!ehGestor(sessao)) return;
    let lista;
    try {
        lista = await store.listar('eref', COLECAO, { recarregar: true });
    } catch (err) {
        console.error(err);
        return;
    }
    if (!el.isConnected) return;
    el._sessao = sessao;
    const pendentes = maisRecentes(lista.filter(p => p.status !== 'resolvido'), 'createdAt');
    const resolvidos = lista.length - pendentes.length;
    if (!pendentes.length) { el.innerHTML = ''; return; }

    el.innerHTML = `<h2 class="secao-titulo">${icone('lock', 16)} Pedidos de nova senha <span class="selo selo-vermelho">${pendentes.length}</span></h2>
        <div class="lista-cartoes">${pendentes.map(p => {
            const tipo = tipoConta(p.usuario);
            return `<div class="item-cartao pedido-senha" data-id="${esc(p.id)}">
                <span class="cartao-icone tom-vermelho">${icone('user', 20)}</span>
                <div class="cartao-conteudo">
                    <div class="cartao-cabeca"><h3>${esc(p.nome || 'Sem nome')} <span class="sub">usuário: <span class="mono">${esc(p.usuario || '—')}</span>${tipo === 'inexistente' ? ' · <strong class="texto-perigo">usuário não encontrado</strong>' : ''}</span></h3></div>
                    <div class="selos" style="margin-top:6px">
                        <span class="selo selo-azul">${icone('link', 12)} ${esc(p.contato || '—')}</span>
                        ${p.setor && MODULOS[p.setor] ? `<span class="selo selo-cinza">${esc(MODULOS[p.setor].nome)}</span>` : ''}
                        <span class="selo selo-cinza">${icone('clock', 12)} ${esc(fmtDataHora(p.createdAt) || '—')}</span>
                    </div>
                    ${p.mensagem ? `<p class="cartao-texto">${esc(p.mensagem)}</p>` : ''}
                </div>
                <div class="acoes-linha">
                    <button type="button" class="btn btn-claro btn-mini" data-como>${icone('alert', 14)} Como resolver</button>
                    <button type="button" class="btn btn-verde btn-mini" data-resolver>${icone('check', 14)} Resolvido</button>
                </div>
            </div>`;
        }).join('')}</div>
        ${resolvidos ? `<p class="nota" style="margin-top:8px">${resolvidos} pedido(s) já resolvido(s).</p>` : ''}`;

    el._pedidos = pendentes;
    if (el.dataset.ligado) return; // os cliques são ligados uma vez só (o painel é redesenhado ao resolver)
    el.dataset.ligado = '1';
    const achar = alvo => el._pedidos.find(p => p.id === alvo.closest('[data-id]').dataset.id);
    delegar(el, 'click', '[data-como]', (e, alvo) => comoResolver(achar(alvo)));
    delegar(el, 'click', '[data-resolver]', async (e, alvo) => {
        const p = achar(alvo);
        if (!p) return;
        alvo.disabled = true;
        try {
            await store.atualizar('eref', COLECAO, p.id, {
                status: 'resolvido', resolvidoPor: el._sessao.usuario, resolvidoEm: new Date().toISOString()
            });
            aviso('Pedido marcado como resolvido.');
            painelPedidos(el, el._sessao);
        } catch (err) {
            alvo.disabled = false;
            erroAoSalvar(err);
        }
    });
}
