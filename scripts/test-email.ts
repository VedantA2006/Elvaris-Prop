import { Resend } from 'resend'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const resend = new Resend(process.env.RESEND_API_KEY)

async function testEmail() {
  console.log('Sending test email from:', process.env.RESEND_FROM_EMAIL)
  try {
    const result = await resend.emails.send({
      from: `Elvaris <${process.env.RESEND_FROM_EMAIL}>`,
      to: 'sameetpisal728@gmail.com',
      subject: 'Test Email',
      html: '<p>Testing Resend API</p>'
    })
    console.log('Result:', result)
  } catch (error) {
    console.error('Error:', error)
  }
}

testEmail()
