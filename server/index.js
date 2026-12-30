import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { criarGemini, entradaValida, perfilValido, texto } from './gemini.js';
import { geminiStatus } from './gemini-retry.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const gerarPerfil = criarGemini(process.env);

// Mural em memória para a Vitrine do Workshop
const vitrinePerfis = [
  {
    id: 'seed-1',
    nomeParticipante: 'Comunidade DevFest PE',
    area: 'Cloud & IA',
    tituloDev: 'Arquiteto de Nuvem Elétrica',
    bio: 'Conecta microsserviços na velocidade de um Choque do Trovão e escala aplicações serverless no Google Cloud sem perder a energia.',
    stackRecomendada: ['Google Cloud Run', 'Node.js', 'Gemini API', 'React'],
    fraseNetworking: 'Qual foi a palestra mais eletrizante que você viu hoje no DevFest?',
    pokemon: {
      id: 25,
      nome: 'pikachu',
      imagem: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
      tipos: ['electric']
    },
    criadoEm: new Date().toISOString()
  }
];

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    evento: 'DevFest Recife 2026',
    geminiConfigurado: Boolean(gerarPerfil)
  });
});

app.post('/api/gerar-perfil', async (req, res) => {
  if (!texto(req.body?.nome) || !entradaValida(req.body)) {
    return res.status(400).json({ error: 'Confira o nome, a área e o mascote.' });
  }
  if (!gerarPerfil) return res.status(503).json({ error: 'Gemini não configurado.' });
  try {
    res.json(await gerarPerfil(req.body));
  } catch (error) {
    const status = geminiStatus(error);
    console.warn('Falha na geração de perfil', status || 'resposta inválida');
    res.status(status === 429 ? 429 : 503).json({ error: 'Gemini indisponível. Tente novamente.' });
  }
});

app.get('/api/vitrine', (req, res) => {
  res.json(vitrinePerfis);
});

app.post('/api/vitrine', (req, res) => {
  const { nomeParticipante, area, tituloDev, bio, stackRecomendada, fraseNetworking, pokemon } = req.body || {};

  if (!texto(nomeParticipante) || !perfilValido(req.body) || !entradaValida(req.body) || !Number.isInteger(pokemon.id)) {
    return res.status(400).json({ error: 'Dados incompletos para publicar na vitrine.' });
  }

  const novoCracha = {
    id: crypto.randomUUID(),
    nomeParticipante,
    area,
    tituloDev,
    bio,
    stackRecomendada,
    fraseNetworking,
    pokemon,
    criadoEm: new Date().toISOString()
  };

  vitrinePerfis.unshift(novoCracha);
  vitrinePerfis.splice(100);
  res.status(201).json(novoCracha);
});

// Etapa 4 (Produção / Cloud Run): Servir o build estático do React
const clientDistPath = path.resolve(__dirname, '../client/dist');

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});