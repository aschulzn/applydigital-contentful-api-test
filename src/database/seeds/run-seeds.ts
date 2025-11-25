import { AppDataSource } from '../data-source';
import { AdminUser1732477300000 } from './1732477300000-AdminUser';

async function runSeeds() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();

    console.log('Running seeds...');

    // Run AdminUser seed
    const adminUserSeed = new AdminUser1732477300000();
    await adminUserSeed.up(AppDataSource.createQueryRunner());
    console.log('✓ AdminUser seed completed');

    console.log('All seeds completed successfully!');
    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('Error running seeds:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

void runSeeds();
