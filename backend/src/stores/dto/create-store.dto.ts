import { IsEmail, IsNotEmpty, IsString, MinLength, MaxLength, IsUUID } from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(20, { message: 'Name must be at least 20 characters long' })
  @MaxLength(60, { message: 'Name must not exceed 60 characters' })
  name: string;

  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(400, { message: 'Address must not exceed 400 characters' })
  address: string;

  @IsUUID()
  @IsNotEmpty()
  ownerId: string;
}