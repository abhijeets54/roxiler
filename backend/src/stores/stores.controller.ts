import { Controller, Get, Post, Body, UseGuards, Query, Request } from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('stores')
@UseGuards(JwtAuthGuard)
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.SYSTEM_ADMIN)
  create(@Body() createStoreDto: CreateStoreDto) {
    return this.storesService.create(createStoreDto);
  }

  @Get()
  findAll(
    @Query('name') name?: string,
    @Query('address') address?: string,
  ) {
    const filters = { name, address };
    return this.storesService.findAll(filters);
  }

  @Get('my-stores')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STORE_OWNER)
  findMyStores(@Request() req) {
    return this.storesService.findByOwnerId(req.user.id);
  }

  @Get('count')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SYSTEM_ADMIN)
  count() {
    return this.storesService.count();
  }
}