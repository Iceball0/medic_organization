import { Controller, Get, Param, ParseIntPipe, Redirect, Render, Req } from "@nestjs/common";
import { AppService } from "./app.service";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Public()
@Controller()
export class AppController {
	constructor(private readonly appService: AppService) {}

	@Get()
	@Render("index")
	root(@Req() req: Request) {
		return this.appService.hospitals(req);
	}

	@Get("hospitals")
	@Redirect("/")
	hospitals() {}

	@Get("hospitals/:id")
	@Render("hospital")
	hospital(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
		return this.appService.hospital(id, req);
	}

	@Get("polyclinics")
	@Render("polyclinics")
	polyclinics(@Req() req: Request) {
		return this.appService.polyclinics(req);
	}

	@Get("polyclinics/:id")
	@Render("polyclinic")
	polyclinic(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
		return this.appService.polyclinic(id, req);
	}

	@Get("doctors")
	@Render("doctors")
	doctors(@Req() req: Request) {
		return this.appService.doctors(req);
	}

	@Get("doctors/:id")
	@Render("doctor")
	doctor(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
		return this.appService.doctor(id, req);
	}

	@Get("labs")
	@Render("labs")
	labs(@Req() req: Request) {
		return this.appService.labs(req);
	}

	@Get("labs/:id")
	@Render("lab")
	lab(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
		return this.appService.lab(id, req);
	}

	@Get("service_staff")
	@Render("service_staffs")
	service_staffs(@Req() req: Request) {
		return this.appService.service_staffs(req);
	}

	@Get("service_staff/:id")
	@Render("service_staff")
	service_staff(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
		return this.appService.service_staff(id, req);
	}

	@Get("about")
	@Render("about")
	about(@Req() req: Request) {
		return this.appService.about(req);
	}
}
