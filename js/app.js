// ============================================================================
// APLICAÇÃO PRINCIPAL — login, abas, menu, rotas, tela inicial e busca global
// Rotas:  #/inicio   #/<modulo>/<secao>   #/<modulo>/<secao>?q=texto
// ============================================================================
import { ESCOLA, MODULOS, TURMAS } from './config.js';
import { entrar, sessaoAtual, sair, trocarSenha } from './auth.js';
import { esc, icone, aviso, vazio, carregando, delegar, abrirFormulario, erroUsuario } from './ui.js';
import { pedirNovaSenha, painelPedidos } from './acesso.js';
import secretaria from './modules/secretaria.js';
import pedagogico from './modules/pedagogico.js';
import biblioteca from './modules/biblioteca.js';

const modulos = { secretaria, pedagogico, biblioteca };
const DESCRICOES = {
    secretaria: 'Ofícios, transferências, atendimento, protocolo, arquivo digital, impressões e documentos.',
    pedagogico: 'Alunos, ocorrências de alunos e professores, diário da coordenação e saídas antecipadas.',
    biblioteca: 'Acervo, alunos leitores, empréstimos, devoluções e pendências.'
};

// Como cada setor aparece na tela de escolha e na tela de login
const PORTAL = {
    direcao: {
        titulo: 'Direção', sub: 'Direção Escolar', icone: 'school',
        desc: 'Visão geral da escola e acesso completo à Secretaria, à Coordenação e à Biblioteca.',
        itens: ['Painel geral com os números de todos os setores', 'Acesso completo à Secretaria, Coordenação e Biblioteca', 'Pedidos de nova senha e alertas da escola']
    },
    secretaria: {
        titulo: 'Secretaria', sub: 'Secretaria Escolar',
        desc: 'Ofícios, transferências, atendimento, protocolo, arquivo digital e documentos.',
        itens: ['Ofícios e protocolo com número automático', 'Transferências e atendimento ao público', 'Arquivo digital, impressões e relatórios']
    },
    pedagogico: {
        titulo: 'Coordenação', sub: 'Coordenação Pedagógica',
        desc: 'Alunos, ocorrências, diário da coordenação e saídas antecipadas.',
        itens: ['Ocorrências de alunos e de professores', 'Diário da coordenação', 'Saídas antecipadas e relatórios por turma']
    },
    biblioteca: {
        titulo: 'Biblioteca', sub: 'Biblioteca Escolar',
        desc: 'Acervo, alunos leitores, empréstimos, devoluções e pendências.',
        itens: ['Acervo de livros', 'Empréstimos e devoluções', 'Pendências e relatórios']
    }
};

let sessao = null;
let renderAtual = 0;
let setorLogin = null; // setor escolhido na tela inicial, antes do login
const ORDEM_PORTAL = ['direcao', 'secretaria', 'pedagogico', 'biblioteca'];
const iconePortal = id => PORTAL[id].icone || MODULOS[id].icone;
// a Direção é para quem tem acesso a todos os setores (admin e diretor)
const acessaTudo = s => Object.keys(MODULOS).every(m => s.modulos.includes(m));

const $ = sel => document.querySelector(sel);
const pode = id => !!sessao?.modulos.includes(id);

