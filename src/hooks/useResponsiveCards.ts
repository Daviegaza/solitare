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

  // Keep all seven columns visible while allowing the table to breathe on tablets.
  const tableWidth = Math.min(vw, 1120);
  const horizontalPadding = vw < 520 ? 14 : 24;
  const columnGaps = vw < 520 ? 12 : 54;
  const availableCardWidth = Math.floor((tableWidth - horizontalPadding - columnGaps) / 7);
  const cardWidth = Math.max(36, Math.min(availableCardWidth, 104));
  const cardHeight = Math.floor(cardWidth * 1.43);

  // Vertical overlap also responds to short screens so controls never cover cards.
  const estimatedBoardHeight = Math.max(250, vh - (vh < 720 ? 245 : 315));
  const maximumFaceUpOverlap = Math.floor((estimatedBoardHeight - cardHeight) / 10);
  const tableauOverlapFaceDown = Math.max(8, Math.min(Math.floor(cardHeight * 0.13), 17));
  const tableauOverlapFaceUp = Math.max(15, Math.min(Math.floor(cardHeight * 0.25), maximumFaceUpOverlap, 30));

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
