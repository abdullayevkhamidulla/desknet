import { getUserByEmail } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Try to get user from database
    const user = await getUserByEmail(email)
    
    if (!user) {
      // Database not available or user not found
      // Client should fall back to localStorage
      return NextResponse.json({ 
        error: 'User not found in database', 
        useLocalStorage: true 
      }, { status: 404 })
    }

    // Return user without password hash
    const { password_hash, ...safeUser } = user
    
    return NextResponse.json({ user: safeUser })
  } catch (error: any) {
    console.error('[v0] Error fetching user:', error)
    // If it's a connection error, signal to use localStorage
    if (error?.message?.includes('Failed to fetch') || error?.message?.includes('DATABASE_NOT_CONFIGURED')) {
      return NextResponse.json({ 
        error: 'Database not available', 
        useLocalStorage: true 
      }, { status: 503 })
    }
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}
