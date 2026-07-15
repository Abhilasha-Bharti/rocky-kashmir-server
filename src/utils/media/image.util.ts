/**
 * Basic image dimension and ratio calculations.
 * Can be expanded if we add sharp/jimp for local processing before upload.
 */

export const calculateAspectRatio = (width: number, height: number): number => {
  if (height === 0) return 0;
  // Round to 4 decimal places for consistency
  return Math.round((width / height) * 10000) / 10000;
};

export const isPortrait = (width: number, height: number): boolean => {
  return height > width;
};

export const isLandscape = (width: number, height: number): boolean => {
  return width > height;
};

export const isSquare = (width: number, height: number): boolean => {
  return width === height;
};
