// Dados FICTÍCIOS para teste local (nunca enviados ao Firebase real)
const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
window.__SEED = {
  eref: {
    oficios: [
      { id: 'o1', numero: '014/2026', assunto: 'Solicitação de material de limpeza', destinatario: 'GRE Recife Sul', tipo: 'Solicitação', obs: '', data: d(-3) },
      { id: 'o2', numero: '015/2026', assunto: 'Convocação para reunião de pais', destinatario: 'Responsáveis', tipo: 'Convocação', obs: '', data: d(-1) }],
    transferencias: [{ id: 't1', aluno: 'Mariana Souza', tipo: 'Entrada', turma: '7º Ano B', escola: 'Escola Municipal Sol Nascente', obs: '', data: d(-5) }],
    atendimentos: [{ id: 'a1', nome: 'José Pereira', tipo: 'Responsável', horario: '08:30', descricao: 'Pedido de declaração de matrícula', data: d(0) }],
    protocolos: [
      { id: 'p1', numero: 'PRT-0001', tipoDoc: 'Requerimento', solicitante: 'Ana Lima', status: 'Pendente', descricao: '', data: d(-2) },
      { id: 'p2', numero: 'PRT-0003', tipoDoc: 'Declaração', solicitante: 'Carlos Melo', status: 'Concluído', descricao: '', data: d(-4) }],
    arquivos: [
      { id: 'ar1', nome: 'Ata Conselho de Classe', categoria: 'Ata', ano: '2026', url: 'https://drive.google.com/x', obs: '', tipo_arquivo: 'link', cadastrado: d(-10) },
      { id: 'ar2', nome: 'Link malicioso', categoria: 'Outros', ano: '2026', url: 'javascript:alert(1)', obs: '', tipo_arquivo: 'link', cadastrado: d(-9) }],
    impressoes: [{ id: 'i1', usuario: 'Prof. Rita', quantidade: 120, tipo: 'Preto e Branco', descricao: 'Avaliações 8º Ano', data: d(-1) }],
    books: [
      { id: 'b1', title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', code: 'LIV-002', category: 'Paradidático', qty: 3, available: 2 },
      { id: 'b2', title: 'Vidas Secas', author: 'Graciliano Ramos', code: 'LIV-010', category: 'Literatura', qty: 1, available: 0 },
      { id: 'b3', title: 'Capitães da Areia', author: 'Jorge Amado', code: 'LIV-001', category: 'Literatura', qty: 2, available: 2 }],
    students: [
      { id: 's1', name: 'Pedro Henrique Alves', grade: '8º Ano A', shift: 'Manhã' },
      { id: 's2', name: 'Lívia Santos', grade: '6º Ano B', shift: 'Tarde' }],
    loans: [
      { id: 'l1', studentId: 's1', studentName: 'Pedro Henrique Alves', grade: '8º Ano A', bookTitle: 'O Pequeno Príncipe', bookId: 'b1', loanDate: d(-20), dueDate: d(-6), status: 'active', returnDate: null },
      { id: 'l2', studentId: 's2', studentName: 'Lívia Santos', grade: '6º Ano B', bookTitle: 'Vidas Secas', bookId: 'b2', loanDate: d(-2), dueDate: d(12), status: 'active', returnDate: null },
      { id: 'l3', studentId: 's2', studentName: 'Lívia Santos', grade: '6º Ano B', bookTitle: 'Capitães da Areia', bookId: 'b3', loanDate: d(-40), dueDate: d(-26), status: 'returned', returnDate: d(-27) }]
  },
  ped: {
    students: [
      { id: 'e1', name: 'Rafael Costa', grade: '9B', responsible: 'Sandra Costa', phone: '(81) 99999-0000' },
      { id: 'e2', name: 'Beatriz Nunes', grade: '7A', responsible: 'Paulo Nunes', phone: '' }],
    occurrences: [
      { id: 'oc1', studentId: 'e1', studentName: 'Rafael Costa', studentGrade: '9B', date: d(-2), description: 'Desrespeito ao professor durante a aula.', severity: 'Grave', actionTaken: 'Ligação aos pais', reportedBy: 'Coordenação' },
      { id: 'oc2', studentId: 'manual', studentName: 'João Vitor', studentGrade: '9B', date: d(-12), description: 'Uso de celular em sala.', severity: 'Leve', actionTaken: '' }],
    teacher_occurrences: [{ id: 'to1', teacherName: 'Marcos Silva', subject: 'Matemática', involvedClass: '8A', date: d(-3), description: 'Atraso recorrente.', severity: 'Média', actionTaken: 'Conversa' }],
    diary: [{ id: 'di1', title: 'Reunião com pais do 9B', tag: 'Reunião de Pais', content: 'Pauta: frequência e comportamento.\nEncaminhamentos definidos.', authorName: 'Coordenação', createdAt: { __ts: Date.now() - 86400000 } }],
    early_exits: [{ id: 'ee1', studentId: 'e2', studentName: 'Beatriz Nunes', studentGrade: '7A', date: d(0), horaSaida: '10:15', motivo: 'Consulta Médica', responsavel: 'Paulo Nunes', observacao: '' }]
  }
};

// O Pedagógico agora fica no mesmo banco, com prefixo "ped_" nas coleções.
(function () {
  const S = window.__SEED;
  for (const [nome, docs] of Object.entries(S.ped || {})) S.eref['ped_' + nome] = docs;
  delete S.ped;
})();
