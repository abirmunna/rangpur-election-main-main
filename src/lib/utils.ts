import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Converts a Google Maps URL to an embeddable URL
 * Supports:
 * - Google My Maps sharing URLs (maps.google.com/maps/d/...?mid=...)
 * - Google My Maps edit URLs (maps.google.com/maps/d/edit?mid=...)
 * - Already embedded URLs (will return as-is)
 */
export function convertToEmbedUrl(url: string): string {
  try {
    const urlObj = new URL(url)
    
    // If already an embed URL, return as-is
    if (urlObj.pathname.includes('/embed')) {
      return url
    }

    // Handle Google My Maps URLs with mid parameter
    if (urlObj.hostname.includes('google.com') && urlObj.pathname.includes('/maps/d/')) {
      // Extract the map ID from mid parameter or from the URL path
      const midMatch = url.match(/[?&]mid=([^&]+)/)
      
      if (midMatch) {
        const mapId = midMatch[1]
        return `https://www.google.com/maps/d/embed?mid=${mapId}`
      }
    }

    // For other map services or unrecognized formats, return as-is
    return url
  } catch (error) {
    // If URL parsing fails, return the original URL
    return url
  }
}
