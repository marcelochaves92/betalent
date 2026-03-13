import { test } from '@japa/runner'
import { gateway1Adapter } from '#services/gateways/gateway1_adapter'

test.group('Gateway1Adapter (unit)', () => {
  test('createTransaction retorna success quando resposta é 200', async ({ assert }) => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
      if (url.includes('/login')) {
        return new Response(JSON.stringify({ token: 'fake-bearer-token' }), { status: 200 })
      }
      if (url.includes('/transactions') && init?.method === 'POST') {
        return new Response(JSON.stringify({ id: 'ext-123' }), { status: 200 })
      }
      return new Response('Not Found', { status: 404 })
    }

    try {
      const result = await gateway1Adapter.createTransaction({
        amount: 1000,
        name: 'Test',
        email: 'test@test.com',
        cardNumber: '5569000000006063',
        cvv: '010',
      })
      assert.isTrue(result.success)
      assert.equal(result.externalId, 'ext-123')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  test('createTransaction retorna failure quando API retorna erro', async ({ assert }) => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = async (input: string | URL | Request) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
      if (url.includes('/login')) {
        return new Response(JSON.stringify({ token: 'fake-bearer' }), { status: 200 })
      }
      return new Response(JSON.stringify({ error: 'Card invalid' }), { status: 400 })
    }

    try {
      const result = await gateway1Adapter.createTransaction({
        amount: 1000,
        name: 'Test',
        email: 'test@test.com',
        cardNumber: '5569000000006063',
        cvv: '100',
      })
      assert.isFalse(result.success)
      assert.isDefined(result.error)
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
