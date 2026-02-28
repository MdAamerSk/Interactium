import React, { createContext, useState, useEffect } from 'react';

export const ElementContext = createContext();

export const ElementProvider = ({ children }) => {
  const [favoriteElements, setFavoriteElements] = useState([]);
  const [compareElements, setCompareElements] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // Load saved data from localStorage on initial render
  useEffect(() => {
    const loadSavedFavorites = () => {
      try {
        const savedFavorites = localStorage.getItem('favoriteElements');
        if (savedFavorites) {
          setFavoriteElements(JSON.parse(savedFavorites));
        }
      } catch (error) {
        console.error('Error loading favorite elements:', error);
      }
    };

    const loadCompareElements = () => {
      try {
        const savedCompare = localStorage.getItem('compareElements');
        if (savedCompare) {
          setCompareElements(JSON.parse(savedCompare));
        }
      } catch (error) {
        console.error('Error loading compare elements:', error);
      }
    };

    const loadRecentlyViewed = () => {
      try {
        const savedRecent = localStorage.getItem('recentlyViewedElements');
        if (savedRecent) {
          setRecentlyViewed(JSON.parse(savedRecent));
        }
      } catch (error) {
        console.error('Error loading recently viewed elements:', error);
      }
    };

    loadSavedFavorites();
    loadCompareElements();
    loadRecentlyViewed();
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('favoriteElements', JSON.stringify(favoriteElements));
  }, [favoriteElements]);

  useEffect(() => {
    localStorage.setItem('compareElements', JSON.stringify(compareElements));
  }, [compareElements]);

  useEffect(() => {
    localStorage.setItem('recentlyViewedElements', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  // Add element to favorites
  const addToFavorites = (element) => {
    if (!favoriteElements.some(e => e.number === element.number)) {
      setFavoriteElements([...favoriteElements, element]);
    }
  };

  // Remove element from favorites
  const removeFromFavorites = (elementNumber) => {
    setFavoriteElements(favoriteElements.filter(e => e.number !== elementNumber));
  };

  // Check if element is in favorites
  const isElementFavorite = (elementNumber) => {
    return favoriteElements.some(e => e.number === elementNumber);
  };

  // Add element to compare list
  const addToCompare = (element) => {
    // Check if element is already in the compare list
    if (compareElements.some(e => e.number === element.number)) {
      console.log(`Element ${element.name} already in compare list`);
      return true; // Already in list, consider it a success
    }

    // Limit to 3 elements for comparison
    if (compareElements.length < 3) {
      console.log(`Adding ${element.name} to compare list`);
      // Create a deep copy to avoid reference issues
      const elementCopy = JSON.parse(JSON.stringify(element));
      setCompareElements(prev => [...prev, elementCopy]);
      return true;
    }

    console.log(`Compare list full, cannot add ${element.name}`);
    return false;
  };

  // Remove element from compare list
  const removeFromCompare = (elementNumber) => {
    console.log(`Removing element ${elementNumber} from compare list`);
    setCompareElements(prev => prev.filter(e => e.number !== elementNumber));
  };

  // Clear compare list
  const clearCompare = () => {
    console.log("Clearing compare list from ElementContext");

    // First, remove from localStorage
    try {
      localStorage.removeItem('compareElements');
      console.log("Removed compareElements from localStorage");
    } catch (error) {
      console.error("Error removing from localStorage:", error);
    }

    // Then update state
    setCompareElements([]);

    // Double-check that the state was updated
    setTimeout(() => {
      console.log("Compare elements after clearing:", compareElements);
    }, 100);

    return true; // Return success
  };

  // Add element to recently viewed
  const addToRecentlyViewed = (element) => {
    // Remove if already exists
    const filtered = recentlyViewed.filter(e => e.number !== element.number);

    // Add to beginning of array and limit to 10 elements
    setRecentlyViewed([element, ...filtered].slice(0, 10));
  };

  return (
    <ElementContext.Provider
      value={{
        favoriteElements,
        compareElements,
        recentlyViewed,
        addToFavorites,
        removeFromFavorites,
        isElementFavorite,
        addToCompare,
        removeFromCompare,
        clearCompare,
        addToRecentlyViewed
      }}
    >
      {children}
    </ElementContext.Provider>
  );
};

export default ElementProvider;
