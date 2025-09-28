import { Controller, Post, Put, Body, UseGuards, Request, Param, Get, UnauthorizedException } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('ratings')
@UseGuards(JwtAuthGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.NORMAL_USER)
  create(@Body() createRatingDto: CreateRatingDto, @Request() req) {
    return this.ratingsService.create(createRatingDto, req.user.id);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.NORMAL_USER)
  update(@Param('id') id: string, @Body() updateRatingDto: UpdateRatingDto, @Request() req) {
    return this.ratingsService.update(id, updateRatingDto, req.user.id);
  }

  @Get('store/:storeId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STORE_OWNER)
  findByStore(@Param('storeId') storeId: string) {
    return this.ratingsService.findByStore(storeId);
  }

  @Get('user/:userId/store/:storeId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.NORMAL_USER)
  findUserRatingForStore(@Param('userId') userId: string, @Param('storeId') storeId: string, @Request() req) {
    // Ensure user can only access their own ratings
    if (req.user.id !== userId) {
      throw new UnauthorizedException('You can only access your own ratings');
    }
    return this.ratingsService.findByUserAndStore(userId, storeId);
  }

  @Get('count')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SYSTEM_ADMIN)
  count() {
    return this.ratingsService.count();
  }
}