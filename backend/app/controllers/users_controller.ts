import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import UserTransformer from '#transformers/user_transformer'
import { createUserValidator, updateUserValidator } from '#validators/user'

export default class UsersController {
  async index({ response }: HttpContext) {
    const users = await User.query().orderBy('id', 'asc')
    return response.ok({
      data: users.map((u) => UserTransformer.transform(u)),
    })
  }

  async show({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    return response.ok({ data: UserTransformer.transform(user) })
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createUserValidator)
    const user = await User.create(payload)
    return response.created({ data: UserTransformer.transform(user) })
  }

  async update({ params, request, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    const payload = await request.validateUsing(updateUserValidator)
    const updateData: Record<string, unknown> = {}
    if (payload.fullName !== undefined) updateData.fullName = payload.fullName
    if (payload.email !== undefined) updateData.email = payload.email
    if (payload.password !== undefined) updateData.password = payload.password
    if (payload.role !== undefined) updateData.role = payload.role
    user.merge(updateData)
    await user.save()
    return response.ok({ data: UserTransformer.transform(user) })
  }

  async destroy({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    await user.delete()
    return response.noContent()
  }
}
