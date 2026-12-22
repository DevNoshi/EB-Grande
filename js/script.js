const $ = id => document.getElementById(id);

const alfa = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const num = 'Zero Um Dois Três Quatro Cinco Seis Sete Oito Nove'.split(' ');
$('placa').oninput = e => {
  const txt = [...e.target.value.normalize('NFD').toUpperCase()]
    .map(c => /[A-Z]/.test(c) ? alfa[c.charCodeAt(0) - 65] : /\d/.test(c) ? num[c] : '')
    .filter(Boolean).join(' · ');
  $('fonetico').textContent = txt || 'Aguardando transmissão…';
};

const codigos = [['QAP','Na escuta'],['QRA','Nome do operador'],['QRL','Ocupado'],['QRM','Interferência'],['QRT','Sair do ar'],['QRU','Ocorrência'],['QRV','À disposição'],['QRX','Aguarde'],['QSA','Intensidade do sinal'],['QSL','Entendido'],['QSM','Repita a mensagem'],['QSO','Contato'],['QSP','Ponte, retransmitir'],['QSY','Mudar frequência'],['QTA','Cancelar mensagem'],['QTC','Mensagem'],['QTH','Localização'],['QTI','Destino'],['QTR','Horário']];
const limpar = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function listar(filtro = '') {
  const achados = codigos.filter(c => limpar(c.join(' ')).includes(limpar(filtro)));
  $('lista').innerHTML = achados.map(([c, s]) => `<li><b>${c}</b>${s}</li>`).join('') || '<li>Nenhum código encontrado. Tente outra palavra.</li>';
}
$('busca').oninput = e => listar(e.target.value);
listar();

let timer;
const saltar = $('saltar');
saltar.onclick = () => {
  if (timer) return abrir();
  let h = 1000;
  $('resSalto').textContent = '';
  saltar.textContent = 'Abrir paraquedas';
  timer = setInterval(() => {
    h -= 10;
    mostrar(h);
    if (h <= 0) abrir();
  }, 50);
};
function mostrar(h) {
  $('alt').textContent = h + ' m';
  $('queda').style.width = h / 10 + '%';
}
function abrir() {
  clearInterval(timer);
  timer = null;
  const h = parseInt($('alt').textContent);
  $('resSalto').textContent = h > 300 ? 'Abriu cedo demais: você virou alvo no céu.' : h >= 150 ? 'Pouso perfeito. QSL!' : 'Abriu tarde demais. Treine de novo.';
  saltar.textContent = 'Saltar';
}

const alvo = $('alvo'), treinar = $('treinar');
let pontos = 0;
function mover() {
  const c = $('estande');
  alvo.style.left = Math.random() * (c.clientWidth - 52) + 'px';
  alvo.style.top = Math.random() * (c.clientHeight - 52) + 'px';
}
treinar.onclick = () => {
  pontos = 0;
  $('placar').textContent = 'Acertos: 0';
  treinar.disabled = true;
  alvo.hidden = false;
  mover();
  setTimeout(() => {
    alvo.hidden = true;
    treinar.disabled = false;
    $('placar').textContent = `Fim do treino: ${pontos} acertos.`;
  }, 15000);
};
alvo.onclick = () => {
  $('placar').textContent = `Acertos: ${++pontos}`;
  mover();
};

// [pergunta, resposta certa, erradas...]
const provas = [
  ['O que significa QTH?','Localização','Horário','Entendido'],
  ['Qual a patente mínima para patrulhar acompanhado na viatura?','Cabo','Aluno','Capitão'],
  ['O que é VDM?','Usar veículo como arma','Matar sem motivo','Usar informação de fora'],
  ['O que fazer ao passar pelo portão da base?','Fechar o portão','Deixar aberto para o apoio','Buzinar e seguir'],
  ['Viu algo errado na guarnição. E agora?','Registrar e procurar um superior','Resolver no tiro','Ignorar']
];
function prova() {
  let feitas = 0, certas = 0;
  $('quiz').innerHTML = '';
  $('nota').textContent = '';
  provas.forEach(([p, certa, ...erradas]) => {
    const f = document.createElement('fieldset');
    f.innerHTML = `<legend>${p}</legend>`;
    [certa, ...erradas].sort(() => Math.random() - .5).forEach(r => {
      const b = document.createElement('button');
      b.textContent = r;
      b.onclick = () => {
        if (f.dataset.ok) return;
        f.dataset.ok = 1;
        feitas++;
        if (r === certa) certas++;
        else b.className = 'errado';
        [...f.querySelectorAll('button')].find(x => x.textContent === certa).className = 'certo';
        if (feitas === provas.length) $('nota').textContent = `Você acertou ${certas} de ${provas.length}. ${certas >= 4 ? 'Aprovado!' : 'Revise e tente de novo.'}`;
      };
      f.append(b);
    });
    $('quiz').append(f);
  });
}
$('refazer').onclick = prova;
prova();

const slides = document.querySelectorAll('.slide');
let atual = 0;
function girar(passo) {
  slides[atual].hidden = true;
  atual = (atual + passo + slides.length) % slides.length;
  slides[atual].hidden = false;
}
$('ant').onclick = () => girar(-1);
$('prox').onclick = () => girar(1);

// fecha os menus suspensos ao clicar fora ou em um link
document.addEventListener('click', e => {
  document.querySelectorAll('.topo details').forEach(d => {
    if (!d.contains(e.target) || e.target.tagName === 'A') d.open = false;
  });
});
