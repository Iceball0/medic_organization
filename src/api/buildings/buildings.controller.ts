import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { BuildingsService } from "./buildings.service";
import { CreateBuildingDto } from "./dto/create-building.dto";
import { UpdateBuildingDto } from "./dto/update-building.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class BuildingsController {
	constructor(private readonly buildingsService: BuildingsService) {}

	@Post()
	create(@Body() dto: CreateBuildingDto) {
		return this.buildingsService.create(dto);
	}

	@Get("filters")
	async filters(@Query("hospitalId") hospital_id?: string) {
		return await this.buildingsService.filters(hospital_id ? +hospital_id : undefined);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.buildingsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.buildingsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateBuildingDto) {
		return this.buildingsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.buildingsService.remove(id);
	}
}
