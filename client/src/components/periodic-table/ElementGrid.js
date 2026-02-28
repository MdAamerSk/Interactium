import React, { useEffect, useRef } from 'react';
import ElementCard from './ElementCard';
import useAnimationSafety from '../../hooks/useAnimationSafety';

const ElementGrid = ({ elements, onElementClick }) => {
  const gridRef = useRef(null);
  const { safeAnimate } = useAnimationSafety();
  // Helper function to get CSS class based on element category
  const getCategoryClass = (category) => {
    if (!category) return 'bg-gray-100 dark:bg-gray-700';

    const categoryMap = {
      'alkali metal': 'alkali-metal',
      'alkaline earth metal': 'alkaline-earth-metal',
      'transition metal': 'transition-metal',
      'post-transition metal': 'post-transition-metal',
      'metalloid': 'metalloid',
      'polyatomic nonmetal': 'nonmetal',
      'diatomic nonmetal': 'nonmetal',
      'noble gas': 'noble-gas',
      'lanthanide': 'lanthanide',
      'actinide': 'actinide',
      'halogen': 'halogen'
    };

    return categoryMap[category.toLowerCase()] || 'bg-gray-100 dark:bg-gray-700';
  };

  // Find element by atomic number
  const findElement = (atomicNumber) => {
    return elements.find(element => element.number === atomicNumber);
  };

  // Render an element cell
  const renderElementCell = (atomicNumber) => {
    const element = findElement(atomicNumber);

    if (!element) {
      return <div className="element-cell invisible"></div>;
    }

    return (
      <div className="element-cell">
        <ElementCard
          element={element}
          categoryClass={getCategoryClass(element.category)}
          onClick={() => onElementClick(element)}
        />
      </div>
    );
  };

  // Render an empty cell
  const renderEmptyCell = () => {
    return <div className="element-cell invisible"></div>;
  };

  useEffect(() => {
    // Skip if no elements
    if (!elements.length) return;

    // Use refs instead of direct selectors for safer DOM access
    const cards = gridRef.current?.querySelectorAll('.element-card');
    if (!cards || cards.length === 0) return;

    // Simplified animation to improve performance with safety system
    safeAnimate(cards, {
      opacity: 1,
      duration: 0.3,
      stagger: {
        amount: 0.5,
        from: "center"
      },
      ease: 'power2.out',
      onComplete: () => {
        console.log('Element grid animation completed');
      }
    });

    // Cleanup is handled automatically by the useAnimationSafety hook
  }, [elements, safeAnimate]);

  return (
    <div ref={gridRef} className="periodic-table-grid min-w-[1000px] mx-auto max-w-7xl flex flex-col items-center justify-center">
      <h2 className="text-2xl font-bold text-center mb-6">Periodic Table of the Elements</h2>

      <div className="grid gap-1 mx-auto justify-center">
        {/* Row 1 */}
        <div className="flex gap-1">
          {renderElementCell(1)}
          {Array(16).fill().map((_, i) => renderEmptyCell())}
          {renderElementCell(2)}
        </div>

        {/* Row 2 */}
        <div className="flex gap-1">
          {renderElementCell(3)}
          {renderElementCell(4)}
          {Array(10).fill().map((_, i) => renderEmptyCell())}
          {renderElementCell(5)}
          {renderElementCell(6)}
          {renderElementCell(7)}
          {renderElementCell(8)}
          {renderElementCell(9)}
          {renderElementCell(10)}
        </div>

        {/* Row 3 */}
        <div className="flex gap-1">
          {renderElementCell(11)}
          {renderElementCell(12)}
          {Array(10).fill().map((_, i) => renderEmptyCell())}
          {renderElementCell(13)}
          {renderElementCell(14)}
          {renderElementCell(15)}
          {renderElementCell(16)}
          {renderElementCell(17)}
          {renderElementCell(18)}
        </div>

        {/* Row 4 */}
        <div className="flex gap-1">
          {renderElementCell(19)}
          {renderElementCell(20)}
          {renderElementCell(21)}
          {renderElementCell(22)}
          {renderElementCell(23)}
          {renderElementCell(24)}
          {renderElementCell(25)}
          {renderElementCell(26)}
          {renderElementCell(27)}
          {renderElementCell(28)}
          {renderElementCell(29)}
          {renderElementCell(30)}
          {renderElementCell(31)}
          {renderElementCell(32)}
          {renderElementCell(33)}
          {renderElementCell(34)}
          {renderElementCell(35)}
          {renderElementCell(36)}
        </div>

        {/* Row 5 */}
        <div className="flex gap-1">
          {renderElementCell(37)}
          {renderElementCell(38)}
          {renderElementCell(39)}
          {renderElementCell(40)}
          {renderElementCell(41)}
          {renderElementCell(42)}
          {renderElementCell(43)}
          {renderElementCell(44)}
          {renderElementCell(45)}
          {renderElementCell(46)}
          {renderElementCell(47)}
          {renderElementCell(48)}
          {renderElementCell(49)}
          {renderElementCell(50)}
          {renderElementCell(51)}
          {renderElementCell(52)}
          {renderElementCell(53)}
          {renderElementCell(54)}
        </div>

        {/* Row 6 */}
        <div className="flex gap-1">
          {renderElementCell(55)}
          {renderElementCell(56)}
          <div className="element-cell flex items-center justify-center">*</div>
          {renderElementCell(72)}
          {renderElementCell(73)}
          {renderElementCell(74)}
          {renderElementCell(75)}
          {renderElementCell(76)}
          {renderElementCell(77)}
          {renderElementCell(78)}
          {renderElementCell(79)}
          {renderElementCell(80)}
          {renderElementCell(81)}
          {renderElementCell(82)}
          {renderElementCell(83)}
          {renderElementCell(84)}
          {renderElementCell(85)}
          {renderElementCell(86)}
        </div>

        {/* Row 7 */}
        <div className="flex gap-1">
          {renderElementCell(87)}
          {renderElementCell(88)}
          <div className="element-cell flex items-center justify-center">**</div>
          {renderElementCell(104)}
          {renderElementCell(105)}
          {renderElementCell(106)}
          {renderElementCell(107)}
          {renderElementCell(108)}
          {renderElementCell(109)}
          {renderElementCell(110)}
          {renderElementCell(111)}
          {renderElementCell(112)}
          {renderElementCell(113)}
          {renderElementCell(114)}
          {renderElementCell(115)}
          {renderElementCell(116)}
          {renderElementCell(117)}
          {renderElementCell(118)}
        </div>

        {/* Spacer row */}
        <div className="h-4"></div>

        {/* Lanthanides row */}
        <div className="flex gap-1">
          <div className="element-cell flex items-center justify-center">*</div>
          {renderElementCell(57)}
          {renderElementCell(58)}
          {renderElementCell(59)}
          {renderElementCell(60)}
          {renderElementCell(61)}
          {renderElementCell(62)}
          {renderElementCell(63)}
          {renderElementCell(64)}
          {renderElementCell(65)}
          {renderElementCell(66)}
          {renderElementCell(67)}
          {renderElementCell(68)}
          {renderElementCell(69)}
          {renderElementCell(70)}
          {renderElementCell(71)}
          {renderEmptyCell()}
          {renderEmptyCell()}
        </div>

        {/* Actinides row */}
        <div className="flex gap-1">
          <div className="element-cell flex items-center justify-center">**</div>
          {renderElementCell(89)}
          {renderElementCell(90)}
          {renderElementCell(91)}
          {renderElementCell(92)}
          {renderElementCell(93)}
          {renderElementCell(94)}
          {renderElementCell(95)}
          {renderElementCell(96)}
          {renderElementCell(97)}
          {renderElementCell(98)}
          {renderElementCell(99)}
          {renderElementCell(100)}
          {renderElementCell(101)}
          {renderElementCell(102)}
          {renderElementCell(103)}
          {renderEmptyCell()}
          {renderEmptyCell()}
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 alkali-metal mr-1"></div>
            <span className="text-xs">Alkali Metal</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 alkaline-earth-metal mr-1"></div>
            <span className="text-xs">Alkaline Earth</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 transition-metal mr-1"></div>
            <span className="text-xs">Transition Metal</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 post-transition-metal mr-1"></div>
            <span className="text-xs">Basic Metal</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 metalloid mr-1"></div>
            <span className="text-xs">Semimetal</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 nonmetal mr-1"></div>
            <span className="text-xs">Nonmetal</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 halogen mr-1"></div>
            <span className="text-xs">Halogen</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 noble-gas mr-1"></div>
            <span className="text-xs">Noble Gas</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 lanthanide mr-1"></div>
            <span className="text-xs">Lanthanide</span>
          </div>
          <div className="flex items-center border border-gray-300 rounded px-2 py-1">
            <div className="w-4 h-4 actinide mr-1"></div>
            <span className="text-xs">Actinide</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElementGrid;
