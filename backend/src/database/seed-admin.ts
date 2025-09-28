import { DataSource } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
  ssl: false,
});

async function seedAdmin() {
  try {
    await dataSource.initialize();
    console.log('Data Source has been initialized!');

    const userRepository = dataSource.getRepository(User);

    // Check if admin already exists
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@example.com' },
    });

    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    const admin = userRepository.create({
      name: 'System Administrator Account',
      email: 'admin@example.com',
      password: hashedPassword,
      address: '123 Admin Street, Admin City, Admin State 12345',
      role: UserRole.SYSTEM_ADMIN,
    });

    await userRepository.save(admin);
    console.log('Admin user created successfully');
    console.log('Email: admin@example.com');
    console.log('Password: Admin123!');

  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    await dataSource.destroy();
  }
}

seedAdmin();