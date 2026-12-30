const base = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const temServidor = import.meta.env.MODE !== 'pages' || /^https:\/\//.test(base);

export async function consultar(rota, dados) {
  const res = await fetch(base + '/api/' + rota, {
    signal: AbortSignal.timeout(rota === 'gerar-perfil' ? 30000 : 6000),
    ...(dados && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    })
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
