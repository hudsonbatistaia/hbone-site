// Detalhes visuais: topo escurece ao rolar e as seções aparecem suavemente.
// Sem JavaScript a página funciona igual, só sem as animações.
document.documentElement.classList.add('js');

// Topo escurece depois de rolar 20px. Usa um marcador invisível em vez de ler
// a posição da rolagem, para não forçar o navegador a recalcular a página.
const topo = document.querySelector('.topo');
const marcador = document.createElement('div');
marcador.style.cssText = 'position:absolute;top:20px;left:0;width:1px;height:1px;pointer-events:none';
marcador.setAttribute('aria-hidden', 'true');
document.body.prepend(marcador);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => topo.classList.toggle('rolou', !e.isIntersecting)).observe(marcador);
} else {
  topo.classList.add('rolou');
}

// Serviços e diferenciais: a luz do cartão segue o mouse
for (const cartao of document.querySelectorAll('.cartao, .produto, .motivos li')) {
  cartao.addEventListener('pointermove', (e) => {
    const caixa = cartao.getBoundingClientRect();
    cartao.style.setProperty('--x', `${e.clientX - caixa.left}px`);
    cartao.style.setProperty('--y', `${e.clientY - caixa.top}px`);
  });
}

// Menu: acende o link da seção que está no meio da tela
const linksMenu = [...document.querySelectorAll('.topo nav a:not(.topo__contato)')];
if ('IntersectionObserver' in window && linksMenu.length) {
  const visiveis = new Set();
  const atualizarMenu = () => {
    for (const link of linksMenu) link.classList.toggle('atual', visiveis.has(link.hash.slice(1)));
  };
  const espiao = new IntersectionObserver((entradas) => {
    for (const e of entradas) e.isIntersecting ? visiveis.add(e.target.id) : visiveis.delete(e.target.id);
    atualizarMenu();
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const link of linksMenu) {
    const secao = document.querySelector(link.hash);
    if (secao) espiao.observe(secao);
  }
}

// "Fale com a HbOne": abre o balão com WhatsApp e E-mail (há um na abertura e outro no cartão do HbOne Qualidade).
// Sem JavaScript, o botão continua levando à seção de contato.
document.querySelectorAll('.fale').forEach((fale) => {
  const botaoFale = fale.querySelector('.fale__botao');
  const balao = fale.querySelector('.fale__balao');
  botaoFale.setAttribute('role', 'button');
  botaoFale.setAttribute('aria-haspopup', 'true');
  botaoFale.setAttribute('aria-expanded', 'false');
  const abrir = () => {
    balao.hidden = false;
    requestAnimationFrame(() => fale.classList.add('aberto'));
    botaoFale.setAttribute('aria-expanded', 'true');
  };
  const fechar = (voltarFoco) => {
    fale.classList.remove('aberto');
    botaoFale.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!fale.classList.contains('aberto')) balao.hidden = true; }, 200);
    if (voltarFoco) botaoFale.focus();
  };
  botaoFale.addEventListener('click', (e) => {
    e.preventDefault();
    if (fale.classList.contains('aberto')) fechar(); else { abrir(); }
  });
  botaoFale.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); abrir(); balao.querySelector('a').focus(); }
    if (e.key === ' ') { e.preventDefault(); botaoFale.click(); } // botão de verdade também abre com a barra de espaço
  });
  document.addEventListener('click', (e) => { if (!fale.contains(e.target) && fale.classList.contains('aberto')) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && fale.classList.contains('aberto')) fechar(true); });
  balao.addEventListener('click', (e) => { if (e.target.closest('a')) setTimeout(() => fechar(), 150); });
});

// Botões de e-mail: além de abrir o programa de e-mail, copiam o endereço
// (muita gente não tem programa de e-mail configurado no computador)
const aviso = document.querySelector('.aviso');
let tempoAviso;
const mostrarAviso = (texto) => {
  aviso.textContent = texto;
  aviso.classList.add('aviso--visivel');
  clearTimeout(tempoAviso);
  tempoAviso = setTimeout(() => aviso.classList.remove('aviso--visivel'), 4500);
};
for (const botao of document.querySelectorAll('[data-copiar]')) {
  botao.addEventListener('click', async () => {
    const email = botao.dataset.copiar;
    try {
      await navigator.clipboard.writeText(email);
      mostrarAviso(`E-mail copiado: ${email}`);
    } catch {
      mostrarAviso(`Nosso e-mail: ${email}`);
    }
  });
}

const itens = document.querySelectorAll('.revelar');
if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      entrada.target.classList.add('visivel');
      // depois de aparecer, o atraso não pode deixar o passar do mouse lento
      setTimeout(() => { entrada.target.style.transitionDelay = ''; }, 1200);
      observador.unobserve(entrada.target);
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  // Linha dos passos: desenha e acende os números quando a seção aparece
  const passos = document.querySelector('.passos');
  if (passos) {
    new IntersectionObserver(([entrada], obs) => {
      if (!entrada.isIntersecting) return;
      passos.classList.add('ativo');
      obs.disconnect();
    }, { threshold: 0.4 }).observe(passos);
  }

  // Pausa as animações que repetem sem parar enquanto estão fora da tela
  const vigia = new IntersectionObserver((entradas) => {
    for (const e of entradas) e.target.classList.toggle('pausado', !e.isIntersecting);
  });
  document.querySelectorAll('.abertura, .faixa, .cartoes, .produtos, .passos, .contato').forEach((el) => vigia.observe(el));

  itens.forEach((item, i) => {
    item.style.transitionDelay = `${(i % 4) * 80}ms`;
    observador.observe(item);
  });
} else {
  itens.forEach((item) => item.classList.add('visivel'));
}

