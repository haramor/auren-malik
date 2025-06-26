import React from "react";
import Image from "next/image";

export const UseCasesSection = () => {
  const beautyProducts = [
    { title: "Skincare Serum", category: "Beauty", src: "/38e93204c4823fa6f37c9a701cf17de24ce6571b-min.png" },
    { title: "Daily Serum", category: "Beauty", src: "/5ef1eb93-2e3b-4568-80ce-8f9ae5b51e19-min.png" },
    { title: "Cleansing Oil", category: "Beauty", src: "/c33268ff015fffcd8bcf344f514ec7dc7dc8ec89-min.png" },
  ];

  const apparelProducts = [
    { title: "Logo Tee", category: "Apparel", src: "/82a6522fbc081048495287acc7850543af6e9db4-min.jpg" },
    { title: "Essentials Pack", category: "Apparel", src: "/Screenshot 2025-06-25 at 22.21.18-min.png" },
    { title: "Hang-tag Classic Tee", category: "Apparel", src: "/eccba1eb4c04bd756a83479f95c910ff6c836dc7-min.jpg" },
  ];

  const businessProducts = [
    { title: "Branded Tee", category: "Business", src: "/fea6cc2f-8d7a-4ddf-97ee-a97ad2045c9d-min.png" },
    { title: "Custom Hoodie", category: "Business", src: "/97f740ab-0c81-4f54-83fb-055d733c6147-min.png" },
    { title: "Branded Mug", category: "Business", src: "/c9c9e6a7-48e8-46d9-a7d4-d6cf07d6afc7-min.png" },
  ];

  const occasionProducts = [
    { title: "Event Banner", category: "Special", src: "/Screenshot 2025-06-25 at 11.57.27 PM-min.png", wide: true },
    { title: "Gift Item", category: "Special", src: "/eccba1eb4c04bd756a83479f95c910ff6c836dc7-min.jpg", wide: false },
  ];



  return (
    <div className="flex flex-col w-full max-w-[1100px] items-center justify-center gap-[82px] pt-0 pb-[180px] px-4 relative mx-auto">
      <div className="relative w-fit mt-[-1.00px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px] whitespace-nowrap">
        Use Cases
      </div>

      <div className="flex flex-col items-start gap-[17px] relative self-stretch w-full flex-[0_0_auto]">
        <div className="flex flex-col lg:flex-row items-start gap-[18px] relative self-stretch w-full flex-[0_0_auto]">
          {/* Beauty Brand Card - Smaller on left */}
          <div className="relative w-full lg:w-[481px] h-[334px] rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-cover bg-[50%_50%]" style={{
            // backgroundImage: "url('https://cdn.builder.io/api/v1/image/assets/TEMP/8c521e42e44279fa6c23f50cb9e979d61e1e067c')"
          }}>
            <div className="h-[596px] top-[22px] relative w-[832px] left-[-71px]">
              <div className="flex flex-wrap w-[596px] items-start gap-[17.35px] absolute top-0 left-[99px]">
                {/* Product Cards Grid */}
                {beautyProducts.map((product, index) => (
                  <div
                    key={index}
                    className="flex flex-col w-[150px] h-[187.1px] items-center justify-end gap-[10.85px] p-[10.85px] relative rounded-[13.02px] overflow-hidden"
                    style={{ opacity: index === 1 ? 1 : 0.1 }}
                  >
                    <Image
                      src={product.src}
                      alt={product.title}
                      fill
                      className="object-cover absolute inset-0"
                      sizes="150px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="flex flex-col w-[130px] items-start gap-[2.9px] relative z-10">
                      <div className="flex items-center gap-[11.6px] relative self-stretch w-full">
                        <div className="relative flex-1 font-medium text-white text-[10.8px] tracking-[-0.07px] leading-[14.5px] overflow-hidden text-ellipsis whitespace-nowrap">
                          {product.title}
                        </div>
                      </div>
                      <div className="relative self-stretch font-normal text-white text-[8.7px] tracking-[0] leading-[11.6px]">
                        {product.category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="absolute w-[832px] h-[172px] top-[163px] left-0 bg-[#f3f7fe] blur-lg" />

              <div className="absolute top-[187px] left-[99px] font-semibold text-gray-800 text-[19px] tracking-[-0.38px] leading-6 whitespace-nowrap">
                Beauty Brand
              </div>

              <p className="absolute w-[425px] top-[218px] left-[99px] font-normal text-[#1f293780] text-[17px] tracking-[-0.17px] leading-[23px]">
                Create your own beauty line with our expert R&D scientists
                at top US labs. Custom formulas. Clean ingredients. Built for
                you.
              </p>
            </div>
          </div>

          {/* Apparel Brands Card - Larger on right */}
          <div className="relative w-full lg:flex-1 h-[334px] rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-cover bg-[50%_50%]" style={{
            // backgroundImage: "url('https://cdn.builder.io/api/v1/image/assets/TEMP/f94eb94b7159e0caaf2ae00af76981998bf5bebb')"
          }}>
            <div className="h-[636px] top-4 relative w-[832px] left-[-71px]">
              <div className="inline-flex flex-col items-start gap-4 absolute top-0 left-[95px]">
                <div className="flex flex-wrap items-start gap-[17.35px] relative self-stretch w-full">
                  {apparelProducts.map((product, index) => (
                    <div
                      key={index}
                      className="flex flex-col w-[180px] h-[187.1px] items-center justify-end gap-[10.85px] p-[10.85px] relative rounded-[13.02px] overflow-hidden"
                      style={{ opacity: index === 1 ? 1 : 0.1 }}
                    >
                      <Image
                        src={product.src}
                        alt={product.title}
                        fill
                        className="object-cover absolute inset-0"
                        sizes="180px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      <div className="flex flex-col w-[160px] items-start gap-[2.9px] relative z-10">
                        <div className="flex items-center gap-[11.6px] relative self-stretch w-full">
                          <div className="relative flex-1 font-medium text-white text-[10.8px] tracking-[-0.07px] leading-[14.5px] overflow-hidden text-ellipsis whitespace-nowrap">
                            {product.title}
                          </div>
                        </div>
                        <div className="relative self-stretch font-normal text-white text-[8.7px] tracking-[0] leading-[11.6px]">
                          {product.category}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="absolute w-[832px] h-[172px] top-[169px] left-0 bg-[#f3f7fe] blur-lg" />

              <div className="absolute top-[193px] left-[99px] font-semibold text-gray-800 text-[19px] tracking-[-0.38px] leading-6 whitespace-nowrap">
                Apparel Brands
              </div>

              <p className="absolute w-[544px] top-56 left-[99px] font-normal text-[#1f293780] text-[17px] tracking-[-0.17px] leading-[23px]">
                All kinds of garments, made from scratch to match your vision.
                <br />
                Best quality. Best rates. Fully custom — cut, sewn, and ready to
                go.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-[24px] relative self-stretch w-full flex-[0_0_auto]">
          {/* Special Occasions Card - Larger on left */}
          <div className="relative w-full lg:flex-1 h-[334px] rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-cover bg-[50%_50%]" style={{
            backgroundColor: "#FFFFFF"
          }}>
            <div className="relative w-[832px] h-[374px] top-[25px] left-[-71px]">
              {/* Occasion products grid */}
              <div className="inline-flex flex-wrap items-start gap-[17.35px] absolute top-0 left-[95px]">
                {occasionProducts.map((product, index) => (
                  <div
                    key={index}
                    className={`flex flex-col ${product.wide ? 'w-[350px] h-[187.1px]' : 'w-[150px] h-[187.1px]'} items-center justify-end gap-[10.85px] p-[10.85px] relative rounded-[13.02px] overflow-hidden`}
                    style={{ opacity: index === 0 ? 1 : 0.1 }}
                  >
                    <Image
                      src={product.src}
                      alt={product.title}
                      fill
                      className="object-cover absolute inset-0"
                      sizes={product.wide ? "350px" : "150px"}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    {product.title && (
                      <div className="flex flex-col items-start gap-[2.9px] relative z-10">
                        <div className="font-medium text-white text-[10.8px] tracking-[-0.07px] leading-[14.5px]">
                          {product.title}
                        </div>
                        <div className="font-normal text-white text-[8.7px] tracking-[0] leading-[11.6px]">
                          {product.category}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="absolute w-[832px] h-[172px] top-40 left-0 bg-[#f3f7fe] blur-lg" />

              <div className="absolute top-[207px] left-[99px] font-semibold text-gray-800 text-[19px] tracking-[-0.38px] leading-6 whitespace-nowrap">
                Special Occasions
              </div>

              <p className="absolute w-[544px] top-[238px] left-[99px] font-normal text-[#1f293780] text-[17px] tracking-[-0.17px] leading-[23px]">
                Perfect, high-quality custom apparel for every meaningful
                moment. Design once. Celebrate forever.
              </p>
            </div>
          </div>

          {/* For Businesses Card - Smaller on right */}
          <div className="relative w-full lg:w-[481px] h-[334px] rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-cover bg-[50%_50%]" style={{
            // backgroundImage: "url('https://cdn.builder.io/api/v1/image/assets/TEMP/01fa68d008df62542b2e720959288f3b8cdcd9d4')"
          }}>
            <div className="h-[360px] top-6 relative w-[832px] left-[-71px]">
              {/* Products grid */}
              <div className="inline-flex flex-col items-start gap-4 absolute top-0 left-[95px]">
                {businessProducts.map((product, index) => (
                  <div
                    key={index}
                    className="flex flex-col w-[150px] h-[187.1px] items-center justify-end gap-[10.85px] p-[10.85px] relative rounded-[13.02px] overflow-hidden"
                    style={{ opacity: index === 1 ? 1 : 0.1 }}
                  >
                    <Image
                      src={product.src}
                      alt={product.title}
                      fill
                      className="object-cover absolute inset-0"
                      sizes="150px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="flex flex-col w-[130px] items-start gap-[2.9px] relative z-10">
                      <div className="flex items-center gap-[11.6px] relative self-stretch w-full">
                        <div className="relative flex-1 font-medium text-white text-[10.8px] tracking-[-0.07px] leading-[14.5px] overflow-hidden text-ellipsis whitespace-nowrap">
                          {product.title}
                        </div>
                      </div>
                      <div className="relative self-stretch font-normal text-white text-[8.7px] tracking-[0] leading-[11.6px]">
                        {product.category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="absolute w-[832px] h-[172px] top-[161px] left-0 bg-[#f3f7fe] blur-lg" />

              <div className="absolute top-[185px] left-[99px] font-semibold text-gray-800 text-[19px] tracking-[-0.38px] leading-6 whitespace-nowrap">
                For Businesses
              </div>

              <p className="absolute w-[425px] top-[216px] left-[99px] font-normal text-[#1f293780] text-[17px] tracking-[-0.17px] leading-[23px]">
                Branded apparel your community will love. For local businesses
                ready to sell more — with no upfront costs or logistical stress.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 