import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsPhoneNumber, IsString, Min } from "class-validator";

export class CreatePolyclinicDto {
	@IsNotEmpty({ message: "Название не должно быть пустым" })
	@IsString({ message: "Название должно быть строкой" })
	readonly title: string;

	@IsOptional()
	@IsString({ message: "Адрес должен быть строкой" })
	readonly address?: string;

	@IsOptional()
	@IsString({ message: "Номер телефона должен быть строкой" })
	@IsPhoneNumber(undefined, { message: "Неверный формат номера телефона" })
	readonly phone?: string;

	@IsOptional()
	@IsString({ message: "Электронная почта должна быть строкой" })
	@IsEmail({}, { message: "Неверный формат электронной почты" })
	readonly email?: string;

	@IsOptional()
	@IsNumber({}, { message: "ID больницы должен быть числом" })
	@Min(1, { message: "ID больницы должен быть не меньше 1" })
	readonly hospitalId?: number;
}
