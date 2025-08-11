import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createSiteWithProduct, type SiteStructure } from '@/lib/site-generator';

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50) || 'my-design';
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      imageDataUrl,
      imageUrl,
      productTitle: productTitleInput,
      siteTitle: siteTitleInput,
      template: _templateInput,
      priceCents,
      category,
    }: {
      imageDataUrl?: string;
      imageUrl?: string;
      productTitle?: string;
      siteTitle?: string;
      template?: string;
      priceCents?: number;
      category?: string;
    } = await request.json();

    const productImageUrl = imageDataUrl || imageUrl;
    if (!productImageUrl) {
      return NextResponse.json({ error: 'Missing image data' }, { status: 400 });
    }

    const now = new Date();
    const defaultProductTitle = `Custom Design ${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const productTitle = (productTitleInput || defaultProductTitle).trim();
    const siteTitle = (siteTitleInput || `${productTitle} Store`).trim();
    // Force generic e-commerce template regardless of client input
    const template = 'ecomm';
    const basePrice = Number.isFinite(priceCents) ? Math.max(0, Number(priceCents)) : 2999;
    const productCategory = (category || 'other').trim();

    const subdomainBase = toSlug(siteTitle) || toSlug(productTitle) || 'my-design';

    const siteStructure: SiteStructure = {
      siteData: {
        subdomain: subdomainBase,
        title: siteTitle,
        description: `Welcome to ${siteTitle} — explore our latest custom creations.`,
        primaryColor: '#000000',
        secondaryColor: '#ffffff',
        template,
      },
      marketingContent: {
        heroHeadline: `Introducing ${productTitle}`,
        heroSubtext: 'Crafted with care. Designed to impress.',
      },
      productData: {
        title: productTitle,
        shortDescription: `Limited-run ${productCategory} featuring your custom design.`,
        description:
          `This ${productCategory} showcases a unique, high-quality print. Perfect for gifts or personal use.`,
        basePrice,
        category: productCategory,
        sku: undefined,
        seoTitle: `${productTitle} | ${siteTitle}`,
        seoDescription: `Discover ${productTitle} at ${siteTitle}. Premium quality and unique design.`,
        specifications: [
          { name: 'Material', value: 'Premium' },
          { name: 'Made for', value: 'Everyday use' },
        ],
        tags: ['custom', 'design', 'new'],
      },
    };

    const { site, product } = await createSiteWithProduct(
      session.user.id,
      siteStructure,
      productImageUrl
    );

    const responsePayload = {
      success: true,
      site: {
        id: site.id,
        title: site.title,
        subdomain: site.subdomain,
      },
      product: {
        id: product.id,
        title: product.title,
        slug: product.slug,
        price: product.basePrice,
      },
      urls: {
        siteUrl: `https://${site.subdomain}.auren.co`,
        productUrl: `https://${site.subdomain}.auren.co/products/${product.slug ?? ''}`,
        builderUrl: `/dashboard/sites/${site.id}/builder`,
        dashboardUrl: `/dashboard/sites/${site.id}`,
      },
      message: `Your ${site.title} website has been created!`,
    } as const;

    return NextResponse.json(responsePayload);
  } catch (error) {
    console.error('Error exporting product/site:', error);
    return NextResponse.json({ error: 'Failed to create site and product' }, { status: 500 });
  }
}


