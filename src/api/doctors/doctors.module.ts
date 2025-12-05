import { Module } from "@nestjs/common";
import { DoctorsService } from "./doctors.service";
import { DoctorsController } from "./doctors.controller";
import { StaffModule } from "@api/staff/staff.module";
import { SpecialtiesModule } from "@api/specialties/specialties.module";

@Module({
	imports: [StaffModule, SpecialtiesModule],
	controllers: [DoctorsController],
	providers: [DoctorsService],
	exports: [DoctorsService],
})
export class DoctorsModule {}
