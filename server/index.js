import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import { geminiStatus, withGeminiRetry } from './gemini-retry.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

app.use(cors());
app.use(express.json());

// Inicializa o cliente do Gemini usando GEMINI_API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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
    geminiConfigurado: Boolean(process.env.GEMINI_API_KEY)
  });
});

app.post('/api/gerar-perfil', async (req, res) => {
  try {
    const { nome, area, pokemon } = req.body;

    if (!nome || !pokemon) {
      return res.status(400).json({ error: 'Nome e dados do Pokémon são obrigatórios.' });
    }

    const prompt = `
      Você é um mentor de carreira tech criativo participando do DevFest Recife 2026.
      Crie um perfil profissional criativo e autêntico para um participante com base nos seguintes dados:
      - Nome do Participante: ${nome}
      - Área de Atuação/Interesse: ${area}
      - Pokémon Mascote: ${pokemon.nome}
      - Tipos do Pokémon: ${pokemon.tipos.join(', ')}
      - Habilidades do Pokémon: ${pokemon.habilidades.join(', ')}

      Conecte as características e poderes do Pokémon com habilidades reais de engenharia de software na área escolhida, em português do Brasil, de forma leve e inspiradora.
    `;

    const response = await withGeminiRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tituloDev: {
                type: Type.STRING,
                description: 'Um cargo ou arquétipo criativo (ex: Engenheiro Frontend de Alta Voltagem)'
              },
              bio: {
                type: Type.STRING,
                description: 'Resumo profissional curto (2 a 3 frases) conectando a área tech aos poderes do Pokémon'
              },
              stackRecomendada: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Lista de 4 tecnologias ou ferramentas que combinam com o perfil'
              },
              fraseNetworking: {
                type: Type.STRING,
                description: 'Uma frase quebra-gelo divertida para iniciar conversas no DevFest Recife'
              }
            },
            required: ['tituloDev', 'bio', 'stackRecomendada', 'fraseNetworking']
          }
        }
      })
    );

    const perfilGerado = JSON.parse(response.text);
    res.json(perfilGerado);
  } catch (error) {
    console.error('Erro ao gerar perfil com Gemini:', error);
    if ([502, 503, 504].includes(geminiStatus(error))) {
      return res.status(503).json({
        error: 'O Gemini está sobrecarregado. Tentamos novamente automaticamente, mas o serviço continua indisponível. Aguarde um pouco e tente gerar o perfil outra vez.'
      });
    }
    res.status(500).json({
      error: 'Falha ao gerar perfil com o Gemini. Verifique o modelo GEMINI_MODEL, a chave GEMINI_API_KEY e os limites da API no server/.env.'
    });
  }
});

app.get('/api/vitrine', (req, res) => {
  res.json(vitrinePerfis);
});

app.post('/api/vitrine', (req, res) => {
  const { nomeParticipante, area, tituloDev, bio, stackRecomendada, fraseNetworking, pokemon } = req.body;

  if (!nomeParticipante || !tituloDev || !pokemon) {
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