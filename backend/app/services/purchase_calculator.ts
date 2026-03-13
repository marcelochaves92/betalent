import Product from '#models/product'

export interface PurchaseItem {
  productId: number
  quantity: number
}

export function sumPurchaseAmount(
  items: PurchaseItem[],
  productAmountById: Map<number, number>
): number {
  let total = 0
  for (const item of items) {
    const amount = productAmountById.get(item.productId)
    if (amount === undefined || item.quantity <= 0) {
      throw new Error(
        `Produto inválido ou quantidade inválida: productId=${item.productId}, quantity=${item.quantity}`
      )
    }
    total += amount * item.quantity
  }
  return total
}

export async function calculatePurchaseAmount(
  items: PurchaseItem[]
): Promise<{ amount: number; products: Map<number, { product: Product; quantity: number }> }> {
  const productIds = [...new Set(items.map((i) => i.productId))]
  const products = await Product.query().whereIn('id', productIds)
  const productMap = new Map(products.map((p) => [p.id, p]))

  const amountById = new Map(products.map((p) => [p.id, p.amount]))
  const amount = sumPurchaseAmount(items, amountById)

  const byProduct = new Map<number, { product: Product; quantity: number }>()
  for (const item of items) {
    const product = productMap.get(item.productId)
    if (product && item.quantity > 0) {
      byProduct.set(product.id, { product, quantity: item.quantity })
    }
  }

  return { amount, products: byProduct }
}
