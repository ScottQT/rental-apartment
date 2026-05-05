import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  transpilePackages: ["leaflet", "react-leaflet"],
  /** Gọi /api/v1/* trên origin Next (vd. baseURL rỗng) sẽ proxy tới Nest — tránh “Cannot POST” do trúng nhầm Next. */
  async rewrites() {
    /** Luôn trỏ tới Nest; không dùng NEXT_PUBLIC_API_BASE_URL (có thể trùng origin Next → lặp proxy). */
    const backend = process.env.BACKEND_INTERNAL_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:3001";
    return [{ source: "/api/v1/:path*", destination: `${backend}/api/v1/:path*` }];
  },
};

export default withNextIntl(nextConfig);
