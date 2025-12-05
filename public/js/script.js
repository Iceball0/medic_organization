const errBox = $("#error-container");
const openedModals = [];

function ajaxPromise(url, type, data, returnRaw = false) {
	const loader = new bootstrap.Modal(document.getElementById("loader"), {
		backdrop: "static",
		keyboard: false,
	});

	loader.show();

	return new Promise((resolve, reject) => {
		$.ajax({
			url: "/api" + url,
			type,
			...(!returnRaw ? { dataType: "json" } : {}),
			contentType: "application/json",
			data: type === "GET" ? data : JSON.stringify(data),

			success: function (response) {
				console.log(response);
				errBox.html();
				resolve(response);
			},

			error: function (err) {
				console.log(err);

				const message = err.responseJSON?.message;
				if (message) errBox.html(Array.isArray(message) ? message.map((err) => generateMsg(err)).join("\n") : generateMsg(message));

				let modal;
				while ((modal = openedModals.pop())) modal.hide();

				reject(err);
			},

			complete: function () {
				loader.hide();
			},
		});
	});
}

function parseAndFormatDate(dateString) {
	const parsedDate = Date.parse(dateString);

	if (!isNaN(parsedDate)) {
		const date = new Date(parsedDate);
		return new Intl.DateTimeFormat("ru-RU", {
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).format(date);
	} else {
		return dateString;
	}
}

function generateMsg(message, status = "danger") {
	return `
    <div class="alert alert-${status} alert-dismissible fade show" role="alert">
        <strong>${message}</strong>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>`;
}
