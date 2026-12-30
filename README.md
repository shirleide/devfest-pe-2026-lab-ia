# Vitrine Dev — DevFest Recife 2026 🚀

Workshop prático (60 min) sobre construção de **Formulários Inteligentes** combinando **React**, **PokéAPI**, **Node.js**, **Gemini** e **Google Cloud Run**.

## 🗺️ Roteiro de Branches (Microetapas)

Cada etapa do workshop está salva em uma branch. Caso precise sincronizar seu código com o palco, execute `git checkout -f <nome-da-branch>`:

1. **`main`** versão publicada da Vitrine Dev.
2. **`01-pokeapi-dinamica`** *(10–20 min)*: Busca dinâmica de atributos, tipos e sprites na PokéAPI dentro do formulário React.
3. **`02-gemini-perfil`** *(20–40 min)*: Integração com o SDK `@google/genai` usando *Structured Outputs* (`responseSchema`) para transformar dados do Pokémon + participante em um perfil dev.
4. **`03-react-vitrine-card`** *(40–50 min)*: Componente visual do Crachá Dev e integração com a Vitrine oficial do evento.
5. **`04-cloud-run`** *(50–60 min)*: Empacotamento com Docker e deploy no Google Cloud Run.

6. **`05-areas-e-gemini`** 32 áreas com o fluxo de geração da etapa 04.

## GitHub Pages e Cloud Run

O Pages publica o React da main. Sem servidor, a PokéAPI continua ativa e os crachás ficam na aba atual. Para usar Gemini, configure `GEMINI_API_KEY` como segredo no servidor e `GEMINI_MODEL` com um modelo disponível no projeto. Verifique `/api/health` e teste a geração. O indicador `geminiConfigurado` informa apenas a presença da chave.

Em Settings → Secrets and variables → Actions → Variables, defina `VITRINE_API_URL` com a origem HTTPS do serviço Cloud Run, sem /api. Execute novamente o workflow da main. O formulário envia `nome`, `area` e `pokemon` para `POST /api/gerar-perfil`. O Express chama o Gemini e devolve o perfil estruturado. A publicação no mural ocorre apenas ao clicar em Publicar. Uma falha da API exibe o erro sem fabricar um perfil. Somente o build `pages` sem URL usa a demonstração local da etapa 04.

## 🔑 Como gerar sua chave gratuita da API do Gemini

Para executar o projeto a partir da branch `02-gemini-perfil`, você precisará de uma chave gratuita do **Google AI Studio**:

1. Acesse [aistudio.google.com](https://aistudio.google.com/) e faça login com sua conta Google.
2. No menu lateral esquerdo, clique em **Get API key** (Obter chave de API).
3. Clique em **Create API key** e selecione **+ Criar projeto** (ou **Default Gemini Project**).
4. Copie a chave gerada (ela começa com `AIza...`).

> **Importante:** Nunca faça commit do arquivo `server/.env` nem compartilhe sua chave publicamente. O `.gitignore` deste repositório já está configurado para ignorá-lo.

## ⚙️ Como rodar localmente

```bash
# 1. Instalar dependências da raiz, servidor e frontend
npm run setup

# 2. Criar o arquivo de variáveis de ambiente
cp server/.env.example server/.env
# Abra server/.env e cole sua chave em GEMINI_API_KEY=AIzaSySuaChaveAqui

# 3. Iniciar Frontend (5173) e Backend (3001) juntos
npm run dev
```
