import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { PolyclinicsService } from "./polyclinics.service";
import { CreatePolyclinicDto } from "./dto/create-polyclinic.dto";
import { UpdatePolyclinicDto } from "./dto/update-polyclinic.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class PolyclinicsController {
	constructor(private readonly polyclinicsService: PolyclinicsService) {}

	@Post()
	create(@Body() dto: CreatePolyclinicDto) {
		return this.polyclinicsService.create(dto);
	}

	@Get("filters")
	async filters() {
		return await this.polyclinicsService.filters();
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.polyclinicsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.polyclinicsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdatePolyclinicDto) {
		return this.polyclinicsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.polyclinicsService.remove(id);
	}
}
