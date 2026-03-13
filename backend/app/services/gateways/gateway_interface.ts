import type { CreateTransactionPayload, CreateTransactionResult, RefundResult } from './types.js'

export interface IGateway {
  createTransaction(payload: CreateTransactionPayload): Promise<CreateTransactionResult>

  refund(externalId: string): Promise<RefundResult>
}
