"use client";

import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

import { BasaltBestSellersProps, BestSellersProduct } from "./types";

const BasaltBestSellers = ({
  products,
  title = "Best Sellers",
  className = "",
}: BasaltBestSellersProps) => (
  <section className={`py-20 bg-muted/30 ${className}`}>
    <h2 className="text-3xl font-light text-center mb-16 text-foreground">
      {title}
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
      {products.map((product) => (
        <div key={product.id}>
          <Card className="border-0 shadow-sm bg-background">
            <CardContent>
              <div className="aspect-square bg-muted/50 rounded-lg mb-4 overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.name}
                  width={400}
                  height={400}
                  className="w-full h-full object-cover"
                />
              </div>
            </CardContent>
          </Card>
          <div className="text-center flex justify-between mt-2 items-center space-y-2">
            <h3 className="font-medium text-foreground">{product.name}</h3>
            <p className="text-muted-foreground">{product.price}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default BasaltBestSellers;
