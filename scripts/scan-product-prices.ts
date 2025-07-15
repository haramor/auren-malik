import { db } from '../src/lib/db'

async function main() {
  const products = await db.product.findMany({
    select: {
      id: true,
      title: true,
      basePrice: true,
      variants: true
    }
  })
  
  console.log('Products with decimal prices:')
  
  for (const product of products) {
    const { title, basePrice, variants = [] } = product
    let hasDecimalPrice = false
    
    // Check base price
    if (basePrice && basePrice % 1 !== 0) {
      console.log(`- ${title}: basePrice ${basePrice}`)
      hasDecimalPrice = true
    }
    
    // Check variant prices
    const variantsArray = Array.isArray(variants) ? variants as any[] : []
    for (const variant of variantsArray) {
      if (variant.price && variant.price % 1 !== 0) {
        console.log(`  - Variant ${variant.name}: ${variant.price}`)
        hasDecimalPrice = true
      }
    }
    
    if (hasDecimalPrice) {
      console.log()
    }
  }
}

main().catch(console.error) 