import { groqService } from './services/groq.ts';
import { cerebrasService } from './services/cerebras.ts';
import type { AiService, ChatMessage } from './types.ts';



const services: AiService[] = [
  groqService,
  cerebrasService,
  //google gemini,
  //open Router
]

let currentServiceIndex = 0;
// round-robin load balancer
function getNextService() {
  const service = services[currentServiceIndex];
  currentServiceIndex = (currentServiceIndex + 1) % services.length;

  return service;
}
const server = Bun.serve({
  port: process.env.port ?? 3000,
  async fetch(req) {
    const { pathname } = new URL(req.url);

    if (req.method === 'POST' && pathname === '/chat') {
      const { messages } = await req.json() as { messages: ChatMessage[] };
      const service = getNextService();

      console.log(`using service: ${service?.name}`);

      const stream = await service?.chat(messages);
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        }
      })
    }


    return new Response('Not Found', { status: 404 });
  }

})

console.log(`Server is running on ${server.url}:${server.port}`)
