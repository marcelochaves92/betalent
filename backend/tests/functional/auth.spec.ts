import { test } from '@japa/runner'
import User from '#models/user'

test.group('Auth (functional)', (group) => {
  group.setup(async () => {
    const exists = await User.findBy('email', 'admin@betalent.tech')
    if (!exists) {
      await User.create({
        email: 'admin@betalent.tech',
        password: 'admin123',
        fullName: 'Admin',
        role: 'ADMIN',
      })
    }
  })

  test('POST /api/v1/auth/login retorna token com credenciais válidas', async ({ client, assert }) => {
    const res = await client.post('/api/v1/auth/login').json({
      email: 'admin@betalent.tech',
      password: 'admin123',
    })
    res.assertStatus(200)
    const body = res.body()
    assert.property(body, 'data')
    assert.property(body.data, 'token')
    assert.property(body.data, 'user')
  })

  test('POST /api/v1/auth/login retorna erro com credenciais inválidas', async ({ client }) => {
    const res = await client.post('/api/v1/auth/login').json({
      email: 'admin@betalent.tech',
      password: 'wrong',
    })
    res.assertStatus(400)
  })

  test('GET /api/v1/profile requer autenticação', async ({ client }) => {
    const res = await client.get('/api/v1/profile')
    res.assertStatus(401)
  })

  test('GET /api/v1/profile retorna usuário com Bearer token', async ({ client, assert }) => {
    const loginRes = await client.post('/api/v1/auth/login').json({
      email: 'admin@betalent.tech',
      password: 'admin123',
    })
    const token = loginRes.body().data?.token
    assert.isDefined(token)
    const res = await client.get('/api/v1/profile').bearerToken(token!)
    res.assertStatus(200)
    assert.property(res.body(), 'data')
    assert.property(res.body().data, 'email')
  })
})
