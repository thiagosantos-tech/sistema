// ============================================================================
// CONFIGURAÇÃO GERAL — Sistema Integrado EREF Iva Ferreira
// ============================================================================

export const ESCOLA = {
    nome: 'EREF Iva Ferreira',
    local: 'Feira Nova - PE',
    sistema: 'Sistema Integrado',
    versao: '1.0'
};

// Módulos do sistema (as "abas" do topo)
export const MODULOS = {
    secretaria: { id: 'secretaria', nome: 'Secretaria', icone: 'briefcase', cor: 'var(--c-secretaria)' },
    pedagogico: { id: 'pedagogico', nome: 'Pedagógico', icone: 'graduation', cor: 'var(--c-pedagogico)' },
    biblioteca: { id: 'biblioteca', nome: 'Biblioteca', icone: 'library', cor: 'var(--c-biblioteca)' }
};

const TODOS = ['secretaria', 'pedagogico', 'biblioteca'];

// ----------------------------------------------------------------------------
// USUÁRIOS
//  - Contas com "email" entram pelo Firebase Authentication (projeto erefif-20e2c),
//    exatamente como no antigo site da Secretaria.
//  - Contas com "hash" são contas locais (herdadas do antigo site Pedagógico).
//    Guardamos apenas o hash SHA-256 de  "eref-iva:<usuario>:<senha>" — nunca a senha.
//    Para gerar o hash de uma nova senha, veja o README.
//  - "modulos" define quais abas cada pessoa pode abrir.
// ----------------------------------------------------------------------------
export const USUARIOS = {
    // Firebase Authentication (antigo site da Secretaria)
    'secretaria': { nome: 'Secretário(a)', perfil: 'Secretaria', email: 'secretaria@eref.ivaferreira', modulos: ['secretaria', 'biblioteca'] },
    'admin':      { nome: 'Administrador', perfil: 'Administração', email: 'admin@eref.ivaferreira', modulos: TODOS },
    'diretor':    { nome: 'Direção', perfil: 'Direção', email: 'diretor@eref.ivaferreira', modulos: TODOS },

    // Contas locais (antigo site Pedagógico)
    'thiago.nunes':       { nome: 'Thiago Nunes', perfil: 'Coordenação', hash: 'fa5ddacb2088fc6335d5a2d0232783da102f7c42b698042ccf267a963ad5e45a', modulos: ['pedagogico', 'biblioteca'] },
    'michelle.herculano': { nome: 'Michelle Herculano', perfil: 'Coordenação', hash: '1fd93dbb0e6c9ebb8259a9ff418c58ebc77f29048c63860de42b8fbce583b082', modulos: ['pedagogico', 'biblioteca'] },
    'coordenacao':        { nome: 'Coordenação', perfil: 'Coordenação', hash: 'b4a5af1f21722fa0eae51850954c482ec49025339da709717fed48dafffe8912', modulos: ['pedagogico', 'biblioteca'] },

    // Conta da Biblioteca (o antigo site não tinha login)
    'biblioteca': { nome: 'Bibliotecário(a)', perfil: 'Biblioteca', hash: '17ddd3b2d2bd83dd33d000b916e2b2ac91c85979ce4cd0f215673b0cbe67115b', modulos: ['biblioteca'] }
};

// ----------------------------------------------------------------------------
// RECUPERAÇÃO DE SENHA
//  Quem esquece a senha envia um pedido pela tela de login ("Esqueci minha senha").
//  Os pedidos aparecem na tela inicial dos usuários listados aqui.
// ----------------------------------------------------------------------------
export const GESTORES_ACESSO = ['admin', 'diretor', 'thiago.nunes'];

// ----------------------------------------------------------------------------
// TURMAS — lista única para toda a escola.
//  "codigo" é o formato usado pelo Pedagógico (ex.: 6A) e
//  "nome" é o formato usado pela Biblioteca (ex.: 6º Ano A).
//  Os dois formatos foram mantidos para não quebrar os registros já salvos.
// ----------------------------------------------------------------------------
export const TURMAS = [
    { codigo: '6A', nome: '6º Ano A' },
    { codigo: '6B', nome: '6º Ano B' },
    { codigo: '7A', nome: '7º Ano A' },
    { codigo: '7B', nome: '7º Ano B' },
    { codigo: '8A', nome: '8º Ano A' },
    { codigo: '8B', nome: '8º Ano B' },
    { codigo: '8C', nome: '8º Ano C' },
    { codigo: '9A', nome: '9º Ano A' },
    { codigo: '9B', nome: '9º Ano B' },
    { codigo: '9C', nome: '9º Ano C' }
];

/** Converte qualquer formato de turma ("6A", "6º Ano A") para o código curto. */
export function codigoTurma(valor) {
    if (!valor) return '';
    const t = TURMAS.find(t => t.codigo === valor || t.nome === valor);
    return t ? t.codigo : String(valor);
}
