export interface CreateTransactionPayload {
  amount: number
  name: string
  email: string
  cardNumber: string
  cvv: string
}

export interface CreateTransactionResult {
  success: boolean
  externalId?: string
  error?: string
}

export interface RefundResult {
  success: boolean
  error?: string
}
