const NOWPAYMENTS_BASE_URL = process.env.NOWPAYMENTS_SANDBOX === 'true'
  ? 'https://api-sandbox.nowpayments.io/v1'
  : 'https://api.nowpayments.io/v1'

const API_KEY = process.env.NOWPAYMENTS_API_KEY!

async function nowpaymentsRequest(endpoint: string, method: string = 'GET', body?: object) {
  const res = await fetch(`${NOWPAYMENTS_BASE_URL}${endpoint}`, {
    method,
    headers: {
      'x-api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `NOWPayments API error: ${res.status}`)
  }

  return res.json()
}

export interface CreatePaymentOptions {
  priceAmount: number
  priceCurrency: string
  payCurrency?: string
  orderId: string
  orderDescription: string
  ipnCallbackUrl?: string
  successUrl?: string
  cancelUrl?: string
}

export interface NOWPaymentsPayment {
  payment_id: string
  payment_status: string
  pay_address: string
  price_amount: number
  price_currency: string
  pay_amount: number
  pay_currency: string
  order_id: string
  order_description: string
  purchase_id: string
  created_at: string
  invoice_url?: string
}

export async function createInvoice(options: CreatePaymentOptions): Promise<{ invoice_url: string; id: string }> {
  return nowpaymentsRequest('/invoice', 'POST', {
    price_amount: options.priceAmount,
    price_currency: options.priceCurrency || 'usd',
    order_id: options.orderId,
    order_description: options.orderDescription,
    ipn_callback_url: options.ipnCallbackUrl || `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/nowpayments`,
    success_url: options.successUrl || `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/challenges?payment=success`,
    cancel_url: options.cancelUrl || `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/challenges?payment=cancelled`,
  })
}

export async function getPaymentStatus(paymentId: string): Promise<NOWPaymentsPayment> {
  return nowpaymentsRequest(`/payment/${paymentId}`)
}

export async function getMinimumPaymentAmount(currency: string): Promise<{ min_amount: number; currency: string }> {
  return nowpaymentsRequest(`/min-amount?currency_from=${currency}&currency_to=${currency}`)
}

export async function getAvailableCurrencies(): Promise<{ currencies: string[] }> {
  return nowpaymentsRequest('/currencies')
}

export function verifyWebhookSignature(body: string, signature: string): boolean {
  const crypto = require('crypto')
  const secret = process.env.NOWPAYMENTS_IPN_SECRET!
  const hmac = crypto.createHmac('sha512', secret)
  hmac.update(body)
  const expectedSignature = hmac.digest('hex')
  return expectedSignature === signature
}

export const PAYMENT_STATUSES = {
  WAITING: 'waiting',
  CONFIRMING: 'confirming',
  CONFIRMED: 'confirmed',
  SENDING: 'sending',
  PARTIALLY_PAID: 'partially_paid',
  FINISHED: 'finished',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  EXPIRED: 'expired',
} as const

export type PaymentStatus = typeof PAYMENT_STATUSES[keyof typeof PAYMENT_STATUSES]
