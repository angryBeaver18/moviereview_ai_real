import { Sequelize, DataTypes } from 'sequelize';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mysequelize from '../db/db-connect.js';

const User = mysequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user'
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
  
}, {
  timestamps: true,
  underscored: true, // Використовуємо snake_case для полів
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

// Статичні методи
User.getUsers = async function(options = {}) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'created_at',
    sortOrder = 'DESC',
    searchQuery = null,
    role = null,
    isDeleted = null,
    attributes = { exclude: ['password'] }
  } = options;

  const where = {};
  
  // Додаємо фільтри
  if (role) where.role = role;
  if (isDeleted !== null) where.is_deleted = isDeleted;
  
  // Пошук за запитом
  if (searchQuery) {
    where[Sequelize.Op.or] = [
      { name: { [Sequelize.Op.like]: `%${searchQuery}%` } },
    ];
  }

  try {
    const offset = (page - 1) * limit;
    const users = await User.findAndCountAll({
      where,
      attributes,
      order: [[sortBy, sortOrder]],
      limit,
      offset
    });

    return {
      results: users.rows,
      total_results: users.count,
      page,
      totalPages: Math.ceil(users.count / limit)
    };
  } catch (error) {
    console.error('Error getting users:', error);
    throw error;
  }
};

User.createUser = async function(userData) {
  try {
    const user = await User.create(userData);
    return user;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

User.findByEmail = async function(email) {
  try {
    return await User.findOne({ where: { email } });
  } catch (error) {
    console.error('Error finding user by email:', error);
    throw error;
  }
};

User.findById = async function(id) {
  try {
    return await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });
  } catch (error) {
    console.error('Error finding user by id:', error);
    throw error;
  }
};

User.deleteUser = async function(id) {
  try {
    const user = await User.findByPk(id);
    if (!user) throw new Error('User not found');
    
    // Генеруємо унікальний суфікс на основі часу
    const timestamp = new Date().getTime();
    
    if(user.is_deleted == 1) throw new Error('User already deleted');
    // Оновлюємо дані користувача
    await user.update({
      is_deleted: true,
      email: `deleted_${timestamp}_${user.email}`,
      name: `DELETED`
    });
    
    return user;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

User.updateUserRole = async function(id, role) {
  try {
    const user = await User.findByPk(id);
    if (!user) throw new Error('User not found');

    if (!['user', 'admin'].includes(role)) {
      throw new Error('Invalid role');
    }

    await user.update({ role });

    return await User.findById(id);
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

// Методи екземпляра
User.prototype.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    console.error('Error comparing passwords:', error);
    throw error;
  }
};

User.prototype.generateToken = function() {
  try {
    return jwt.sign(
      { 
        id: this.id, 
        email: this.email, 
        role: this.role,
        name: this.name
      },
      process.env.ACCESS_TOKEN_SECRET_KEY,
      { expiresIn: '24h' }
    );
  } catch (error) {
    console.error('Error generating token:', error);
    throw error;
  }
};

User.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password;
  return values;
};

export default User;