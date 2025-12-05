import { Module } from "@nestjs/common";
import { ExpressAppHolder } from "./expressApp.service";

@Module({
	providers: [ExpressAppHolder],
	exports: [ExpressAppHolder],
})
export class ExpressAppModule {}
