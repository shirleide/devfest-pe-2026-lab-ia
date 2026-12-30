import { useState, useEffect } from 'react';
import ProfileCard from './components/ProfileCard';
import VitrineGrid from './components/VitrineGrid';

import { grupos, stacks } from './areas';
import { consultar, temServidor } from './api';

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

  const [modo, setModo] = useState(temServidor ? 'verificando' : 'sem-url');
  const demo = modo !== 'gemini';
  const [origem, setOrigem] = useState('');

  const carregarVitrine = async () => {
    const lista = await consultar('vitrine');
    if (Array.isArray(lista)) setVitrine(lista);
  };

  useEffect(() => {
    if (!temServidor) return;
    let ativo = true;
    consultar('health').then(info => {
      if (!ativo) return;
      if (!info.geminiConfigurado) return setModo('sem-chave');
      setModo('gemini');
      carregarVitrine().catch(() => setErroGemini('Mural indisponível no momento.'));
    }).catch(() => { if (ativo) setModo('offline'); });
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    const termo = pokemonBusca.trim().toLowerCase();

    setPokemonDados(null);
    setCarregandoPokemon(false);
    if (!termo) {
      setPokemonDados(null);
      setErroPokemon('');
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setCarregandoPokemon(true);
      setErroPokemon('');

      try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(termo)}`, { signal: controller.signal });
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
        if (controller.signal.aborted) return;
        setPokemonDados(null);
        setErroPokemon(`Não encontramos "${pokemonBusca}" na Pokédex. Tente outro nome ou número!`);
      } finally {
        if (!controller.signal.aborted) setCarregandoPokemon(false);
      }
    }, 500);

    return () => { controller.abort(); clearTimeout(timer); };
  }, [pokemonBusca]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nomeLimpo = nome.trim();
    if (!pokemonDados || !nomeLimpo) return;

    setErroGemini('');
    setPerfilGerado(null);
    setPublicado(false);
    const gerarLocal = () => {
      setOrigem('local');
      const mascote = pokemonDados.nome[0].toUpperCase() + pokemonDados.nome.slice(1);
      setPublicado(false);
      setPerfilGerado({
        id: crypto.randomUUID(), nomeParticipante: nomeLimpo, area, pokemon: pokemonDados,
        tituloDev: area + ' • Equipe ' + mascote,
        bio: 'Minha área é ' + area + '. Para o próximo hackathon, escolhi ' + mascote +
          ' e sua habilidade ' + (pokemonDados.habilidades[0] || 'especial') + ' para o meu time.',
        stackRecomendada: stacks[area],
        fraseNetworking: 'Que projeto de ' + area + ' você criaria com os poderes de ' + mascote + '?'
      });
    };

    if (e.nativeEvent.submitter?.value === 'local') return gerarLocal();
    if (!temServidor) {
      setErroGemini('O servidor do Gemini ainda não está conectado a esta demonstração.');
      return;
    }
    setGerandoPerfil(true);
    try {
      const data = await consultar('gerar-perfil', { area, pokemon: pokemonDados });
      if (!Array.isArray(data.stackRecomendada) || !data.tituloDev) throw new Error();
      if (demo) {
        setModo('gemini');
        setVitrine([]);
        carregarVitrine().catch(() => setErroGemini('Mural indisponível no momento.'));
      }
      setOrigem('gemini');
      setPerfilGerado({ ...data, nomeParticipante: nomeLimpo, area, pokemon: pokemonDados });
    } catch {
      setErroGemini('O Gemini não conseguiu gerar o crachá. Tente novamente ou escolha a prévia sem IA.');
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
      await consultar('vitrine', perfilGerado);
      setPublicado(true);
      await carregarVitrine();
    } catch {
      setErroGemini('Falha na comunicação com o mural. Atualize para conferir a publicação.');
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
          Formulário inteligente com <strong>React</strong>, <strong>PokéAPI</strong> e <strong>Gemini</strong>.
        </p>
        <p role="status">
          {modo === 'verificando' ? 'Verificando conexão com o Gemini…' :
            modo === 'sem-url' ? 'Gemini indisponível nesta demonstração. A conexão com o servidor está pendente.' :
            modo === 'sem-chave' ? 'O servidor ainda não está configurado para usar o Gemini.' :
            modo === 'offline' ? 'Sem conexão com o Gemini. Tente novamente ao gerar o perfil.' :
            'Gemini • A IA recebe a área e o mascote. Seu nome só vai para o mural se você publicar.'}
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
              {Object.entries(grupos).map(([grupo, areas]) => (
                <optgroup key={grupo} label={grupo}>
                  {Object.keys(areas).map(item => <option key={item} value={item}>{item}</option>)}
                </optgroup>
              ))}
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
            disabled={!temServidor || modo === 'verificando' || publicando || !pokemonDados || !nome.trim() || carregandoPokemon || gerandoPerfil}
          >
            {gerandoPerfil ? '✨ Gemini criando seu perfil...' : 'Gerar perfil com Gemini'}
          </button>
          <button
            type="submit" value="local" className="btn-secondary"
            style={{ marginTop: '0.75rem' }}
            disabled={modo === 'verificando' || publicando || !pokemonDados || !nome.trim() || carregandoPokemon || gerandoPerfil}
          >
            Criar prévia sem IA
          </button>
        </form>
      </section>

      {erroGemini && <div className="status-msg status-error">{erroGemini}</div>}

      {perfilGerado && (
        <div style={{ marginBottom: '2rem' }}>
          <p role="status">{origem === 'gemini' ? 'Criado com Gemini' : 'Prévia sem IA • Visível apenas nesta aba'}</p>
          <ProfileCard
            perfil={perfilGerado}
            onPublicar={origem === 'local' && !demo ? undefined : handlePublicarVitrine}
            jaPublicado={publicado}
            publicando={publicando}
          />
        </div>
      )}

      <VitrineGrid perfis={vitrine} demo={demo} />
    </main>
  );
}