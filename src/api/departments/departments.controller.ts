import { PageParamsDto } from "@app/common/dto";
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req } from "@nestjs/common";
import { DepartmentsService } from "./departments.service";
import { CreateDepartmentDto } from "./dto/create-department.dto";
import { FindAllDepartments } from "./dto/departments-params.dto";
import { UpdateDepartmentDto } from "./dto/update-department.dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class DepartmentsController {
	constructor(private readonly departmentsService: DepartmentsService) {}

	@Post()
	create(@Body() dto: CreateDepartmentDto) {
		return this.departmentsService.create(dto);
	}

	@Get("filters")
	async filters(@Query("hospitalId") hospital_id?: string, @Query("buildingId") building_id?: string) {
		return hospital_id
			? await this.departmentsService.filters(+hospital_id, "hospital")
			: building_id
				? await this.departmentsService.filters(+building_id, "building")
				: await this.departmentsService.filters();
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllDepartments) {
		return this.departmentsService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.departmentsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.departmentsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateDepartmentDto) {
		return this.departmentsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.departmentsService.remove(id);
	}
}
