import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Min, IsNotEmpty } from 'class-validator';

export class CreateInventoryDto {
  @ApiProperty({ example: 'Whey Protein' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Supplements' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: 25 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  stock: number;

  @ApiProperty({ example: 5500 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  price: number;

  @ApiProperty({ example: 'kg' })
  @IsString()
  @IsNotEmpty()
  unit: string;
}

export class UpdateInventoryDto {
  @ApiProperty({ example: 'Whey Protein', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'Supplements', required: false })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ example: 25, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  stock?: number;

  @ApiProperty({ example: 5500, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  price?: number;

  @ApiProperty({ example: 'kg', required: false })
  @IsString()
  @IsOptional()
  unit?: string;
}
