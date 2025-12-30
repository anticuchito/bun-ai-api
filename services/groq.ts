

import { Groq } from 'groq-sdk';
import type { AiService, ChatMessage } from '../types';


export const groqService: AiService = {
  name: 'Groq',
  async chat(messages: ChatMessage[]) {

    const groq = new Groq();
    const chatCompletion = await groq.chat.completions.create({
      messages,
      "model": "moonshotai/kimi-k2-instruct-0905",
      "temperature": 0.6,
      "max_completion_tokens": 4096,
      "top_p": 1,
      "stream": true,
      "stop": null
    });


    // this is a generator function (*) each response of the llm model return the chunk of text generated 
    return (async function* () {
      for await (const chunk of chatCompletion) {
        yield chunk.choices[0]?.delta?.content || '';
      }
    })();

  }

}



