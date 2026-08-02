import { useState, useEffect } from 'react';

interface ResponsiveCardSizes {
  cardWidth: number;
  cardHeight: number;
  tableauOverlapFaceDown: number;
  tableauOverlapFaceUp: number;
  isLandscape: boolean;
  isSmallScreen: boolean;
  isMediumScreen: boolean;
}

export function useResponsiveCards(): ResponsiveCardSizes {
  const [sizes, setSizes] = useState<ResponsiveCardSizes>(calculateSizes());

  useEffect(() => {
    const handleResize = () => setSizes(calculateSizes());
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return sizes;
}

function calculateSizes(): ResponsiveCardSizes {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isLandscape = vw > vh;
  const isSmallScreen = vw < 400;
  const isMediumScreen = vw >= 400 && vw < 768;

  // Calculate card width: fit 7 columns with gaps horizontally
  const maxCardWidth = Math.floor((vw - 32) / 7) - 4; // 32px padding, 4px gap
  const cardWidth = Math.max(48, Math.min(maxCardWidth, 86));

  const cardHeight = Math.floor(cardWidth * 1.4);
  const tableauOverlapFaceDown = Math.max(10, Math.floor(cardHeight * 0.12));
  const tableauOverlapFaceUp = Math.max(20, Math.floor(cardHeight * 0.22));

  return {
    cardWidth,
    cardHeight,
    tableauOverlapFaceDown,
    tableauOverlapFaceUp,
    isLandscape,
    isSmallScreen,
    isMediumScreen,
  };
}
