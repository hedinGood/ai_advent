import 'dotenv/config';
import { Telegraf } from 'telegraf';

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
const YC_API_KEY = process.env.YC_API_KEY;
const FOLDER_ID = process.env.YC_FOLDER_ID;

const YC_COMPLETION_URL = 'https://llm.api.cloud.yandex.net/foundationModels/v1/completion';

async function yandexChat(prompt) {
  const body = {
    modelUri: `gpt://${FOLDER_ID}/yandexgpt/latest`,
    completionOptions: {
      stream: false,
      temperature: 0.3,
      maxTokens: 800
    },
    messages: [
      { role: 'system', text: 'Отвечай кратко и по делу.' },
      { role: 'user', text: prompt }
    ]
  };

  const res = await fetch(YC_COMPLETION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Api-Key ${YC_API_KEY}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Yandex API ${res.status}: ${t}`);
  }
  const data = await res.json();
  // Ответ приходит в data.result.alternatives[0].message.text
  return data.result?.alternatives?.[0]?.message?.text?.trim() ?? '(пустой ответ)';
}

function splitTelegram(text, size = 4096) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) chunks.push(text.slice(i, i + size));
  return chunks;
}

bot.start((ctx) => ctx.reply('Я на месте. Напиши вопрос — отвечу с помощью YandexGPT.'));
bot.on('text', async (ctx) => {
  try {
    await ctx.sendChatAction('typing');
    const answer = await yandexChat(ctx.message.text);
    for (const part of splitTelegram(answer)) {
      await ctx.reply(part, { reply_to_message_id: ctx.message.message_id });
    }
  } catch (e) {
    await ctx.reply(`Ошибка: ${e.message}`);
  }
});

bot.launch();
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
