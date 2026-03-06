import { updateUser, getUserByEmail } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, email, ...profileData } = body
    
    console.log('[v0] Profile setup API called for userId:', userId, 'email:', email)

    // Map the incoming data structure to database schema
    const dbData: Record<string, any> = {
      profile_setup_complete: true,
    }
    
    // Only add fields that are provided
    if (profileData.specialization) dbData.specialization = profileData.specialization
    if (profileData.experience) dbData.experience = profileData.experience
    if (profileData.skills) {
      // Store skills as JSON string if array, or as-is if string
      dbData.skills = Array.isArray(profileData.skills) 
        ? JSON.stringify(profileData.skills) 
        : profileData.skills
    }
    if (profileData.hourlyRate) dbData.hourly_rate = profileData.hourlyRate
    if (profileData.halfDayRate) dbData.half_day_rate = profileData.halfDayRate
    if (profileData.fullDayRate) dbData.full_day_rate = profileData.fullDayRate
    if (profileData.languages) dbData.languages = JSON.stringify(profileData.languages)
    if (profileData.availability) dbData.availability = profileData.availability
    // Map cv to cv_file (correct database column name)
    if (profileData.cv) dbData.cv_file = profileData.cv
    // Map profilePicture to photo_file (correct database column name)
    if (profileData.profilePicture) dbData.photo_file = profileData.profilePicture
    if (profileData.dateOfBirth) dbData.date_of_birth = profileData.dateOfBirth

    // Try to find user by email if userId doesn't match database format
    let updatedUser = null
    
    if (userId) {
      updatedUser = await updateUser(userId, dbData)
    }
    
    // If update by ID failed and we have email, try finding by email
    if (!updatedUser && email) {
      const user = await getUserByEmail(email)
      console.log('[v0] Found user by email:', user?.id)
      if (user) {
        updatedUser = await updateUser(user.id, dbData)
        console.log('[v0] Update result:', updatedUser ? 'success' : 'failed')
      }
    }
    
    if (!updatedUser) {
      console.log('[v0] Profile update: Database update failed, client will use localStorage')
      // Database might not have this user, return success anyway
      // localStorage will handle it
      return Response.json({ 
        success: true, 
        message: 'Profile updated (localStorage only)',
        dbStored: false,
        useLocalStorage: true
      }, { status: 200 })
    }

    console.log('[v0] Profile successfully updated in database')
    return Response.json({ 
      success: true,
      user: updatedUser, 
      dbStored: true 
    }, { status: 200 })
  } catch (error: any) {
    console.error('[v0] Profile setup error:', error?.message || error)
    // Return success anyway - localStorage will handle it
    return Response.json({ 
      success: true, 
      message: 'Profile updated (localStorage only)',
      dbStored: false,
      useLocalStorage: true
    }, { status: 200 })
  }
}
