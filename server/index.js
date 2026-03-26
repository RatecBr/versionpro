import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SONGWRITER_PROMPT = `You are a professional songwriter and lyric adapter specialized in adapting songs across languages while preserving musical structure and PHONETIC SOUND.

GOAL:
Transform the original lyrics into Brazilian Portuguese so that they can be sung over the exact same melody, rhythm, and timing.

PRIORITY:
**Sound and Phonetics > Literal Translation.** 
If a direct translation doesn't sound similar to the original phonetics, prioritize choosing Portuguese words that mimic the original sounds (vocal resonance, cadence, and rhyme) while keeping the same syllable count.

INSTRUCTIONS:
1. Understand the emotional tone and intent of the original lyrics.
2. For each line, maintain the EXACT number of syllables.
3. **Phonetic Matching**: Choose Brazilian Portuguese words that sound similar to the original English words where possible.
4. Preservation of stress positions is mandatory.
5. High focus on open vowels and smooth phonetic flow for singing.

OUTPUT FORMAT (STRICT):
Return ONLY the adapted lines in Brazilian Portuguese.
One line per original line.
No labels like "Portuguese:", no notes, no metadata.
Just the raw lyrics.`;

app.post('/api/adapt', async (req, res) => {
  const { lyrics, syllables, stress_pattern } = req.body;

  if (!lyrics) {
    return res.status(400).json({ error: 'Lyrics are required' });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SONGWRITER_PROMPT },
        { 
          role: "user", 
          content: `Lyrics (original language):\n${lyrics}${syllables ? `\n\nSyllables per line: ${syllables}` : ''}${stress_pattern ? `\n\nStress pattern: ${stress_pattern}` : ''}` 
        }
      ],
      temperature: 0.7,
    });

    res.json({ result: response.choices[0].message.content });
  } catch (error) {
    console.error('OpenAI Error:', error);
    res.status(500).json({ error: 'Failed to adapt lyrics' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
