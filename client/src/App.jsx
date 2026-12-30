import { useState, useEffect } from 'react';
import ProfileCard from './components/ProfileCard';
import VitrineGrid from './components/VitrineGrid';

const api = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const demo = import.meta.env.MODE === 'pages' && !api;
const stacks = {
  Frontend: ['React', 'TypeScript', 'CSS'],
  Backend: ['Node.js', 'Express', 'PostgreSQL'],
  'Full Stack': ['React', 'Node.js', 'PostgreSQL'],
  'Cloud & DevOps': ['Docker', 'Cloud Run', 'GitHub Actions'],
  'Dados & IA': ['Python', 'BigQuery', 'Gemini'],
  Mobile: ['React Native', 'Expo', 'TypeScript']
};

const SUGESTOES_POKEMON = ['pikachu', 'gengar', 'charizard', 'bulbasaur', 'eevee', 'lucario'];

export default function App() {
  const [nome, setNome] = useState('');
  const [area, setArea] = useState('Full Stack');
  const [pokemonBusca, setPokemonBusca] = useState('pikachu');

  // Estados da PokéAPI (Etapa 1)
  const [pokemonDados, setPokemonDados] = useState(null);
  const [carregandoPokemon, setCarregandoPokemon] = useState(false);
  const [erroPokemon, setErroPokemon] = useState('');

  // Estados do Gemini (Etapa 2)
  const [perfilGerado, setPerfilGerado] = useState(null);
  const [gerandoPerfil, setGerandoPerfil] = useState(false);
  const [erroGemini, setErroGemini] = useState('');

  // Estados da Vitrine (Etapa 3)
  const [vitrine, setVitrine] = useState([]);
  const [publicando, setPublicando] = useState(false);
  const [publicado, setPublicado] = useState(false);

  const carregarVitrine = async () => {
    if (demo) return;
    try {
      const res = await fetch(api + '/api/vitrine');
      if (res.ok) {
        const data = await res.json();
        setVitrine(data);
      }
    } catch (err) {
      console.error('Erro ao carregar vitrine:', err);
    }
  };

  useEffect(() => {
    carregarVitrine();
  }, []);

  useEffect(() => {
    const termo = pokemonBusca.trim().toLowerCase();

    if (!termo) {
      setPokemonDados(null);
      setErroPokemon('');
      return;
    }

    const timer = setTimeout(async () => {
      setCarregandoPokemon(true);
      setErroPokemon('');

      try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${termo}`);
        if (!response.ok) throw new Error('Pokémon não encontrado');

        const data = await response.json();
        setPokemonDados({
          id: data.id,
          nome: data.name,
          imagem:
            data.sprites?.other?.['official-artwork']?.front_default ||
            data.sprites?.front_default,
          tipos: data.types.map((t) => t.type.name),
          habilidades: data.abilities.map((a) => a.ability.name)
        });
      } catch (err) {
        setPokemonDados(null);
        setErroPokemon(`Não encontramos "${pokemonBusca}" na Pokédex. Tente outro nome ou número!`);
      } finally {
        setCarregandoPokemon(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [pokemonBusca]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nomeLimpo = nome.trim();
    if (!pokemonDados || !nomeLimpo) return;

    if (demo) {
      const mascote = pokemonDados.nome[0].toUpperCase() + pokemonDados.nome.slice(1);
      setPublicado(false);
      setPerfilGerado({
        id: crypto.randomUUID(), nomeParticipante: nomeLimpo, area, pokemon: pokemonDados,
        tituloDev: area + ' • Equipe ' + mascote,
        bio: 'Minha área é ' + area + '. Para o próximo hackathon, escolhi ' + mascote +
          ' e sua habilidade ' + pokemonDados.habilidades[0] + ' para o meu time.',
        stackRecomendada: stacks[area],
        fraseNetworking: 'Que projeto de ' + area + ' você criaria com os poderes de ' + mascote + '?'
      });
      return;
    }
    setGerandoPerfil(true);
    setErroGemini('');
    setPerfilGerado(null);
    setPublicado(false);

    try {
      const response = await fetch(api + '/api/gerar-perfil', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nomeLimpo,
          area,
          pokemon: pokemonDados
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao gerar perfil');
      }

      setPerfilGerado({
        ...data,
        nomeParticipante: nomeLimpo,
        area,
        pokemon: pokemonDados
      });
    } catch (err) {
      setErroGemini(err.message);
    } finally {
      setGerandoPerfil(false);
    }
  };

  const handlePublicarVitrine = async () => {
    if (!perfilGerado || publicado) return;

    if (demo) {
      setVitrine(lista => [perfilGerado, ...lista]);
      setPublicado(true);
      return;
    }
    setPublicando(true);
    try {
      const response = await fetch(api + '/api/vitrine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(perfilGerado)
      });

      if (response.ok) {
        setPublicado(true);
        await carregarVitrine();
      }
    } catch (err) {
      console.error('Erro ao publicar na vitrine:', err);
    } finally {
      setPublicando(false);
    }
  };

  return (
    <main className="container">
      <header className="header">
        <span className="badge">
          <span className="dot-group">
            <span className="dot blue"></span>
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </span>
          DevFest Recife 2026 • Hands-on IA
        </span>
        <h1>Vitrine Dev</h1>
        <p>
          {demo ? 'Demo com PokéAPI • Crachás gerados sem IA. O mural fica nesta aba até recarregar a página.' : <>Formulário inteligente com <strong>React</strong>, <strong>PokéAPI</strong> e{' '}
          <strong>Gemini</strong></>}
        </p>
      </header>

      <section className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nome">Seu Nome</label>
            <input
              id="nome"
              type="text"
              placeholder="Ex: Shirleide Silva"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="area">Área de Atuação / Interesse</label>
            <select id="area" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Full Stack">Full Stack</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
              <option value="Dados & IA">Dados & IA</option>
              <option value="Mobile">Mobile</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="pokemon">Escolha seu Pokémon Mascote (nome ou número)</label>
            <input
              id="pokemon"
              type="text"
              placeholder="Ex: pikachu, gengar, charizard, 25..."
              value={pokemonBusca}
              onChange={(e) => setPokemonBusca(e.target.value)}
              required
            />
            <div className="quick-picks">
              {SUGESTOES_POKEMON.map((sugestao) => (
                <button
                  key={sugestao}
                  type="button"
                  className="chip-btn"
                  onClick={() => setPokemonBusca(sugestao)}
                >
                  {sugestao}
                </button>
              ))}
            </div>
          </div>

          {carregandoPokemon && (
            <div className="status-msg status-loading">🔍 Consultando Pokédex...</div>
          )}

          {erroPokemon && <div className="status-msg status-error">{erroPokemon}</div>}

          {pokemonDados && !carregandoPokemon && (
            <div className="pokemon-preview">
              <img src={pokemonDados.imagem} alt={pokemonDados.nome} />
              <div className="pokemon-info">
                <h3>
                  #{pokemonDados.id} {pokemonDados.nome}
                </h3>
                <div className="pokemon-meta">
                  {pokemonDados.tipos.map((tipo) => (
                    <span key={tipo} className="pill pill-type">
                      Tipo: {tipo}
                    </span>
                  ))}
                  {pokemonDados.habilidades.map((hab) => (
                    <span key={hab} className="pill pill-ability">
                      Skill: {hab}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!pokemonDados || !nome.trim() || carregandoPokemon || gerandoPerfil}
          >
            {gerandoPerfil ? '✨ Gemini criando seu perfil...' : 'Gerar Perfil Dev'}
          </button>
        </form>
      </section>

      {erroGemini && <div className="status-msg status-error">{erroGemini}</div>}

      {perfilGerado && (
        <div style={{ marginBottom: '2rem' }}>
          <ProfileCard
            perfil={perfilGerado}
            onPublicar={handlePublicarVitrine}
            jaPublicado={publicado}
            publicando={publicando}
          />
        </div>
      )}

      <VitrineGrid perfis={vitrine} demo={demo} />
    </main>
  );
}