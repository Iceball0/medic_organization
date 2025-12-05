import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { HospitalizationsService } from "./hospitalizations.service";
import { CreateHospitalizationDto } from "./dto/create-hospitalization.dto";
import { UpdateHospitalizationDto } from "./dto/update-hospitalization.dto";
import { FindAllHospitalizations } from "./dto/hospitalizations-params.dto";
import { PageParamsDto } from "@app/common/dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class HospitalizationsController {
	constructor(private readonly hospitalizationsService: HospitalizationsService) {}

	@Post()
	create(@Body() dto: CreateHospitalizationDto) {
		return this.hospitalizationsService.create(dto);
	}

	@Get("filters")
	async filters() {
		return (await this.hospitalizationsService.filters()).hospitalizations;
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllHospitalizations) {
		return this.hospitalizationsService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.hospitalizationsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.hospitalizationsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateHospitalizationDto) {
		return this.hospitalizationsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.hospitalizationsService.remove(id);
	}
}
