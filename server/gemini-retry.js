export function geminiStatus(error) {
  // Versões antigas do SDK incluem o status apenas na mensagem.
  return Number(error.status || error.code || error.message?.match(/got status:\s*(\d{3})/)?.[1]);
}

export async function withGeminiRetry(operation, wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (![502, 503, 504].includes(geminiStatus(error)) || attempt >= 2) throw error;
      await wait(1000 * 2 ** attempt);
    }
  }
}
