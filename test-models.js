import { GoogleGenAI } from '@google/genai';

const aiClient = new GoogleGenAI({ apiKey: 'AIzaSyDWAjcEoy4RPH2N8BgsDwhqcZ0OSr_BQPI' });

async function listModels() {
  try {
    const models = await aiClient.models.list();
    for await (const model of models) {
      console.log(model.name);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

listModels();
