import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req } from "@nestjs/common";
import { HospitalsService } from "./hospitals.service";
import { CreateHospitalDto } from "./dto/create-hospital.dto";
import { UpdateHospitalDto } from "./dto/update-hospital.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class HospitalsController {
	constructor(private readonly hospitalsService: HospitalsService) {}

	@Post()
	create(@Body() dto: CreateHospitalDto) {
		return this.hospitalsService.create(dto);
	}

	@Get("filters")
	async filters() {
		return await this.hospitalsService.filters();
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.hospitalsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.hospitalsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateHospitalDto) {
		return this.hospitalsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.hospitalsService.remove(id);
	}
}
