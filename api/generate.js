export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { type, prompt, brand, template, contactName, contactExtra } = req.body || {};
  if (!type) return res.status(400).json({ error: 'Missing type' });

  let systemPrompt, userPrompt, maxTokens;

  if (type === 'template') {
    if (!prompt) return res.status(400).json({ error: 'Missing prompt' });
    systemPrompt = 'You write WhatsApp marketing message templates for businesses. Always include {name} (recipient name placeholder) and {custom_line} (personalized sentence placeholder). Keep templates concise, warm, and under 60 words. Output only the template text — no quotes, no explanation, nothing else.';
    userPrompt = (brand ? 'Business: ' + brand + '.\n' : '') + 'Write a WhatsApp message template for: ' + prompt;
    maxTokens = 300;

  } else if (type === 'personalize') {
    if (!template || !contactName) return res.status(400).json({ error: 'Missing template or contactName' });
    systemPrompt = 'You write short personalized sentences for WhatsApp marketing messages. Output only the sentence — no quotes, no explanation, nothing else.';
    userPrompt = (brand ? 'Business: ' + brand + '.\n' : '') + 'Template: "' + template + '"\nContact name: ' + contactName + (contactExtra ? '\nExtra info: ' + contactExtra : '') + '\n\nWrite ONLY the value for {custom_line} — one short warm personalized sentence, max 15 words.';
    maxTokens = 100;

  } else {
    return res.status(400).json({ error: 'Invalid type' });
  }

  // Retry up to 3 times with exponential backoff for rate limit errors
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + process.env.GROQ_API_KEY
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          max_tokens: maxTokens,
          temperature: 0.7,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });

      const data = await response.json();

      // Rate limited — wait and retry
      if (response.status === 429) {
        const waitMs = (attempt + 1) * 3000; // 3s, 6s, 9s
        await new Promise(r => setTimeout(r, waitMs));
        lastError = data.error?.message || 'Rate limited';
        continue;
      }

      if (data.error) return res.status(502).json({ error: data.error.message });

      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) return res.status(502).json({ error: 'Empty response from AI' });

      return res.status(200).json({ result: text });

    } catch (err) {
      lastError = err.message;
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  return res.status(429).json({ error: 'Rate limit hit after retries. Please wait a moment and try again.' });
}