// ---------------------------------------------------------------------------
// Rotas
// ---------------------------------------------------------------------------
function lerRota() {
    const [caminho, consulta = ''] = location.hash.replace(/^#\/?/, '').split('?');
    const [mod = 'inicio', secao] = caminho.split('/').filter(Boolean);
    return { mod, secao, q: new URLSearchParams(consulta).get('q') || '' };
}

export function navegar(rota) {
    const alvo = `#${rota.startsWith('/') ? rota : `/${rota}`}`;
    if (location.hash === alvo) mostrarRota(); else location.hash = alvo;
}

async function mostrarRota() {
    if (!sessao) return;
    const { mod, secao, q } = lerRota();
    fecharMenuMobile();

    if (mod !== 'inicio' && !modulos[mod]) return navegar('/inicio');
    if (mod !== 'inicio' && !pode(mod)) {
        aviso(`Seu usuário não tem acesso ao módulo ${MODULOS[mod].nome}.`, 'erro');
        return navegar('/inicio');
    }

    document.body.dataset.modulo = mod;
    desenharAbas(mod);
    desenharMenu(mod, secao);

    const conteudo = $('#conteudo');
    const el = document.createElement('div');
    el.className = 'pagina';
    conteudo.replaceChildren(el);
    conteudo.scrollTop = 0;
    window.scrollTo(0, 0);
    const meu = ++renderAtual;

    try {
        if (mod === 'inicio') {
            document.title = `Início · ${ESCOLA.nome}`;
            await telaInicio(el);
        } else {
            const m = modulos[mod];
            const s = m.secoes.find(x => x.id === secao) || m.secoes[0];
            if (s.id !== secao) return navegar(`/${mod}/${s.id}`);
            document.title = `${s.nome} · ${MODULOS[mod].nome} · ${ESCOLA.nome}`;
            await m.render(s.id, el, { q, sessao, navegar, abrirNovo: false });
        }
    } catch (err) {
        console.error(err);
        if (meu === renderAtual) {
            el.innerHTML = `${vazio('Não foi possível carregar os dados. Verifique a conexão e tente novamente.', 'alert')}
                <p class="nota" style="text-align:center"><button type="button" class="btn btn-primario" data-tentar>${icone('refresh', 16)} Tentar novamente</button></p>
                <p class="nota" style="text-align:center"><small>Detalhe técnico: ${esc(err.message)}</small></p>`;
            el.querySelector('[data-tentar]').addEventListener('click', mostrarRota);
        }
    }
}

// ---------------------------------------------------------------------------
// Abas do topo (módulos) e menu lateral (seções)
// ---------------------------------------------------------------------------
function desenharAbas(atual) {
    const abas = [{ id: 'inicio', nome: 'Início', icone: 'home' }, ...Object.values(MODULOS)];
    $('#abas').innerHTML = abas.map(a => {
        const bloqueada = a.id !== 'inicio' && !pode(a.id);
        const rota = a.id === 'inicio' ? '/inicio' : `/${a.id}/painel`;
        return `<a role="tab" class="aba aba-${a.id} ${a.id === atual ? 'ativa' : ''} ${bloqueada ? 'bloqueada' : ''}"
            ${bloqueada ? 'aria-disabled="true" title="Seu usuário não tem acesso a este módulo"' : `href="#${rota}"`}
            aria-selected="${a.id === atual}">${icone(bloqueada ? 'lock' : a.icone, 17)}<span>${esc(a.nome)}</span></a>`;
    }).join('');
}

function desenharMenu(mod, secaoAtual) {
    const menu = $('#menu-lateral');
    if (mod === 'inicio') {
        menu.innerHTML = `<div class="menu-cabeca"><span>${icone('home', 18)}</span><div><strong>Início</strong><small>Escolha um setor</small></div></div>
            <nav class="menu-itens">${Object.values(MODULOS).filter(m => pode(m.id)).map(m => `
                <a class="menu-item menu-modulo-${m.id}" href="#/${m.id}/painel">${icone(m.icone, 18)}<span>${esc(m.nome)}</span></a>`).join('')}
            </nav>${rodapeMenu()}`;
        return;
    }
    const m = modulos[mod];
    const secao = secaoAtual || m.secoes[0].id;
    menu.innerHTML = `<div class="menu-cabeca"><span>${icone(MODULOS[mod].icone, 18)}</span><div><strong>${esc(MODULOS[mod].nome)}</strong><small>${esc(ESCOLA.nome)}</small></div></div>
        <nav class="menu-itens">${m.secoes.map(s => `
            <a class="menu-item ${s.id === secao ? 'ativo' : ''}" href="#/${mod}/${s.id}" ${s.id === secao ? 'aria-current="page"' : ''}>${icone(s.icone, 18)}<span>${esc(s.nome)}</span></a>`).join('')}
        </nav>${rodapeMenu()}`;
}

function rodapeMenu() {
    return `<div class="menu-rodape">
        <div class="menu-usuario"><span class="avatar">${esc(iniciais(sessao.nome))}</span><div><strong>${esc(sessao.nome)}</strong><small>${esc(sessao.perfil)}</small></div></div>
        <button type="button" class="btn-trocar-senha" data-trocar-senha>${icone('lock', 15)} Trocar minha senha</button>
        <button type="button" class="btn-sair" data-sair>${icone('logout', 16)} Sair do sistema</button>
        <small class="versao">${esc(ESCOLA.sistema)} v${esc(ESCOLA.versao)} · ${esc(ESCOLA.local)}</small>
    </div>`;
}

const iniciais = nome => String(nome || '?').split(/\s+/).filter(p => /^[A-Za-zÀ-ú]/.test(p)).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';

function abrirMenuMobile() { document.body.classList.add('menu-aberto'); }
function fecharMenuMobile() { document.body.classList.remove('menu-aberto'); }

// ---------------------------------------------------------------------------
// Tela inicial integrada
// ---------------------------------------------------------------------------
async function telaInicio(el) {
    const hora = new Date().getHours();
    const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    const liberados = Object.values(MODULOS).filter(m => pode(m.id));
    el.innerHTML = `
        <section class="boas-vindas">
            <div><h1>${saudacao}, ${esc(sessao.nome.split(' ')[0])}!</h1>
            <p>${esc(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }))} · ${esc(ESCOLA.nome)}</p></div>
        </section>
        <h2 class="secao-titulo">Escolha o setor</h2>
        <div class="grade-setores">${Object.values(MODULOS).map(m => pode(m.id) ? `
            <a class="setor setor-${m.id}" href="#/${m.id}/painel">
                <span class="setor-icone">${icone(m.icone, 28)}</span>
                <strong>${esc(m.nome)}</strong><p>${esc(DESCRICOES[m.id])}</p>
                <span class="setor-entrar">Entrar ${icone('arrow', 16)}</span>
            </a>` : `
            <div class="setor setor-${m.id} bloqueado" title="Seu usuário não tem acesso a este módulo">
                <span class="setor-icone">${icone('lock', 28)}</span>
                <strong>${esc(m.nome)}</strong><p>Sem acesso para este usuário.</p>
            </div>`).join('')}
        </div>
        <div data-pedidos-senha></div>
        <div data-alertas></div>
        <h2 class="secao-titulo">Visão geral da escola</h2>
        <div class="visao-geral">${liberados.map(m => `
            <div class="cartao bloco visao visao-${m.id}" data-resumo="${m.id}">
                <h3>${icone(m.icone, 18)} ${esc(m.nome)}</h3>${carregando()}
            </div>`).join('')}</div>`;

    painelPedidos(el.querySelector('[data-pedidos-senha]'), sessao);

    const alertas = [];
    await Promise.all(liberados.map(async m => {
        const caixa = el.querySelector(`[data-resumo="${m.id}"]`);
        try {
            const r = await modulos[m.id].resumo();
            alertas.push(...r.alertas.map(a => ({ ...a, modulo: m })));
            caixa.innerHTML = `<h3>${icone(m.icone, 18)} ${esc(m.nome)}</h3>
                <div class="mini-indicadores">${r.indicadores.map(i => `
                    <a href="#${i.rota}" class="mini tom-${i.tom}"><strong>${esc(i.valor)}</strong><span>${esc(i.rotulo)}</span></a>`).join('')}</div>
                <a class="link-mais" href="#/${m.id}/painel">Abrir ${esc(m.nome)} ${icone('arrow', 14)}</a>`;
        } catch (err) {
            console.error(err);
            caixa.innerHTML = `<h3>${icone(m.icone, 18)} ${esc(m.nome)}</h3>${vazio('Não foi possível carregar os dados agora.', 'alert')}`;
        }
    }));
    if (!el.isConnected) return;
    el.querySelector('[data-alertas]').innerHTML = alertas.length ? `
        <h2 class="secao-titulo">Precisa de atenção</h2>
        <div class="alertas">${alertas.map(a => `
            <a class="alerta tom-${a.tom}" href="#${a.rota}">${icone('triangle', 18)}<span><small>${esc(a.modulo.nome)}</small>${esc(a.texto)}</span>${icone('arrow', 16)}</a>`).join('')}</div>` : '';
}

// ---------------------------------------------------------------------------
// Busca global (procura nos módulos liberados para o usuário)
// ---------------------------------------------------------------------------
function ligarBuscaGlobal() {
    const input = $('#busca-global');
    const caixa = $('#resultados-busca');
    let espera, consulta = 0;

    const fechar = () => { caixa.hidden = true; };
    const buscar = async () => {
        const q = input.value.trim();
        if (q.length < 2) { fechar(); return; }
        const minha = ++consulta;
        caixa.hidden = false;
        caixa.innerHTML = '<p class="busca-info">Procurando...</p>';
        const grupos = await Promise.all(Object.values(MODULOS).filter(m => pode(m.id)).map(async m => {
            try { return { m, itens: await modulos[m.id].buscar(q) }; } catch { return { m, itens: [] }; }
        }));
        if (minha !== consulta) return;
        const comResultado = grupos.filter(g => g.itens.length);
        caixa.innerHTML = comResultado.length ? comResultado.map(g => `
            <div class="busca-grupo"><h4 class="busca-${g.m.id}">${icone(g.m.icone, 14)} ${esc(g.m.nome)} <small>${g.itens.length}</small></h4>
            ${g.itens.slice(0, 6).map(i => `<a href="#${i.rota}?q=${encodeURIComponent(q)}" class="busca-item"><strong>${esc(i.titulo)}</strong><span>${esc(i.detalhe)}</span></a>`).join('')}
            </div>`).join('') : `<p class="busca-info">Nada encontrado para "${esc(q)}".</p>`;
    };

    input.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(buscar, 250); });
    input.addEventListener('focus', () => { if (input.value.trim().length >= 2) buscar(); });
    input.addEventListener('keydown', e => {
        if (e.key === 'Escape') { fechar(); input.blur(); }
        if (e.key === 'Enter') { e.preventDefault(); caixa.querySelector('.busca-item')?.click(); }
    });
    delegar(caixa, 'click', '.busca-item', () => { fechar(); input.value = ''; });
    document.addEventListener('click', e => { if (!e.target.closest('.busca-global')) fechar(); });
    document.addEventListener('keydown', e => {
        if (e.key === '/' && !e.target.closest('input,textarea,select')) { e.preventDefault(); input.focus(); }
    });
}

