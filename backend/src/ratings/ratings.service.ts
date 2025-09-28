import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { StoresService } from '../stores/stores.service';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingRepository: Repository<Rating>,
    private storesService: StoresService,
  ) {}

  async create(createRatingDto: CreateRatingDto, userId: string): Promise<Rating> {
    const existingRating = await this.ratingRepository.findOne({
      where: { userId, storeId: createRatingDto.storeId },
    });

    if (existingRating) {
      throw new ConflictException('You have already rated this store');
    }

    const rating = this.ratingRepository.create({
      ...createRatingDto,
      userId,
    });

    const savedRating = await this.ratingRepository.save(rating);
    await this.storesService.updateAverageRating(createRatingDto.storeId);

    return savedRating;
  }

  async update(ratingId: string, updateRatingDto: UpdateRatingDto, userId: string): Promise<Rating> {
    const rating = await this.ratingRepository.findOne({
      where: { id: ratingId, userId },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found or you are not authorized to update it');
    }

    rating.rating = updateRatingDto.rating;
    const updatedRating = await this.ratingRepository.save(rating);
    await this.storesService.updateAverageRating(rating.storeId);

    return updatedRating;
  }

  async findByUserAndStore(userId: string, storeId: string): Promise<Rating | null> {
    return this.ratingRepository.findOne({
      where: { userId, storeId },
    });
  }

  async findByStore(storeId: string): Promise<Rating[]> {
    return this.ratingRepository.find({
      where: { storeId },
      relations: ['user'],
    });
  }

  async count(): Promise<number> {
    return this.ratingRepository.count();
  }
}