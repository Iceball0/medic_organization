import { Controller, Get, Query, Render, Req } from "@nestjs/common";
import { CrudService } from "./crud.service";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";
import { Roles } from "@app/common/decorators";

@Controller("crud")
export class CrudController {
	constructor(private readonly crudService: CrudService) {}

	@Get("hospitals")
	@Render("crud")
	hospitals(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.hospitals(params, req);
	}

	@Get("buildings")
	@Render("crud")
	buildings(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.buildings(params, req);
	}

	@Get("departments")
	@Render("crud")
	departments(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.departments(params, req);
	}

	@Get("wards")
	@Render("crud")
	wards(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.wards(params, req);
	}

	@Get("polyclinics")
	@Render("crud")
	polyclinics(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.polyclinics(params, req);
	}

	@Get("cabinets")
	@Render("crud")
	cabinets(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.cabinets(params, req);
	}

	@Get("ambulatory-cards")
	@Render("crud")
	ambulatoryCards(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.ambulatoryCards(params, req);
	}

	@Get("ambulatory-visits")
	@Render("crud")
	ambulatoryVisits(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.ambulatoryVisits(params, req);
	}

	@Get("hospitalizations")
	@Render("crud")
	hospitalizations(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.hospitalizations(params, req);
	}

	@Get("operations")
	@Render("crud")
	operations(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.operations(params, req);
	}

	@Get("employment")
	@Render("crud")
	employment(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.employment(params, req);
	}

	@Get("staff")
	@Render("crud")
	staff(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.staff(params, req);
	}

	@Get("service-staff")
	@Render("crud")
	serviceStaff(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.serviceStaff(params, req);
	}

	@Get("doctors")
	@Render("crud")
	doctors(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.doctors(params, req);
	}

	@Get("specialties")
	@Render("crud")
	specialties(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.specialties(params, req);
	}

	@Get("labs")
	@Render("crud")
	labs(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.labs(params, req);
	}

	@Get("lab-profiles")
	@Render("crud")
	labProfiles(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.labProfiles(params, req);
	}

	@Get("lab-tests")
	@Render("crud")
	labTests(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.labTests(params, req);
	}

	@Get("lab-contracts")
	@Render("crud")
	labContracts(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.labContracts(params, req);
	}

	@Get("patients")
	@Render("crud")
	patients(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.patients(params, req);
	}

	@Roles("admin")
	@Get("users")
	@Render("crud")
	users(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.crudService.users(params, req);
	}
}
