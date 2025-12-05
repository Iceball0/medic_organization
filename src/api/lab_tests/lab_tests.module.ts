import { Module } from "@nestjs/common";
import { LabTestsService } from "./lab_tests.service";
import { LabTestsController } from "./lab_tests.controller";
import { LabProfilesModule } from "@api/lab_profiles/lab_profiles.module";
import { PatientsModule } from "@api/patients/patients.module";

@Module({
	imports: [LabProfilesModule, PatientsModule],
	controllers: [LabTestsController],
	providers: [LabTestsService],
	exports: [LabTestsService],
})
export class LabTestsModule {}
