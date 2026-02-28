import React, { useState } from 'react';
import ElementDetails from '../periodic-table/ElementDetails';

const ModalTest = () => {
  const [showModal, setShowModal] = useState(false);
  
  // Sample element data
  const sampleElement = {
    "name": "Hydrogen",
    "symbol": "H",
    "number": 1,
    "atomic_mass": 1.008,
    "category": "nonmetal",
    "group": 1,
    "period": 1,
    "phase": "Gas",
    "shells": [1],
    "electron_configuration": "1s1",
    "electron_configuration_semantic": "1s1",
    "summary": "Hydrogen is a chemical element with chemical symbol H and atomic number 1. With an atomic weight of 1.00794 u, hydrogen is the lightest element on the periodic table."
  };
  
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Modal Test</h1>
      <button 
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        onClick={() => setShowModal(true)}
      >
        Show Element Modal
      </button>
      
      {showModal && (
        <ElementDetails
          element={sampleElement}
          onClose={() => setShowModal(false)}
          onCompare={() => console.log('Compare clicked')}
        />
      )}
    </div>
  );
};

export default ModalTest;
