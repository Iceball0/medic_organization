import { Module } from "@nestjs/common";
import { AmbulatoryVisitsService } from "./ambulatory_visits.service";
import { AmbulatoryVisitsController } from "./ambulatory_visits.controller";
import { PatientsModule } from "@api/patients/patients.module";
import { CabinetsModule } from "@api/cabinets/cabinets.module";
import { AmbulatoryCardsModule } from "@api/ambulatory_cards/ambulatory_cards.module";

@Module({
	imports: [AmbulatoryCardsModule, PatientsModule, CabinetsModule],
	controllers: [AmbulatoryVisitsController],
	providers: [AmbulatoryVisitsService],
	exports: [AmbulatoryVisitsService],
})
export class AmbulatoryVisitsModule {}
