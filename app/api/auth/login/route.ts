import { getUserByEmail } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return Response.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Try to find user in database
    const user = await getUserByEmail(email.toLowerCase())
    
    if (!user) {
      // User not in database - let client-side localStorage handle it
      return Response.json(
        { error: 'User not found in database', checkLocalStorage: true },
        { status: 404 }
      )
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return Response.json(
        { error: 'Invalid password' },
        { status: 401 }
      )
    }

    // Return user data for client to store
    return Response.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        country: user.country,
        specialization: user.specialization,
        experience: user.experience,
        skills: user.skills,
        hourlyRate: user.hourly_rate,
        halfDayRate: user.half_day_rate,
        fullDayRate: user.full_day_rate,
        languages: user.languages,
        availability: user.availability,
        profileSetupComplete: user.profile_setup_complete,
        profilePicture: user.profile_picture,
      },
    })
  } catch (error: any) {
    console.error('[v0] Login error:', error)
    return Response.json(
      { error: 'Login failed', checkLocalStorage: true },
      { status: 500 }
    )
  }
}
