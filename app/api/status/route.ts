import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const geminiConfigured = Boolean(
      apiKey &&
        apiKey !== 'MY_GEMINI_API_KEY' &&
        apiKey !== 'your_gemini_api_key_here'
    );

    return NextResponse.json(
      {
        geminiConfigured,
        model: 'gemini-3.5-flash-lite',
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        geminiConfigured: false,
        model: 'gemini-3.5-flash-lite',
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}
