import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";

export function Match<T extends object>(property: keyof T & string, validationOptions?: ValidationOptions) {
	return function (object: T, propertyName: string) {
		registerDecorator({
			target: object.constructor,
			propertyName,
			options: validationOptions,
			constraints: [property],
			validator: MatchConstraint,
		});
	};
}

@ValidatorConstraint({ name: "Match", async: false })
export class MatchConstraint implements ValidatorConstraintInterface {
	validate(value: unknown, args: ValidationArguments): boolean {
		const [relatedProperty] = args.constraints as [string];
		const dto = args.object as Record<string, unknown>;

		return dto?.[relatedProperty] === value;
	}

	defaultMessage(args: ValidationArguments): string {
		const [relatedProperty] = args.constraints as [string];
		return `${args.property} must match ${relatedProperty}`;
	}
}
