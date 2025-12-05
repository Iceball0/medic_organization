import { Module } from "@nestjs/common";
import { PolyclinicsService } from "./polyclinics.service";
import { PolyclinicsController } from "./polyclinics.controller";
import { HospitalsModule } from "@api/hospitals/hospitals.module";

@Module({
	imports: [HospitalsModule],
	controllers: [PolyclinicsController],
	providers: [PolyclinicsService],
	exports: [PolyclinicsService],
})
export class PolyclinicsModule {}
