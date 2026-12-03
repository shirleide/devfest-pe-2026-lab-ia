# Vitrine Dev — DevFest Recife 2026 🚀

Workshop prático (60 min) sobre construção de **Formulários Inteligentes** combinando **React**, **PokéAPI**, **Node.js**, **Gemini** e **Google Cloud Run**.

## 🗺️ Roteiro de Branches (Microetapas)

Cada etapa do workshop está salva em uma branch. Caso precise sincronizar seu código com o palco, execute `git checkout -f <nome-da-branch>`:

1. **`main`** *(00–10 min)*: Setup inicial monorepo (React Vite + Express Node.js).
2. **`01-pokeapi-dinamica`** *(10–20 min)*: Busca dinâmica de atributos, tipos e sprites na PokéAPI dentro do formulário React.
3. **`02-gemini-perfil`** *(20–40 min)*: Integração com o SDK `@google/genai` usando *Structured Outputs* (`responseSchema`) para transformar dados do Pokémon + participante em um perfil dev.
4. **`03-react-vitrine-card`** *(40–50 min)*: Componente visual do Crachá Dev e integração com a Vitrine oficial do evento.
5. **`04-cloud-run`** *(50–60 min)*: Empacotamento com Docker e deploy no Google Cloud Run.

## ⚙️ Como rodar localmente

```bash
# 1. Instalar dependências da raiz, servidor e frontend
npm run setup

# 2. Configurar chave da API do Gemini
cp server/.env.example server/.env
# Edite server/.env e cole sua GEMINI_API_KEY

# 3. Iniciar Frontend (5173) e Backend (3001) juntos
npm run dev