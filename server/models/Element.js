const mongoose = require('mongoose');

const elementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  appearance: {
    type: String
  },
  atomic_mass: {
    type: Number,
    required: true
  },
  boil: {
    type: Number
  },
  category: {
    type: String,
    required: true
  },
  density: {
    type: Number
  },
  discovered_by: {
    type: String
  },
  melt: {
    type: Number
  },
  molar_heat: {
    type: Number
  },
  named_by: {
    type: String
  },
  number: {
    type: Number,
    required: true,
    unique: true
  },
  period: {
    type: Number,
    required: true
  },
  group: {
    type: Number
  },
  phase: {
    type: String
  },
  source: {
    type: String
  },
  bohr_model_image: {
    type: String
  },
  bohr_model_3d: {
    type: String
  },
  spectral_img: {
    type: String
  },
  summary: {
    type: String
  },
  symbol: {
    type: String,
    required: true,
    unique: true
  },
  xpos: {
    type: Number
  },
  ypos: {
    type: Number
  },
  wxpos: {
    type: Number
  },
  wypos: {
    type: Number
  },
  shells: {
    type: [Number]
  },
  electron_configuration: {
    type: String
  },
  electron_configuration_semantic: {
    type: String
  },
  electron_affinity: {
    type: Number
  },
  electronegativity_pauling: {
    type: Number
  },
  ionization_energies: {
    type: [Number]
  },
  "cpk-hex": {
    type: String
  },
  image: {
    type: Object
  },
  block: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Element', elementSchema);
