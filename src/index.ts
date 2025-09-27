import 'reflect-metadata';
import dotenv from 'dotenv';
dotenv.config();

import { AppDataSource } from '@/data-source';
import app from './app';

const PORT = process.env.PORT || 3000;

AppDataSource.initialize()
  .then(async () => {
    console.log('DataSource initialized');
    app.listen(PORT, () => {
      console.log(`Digital Freight Matcher API running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Data Source initialization error', err);
    process.exit(1);
  });
