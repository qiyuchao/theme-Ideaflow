interface Wallpaper {
  id: string;
  thumbnail: string;
  full: string;
  credit: string;
}

interface WallpaperCategory {
  name: string;
  slug: string;
  wallpapers: Wallpaper[];
}

const WALLPAPER_CATEGORIES: WallpaperCategory[] = [
  {
    name: '樱花系列',
    slug: 'sakura',
    wallpapers: generateUnsplashWallpapers('sakura', 20),
  },
  {
    name: '浪漫系列',
    slug: 'romantic',
    wallpapers: generateUnsplashWallpapers('romantic,love', 20),
  },
  {
    name: '自然风光',
    slug: 'nature',
    wallpapers: generateUnsplashWallpapers('nature,landscape', 20),
  },
  {
    name: '日落晚霞',
    slug: 'sunset',
    wallpapers: generateUnsplashWallpapers('sunset,sunrise', 20),
  },
  {
    name: '星空宇宙',
    slug: 'space',
    wallpapers: generateUnsplashWallpapers('space,galaxy,stars', 20),
  },
];

function generateUnsplashWallpapers(query: string, count: number): Wallpaper[] {
  const wallpapers: Wallpaper[] = [];
  const queries = query.split(',');

  for (let i = 0; i < count; i++) {
    const q = queries[i % queries.length];
    const id = `${q}-${i + 1}`;
    wallpapers.push({
      id,
      thumbnail: `https://source.unsplash.com/400x300/?${q}&sig=${i}`,
      full: `https://source.unsplash.com/3840x2160/?${q}&sig=${i}`,
      credit: 'Unsplash',
    });
  }

  return wallpapers;
}

function getWallpapersByCategory(slug: string): Wallpaper[] {
  const category = WALLPAPER_CATEGORIES.find((c) => c.slug === slug);
  return category?.wallpapers || [];
}

function getAllWallpapers(): WallpaperCategory[] {
  return WALLPAPER_CATEGORIES;
}

export {
  WALLPAPER_CATEGORIES,
  Wallpaper,
  WallpaperCategory,
  getWallpapersByCategory,
  getAllWallpapers,
};
