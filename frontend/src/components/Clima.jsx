import Icone from './Icone.jsx';
import { numero, formatarHorario, texto } from '../format.js';

function Card({ indice, icone, rotulo, valor, sub, wide, city }) {
  return (
    <div className={'card' + (wide ? ' wide' : '')} style={{ '--i': String(indice) }}>
      <div className="stat-label">
        <Icone nome={icone} />
        <span>{rotulo}</span>
      </div>
      <div className={'stat-value' + (city ? ' city' : '')}>{valor}</div>
      {sub ? <div className="stat-sub">{sub}</div> : null}
    </div>
  );
}

export default function Clima({ dados }) {
  return (
    <section id="clima" aria-label="Clima atual" hidden={!dados}>
      <div className="grid" id="grid">
        {dados && (
          <>
            <Card indice={0} icone="cidade" rotulo="Cidade" valor={texto(dados.cidade)} sub={texto(dados.pais)} wide city />
            <Card indice={1} icone="temp" rotulo="Temperatura" valor={numero(dados.temperatura, 1) + ' °C'} />
            <Card indice={2} icone="sensacao" rotulo="Sensação térmica" valor={numero(dados.sensacao_termica, 1) + ' °C'} />
            <Card indice={3} icone="umidade" rotulo="Umidade" valor={numero(dados.umidade, 0) + ' %'} />
            <Card indice={4} icone="vento" rotulo="Vento" valor={numero(dados.vento, 1) + ' km/h'} />
            <Card indice={5} icone="condicao" rotulo="Condição" valor={texto(dados.condicao)} />
            <Card indice={6} icone="horario" rotulo="Horário" valor={formatarHorario(dados.horario)} />
          </>
        )}
      </div>
    </section>
  );
}
