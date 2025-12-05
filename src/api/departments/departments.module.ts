import { Module } from "@nestjs/common";
import { DepartmentsService } from "./departments.service";
import { DepartmentsController } from "./departments.controller";
import { BuildingsModule } from "@api/buildings/buildings.module";

@Module({
	imports: [BuildingsModule],
	controllers: [DepartmentsController],
	providers: [DepartmentsService],
	exports: [DepartmentsService],
})
export class DepartmentsModule {}
