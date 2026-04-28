import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    secrets: {
      DATABASE_URL: !!process.env.DATABASE_URL,
      OPENAI_API_KEY: !!process.env.OPENAI_API_KEY,
    },
    publicVars: {
      NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || null,
      NEXT_PUBLIC_API_BASE: process.env.NEXT_PUBLIC_API_BASE || null,
    },
  });
}
