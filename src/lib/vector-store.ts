// lib/vector-store.ts
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables if not already loaded
if (!process.env.GEMINI_API_KEY || !process.env.PINECONE_API_KEY) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const envPath = path.resolve(__dirname, '..', '..', '.env.local');
  dotenv.config({ path: envPath });
}

import { Pinecone } from '@pinecone-database/pinecone';
import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const PINECONE_API_KEY = process.env.PINECONE_API_KEY!;

if (!GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set');
}
if (!PINECONE_API_KEY) {
  throw new Error('PINECONE_API_KEY is not set');
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const embeddingModel = genAI.getGenerativeModel({ model: "gemini-embedding-exp-03-07" });

let pinecone: Pinecone | null = null;

async function getPineconeClient() {
  if (!pinecone) {
    pinecone = new Pinecone({
      apiKey: PINECONE_API_KEY,
    });
  }
  return pinecone;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const result = await embeddingModel.embedContent(text);
    return result.embedding.values;
  } catch (error) {
    console.error("Error generating Gemini embedding:", error);
    throw error;
  }
}

export async function getVectorStoreIndex(indexName: string) {
  const pineconeClient = await getPineconeClient();
  const indexList = await pineconeClient.listIndexes();

  if (!indexList.indexes || !indexList.indexes.some(i => i.name === indexName)) {
    // console.log(`Index '${indexName}' does not exist, creating it...`);
    await pineconeClient.createIndex({
      name: indexName,
      dimension: 3072,
      metric: 'cosine',
      spec: {
        serverless: { cloud: 'aws', region: 'us-east-1' }
      }
    });
    // console.log(`Index '${indexName}' created.`);
  }

  return pineconeClient.Index(indexName);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function upsertData(indexName: string, data: Array<{ id: string; text: string; metadata?: Record<string, any> }>) {
  const index = await getVectorStoreIndex(indexName);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vectors: Array<{ id: string; values: number[]; metadata: Record<string, any> }> = [];

  for (const item of data) {
    const embedding = await generateEmbedding(item.text);
    vectors.push({
      id: item.id,
      values: embedding,
      metadata: {
        text: item.text, // Store the original text in metadata
        keyword: item.metadata?.keyword || item.id, // Store the keyword
        ...item.metadata // Include any other metadata
      },
    });
  }

  await index.upsert(vectors);
  // console.log(`Upserted ${vectors.length} vectors to index '${indexName}'.`);
}

export async function queryVectorStore(indexName: string, queryText: string, topK: number = 1) {
  const index = await getVectorStoreIndex(indexName);
  const queryEmbedding = await generateEmbedding(queryText);

  const queryResponse = await index.query({
    vector: queryEmbedding,
    topK: topK,
    includeMetadata: true,
  });

  return queryResponse.matches;
}

