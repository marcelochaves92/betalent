import type { HttpContext } from '@adonisjs/core/http'
import Product from '#models/product'
import { createProductValidator, updateProductValidator } from '#validators/product'

export default class ProductsController {
  async index({ response }: HttpContext) {
    const products = await Product.query().orderBy('id', 'asc')
    return response.ok({
      data: products.map((p) => ({ id: p.id, name: p.name, amount: p.amount })),
    })
  }

  async show({ params, response }: HttpContext) {
    const product = await Product.findOrFail(params.id)
    return response.ok({ data: { id: product.id, name: product.name, amount: product.amount } })
  }

  async store({ request, response }: HttpContext) {
    const { name, amount } = await request.validateUsing(createProductValidator)
    const product = await Product.create({ name, amount })
    return response.created({ data: { id: product.id, name: product.name, amount: product.amount } })
  }

  async update({ params, request, response }: HttpContext) {
    const product = await Product.findOrFail(params.id)
    const payload = await request.validateUsing(updateProductValidator)
    if (payload.name !== undefined) product.name = payload.name
    if (payload.amount !== undefined) product.amount = payload.amount
    await product.save()
    return response.ok({ data: { id: product.id, name: product.name, amount: product.amount } })
  }

  async destroy({ params, response }: HttpContext) {
    const product = await Product.findOrFail(params.id)
    await product.delete()
    return response.noContent()
  }
}
