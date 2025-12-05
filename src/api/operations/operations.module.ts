import { Module } from "@nestjs/common";
import { OperationsService } from "./operations.service";
import { OperationsController } from "./operations.controller";
import { HospitalizationsModule } from "@api/hospitalizations/hospitalizations.module";
import { PatientsModule } from "@api/patients/patients.module";
import { DoctorsModule } from "@api/doctors/doctors.module";

@Module({
	imports: [HospitalizationsModule, PatientsModule, DoctorsModule],
	controllers: [OperationsController],
	providers: [OperationsService],
	exports: [OperationsService],
})
export class OperationsModule {}
