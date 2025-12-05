import { Sex, StaffCategory } from "@prisma/client";
import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPhoneNumber, IsString, Min } from "class-validator";

export class CreateStaffDto {
	@IsNotEmpty({ message: "Имя не должно быть пустым" })
	@IsString({ message: "Имя должно быть строкой" })
	readonly firstName: string;

	@IsNotEmpty({ message: "Фамилия не должно быть пустым" })
	@IsString({ message: "Фамилия должно быть строкой" })
	readonly lastName: string;

	@IsOptional()
	@IsString({ message: "Отчество должно быть строкой" })
	readonly patronymic?: string;

	@IsNotEmpty({ message: "Дата рождения не должна быть пустой" })
	@IsString({ message: "Дата рождения должна быть строкой" })
	@IsDateString({}, { message: "Дата рождения должна быть формата YYYY-MM-DD" })
	readonly birthday: string;

	@IsNotEmpty({ message: "Пол не должен быть пустым" })
	@IsEnum(Sex, { message: "Несуществующий пол" })
	readonly sex: Sex;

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

	@IsNotEmpty({ message: "Зарплата не должна быть пустой" })
	@IsNumber({ maxDecimalPlaces: 2 }, { message: "Зарплата должна быть числом" })
	@Min(0.01, { message: "Зарплата должна быть не меньше 1" })
	readonly salary: number;

	@IsNotEmpty({ message: "Пол не должен быть пустым" })
	@IsEnum(StaffCategory, { message: "Несуществующий пол" })
	readonly category: StaffCategory;
}
