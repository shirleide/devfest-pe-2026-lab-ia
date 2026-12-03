import { useState } from 'react';

export default function ProfileCard({ perfil, onPublicar, jaPublicado = false, publicando = false }) {
  const [copiado, setCopiado] = useState(false);

  const handleCopiar = async () => {
    const texto = `🚀 ${perfil.nomeParticipante} — ${perfil.tituloDev} (${perfil.area})\nMascote: #${perfil.pokemon.id} ${perfil.pokemon.nome}\n💬 "${perfil.fraseNetworking}"\n#DevFestRecife2026`;
    await navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <article className="badge-card">
      <div className="badge-lanyard">
        <span>DEVFEST RECIFE 2026</span>
        <span className="badge-area-tag">{perfil.area}</span>
      </div>

      <div className="badge-header">
        <img
          src={perfil.pokemon.imagem}
          alt={perfil.pokemon.nome}
          className="badge-avatar"
        />
        <div>
          <h2 className="badge-name">{perfil.nomeParticipante}</h2>
          <p className="badge-role">{perfil.tituloDev}</p>
          <span className="badge-mascot">
            Mascote: #{perfil.pokemon.id} {perfil.pokemon.nome}
          </span>
        </div>
      </div>

      <p className="badge-bio">{perfil.bio}</p>

      <div className="pokemon-meta" style={{ margin: '1rem 0' }}>
        {perfil.stackRecomendada.map((tech) => (
          <span key={tech} className="pill pill-ability">
            {tech}
          </span>
        ))}
      </div>

      <div className="badge-icebreaker">
        <strong>💬 Quebra-gelo:</strong> “{perfil.fraseNetworking}”
      </div>

      <div className="badge-actions">
        <button type="button" className="btn-secondary" onClick={handleCopiar}>
          {copiado ? '✅ Copiado!' : '📋 Copiar Crachá'}
        </button>

        {onPublicar && (
          <button
            type="button"
            onClick={onPublicar}
            disabled={jaPublicado || publicando}
          >
            {jaPublicado
              ? '🌟 Publicado na Vitrine!'
              : publicando
                ? 'Publicando...'
                : '🚀 Publicar na Vitrine'}
          </button>
        )}
      </div>
    </article>
  );
}