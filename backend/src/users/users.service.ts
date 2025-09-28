import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create(createUserDto);
    return this.userRepository.save(user);
  }

  async findAll(filters?: { name?: string; email?: string; address?: string; role?: UserRole }): Promise<User[]> {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (filters) {
      if (filters.name) {
        queryBuilder.andWhere('user.name ILIKE :name', { name: `%${filters.name}%` });
      }
      if (filters.email) {
        queryBuilder.andWhere('user.email ILIKE :email', { email: `%${filters.email}%` });
      }
      if (filters.address) {
        queryBuilder.andWhere('user.address ILIKE :address', { address: `%${filters.address}%` });
      }
      if (filters.role) {
        queryBuilder.andWhere('user.role = :role', { role: filters.role });
      }
    }

    return queryBuilder.getMany();
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async updatePassword(id: string, hashedPassword: string): Promise<User> {
    await this.userRepository.update(id, { password: hashedPassword });
    return this.findById(id);
  }

  async count(): Promise<number> {
    return this.userRepository.count();
  }

  async getStoreOwners(): Promise<User[]> {
    return this.userRepository.find({ where: { role: UserRole.STORE_OWNER } });
  }
}