import { deleteUser, getUserById } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Check if user exists in database
    const user = await getUserById(id)
    
    if (user) {
      return Response.json({
        exists: true,
        source: 'database',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
        },
      }, { status: 200 })
    }
    
    // If not in database, return exists: true anyway because user might be in localStorage
    // This prevents false "account deleted" messages for newly registered users
    console.log('[v0] User not found in database, but may exist in localStorage')
    return Response.json({ exists: true, source: 'localStorage-fallback' }, { status: 200 })
  } catch (error) {
    console.error('[v0] Error checking user:', error)
    // Return exists: true to prevent false deletion messages
    return Response.json({ exists: true, source: 'error-fallback' }, { status: 200 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Try to delete from database
    const user = await getUserById(id)
    if (user) {
      const success = await deleteUser(id)
      if (!success) {
        return Response.json({ error: 'Failed to delete engineer from database' }, { status: 500 })
      }
      return Response.json({ message: 'Engineer deleted successfully', source: 'database' }, { status: 200 })
    }
    
    // User not in database - still return success so client can clean up localStorage
    // This handles the case where user only exists in localStorage
    return Response.json({ message: 'Engineer deleted successfully', source: 'localStorage-only' }, { status: 200 })
  } catch (error) {
    console.error('[v0] Error deleting engineer:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
