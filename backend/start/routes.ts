import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

router.get('/', () => {
  return { hello: 'world' }
})

router.post('/api/v1/auth/signup', [controllers.NewAccount, 'store'])
router.post('/api/v1/auth/login', [controllers.AccessToken, 'store'])
router.post('/api/v1/purchases', [controllers.Purchases, 'store'])

router
  .group(() => {
    router.post('logout', [controllers.AccessToken, 'destroy'])
    router.get('/profile', [controllers.Profile, 'show'])

    router
      .patch('gateways/:id/activate', [controllers.Gateways, 'activate'])
      .use(middleware.role({ roles: ['ADMIN', 'USER'] }))
    router
      .patch('gateways/:id/deactivate', [controllers.Gateways, 'deactivate'])
      .use(middleware.role({ roles: ['ADMIN', 'USER'] }))
    router
      .patch('gateways/:id/priority', [controllers.Gateways, 'updatePriority'])
      .use(middleware.role({ roles: ['ADMIN', 'USER'] }))

    router
      .get('users', [controllers.Users, 'index'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER'] }))
    router
      .get('users/:id', [controllers.Users, 'show'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER'] }))
    router
      .post('users', [controllers.Users, 'store'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER'] }))
    router
      .patch('users/:id', [controllers.Users, 'update'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER'] }))
    router
      .delete('users/:id', [controllers.Users, 'destroy'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER'] }))

    router
      .get('products', [controllers.Products, 'index'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE'] }))
    router
      .get('products/:id', [controllers.Products, 'show'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE'] }))
    router
      .post('products', [controllers.Products, 'store'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE'] }))
    router
      .patch('products/:id', [controllers.Products, 'update'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE'] }))
    router
      .delete('products/:id', [controllers.Products, 'destroy'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE'] }))

    router
      .get('clients', [controllers.Clients, 'index'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE', 'USER'] }))
    router
      .get('clients/:id', [controllers.Clients, 'show'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE', 'USER'] }))
    router
      .get('transactions', [controllers.Transactions, 'index'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE', 'USER'] }))
    router
      .get('transactions/:id', [controllers.Transactions, 'show'])
      .use(middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE', 'USER'] }))

    router
      .post('transactions/:id/refund', [controllers.Transactions, 'refund'])
      .use(middleware.role({ roles: ['ADMIN', 'FINANCE'] }))
  })
  .prefix('/api/v1')
  .use(middleware.auth())
