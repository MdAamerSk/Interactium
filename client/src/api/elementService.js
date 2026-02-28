import axios from 'axios';
import elementsData from '../data/elements.json';

// Base URL for API requests
const API_BASE_URL = 'http://localhost:5000';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Get all elements - using static JSON data instead of API call
export const getElements = async () => {
  try {
    console.log('Using static elements data');
    // Return the static JSON data
    return elementsData;
  } catch (error) {
    console.error('Error fetching elements:', error);
    throw error;
  }
};

// Get element by ID
export const getElementById = async (id) => {
  try {
    // Find element by ID in the static JSON data
    const element = elementsData.find(elem => elem._id === id);
    if (!element) {
      throw new Error(`Element with ID ${id} not found`);
    }
    return element;
  } catch (error) {
    console.error(`Error fetching element with ID ${id}:`, error);
    throw error;
  }
};

// Get element by atomic number
export const getElementByAtomicNumber = async (atomicNumber) => {
  try {
    // Find element by atomic number in the static JSON data
    const element = elementsData.find(elem => elem.number === parseInt(atomicNumber));
    if (!element) {
      throw new Error(`Element with atomic number ${atomicNumber} not found`);
    }
    return element;
  } catch (error) {
    console.error(`Error fetching element with atomic number ${atomicNumber}:`, error);
    throw error;
  }
};

// Get elements by category
export const getElementsByCategory = async (category) => {
  try {
    // Filter elements by category in the static JSON data
    const elements = elementsData.filter(elem => elem.category.toLowerCase() === category.toLowerCase());
    return elements;
  } catch (error) {
    console.error(`Error fetching elements in category ${category}:`, error);
    throw error;
  }
};

// Get elements by state
export const getElementsByState = async (state) => {
  try {
    // Filter elements by phase in the static JSON data
    const elements = elementsData.filter(elem => elem.phase && elem.phase.toLowerCase() === state.toLowerCase());
    return elements;
  } catch (error) {
    console.error(`Error fetching elements in state ${state}:`, error);
    throw error;
  }
};

// Create a new element (admin only) - Mock implementation
export const createElement = async (elementData) => {
  try {
    console.log('Mock creating element:', elementData);
    // Return the element data with a mock ID
    return { ...elementData, _id: 'mock-id-' + Date.now() };
  } catch (error) {
    console.error('Error creating element:', error);
    throw error;
  }
};

// Update an element (admin only) - Mock implementation
export const updateElement = async (id, elementData) => {
  try {
    console.log('Mock updating element with ID:', id, elementData);
    // Return the updated element data
    return { ...elementData, _id: id };
  } catch (error) {
    console.error(`Error updating element with ID ${id}:`, error);
    throw error;
  }
};

// Delete an element (admin only) - Mock implementation
export const deleteElement = async (id) => {
  try {
    console.log('Mock deleting element with ID:', id);
    // Return a success message
    return { message: 'Element removed' };
  } catch (error) {
    console.error(`Error deleting element with ID ${id}:`, error);
    throw error;
  }
};
