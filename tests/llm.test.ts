// Fallback provider di lib/llm.ts. Jalankan: `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { simulateReadableStream } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import { startAnswer, type ChatProvider } from '../src/lib/llm';

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 2, text: 2, reasoning: 0 },
};

function replying(name: string, words: string[]): ChatProvider {
  return {
    name,
    model: new MockLanguageModelV4({
      doStream: async () => ({
        stream: simulateReadableStream({
          chunks: [
            { type: 'text-start', id: 't' },
            ...words.map((delta) => ({ type: 'text-delta' as const, id: 't', delta })),
            { type: 'text-end', id: 't' },
            { type: 'finish', finishReason: { unified: 'stop', raw: 'stop' }, usage },
          ],
        }),
      }),
    }),
  };
}

function failing(name: string): ChatProvider {
  return {
    name,
    model: new MockLanguageModelV4({
      doStream: async () => {
        throw new Error('429 quota exceeded');
      },
    }),
  };
}

/** Provider yang tidak pernah mengirim teks sampai dibatalkan. */
function hanging(name: string): ChatProvider {
  return {
    name,
    model: new MockLanguageModelV4({
      doStream: ({ abortSignal }) =>
        new Promise((_, reject) => abortSignal?.addEventListener('abort', () => reject(new Error('aborted')))),
    }),
  };
}

const input ={ system: 'test', messages: [{ role: 'user' as const, content: 'hi' }] };

async function collect(chunks: AsyncGenerator<string>) {
  let text = '';
  for await (const chunk of chunks) text += chunk;
  return text;
}

test('uses the first provider when it answers', async () => {
  const answer = await startAnswer([replying('gemini', ['Hello', ' there']), replying('groq', ['nope'])], input);
  assert.equal(answer.provider, 'gemini');
  assert.equal(await collect(answer.chunks), 'Hello there');
});

test('falls back to the next provider when the first fails before answering', async () => {
  const answer = await startAnswer([failing('gemini'), replying('groq', ['From', ' Groq'])], input);
  assert.equal(answer.provider, 'groq');
  assert.equal(await collect(answer.chunks), 'From Groq');
});

test('falls back when the first provider returns no text', async () => {
  const answer = await startAnswer([replying('gemini', []), replying('groq', ['Hi'])], input);
  assert.equal(answer.provider, 'groq');
});

test('falls back when the first provider hangs past the timeout', async () => {
  const answer = await startAnswer([hanging('gemini'), replying('groq', ['Hi'])], input, 50);
  assert.equal(answer.provider, 'groq');
  assert.equal(await collect(answer.chunks), 'Hi');
});

test('throws when every provider fails', async () => {
  await assert.rejects(startAnswer([failing('gemini'), failing('groq')], input), /429/);
});
