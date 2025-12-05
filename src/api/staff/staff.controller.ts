import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { StaffService } from "./staff.service";
import { CreateStaffDto } from "./dto/create-staff.dto";
import { UpdateStaffDto } from "./dto/update-staff.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class StaffController {
	constructor(private readonly staffService: StaffService) {}

	@Post()
	create(@Body() dto: CreateStaffDto) {
		return this.staffService.create(dto);
	}

	@Get("filters")
	async filters() {
		return (await this.staffService.filters()).staff;
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.staffService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.staffService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateStaffDto) {
		return this.staffService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.staffService.remove(id);
	}
}
