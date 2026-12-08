// Teste de ponta a ponta do Sistema Integrado com Firebase FALSO (em memória).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const SHOTS = path.join(require('os').tmpdir(), 'eref-testes-capturas');
fs.mkdirSync(SHOTS, { recursive: true });
// Uso:  python3 -m http.server 8765 --bind 127.0.0.1   (na pasta do sistema)
//       node testes/teste.js
const URL_BASE = process.env.URL_BASE || 'http://127.0.0.1:8765/';
// Todas as contas usam o Firebase falso (testes/mock), cuja senha é sempre 'teste123'.
const SENHA_BIB = 'teste123';
const SENHA_COORD = 'teste123';

let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✘'} ${msg}`); if (!cond) falhas++; };

async function novaPagina(browser, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 860 }, ...opts });
    await ctx.addInitScript({ path: path.join(DIR, 'seed.js') });
    await ctx.addInitScript(() => {
        window.__abertos = [];
        window.open = (url) => { window.__abertos.push(url); return { closed: false }; };
        window.__dialogos = 0;
        window.alert = () => { window.__dialogos++; };
    });
    await ctx.route(/gstatic\.com\/firebasejs\/.*\/(firebase-[a-z]+\.js)$/, (route) => {
        const nome = route.request().url().match(/(firebase-[a-z]+\.js)$/)[1];
        route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(DIR, 'mock', nome)) });
    });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ contentType: 'text/css', body: '' }));
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', e => erros.push(e.message));
    page.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
    page.on('dialog', d => { erros.push('DIALOG: ' + d.message()); d.dismiss(); });
    return { ctx, page, erros };
}

// Abre a tela inicial, escolhe um setor e mostra o formulário de login.
async function abrirLogin(page, setor = 'biblioteca') {
    await page.goto(URL_BASE);
    await page.waitForSelector('#tela-portal:not([hidden])');
    await page.click(`[data-setor=${setor}]`);
    await page.waitForSelector('#login-form', { state: 'visible' });
}

// Faz login pela Biblioteca (todos os usuários têm acesso a ela) e, se entrar, vai para a tela Início.
async function login(page, u, s) {
    await abrirLogin(page);
    await page.fill('#login-usuario', u);
    await page.fill('#login-senha', s);
    await page.click('#login-form [type=submit]');
    await page.waitForSelector('#app:not([hidden]), #login-erro:not([hidden])');
    if (await page.locator('#app').isVisible()) await page.evaluate(() => { location.hash = '#/inicio'; });
}

const shot = (page, nome) => page.screenshot({ path: path.join(SHOTS, `${nome}.png`), fullPage: false });
const relatorioAberto = async (page) => {
    const url = await page.evaluate(() => window.__abertos.at(-1));
    return page.evaluate(u => fetch(u).then(r => r.text()), url);
};