// ---------------------------------------------------------------------------
// Tela inicial (escolha do setor) e login
// ---------------------------------------------------------------------------
function desenharPortal() {
    $('#portal-setores').innerHTML = ORDEM_PORTAL.map(id => `
        <button type="button" class="portal-setor setor-${id}" data-setor="${id}">
            <span class="portal-setor-icone">${icone(iconePortal(id), 30)}</span>
            <strong>${esc(PORTAL[id].titulo)}</strong>
            <small>${esc(PORTAL[id].sub)}</small>
            <p>${esc(PORTAL[id].desc)}</p>
            <span class="portal-setor-entrar">Acessar ${icone('arrow', 16)}</span>
        </button>`).join('');
}

function mostrarPortal() {
    setorLogin = null;
    $('#app').hidden = true;
    $('#tela-login').hidden = true;
    $('#tela-portal').hidden = false;
    document.body.dataset.modulo = 'login';
    document.title = `${ESCOLA.nome} · ${ESCOLA.sistema}`;
}

function mostrarLogin(setor) {
    if (!PORTAL[setor]) return mostrarPortal();
    setorLogin = setor;
    const p = PORTAL[setor];
    const tela = $('#tela-login');
    tela.dataset.setor = setor;
    $('#login-setor-icone').innerHTML = icone(iconePortal(setor), 30);
    $('#login-setor-sub').textContent = p.sub;
    $('#login-setor-titulo').textContent = p.titulo;
    $('#login-setor-desc').textContent = p.desc;
    $('#login-setor-itens').innerHTML = p.itens.map(i => `<li>${icone('check', 16)}<span>${esc(i)}</span></li>`).join('');
    $('#login-titulo').textContent = `Entrar na ${p.titulo}`;
    $('#login-erro').hidden = true;
    $('#app').hidden = true;
    $('#tela-portal').hidden = true;
    tela.hidden = false;
    document.body.dataset.modulo = 'login';
    document.title = `Entrar · ${p.titulo} · ${ESCOLA.nome}`;
    setTimeout(() => $('#login-usuario').focus(), 50);
}

