export const formatShortName = (lastName: string, firstName: string, patronymic?: string | null) => {
	return `${lastName} ${firstName.slice(0, 1)}.${patronymic ? ` ${patronymic?.slice(0, 1)}.` : ""}`;
};

export const fullYearsDiff = (from: Date, to: Date = new Date()): number => {
	let diff = to.getFullYear() - from.getFullYear();

	if (to.getMonth() < from.getMonth() || (to.getMonth() === from.getMonth() && to.getDate() < from.getDate())) diff--;
	return diff;
};

export const formatDate = (date: Date, format?: Intl.LocalesArgument) => date.toLocaleDateString(format ?? "ru-RU");

export const tableResults = (data: Record<string, unknown>[], params?: { excludeFields?: string[]; manual_value?: Record<string, unknown> }) => {
	if (!data.length) return {};

	const results = new Map<string, number>();
	for (const el of data)
		for (const key of Object.keys(el)) {
			if (typeof el[key] !== "number" || Object.hasOwn(params?.manual_value ?? {}, key) || (params?.excludeFields ?? ["id"]).includes(key)) continue;

			if (!results.has(key)) results.set(key, 0);
			results.set(key, results.get(key)! + el[key]);
		}

	const res: Record<string, unknown> = {};
	for (const key of Object.keys(data[0])) res[key] = results.get(key) ?? params?.manual_value?.[key] ?? "";
	return res;
};
