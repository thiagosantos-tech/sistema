// ============================================================================
// LOGIN UNIFICADO
// Um único login para os três setores. Cada usuário vê apenas as abas
// (módulos) liberadas para ele em config.js.
// ============================================================================
import { USUARIOS } from './config.js';
import { auth, authApi } from './firebase.js';
import { limparCache } from './store.js';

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

    if (!conta.email) throw erro('Conta sem método de acesso configurado.');
    try {
        await authApi.signInWithEmailAndPassword(auth, conta.email, senha);
    } catch (err) {
        const mensagens = {
            'auth/wrong-password': 'Usuário ou senha incorretos.',
            'auth/invalid-credential': 'Usuário ou senha incorretos.',
            'auth/invalid-login-credentials': 'Usuário ou senha incorretos.',
            'auth/user-not-found': 'Usuário ou senha incorretos.',
            'auth/user-disabled': 'Este usuário está desativado. Procure a direção.',
            'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos.',
            'auth/network-request-failed': 'Sem conexão com a internet.'
        };
        throw erro(mensagens[err.code] || `Não foi possível entrar (${err.code || err.message}).`);
    }
    const sessao = montarSessao(usuario, conta, 'firebase');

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
    sessao = montarSessao(sessao.usuario, conta, 'firebase');
    await auth.authStateReady();
    if (!auth.currentUser || auth.currentUser.email !== conta.email) { sessionStorage.removeItem(CHAVE_SESSAO); return null; }
    return sessao;
}

/**
 * Troca a senha de quem está logado. Por segurança o Firebase exige a senha atual
 * (reautenticação) antes de aceitar a nova.
 */
export async function trocarSenha(senhaAtual, novaSenha) {
    const user = auth.currentUser;
    if (!user) throw erro('Sua sessão expirou. Saia e entre novamente.');
    try {
        const credencial = authApi.EmailAuthProvider.credential(user.email, senhaAtual);
        await authApi.reauthenticateWithCredential(user, credencial);
    } catch (err) {
        const mensagens = {
            'auth/wrong-password': 'A senha atual está incorreta.',
            'auth/invalid-credential': 'A senha atual está incorreta.',
            'auth/invalid-login-credentials': 'A senha atual está incorreta.',
            'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos.',
            'auth/network-request-failed': 'Sem conexão com a internet.'
        };
        throw erro(mensagens[err.code] || `Não foi possível conferir a senha atual (${err.code || err.message}).`);
    }
    try {
        await authApi.updatePassword(user, novaSenha);
    } catch (err) {
        const mensagens = {
            'auth/weak-password': 'A nova senha é fraca demais. Use pelo menos 8 caracteres, com letras e números.',
            'auth/password-does-not-meet-requirements': 'A nova senha não atende às regras de segurança. Use letras e números.',
            'auth/network-request-failed': 'Sem conexão com a internet.'
        };
        throw erro(mensagens[err.code] || `Não foi possível trocar a senha (${err.code || err.message}).`);
    }
}

export async function sair() {
    sessionStorage.removeItem(CHAVE_SESSAO);
    limparCache();
    try { if (auth.currentUser) await authApi.signOut(auth); } catch (e) { console.warn(e); }
}
