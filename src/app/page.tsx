import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center space-y-6">
        <div className="flex justify-center items-center gap-2">
            <Sparkles className="w-12 h-12 text-purple-600" />
            <h1 className="text-6xl font-bold text-gray-900 tracking-tight">
            Avenue
            </h1>
        </div>
        <p className="text-xl text-gray-600 max-w-lg">
          Launch your dream brand in minutes. No design, business, or tech skills needed.
        </p>
      </div>
      <div className="mt-10 flex gap-4">
        <Button asChild size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg">
          <Link href="/chat" className="flex items-center gap-2">
            Start Building for Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="shadow-lg">
          <Link href="/dashboard">
            Go to Dashboard
          </Link>
        </Button>
      </div>
      <p className="mt-8 text-sm text-gray-500">Already have an account? <Link href="/auth/login" className="underline hover:text-gray-800">Log in</Link></p>
    </div>
  );
}
