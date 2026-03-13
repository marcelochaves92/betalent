import type { HttpContext } from '@adonisjs/core/http'
import Transaction from '#models/transaction'
import Gateway from '#models/gateway'
import { processRefund } from '#services/payment_gateway_service'

export default class TransactionsController {
  async index({ response }: HttpContext) {
    const transactions = await Transaction.query()
      .preload('client')
      .preload('gateway')
      .preload('transactionProducts', (q) => q.preload('product'))
      .orderBy('id', 'desc')
    return response.ok({
      data: transactions.map((t) => ({
        id: t.id,
        clientId: t.clientId,
        client: t.client ? { id: t.client.id, name: t.client.name, email: t.client.email } : null,
        gatewayId: t.gatewayId,
        gatewayName: t.gateway?.name ?? null,
        externalId: t.externalId,
        status: t.status,
        amount: t.amount,
        cardLastNumbers: t.cardLastNumbers,
        items: t.transactionProducts.map((tp) => ({
          productId: tp.productId,
          productName: tp.product?.name,
          quantity: tp.quantity,
        })),
      })),
    })
  }

  async show({ params, response }: HttpContext) {
    const transaction = await Transaction.query()
      .where('id', params.id)
      .preload('client')
      .preload('gateway')
      .preload('transactionProducts', (q) => q.preload('product'))
      .firstOrFail()
    return response.ok({
      data: {
        id: transaction.id,
        clientId: transaction.clientId,
        client: transaction.client
          ? { id: transaction.client.id, name: transaction.client.name, email: transaction.client.email }
          : null,
        gatewayId: transaction.gatewayId,
        gatewayName: transaction.gateway?.name ?? null,
        externalId: transaction.externalId,
        status: transaction.status,
        amount: transaction.amount,
        cardLastNumbers: transaction.cardLastNumbers,
        items: transaction.transactionProducts.map((tp) => ({
          productId: tp.productId,
          productName: tp.product?.name,
          quantity: tp.quantity,
        })),
      },
    })
  }

  async refund({ params, response }: HttpContext) {
    const transaction = await Transaction.findOrFail(params.id)
    if (transaction.status === 'refunded') {
      return response.badRequest({ message: 'Transação já reembolsada' })
    }
    if (!transaction.externalId || !transaction.gatewayId) {
      return response.badRequest({ message: 'Transação sem gateway ou external_id' })
    }
    const gateway = await Gateway.findOrFail(transaction.gatewayId)
    const result = await processRefund(gateway.name, transaction.externalId)
    if (!result.success) {
      return response.badRequest({ message: result.error ?? 'Falha no reembolso no gateway' })
    }
    transaction.status = 'refunded'
    await transaction.save()
    return response.ok({ data: { id: transaction.id, status: transaction.status } })
  }
}
