// Communicate with Ollama

export async function callOllama(messages, tools = []) {
  const response = await fetch(`${process.env.OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL,
      messages,
      tools,
      stream: false,
      think: false,
      keep_alive: "30m",
      options: {
        temperature: 0,
        num_predict: 150,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();

    throw new Error(`Ollama returned ${response.status}: ${error}`);
  }

  return await response.json();
}
