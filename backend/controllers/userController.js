import User from '../models/user.js';
import mailValidator from 'email-validator';

export const signupUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!mailValidator.validate(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.createUser({ name, email, password });
    const token = user.generateToken();

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const signinUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    const token = user.generateToken();

    res.json({
      message: 'Signin successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      }
    });

  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const { user_id } = req.params;
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        created_at: user.created_at,
      }
    });

  } catch (error) {
    console.error('Profile load error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const deleteUserAccount = async (req, res) => {
  try {
    if(req.user.id == req.params.user_id || req.user.role == 'admin'){
      await User.deleteUser(req.user.id);
      return res.json({ message: 'Account deleted successfully' });
    }
    else{
      return res.json({ message: 'You cant delete this account' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, searchQuery = null } = req.query;
    
    const users = await User.getUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      searchQuery,
      attributes: ['id', 'name', 'created_at']
    });

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, searchQuery = null, role = null, isDeleted = false} = req.query;
    
    const users = await User.getUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      searchQuery,
      role,
      isDeleted,
      attributes: ['id', 'name', 'email', 'role', 'is_deleted', 'created_at', 'updated_at']
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUserById = async (req, res) => {
  try {
    await User.deleteUser(req.params.user_id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { role } = req.body;

    const updatedUser = await User.updateUserRole(user_id, role);
    
    res.json({
      message: 'User role updated successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        updated_at: updatedUser.updated_at
      }
    });
  } catch (error) {
    console.error('Update user role error:', error);
    
    if (error.message === 'User not found') {
      return res.status(404).json({ message: error.message });
    }
    
    if (error.message === 'Invalid role') {
      return res.status(400).json({ message: error.message });
    }
    
    res.status(500).json({ message: error.message });
  }
};



///////
// export const deleteUserById = async (req, res) => {
//   try {
//     if(req.user.id == req.params.user_id || req.user.role == 'admin'){
//       await User.deleteUser(req.params.user_id);
//       res.json({ message: 'User deleted successfully' });
//     }
//     res.json({massage: 'You can`t delete this user'})
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };
///////