function entrarNoApp(s) {
    sessao = s;
    $('#tela-portal').hidden = true;
    $('#tela-login').hidden = true;
    $('#app').hidden = false;
    $('#login-form').reset();
    if (!location.hash || location.hash === '#' || location.hash === '#/') {
        // um setor só? já abre direto nele
        history.replaceState(null, '', sessao.modulos.length === 1 ? `#/${sessao.modulos[0]}/painel` : '#/inicio');
    }
    mostrarRota();
}

function ligarLogin() {
    desenharPortal();
    delegar($('#portal-setores'), 'click', '[data-setor]', (e, alvo) => mostrarLogin(alvo.dataset.setor));
    $('#trocar-setor').addEventListener('click', () => {
        $('#login-form').reset();
        history.replaceState(null, '', location.pathname);
        mostrarPortal();
    });
    $('#esqueci-senha').addEventListener('click', () => pedirNovaSenha({ usuario: $('#login-usuario').value.trim(), setor: setorLogin }));

    const form = $('#login-form');
    const erro = $('#login-erro');
    const btn = form.querySelector('[type=submit]');
    form.addEventListener('submit', async e => {
        e.preventDefault();
        erro.hidden = true;
        btn.disabled = true;
        btn.querySelector('span').textContent = 'Verificando...';
        try {
            const s = await entrar(form.usuario.value, form.senha.value);
            const permitido = setorLogin === 'direcao' ? acessaTudo(s) : (!setorLogin || s.modulos.includes(setorLogin));
            if (!permitido) {
                await sair();
                const e2 = new Error(`Este usuário não tem acesso à ${PORTAL[setorLogin].titulo}. Volte e escolha outro setor.`);
                e2.usuario = true;
                throw e2;
            }
            // a Direção abre na visão geral; os setores abrem direto na própria aba
            if (setorLogin === 'direcao') history.replaceState(null, '', '#/inicio');
            else if (setorLogin && lerRota().mod !== setorLogin) history.replaceState(null, '', `#/${setorLogin}/painel`);
            entrarNoApp(s);
        } catch (err) {
            erro.textContent = err.usuario ? err.message : 'Não foi possível entrar. Verifique a conexão.';
            erro.hidden = false;
            form.senha.value = '';
            form.senha.focus();
            if (!err.usuario) console.error(err);
        } finally {
            btn.disabled = false;
            btn.querySelector('span').textContent = 'Entrar no sistema';
        }
    });
    $('#ver-senha').addEventListener('click', () => {
        const s = form.senha;
        s.type = s.type === 'password' ? 'text' : 'password';
        $('#ver-senha').innerHTML = icone(s.type === 'password' ? 'eye' : 'eyeoff', 18);
    });
}

