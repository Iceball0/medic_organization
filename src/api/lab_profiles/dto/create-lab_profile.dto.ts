import { LabProfileType } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsNumber, Min } from "class-validator";

export class CreateLabProfileDto {
	@IsNotEmpty({ message: "ID лаборатории не должен быть пустым" })
	@IsNumber({}, { message: "ID лаборатории должен быть числом" })
	@Min(1, { message: "ID лаборатории должен быть не меньше 1" })
	readonly labId: number;

	@IsNotEmpty({ message: "Профиль не должен быть пустым" })
	@IsEnum(LabProfileType, { message: "Несуществующий профиль" })
	readonly profile_type: LabProfileType;
}
