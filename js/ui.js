// ============================================================================
// COMPONENTES DE INTERFACE COMPARTILHADOS
// ============================================================================
import { ESCOLA } from './config.js';

// ---------------------------------------------------------------------------
// Texto seguro: TODO texto vindo do banco passa por esc() antes de ir à tela.
// ---------------------------------------------------------------------------
export function esc(valor) {
    if (valor === null || valor === undefined) return '';
    return String(valor)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Minúsculas e sem acentos, para buscas. */
export function normalizar(valor) {
    return String(valor ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Liga um evento a vários elementos filhos por seletor (delegação). */
export function delegar(raiz, evento, seletor, fn) {
    raiz.addEventListener(evento, e => {
        const alvo = e.target.closest(seletor);
        if (alvo && raiz.contains(alvo)) fn(e, alvo);
    });
}

// ---------------------------------------------------------------------------
// Ícones (traços no estilo Lucide, licença ISC)
// ---------------------------------------------------------------------------
const ICONES = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
    school: '<path d="M2 21h20"/><path d="M4 21V10l8-5 8 5v11"/><path d="M9.5 21v-5h5v5"/><circle cx="12" cy="11.5" r="1.8"/><path d="M12 5V2.5l3 1.2-3 1.1"/>',
    graduation: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    library: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h7M9 11h5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    filetext: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/>',
    repeat: '<path d="m17 1 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 23-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="m9 14 2 2 4-4"/>',
    clipboardlist: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 12h6M9 16h6"/>',
    folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    triangle: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4M12 16h.01"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="m1 1 22 22"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    exit: '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M21 3v18"/>',
    refresh: '<path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>'
};

export function icone(nome, tamanho = 18) {
    return `<svg class="ico" width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome] || ''}</svg>`;
}

// ---------------------------------------------------------------------------
// Datas — sempre no horário local (o antigo código usava UTC e virava o dia às 21h)
// ---------------------------------------------------------------------------
const pad = n => String(n).padStart(2, '0');
const isoLocal = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function hoje() { return isoLocal(new Date()); }
export function agoraHora() { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
export function somarDias(iso, dias) {
    const d = new Date(`${iso}T12:00:00`);
    d.setDate(d.getDate() + dias);
    return isoLocal(d);
}

/** Converte Timestamp do Firestore, Date, número ou texto ISO para Date. */
export function paraData(v) {
    if (!v) return null;
    if (v instanceof Date) return v;
    if (typeof v.toDate === 'function') return v.toDate();
    if (typeof v === 'object' && 'seconds' in v) return new Date(v.seconds * 1000);
    if (typeof v === 'number') return new Date(v);
    if (typeof v === 'string') {
        const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T12:00:00`) : new Date(v);
        return isNaN(d) ? null : d;
    }
    return null;
}

export function fmtData(v) {
    const d = paraData(v);
    return d ? d.toLocaleDateString('pt-BR') : '—';
}

export function fmtDataHora(v) {
    const d = paraData(v);
    return d ? d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
}

/** Data ISO (AAAA-MM-DD) de um registro, para filtros por período. */
export function isoDoRegistro(v) {
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
    const d = paraData(v);
    return d ? isoLocal(d) : '';
}

export function diasEntre(isoInicio, isoFim) {
    return Math.round((new Date(`${isoFim}T12:00:00`) - new Date(`${isoInicio}T12:00:00`)) / 86400000);
}

/** Ordenação: mais recentes primeiro, usando o campo de data indicado e depois createdAt. */
export function maisRecentes(lista, campo) {
    return [...lista].sort((a, b) => {
        const da = paraData(a[campo])?.getTime() || 0, db = paraData(b[campo])?.getTime() || 0;
        if (db !== da) return db - da;
        return (paraData(b.createdAt)?.getTime() || 0) - (paraData(a.createdAt)?.getTime() || 0);
    });
}

// ---------------------------------------------------------------------------
// Avisos (toast)
// ---------------------------------------------------------------------------
export function aviso(mensagem, tipo = 'ok') {
    let caixa = document.getElementById('toasts');
    if (!caixa) {
        caixa = document.createElement('div');
        caixa.id = 'toasts';
        caixa.setAttribute('aria-live', 'polite');
        document.body.appendChild(caixa);
    }
    const t = document.createElement('div');
    t.className = `toast toast-${tipo}`;
    t.innerHTML = `${icone(tipo === 'erro' ? 'alert' : 'check', 16)}<span>${esc(mensagem)}</span>`;
    caixa.appendChild(t);
    setTimeout(() => { t.classList.add('saindo'); setTimeout(() => t.remove(), 300); }, tipo === 'erro' ? 6000 : 3000);
}

export function erroAoSalvar(err) {
    console.error(err);
    const msg = err?.code === 'permission-denied'
        ? 'Sem permissão para gravar. Saia e entre novamente.'
        : (err?.message || 'Verifique sua conexão.');
    aviso(`Erro: ${msg}`, 'erro');
}

// ---------------------------------------------------------------------------
// Janelas (modal)
// ---------------------------------------------------------------------------
export function abrirModal({ titulo, conteudo, largura = 560, aoFechar }) {
    const fundo = document.createElement('div');
    fundo.className = 'modal-fundo';
    fundo.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(titulo)}" style="max-width:${largura}px">
            <div class="modal-topo">
                <h3>${esc(titulo)}</h3>
                <button type="button" class="btn-icone" data-fechar aria-label="Fechar">${icone('x')}</button>
            </div>
            <div class="modal-corpo">${conteudo}</div>
        </div>`;
    const fechar = () => {
        fundo.remove();
        document.removeEventListener('keydown', esc_);
        aoFechar?.();
    };
    const esc_ = e => { if (e.key === 'Escape') fechar(); };
    fundo.addEventListener('mousedown', e => { if (e.target === fundo) fechar(); });
    delegar(fundo, 'click', '[data-fechar]', fechar);
    document.addEventListener('keydown', esc_);
    document.body.appendChild(fundo);
    // foco imediato no primeiro campo (com atraso, ele "roubava" o cursor de quem já estava digitando)
    if (!fundo.contains(document.activeElement)) {
        fundo.querySelector('input:not([type=hidden]),select,textarea')?.focus({ preventScroll: true });
    }
    return { el: fundo, fechar };
}

export function confirmar(mensagem, { botao = 'Remover', perigo = true } = {}) {
    return new Promise(resolve => {
        let respondido = false;
        const m = abrirModal({
            titulo: 'Confirmação',
            largura: 420,
            conteudo: `<p class="texto-confirma">${esc(mensagem)}</p>
                <div class="form-acoes">
                    <button type="button" class="btn btn-claro" data-fechar>Cancelar</button>
                    <button type="button" class="btn ${perigo ? 'btn-perigo' : 'btn-primario'}" data-ok>${esc(botao)}</button>
                </div>`,
            aoFechar: () => { if (!respondido) resolve(false); }
        });
        m.el.querySelector('[data-ok]').addEventListener('click', () => { respondido = true; m.fechar(); resolve(true); });
    });
}

// ---------------------------------------------------------------------------
// Formulários
// campo: { nome, rotulo, tipo, opcoes, obrigatorio, dica, inteiro (ocupa a linha), min, max, ajuda }
// ---------------------------------------------------------------------------
function opcoesHTML(opcoes, valor) {
    return opcoes.map(o => {
        const op = typeof o === 'string' ? { valor: o, texto: o } : o;
        return `<option value="${esc(op.valor)}" ${String(op.valor) === String(valor ?? '') ? 'selected' : ''}>${esc(op.texto)}</option>`;
    }).join('');
}

export function camposHTML(campos, valores = {}) {
    return `<div class="form-grade">${campos.map(c => {
        const v = valores[c.nome] ?? c.padrao ?? '';
        const req = c.obrigatorio ? 'required' : '';
        const id = `f-${c.nome}-${Math.random().toString(36).slice(2, 7)}`;
        let input;
        switch (c.tipo) {
            case 'select':
                input = `<select id="${id}" name="${c.nome}" ${req}>${opcoesHTML(c.opcoes || [], v)}</select>`; break;
            case 'textarea':
                input = `<textarea id="${id}" name="${c.nome}" rows="${c.linhas || 3}" placeholder="${esc(c.dica || '')}" ${req}>${esc(v)}</textarea>`; break;
            case 'checkbox':
                input = `<label class="check"><input type="checkbox" name="${c.nome}" ${v ? 'checked' : ''}> ${esc(c.texto || '')}</label>`; break;
            case 'file':
                input = `<input id="${id}" type="file" name="${c.nome}" accept="${esc(c.aceitar || '')}">`; break;
            default:
                input = `<input id="${id}" type="${c.tipo || 'text'}" name="${c.nome}" value="${esc(v)}" placeholder="${esc(c.dica || '')}"
                    ${c.min !== undefined ? `min="${c.min}"` : ''} ${c.max !== undefined ? `max="${c.max}"` : ''} ${c.lista ? `list="${c.lista}"` : ''} ${req}>`;
        }
        return `<div class="campo ${c.inteiro ? 'inteiro' : ''}" data-campo="${c.nome}" ${c.oculto ? 'hidden' : ''}>
            ${c.tipo === 'checkbox' ? '' : `<label for="${id}">${esc(c.rotulo)}${c.obrigatorio ? ' *' : ''}</label>`}
            ${input}
            ${c.ajuda ? `<small>${esc(c.ajuda)}</small>` : ''}
        </div>`;
    }).join('')}</div>`;
}

/** Lê os valores de um formulário, com números convertidos e textos aparados. */
export function lerFormulario(form, campos) {
    const dados = {};
    for (const c of campos) {
        const el = form.elements[c.nome];
        if (!el || c.tipo === 'file') continue;
        if (c.tipo === 'checkbox') dados[c.nome] = el.checked;
        else if (c.tipo === 'number') dados[c.nome] = el.value === '' ? null : Number(el.value);
        else dados[c.nome] = (el.value ?? '').trim();
    }
    return dados;
}

/**
 * Abre um formulário em janela. aoSalvar(dados, form) pode lançar Error para mostrar mensagem.
 */
export function abrirFormulario({ titulo, campos, valores = {}, botao = 'Salvar', largura, aoAbrir, aoSalvar }) {
    const m = abrirModal({
        titulo, largura,
        conteudo: `<form novalidate>
            ${camposHTML(campos, valores)}
            <p class="form-erro" hidden></p>
            <div class="form-acoes">
                <button type="button" class="btn btn-claro" data-fechar>Cancelar</button>
                <button type="submit" class="btn btn-primario">${esc(botao)}</button>
            </div>
        </form>`
    });
    const form = m.el.querySelector('form');
    const erro = form.querySelector('.form-erro');
    aoAbrir?.(form, m);
    form.addEventListener('submit', async e => {
        e.preventDefault();
        erro.hidden = true;
        if (!form.checkValidity()) {
            const invalido = form.querySelector(':invalid');
            erro.textContent = 'Preencha os campos obrigatórios (*).';
            erro.hidden = false;
            invalido?.focus();
            return;
        }
        const btn = form.querySelector('[type=submit]');
        btn.disabled = true; btn.textContent = 'Salvando...';
        try {
            await aoSalvar(lerFormulario(form, campos), form);
            m.fechar();
        } catch (err) {
            if (err?.usuario) { erro.textContent = err.message; erro.hidden = false; }
            else erroAoSalvar(err);
        } finally {
            btn.disabled = false; btn.textContent = botao;
        }
    });
    return m;
}

/** Erro de validação com mensagem para o usuário. */
export function erroUsuario(msg) { const e = new Error(msg); e.usuario = true; return e; }

// ---------------------------------------------------------------------------
// Blocos de página
// ---------------------------------------------------------------------------
export function cabecalho(titulo, subtitulo = '', acoes = '') {
    return `<div class="pagina-topo">
        <div><h1>${esc(titulo)}</h1>${subtitulo ? `<p>${esc(subtitulo)}</p>` : ''}</div>
        <div class="pagina-acoes">${acoes}</div>
    </div>`;
}

export function botao(texto, { acao, icone: ic, tipo = 'primario', extra = '' } = {}) {
    return `<button type="button" class="btn btn-${tipo}" ${acao ? `data-acao="${acao}"` : ''} ${extra}>${ic ? icone(ic, 16) : ''}<span>${esc(texto)}</span></button>`;
}

/** Cartões de indicadores. itens: [{rotulo, valor, icone, tom, rota, detalhe}] */
export function indicadores(itens) {
    return `<div class="indicadores">${itens.map(i => `
        <${i.rota ? `a href="#${i.rota}"` : 'div'} class="indicador tom-${i.tom || 'azul'}">
            <div class="indicador-icone">${icone(i.icone || 'grid', 20)}</div>
            <div class="indicador-valor">${esc(i.valor)}</div>
            <div class="indicador-rotulo">${esc(i.rotulo)}</div>
            ${i.detalhe ? `<div class="indicador-detalhe">${esc(i.detalhe)}</div>` : ''}
        </${i.rota ? 'a' : 'div'}>`).join('')}</div>`;
}

export function vazio(texto, ic = 'folder') {
    return `<div class="vazio">${icone(ic, 36)}<p>${esc(texto)}</p></div>`;
}

export function carregando() {
    return '<div class="carregando"><div class="girando"></div><p>Carregando...</p></div>';
}

export function selo(texto, tom = 'cinza') {
    return `<span class="selo selo-${tom}">${esc(texto)}</span>`;
}

/**
 * Tabela. colunas: [{titulo, valor: (linha) => html (já escapado), classe}]
 */
export function tabela(colunas, linhas, textoVazio = 'Nenhum registro.') {
    if (!linhas.length) return `<div class="cartao">${vazio(textoVazio)}</div>`;
    return `<div class="cartao tabela-rolagem"><table class="tabela">
        <thead><tr>${colunas.map(c => `<th class="${c.classe || ''}">${esc(c.titulo)}</th>`).join('')}</tr></thead>
        <tbody>${linhas.map(l => `<tr>${colunas.map(c => `<td class="${c.classe || ''}" data-rotulo="${esc(c.titulo)}">${c.valor(l)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

// ---------------------------------------------------------------------------
// Impressão / PDF — abre uma página pronta para imprimir ou "Salvar como PDF".
// ---------------------------------------------------------------------------
const estiloImpressao = `
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:Arial,Helvetica,sans-serif;color:#1e293b;background:#fff;padding:36px}
    .topo{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1e3fbf;padding-bottom:16px;margin-bottom:20px;gap:16px}
    .marca-doc{display:flex;align-items:center;gap:12px}.marca-doc img{width:52px;height:auto}
    .topo h1{font-size:15px;font-weight:900;color:#1e3fbf;text-transform:uppercase}
    .topo p{font-size:11px;color:#64748b;margin-top:3px}
    .titulo{text-align:right}.titulo h2{font-size:14px;color:#1e3fbf}
    .meta{display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap}
    .meta div{background:#eef2ff;border-radius:6px;padding:8px 14px}
    .meta small{display:block;font-size:9px;font-weight:700;color:#64748b;text-transform:uppercase}
    .meta b{font-size:12px;color:#1e3fbf}
    table{width:100%;border-collapse:collapse}
    th{background:#1e3fbf;color:#fff;font-size:10px;text-transform:uppercase;text-align:left;padding:8px 10px;border:1px solid #1e3fbf}
    td{font-size:11px;padding:7px 10px;border:1px solid #e2e8f0;vertical-align:top}
    tr:nth-child(even) td{background:#f8fafc}
    tfoot td{font-weight:700;background:#eef2ff;color:#1e3fbf}
    .doc{max-width:640px;margin:24px auto;font-size:14px;line-height:1.8;text-align:justify}
    .doc h3{text-align:center;text-transform:uppercase;margin-bottom:24px;color:#1e3fbf}
    .assinatura{margin-top:56px;text-align:center}
    .assinatura div{border-top:1px solid #334155;width:280px;margin:0 auto 6px}
    .assinatura p{font-size:11px;color:#475569}
    .rodape{margin-top:28px;padding-top:12px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:9px;color:#94a3b8}
    @media print{body{padding:16px}@page{margin:12mm}}`;

function abrirImpressao(titulo, corpo) {
    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>${esc(titulo)}</title>
        <style>${estiloImpressao}</style></head><body>${corpo}
        <script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const janela = window.open(url, '_blank');
    if (!janela) {
        const a = document.createElement('a');
        a.href = url; a.download = `${normalizar(titulo).replace(/[^a-z0-9]+/g, '_')}.html`; a.click();
        aviso('O navegador bloqueou a janela; o relatório foi baixado como arquivo.');
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function topoImpressao(setor, titulo) {
    const emissao = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    const selo = new URL('img/selo-eref.png', location.href).href;
    return `<div class="topo"><div class="marca-doc"><img src="${esc(selo)}" alt=""><div><h1>${esc(ESCOLA.nome)}</h1><p>${esc(setor)} · ${esc(ESCOLA.local)}</p></div></div>
        <div class="titulo"><h2>${esc(titulo)}</h2><p>Emitido em ${esc(emissao)}</p></div></div>`;
}

function rodapeImpressao(setor) {
    return `<div class="rodape"><span>${esc(ESCOLA.nome)} · ${esc(setor)}</span><span>Gerado pelo ${esc(ESCOLA.sistema)}</span></div>`;
}

/** Relatório em tabela. linhas = arrays de textos (serão escapados). */
export function imprimirRelatorio({ titulo, setor, colunas, linhas, periodo, responsavel, totalLinha }) {
    const corpo = `${topoImpressao(setor, titulo)}
        <div class="meta">
            <div><small>Total de registros</small><b>${linhas.length}</b></div>
            <div><small>Período</small><b>${esc(periodo || 'Todos os registros')}</b></div>
            ${responsavel ? `<div><small>Gerado por</small><b>${esc(responsavel)}</b></div>` : ''}
        </div>
        <table><thead><tr>${colunas.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${linhas.length ? linhas.map(l => `<tr>${l.map(c => `<td>${esc(c === '' || c === null || c === undefined ? '—' : c)}</td>`).join('')}</tr>`).join('')
            : `<tr><td colspan="${colunas.length}" style="text-align:center;color:#94a3b8;padding:20px">Nenhum registro encontrado.</td></tr>`}</tbody>
        ${totalLinha ? `<tfoot><tr>${totalLinha.map(c => `<td>${esc(c)}</td>`).join('')}</tr></tfoot>` : ''}
        </table>
        <div class="assinatura"><div></div><p>${esc(setor)} — ${esc(ESCOLA.nome)}</p></div>
        ${rodapeImpressao(setor)}`;
    abrirImpressao(titulo, corpo);
}

/** Documento em texto corrido (declarações, autorizações...). corpoHTML já deve vir escapado. */
export function imprimirDocumento({ titulo, setor, corpoHTML, assinatura }) {
    abrirImpressao(titulo, `${topoImpressao(setor, titulo)}
        <div class="doc"><h3>${esc(titulo)}</h3>${corpoHTML}
        <div class="assinatura"><div></div><p>${esc(assinatura || `${setor} — ${ESCOLA.nome}`)}</p></div></div>
        ${rodapeImpressao(setor)}`);
}

/** Texto do período para relatórios. */
export function textoPeriodo(inicio, fim) {
    if (!inicio && !fim) return 'Todos os registros';
    return `${inicio ? fmtData(inicio) : 'início'} a ${fim ? fmtData(fim) : 'hoje'}`;
}

/** Filtra por período usando um campo de data. */
export function filtrarPeriodo(lista, campo, inicio, fim) {
    if (!inicio && !fim) return lista;
    return lista.filter(i => {
        const d = isoDoRegistro(i[campo]) || isoDoRegistro(i.createdAt);
        if (!d) return false;
        if (inicio && d < inicio) return false;
        if (fim && d > fim) return false;
        return true;
    });
}