(async () => {
    const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

    // ===================== ADMIN (Firebase Auth) =====================
    {
        const { page, erros } = await novaPagina(browser);
        await abrirLogin(page);
        await shot(page, '01-login');

        await page.fill('#login-usuario', 'admin');
        await page.fill('#login-senha', 'errada');
        await page.click('#login-form [type=submit]');
        await page.waitForSelector('#login-erro:not([hidden])');
        ok((await page.textContent('#login-erro')).includes('incorretos'), 'senha errada mostra erro');

        await page.fill('#login-senha', 'teste123');
        await page.click('#login-form [type=submit]');
        await page.waitForSelector('#app:not([hidden])');
        await page.evaluate(() => { location.hash = '#/inicio'; });
        await page.waitForSelector('.grade-setores');
        await page.waitForSelector('.mini-indicadores');
        await page.waitForTimeout(300);
        ok(await page.locator('.aba.bloqueada').count() === 0, 'admin vê as 3 abas liberadas');
        ok(await page.locator('.alerta').count() >= 2, 'tela inicial mostra alertas integrados (protocolos, atrasos, graves)');
        await shot(page, '02-inicio-admin');

        // --- SECRETARIA
        await page.click('.aba-secretaria');
        await page.waitForSelector('.indicadores');
        ok(page.url().endsWith('#/secretaria/painel'), 'aba Secretaria abre o painel');
        await shot(page, '03-secretaria-painel');

        await page.click('a[href="#/secretaria/oficios"]');
        await page.waitForSelector('[data-acao="novo"]');
        await page.click('[data-acao="novo"]');
        await page.fill('.modal [name=numero]', '016/2026');
        await page.fill('.modal [name=assunto]', '<img src=x onerror=alert(1)> Teste de segurança');
        await page.fill('.modal [name=destinatario]', 'GRE');
        await page.click('.modal [type=submit]');
        await page.waitForSelector('.modal-fundo', { state: 'detached' });
        ok(await page.locator('td:has-text("<img src=x onerror=alert(1)> Teste")').count() === 1, 'texto com HTML aparece como texto (sem XSS)');
        ok(await page.evaluate(() => window.__dialogos) === 0, 'nenhum script injetado executou');
        await page.fill('[data-busca]', 'limpeza');
        ok((await page.textContent('[data-contador]')).startsWith('1 de 3'), 'busca local filtra ofícios');
        await page.click('[data-acao="exportar"]');
        const rel = await relatorioAberto(page);
        ok(rel.includes('Relatório de Ofícios Emitidos') && rel.includes('material de limpeza'), 'relatório de ofícios gerado com dados filtrados');

        await page.click('a[href="#/secretaria/protocolo"]');
        await page.waitForSelector('td:has-text("PRT-0001")');
        await page.click('[data-acao="novo"]');
        await page.fill('.modal [name=solicitante]', 'Fulano de Tal');
        await page.click('.modal [type=submit]');
        await page.waitForSelector('.modal-fundo', { state: 'detached' });
        ok(await page.locator('td:has-text("PRT-0004")').count() === 1, 'protocolo novo recebe número sequencial sem repetir (PRT-0004)');
        await page.locator('select[data-item-campo="status"]').first().selectOption('Concluído');
        await page.waitForTimeout(200);
        const writes = await page.evaluate(() => globalThis.__WRITES);
        ok(writes.some(w => w[0] === 'update' && w[2] === 'protocolos' && w[4].status === 'Concluído'), 'status do protocolo é gravado');
        await shot(page, '04-secretaria-protocolo');

        await page.click('a[href="#/secretaria/arquivo"]');
        await page.waitForSelector('td:has-text("Ata Conselho")');
        ok(await page.locator('[data-item-acao="abrir"]').count() === 1, 'link "javascript:" não ganha botão Abrir (só o link https)');

        await page.click('a[href="#/secretaria/documentos"]');
        await page.click('[data-modelo="0"]');
        await page.fill('.modal [name=nome]', 'Lívia Santos');
        await page.selectOption('.modal [name=turma]', '6º Ano B');
        await page.click('.modal [type=submit]');
        const doc = await relatorioAberto(page);
        ok(doc.includes('Lívia Santos') && doc.includes('regularmente matriculado'), 'declaração de matrícula gerada');

        await page.click('a[href="#/secretaria/relatorios"]');
        await page.waitForSelector('[data-gerar]');
        await shot(page, '05-secretaria-relatorios');

        // --- PEDAGÓGICO
        await page.click('.aba-pedagogico');
        await page.waitForSelector('.barra-linha');
        await shot(page, '06-pedagogico-painel');
        await page.click('a[href="#/pedagogico/ocorrencias-alunos"]');
        await page.waitForSelector('[data-acao="novo"]');
        await page.click('[data-acao="novo"]');
        await page.waitForSelector('.modal [name=aluno]');
        await page.selectOption('.modal [name=aluno]', 'e2');
        await page.waitForTimeout(100);
        ok(await page.inputValue('.modal [name=turma]') === '7A', 'escolher aluno preenche a turma automaticamente');
        ok(await page.locator('.modal [data-campo="nomeManual"]').isHidden(), 'campo de nome manual some ao escolher aluno');
        await page.fill('.modal [name=description]', 'Conversa paralela recorrente.');
        await page.selectOption('.modal [name=severity]', 'Média');
        await page.click('.modal [type=submit]');
        await page.waitForSelector('.modal-fundo', { state: 'detached' });
        const w2 = (await page.evaluate(() => globalThis.__WRITES)).filter(w => w[2] === 'ped_occurrences').at(-1);
        ok(w2 && w2[1] === 'eref' && w2[3].studentName === 'Beatriz Nunes' && w2[3].reportedBy === 'Administrador', 'ocorrência gravada no banco do Pedagógico com aluno e autor');
        await page.selectOption('[data-filtro="turma"]', '9B');
        ok((await page.textContent('[data-contador]')).startsWith('2 de 3'), 'filtro por turma funciona');
        await shot(page, '07-pedagogico-ocorrencias');

        await page.click('a[href="#/pedagogico/saida-antecipada"]');
        await page.waitForSelector('.faixa');
        await page.click('[data-acao="novo"]');
        await page.fill('.modal [name=nomeManual]', '');
        await page.click('.modal [type=submit]');
        await page.waitForSelector('.modal .form-erro:not([hidden])');
        ok((await page.textContent('.modal .form-erro')).includes('aluno'), 'saída sem aluno é bloqueada com mensagem');
        await page.fill('.modal [name=nomeManual]', 'Aluno Visitante');
        await page.selectOption('.modal [name=turma]', '6A');
        await page.click('.modal [type=submit]');
        await page.waitForSelector('.modal-fundo', { state: 'detached' });
        ok((await page.textContent('.faixa')).includes('Saídas hoje: 2'), 'saída antecipada registrada e contada no dia');

        await page.click('a[href="#/pedagogico/diario"]');
        await page.waitForSelector('.item-cartao:has-text("Reunião com pais")');
        ok(await page.locator('.item-cartao .pre:has-text("Encaminhamentos")').count() === 1, 'diário exibe entradas (com quebra de linha)');

        // --- BIBLIOTECA
        await page.click('.aba-biblioteca');
        await page.waitForSelector('.indicadores');
        await shot(page, '08-biblioteca-painel');
        await page.click('a[href="#/biblioteca/emprestimo"]');
        await page.waitForSelector('#emp-aluno');
        ok(await page.locator('#emp-livro option[disabled]:has-text("Vidas Secas")').count() === 1, 'livro esgotado aparece desabilitado');
        await page.fill('#emp-aluno', 'livia');
        await page.waitForSelector('.sugestoes button');
        await page.click('.sugestoes button');
        ok(await page.inputValue('#emp-turma') === '6º Ano B', 'autocompletar do aluno (sem acento) preenche turma');
        await page.selectOption('#emp-livro', 'b3');
        await shot(page, '09-biblioteca-emprestimo');
        await page.click('form.formulario-pagina [type=submit]');
        await page.waitForURL(/historico/);
        await page.waitForSelector('[data-devolver]');
        let w3 = await page.evaluate(() => globalThis.__WRITES);
        ok(w3.some(w => w[0] === 'update' && w[2] === 'books' && w[3] === 'b3' && w[4].available === 1), 'empréstimo baixa 1 exemplar do acervo');
        ok(await page.locator('.item-cartao.alerta').count() === 1, 'empréstimo atrasado destacado');
        await page.locator('.item-cartao.alerta [data-devolver]').click();
        await page.click('.modal [data-ok]');
        await page.waitForTimeout(300);
        w3 = await page.evaluate(() => globalThis.__WRITES);
        ok(w3.some(w => w[2] === 'loans' && w[3] === 'l1' && w[4].status === 'returned'), 'devolução registrada');
        ok(w3.some(w => w[2] === 'books' && w[3] === 'b1' && w[4].available === 3), 'devolução devolve exemplar ao acervo');

        await page.click('a[href="#/biblioteca/acervo"]');
        await page.waitForSelector('td:has-text("Capitães")');
        const codigos = await page.$$eval('.tabela tbody tr .etiqueta', els => els.map(e => e.textContent));
        ok(JSON.stringify(codigos) === JSON.stringify(['LIV-001', 'LIV-002', 'LIV-010']), 'acervo ordenado por código');
        await page.locator('[data-item-acao="editar"]').first().click();
        await page.fill('.modal [name=qty]', '5');
        await page.click('.modal [type=submit]');
        await page.waitForSelector('.modal-fundo', { state: 'detached' });
        ok(await page.locator('td:has-text("1 / 5")').count() === 1, 'edição de livro atualiza exemplares');

        // --- BUSCA GLOBAL
        await page.fill('#busca-global', 'reuniao');
        await page.waitForSelector('.busca-item');
        const grupos = await page.$$eval('.busca-grupo h4', els => els.map(e => e.textContent.trim()));
        ok(grupos.some(g => g.includes('Secretaria')) && grupos.some(g => g.includes('Pedagógico')), 'busca global encontra resultados em vários setores');
        await shot(page, '10-busca-global');
        await page.locator('.busca-item').first().click();
        await page.waitForTimeout(400);
        ok(page.url().includes('?q=reuniao'), 'resultado da busca abre a tela já filtrada');

        // --- sessão persiste ao recarregar
        await page.reload();
        await page.waitForSelector('#app:not([hidden])');
        ok(true, 'sessão mantida após recarregar a página');
        await page.click('[data-sair]');
        await page.waitForSelector('#tela-portal:not([hidden])');
        ok(true, 'sair volta para a escolha do setor');

        ok(erros.length === 0, `sem erros no console (admin)${erros.length ? ': ' + erros.join(' | ') : ''}`);
        await page.context().close();
    }

    // ===================== COORDENAÇÃO (conta local) =====================
    {
        const { page, erros } = await novaPagina(browser);
        await login(page, 'Coordenacao', SENHA_COORD);
        await page.waitForSelector('.grade-setores');
        ok(await page.locator('.aba-secretaria.bloqueada').count() === 1, 'coordenação: aba Secretaria aparece bloqueada');
        ok(await page.locator('.setor.bloqueado').count() === 1, 'coordenação: cartão da Secretaria bloqueado');
        await page.goto(URL_BASE + '#/secretaria/oficios');
        await page.waitForTimeout(400);
        ok(page.url().endsWith('#/inicio'), 'coordenação: acesso direto à Secretaria é redirecionado');
        await shot(page, '11-inicio-coordenacao');
        ok(erros.filter(e => !e.includes('DIALOG')).length === 0, `sem erros no console (coordenação)${erros.length ? ': ' + erros.join(' | ') : ''}`);
        await page.context().close();
    }

    // ===================== BIBLIOTECA (conta nova) =====================
    if (SENHA_BIB) {
        const { page, erros } = await novaPagina(browser);
        await abrirLogin(page, 'biblioteca');
        await page.fill('#login-usuario', 'biblioteca');
        await page.fill('#login-senha', SENHA_BIB);
        await page.click('#login-form [type=submit]');
        await page.waitForSelector('.indicadores');
        ok(page.url().endsWith('#/biblioteca/painel'), 'usuário só da biblioteca entra direto na Biblioteca');
        ok(erros.length === 0, `sem erros no console (biblioteca)${erros.length ? ': ' + erros.join(' | ') : ''}`);
        await page.context().close();
    }

    // ===================== CELULAR =====================
    {
        const { devices } = require('playwright');
        const { page, erros } = await novaPagina(browser, { ...devices['iPhone 13'] });
        await login(page, 'diretor', 'teste123');
        await page.waitForSelector('.mini-indicadores');
        await page.waitForTimeout(300);
        await shot(page, '12-celular-inicio');
        await page.click('.aba-biblioteca');
        await page.waitForSelector('.indicadores');
        await page.click('#btn-menu');
        await page.waitForTimeout(350);
        await shot(page, '13-celular-menu');
        await page.click('.menu-item:has-text("Acervo")');
        await page.waitForSelector('.tabela');
        await page.waitForTimeout(500);
        ok(await page.locator('.menu-lateral').evaluate(e => getComputedStyle(e).transform !== 'none'), 'menu do celular fecha ao navegar');
        await shot(page, '14-celular-acervo');
        const larg = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
        ok(larg, 'sem rolagem horizontal no celular');
        ok(erros.length === 0, `sem erros no console (celular)${erros.length ? ': ' + erros.join(' | ') : ''}`);
        await page.context().close();
    }

    // ===================== SEM CONEXÃO =====================
    {
        const { page } = await novaPagina(browser);
        await login(page, 'admin', 'teste123');
        await page.waitForSelector('.grade-setores');
        await page.evaluate(() => { globalThis.__FALHAR = true; });
        await page.click('.aba-secretaria');
        await page.waitForSelector('[data-tentar]');
        await page.click('a[href="#/secretaria/oficios"]');
        await page.waitForURL(/oficios/);
        await page.waitForSelector('.pagina-topo:has-text("Ofícios")');
        ok((await page.textContent('.vazio')).includes('Não foi possível carregar'), 'falha de conexão mostra mensagem amigável');
        await page.context().close();
    }

    await browser.close();
    console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTODOS OS TESTES PASSARAM');
    process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
