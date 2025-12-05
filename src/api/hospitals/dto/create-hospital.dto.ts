import { IsEmail, IsNotEmpty, IsOptional, IsPhoneNumber, IsString } from "class-validator";

export class CreateHospitalDto {
	@IsNotEmpty({ message: "Название не должно быть пустым" })
	@IsString({ message: "Название должно быть строкой" })
	readonly title: string;

	@IsNotEmpty({ message: "Адрес не должен быть пустым" })
	@IsString({ message: "Адрес должен быть строкой" })
	readonly address: string;

	@IsOptional()
	@IsString({ message: "Номер телефона должен быть строкой" })
	@IsPhoneNumber(undefined, { message: "Неверный формат номера телефона" })
	readonly phone?: string;

	@IsOptional()
	@IsString({ message: "Электронная почта должна быть строкой" })
	@IsEmail({}, { message: "Неверный формат электронной почты" })
	readonly email?: string;
}
