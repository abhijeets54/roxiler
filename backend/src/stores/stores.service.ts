import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storeRepository: Repository<Store>,
    private usersService: UsersService,
  ) {}

  async create(createStoreDto: CreateStoreDto): Promise<Store> {
    const owner = await this.usersService.findById(createStoreDto.ownerId);
    if (owner.role !== UserRole.STORE_OWNER) {
      throw new BadRequestException('Owner must be a store owner');
    }

    const store = this.storeRepository.create(createStoreDto);
    return this.storeRepository.save(store);
  }

  async findAll(filters?: { name?: string; address?: string }): Promise<Store[]> {
    const queryBuilder = this.storeRepository
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.ratings', 'ratings');

    if (filters) {
      if (filters.name) {
        queryBuilder.andWhere('store.name ILIKE :name', { name: `%${filters.name}%` });
      }
      if (filters.address) {
        queryBuilder.andWhere('store.address ILIKE :address', { address: `%${filters.address}%` });
      }
    }

    return queryBuilder.getMany();
  }

  async findById(id: string): Promise<Store> {
    const store = await this.storeRepository.findOne({
      where: { id },
      relations: ['ratings', 'owner'],
    });
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    return store;
  }

  async findByOwnerId(ownerId: string): Promise<Store[]> {
    return this.storeRepository.find({
      where: { ownerId },
      relations: ['ratings', 'ratings.user'],
    });
  }

  async updateAverageRating(storeId: string): Promise<void> {
    const store = await this.findById(storeId);
    const ratings = store.ratings;

    if (ratings.length === 0) {
      store.averageRating = 0;
    } else {
      const sum = ratings.reduce((acc, rating) => acc + rating.rating, 0);
      store.averageRating = Number((sum / ratings.length).toFixed(2));
    }

    await this.storeRepository.save(store);
  }

  async count(): Promise<number> {
    return this.storeRepository.count();
  }
}