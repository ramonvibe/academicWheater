(function () {
  'use strict';

  var API = 'http://localhost:3000';
  var MSG_INDISPONIVEL = 'Serviço indisponível no momento. Tente novamente em instantes.';

  var form = document.getElementById('form');
  var input = document.getElementById('busca');
  var aviso = document.getElementById('aviso');
  var carregando = document.getElementById('carregando');
  var carregandoTexto = document.getElementById('carregando-texto');
  var vazio = document.getElementById('vazio');
  var candidatos = document.getElementById('candidatos');
  var lista = document.getElementById('lista');
  var clima = document.getElementById('clima');
  var grid = document.getElementById('grid');

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var ICONS = {
    cidade: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    temp: 'M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z',
    sensacao: 'M12 3v18 M3 12h18 M6 6l12 12 M18 6L6 18',
    umidade: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
    vento: 'M3 8h10a3 3 0 1 0-3-3 M3 12h15a3 3 0 1 1-3 3 M3 16h7',
    condicao: 'M7 18a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 8.5a4.75 4.75 0 0 1 0 9.5z',
    horario: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2'
  };

  var requisicao = 0; // invalida respostas antigas

  function icone(nome) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'ico');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', ICONS[nome]);
    svg.appendChild(path);
    return svg;
  }

  function limpar(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function mostrarAviso(texto, erro) {
    aviso.textContent = texto;
    aviso.className = erro ? 'msg error' : 'msg';
    aviso.hidden = false;
  }

  function esconderAviso() {
    aviso.hidden = true;
    aviso.textContent = '';
    aviso.className = 'msg';
  }

  function mostrarCarregando(texto) {
    carregandoTexto.textContent = texto;
    carregando.hidden = false;
  }

  function esconderCarregando() {
    carregando.hidden = true;
  }

  function limparResultados() {
    esconderAviso();
    limpar(lista);
    candidatos.hidden = true;
    limpar(grid);
    clima.hidden = true;
  }

  function numero(v, casas) {
    var n = Number(v);
    if (v === null || v === undefined || v === '' || !isFinite(n)) return '—';
    return n.toLocaleString('pt-BR', { maximumFractionDigits: casas });
  }

  function formatarHorario(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function texto(v) {
    return v === null || v === undefined || v === '' ? '—' : String(v);
  }

  async function getJson(url) {
    var resp;
    try {
      resp = await fetch(url);
    } catch (e) {
      return { falhou: true };
    }
    var dados;
    try {
      dados = await resp.json();
    } catch (e) {
      return { falhou: true };
    }
    return { dados: dados };
  }

  function mensagemErro(dados) {
    if (dados && !Array.isArray(dados) && typeof dados.erro === 'string' && dados.erro) {
      return dados.erro;
    }
    return null;
  }

  function card(indice, nomeIcone, rotulo, valor, sub, opcoes) {
    opcoes = opcoes || {};
    var c = document.createElement('div');
    c.className = 'card' + (opcoes.wide ? ' wide' : '');
    c.style.setProperty('--i', String(indice));

    var l = document.createElement('div');
    l.className = 'stat-label';
    l.appendChild(icone(nomeIcone));
    var ls = document.createElement('span');
    ls.textContent = rotulo;
    l.appendChild(ls);
    c.appendChild(l);

    var v = document.createElement('div');
    v.className = 'stat-value' + (opcoes.city ? ' city' : '');
    v.textContent = valor;
    c.appendChild(v);

    if (sub) {
      var s = document.createElement('div');
      s.className = 'stat-sub';
      s.textContent = sub;
      c.appendChild(s);
    }
    return c;
  }

  function renderizarClima(d) {
    limpar(grid);
    grid.appendChild(card(0, 'cidade', 'Cidade', texto(d.cidade), texto(d.pais), { wide: true, city: true }));
    grid.appendChild(card(1, 'temp', 'Temperatura', numero(d.temperatura, 1) + ' °C'));
    grid.appendChild(card(2, 'sensacao', 'Sensação térmica', numero(d.sensacao_termica, 1) + ' °C'));
    grid.appendChild(card(3, 'umidade', 'Umidade', numero(d.umidade, 0) + ' %'));
    grid.appendChild(card(4, 'vento', 'Vento', numero(d.vento, 1) + ' km/h'));
    grid.appendChild(card(5, 'condicao', 'Condição', texto(d.condicao)));
    grid.appendChild(card(6, 'horario', 'Horário', formatarHorario(d.horario)));
    clima.hidden = false;
  }

  async function buscarClima(c) {
    var id = ++requisicao;
    limparResultados();
    vazio.hidden = true;
    mostrarCarregando('Buscando o clima...');

    var qs =
      'cidade=' + encodeURIComponent(c.nome) +
      '&lat=' + encodeURIComponent(c.latitude) +
      '&lon=' + encodeURIComponent(c.longitude) +
      '&pais=' + encodeURIComponent(c.pais || '');
    var r = await getJson(API + '/api/clima?' + qs);
    if (id !== requisicao) return;
    esconderCarregando();

    if (r.falhou) {
      vazio.hidden = false;
      mostrarAviso(MSG_INDISPONIVEL, true);
      return;
    }
    var erro = mensagemErro(r.dados);
    if (erro) {
      vazio.hidden = false;
      mostrarAviso(erro, true);
      return;
    }
    if (!r.dados || typeof r.dados !== 'object') {
      vazio.hidden = false;
      mostrarAviso(MSG_INDISPONIVEL, true);
      return;
    }
    renderizarClima(r.dados);
  }

  function renderizarCandidatos(itens) {
    limpar(lista);
    itens.forEach(function (c) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cand';

      var nome = document.createElement('strong');
      nome.textContent = texto(c.nome);
      btn.appendChild(nome);

      var partes = [];
      if (c.estado) partes.push(String(c.estado));
      if (c.pais) partes.push(String(c.pais));
      if (partes.length) {
        var small = document.createElement('small');
        small.textContent = partes.join(', ');
        btn.appendChild(small);
      }

      btn.addEventListener('click', function () {
        buscarClima(c);
      });
      li.appendChild(btn);
      lista.appendChild(li);
    });
    candidatos.hidden = false;
  }

  async function buscarCidades(nome) {
    var id = ++requisicao;
    limparResultados();
    vazio.hidden = true;
    mostrarCarregando('Buscando cidades...');

    var r = await getJson(API + '/api/cidades?nome=' + encodeURIComponent(nome));
    if (id !== requisicao) return;
    esconderCarregando();

    if (r.falhou) {
      vazio.hidden = false;
      mostrarAviso(MSG_INDISPONIVEL, true);
      return;
    }
    var erro = mensagemErro(r.dados);
    if (erro) {
      vazio.hidden = false;
      mostrarAviso(erro, true);
      return;
    }
    if (!Array.isArray(r.dados)) {
      vazio.hidden = false;
      mostrarAviso(MSG_INDISPONIVEL, true);
      return;
    }
    if (r.dados.length === 0) {
      vazio.hidden = false;
      mostrarAviso('Nenhuma cidade encontrada.', false);
      return;
    }
    if (r.dados.length === 1) {
      buscarClima(r.dados[0]);
      return;
    }
    renderizarCandidatos(r.dados);
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nome = input.value.trim();
    if (!nome) {
      requisicao++;
      limparResultados();
      esconderCarregando();
      vazio.hidden = false;
      mostrarAviso('Digite o nome de uma cidade para buscar.', false);
      return;
    }
    buscarCidades(nome);
  });
})();
