import dotenv from 'dotenv'
import path from 'path'
import crypto from 'crypto'
import axios from 'axios'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const apiKey = process.env.BYBIT_API_KEY!
const apiSecret = process.env.BYBIT_API_SECRET!
const BASE = process.env.BYBIT_BASE_URL || 'https://api.bybit.com'
const RECV_WINDOW = '5000'

function sign(secret: string, params: string): string {
  return crypto.createHmac('sha256', secret).update(params).digest('hex')
}

function buildHeaders(qs: string = '') {
  const timestamp = Date.now().toString()
  const toSign = timestamp + apiKey + RECV_WINDOW + qs
  const signature = sign(apiSecret, toSign)
  return {
    'X-BAPI-API-KEY': apiKey,
    'X-BAPI-SIGN': signature,
    'X-BAPI-SIGN-TYPE': '2',
    'X-BAPI-TIMESTAMP': timestamp,
    'X-BAPI-RECV-WINDOW': RECV_WINDOW,
    'Content-Type': 'application/json',
  }
}

function buildPostHeaders(bodyStr: string) {
  const timestamp = Date.now().toString()
  const toSign = timestamp + apiKey + RECV_WINDOW + bodyStr
  const signature = sign(apiSecret, toSign)
  return {
    'X-BAPI-API-KEY': apiKey,
    'X-BAPI-SIGN': signature,
    'X-BAPI-SIGN-TYPE': '2',
    'X-BAPI-TIMESTAMP': timestamp,
    'X-BAPI-RECV-WINDOW': RECV_WINDOW,
    'Content-Type': 'application/json',
  }
}

async function get(endpoint: string, params: Record<string, string | number> = {}) {
  const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&')
  const url = `${BASE}${endpoint}${qs ? '?' + qs : ''}`
  const res = await axios.get(url, { headers: buildHeaders(qs) })
  if (res.data.retCode !== 0) throw new Error(`[${res.data.retCode}] ${res.data.retMsg}`)
  return res.data.result
}

async function post(endpoint: string, body: Record<string, any> = {}) {
  const bodyStr = JSON.stringify(body)
  const res = await axios.post(`${BASE}${endpoint}`, bodyStr, { headers: buildPostHeaders(bodyStr) })
  if (res.data.retCode !== 0) throw new Error(`[${res.data.retCode}] ${res.data.retMsg}`)
  return res.data.result
}