// Botão de tema (claro/escuro): a escolha fica guardada neste navegador.
// Na primeira visita vale o tema do aparelho (definido no script do <head>).
const botaoTema = document.querySelector('.tema');
if (botaoTema) {
  const raiz = document.documentElement;
  const rotular = () => {
    const escuro = raiz.dataset.tema === 'escuro';
    botaoTema.setAttribute('aria-label', escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
    botaoTema.setAttribute('title', escuro ? 'Tema claro' : 'Tema escuro');
  };
  rotular();
  // sem escolha guardada, o site acompanha o tema do aparelho, inclusive se ele mudar com a página aberta
  const aparelho = matchMedia('(prefers-color-scheme: dark)');
  aparelho.addEventListener('change', (e) => {
    let guardado = null;
    try { guardado = localStorage.getItem('hbTema'); } catch (err) {}
    if (guardado === 'claro' || guardado === 'escuro') return;
    raiz.dataset.tema = e.matches ? 'escuro' : 'claro';
    rotular();
  });
  botaoTema.addEventListener('click', () => {
    const novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    raiz.dataset.tema = novo;
    try { localStorage.setItem('hbTema', novo); } catch (e) {}
    rotular();
  });
}

// Contagem de cliques por produto: só o nome do botão, sem cookie e sem identificar a pessoa.
// O servidor (Caddy) responde /clique/* e guarda a linha; ver LEIA-ME.md. Fora do site publicado, não conta.
if (location.hostname === 'hbone.com.br' && navigator.sendBeacon) {
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-clique]');
    if (alvo) navigator.sendBeacon('/clique/' + alvo.dataset.clique);
  });
}

// Abertura: alterna as telas reais dos sistemas. Para com o mouse em cima, fora da tela ou depois que a pessoa escolhe uma;
// com "reduzir movimento" ligado, só troca pelos pontos. Sem JavaScript, fica a tela do HbOne OKR.
const vitrine = document.querySelector('.vitrine');
if (vitrine) {
  const caixa = vitrine.querySelector('.tela__fotos');
  const nomeTela = vitrine.querySelector('.vitrine__legenda strong');
  const telas = [
    { nome: 'HbOne OKR', img: caixa.querySelector('img') },
    { nome: 'HbOne Qualidade', src: 'img/inicio-qualidade.webp', alt: 'Tela do HbOne Qualidade com o mapa que liga todos os processos da empresa' },
    { nome: 'HbOne Pets', src: 'img/inicio-pets.webp', alt: 'Página de um pet shop fictício feita com o HbOne Pets, com botão para agendar banho' },
    { nome: 'HbOne Menus', src: 'img/inicio-menus.webp', alt: 'Cardápio digital de uma açaiteria fictícia feito com o HbOne Menus' },
  ];
  // as outras telas só baixam depois que a página abriu
  const preparar = async () => {
    await Promise.all(telas.map((t) => {
      if (t.img) return null;
      t.img = new Image(1280, 800);
      t.img.className = 'tela__foto';
      t.img.alt = t.alt;
      t.img.src = t.src;
      return t.img.decode().catch(() => { t.falhou = true; });
    }));
    const prontas = telas.filter((t) => !t.falhou);
    if (prontas.length < 2) return;
    const pontos = document.createElement('div');
    pontos.className = 'vitrine__pontos';
    let atual = 0, escolheu = false, emCima = false, naTela = true;
    const mostrar = (n) => {
      atual = n;
      prontas.forEach((t, i) => {
        t.img.classList.toggle('ativa', i === n);
        t.img.setAttribute('aria-hidden', String(i !== n));
        t.botao.setAttribute('aria-pressed', String(i === n));
      });
      nomeTela.textContent = prontas[n].nome;
    };
    prontas.forEach((t, i) => {
      if (i) caixa.append(t.img);
      t.botao = document.createElement('button');
      t.botao.type = 'button';
      t.botao.setAttribute('aria-label', 'Mostrar a tela do ' + t.nome);
      t.botao.addEventListener('click', () => { escolheu = true; mostrar(i); });
      pontos.append(t.botao);
    });
    vitrine.append(pontos);
    mostrar(0);
    vitrine.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') emCima = true; });
    vitrine.addEventListener('pointerleave', () => { emCima = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { naTela = e.isIntersecting; }).observe(vitrine);
    const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
    setInterval(() => {
      if (!escolheu && !emCima && naTela && !document.hidden && !semMovimento.matches) mostrar((atual + 1) % prontas.length);
    }, 4500);
  };
  if (document.readyState === 'complete') preparar(); else addEventListener('load', preparar);
}
