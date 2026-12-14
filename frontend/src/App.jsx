import { useRef, useState } from 'react';
import { buscarCidades, buscarClima } from './api.js';
import Candidatos from './components/Candidatos.jsx';
import Clima from './components/Clima.jsx';

export default function App() {
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(null); // texto ou null
  const [aviso, setAviso] = useState(null); // { texto, erro } ou null
  const [candidatos, setCandidatos] = useState([]);
  const [clima, setClima] = useState(null);
  const [vazio, setVazio] = useState(true);
  const requisicao = useRef(0); // invalida respostas antigas

  function limparResultados() {
    setAviso(null);
    setCandidatos([]);
    setClima(null);
  }

  async function carregarClima(c) {
    const id = ++requisicao.current;
    limparResultados();
    setVazio(false);
    setCarregando('Buscando o clima...');
    try {
      const dados = await buscarClima({
        cidade: c.nome,
        lat: c.latitude,
        lon: c.longitude,
        pais: c.pais || ''
      });
      if (id !== requisicao.current) return;
      setCarregando(null);
      if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        setVazio(true);
        setAviso({ texto: 'Serviço indisponível no momento. Tente novamente em instantes.', erro: true });
        return;
      }
      setClima(dados);
    } catch (e) {
      if (id !== requisicao.current) return;
      setCarregando(null);
      setVazio(true);
      setAviso({ texto: e.message, erro: true });
    }
  }

  async function carregarCidades(nome) {
    const id = ++requisicao.current;
    limparResultados();
    setVazio(false);
    setCarregando('Buscando cidades...');
    try {
      const dados = await buscarCidades(nome);
      if (id !== requisicao.current) return;
      setCarregando(null);
      if (!Array.isArray(dados)) {
        setVazio(true);
        setAviso({ texto: 'Serviço indisponível no momento. Tente novamente em instantes.', erro: true });
        return;
      }
      if (dados.length === 0) {
        setVazio(true);
        setAviso({ texto: 'Nenhuma cidade encontrada.', erro: false });
        return;
      }
      if (dados.length === 1) {
        carregarClima(dados[0]);
        return;
      }
      setCandidatos(dados);
    } catch (e) {
      if (id !== requisicao.current) return;
      setCarregando(null);
      setVazio(true);
      setAviso({ texto: e.message, erro: true });
    }
  }

  function aoEnviar(ev) {
    ev.preventDefault();
    const nome = busca.trim();
    if (!nome) {
      requisicao.current++;
      limparResultados();
      setCarregando(null);
      setVazio(true);
      setAviso({ texto: 'Digite o nome de uma cidade para buscar.', erro: false });
      return;
    }
    carregarCidades(nome);
  }

  return (
    <main className="wrap">
      <h1>Clima agora</h1>

      <form id="form" className="search" onSubmit={aoEnviar} noValidate>
        <label htmlFor="busca" className="sr-only">Nome da cidade</label>
        <input
          id="busca"
          name="busca"
          type="text"
          placeholder="Digite uma cidade"
          autoComplete="off"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button type="submit" className="btn">
          <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          Buscar
        </button>
      </form>

      <div id="aviso" className={aviso && aviso.erro ? 'msg error' : 'msg'} hidden={!aviso}>
        {aviso ? aviso.texto : ''}
      </div>
      <div id="carregando" className="msg loading" role="status" hidden={carregando === null}>
        <svg className="ico spin" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a9 9 0 1 0 9 9" />
        </svg>
        <span id="carregando-texto">{carregando ?? 'Carregando...'}</span>
      </div>

      <section id="vazio" className="card empty" hidden={!vazio}>
        <svg className="ico big" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 18a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 8.5a4.75 4.75 0 0 1 0 9.5z" />
        </svg>
        <p>Busque uma cidade para ver o clima atual.</p>
      </section>

      <Candidatos itens={candidatos} onEscolher={carregarClima} />
      <Clima dados={clima} />
    </main>
  );
}
