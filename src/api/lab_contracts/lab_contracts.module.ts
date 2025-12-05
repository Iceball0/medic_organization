import { Module } from "@nestjs/common";
import { LabContractsService } from "./lab_contracts.service";
import { LabContractsController } from "./lab_contracts.controller";
import { LabsModule } from "@api/labs/labs.module";
import { HospitalsModule } from "@api/hospitals/hospitals.module";
import { PolyclinicsModule } from "@api/polyclinics/polyclinics.module";

@Module({
	imports: [LabsModule, HospitalsModule, PolyclinicsModule],
	controllers: [LabContractsController],
	providers: [LabContractsService],
	exports: [LabContractsService],
})
export class LabContractsModule {}
