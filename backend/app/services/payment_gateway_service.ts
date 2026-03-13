import Gateway from '#models/gateway'
import type { IGateway } from './gateways/gateway_interface.js'
import type { CreateTransactionPayload, CreateTransactionResult } from './gateways/types.js'
import { gateway1Adapter } from './gateways/gateway1_adapter.js'
import { gateway2Adapter } from './gateways/gateway2_adapter.js'

const adapterByGatewayName: Record<string, IGateway> = {
  'Gateway 1': gateway1Adapter,
  'Gateway 2': gateway2Adapter,
}

export interface ProcessPaymentResult {
  success: boolean
  gatewayId?: number
  externalId?: string
  error?: string
}

export async function processPayment(
  payload: CreateTransactionPayload
): Promise<ProcessPaymentResult> {
  const gateways = await Gateway.query().where('is_active', true).orderBy('priority', 'asc')

  for (const gw of gateways) {
    const adapter = adapterByGatewayName[gw.name]
    if (!adapter) continue

    const result: CreateTransactionResult = await adapter.createTransaction(payload)
    if (result.success && result.externalId) {
      return {
        success: true,
        gatewayId: gw.id,
        externalId: result.externalId,
      }
    }
  }

  return {
    success: false,
    error: 'Nenhum gateway disponível conseguiu processar o pagamento.',
  }
}

export async function processRefund(
  gatewayName: string,
  externalId: string
): Promise<{ success: boolean; error?: string }> {
  const adapter = adapterByGatewayName[gatewayName]
  if (!adapter) {
    return { success: false, error: `Gateway desconhecido: ${gatewayName}` }
  }
  return adapter.refund(externalId)
}
