export interface UnsplashImageResult {
  imageUrl?: string;
  error?: string;
}

/**
 * Validates if an image URL returns a valid image
 */
export async function validateImageUrl(url: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, { 
      method: 'HEAD',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) return false;
    
    const contentType = response.headers.get('content-type');
    return contentType?.startsWith('image/') || false;
  } catch {
    return false;
  }
}

/**
 * Fetches a high-quality food image from Unsplash API
 */
export async function getFoodImage(query: string): Promise<UnsplashImageResult> {
  try {
    const accessKey = process.env.UNSPLASH_ACCESS_KEY;
    if (!accessKey) {
      return { error: 'Unsplash API key not configured' };
    }

    // Clean up the query for better search results
    const cleanQuery = query
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim();

    if (!cleanQuery) {
      return { error: 'Invalid query' };
    }

    // Search for food images on Unsplash
    const searchUrl = new URL('https://api.unsplash.com/search/photos');
    searchUrl.searchParams.set('query', `${cleanQuery} food`);
    searchUrl.searchParams.set('per_page', '5');
    searchUrl.searchParams.set('orientation', 'landscape');
    searchUrl.searchParams.set('content_filter', 'high');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(searchUrl.toString(), {
      headers: {
        'Authorization': `Client-ID ${accessKey}`,
        'Accept-Version': 'v1'
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      return { error: `Unsplash API error: ${response.status}` };
    }

    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      return { error: 'No images found' };
    }

    // Try to find a suitable image from the results
    for (const photo of data.results) {
      if (photo.urls?.regular) {
        // Validate the image URL before returning it
        const isValid = await validateImageUrl(photo.urls.regular);
        if (isValid) {
          return { imageUrl: photo.urls.regular };
        }
      }
    }

    return { error: 'No valid images found' };
    
  } catch (error) {
    return { 
      error: error instanceof Error ? error.message : 'Unknown error occurred' 
    };
  }
}

/**
 * Gets food image with fallback strategies
 */
export async function getFoodImageWithFallback(
  recipeTitle: string, 
  mainProtein: string
): Promise<string> {
  
  // Strategy 1: Try with full recipe title
  let result = await getFoodImage(recipeTitle);
  if (result.imageUrl) {
    return result.imageUrl;
  }

  console.log(`Full recipe search failed: ${result.error}, trying protein fallback`);

  // Strategy 2: Try with just the main protein
  result = await getFoodImage(mainProtein);
  if (result.imageUrl) {
    return result.imageUrl;
  }

  console.log(`Protein search failed: ${result.error}, trying generic food terms`);

  // Strategy 3: Try with generic food terms based on protein
  const genericTerms: Record<string, string> = {
    'chicken': 'grilled chicken',
    'salmon': 'grilled salmon',
    'beef': 'beef steak',
    'pork': 'pork chops',
    'tofu': 'tofu stir fry',
    'tempeh': 'tempeh bowl',
    'fish': 'grilled fish',
    'shrimp': 'shrimp dish',
    'prawn': 'grilled prawns',
    'lamb': 'lamb chops'
  };

  const genericTerm = genericTerms[mainProtein.toLowerCase()] || 'healthy meal';
  result = await getFoodImage(genericTerm);
  if (result.imageUrl) {
    return result.imageUrl;
  }

  console.log(`Generic search failed: ${result.error}, using default image`);

  // Final fallback to default image
  return '/default-recipe.svg';
}