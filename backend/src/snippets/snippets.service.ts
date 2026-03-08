import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId, FilterQuery } from 'mongoose';
import { Snippet, SnippetDocument } from './snippet.schema';
import { CreateSnippetDto, UpdateSnippetDto, QuerySnippetDto } from './snippet.dto';

@Injectable()
export class SnippetsService {
  constructor(
    @InjectModel(Snippet.name) private snippetModel: Model<SnippetDocument>,
  ) {}

  async create(dto: CreateSnippetDto): Promise<SnippetDocument> {
    const snippet = new this.snippetModel({
      ...dto,
      tags: dto.tags ?? [],
      type: dto.type ?? 'note',
    });
    return snippet.save();
  }

  async findAll(query: QuerySnippetDto): Promise<{
    data: SnippetDocument[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = Math.max(1, parseInt(query.page ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit ?? '10', 10) || 10));
    const skip = (page - 1) * limit;

    const filter: FilterQuery<SnippetDocument> = {};

    if (query.q && query.q.trim()) {
      filter.$text = { $search: query.q.trim() };
    }

    if (query.tag && query.tag.trim()) {
      filter.tags = query.tag.trim();
    }

    let dbQuery = this.snippetModel.find(filter);

    if (query.q && query.q.trim()) {
      dbQuery = dbQuery.select({ score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } });
    } else {
      dbQuery = dbQuery.sort({ createdAt: -1 });
    }

    const [data, total] = await Promise.all([
      dbQuery.skip(skip).limit(limit).exec(),
      this.snippetModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<SnippetDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Invalid ID format: ${id}`);
    }

    const snippet = await this.snippetModel.findById(id).exec();
    if (!snippet) {
      throw new NotFoundException(`Snippet with ID "${id}" not found`);
    }
    return snippet;
  }

  async update(id: string, dto: UpdateSnippetDto): Promise<SnippetDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Invalid ID format: ${id}`);
    }

    const snippet = await this.snippetModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();

    if (!snippet) {
      throw new NotFoundException(`Snippet with ID "${id}" not found`);
    }
    return snippet;
  }

  async remove(id: string): Promise<void> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Invalid ID format: ${id}`);
    }

    const result = await this.snippetModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Snippet with ID "${id}" not found`);
    }
  }

  async getAllTags(): Promise<string[]> {
    const result = await this.snippetModel.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags' } },
      { $sort: { _id: 1 } },
    ]);
    return result.map((r) => r._id);
  }
}
