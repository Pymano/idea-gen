const GigaChat = require('gigachat').default;
const { Agent } = require('node:https');

const httpsAgent = new Agent({
  rejectUnauthorized: false,
});

const client = new GigaChat({
  httpsAgent: httpsAgent,
  timeout: 30, 
});

exports.generateIdea = async (topic) => {
  try {
    const prompt = `Придумай креативную и подробную идею по теме: "${topic}". Опиши её суть, как она работает и какую пользу принесёт.`;

    console.log(`[GigaChat] Sending request for topic: ${topic}`);

    const response = await client.chat({
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,  
    });

    const generatedText = response.choices[0]?.message?.content || '';

    if (!generatedText) {
      throw new Error('Пустой ответ от GigaChat');
    }

    console.log(`[GigaChat] Successfully generated idea for topic: ${topic}`);

    return {
      title: `Идея по теме "${topic}"`,
      description: generatedText.trim(),
    };

  } catch (error) {
    console.error('[GigaChat API Error]:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });
    return {
      title: `Идея по теме "${topic}" (ошибка генерации)`,
      description: `Не удалось связаться с GigaChat. ${error.message || 'Попробуйте позже.'}`,
    };
  }
};
