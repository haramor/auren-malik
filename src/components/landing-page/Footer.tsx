import Link from "next/link";

export const Footer = () => {
  return (
    <footer className="bg-gradient-to-t from-blue-200 to-white py-12">
      <div className="container mx-auto px-4 text-center">
        <div className="flex flex-wrap justify-center items-center gap-8 mb-6">
          <Link
            href="/privacy"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Terms of Service
          </Link>
          <a
            href="mailto:team@auren.co"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            team@auren.co
          </a>
        </div>
        <div className="flex items-center justify-center gap-4">
          <p className="text-gray-500 text-sm">
            © 2025 Auren. All rights reserved.
          </p>
          <span className="text-gray-500 text-sm">•</span>
          <p className="text-gray-500 text-sm font-medium">
            Domestic Sales Only
          </p>
        </div>
      </div>
    </footer>
  );
};
