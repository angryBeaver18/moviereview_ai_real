import { Sequelize } from 'sequelize';
import tedious from 'tedious';

const mysequelize = new Sequelize('MovieReview_db', 'AppLogin', 'AppLogin', {
  host: 'localhost',
  dialect: 'mssql',
  dialectModule: tedious,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },
  logging: console.log
});

// Test the connection
mysequelize.authenticate()
  .then(() => {
    console.log('Connection to database has been established successfully.');
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
  });

mysequelize.sync({ force: false })
  .then(() => {
    console.log('Database synchronized');
  })
  .catch((err) => {
    console.error('Error: Database is not synchronized:', err);
  });

export default mysequelize;