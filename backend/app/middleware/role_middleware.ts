import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

type UserRole = 'ADMIN' | 'MANAGER' | 'FINANCE' | 'USER'

export default class RoleMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: { roles: UserRole[] } = { roles: [] }) {
    const user = ctx.auth.user
    if (!user) {
      return ctx.response.unauthorized({ message: 'Não autenticado' })
    }

    const userRole = user.role as UserRole
    const allowedRoles = options.roles || []

    if (userRole === 'ADMIN') {
      return next()
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return ctx.response.forbidden({
        message: 'Sem permissão para esta ação',
      })
    }

    return next()
  }
}
