// Hierarquia e contabilidade. Dados publicados: dados.json (raiz do projeto).
(() => {
const SENHA = 'selva2026'; // troque aqui
const PATENTES = ['Marechal','General de Exército','General de Divisão','General de Brigada','Coronel','Tenente-Coronel','Major','Capitão','1º Tenente','2º Tenente','Aspirante','Subtenente','1º Sargento','2º Sargento','3º Sargento','Cabo','Soldado','Recruta'];
const TIPOS = ['Recrutamento','Curso aplicado','Promoção','Outro'];
const $ = id => document.getElementById(id);
const el = (tag, txt = '', cls = '') => Object.assign(document.createElement(tag), { textContent: txt, className: cls });
let dados = { militares: [], registros: [] }, adm = false, editM = null, editR = null;
try { adm = sessionStorage.eb_adm === '1'; } catch {}

PATENTES.forEach(p => $('mPatente').add(new Option(p)));
TIPOS.forEach(t => { $('rTipo').add(new Option(t)); $('fTipo').add(new Option(t)); });
const hoje = () => new Date().toLocaleDateString('sv');
$('rData').value = hoje();

async function carregar() {
  try {
    const r = await fetch('dados.json', { cache: 'no-store' });
    if (r.ok) dados = await r.json();
  } catch {}
  if (adm) try { dados = JSON.parse(localStorage.eb_rascunho) || dados; } catch {}
  desenhar();
}
function salvar() {
  try { localStorage.eb_rascunho = JSON.stringify(dados); } catch { alert('Não foi possível salvar. Baixe o dados.json agora.'); }
  desenhar();
}
function botao(txt, fn, cls = '') {
  const b = el('button', txt, 'mini ' + cls);
  b.type = 'button'; b.onclick = fn;
  return b;
}
function linha(cols, acoes) {
  const tr = el('tr');
  cols.forEach(c => tr.append(el('td', c)));
  if (adm) { const td = el('td', '', 'acoes'); td.append(...acoes); tr.append(td); }
  return tr;
}
function mover(m, passo) {
  const i = PATENTES.indexOf(m.patente) + passo;
  if (i < 0 || i >= PATENTES.length) return;
  const antiga = m.patente;
  m.patente = PATENTES[i];
  if (passo < 0) dados.registros.push({ id: Date.now(), data: hoje(), tipo: 'Promoção', por: '', aluno: m.nome, det: antiga + ' para ' + m.patente });
  salvar();
}
function apagar(lista, item) {
  if (!confirm('Excluir este item?')) return;
  dados[lista] = dados[lista].filter(x => x !== item);
  salvar();
}
function desenhar() {
  document.querySelectorAll('[data-adm]').forEach(e => e.hidden = !adm);
  document.querySelectorAll('.btnAdm').forEach(b => b.textContent = adm ? 'Sair do modo ADM' : 'Entrar como ADM');

  const busca = $('mBusca').value.toLowerCase();
  const mil = dados.militares
    .filter(m => (m.nome + m.id + m.patente).toLowerCase().includes(busca))
    .sort((a, b) => PATENTES.indexOf(a.patente) - PATENTES.indexOf(b.patente) || a.nome.localeCompare(b.nome));
  $('mLista').replaceChildren(...mil.map(m => linha([m.patente, m.nome, m.id, m.funcao], [
    botao('▲ Promover', () => mover(m, -1)),
    botao('▼ Rebaixar', () => mover(m, 1)),
    botao('Editar', () => { editM = m; $('mNome').value = m.nome; $('mId').value = m.id; $('mPatente').value = m.patente; $('mFuncao').value = m.funcao; $('mNome').focus(); }),
    botao('Excluir', () => apagar('militares', m), 'perigo')])));
  $('mVazio').hidden = mil.length > 0;

  const mes = $('fMes').value, tipo = $('fTipo').value;
  const regs = dados.registros
    .filter(r => (!mes || r.data.startsWith(mes)) && (!tipo || r.tipo === tipo))
    .sort((a, b) => b.data.localeCompare(a.data));
  $('totais').replaceChildren(...TIPOS.map(t => {
    const d = el('div');
    d.append(el('strong', regs.filter(r => r.tipo === t).length), el('span', t));
    return d;
  }));
  const rank = {};
  regs.filter(r => r.por).forEach(r => rank[r.por] = (rank[r.por] || 0) + 1);
  $('ranking').replaceChildren(...Object.entries(rank).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([n, q]) => el('li', `${n}: ${q} registro(s)`)));
  $('rLista').replaceChildren(...regs.map(r => linha([r.data.split('-').reverse().join('/'), r.tipo, r.por, r.aluno, r.det], [
    botao('Editar', () => { editR = r; $('rData').value = r.data; $('rTipo').value = r.tipo; $('rPor').value = r.por; $('rAluno').value = r.aluno; $('rDet').value = r.det; $('rPor').focus(); }),
    botao('Excluir', () => apagar('registros', r), 'perigo')])));
  $('rVazio').hidden = regs.length > 0;
}

$('mForm').onsubmit = e => {
  e.preventDefault();
  const m = { nome: $('mNome').value.trim(), id: $('mId').value.trim(), patente: $('mPatente').value, funcao: $('mFuncao').value.trim() };
  if (!m.nome) return;
  editM ? Object.assign(editM, m) : dados.militares.push(m);
  editM = null; e.target.reset(); salvar();
};
$('rForm').onsubmit = e => {
  e.preventDefault();
  const r = { data: $('rData').value, tipo: $('rTipo').value, por: $('rPor').value.trim(), aluno: $('rAluno').value.trim(), det: $('rDet').value.trim() };
  editR ? Object.assign(editR, r) : dados.registros.push({ id: Date.now(), ...r });
  editR = null; e.target.reset(); $('rData').value = hoje(); salvar();
};
['mBusca', 'fMes', 'fTipo'].forEach(id => $(id).oninput = desenhar);

document.querySelectorAll('.btnAdm').forEach(b => b.onclick = () => {
  if (!adm && prompt('Senha do ADM:') !== SENHA) return;
  adm = !adm;
  try { sessionStorage.eb_adm = adm ? '1' : ''; } catch {}
  carregar();
});
function baixar(nome, texto, tipo) {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
  a.download = nome; a.click();
  URL.revokeObjectURL(a.href);
}
document.querySelectorAll('.btnBaixar').forEach(b => b.onclick = () => baixar('dados.json', JSON.stringify(dados, null, 2), 'application/json'));
document.querySelectorAll('.btnDescartar').forEach(b => b.onclick = () => {
  if (!confirm('Descartar o que ainda não foi publicado?')) return;
  localStorage.removeItem('eb_rascunho');
  carregar();
});
$('csv').onclick = () => {
  const cel = v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const linhas = [['Data','Tipo','Responsável','Aluno','Detalhe'], ...dados.registros.map(r => [r.data, r.tipo, r.por, r.aluno, r.det])];
  baixar('contabilidade.csv', '\ufeff' + linhas.map(l => l.map(cel).join(';')).join('\n'), 'text/csv');
};
carregar();
})();
