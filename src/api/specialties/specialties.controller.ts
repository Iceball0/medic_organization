import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { SpecialtiesService } from "./specialties.service";
import { CreateSpecialtyDto } from "./dto/create-specialty.dto";
import { UpdateSpecialtyDto } from "./dto/update-specialty.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class SpecialtiesController {
	constructor(private readonly specialtiesService: SpecialtiesService) {}

	@Post()
	create(@Body() dto: CreateSpecialtyDto) {
		return this.specialtiesService.create(dto);
	}

	@Get("filters")
	async filters() {
		return await this.specialtiesService.filters();
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.specialtiesService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.specialtiesService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateSpecialtyDto) {
		return this.specialtiesService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.specialtiesService.remove(id);
	}
}
