import { Module } from "@nestjs/common";
import { EmploymentService } from "./employment.service";
import { EmploymentController } from "./employment.controller";
import { StaffModule } from "@api/staff/staff.module";
import { DepartmentsModule } from "@api/departments/departments.module";
import { CabinetsModule } from "@api/cabinets/cabinets.module";

@Module({
	imports: [StaffModule, DepartmentsModule, CabinetsModule],
	controllers: [EmploymentController],
	providers: [EmploymentService],
	exports: [EmploymentService],
})
export class EmploymentModule {}
