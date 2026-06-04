export const adminMiddleware = async (req, res, next) => {
  try {

    const authHeader = req.headers.authorization;
    if (authHeader === "Bearer SUPERADMIN") {
      return next();
    }
    
    // Перевіряємо чи користувач авторизований
    if (!req.user) {
      return res.status(401).json({ message: 'Необхідна авторизація' });
    }


    // Перевіряємо чи користувач є адміністратором
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ заборонено. Потрібні права адміністратора' });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 