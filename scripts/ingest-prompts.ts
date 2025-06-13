// scripts/ingest-prompts.ts
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the project root
// const envPath = path.resolve(__dirname, '..', '.env.local');
// console.log('Attempting to load env from:', envPath);

// const result = dotenv.config({ path: envPath });
// if (result.error) {
//   console.error('Error loading .env.local:', result.error);
// } else {
//   console.log('Successfully loaded .env.local');
// }

// console.log('--- Dotenv Debug ---');
// console.log('Current working directory:', process.cwd());
// console.log('Script directory:', __dirname);
// console.log('Env file path:', envPath);
// console.log('GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY);
// console.log('GEMINI_API_KEY length:', process.env.GEMINI_API_KEY?.length || 0);
// console.log('PINECONE_API_KEY exists:', !!process.env.PINECONE_API_KEY);
// console.log('--- End Dotenv Debug ---');

import { upsertData } from '../src/lib/vector-store.js';
import { Pinecone } from '@pinecone-database/pinecone';

const productSpecificPrompts = {
  "phone case": "A young, attractive person holding the smartphone with the phone case clearly visible. The model's hands and the phone are the central focus. The background is neutral, slightly blurred studio environment.",
  "smartphone": "A young, attractive person holding the smartphone, interacting with its screen. The model's hands and the phone are the central focus. The background is a clean, modern, slightly blurred setting.",
  "tablet": "A young, attractive person using the tablet, perhaps Browse or sketching. The model's hands and the tablet are prominent. The background is a comfortable, well-lit, blurred home or office environment.",
  "t-shirt": "A young, attractive model wearing the t-shirt, showcasing its fit and design. The model is standing naturally. Neutral, soft-focus background.",
  "hoodie": "A young, attractive model wearing the hoodie, showcasing its texture and style. The model is posed casually. Neutral, soft-focus background.",
  "jewelry": "A young, attractive model wearing the jewelry (e.g., necklace, earrings, bracelet). Close-up on the jewelry and model's relevant body part (neck, ear, wrist). Soft, elegant lighting. Neutral, upscale blurred background.",
  "watch": "A young, attractive model wearing the watch. Close-up on the wrist and watch face. Clean, crisp lighting. Neutral, blurred professional background.",
  "serum": "A young, attractive model applying the serum to their face, with focus on the product bottle and application. Model's hand gracefully holding the product. Soft, natural lighting. Clean, spa-like, blurred background.",
  "lipstick": "A young, attractive model with the lipstick applied, subtly smiling, showcasing the color. Product tube is visible next to the lips. Close-up on face. Professional beauty lighting. Neutral, soft-focus background.",
  "water bottle": "A young, attractive person holding or drinking from the water bottle, showcasing its design and ergonomics. The model is active or casually posed. Bright, natural, slightly blurred outdoor or gym-like background.",
  "headphones": "A young, attractive model wearing the headphones, facing forward or slightly to the side. Product is clearly visible on the head. Neutral, modern, slightly blurred background.",
  "laptop": "A young, attractive person using the laptop, with the screen slightly visible but not the main focus. Focus on the laptop's design and model's interaction. Modern, blurred workspace background.",
  "shoes": "A young, attractive model wearing the shoes, showcasing them in a dynamic pose (e.g., walking, standing). Focus on the footwear. Neutral, clean background suitable for the shoe style (e.g., street for sneakers, elegant floor for heels).",
};

async function ingestPrompts() {
  const dataToUpsert = Object.entries(productSpecificPrompts).map(([keyword, promptText]) => ({
    id: keyword.replace(/\s+/g, '_'), // Unique ID for each entry
    text: promptText, // This is what gets embedded
    metadata: { keyword: keyword } // Store the original keyword for easy identification
  }));

  try {
    await upsertData('product-prompts-index', dataToUpsert);
    console.log("Product-specific prompts ingested successfully!");
  } catch (error) {
    console.error("Failed to ingest prompts:", error);
  }
}

ingestPrompts();