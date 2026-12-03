import { useState } from 'react';

export default function App() {
  const [nome, setNome] = useState('');
  const [area, setArea] = useState('Full Stack');
  const [pokemonBusca, setPokemonBusca] = useState('pikachu');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Ambiente DevFest Recife 2026 pronto!\nParticipante: ${nome}\nPokémon: ${pokemonBusca}`);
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
          Formulário inteligente com <strong>React</strong>, <strong>PokéAPI</strong> e{' '}
          <strong>Gemini</strong>
        </p>
      </header>

      <section className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nome">Seu Nome</label>
            <input
              id="nome"
              type="text"
              placeholder="Ex: Ana Souza"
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
          </div>

          <button type="submit">Gerar Perfil Dev</button>
        </form>
      </section>
    </main>
  );
}