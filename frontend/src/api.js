const API_URL = 'http://localhost:3000';
const MSG_INDISPONIVEL = 'Serviço de clima indisponível no momento. Tente de novo.';

async function requisitar(url) {
  let resp;
  try {
    resp = await fetch(url);
  } catch {
    throw new Error(MSG_INDISPONIVEL);
  }

  let dados;
  try {
    dados = await resp.json();
  } catch {
    throw new Error(MSG_INDISPONIVEL);
  }

  if (!resp.ok) {
    const msg =
      dados && !Array.isArray(dados) && typeof dados.erro === 'string' && dados.erro
        ? dados.erro
        : MSG_INDISPONIVEL;
    throw new Error(msg);
  }
  return dados;
}

export async function buscarCidades(nome) {
  return requisitar(`${API_URL}/api/cidades?nome=${encodeURIComponent(nome)}`);
}

// params: { cidade, lat, lon, pais }
export async function buscarClima(params) {
  const qs =
    'cidade=' + encodeURIComponent(params.cidade ?? '') +
    '&lat=' + encodeURIComponent(params.lat ?? '') +
    '&lon=' + encodeURIComponent(params.lon ?? '') +
    '&pais=' + encodeURIComponent(params.pais ?? '');
  return requisitar(`${API_URL}/api/clima?${qs}`);
}
