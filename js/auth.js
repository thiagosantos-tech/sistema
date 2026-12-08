// ============================================================================
// LOGIN UNIFICADO
// Um único login para os três setores. Cada usuário vê apenas as abas
// (módulos) liberadas para ele em config.js.
// ============================================================================
import { USUARIOS } from './config.js';
import { auth, authApi } from './firebase.js';
import { limparCache } from './store.js';
import { sha256Hex as sha256 } from './sha256.js';

const CHAVE_SESSAO = 'eref_sessao';

function erro(msg) { const e = new Error(msg); e.usuario = true; return e; }

function montarSessao(usuario, conta, tipo) {
    return { usuario, nome: conta.nome, perfil: conta.perfil, modulos: [...conta.modulos], tipo };
}

/** Faz login. Retorna a sessão ou lança Error com mensagem amigável. */
export async function entrar(usuarioDigitado, senha) {
    const usuario = String(usuarioDigitado || '').trim().toLowerCase();
    if (!usuario || !senha) throw erro('Preencha o usuário e a senha.');
    const conta = USUARIOS[usuario];
    if (!conta) throw erro('Usuário ou senha incorretos.');

    let sessao;
    if (conta.email) {
        try {
            await authApi.signInWithEmailAndPassword(auth, conta.email, senha);
        } catch (err) {
            const mensagens = {
                'auth/wrong-password': 'Usuário ou senha incorretos.',
                'auth/invalid-credential': 'Usuário ou senha incorretos.',
                'auth/user-not-found': 'Usuário ou senha incorretos.',
                'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos.',
                'auth/network-request-failed': 'Sem conexão com a internet.'
            };
            throw erro(mensagens[err.code] || `Não foi possível entrar (${err.code || err.message}).`);
        }
        sessao = montarSessao(usuario, conta, 'firebase');
    } else if (conta.hash) {
        const h = await sha256(`eref-iva:${usuario}:${senha}`);
        if (h !== conta.hash) throw erro('Usuário ou senha incorretos.');
        sessao = montarSessao(usuario, conta, 'local');
    } else {
        throw erro('Conta sem método de acesso configurado.');
    }

    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    return sessao;
}

/** Recupera a sessão salva (ao recarregar a página). */
export async function sessaoAtual() {
    let sessao;
    try { sessao = JSON.parse(sessionStorage.getItem(CHAVE_SESSAO) || 'null'); } catch { sessao = null; }
    if (!sessao) return null;
    const conta = USUARIOS[sessao.usuario];
    if (!conta) { sessionStorage.removeItem(CHAVE_SESSAO); return null; }
    // permissões sempre vêm da configuração atual, não do que ficou salvo no navegador
    sessao = montarSessao(sessao.usuario, conta, sessao.tipo);
    if (sessao.tipo === 'firebase') {
        await auth.authStateReady();
        if (!auth.currentUser) { sessionStorage.removeItem(CHAVE_SESSAO); return null; }
    }
    return sessao;
}

export async function sair() {
    sessionStorage.removeItem(CHAVE_SESSAO);
    limparCache();
    try { if (auth.currentUser) await authApi.signOut(auth); } catch (e) { console.warn(e); }
}
