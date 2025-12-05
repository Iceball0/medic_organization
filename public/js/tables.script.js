$(document).ready(function () {
	let currentId;

	$("#itemModal").on("show.bs.modal", async function (e) {
		$("#item-form").attr("action", $(e.relatedTarget).attr("action"));

		if ($(e.relatedTarget).attr("action") === "edit") {
			$("#item-btn").html("Сохранить");
			$("#itemModalLabel").html("Редактировать");

			const url = $($("#item-form")[0]).data("url");
			const itmId = $(e.relatedTarget).parent().closest("tr").attr("item_id");

			const itemData = await ajaxPromise(`${url}/${itmId}`, "GET");
			const { id, ...item } = itemData;
			currentId = id;

			for (const key in item) {
				const input = $(`#item-form input[name="${key}"]`);
				const value = item[key];

				if (input.length) {
					const type = input.attr("type");

					if (type === "radio") {
						$(`#item-form input[name="${key}"][value="${value}"]`).prop("checked", true);
						continue;
					}
					if (type === "checkbox") {
						input.prop("checked", Boolean(value));
						continue;
					}
					if (key === "phone") {
						input.val(value.slice(value[0] === "+" ? 2 : 1));
						continue;
					}
					input.val(value);
					continue;
				}

				const select = $(`#item-form select[name="${key}"]`);
				if (select.length) {
					if ($(select).data("onlycreate")) $(select).prop("disabled", true);
					select.val(value);
					continue;
				}

				const textarea = $(`#item-form textarea[name="${key}"]`);
				if (textarea.length) {
					textarea.val(value);
					continue;
				}
			}

			$("#item-form").attr("action", "edit");
		} else if ($(e.relatedTarget).attr("action") === "add") {
			$("#item-btn").html("Добавить");
			$("#itemModalLabel").html("Создать");

			const $selects = $(`#item-form select`);
			for (const $select of $selects) $($select).prop("disabled", false);

			$("#item-form")[0].reset();
		}
	});

	$("#itemModal").on("hidden.bs.modal", async function (e) {
		const selectFilters = $("select[data-filter]");
		if (selectFilters.length)
			for (const selectFilter of selectFilters) {
				const $this = $(selectFilter);
				if (!$this.val()) continue;

				const filterName = $this.data("filter");
				const filterUrl = $this.data("filterurl");

				const $target = $(`select[id="${filterName}"]`);
				if ($target.length === 0) {
					console.warn("Select with id='" + filterName + "' not found");
					return;
				}

				ajaxPromise(filterUrl, "GET", {}).then((response) => {
					$target.empty();

					response.forEach((item) => {
						$target.append(`<option value="${item.value}">${item.text}</option>`);
					});
				});

				$this.val("");
			}
	});

	$(".deleteBtn").click(function () {
		$("#deleteItemSubmit").attr("item_id", $(this).parent().closest("tr").attr("item_id"));
	});

	$(".deleteBtn").click(function () {
		$("#deleteItemSubmit").attr("item_id", $(this).parent().closest("tr").attr("item_id"));
	});

	$("#deleteItemSubmit").click(function () {
		const url = $($("#item-form")[0]).data("url");
		const id = $(this).attr("item_id");

		ajaxPromise(`${url}/${id}`, "DELETE").then(() => location.reload());
	});

	$("#item-btn").click(() => {
		const phoneInput = $("#phone")[0];
		const phoneNumber = $("#phone").inputmask("unmaskedvalue");
		const isRequired = phoneInput?.hasAttribute("required");

		const phoneIsValid = !phoneInput || (!isRequired && !phoneNumber.length) || $("#phone").inputmask("isComplete");

		if (!$("#item-form")[0].checkValidity() || !phoneIsValid) {
			$("#item-form").addClass("was-validated");
			return;
		}

		$("#item-form").submit();
	});

	$("#item-form").submit(function (e) {
		e.preventDefault();
		const $form = $(this);
		const $phone = $("#phone");

		const data = $form.serializeArray().reduce((obj, item) => {
			const field = $form.find(`[name="${item.name}"]`);
			if (item.value === "" && !field.is("select[multiple]")) return obj;

			if (item.name === "phone") {
				if (!$phone?.inputmask("unmaskedvalue")) return obj;
				obj[item.name] = "+7" + $phone.inputmask("unmaskedvalue");
			} else if (field.is("select[multiple]")) {
				if (!obj[item.name]) obj[item.name] = [];
				if (item.value !== "") obj[item.name].push(Number(item.value));
				return obj;
			} else if (field.is('input[type="number"]') || (!isNaN(item.value) && field.is("select"))) obj[item.name] = Number(item.value);
			else if (field.is('input[type="checkbox"]')) obj[item.name] = item.value === "on";
			else obj[item.name] = item.value;
			return obj;
		}, {});

		const url = $form.data("url");
		const resUrl = $("#item-form").attr("action") === "edit" ? { type: "PATCH", url: `${url}/${currentId}` } : { type: "POST", url: url };

		ajaxPromise(resUrl.url, resUrl.type, data).then(() => location.reload());
	});

	$(document).on("change", "select[data-filter]", async function () {
		const $this = $(this);

		const filterName = $this.data("filter");
		const filterUrl = $this.data("filterurl");
		const value = $this.val();

		const $target = $(`select[id="${filterName}"]`);
		if ($target.length === 0) {
			console.warn("Select with id='" + filterName + "' not found");
			return;
		}

		ajaxPromise(filterUrl, "GET", value !== "" ? { [this.id]: value } : {}).then((response) => {
			$target.empty();

			response.forEach((item) => {
				$target.append(`<option value="${item.value}">${item.text}</option>`);
			});
		});
	});

	$("#phone").inputmask({
		mask: "+7 (999) 999-99-99",
		oncomplete: function () {
			const phoneInput = $("#phone")[0];
			const phoneNumber = $(phoneInput).inputmask("unmaskedvalue");
			const isRequired = phoneInput.hasAttribute("required");

			if (!phoneNumber) {
				if (isRequired) phoneInput.setCustomValidity("Поле обязательно для заполнения");
				else phoneInput.setCustomValidity("");
				return;
			}

			if (phoneNumber.length === 10) phoneInput[0].setCustomValidity("");
			else phoneInput[0].setCustomValidity("Введите корректный номер телефона");
		},
		onincomplete: function () {
			const phoneInput = $("#phone")[0];
			const phoneNumber = $(phoneInput).inputmask("unmaskedvalue");
			const isRequired = phoneInput.hasAttribute("required");

			if (!phoneNumber) {
				if (isRequired) phoneInput.setCustomValidity("Поле обязательно для заполнения");
				else phoneInput.setCustomValidity("");
				return;
			}

			phoneInput.setCustomValidity("Введите корректный номер телефона");
		},
	});

	/*----------------------------------------------------------------------------*/

	$(".clickable-row").on("click", function () {
		window.location = $(this).data("href");
	});

	$(".filter-form").on("submit", function (e) {
		e.preventDefault();

		const $form = $(this);
		const url = $form.data("url");

		let data = {};
		$form.find("input, select").each(function () {
			const name = $(this).attr("name");
			if (!name) return;

			const value = $(this).val();
			if (value !== "") data[name] = value;
		});

		ajaxPromise(`${url}/query`, "GET", data, true).then((res) => $form.parent().find(".table-container").html(res));
	});

	$(".filter-form .reset-btn").on("click", function () {
		const form = $(this).closest(".filter-form")[0];
		form.reset();

		// триггерим обновление таблицы
		$(form).trigger("submit");
	});
});
