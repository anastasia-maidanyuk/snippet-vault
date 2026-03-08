import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsEnum,
  MaxLength,
  ArrayMaxSize,
} from 'class-validator';
import { SnippetType } from './snippet.schema';

export class CreateSnippetDto {
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Content is required' })
  @MaxLength(10000, { message: 'Content must not exceed 10000 characters' })
  content: string;

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  @ArrayMaxSize(20, { message: 'Maximum 20 tags allowed' })
  tags?: string[];

  @IsEnum(SnippetType, { message: 'Type must be link, note, or command' })
  @IsOptional()
  type?: SnippetType;
}

export class UpdateSnippetDto {
  @IsString()
  @IsOptional()
  @MaxLength(200)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10000)
  content?: string;

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  tags?: string[];

  @IsEnum(SnippetType)
  @IsOptional()
  type?: SnippetType;
}

export class QuerySnippetDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  tag?: string;

  @IsOptional()
  page?: string;

  @IsOptional()
  limit?: string;
}
