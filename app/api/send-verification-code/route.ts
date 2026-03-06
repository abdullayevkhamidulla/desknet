import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json()

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email and code are required' },
        { status: 400 }
      )
    }

    // For development: log the code to console
    console.log(`[v0] Verification code for ${email}: ${code}`)

    // In production, you would use an email service like:
    // - SendGrid
    // - Mailgun
    // - AWS SES
    // - Resend
    // - Nodemailer
    
    // For now, we'll simulate email sending by returning success
    // To make it work in production, add your email service integration here
    
    return NextResponse.json({ 
      success: true, 
      message: 'Verification code sent to email. For testing, check console logs or use code: ' + code 
    })
  } catch (error) {
    console.error('Error sending verification code:', error)
    return NextResponse.json(
      { error: 'Failed to send verification code' },
      { status: 500 }
    )
  }
}
