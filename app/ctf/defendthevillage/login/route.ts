import { NextResponse } from 'next/server'

export function GET() {
  return NextResponse.json({ error: 'Endpoint disabled' }, { status: 410 })
}
