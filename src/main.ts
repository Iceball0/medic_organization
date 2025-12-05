import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { NestExpressApplication } from "@nestjs/platform-express";
import { join } from "path";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { engine } from "express-handlebars";
import { ExpressAppHolder } from "@app/common";
import session from "express-session";
import cookieParser from "cookie-parser";

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	const configService = app.get(ConfigService);

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true, // this will remove any additional properties that are not in the input
			forbidNonWhitelisted: true, // this will throw an error if there are any additional properties that are not in the input
			transform: true, // this will transform the incoming data to the type of the input
			// transformOptions: { enableImplicitConversion: true },
		}),
	);

	app.useStaticAssets(join(__dirname, "..", "public"));
	app.setBaseViewsDir(join(__dirname, "..", "views"));

	app.engine(
		"hbs",
		engine({
			extname: ".hbs",
			defaultLayout: "main",
			layoutsDir: join(__dirname, "..", "views", "layouts"),
			partialsDir: join(__dirname, "..", "views", "partials"),
			helpers: {
				eq: (a: unknown, b: unknown) => a === b,
				neq: (a: unknown, b: unknown) => a !== b,
				gt: (a: string | number, b: string | number) => a > b,
				gte: (a: string | number, b: string | number) => a >= b,
				lt: (a: string | number, b: string | number) => a < b,
				lte: (a: string | number, b: string | number) => a <= b,
				and: (a: unknown, b: unknown) => a && b,
				or: (a: unknown, b: unknown) => a || b,
				not: (a: unknown) => !a,
				array: (...args: unknown[]) => args.slice(0, -1),
				toArray: (obj: object, excludeFields: unknown) => {
					const fields: string[] = Array.isArray(excludeFields) && excludeFields.length ? (excludeFields as string[]) : ["id"];
					const values = Object.entries(obj)
						.filter(([key]) => !fields.includes(key))
						.map(([, value]: [string, unknown]) => value);
					return values;
				},
				toIndexedArray: (obj: object, excludeFields: unknown) => {
					const fields: string[] = Array.isArray(excludeFields) && excludeFields.length ? (excludeFields as string[]) : ["id"];
					const values = Object.entries(obj)
						.filter(([key]) => !fields.includes(key))
						.map(([i, value]: [string, unknown]) => ({ index: i, value }));
					return values;
				},
				toPair: (arr1: string[], arr2: string[]) => {
					const result: { column: string; data: string }[] = [];
					for (let i = 0; i < arr1.length; i++) result.push({ column: arr1[i], data: arr2[i] });
					return result;
				},
				isNotEmpty: (arr: unknown[]) => arr && !!arr.length,
				isEmpty: (arr: unknown[]) => arr && !arr.length,
				isNotEmptyObj: (obj: object) => obj && !!Object.keys(obj).length,
				isEmptyObj: (obj: object) => obj && !Object.keys(obj).length,
				len: (arr: unknown[]) => arr.length,
				log: (obj: object) => console.dir(obj, { depth: null }),
				coalesce: (...args: unknown[]) => {
					const options = args.slice(0, -1);
					for (const v of options) if (v !== null && v !== undefined && v !== "") return v;
					return null;
				},
				concat: (...args: (number | string)[]) => {
					const options = args.slice(0, -1);
					let sum = "";
					for (const v of options) sum += String(v);
					return sum;
				},
				hasStr: (str: string | string[], substr: string) => {
					if (!str || !str.length) return false;
					return str.includes(substr);
				},
			},
		}),
	);
	app.setViewEngine("hbs");

	app.use(
		session({
			secret: configService.get("SESSION_SECRET")!,
			resave: false,
			saveUninitialized: false,
			cookie: {
				httpOnly: true,
				maxAge: 1000 * 60 * 60, // 1h default
			},
		}),
	);
	app.use(cookieParser());

	// для инжекта в RenderService
	const holder = app.get(ExpressAppHolder);
	holder.setApp(app);

	const PORT = configService.get<number>("PORT") || 8000;
	await app.listen(PORT, () => {
		console.log(`Server started on port ${PORT}`);
	});
}

bootstrap();
