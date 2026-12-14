import { texto } from '../format.js';

export default function Candidatos({ itens, onEscolher }) {
  return (
    <section id="candidatos" className="card" hidden={itens.length === 0}>
      <h2>Qual cidade você quis dizer?</h2>
      <ul id="lista" className="list">
        {itens.map((c, i) => {
          const partes = [];
          if (c.estado) partes.push(String(c.estado));
          if (c.pais) partes.push(String(c.pais));
          return (
            <li key={`${c.latitude},${c.longitude},${i}`}>
              <button type="button" className="cand" onClick={() => onEscolher(c)}>
                <strong>{texto(c.nome)}</strong>
                {partes.length > 0 && <small>{partes.join(', ')}</small>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
