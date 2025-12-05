import { PageParamsDto } from "@app/common/dto";
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req } from "@nestjs/common";
import { CreateWardDto } from "./dto/create-ward.dto";
import { UpdateWardDto } from "./dto/update-ward.dto";
import { WardsService } from "./wards.service";
import type { Request } from "express";

@Controller()
export class WardsController {
	constructor(private readonly wardsService: WardsService) {}

	@Post()
	create(@Body() dto: CreateWardDto) {
		return this.wardsService.create(dto);
	}

	@Get("filters")
	async filters(@Query("hospitalId") hospital_id?: string, @Query("departmentId") department_id?: string) {
		return hospital_id
			? await this.wardsService.filters(+hospital_id, "hospital")
			: department_id
				? await this.wardsService.filters(+department_id, "department")
				: await this.wardsService.filters();
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.wardsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.wardsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateWardDto) {
		return this.wardsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.wardsService.remove(id);
	}
}
