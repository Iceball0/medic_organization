import { Global, Module } from "@nestjs/common";
import { RenderService } from "./render.service";
import { ExpressAppModule } from "../expressApp/expressApp.module";

@Global()
@Module({
	imports: [ExpressAppModule],
	providers: [RenderService],
	exports: [RenderService],
})
export class RenderModule {}
