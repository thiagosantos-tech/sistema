// ============================================================================
// CAMADA DE DADOS — leitura/gravação no Firestore com cache em memória.
// Todas as telas usam estas funções; nenhuma tela fala com o Firebase direto.
// ============================================================================
import { bancos, fs } from './firebase.js';

const cache = new Map();      // "banco/colecao" -> array de registros
const pendentes = new Map();  // evita buscar a mesma coleção duas vezes ao mesmo tempo

const chave = (banco, colecao) => `${banco}/${colecao}`;
const col = (banco, colecao) => fs.collection(bancos[banco].db, bancos[banco].prefixo + colecao);
const ref = (banco, colecao, id) => fs.doc(bancos[banco].db, bancos[banco].prefixo + colecao, id);

/** Lista todos os registros de uma coleção (usa o cache se já tiver carregado). */
export async function listar(banco, colecao, { recarregar = false } = {}) {
    const k = chave(banco, colecao);
    if (!recarregar && cache.has(k)) return cache.get(k);
    if (pendentes.has(k)) return pendentes.get(k);
    const p = fs.getDocs(col(banco, colecao))
        .then(snap => {
            const itens = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            cache.set(k, itens);
            return itens;
        })
        .finally(() => pendentes.delete(k));
    pendentes.set(k, p);
    return p;
}

/** Cria um registro. Acrescenta "createdAt" com a hora do servidor. */
export async function adicionar(banco, colecao, dados) {
    const ref = await fs.addDoc(col(banco, colecao), { ...dados, createdAt: fs.serverTimestamp() });
    const item = { id: ref.id, ...dados, createdAt: new Date() };
    const k = chave(banco, colecao);
    if (cache.has(k)) cache.get(k).unshift(item);
    return item;
}

/** Atualiza campos de um registro. */
export async function atualizar(banco, colecao, id, campos) {
    await fs.updateDoc(ref(banco, colecao, id), campos);
    const lista = cache.get(chave(banco, colecao));
    const item = lista?.find(i => i.id === id);
    if (item) Object.assign(item, campos);
    return item;
}

/** Remove um registro. */
export async function remover(banco, colecao, id) {
    await fs.deleteDoc(ref(banco, colecao, id));
    const k = chave(banco, colecao);
    if (cache.has(k)) cache.set(k, cache.get(k).filter(i => i.id !== id));
}

/** Esquece o cache (ex.: ao sair do sistema). */
export function limparCache() { cache.clear(); }
