import 'dotenv/config';
import { serverSanityClient } from '../src/lib/sanity'

async function main() {
  const products = await serverSanityClient.fetch(`*[_type == "product"]{_id, title, basePrice, variants[]{name, price}}`)

  console.log('Product Price Scan:')
  for (const product of products) {
    const { _id, title, basePrice, variants = [] } = product
    let flag = ''
    if (basePrice > 100000) flag = '⚠️ POSSIBLY TOO HIGH!'
    console.log(`- ${title} (ID: ${_id}) | basePrice: ${basePrice} ${flag}`)
    if (variants.length > 0) {
      for (const v of variants) {
        let vflag = ''
        if (v.price > 100000) vflag = '⚠️ POSSIBLY TOO HIGH!'
        console.log(`    - Variant: ${v.name} | price: ${v.price} ${vflag}`)
      }
    }
  }
}

main().catch((err) => {
  console.error('Error scanning product prices:', err)
  process.exit(1)
}) 