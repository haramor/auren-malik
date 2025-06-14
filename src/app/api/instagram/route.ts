// New API route to analyze Instagram profiles at onboarding
import { NextResponse } from 'next/server';
import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const GOOGLE_CX = process.env.GOOGLE_CSE_ID;

async function searchWeb(query: string): Promise<string[]> {
  try {
    const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
      params: {
        key: GOOGLE_API_KEY,
        cx: GOOGLE_CX,
        q: query,
        num: 5
      }
    });
    return response.data.items?.map((item: any) => item.link) || [];
  } catch (error) {
    console.warn('Web search failed:', error);
    return [];
  }
}

async function scrapePageContent(url: string): Promise<string> {
  try {
    const { data } = await axios.get(url, {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; BrandBuilder/1.0)'
      }
    });
    const textOnly = data.replace(/<[^>]+>/g, '');
    return textOnly.replace(/\s+/g, ' ').slice(0, 3000);
  } catch (_err) {
    console.warn(`Failed to scrape ${url}`);
    return '';
  }
}

async function generateVibeSummary(textDump: string, profileName: string): Promise<string> {
  try {
    let prompt;

    if (textDump.trim().length > 100) {
      prompt = `Analyze the vibe and brand personality of social media user '${profileName}' based on this public content. 
      Focus on their tone, themes, style, interests, and target audience. Be specific and actionable for brand building:

      ${textDump}`;
    } else {
      // Fallback when no content is found
      prompt = `Generate a brand vibe analysis for Instagram user '${profileName}'. 
      Since no specific content was found, provide a general framework for analyzing their potential brand based on the username and suggest what to look for in their content.
      Keep it encouraging and actionable.`;
    }

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Gemini analysis failed:', error);
    return `I couldn't analyze the specific content for @${profileName}, but I can help you build a brand based on your Instagram presence. Let's start by understanding your audience and the type of content you create!`;
  }
}

export async function POST(request: Request) {
  try {
    const { instagramUsername } = await request.json();

    if (!instagramUsername) {
      return NextResponse.json({ error: 'Missing instagramUsername' }, { status: 400 });
    }

    // Clean the username
    const cleanUsername = instagramUsername.replace('@', '').trim();

    if (!GOOGLE_API_KEY || !GOOGLE_CX) {
      // Fallback when Google API is not configured
      const fallbackSummary = `I see you want to connect your Instagram @${cleanUsername}! While I can't analyze your specific content right now, I can help you build a brand that resonates with your audience. Let's start by understanding your content style, target audience, and what makes your Instagram unique.`;

      return NextResponse.json({ vibeSummary: fallbackSummary });
    }

    const query = `"${cleanUsername}" site:substack.com OR site:tiktok.com OR site:youtube.com OR site:medium.com OR site:linkedin.com OR site:twitter.com`;
    const urls = await searchWeb(query);
    const contents = await Promise.all(urls.map(scrapePageContent));
    const combinedContent = contents.filter(Boolean).join('\n\n');

    const vibeSummary = await generateVibeSummary(combinedContent, cleanUsername);

    return NextResponse.json({ vibeSummary });
  } catch (error) {
    console.error('Instagram onboarding API error:', error);
    return NextResponse.json({
      error: 'Something went wrong analyzing your Instagram profile. Please try again or continue without Instagram analysis.'
    }, { status: 500 });
  }
}
