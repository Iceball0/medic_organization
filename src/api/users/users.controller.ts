import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Req } from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { PageParamsDto } from "@app/common/dto";
import { Roles } from "@app/common/decorators";
import type { Request } from "express";

@Roles("admin")
@Controller()
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Post()
	create(@Body() dto: CreateUserDto) {
		return this.usersService.create(dto);
	}

	@Get()
	findAll(@Param() params: PageParamsDto, @Req() req: Request) {
		return this.usersService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.usersService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
		return this.usersService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.usersService.remove(id);
	}
}
