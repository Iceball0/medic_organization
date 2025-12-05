import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { DoctorsService } from "./doctors.service";
import { CreateDoctorDto } from "./dto/create-doctor.dto";
import { UpdateDoctorDto } from "./dto/update-doctor.dto";
import { FindAllDoctors } from "./dto/doctors-params.dto";
import { PageParamsDto } from "@app/common/dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class DoctorsController {
	constructor(private readonly doctorsService: DoctorsService) {}

	@Post()
	create(@Body() dto: CreateDoctorDto) {
		return this.doctorsService.create(dto);
	}

	@Get("filters")
	async filters() {
		return (await this.doctorsService.filters()).doctors;
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllDoctors) {
		return this.doctorsService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.doctorsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.doctorsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateDoctorDto) {
		return this.doctorsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.doctorsService.remove(id);
	}
}
