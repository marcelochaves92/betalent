import type { HttpContext } from '@adonisjs/core/http'
import Gateway from '#models/gateway'
import { updateGatewayPriorityValidator } from '#validators/gateway'

export default class GatewaysController {
  async activate({ params, response }: HttpContext) {
    const gateway = await Gateway.findOrFail(params.id)
    gateway.isActive = true
    await gateway.save()
    return response.ok({
      data: { id: gateway.id, name: gateway.name, isActive: gateway.isActive, priority: gateway.priority },
    })
  }

  async deactivate({ params, response }: HttpContext) {
    const gateway = await Gateway.findOrFail(params.id)
    gateway.isActive = false
    await gateway.save()
    return response.ok({
      data: { id: gateway.id, name: gateway.name, isActive: gateway.isActive, priority: gateway.priority },
    })
  }

  async updatePriority({ params, request, response }: HttpContext) {
    const gateway = await Gateway.findOrFail(params.id)
    const { priority } = await request.validateUsing(updateGatewayPriorityValidator)
    gateway.priority = priority
    await gateway.save()
    return response.ok({
      data: { id: gateway.id, name: gateway.name, isActive: gateway.isActive, priority: gateway.priority },
    })
  }
}
