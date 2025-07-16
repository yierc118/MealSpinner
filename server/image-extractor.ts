import * as cheerio from 'cheerio';

export interface ImageExtractionResult {
  imageUrl?: string;
  error?: string;
}

export async function extractImageFromUrl(sourceUrl: string): Promise<ImageExtractionResult> {
  try {
    // Validate URL format
    const url = new URL(sourceUrl);
    if (!url.protocol.startsWith('http')) {
      return { error: 'Invalid URL protocol' };
    }

    // Fetch the HTML content with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch(sourceUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Recipe-Image-Extractor/1.0)',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      return { error: `HTTP ${response.status}: ${response.statusText}` };
    }

    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('text/html')) {
      return { error: 'Content is not HTML' };
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Try to extract image in order of preference
    
    // 1. OpenGraph image (most reliable for recipes)
    let imageUrl = $('meta[property="og:image"]').attr('content');
    
    // 2. Twitter card image
    if (!imageUrl) {
      imageUrl = $('meta[name="twitter:image"]').attr('content');
    }
    
    // 3. Schema.org recipe image
    if (!imageUrl) {
      imageUrl = $('meta[itemprop="image"]').attr('content');
    }
    
    // 4. Look for images in recipe-specific containers
    if (!imageUrl) {
      const recipeSelectors = [
        '.recipe-image img',
        '.recipe-header img',
        '.recipe-photo img',
        'article img',
        '.entry-content img:first',
        '.post-content img:first'
      ];
      
      for (const selector of recipeSelectors) {
        const img = $(selector).first();
        if (img.length && img.attr('src')) {
          imageUrl = img.attr('src');
          break;
        }
      }
    }
    
    // 5. Fallback to first reasonable image
    if (!imageUrl) {
      const images = $('img').filter((i, img) => {
        const src = $(img).attr('src');
        const alt = $(img).attr('alt') || '';
        const width = parseInt($(img).attr('width') || '0');
        const height = parseInt($(img).attr('height') || '0');
        
        // Filter out small images, icons, and ads
        if (width > 0 && height > 0 && (width < 200 || height < 150)) {
          return false;
        }
        
        // Filter out common non-recipe images
        const excludePatterns = [
          'logo', 'icon', 'avatar', 'profile', 'social', 'ad', 'banner',
          'button', 'arrow', 'star', 'rating', 'comment'
        ];
        
        const srcLower = (src || '').toLowerCase();
        const altLower = alt.toLowerCase();
        
        return !excludePatterns.some(pattern => 
          srcLower.includes(pattern) || altLower.includes(pattern)
        );
      });
      
      if (images.length > 0) {
        imageUrl = images.first().attr('src');
      }
    }

    if (!imageUrl) {
      return { error: 'No suitable image found' };
    }

    // Convert relative URLs to absolute
    if (imageUrl.startsWith('//')) {
      imageUrl = url.protocol + imageUrl;
    } else if (imageUrl.startsWith('/')) {
      imageUrl = `${url.protocol}//${url.host}${imageUrl}`;
    } else if (!imageUrl.startsWith('http')) {
      imageUrl = `${url.protocol}//${url.host}/${imageUrl}`;
    }

    // Validate the final image URL
    try {
      new URL(imageUrl);
      return { imageUrl };
    } catch {
      return { error: 'Invalid image URL format' };
    }

  } catch (error) {
    return { 
      error: error instanceof Error ? error.message : 'Unknown error occurred' 
    };
  }
}