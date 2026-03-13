import { test } from '@japa/runner'
import { sumPurchaseAmount } from '#services/purchase_calculator'

test.group('PurchaseCalculator (unit)', () => {
  test('sumPurchaseAmount: calcula total com um item', ({ assert }) => {
    const items = [{ productId: 1, quantity: 2 }]
    const prices = new Map<number, number>([[1, 1000]])
    assert.equal(sumPurchaseAmount(items, prices), 2000)
  })

  test('sumPurchaseAmount: múltiplos produtos e quantidades', ({ assert }) => {
    const items = [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
    ]
    const prices = new Map<number, number>([
      [1, 1000],
      [2, 500],
    ])
    assert.equal(sumPurchaseAmount(items, prices), 2000 + 1500)
  })

  test('sumPurchaseAmount: lança se productId não existe no mapa', ({ assert }) => {
    const items = [{ productId: 99, quantity: 1 }]
    const prices = new Map<number, number>([[1, 1000]])
    assert.throws(
      () => sumPurchaseAmount(items, prices),
      /Produto inválido ou quantidade inválida/
    )
  })

  test('sumPurchaseAmount: lança se quantity <= 0', ({ assert }) => {
    const items = [{ productId: 1, quantity: 0 }]
    const prices = new Map<number, number>([[1, 1000]])
    assert.throws(
      () => sumPurchaseAmount(items, prices),
      /Produto inválido ou quantidade inválida/
    )
  })
})
