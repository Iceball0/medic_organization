import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { AmbulatoryVisitsService } from "./ambulatory_visits.service";
import { CreateAmbulatoryVisitDto } from "./dto/create-ambulatory_visit.dto";
import { UpdateAmbulatoryVisitDto } from "./dto/update-ambulatory_visit.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class AmbulatoryVisitsController {
	constructor(private readonly ambulatoryVisitsService: AmbulatoryVisitsService) {}

	@Post()
	create(@Body() dto: CreateAmbulatoryVisitDto) {
		return this.ambulatoryVisitsService.create(dto);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.ambulatoryVisitsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.ambulatoryVisitsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateAmbulatoryVisitDto) {
		return this.ambulatoryVisitsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.ambulatoryVisitsService.remove(id);
	}
}
