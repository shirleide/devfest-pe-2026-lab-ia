import ProfileCard from './ProfileCard';

export default function VitrineGrid({ perfis, demo }) {
  if (!perfis || perfis.length === 0) return null;

  return (
    <section className="vitrine-section">
      <div className="vitrine-header">
        <h2>🏆 Mural Vitrine Dev ({perfis.length})</h2>
        <p>{demo ? 'Crachás desta aba' : 'Participantes conectados no DevFest Recife 2026'}</p>
      </div>

      <div className="vitrine-grid">
        {perfis.map((item) => (
          <ProfileCard key={item.id} perfil={item} />
        ))}
      </div>
    </section>
  );
}