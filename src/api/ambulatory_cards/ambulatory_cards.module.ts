import { Module } from "@nestjs/common";
import { AmbulatoryCardsService } from "./ambulatory_cards.service";
import { AmbulatoryCardsController } from "./ambulatory_cards.controller";
import { PatientsModule } from "@api/patients/patients.module";
import { PolyclinicsModule } from "@api/polyclinics/polyclinics.module";

@Module({
	imports: [PatientsModule, PolyclinicsModule],
	controllers: [AmbulatoryCardsController],
	providers: [AmbulatoryCardsService],
	exports: [AmbulatoryCardsService],
})
export class AmbulatoryCardsModule {}
