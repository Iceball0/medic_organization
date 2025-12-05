import { IsNotEmpty, IsString } from "class-validator";

export class CreateLabDto {
	@IsNotEmpty({ message: "Название не должно быть пустым" })
	@IsString({ message: "Название должно быть строкой" })
	readonly title: string;
}
