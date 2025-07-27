import SplashCursor from "@/components/landing-page/splash-cursor";
const Index = () => {
  return (
    <div className="min-h-screen bg-background relative">
      <SplashCursor />
      {/* Main Container */}
      <div className="flex flex-col items-center justify-center min-h-screen px-8 max-w-4xl mx-auto">
        {/* Header Space */}
        <div className="flex-1 flex items-end pb-16">
          <h1 className="text-6xl md:text-7xl lg:text-8xl text-foreground tracking-wider font-normal">
            auren
          </h1>
        </div>

        {/* Main Content */}
        <div className="text-center space-y-12 pb-16">
          <p className="text-lg font-light leading-relaxed max-w-2xl text-gray-800 md:text-base">
            we are a creator fund working with select creators to launch
            multi-million dollar brands
          </p>

          <div className="space-y-6">
            <p className="text-sm text-muted-foreground font-light tracking-wide uppercase">
              BY INVITATION ONLY
            </p>

            <p className="text-sm font-light text-foreground">
              contact us at{" "}
              <a
                href="mailto:team@auren.co"
                className="text-foreground hover:text-muted-foreground transition-colors duration-200 underline decoration-1 underline-offset-4"
              >
                team@auren.co
              </a>
            </p>
          </div>
        </div>

        {/* Footer Space */}
        <div className="flex-1"></div>
      </div>
    </div>
  );
};
export default Index;
