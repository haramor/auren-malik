// New API route to analyze Instagram profiles at onboarding
import { NextResponse } from 'next/server';
import axios from 'axios';

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;

async function analyzeInstagramProfile(username: string): Promise<string> {
  try {
    if (!PERPLEXITY_API_KEY) {
      throw new Error('Perplexity API key not configured');
    }

    // Validate API key format
    if (!PERPLEXITY_API_KEY.startsWith('pplx-')) {
      throw new Error('Invalid Perplexity API key format');
    }

    const prompt = `Search for and analyze the brand personality and content style of Instagram user @${username}. Look for their public content across social media platforms, websites, or any public mentions. Focus on and be ultra specific:

1. Their content themes and style
2. Target audience and engagement patterns  
3. Brand voice and personality
4. Visual aesthetics and content strategy
5. What makes them unique in their niche`;

    // Try with the primary model first
    let response;
    try {
      response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          model: 'sonar',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 1000,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
    } catch (_modelError) {
      // If the first model fails, try with a fallback model
      // const primaryErrMsg = modelError instanceof Error ? modelError.message : 'Unknown error';
      // console.log('Primary model failed, trying fallback model...', primaryErrMsg);
      try {
        response = await axios.post(
          'https://api.perplexity.ai/chat/completions',
          {
            model: 'sonar-pro',
            messages: [
              {
                role: 'user',
                content: prompt
              }
            ],
            max_tokens: 1000,
            temperature: 0.7
          },
          {
            headers: {
              'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
              'Content-Type': 'application/json'
            }
          }
        );
      } catch (fallbackError) {
        const fallbackErrMsg = fallbackError instanceof Error ? fallbackError.message : 'Unknown error';
        console.error('Fallback model also failed:', fallbackErrMsg);
        throw fallbackError;
      }
    }

    // console.log(response.data.choices[0].message.content);
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Perplexity analysis failed:', error);
    
    // Log more detailed error information
    if (axios.isAxiosError(error)) {
      console.error('Axios error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      });
    }
    
    return `I couldn't analyze specific content for @${username} right now, but I can help you build a brand based on your Instagram presence. Let's start by understanding your audience and the type of content you create!`;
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

    if (!PERPLEXITY_API_KEY) {
      // Fallback when Perplexity API is not configured
      const fallbackSummary = `I see you want to connect your Instagram @${cleanUsername}! While I can't analyze your specific content right now, I can help you build a brand that resonates with your audience. Let's start by understanding your content style, target audience, and what makes your Instagram unique.`;

      return NextResponse.json({ vibeSummary: fallbackSummary });
    }

    const vibeSummary = await analyzeInstagramProfile(cleanUsername);

    return NextResponse.json({ vibeSummary });
  } catch (error) {
    console.error('Instagram onboarding API error:', error);
    return NextResponse.json({
      error: 'Something went wrong analyzing your Instagram profile. Please try again or continue without Instagram analysis.'
    }, { status: 500 });
  }
}
