import { LabsModule } from "@api/labs/labs.module";
import { Module } from "@nestjs/common";
import { LabProfilesController } from "./lab_profiles.controller";
import { LabProfilesService } from "./lab_profiles.service";

@Module({
	imports: [LabsModule],
	controllers: [LabProfilesController],
	providers: [LabProfilesService],
	exports: [LabProfilesService],
})
export class LabProfilesModule {}
