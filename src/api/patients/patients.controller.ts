import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { PatientsService } from "./patients.service";
import { CreatePatientDto } from "./dto/create-patient.dto";
import { UpdatePatientDto } from "./dto/update-patient.dto";
import { FindAllPatients } from "./dto/patients-params.dto";
import { PageParamsDto } from "@app/common/dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class PatientsController {
	constructor(private readonly patientsService: PatientsService) {}

	@Post()
	create(@Body() dto: CreatePatientDto) {
		return this.patientsService.create(dto);
	}

	@Get("filters")
	async filters() {
		return await this.patientsService.filters();
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllPatients) {
		return this.patientsService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.patientsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.patientsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdatePatientDto) {
		return this.patientsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.patientsService.remove(id);
	}
}
