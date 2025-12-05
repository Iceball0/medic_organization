import { Module } from "@nestjs/common";
import { WardsService } from "./wards.service";
import { WardsController } from "./wards.controller";
import { DepartmentsModule } from "@api/departments/departments.module";

@Module({
	imports: [DepartmentsModule],
	controllers: [WardsController],
	providers: [WardsService],
	exports: [WardsService],
})
export class WardsModule {}
