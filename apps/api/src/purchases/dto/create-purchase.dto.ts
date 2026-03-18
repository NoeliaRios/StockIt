import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsInt, IsNumber, IsString, Min, ValidateNested } from "class-validator";

class CreatePurchaseItemDto {
  @IsString()
  productId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  cost!: number;
}

export class CreatePurchaseDto {
  @IsString()
  supplierName!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseItemDto)
  items!: CreatePurchaseItemDto[];
}