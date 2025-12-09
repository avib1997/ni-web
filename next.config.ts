// file: next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.s3.eu-west-1.amazonaws.com', // אזור AWS שלך
        pathname: '/**' // כל קבצי התמונות בתיקיות
      }
    ]
  }
}

export default nextConfig
