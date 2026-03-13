import { test } from '@japa/runner'
import User from '#models/user'

test.group('Roles (functional)', (group) => {
  group.setup(async () => {
    await User.updateOrCreate(
      { email: 'admin@betalent.tech' },
      { email: 'admin@betalent.tech', password: 'admin123', fullName: 'Admin', role: 'ADMIN' }
    )
    await User.updateOrCreate(
      { email: 'user@betalent.tech' },
      { email: 'user@betalent.tech', password: 'user123', fullName: 'User', role: 'USER' }
    )
  })

  test('USER pode listar clients com token', async ({ client }) => {
    const loginRes = await client.post('/api/v1/auth/login').json({
      email: 'user@betalent.tech',
      password: 'user123',
    })
    const token = loginRes.body().data?.token
    const res = await client.get('/api/v1/clients').bearerToken(token!)
    res.assertStatus(200)
  })

  test('USER recebe 403 ao criar usuário (rota ADMIN/MANAGER)', async ({ client }) => {
    const loginRes = await client.post('/api/v1/auth/login').json({
      email: 'user@betalent.tech',
      password: 'user123',
    })
    const token = loginRes.body().data?.token
    const res = await client
      .post('/api/v1/users')
      .bearerToken(token!)
      .json({
        email: 'new@test.com',
        password: 'password123',
        role: 'USER',
      })
    res.assertStatus(403)
  })

  test('ADMIN pode criar usuário', async ({ client, assert }) => {
    const loginRes = await client.post('/api/v1/auth/login').json({
      email: 'admin@betalent.tech',
      password: 'admin123',
    })
    const token = loginRes.body().data?.token
    const res = await client
      .post('/api/v1/users')
      .bearerToken(token!)
      .json({
        email: 'manager@betalent.tech',
        password: 'manager123',
        role: 'MANAGER',
      })
    res.assertStatus(201)
    assert.isTrue('data' in res.body() && res.body().data != null)
  })
})
