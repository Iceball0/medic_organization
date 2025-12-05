import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { EmploymentService } from "./employment.service";
import { CreateEmploymentDto } from "./dto/create-employment.dto";
import { UpdateEmploymentDto } from "./dto/update-employment.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class EmploymentController {
	constructor(private readonly employmentService: EmploymentService) {}

	@Post()
	create(@Body() dto: CreateEmploymentDto) {
		return this.employmentService.create(dto);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.employmentService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.employmentService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateEmploymentDto) {
		return this.employmentService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.employmentService.remove(id);
	}
}
