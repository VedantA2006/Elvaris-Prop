import axios from 'axios'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const clientId = '33744_wl7Qbw7QvSz5yFqLVblKWZBRtlk7p9S8aQyiNgvB7vL1xoAU9G'
const clientSecret = 'DPvKQG31qgBgISqZrCs9DhZBx0CU561DxqKCtKLiyhaXNnqlhV'

async function testCTraderCredentials() {
  console.log('Testing cTrader Credentials...')
  console.log('Client ID:', clientId)
  
  try {
    // Attempting to hit the Spotware Auth Endpoint to see if the client ID is recognized
    // Even if grant_type is missing, a valid client ID will throw a different error than an invalid one.
    const res = await axios.post('https://connect.spotware.com/oauth/v2/token', {
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret
    }, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    
    console.log('Response:', res.data)
  } catch (error: any) {
    if (error.response) {
      console.error('API Error Response:', error.response.status, error.response.data)
    } else {
      console.error('Network Error:', error.message)
    }
  }
}

testCTraderCredentials()
