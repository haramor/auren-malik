import 'dotenv/config';
import { serverSanityClient } from '../src/lib/sanity'

async function main() {
  console.log('🔧 Fixing product prices...')
  
  // Get all products
  const products = await serverSanityClient.fetch(`*[_type == "product"]{_id, title, basePrice, variants[]{_key, name, price}}`)
  
  let fixedCount = 0
  
  for (const product of products) {
    const { _id, title, basePrice, variants = [] } = product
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
    const fixedVariants = variants.map((variant: any) => {
      if (variant.price && variant.price % 1 !== 0) {
        const fixedPrice = Math.round(variant.price)
        console.log(`  - Variant ${variant.name}: ${variant.price} → ${fixedPrice}`)
        return { ...variant, price: fixedPrice }
      }
      return variant
    })
    
    if (fixedVariants.some((v: any) => v.price !== variants.find((orig: any) => orig._key === v._key)?.price)) {
      updates.variants = fixedVariants
      needsUpdate = true
    }
    
    // Update the product if needed
    if (needsUpdate) {
      await serverSanityClient
        .patch(_id)
        .set(updates)
        .commit()
      fixedCount++
    }
  }
  
  console.log(`\n✅ Fixed ${fixedCount} products`)
}

main().catch(console.error) 