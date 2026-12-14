// Funções puras (sem rede), usadas pelo servidor e pelos testes.

export class ErroApi extends Error {}

// Códigos WMO devolvidos pela Open-Meteo, em português.
export const CONDICOES = {
  0: 'Céu limpo', 1: 'Predominantemente limpo', 2: 'Parcialmente nublado', 3: 'Nublado',
  45: 'Nevoeiro', 48: 'Nevoeiro com geada',
  51: 'Garoa fraca', 53: 'Garoa moderada', 55: 'Garoa forte',
  56: 'Garoa congelante fraca', 57: 'Garoa congelante forte',
  61: 'Chuva fraca', 63: 'Chuva moderada', 65: 'Chuva forte',
  66: 'Chuva congelante fraca', 67: 'Chuva congelante forte',
  71: 'Neve fraca', 73: 'Neve moderada', 75: 'Neve forte', 77: 'Grãos de neve',
  80: 'Pancadas de chuva fracas', 81: 'Pancadas de chuva moderadas', 82: 'Pancadas de chuva fortes',
  85: 'Pancadas de neve fracas', 86: 'Pancadas de neve fortes',
  95: 'Trovoada', 96: 'Trovoada com granizo', 99: 'Trovoada forte com granizo',
};

const CAMPOS_NUMERICOS = ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'wind_speed_10m'];

// Confere a resposta bruta da Open-Meteo e monta o JSON que o frontend recebe.
export function montarClima(local, atual) {
  if (!atual || typeof atual.time !== 'string' || CAMPOS_NUMERICOS.some((c) => typeof atual[c] !== 'number')) {
    throw new ErroApi('Resposta inválida do serviço de clima.');
  }
  return {
    cidade: local.cidade,
    pais: local.pais,
    temperatura: atual.temperature_2m,
    sensacao_termica: atual.apparent_temperature,
    umidade: atual.relative_humidity_2m,
    vento: atual.wind_speed_10m,
    condicao: CONDICOES[atual.weather_code] ?? 'Condição desconhecida',
    horario: atual.time,
  };
}

export function coordenadasValidas(lat, lon) {
  if (lat === undefined || lon === undefined || lat === '' || lon === '') return false;
  const a = Number(lat);
  const b = Number(lon);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180;
}
