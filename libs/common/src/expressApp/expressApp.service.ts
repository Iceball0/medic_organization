import { Injectable } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";

@Injectable()
export class ExpressAppHolder {
	private app: NestExpressApplication;

	setApp(app: NestExpressApplication) {
		this.app = app;
	}

	getApp(): NestExpressApplication {
		return this.app;
	}
}