async function main() {
  console.log('==============================================')
  console.log('  BYBIT INTEGRATION FULL DIAGNOSTIC TEST')
  console.log('==============================================')
  console.log(`API Key: ${apiKey?.slice(0, 8)}...`)
  console.log(`Initial Base URL: ${BASE}`)
  console.log('')
  let passed = 0
  let failed = 0
  
  let currentBase = BASE;

  // ── Test 1: API Key Info & Auto-Detect Network ───────────────
  process.stdout.write('Test 1: API Key validity on LIVE... ')
  try {
    const info = await get('/v5/user/query-api')
    console.log(`✅ PASS — UID: ${info.uid}, Type: ${info.apiName || 'Master'}`)
    passed++
  } catch (e: any) {
    console.log(`❌ FAIL — ${e.message}`)
    console.log('\nLet me check if this is a DEMO or TESTNET key...')
    
    let found = false;
    const networks = ['https://api-demo.bybit.com', 'https://api-testnet.bybit.com']
    
    for (const net of networks) {
      process.stdout.write(`Trying ${net}... `)
      try {
        const qs = ''
        const url = `${net}/v5/user/query-api`
        const res = await axios.get(url, { headers: buildHeaders(qs) })
        if (res.data.retCode === 0) {
          console.log(`✅ SUCCESS!`)
          console.log(`\n⚠️  IMPORTANT: This is a ${net.includes('demo') ? 'DEMO' : 'TESTNET'} key!`)
          console.log(`To fix this, change BYBIT_BASE_URL=${net} in your .env.local file.`)
          console.log('I will continue the test using this correct URL.')
          currentBase = net;
          found = true;
          passed++;
          break;
        } else {
           console.log(`❌ FAIL`)
        }
      } catch (err) {
        console.log(`❌ FAIL`)
      }
    }
    
    if (!found) {
      console.log('')
      console.log('⛔ Cannot continue — Key failed on ALL Bybit networks (Live, Demo, Testnet).')
      console.log('   → Make sure you created the key correctly and selected "No IP Restriction".')
      failed++
      printSummary(passed, failed)
      process.exit(1)
    }
  }

  // ── Override BASE url for following tests ────────────────────
  const testGet = async (endpoint: string, params: Record<string, string | number> = {}) => {
    const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&')
    const url = `${currentBase}${endpoint}${qs ? '?' + qs : ''}`
    const res = await axios.get(url, { headers: buildHeaders(qs) })
    if (res.data.retCode !== 0) throw new Error(`[${res.data.retCode}] ${res.data.retMsg}`)
    return res.data.result
  }

  const testPost = async (endpoint: string, body: Record<string, any> = {}) => {
    const bodyStr = JSON.stringify(body)
    const res = await axios.post(`${currentBase}${endpoint}`, bodyStr, { headers: buildPostHeaders(bodyStr) })
    if (res.data.retCode !== 0) throw new Error(`[${res.data.retCode}] ${res.data.retMsg}`)
    return res.data.result
  }

  // ── Test 2: Account Wallet Balance ───────────────────────────
  process.stdout.write('Test 2: Wallet balance... ')
  try {
    const res = await testGet('/v5/account/wallet-balance', { accountType: 'UNIFIED' })
    const acc = res.list?.[0]
    const bal = parseFloat(acc?.totalWalletBalance || '0').toFixed(2)
    const equity = parseFloat(acc?.totalEquity || acc?.totalMarginBalance || '0').toFixed(2)
    console.log(`✅ PASS — Balance: $${bal}, Equity: $${equity}`)
    passed++
  } catch (e: any) {
    console.log(`⚠️  WARN — ${e.message} (may need Unified account)`)
    failed++
  }

  // ── Test 3: Create Demo Sub-Member ───────────────────────────
  process.stdout.write('Test 3: Create demo sub-member... ')
  let bybitUid = ''
  try {
    const res = await testPost('/v5/user/create-demo-member', {})
    bybitUid = res.uid || res.subMemberId || ''
    console.log(`✅ PASS — Demo UID: ${bybitUid}`)
    passed++
  } catch (e: any) {
    console.log(`❌ FAIL — ${e.message}`)
    console.log('   → API key needs Sub-account permissions (Create Sub Member)')
    failed++
  }

  // ── Test 4: Sub-member Wallet Balance (if UID found) ─────────
  if (bybitUid) {
    process.stdout.write(`Test 4: Sub-member wallet (UID ${bybitUid})... `)
    try {
      const res = await testGet('/v5/account/wallet-balance', {
        accountType: 'UNIFIED',
        memberId: bybitUid
      })
      const acc = res.list?.[0]
      const bal = parseFloat(acc?.totalWalletBalance || '0').toFixed(2)
      console.log(`✅ PASS — Sub-member balance: $${bal}`)
      passed++
    } catch (e: any) {
      console.log(`⚠️  WARN — ${e.message}`)
      failed++
    }
  } else {
    console.log('Test 4: Sub-member wallet... ⏭️  SKIPPED (no UID)')
  }

  // ── Test 5: Position list ────────────────────────────────────
  process.stdout.write('Test 5: Position list (master)... ')
  try {
    const res = await testGet('/v5/position/list', { category: 'linear', settleCoin: 'USDT' })
    console.log(`✅ PASS — ${(res.list || []).length} open positions`)
    passed++
  } catch (e: any) {
    console.log(`⚠️  WARN — ${e.message}`)
    failed++
  }

  // ── Test 6: Trade history ────────────────────────────────────
  process.stdout.write('Test 6: Trade history (master)... ')
  try {
    const res = await testGet('/v5/position/closed-pnl', { category: 'linear', limit: 10 })
    console.log(`✅ PASS — ${(res.list || []).length} closed trades found`)
    passed++
  } catch (e: any) {
    console.log(`⚠️  WARN — ${e.message}`)
    failed++
  }

  printSummary(passed, failed)
}

function printSummary(passed: number, failed: number) {
  console.log('')
  console.log('==============================================')
  console.log(`  RESULTS: ${passed} passed, ${failed} failed`)
  if (failed === 0) {
    console.log('  🎉 ALL TESTS PASSED! Integration is ready.')
    console.log('  → Restart your dev server to pick up env changes')
    console.log('  → Buy a challenge to trigger auto account creation')
  } else if (passed >= 3) {
    console.log('  ⚠️  Mostly working — some permissions may be missing.')
    console.log('  → Check Sub-account permissions on your Bybit API key')
  } else {
    console.log('  ❌ Integration needs fixing before going live.')
  }
  console.log('==============================================')
}

main()
