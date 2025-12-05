import { Injectable, OnModuleInit } from "@nestjs/common";
import { Express } from "express";
import { ExpressAppHolder } from "../expressApp/expressApp.service";

@Injectable()
export class RenderService implements OnModuleInit {
	private express: Express;

	constructor(private readonly holder: ExpressAppHolder) {}

	onModuleInit() {
		const app = this.holder.getApp();
		this.express = app.getHttpAdapter().getInstance();
	}

	render(view: string, data: object): Promise<string> {
		return new Promise((resolve, reject) => {
			this.express.render(view, { ...data, layout: false }, (err, html) => {
				if (err) reject(err);
				else resolve(html);
			});
		});
	}
}
