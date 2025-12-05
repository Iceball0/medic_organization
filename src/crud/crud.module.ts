import { Module } from "@nestjs/common";
import { CrudService } from "./crud.service";
import { CrudController } from "./crud.controller";
import { ApiModule } from "@api/api.module";

@Module({
	imports: [ApiModule],
	controllers: [CrudController],
	providers: [CrudService],
	exports: [CrudService],
})
export class CrudModule {}
