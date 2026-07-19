export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error) {
    return NextResponse.json({ error: 'OAuth was denied or failed.' }, { status: 400 })
  }

  if (!code) {
    return NextResponse.json({ error: 'No authorization code provided.' }, { status: 400 })
  }

  try {
    const clientId = process.env.CTRADER_CLIENT_ID
    const clientSecret = process.env.CTRADER_CLIENT_SECRET
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/ctrader/callback`

    console.log('Exchanging auth code for access token...')

    const response = await axios.post('https://connect.spotware.com/oauth/v2/token', {
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri
    }, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    const { access_token, refresh_token } = response.data

    console.log('SUCCESS! Access Token Acquired:', access_token)

    return NextResponse.json({
      message: 'Successfully authenticated with cTrader!',
      access_token,
      refresh_token,
      note: 'In a real app, this token is saved to the TradingAccount database.'
    })
  } catch (err: any) {
    console.error('OAuth Exchange Error:', err.response?.data || err.message)
    return NextResponse.json({ error: 'Failed to exchange token' }, { status: 500 })
  }
}
