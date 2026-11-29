// Communicate with Ollama

export async function callOllama(messages, tools = []) {
  const response = await fetch(`${process.env.OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL2,
      messages,
      tools,
      stream: false,
      think: false, //controls thinking mode for supported models
      keep_alive: "30m", //how long the model stays loaded in memory
      options: {
        temperature: 0, //Controls randomness during generation
        num_predict: 1024, //determines max num of tokens the AI can generate
        num_ctx: 8192, //Context window size avaiable to the model
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();

    throw new Error(`Ollama returned ${response.status}: ${error}`);
  }

  return await response.json();
}
