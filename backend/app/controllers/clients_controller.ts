import type { HttpContext } from '@adonisjs/core/http'
import Client from '#models/client'

export default class ClientsController {
  async index({ response }: HttpContext) {
    const clients = await Client.query().orderBy('id', 'asc')
    return response.ok({
      data: clients.map((c) => ({ id: c.id, name: c.name, email: c.email })),
    })
  }

  async show({ params, response }: HttpContext) {
    const client = await Client.query()
      .where('id', params.id)
      .preload('transactions', (q) => q.preload('transactionProducts', (pq) => pq.preload('product')))
      .firstOrFail()
    return response.ok({
      data: {
        id: client.id,
        name: client.name,
        email: client.email,
        transactions: client.transactions.map((t) => ({
          id: t.id,
          status: t.status,
          amount: t.amount,
          cardLastNumbers: t.cardLastNumbers,
          externalId: t.externalId,
          items: t.transactionProducts.map((tp) => ({
            productId: tp.productId,
            productName: tp.product?.name,
            quantity: tp.quantity,
          })),
        })),
      },
    })
  }
}
