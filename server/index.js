import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Rota de verificação para validar o ambiente na etapa 0 (branch main)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    evento: 'DevFest Recife 2026',
    geminiConfigurado: Boolean(process.env.GEMINI_API_KEY)
  });
});

// TODO [Branch 02-gemini-perfil]: Criar POST /api/gerar-perfil

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});