// ---------------------------------------------------------------------------
// Trocar a própria senha (a qualquer momento depois do login)
// ---------------------------------------------------------------------------
function abrirTrocaSenha() {
    fecharMenuMobile();
    abrirFormulario({
        titulo: 'Trocar minha senha',
        largura: 440,
        botao: 'Salvar nova senha',
        campos: [
            { nome: 'atual', rotulo: 'Senha atual', tipo: 'password', obrigatorio: true, inteiro: true },
            { nome: 'nova', rotulo: 'Nova senha', tipo: 'password', obrigatorio: true, inteiro: true, ajuda: 'Pelo menos 8 caracteres, com letras e números.' },
            { nome: 'confirma', rotulo: 'Repita a nova senha', tipo: 'password', obrigatorio: true, inteiro: true }
        ],
        aoAbrir: form => {
            form.insertAdjacentHTML('afterbegin', `<p class="nota nota-destaque">${icone('shield', 16)}<span>Usuário: <strong>${esc(sessao.usuario)}</strong>. Por segurança, confirme a senha atual antes de criar a nova.</span></p>`);
            for (const n of ['atual', 'nova', 'confirma']) form.elements[n].setAttribute('autocomplete', n === 'atual' ? 'current-password' : 'new-password');
        },
        aoSalvar: async (d, form) => {
            if (d.nova.length < 8) throw erroUsuario('A nova senha precisa ter pelo menos 8 caracteres.');
            if (!/[A-Za-zÀ-ú]/.test(d.nova) || !/\d/.test(d.nova)) throw erroUsuario('Use letras e números na nova senha.');
            if (d.nova !== d.confirma) throw erroUsuario('As duas novas senhas não são iguais.');
            if (d.nova === d.atual) throw erroUsuario('A nova senha precisa ser diferente da atual.');
            try {
                await trocarSenha(d.atual, d.nova);
            } finally {
                for (const n of ['atual', 'nova', 'confirma']) form.elements[n].value = '';
            }
            aviso('Senha trocada com sucesso. Use a nova senha no próximo acesso.');
        }
    });
}

// ---------------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------------
async function iniciar() {
    $('#dl-turmas').innerHTML = TURMAS.map(t => `<option value="${esc(t.nome)}">`).join('');
    ligarLogin();
    ligarBuscaGlobal();

    $('#btn-menu').addEventListener('click', abrirMenuMobile);
    $('#fundo-menu').addEventListener('click', fecharMenuMobile);
    delegar(document.body, 'click', '[data-sair]', async () => {
        await sair();
        sessao = null;
        history.replaceState(null, '', location.pathname);
        mostrarPortal();
    });
    delegar(document.body, 'click', '[data-trocar-senha]', abrirTrocaSenha);
    window.addEventListener('hashchange', () => {
        if (sessao) mostrarRota();
        else if (MODULOS[lerRota().mod]) mostrarLogin(lerRota().mod);
    });

    // Sem sessão: se o endereço já indica um setor (ex.: vindo dos sites antigos), abre o login dele;
    // senão, mostra a tela de escolha do setor.
    const semSessao = () => { const { mod } = lerRota(); if (MODULOS[mod]) mostrarLogin(mod); else mostrarPortal(); };
    try {
        const s = await sessaoAtual();
        $('#carregando-app').remove();
        if (s) entrarNoApp(s); else semSessao();
    } catch (err) {
        console.error(err);
        $('#carregando-app')?.remove();
        semSessao();
    }
}

iniciar();
