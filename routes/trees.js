import express from 'express';
import FamilyTree from '../models/FamilyTree.js';
import { auth, adminAuth } from '../middleware/auth.js';

const router = express.Router();

// Create new family tree
router.post('/', auth, async (req, res) => {
  try {
    const { treeName, rootPerson } = req.body;

    const tree = new FamilyTree({
      userId: req.user._id,
      treeName,
      rootPerson
    });

    await tree.save();
    await tree.populate('userId', 'firstName lastName email');

    res.status(201).json(tree);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's trees
router.get('/my-trees', auth, async (req, res) => {
  try {
    const trees = await FamilyTree.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json(trees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single tree
router.get('/:id', auth, async (req, res) => {
  try {
    const tree = await FamilyTree.findById(req.params.id);
    
    if (!tree) {
      return res.status(404).json({ error: 'Tree not found' });
    }

    // Check if user owns the tree or is admin
    if (tree.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(tree);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add node to tree
router.post('/:id/nodes', auth, async (req, res) => {
  try {
    const tree = await FamilyTree.findById(req.params.id);
    
    if (!tree) {
      return res.status(404).json({ error: 'Tree not found' });
    }

    if (tree.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const newNode = {
      ...req.body,
      generation: req.body.parentId ? 
        (tree.nodes.id(req.body.parentId).generation + 1) : 1
    };

    tree.nodes.push(newNode);
    await tree.save();

    res.json(tree);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get pending trees
router.get('/admin/pending', adminAuth, async (req, res) => {
  try {
    const trees = await FamilyTree.find({ status: 'pending' })
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 });
    
    res.json(trees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Update tree root person
router.put('/:id', auth, async (req, res) => {
  try {
    const tree = await FamilyTree.findById(req.params.id);
    
    if (!tree) {
      return res.status(404).json({ error: 'Tree not found' });
    }

    // Check if user owns the tree
    if (tree.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update root person if provided
    if (req.body.rootPerson) {
      tree.rootPerson = { ...tree.rootPerson, ...req.body.rootPerson };
    }

    await tree.save();
    res.json(tree);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update node in tree
router.put('/:treeId/nodes/:nodeId', auth, async (req, res) => {
  try {
    const { treeId, nodeId } = req.params;
    
    const tree = await FamilyTree.findById(treeId);
    if (!tree) {
      return res.status(404).json({ error: 'Tree not found' });
    }

    // Check if user owns the tree
    if (tree.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Find and update the node
    const node = tree.nodes.id(nodeId);
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }

    // Update node fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== '_id') {
        node[key] = req.body[key];
      }
    });

    await tree.save();
    res.json(tree);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});




// Admin: Approve/reject tree
router.patch('/admin/:id/status', adminAuth, async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    
    const tree = await FamilyTree.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true }
    ).populate('userId', 'firstName lastName email');

    if (!tree) {
      return res.status(404).json({ error: 'Tree not found' });
    }

    res.json(tree);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;