import { Module } from "@nestjs/common";
import { CabinetsService } from "./cabinets.service";
import { CabinetsController } from "./cabinets.controller";
import { PolyclinicsModule } from "@api/polyclinics/polyclinics.module";

@Module({
	imports: [PolyclinicsModule],
	controllers: [CabinetsController],
	providers: [CabinetsService],
	exports: [CabinetsService],
})
export class CabinetsModule {}
