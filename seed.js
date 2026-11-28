import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Paper from './models/paper.js';

dotenv.config();

// Short plain-language summaries written for this demo, not copies of the papers' abstracts.
// Entries marked isSample are demo content: check the original source before citing them.
const samples = [
  {
    title: 'Making Humanity a Multi-Planetary Species',
    authors: ['Elon Musk'],
    year: 2017,
    doi: '10.1089/space.2017.29009.emu',
    category: 'Space',
    tags: ['mars', 'spaceflight', 'reusable-rockets', 'colonization'],
    abstract:
      'A proposal for how a large, fully reusable launch system could make travel to Mars affordable enough to support a self-sustaining settlement. It covers the vehicle concept, in-orbit refuelling, producing propellant on Mars, and a rough cost argument. Treat it as a vision paper: the ideas are the author’s plans, not tested results.'
  },
  {
    title: 'Highly accurate protein structure prediction with AlphaFold',
    authors: ['John Jumper', 'Richard Evans', 'Alexander Pritzel', 'Demis Hassabis'],
    year: 2021,
    doi: '10.1038/s41586-021-03819-2',
    category: 'Biology',
    tags: ['proteins', 'deep-learning', 'structural-biology'],
    abstract:
      'Describes a neural network that predicts the 3D shape of a protein from its amino-acid sequence, often at accuracy close to lab experiments. This made it practical to look up structures for huge numbers of proteins that had never been measured.'
  },
  {
    title: 'A Programmable Dual-RNA-Guided DNA Endonuclease in Adaptive Bacterial Immunity',
    authors: ['Martin Jinek', 'Krzysztof Chylinski', 'Jennifer Doudna', 'Emmanuelle Charpentier'],
    year: 2012,
    doi: '10.1126/science.1225829',
    category: 'Medicine',
    tags: ['crispr', 'gene-editing', 'genetics'],
    abstract:
      'Shows that the Cas9 protein can be directed by a short RNA to cut DNA at a chosen location. This is the foundation of CRISPR gene editing, now used in research and in early therapies for inherited diseases and cancer.'
  },
  {
    title: 'Attention Is All You Need',
    authors: ['Ashish Vaswani', 'Noam Shazeer', 'Niki Parmar', 'Jakob Uszkoreit'],
    year: 2017,
    sourceUrl: 'https://arxiv.org/abs/1706.03762',
    category: 'Artificial Intelligence',
    tags: ['transformers', 'nlp', 'deep-learning'],
    abstract:
      'Introduces the Transformer, a neural network design that relies on attention instead of recurrence. It trains faster and scales better, and it became the basis of most modern large language models.'
  },
  {
    title: 'Sample: Reverting cancer cells toward a normal-like state (KAIST, Korea)',
    authors: ['Sample entry: research group at KAIST'],
    year: 2025,
    category: 'Medicine',
    tags: ['cancer', 'korea', 'cell-reprogramming', 'early-stage'],
    abstract:
      'Demo entry about early lab research from a Korean team exploring whether colon cancer cells can be nudged back toward a normal-like state instead of being killed. This is preclinical work and not an approved treatment or cure. Replace this entry with the real paper link and details before sharing it.',
    isSample: true
  },
  {
    title: 'Sample: Personalized mRNA cancer vaccines in clinical trials',
    authors: ['Sample entry'],
    year: 2024,
    category: 'Medicine',
    tags: ['cancer', 'mrna', 'immunotherapy', 'clinical-trials'],
    abstract:
      'Demo entry about a research area where vaccines are built from a patient’s own tumour mutations to train the immune system. Trials are ongoing, so results are still being evaluated. Replace with a specific published trial before use.',
    isSample: true
  }
];

await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/research-hub');
await Paper.deleteMany({ submittedBy: 'Research Hub (sample)' });
await Paper.insertMany(samples.map((s) => ({ ...s, submittedBy: 'Research Hub (sample)' })));
console.log(`Seeded ${samples.length} papers.`);
await mongoose.disconnect();