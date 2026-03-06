import { getEngineers } from '@/lib/db'

export async function GET() {
  try {
    const engineers = await getEngineers()
    
    // Transform database field names to frontend format
    const transformedEngineers = engineers.map((eng: any) => {
      // Parse skills - handle both JSON string and array formats
      let parsedSkills = []
      if (eng.skills) {
        if (typeof eng.skills === 'string') {
          try {
            parsedSkills = JSON.parse(eng.skills)
          } catch {
            // If not valid JSON, split by comma
            parsedSkills = eng.skills.split(',').map((s: string) => s.trim())
          }
        } else if (Array.isArray(eng.skills)) {
          parsedSkills = eng.skills
        }
      }
      
      // Parse languages
      let parsedLanguages = []
      if (eng.languages) {
        if (typeof eng.languages === 'string') {
          try {
            parsedLanguages = JSON.parse(eng.languages)
          } catch {
            parsedLanguages = []
          }
        } else if (Array.isArray(eng.languages)) {
          parsedLanguages = eng.languages
        }
      }
      
      return {
        id: eng.id,
        email: eng.email,
        first_name: eng.first_name,
        last_name: eng.last_name,
        role: eng.role,
        country: eng.country,
        specialization: eng.specialization,
        experience: eng.experience,
        skills: parsedSkills,
        hourly_rate: eng.hourly_rate,
        half_day_rate: eng.half_day_rate,
        full_day_rate: eng.full_day_rate,
        languages: parsedLanguages,
        availability: eng.availability,
        // Use correct database column names
        cv_file: eng.cv_file,
        photo_file: eng.photo_file,
        date_of_birth: eng.date_of_birth,
        profile_setup_complete: eng.profile_setup_complete,
        created_at: eng.created_at,
        // Also include camelCase versions for compatibility
        firstName: eng.first_name,
        lastName: eng.last_name,
        hourlyRate: eng.hourly_rate,
        halfDayRate: eng.half_day_rate,
        fullDayRate: eng.full_day_rate,
        cv: eng.cv_file,
        cvFile: eng.cv_file,
        profilePicture: eng.photo_file,
        dateOfBirth: eng.date_of_birth,
        profileSetupComplete: eng.profile_setup_complete,
        createdAt: eng.created_at,
        title: eng.title,
        bio: eng.bio,
      }
    })
    
    return Response.json({ engineers: transformedEngineers }, { status: 200 })
  } catch (error) {
    console.error('[v0] Error fetching engineers:', error)
    return Response.json({ engineers: [] }, { status: 200 }) // Return empty array instead of error
  }
}
