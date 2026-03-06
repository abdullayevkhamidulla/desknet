import { NextRequest, NextResponse } from 'next/server'
import { recordProfileView, getProfileViewCount, getProfileViewsOverTime } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { profileId, viewerId } = await request.json()
    
    if (!profileId) {
      return NextResponse.json({ error: 'Profile ID required' }, { status: 400 })
    }

    // Get viewer IP for analytics (optional)
    const viewerIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'

    const success = await recordProfileView(profileId, viewerId, viewerIp)
    
    return NextResponse.json({ success })
  } catch (error) {
    console.error('[v0] Error recording profile view:', error)
    return NextResponse.json({ error: 'Failed to record view' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const profileId = searchParams.get('profileId')
    const days = parseInt(searchParams.get('days') || '30', 10)
    const detailed = searchParams.get('detailed') === 'true'

    if (!profileId) {
      return NextResponse.json({ error: 'Profile ID required' }, { status: 400 })
    }

    const count = await getProfileViewCount(profileId, days)
    
    if (detailed) {
      const viewsOverTime = await getProfileViewsOverTime(profileId, days)
      return NextResponse.json({ count, viewsOverTime })
    }

    return NextResponse.json({ count })
  } catch (error) {
    console.error('[v0] Error getting profile views:', error)
    return NextResponse.json({ error: 'Failed to get views' }, { status: 500 })
  }
}
