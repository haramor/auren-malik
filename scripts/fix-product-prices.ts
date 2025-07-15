import 'dotenv/config';
import { db } from '../src/lib/db'

async function main() {
  console.log('🔧 Fixing product prices...')
  
  // Get all products
  const products = await db.product.findMany({
    select: {
      id: true,
      title: true,
      basePrice: true,
      variants: true
    }
  })
  
  let fixedCount = 0
  
  for (const product of products) {
    const { id, title, basePrice, variants = [] } = product
    let needsUpdate = false
    const updates: any = {}
    
    // Fix base price if it has decimal places
    if (basePrice && basePrice % 1 !== 0) {
      const fixedPrice = Math.round(basePrice)
      console.log(`- ${title}: ${basePrice} → ${fixedPrice}`)
      updates.basePrice = fixedPrice
      needsUpdate = true
    }
    
    // Fix variant prices if they have decimal places
    const variantsArray = Array.isArray(variants) ? variants as any[] : []
    const fixedVariants = variantsArray.map((variant: any) => {
      if (variant.price && variant.price % 1 !== 0) {
        const fixedPrice = Math.round(variant.price)
        console.log(`  - Variant ${variant.name}: ${variant.price} → ${fixedPrice}`)
        return { ...variant, price: fixedPrice }
      }
      return variant
    })
    
    if (fixedVariants.some((v: any, index: number) => v.price !== (variantsArray[index] as any)?.price)) {
      updates.variants = fixedVariants
      needsUpdate = true
    }
    
    // Update the product if needed
    if (needsUpdate) {
      await db.product.update({
        where: { id },
        data: updates
      })
      fixedCount++
    }
  }
  
  console.log(`\n✅ Fixed ${fixedCount} products`)
}

main().catch(console.error) 