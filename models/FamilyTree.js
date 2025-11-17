import mongoose from 'mongoose';

const nodeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Node',
    default: null
  },
  birthDate: Date,
  deathDate: Date,
  bio: String,
  spouse: String,
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Node'
  }],
  generation: {
    type: Number,
    min: 1,
    max: 7
  }
});

const familyTreeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  treeName: {
    type: String,
    required: true,
    trim: true
  },
  rootPerson: {
    name: String,
    birthDate: Date,
    deathDate: Date,
    bio: String,
    region: String
  }, 
  nodes: [nodeSchema],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  adminNotes: String
}, {
  timestamps: true
});

// Auto-calculate generation
nodeSchema.pre('save', function(next) {
  if (!this.parentId) {
    this.generation = 1;
  }
  next();
});

export default mongoose.model('FamilyTree', familyTreeSchema);