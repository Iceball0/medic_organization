import { Module } from "@nestjs/common";
import { HospitalizationsService } from "./hospitalizations.service";
import { HospitalizationsController } from "./hospitalizations.controller";
import { PatientsModule } from "@api/patients/patients.module";
import { WardsModule } from "@api/wards/wards.module";
import { DoctorsModule } from "@api/doctors/doctors.module";

@Module({
	imports: [PatientsModule, WardsModule, DoctorsModule],
	controllers: [HospitalizationsController],
	providers: [HospitalizationsService],
	exports: [HospitalizationsService],
})
export class HospitalizationsModule {}
