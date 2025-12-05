import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { ServiceStaffService } from "./service_staff.service";
import { CreateServiceStaffDto } from "./dto/create-service_staff.dto";
import { UpdateServiceStaffDto } from "./dto/update-service_staff.dto";
import { FindAllServiceStaff } from "./dto/service_staff-params.dto";
import { PageParamsDto } from "@app/common/dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class ServiceStaffController {
	constructor(private readonly serviceStaffService: ServiceStaffService) {}

	@Post()
	create(@Body() dto: CreateServiceStaffDto) {
		return this.serviceStaffService.create(dto);
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllServiceStaff) {
		return this.serviceStaffService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.serviceStaffService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.serviceStaffService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateServiceStaffDto) {
		return this.serviceStaffService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.serviceStaffService.remove(id);
	}
}
