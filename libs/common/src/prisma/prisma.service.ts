import { ConfigService } from "@nestjs/config";
import { Injectable } from "@nestjs/common";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient {
	constructor(private readonly configService: ConfigService) {
		const adapter = new PrismaMariaDb({
			host: "mysql",
			user: configService.get("MYSQL_USER"),
			password: configService.get("MYSQL_PASSWORD"),
			database: configService.get("MYSQL_DATABASE"),
			connectionLimit: 5,
		});
		super({ adapter });
	}
}
