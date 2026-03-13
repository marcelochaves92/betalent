import vine from '@vinejs/vine'

const purchaseItemSchema = vine.object({
  productId: vine.number().positive(),
  quantity: vine.number().positive(),
})

export const createPurchaseValidator = vine.compile(
  vine.object({
    client: vine.object({
      name: vine.string().trim().minLength(1).maxLength(255),
      email: vine.string().email().maxLength(254),
    }),
    card: vine.object({
      number: vine.string().trim().minLength(16).maxLength(16),
      cvv: vine.string().trim().minLength(3).maxLength(4),
    }),
    items: vine.array(purchaseItemSchema).minLength(1),
  })
)
