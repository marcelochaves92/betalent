import env from '#start/env'
import type { IGateway } from './gateway_interface.js'
import type { CreateTransactionPayload, CreateTransactionResult, RefundResult } from './types.js'

const BASE_URL = () => env.get('GATEWAY_2_URL') ?? 'http://localhost:3002'
const AUTH_TOKEN = () => env.get('GATEWAY_2_AUTH_TOKEN') ?? 'tk_f2198cc671b5289fa856'
const AUTH_SECRET = () => env.get('GATEWAY_2_AUTH_SECRET') ?? '3d15e8ed6131446ea7e3456728b1211f'

function headers(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'Gateway-Auth-Token': AUTH_TOKEN(),
    'Gateway-Auth-Secret': AUTH_SECRET(),
  }
}

export const gateway2Adapter: IGateway = {
  async createTransaction(payload: CreateTransactionPayload): Promise<CreateTransactionResult> {
    try {
      const res = await fetch(`${BASE_URL()}/transacoes`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          valor: payload.amount,
          nome: payload.name,
          email: payload.email,
          numeroCartao: payload.cardNumber,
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
      const res = await fetch(`${BASE_URL()}/transacoes/reembolso`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ id: externalId }),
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
