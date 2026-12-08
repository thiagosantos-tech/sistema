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
//  Todas as contas entram pelo Firebase Authentication (projeto erefif-20e2c).
//  A senha fica só no Firebase: para criar ou trocar, use o console
//  (Authentication → Usuários). O e-mail é interno e não recebe mensagens.
//  "modulos" define quais abas cada pessoa pode abrir.
//  IMPORTANTE: as mesmas listas estão em firestore.rules (é lá que o banco
//  realmente bloqueia). Ao mudar o acesso de alguém, mude nos dois lugares.
// ----------------------------------------------------------------------------
export const USUARIOS = {
    'admin':              { nome: 'Administrador',     perfil: 'Administração', email: 'admin@eref.ivaferreira',              modulos: TODOS },
    'diretor':            { nome: 'Direção',           perfil: 'Direção',       email: 'diretor@eref.ivaferreira',            modulos: TODOS },
    'secretaria':         { nome: 'Secretário(a)',     perfil: 'Secretaria',    email: 'secretaria@eref.ivaferreira',         modulos: ['secretaria', 'biblioteca'] },
    'thiago.nunes':       { nome: 'Thiago Nunes',      perfil: 'Coordenação',   email: 'thiago.nunes@eref.ivaferreira',       modulos: ['pedagogico', 'biblioteca'] },
    'michelle.herculano': { nome: 'Michelle Herculano', perfil: 'Coordenação',  email: 'michelle.herculano@eref.ivaferreira', modulos: ['pedagogico', 'biblioteca'] },
    'coordenacao':        { nome: 'Coordenação',       perfil: 'Coordenação',   email: 'coordenacao@eref.ivaferreira',        modulos: ['pedagogico', 'biblioteca'] },
    'biblioteca':         { nome: 'Bibliotecário(a)',  perfil: 'Biblioteca',    email: 'biblioteca@eref.ivaferreira',         modulos: ['biblioteca'] }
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
