import { ServiceStaffPosition } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsNumber, IsString, Min } from "class-validator";

export class CreateServiceStaffDto {
	@IsNotEmpty({ message: "ID сотрудника не должен быть пустым" })
	@IsNumber({}, { message: "ID сотрудника должен быть числом" })
	@Min(1, { message: "ID сотрудника должен быть не меньше 1" })
	readonly staffId: number;

	@IsNotEmpty({ message: "Специальность не должна быть пустой" })
	@IsEnum(ServiceStaffPosition, { message: "Несуществующая специальность" })
	readonly position: ServiceStaffPosition;

	@IsNotEmpty({ message: "Квалификация не должна быть пустой" })
	@IsString({ message: "Квалификация должна быть строкой" })
	readonly qualification: string;
}
