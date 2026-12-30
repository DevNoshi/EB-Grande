// Hierarquia e contabilidade com Firebase (login + Firestore).
import config from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, doc, onSnapshot, runTransaction } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);
const refs = { militares: doc(db, 'publico', 'efetivo'), registros: doc(db, 'privado', 'contabilidade') };

const PATENTES = ['Marechal','General de Exército','General de Divisão','General de Brigada','Coronel','Tenente-Coronel','Major','Capitão','1º Tenente','2º Tenente','Aspirante','Subtenente','1º Sargento','2º Sargento','3º Sargento','Cabo','Soldado','Recruta'];
const TIPOS = ['Recrutamento','Curso aplicado','Promoção','Outro'];
const $ = id => document.getElementById(id);
const el = (tag, txt = '', cls = '') => Object.assign(document.createElement(tag), { textContent: txt, className: cls });
let dados = { militares: [], registros: [] }, adm = false, editM = null, editR = null;

PATENTES.forEach(p => $('mPatente').add(new Option(p)));
TIPOS.forEach(t => { $('rTipo').add(new Option(t)); $('fTipo').add(new Option(t)); });
const hoje = () => new Date().toLocaleDateString('sv');
$('rData').value = hoje();

// grava sobre a versão mais recente, para um ADM não apagar o que outro fez
async function alterar(nome, fn) {
  try {
    await runTransaction(db, async t => {
      const snap = await t.get(refs[nome]);
      t.set(refs[nome], { lista: fn(snap.data()?.lista || []) });
    });
    return true;
  } catch (e) {
    alert('Não foi possível salvar: ' + e.code);
    return false;
  }
}
const novoId = () => crypto.randomUUID();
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
async function mover(m, passo) {
  const i = PATENTES.indexOf(m.patente) + passo;
  if (i < 0 || i >= PATENTES.length) return;
  const patente = PATENTES[i];
  if (!await alterar('militares', l => l.map(x => x.id_ === m.id_ ? { ...x, patente } : x))) return;
  if (passo < 0) alterar('registros', l => [...l, { id: novoId(), data: hoje(), tipo: 'Promoção', por: '', aluno: m.nome, det: m.patente + ' para ' + patente }]);
}
function apagar(nome, chave, item) {
  if (confirm('Excluir este item?')) alterar(nome, l => l.filter(x => x[chave] !== item[chave]));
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
    botao('Excluir', () => apagar('militares', 'id_', m), 'perigo')])));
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
    botao('Excluir', () => apagar('registros', 'id', r), 'perigo')])));
  $('rVazio').hidden = regs.length > 0;
}

$('mForm').onsubmit = async e => {
  e.preventDefault();
  const m = { nome: $('mNome').value.trim(), id: $('mId').value.trim(), patente: $('mPatente').value, funcao: $('mFuncao').value.trim() };
  if (!m.nome) return;
  const alvo = editM?.id_;
  if (!await alterar('militares', l => alvo ? l.map(x => x.id_ === alvo ? { ...x, ...m } : x) : [...l, { id_: novoId(), ...m }])) return;
  editM = null; e.target.reset();
};
$('rForm').onsubmit = async e => {
  e.preventDefault();
  const r = { data: $('rData').value, tipo: $('rTipo').value, por: $('rPor').value.trim(), aluno: $('rAluno').value.trim(), det: $('rDet').value.trim() };
  const alvo = editR?.id;
  if (!await alterar('registros', l => alvo ? l.map(x => x.id === alvo ? { ...x, ...r } : x) : [...l, { id: novoId(), ...r }])) return;
  editR = null; e.target.reset(); $('rData').value = hoje();
};
['mBusca', 'fMes', 'fTipo'].forEach(id => $(id).oninput = desenhar);

const login = document.createElement('dialog');
login.innerHTML = '<form class="form"><input type="email" placeholder="E-mail" aria-label="E-mail" required><input type="password" placeholder="Senha" aria-label="Senha" required><button class="btn">Entrar</button><button type="button" class="btn">Cancelar</button><p role="alert"></p></form>';
document.body.append(login);
const [email, senha] = login.querySelectorAll('input');
const aviso = login.querySelector('p');
login.querySelector('[type=button]').onclick = () => login.close();
login.querySelector('form').onsubmit = async e => {
  e.preventDefault();
  try {
    await signInWithEmailAndPassword(auth, email.value, senha.value);
    e.target.reset(); login.close();
  } catch { aviso.textContent = 'E-mail ou senha incorretos.'; }
};
document.querySelectorAll('.btnAdm').forEach(b => b.onclick = () => {
  if (auth.currentUser) return signOut(auth);
  aviso.textContent = ''; login.showModal();
});

onSnapshot(refs.militares, s => { dados.militares = s.data()?.lista || []; desenhar(); }, e => console.error(e));
let parar;
onAuthStateChanged(auth, user => {
  parar?.();
  adm = false; dados.registros = []; desenhar();
  if (!user) return;
  parar = onSnapshot(refs.registros,
    s => { adm = true; dados.registros = s.data()?.lista || []; desenhar(); },
    () => { alert('Esta conta não tem permissão de ADM.'); signOut(auth); });
});

function baixar(nome, texto, tipo) {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
  a.download = nome; a.click();
  URL.revokeObjectURL(a.href);
}
$('csv').onclick = () => {
  const cel = v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const linhas = [['Data','Tipo','Responsável','Aluno','Detalhe'], ...dados.registros.map(r => [r.data, r.tipo, r.por, r.aluno, r.det])];
  baixar('contabilidade.csv', '\ufeff' + linhas.map(l => l.map(cel).join(';')).join('\n'), 'text/csv');
};
desenhar();
