import type { HttpContext } from '@adonisjs/core/http'
import Client from '#models/client'
import type Product from '#models/product'
import Transaction from '#models/transaction'
import TransactionProduct from '#models/transaction_product'
import { createPurchaseValidator } from '#validators/purchase'
import { calculatePurchaseAmount } from '#services/purchase_calculator'
import { processPayment } from '#services/payment_gateway_service'

export default class PurchasesController {
  async store({ request, response }: HttpContext) {
    const { client: clientData, card, items } = await request.validateUsing(createPurchaseValidator)

    let amount: number
    let products: Map<number, { product: Product; quantity: number }>
    try {
      const result = await calculatePurchaseAmount(
        items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      )
      amount = result.amount
      products = result.products
    } catch (err) {
      return response.badRequest({
        message: err instanceof Error ? err.message : 'Produto inválido ou não encontrado',
      })
    }

    let client = await Client.findBy('email', clientData.email)
    if (!client) {
      client = await Client.create({ name: clientData.name, email: clientData.email })
    }

    const paymentResult = await processPayment({
      amount,
      name: client.name,
      email: client.email,
      cardNumber: card.number,
      cvv: card.cvv,
    })

    if (!paymentResult.success) {
      return response.badRequest({
        message: paymentResult.error ?? 'Falha ao processar pagamento',
      })
    }

    const transaction = await Transaction.create({
      clientId: client.id,
      gatewayId: paymentResult.gatewayId ?? null,
      externalId: paymentResult.externalId ?? null,
      status: 'completed',
      amount,
      cardLastNumbers: card.number.slice(-4),
    })

    for (const [productId, { quantity }] of products) {
      await TransactionProduct.create({
        transactionId: transaction.id,
        productId: Number(productId),
        quantity,
      })
    }

    await transaction.load('client')
    await transaction.load('gateway')
    await transaction.load('transactionProducts', (q) => q.preload('product'))

    return response.created({
      data: {
        id: transaction.id,
        status: transaction.status,
        amount: transaction.amount,
        cardLastNumbers: transaction.cardLastNumbers,
        externalId: transaction.externalId,
        client: { id: client.id, name: client.name, email: client.email },
        gatewayId: transaction.gatewayId,
        items: transaction.transactionProducts.map((tp) => ({
          productId: tp.productId,
          productName: tp.product?.name,
          quantity: tp.quantity,
        })),
      },
    })
  }
}
