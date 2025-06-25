import React from "react";

export const TestimonialSection = () => {
  return (
    <div className="relative mt-32 mb-16 h-[500px]">
      {/* Main testimonial content */}
      <div
        className="absolute flex flex-col items-center"
        style={{
          width: "786px",
          height: "334px",
          left: "50%",
          top: "60px",
          transform: "translateX(-50%)",
          gap: "96px",
        }}
      >
        {/* Content container */}
        <div className="flex flex-col items-center" style={{ gap: "56px" }}>
          {/* Avatar row */}
          <div className="flex items-start" style={{ gap: "16.2px" }}>
            {[
              "https://cdn.builder.io/api/v1/image/assets/TEMP/990464288dd717ad879b1c5f9da7857c485b4127",
              "https://cdn.builder.io/api/v1/image/assets/TEMP/0b6877288a8b600e39900b2b70709c6ece866f46",
              "https://cdn.builder.io/api/v1/image/assets/TEMP/f1b1d3f17b62af0fd5fab784874da0c990fec11f",
              "https://cdn.builder.io/api/v1/image/assets/TEMP/0b48db737afbcdf70e6f61d310db3643eb455b1d",
              "https://cdn.builder.io/api/v1/image/assets/TEMP/148e87238364c4c3c87cc734704c6b68f0109981",
              "https://cdn.builder.io/api/v1/image/assets/TEMP/990464288dd717ad879b1c5f9da7857c485b4127",
              "https://cdn.builder.io/api/v1/image/assets/TEMP/0b6877288a8b600e39900b2b70709c6ece866f46",
            ].map((avatar, index) => (
              <img
                key={index}
                src={avatar}
                alt=""
                className="rounded-full"
                style={{
                  width: "16.2px",
                  height: "16.2px",
                  boxShadow: "0px 2.7px 0.9px 0px rgba(31, 41, 55, 0.04)",
                }}
              />
            ))}
          </div>
          
          {/* Testimonial quote */}
          <h2
            style={{
              width: "786px",
              color: "#1F2937",
              textAlign: "center",
              fontFamily:
                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
              fontSize: "clamp(32px, 7vw, 58px)",
              fontWeight: "700",
              lineHeight: "clamp(40px, 7.2vw, 57px)",
              letterSpacing: "clamp(-1.2px, -0.04em, -2.32px)",
            }}
          >
            "I've never felt this in control.{"\\n"}
            Brand told me what to do."
          </h2>
        </div>

        {/* Author info */}
        <div
          className="flex justify-center items-center"
          style={{ gap: "14px" }}
        >
          <img
            src="https://cdn.builder.io/api/v1/image/assets/TEMP/5ec40ba07cc128ab186b55032ad62fadfae8fa8f"
            alt="Marcel Kargul"
            className="rounded-full"
            style={{
              width: "52px",
              height: "52px",
            }}
          />
          <div className="flex flex-col" style={{ gap: "4px" }}>
            <div
              style={{
                color: "#1F2937",
                fontFamily:
                  "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                fontSize: "22px",
                fontWeight: "700",
                lineHeight: "24px",
                letterSpacing: "-0.44px",
              }}
            >
              Marcel Kargul
            </div>
            <div
              style={{
                color: "rgba(31, 41, 55, 0.50)",
                fontFamily:
                  "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                fontSize: "20px",
                fontWeight: "400",
                lineHeight: "24px",
              }}
            >
              Founder, Mimic Design
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 