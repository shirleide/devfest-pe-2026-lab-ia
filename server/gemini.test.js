import test from 'node:test';
import assert from 'node:assert/strict';
import { criarGemini, gerarPerfil, entradaValida } from './gemini.js';
import { grupos, stacks } from '../client/src/areas.js';

const dados = { nome: 'Participante', area: 'Cybersegurança', pokemon: { nome: 'pikachu', tipos: ['electric'], habilidades: ['static'] } };
const perfil = { tituloDev: 'Analista', bio: 'Protege sistemas.', fraseNetworking: 'Qual alerta você investigaria?', stackRecomendada: stacks[dados.area] };

test('áreas únicas com ferramentas', () => {
  const nomes = Object.values(grupos).flatMap(Object.keys);
  assert.equal(nomes.length, 32);
  assert.equal(new Set(nomes).size, nomes.length);
  for (const nome of nomes) assert.ok(stacks[nome].length >= 3);
  assert.ok(stacks['Cybersegurança'].includes('SIEM'));
});

test('sem chave e com entrada incompleta', () => {
  assert.equal(criarGemini({}), null);
  assert.equal(entradaValida(dados), true);
  assert.equal(entradaValida({ ...dados, pokemon: {} }), false);
});

test('Gemini recebe nome, área e mascote e usa JSON estruturado', async () => {
  const ai = { models: { generateContent: async request => {
    assert.equal(request.model, 'teste');
    assert.deepEqual(JSON.parse(request.contents), { nome: dados.nome, area: dados.area, mascote: dados.pokemon });
    assert.equal(request.config.responseMimeType, 'application/json');
    return { text: JSON.stringify(perfil) };
  } } };
  assert.deepEqual(await gerarPerfil(ai, 'teste', dados), perfil);
});

test('recusa respostas vazias ou malformadas', async () => {
  for (const text of ['{}', 'erro', '{"stackRecomendada":[]}']) {
    const ai = { models: { generateContent: async () => ({ text }) } };
    await assert.rejects(gerarPerfil(ai, 'teste', dados));
  }
});
