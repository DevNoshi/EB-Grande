const $ = id => document.getElementById(id);

const alfa = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const num = 'Zero Um Dois Três Quatro Cinco Seis Sete Oito Nove'.split(' ');
$('placa').oninput = e => {
  const txt = [...e.target.value.normalize('NFD').toUpperCase()]
    .map(c => /[A-Z]/.test(c) ? alfa[c.charCodeAt(0) - 65] : /\d/.test(c) ? num[c] : '')
    .filter(Boolean).join(' · ');
  $('fonetico').textContent = txt || 'Aguardando transmissão…';
};

const codigos = [['QAP','Na escuta'],['QRA','Nome do operador'],['QRL','Ocupado'],['QRM','Interferência'],['QRT','Sair do ar'],['QRU','Ocorrência'],['QRV','À disposição'],['QRX','Aguarde'],['QSA','Intensidade do sinal'],['QSL','Entendido'],['QSM','Repita a mensagem'],['QSO','Contato'],['QSP','Ponte, retransmitir'],['QSY','Mudar frequência'],['QTA','Cancelar mensagem'],['QTC','Mensagem'],['QTH','Localização'],['QTI','Destino'],['QTO','Banheiro (informal)'],['QTR','Horário']];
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
  ['O que significam QAP, QTH, QSL e QRV?','Na escuta, localização, entendido, à disposição','Aguarde, horário, entendido, ocupado','Na escuta, destino, repita, à disposição'],
  ['Qual a diferença entre RDM e VDM?','RDM é matar sem motivo; VDM é usar veículo como arma','RDM é usar veículo como arma; VDM é matar sem motivo','RDM é sair do jogo; VDM é usar informação externa'],
  ['Quem dá as ordens na abordagem?','O comandante da abordagem','Todos ao mesmo tempo','Quem chegar por último'],
  ['O suspeito correu desarmado. Pode atirar?','Não, fuga sozinha não justifica','Sim, sempre','Sim, se for de carro'],
  ['O que fazer depois de algemar?','Ler os direitos','Liberar o suspeito','Encerrar o serviço'],
  ['O que é metagaming?','Usar informação de fora do jogo','Forçar uma ação impossível','Matar sem motivo']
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
        if (feitas === provas.length) $('nota').textContent = `Você acertou ${certas} de ${provas.length}. ${certas >= 5 ? 'Aprovado!' : 'Revise e tente de novo.'}`;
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

// um assunto por vez
const abas = document.querySelectorAll('main section');
function mostrarAba() {
  const pedida = location.hash.slice(1);
  const valida = [...abas].some(s => s.id === pedida);
  abas.forEach(s => s.hidden = s.id !== (valida ? pedida : 'simulador'));
  document.querySelectorAll('aside a').forEach(a => a.classList.toggle('ativo', a.hash === '#' + (valida ? pedida : 'simulador')));
  if (valida) document.querySelector('.colunas').scrollIntoView();
}
addEventListener('hashchange', mostrarAba);
mostrarAba();

// cada etapa: [situação, resposta certa, resposta errada]
const ocorrencias = {
  'Blitz no portão': [
    ['Um carro sem identificação se aproxima da base e não modulou.', '“Pare! Identifique-se antes de adentrar o perímetro.”', 'Abrir o portão e perguntar depois.'],
    ['O motorista diz ser militar à paisana.', 'Pedir identificação e confirmar no rádio.', 'Liberar, ele disse que é militar.'],
    ['Identidade confirmada.', 'Liberar a entrada e fechar o portão.', 'Liberar e deixar o portão aberto para o próximo.']],
  'Moto em fuga': [
    ['Moto vermelha foge da abordagem.', '“Prioridade! Em acompanhamento a moto vermelha, QTI sentido porto.”', '“Alguém viu uma moto aí?”'],
    ['O suspeito não mostra arma.', 'Acompanhar sem atirar e pedir apoio.', 'Atirar no pneu.'],
    ['Ele cai e se rende.', 'Algemar e ler os direitos.', 'Passar com a viatura por cima.']],
  'Sequestro': [
    ['Sequestro anunciado com 5 bandidos.', 'Enviar no máximo 9 policiais.', 'Enviar todos os 20 disponíveis.'],
    ['Os bandidos pedem 900.000.', 'Informar que o teto é 600.000.', 'Aceitar e pagar.'],
    ['A negociação está em andamento.', 'Manter um só negociador e a equipe em cobertura.', 'Invadir sem aviso.']]
};
function falar(texto, classe = '') {
  const p = document.createElement('p');
  p.textContent = texto;
  p.className = classe;
  $('log').append(p);
}
function etapa(passos, i, erros) {
  $('opcoes').innerHTML = '';
  if (i === passos.length) return falar(`Central: ocorrência encerrada com ${erros} erro(s). ${erros ? 'Treine de novo.' : 'Excelente trabalho, QSL!'}`);
  const [situacao, certa, errada] = passos[i];
  falar('Central: ' + situacao);
  [certa, errada].sort(() => Math.random() - .5).forEach(r => {
    const b = document.createElement('button');
    b.textContent = r;
    b.onclick = () => {
      falar('Você: ' + r, 'eu');
      if (r !== certa) falar('Instrutor: o correto é ' + certa);
      etapa(passos, i + 1, erros + (r !== certa));
    };
    $('opcoes').append(b);
  });
}
Object.entries(ocorrencias).forEach(([nome, passos]) => {
  const b = document.createElement('button');
  b.className = 'btn';
  b.textContent = nome;
  b.onclick = () => { $('log').innerHTML = ''; etapa(passos, 0, 0); };
  $('casos').append(b);
});
