import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarClima, coordenadasValidas, ErroApi } from './clima.js';

const atual = {
  time: '2026-12-13T12:00',
  temperature_2m: 29.5,
  apparent_temperature: 32.1,
  relative_humidity_2m: 75,
  wind_speed_10m: 18.4,
  weather_code: 2,
};

test('montarClima traduz o código e renomeia os campos', () => {
  const r = montarClima({ cidade: 'Recife', pais: 'Brasil' }, atual);
  assert.deepEqual(r, {
    cidade: 'Recife', pais: 'Brasil', temperatura: 29.5, sensacao_termica: 32.1,
    umidade: 75, vento: 18.4, condicao: 'Parcialmente nublado', horario: '2026-12-13T12:00',
  });
});

test('montarClima aceita código desconhecido sem quebrar', () => {
  assert.equal(montarClima({ cidade: 'X', pais: '' }, { ...atual, weather_code: 999 }).condicao, 'Condição desconhecida');
});

test('montarClima rejeita resposta sem campo numérico', () => {
  assert.throws(() => montarClima({ cidade: 'X', pais: '' }, { ...atual, wind_speed_10m: undefined }), ErroApi);
  assert.throws(() => montarClima({ cidade: 'X', pais: '' }, undefined), ErroApi);
});

test('coordenadasValidas aceita limites e recusa fora da faixa', () => {
  assert.equal(coordenadasValidas('-8.05', '-34.9'), true);
  assert.equal(coordenadasValidas('90', '180'), true);
  assert.equal(coordenadasValidas('91', '0'), false);
  assert.equal(coordenadasValidas('abc', '0'), false);
  assert.equal(coordenadasValidas('', '0'), false);
  assert.equal(coordenadasValidas(undefined, '0'), false);
});
