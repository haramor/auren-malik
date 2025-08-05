import Link from "next/link";
import Image from "next/image";

import { BasaltProductCardProps } from "../types";

const BasaltProductCard = ({
  id,
  name,
  price,
  image,
  href,
  isPreview = false,
  className = "",
}: BasaltProductCardProps) => {
  const productHref = href || `/product/${id}`;

  const ProductContent = () => (
    <div className={`product-card group cursor-pointer ${className}`}>
      <div className="aspect-square bg-neutral-50 mb-4 overflow-hidden rounded-lg">
        <Image
          src={image}
          alt={name}
          width={400}
          height={400}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-medium tracking-wide text-foreground">
          {name}
        </h3>
        <p className="text-sm text-muted-foreground">${price.toFixed(2)}</p>
      </div>
    </div>
  );

  if (isPreview) {
    return (
      <Link href={productHref}>
        <ProductContent />
      </Link>
    );
  }

  return <ProductContent />;
};

export default BasaltProductCard;
