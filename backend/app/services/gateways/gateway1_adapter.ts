import env from '#start/env'
import type { IGateway } from './gateway_interface.js'
import type { CreateTransactionPayload, CreateTransactionResult, RefundResult } from './types.js'

const BASE_URL = () => env.get('GATEWAY_1_URL') ?? 'http://localhost:3001'
const EMAIL = () => env.get('GATEWAY_1_EMAIL') ?? 'dev@betalent.tech'
const TOKEN = () => env.get('GATEWAY_1_TOKEN') ?? 'FEC9BB078BF338F464F96B48089EB498'

let cachedBearerToken: string | null = null

async function getBearerToken(): Promise<string> {
  if (cachedBearerToken) return cachedBearerToken
  const res = await fetch(`${BASE_URL()}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL(), token: TOKEN() }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Gateway 1 login failed: ${res.status} ${text}`)
  }
  const data = (await res.json()) as { token?: string }
  cachedBearerToken = data.token ?? null
  if (!cachedBearerToken) throw new Error('Gateway 1 login did not return token')
  return cachedBearerToken
}

export const gateway1Adapter: IGateway = {
  async createTransaction(payload: CreateTransactionPayload): Promise<CreateTransactionResult> {
    try {
      const bearer = await getBearerToken()
      const res = await fetch(`${BASE_URL()}/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${bearer}`,
        },
        body: JSON.stringify({
          amount: payload.amount,
          name: payload.name,
          email: payload.email,
          cardNumber: payload.cardNumber,
          cvv: payload.cvv,
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        return { success: false, error: `${res.status}: ${text}` }
      }
      const data = (await res.json()) as { id?: string }
      return { success: true, externalId: data.id ?? String(Date.now()) }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      }
    }
  },

  async refund(externalId: string): Promise<RefundResult> {
    try {
      const bearer = await getBearerToken()
      const res = await fetch(`${BASE_URL()}/transactions/${externalId}/charge_back`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${bearer}` },
      })
      if (!res.ok) {
        const text = await res.text()
        return { success: false, error: `${res.status}: ${text}` }
      }
      return { success: true }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      }
    }
  },
}
