import express from 'express';
import { ErroApi, montarClima, coordenadasValidas } from './clima.js';

const PORT = Number(process.env.PORT) || 3000;
const TIMEOUT_MS = 8000;
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const CLIMA_URL = 'https://api.open-meteo.com/v1/forecast';
const MSG_INDISPONIVEL = 'Serviço de clima indisponível no momento. Tente de novo.';

const app = express();

// Frontend roda em outra porta (5173); só leituras GET.
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  next();
});

// Chamada à Open-Meteo com tempo limite. Qualquer falha vira ErroApi (502 no cliente).
async function consultar(url, params) {
  let resp;
  try {
    resp = await fetch(`${url}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new ErroApi(MSG_INDISPONIVEL);
  }
  if (!resp.ok) throw new ErroApi(MSG_INDISPONIVEL);
  try {
    return await resp.json();
  } catch {
    throw new ErroApi('Resposta inválida do serviço de clima.');
  }
}

async function buscarCidades(nome) {
  const dados = await consultar(GEO_URL, { name: nome, count: 5, language: 'pt', format: 'json' });
  // A Open-Meteo omite "results" quando não acha a cidade.
  if (dados.results === undefined) return [];
  if (!Array.isArray(dados.results)) throw new ErroApi('Resposta inválida do serviço de clima.');
  return dados.results
    .filter((r) => typeof r.latitude === 'number' && typeof r.longitude === 'number')
    .map((r) => ({
      nome: r.name,
      pais: r.country ?? '',
      estado: r.admin1 ?? '',
      latitude: r.latitude,
      longitude: r.longitude,
    }));
}

// Valida o texto digitado. Devolve o nome limpo ou a mensagem de erro.
function nomeValido(valor) {
  const nome = typeof valor === 'string' ? valor.trim() : '';
  if (!nome) return { erro: 'Informe o nome da cidade.' };
  if (nome.length > 100) return { erro: 'Nome da cidade muito longo.' };
  return { nome };
}

function falha(res, e) {
  if (e instanceof ErroApi) return res.status(502).json({ erro: e.message });
  console.error(e);
  return res.status(500).json({ erro: 'Erro interno.' });
}

app.get('/api/cidades', async (req, res) => {
  const { nome, erro } = nomeValido(req.query.nome);
  if (erro) return res.status(400).json({ erro });
  try {
    const candidatos = await buscarCidades(nome);
    if (!candidatos.length) return res.status(404).json({ erro: `Nenhuma cidade encontrada para "${nome}".` });
    res.json(candidatos);
  } catch (e) {
    falha(res, e);
  }
});

app.get('/api/clima', async (req, res) => {
  const { nome, erro } = nomeValido(req.query.cidade);
  if (erro) return res.status(400).json({ erro });

  const pais = typeof req.query.pais === 'string' ? req.query.pais.trim() : '';
  const { lat, lon } = req.query;
  const temCoordenadas = lat !== undefined || lon !== undefined;
  if (temCoordenadas && !coordenadasValidas(lat, lon)) {
    return res.status(400).json({ erro: 'Latitude ou longitude inválida.' });
  }

  try {
    let local = { cidade: nome, pais };
    let latitude = Number(lat);
    let longitude = Number(lon);

    // Sem coordenadas: geocodifica e usa o primeiro resultado.
    if (!temCoordenadas) {
      const [primeiro] = await buscarCidades(nome);
      if (!primeiro) return res.status(404).json({ erro: `Nenhuma cidade encontrada para "${nome}".` });
      ({ latitude, longitude } = primeiro);
      local = { cidade: primeiro.nome, pais: primeiro.pais };
    }

    const dados = await consultar(CLIMA_URL, {
      latitude,
      longitude,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
      wind_speed_unit: 'kmh',
      timezone: 'auto',
    });
    res.json(montarClima(local, dados.current));
  } catch (e) {
    falha(res, e);
  }
});

app.listen(PORT, () => {
  console.log(`API de clima em http://localhost:${PORT}`);
});
