
"use strict";

const API_URL = "/api/students";
let currentUser = null;

const $ = id => document.getElementById(id);

let allStudents = [];
let filteredStudents = [];
let dataReady = false;

let editingId = null;
let viewingStudent = null;
let deletingStudent = null;

let saving = false;
let deleting = false;
let loading = false;

const fields = [
    ["registerNo", "Register number"],
    ["name", "Full name"],
    ["age", "Age"],
    ["gender", "Gender"],
    ["department", "Department"],
    ["academicYear", "Academic year"],
    ["email", "Email address"],
    ["cgpa", "CGPA"],
    ["phoneNumber", "Phone number"],
    ["attendancePercent", "Attendance (%)"],
    ["arrearsCount", "Arrears count"]
];

function message(id, text, error = false) {

    $(id).textContent = text;
    $(id).classList.toggle("error", error);
}


async function request(path = "", options = {}) {

    const method = (options.method || "GET").toUpperCase();

    const headers = new Headers(options.headers || {});

    if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {

        const csrf = await getCsrfToken();

        headers.set(csrf.headerName, csrf.token);
    }

    const response = await fetch(API_URL + path, {

        ...options,

        method: method,

        headers: headers,

        cache: "no-store",

        credentials: "same-origin"
    });

    checkSession(response);

    if (response.status === 403) {

        throw new Error(
            "Access denied or security token rejected. Refresh and try again."
        );
    }

    if (!response.ok) {

        const body = await response.json()
            .catch(() => ({}));

        throw new Error(
            body.message ||
            "Request failed (HTTP " + response.status + ")"
        );
    }

    return response;
}


function setAvailability() {

    ["navAdd", "addBtn", "exportAll", "exportFiltered"]
        .forEach(id => {

            $(id).disabled =
                !dataReady || loading || saving || deleting;
        });

    $("refreshBtn").disabled =
        loading || saving || deleting;
}

async function loadDashboard() {

    if (loading) return false;

    loading = true;

    setAvailability();

    $("status").className = "connection";
    $("status").textContent = "Loading academic records...";

    try {

        const response = await request();
        const students = await response.json();

        if (!Array.isArray(students)) {

            throw new Error("Unexpected server response");
        }

        allStudents = students;
        dataReady = true;

        updateStatistics();
        updateDepartmentOptions();
        updateCharts();
        applyFilters();

        $("status").textContent = "Database connected";
        $("status").classList.add("success");

        return true;

    } catch (error) {

        dataReady = false;

        allStudents = [];
        filteredStudents = [];

        [
            "studentCount",
            "averageCgpa",
            "averageAttendance",
            "arrearsStudents"
        ].forEach(id => {

            $(id).textContent = "—";
        });

        updateDepartmentOptions();

        [
            "departmentList",
            "cgpaChart",
            "attendanceChart",
            "arrearsChart"
        ].forEach(id => {

            $(id).textContent = "Data unavailable.";
        });

        $("status").textContent =
            "Unable to load records - retry";

        $("status").classList.add("error");

        applyFilters();

        console.error(error);

        return false;

    } finally {

        loading = false;
        setAvailability();
    }
}

function average(key) {

    const values = allStudents
        .map(s => s[key])
        .filter(v =>
            v != null && Number.isFinite(Number(v))
        );

    return values.length
        ? (
            values.reduce(
                (sum, v) => sum + Number(v), 0
            ) / values.length
        ).toFixed(2)
        : null;
}

function arrearsStatus(student) {

    if (student.arrearsCount == null) {
        return "unknown";
    }

    return Number(student.arrearsCount) > 0
        ? "pending"
        : "clear";
}

function updateStatistics() {

    $("studentCount").textContent =
        allStudents.length;

    $("averageCgpa").textContent =
        average("cgpa") ?? "N/A";

    const attendance = average("attendancePercent");

    $("averageAttendance").textContent =
        attendance == null
            ? "N/A"
            : attendance + "%";

    $("arrearsStudents").textContent =
        allStudents.filter(
            s => arrearsStatus(s) === "pending"
        ).length;
}

function departmentCounts() {

    const map = new Map();

    allStudents.forEach(student => {

        const name = student.department || "Unknown";

        map.set(
            name,
            (map.get(name) || 0) + 1
        );
    });

    return [...map.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]));
}

function updateDepartmentOptions() {

    const select = $("departmentFilter");
    const old = select.value;

    select.replaceChildren(
        new Option("All departments", "")
    );

    departmentCounts().forEach(([name]) => {

        select.add(new Option(name, name));
    });

    if ([...select.options].some(o => o.value === old)) {

        select.value = old;
    }
}

function drawBars(id, groups) {

    const container = $(id);

    container.replaceChildren();

    if (!allStudents.length) {

        container.textContent =
            "No student records available.";

        return;
    }

    groups.forEach(([label, count]) => {

        const row = document.createElement("div");
        row.className = "bar-row";

        const info = document.createElement("div");
        info.className = "bar-label";

        
const name = document.createElement(
    id === "departmentList" ? "button" : "span"
);

name.textContent = label;

if (id === "departmentList") {

    name.type = "button";

    name.className = "department-link";

    name.title = "View students in " + label;

    name.addEventListener("click", function() {

        resetFilters();

        $("departmentFilter").value = label;

        applyFilters();

        navigateToSection("students");
    });
}


        const value = document.createElement("strong");

        const percentage =
            count * 100 / allStudents.length;

        value.textContent =
            count + " · " + percentage.toFixed(0) + "%";

        info.append(name, value);

        const track = document.createElement("div");
        track.className = "bar-track";

        const fill = document.createElement("div");
        fill.className = "bar-fill";

        fill.style.width = percentage + "%";

        track.append(fill);

        row.append(info, track);

        container.append(row);
    });
}

function updateCharts() {

    const count = predicate =>
        allStudents.filter(predicate).length;

    drawBars(
        "departmentList",
        departmentCounts()
    );

    drawBars("cgpaChart", [

        ["9-10", count(s =>
            s.cgpa != null &&
            Number(s.cgpa) >= 9
        )],

        ["8-<9", count(s =>
            s.cgpa != null &&
            Number(s.cgpa) >= 8 &&
            Number(s.cgpa) < 9
        )],

        ["Below 8", count(s =>
            s.cgpa != null &&
            Number(s.cgpa) < 8
        )],

        ["Unknown", count(s =>
            s.cgpa == null
        )]
    ]);

    drawBars("attendanceChart", [

        ["90% and above", count(s =>
            s.attendancePercent != null &&
            Number(s.attendancePercent) >= 90
        )],

        ["75-<90%", count(s =>
            s.attendancePercent != null &&
            Number(s.attendancePercent) >= 75 &&
            Number(s.attendancePercent) < 90
        )],

        ["Below 75%", count(s =>
            s.attendancePercent != null &&
            Number(s.attendancePercent) < 75
        )],

        ["Unknown", count(s =>
            s.attendancePercent == null
        )]
    ]);

    drawBars("arrearsChart", [

        ["Clear", count(s =>
            arrearsStatus(s) === "clear"
        )],

        ["With arrears", count(s =>
            arrearsStatus(s) === "pending"
        )],

        ["Unknown", count(s =>
            arrearsStatus(s) === "unknown"
        )]
    ]);
}

function applyFilters() {

    const keyword = $("studentSearch")
        .value.trim().toLowerCase();

    const dept = $("departmentFilter").value;
    const year = $("yearFilter").value;
    const arrears = $("arrearsFilter").value;
    const sort = $("sortBy").value;

    const attendance = $("attendanceFilter").value;

    const cgpaInput = $("cgpaFilter");
    const cgpaLimit = cgpaInput.value;

    updateMonitoring();

    if (!cgpaInput.validity.valid) {

        filteredStudents = [];

        renderStudents();

        $("tableSummary").textContent =
            "Enter a valid CGPA between 0 and 10.";

        return;
    }

    filteredStudents = allStudents.filter(s => {

        const matches = [
            s.registerNo,
            s.name,
            s.department,
            s.email
        ].some(value =>

            String(value ?? "")
                .toLowerCase()
                .includes(keyword)
        );

        const matchesAttendance =

            !attendance ||

            (s.attendancePercent != null &&

                (
                    attendance === "low"
                    ? Number(s.attendancePercent) < 75
                    : Number(s.attendancePercent) >= 75
                )
            );

        const matchesCgpa =

            cgpaLimit === "" ||

            (s.cgpa != null &&
                Number(s.cgpa) < Number(cgpaLimit));

        return matches &&

            (!dept || s.department === dept) &&

            (!year || String(s.academicYear) === year) &&

            (!arrears || arrearsStatus(s) === arrears) &&

            matchesAttendance &&

            matchesCgpa;
    });

    filteredStudents.sort((a, b) => {

        if (sort === "name") {

            return String(a.name)
                .localeCompare(String(b.name));
        }

        if (sort === "cgpa") {

            return Number(b.cgpa ?? -1)
                - Number(a.cgpa ?? -1);
        }

        if (sort === "attendance") {

            return Number(b.attendancePercent ?? -1)
                - Number(a.attendancePercent ?? -1);
        }

        return Number(a.registerNo)
            - Number(b.registerNo);
    });

    renderStudents();
}


function decimal(value, suffix = "") {

    return value == null
        ? "N/A"
        : Number(value).toFixed(2) + suffix;
}

function renderStudents() {

    const body = $("studentTableBody");

    body.replaceChildren();

    $("tableSummary").textContent = dataReady
        ? `Showing ${filteredStudents.length} of ${allStudents.length} students`
        : "Records unavailable. Refresh to retry.";

    if (!filteredStudents.length) {

        const row = body.insertRow();

        const cell = row.insertCell();

        cell.colSpan = 8;

        cell.textContent = !dataReady
            ? "Unable to load records."
            : "No matching student records.";

        return;
    }

    filteredStudents.forEach(student => {

        const row = body.insertRow();

        const values = [
            student.registerNo,
            student.name,
            student.department,
            student.academicYear,
            decimal(student.cgpa),
            decimal(student.attendancePercent, "%")
        ];

        values.forEach((value, index) => {

            const cell = row.insertCell();

            cell.textContent = value ?? "N/A";

            if (index === 1) {

                cell.className = "student-name";
            }
        });

        const badge = document.createElement("span");

        const status = arrearsStatus(student);

        badge.className = "pill " + status;

        badge.textContent = status === "unknown"
            ? "Unknown"
            : status === "clear"
                ? "Clear"
                : String(student.arrearsCount) + " pending";

        row.insertCell().append(badge);

        const actions = document.createElement("div");

        actions.className = "actions";

[
    ["View", () => openView(student)],
    ["Edit", () => openForm(student)],
    ["Delete", () => openDelete(student)]

].filter(([label]) =>

    label !== "Delete" || currentUser?.role === "ADMIN"

).forEach(([label, action]) => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.textContent = label;

            button.className = "row-action" +
                (label === "Delete" ? " delete" : "");

            button.setAttribute(
                "aria-label",
                label + " student " + student.registerNo
            );

            button.addEventListener("click", action);

            actions.append(button);
        });

        row.insertCell().append(actions);
    });
}


function resetFilters() {

    [
        "studentSearch",
        "departmentFilter",
        "yearFilter",
        "arrearsFilter",
        "attendanceFilter",
        "cgpaFilter"

    ].forEach(id => {

        $(id).value = "";
    });

    $("sortBy").value = "register";

    applyFilters();
}

function openForm(student = null) {

    if (!dataReady || loading || saving || deleting) {

        return;
    }

    const form = $("studentForm");

    form.reset();

    editingId = student
        ? student.registerNo
        : null;

    form.elements.namedItem("registerNo").readOnly =
        student != null;

    $("formTitle").textContent = student
        ? "Edit student"
        : "Register student";

    $("formSubtitle").textContent = student
        ? "Update the record. Register number cannot be changed."
        : "Enter personal and academic information.";

    $("submitStudent").textContent = student
        ? "Save changes"
        : "Register student";

    message("formMessage", "", true);

    if (student) {

        fields.forEach(([key]) => {

            form.elements.namedItem(key).value =
                student[key] ?? "";
        });
    }

    $("studentDialog").showModal();
}

function openView(student) {

    viewingStudent = student;

    const details = $("studentDetails");

    details.replaceChildren();

    fields.forEach(([key, label]) => {

        const box = document.createElement("div");

        const dt = document.createElement("dt");

        const dd = document.createElement("dd");

        dt.textContent = label;

        dd.textContent = key === "cgpa"
            ? decimal(student[key])
            : key === "attendancePercent"
                ? decimal(student[key], "%")
                : student[key] ?? "N/A";

        box.append(dt, dd);

        details.append(box);
    });

    $("viewDialog").showModal();
}

function openDelete(student) {

    if (!dataReady || loading || saving || deleting) {

        return;
    }

    deletingStudent = student;

    $("deleteDescription").textContent =
        student.name +
        " · Register no. " +
        student.registerNo;

    message("deleteMessage", "", true);

    $("deleteDialog").showModal();
}

async function saveStudent(event) {

    event.preventDefault();

    if (saving || deleting || loading) {

        return;
    }

    const data = new FormData($("studentForm"));

    const student = {

        registerNo: Number(data.get("registerNo")),

        name: data.get("name").trim(),

        age: Number(data.get("age")),

        gender: data.get("gender"),

        department: data.get("department").trim(),

        academicYear: Number(data.get("academicYear")),

        email: data.get("email").trim(),

        cgpa: Number(data.get("cgpa")),

        phoneNumber: data.get("phoneNumber").trim(),

        attendancePercent:
            Number(data.get("attendancePercent")),

        arrearsCount:
            data.get("arrearsCount") === ""
                ? null
                : Number(data.get("arrearsCount"))
    };

    if (!student.name || !student.department) {

        message(
            "formMessage",
            "Name and department cannot be blank.",
            true
        );

        return;
    }

    const isEdit = editingId != null;

    saving = true;

    setAvailability();

    $("submitStudent").disabled = true;

    $("cancelForm").disabled = true;

    $("submitStudent").textContent = "Saving...";

    message("formMessage", "", true);

    try {

        await request(
            isEdit
                ? "/" + encodeURIComponent(editingId)
                : "",
            {
                method: isEdit ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(student)
            }
        );

        $("studentDialog").close();

        resetFilters();

        const refreshed = await loadDashboard();

        message(
            "feedback",

            (isEdit
                ? "Student updated successfully."
                : "Student registered successfully.") +

            (refreshed
                ? ""
                : " Saved, but data could not be refreshed. Please retry Refresh data."),

            !refreshed
        );

        $("students").scrollIntoView();

    } catch (error) {

        message(
            "formMessage",
            error.message,
            true
        );

    } finally {

        saving = false;

        setAvailability();

        $("submitStudent").disabled = false;

        $("cancelForm").disabled = false;

        $("submitStudent").textContent = isEdit
            ? "Save changes"
            : "Register student";
    }
}

async function deleteStudent() {

    if (!deletingStudent || deleting || saving || loading) {

        return;
    }

    deleting = true;

    setAvailability();

    $("confirmDelete").disabled = true;

    $("cancelDelete").disabled = true;

    $("confirmDelete").textContent = "Deleting...";

    message("deleteMessage", "", true);

    try {

        await request(
            "/" + encodeURIComponent(
                deletingStudent.registerNo
            ),
            {
                method: "DELETE"
            }
        );

        $("deleteDialog").close();

        const refreshed = await loadDashboard();

        message(
            "feedback",

            "Student deleted successfully." +

            (refreshed
                ? ""
                : " Could not refresh records. Please retry Refresh data."),

            !refreshed
        );

    } catch (error) {

        message(
            "deleteMessage",
            error.message,
            true
        );

    } finally {

        deleting = false;

        if (!$("deleteDialog").open) {

            deletingStudent = null;
        }

        setAvailability();

        $("confirmDelete").disabled = false;

        $("cancelDelete").disabled = false;

        $("confirmDelete").textContent = "Delete student";
    }
}

function csvCell(value) {

    let text = String(value ?? "");

    if (
        typeof value === "string" &&
        /^[\s]*[=+\-@]|^[\t\r\n]/.test(text)
    ) {

        text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
}

function exportCsv(students, type) {

    if (!dataReady) return;

    if (!students.length) {

        message(
            "reportFeedback",
            "No matching records to export.",
            true
        );

        return;
    }

    const rows = [

        fields.map(([, label]) => label),

        ...students.map(student =>
            fields.map(([key]) => student[key])
        )
    ];

    const csv = "\uFEFF" +
        rows.map(row =>
            row.map(csvCell).join(",")
        ).join("\r\n");

    const url = URL.createObjectURL(

        new Blob(
            [csv],
            {
                type: "text/csv;charset=utf-8;"
            }
        )
    );

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "edumanage-" +
        type + "-" +
        new Date().toISOString().slice(0, 10) +
        ".csv";

    document.body.append(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

    message(
        "reportFeedback",
        "CSV generated with " +
        students.length +
        " student records."
    );
}

$("refreshBtn").addEventListener(
    "click",
    loadDashboard
);

$("studentSearch").addEventListener(
    "input",
    applyFilters
);

[
    "departmentFilter",
    "yearFilter",
    "arrearsFilter",
    "sortBy"
].forEach(id => {

    $(id).addEventListener(
        "change",
        applyFilters
    );
});

$("resetFilters").addEventListener(
    "click",
    resetFilters
);

$("navAdd").addEventListener(
    "click",
    () => openForm()
);

$("addBtn").addEventListener(
    "click",
    () => openForm()
);

$("cancelForm").addEventListener(
    "click",
    () => $("studentDialog").close()
);

$("studentDialog").addEventListener(
    "cancel",
    event => {

        if (saving) {

            event.preventDefault();
        }
    }
);

$("studentForm").addEventListener(
    "submit",
    saveStudent
);

$("closeView").addEventListener(
    "click",
    () => $("viewDialog").close()
);

$("editFromView").addEventListener(
    "click",
    () => {

        $("viewDialog").close();

        openForm(viewingStudent);
    }
);

$("cancelDelete").addEventListener(
    "click",
    () => $("deleteDialog").close()
);

$("deleteDialog").addEventListener(
    "cancel",
    event => {

        if (deleting) {

            event.preventDefault();
        }
    }
);

$("confirmDelete").addEventListener(
    "click",
    deleteStudent
);

$("exportAll").addEventListener(
    "click",
    () => exportCsv(allStudents, "all")
);

$("exportFiltered").addEventListener(
    "click",
    () => exportCsv(filteredStudents, "filtered")
);

document.querySelectorAll("nav a")
    .forEach(link => {

        link.addEventListener("click", () => {

            document.querySelectorAll("nav a")
                .forEach(a => {

                    a.classList.toggle(
                        "active",
                        a === link
                    );
                });
        });
    });

setAvailability();

let bulkStudents = [];
let bulkImporting = false;
let bulkReading = false;

function downloadStudentTemplate() {

    const headers = fields.map(([, label]) => label);

    const csv = "\uFEFF" +
        headers.map(csvCell).join(",") + "\r\n";

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "EduManage-Student-Template.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseCSV(text) {

    text = text.replace(/^\uFEFF/, "");

    const rows = [];

    let row = [];
    let field = "";
    let quoted = false;
    let closedQuote = false;

    function finishField() {

        row.push(field);

        field = "";
        closedQuote = false;
    }

    function finishRow() {

        finishField();

        if (row.some(value => value.trim() !== "")) {

            rows.push(row);
        }

        row = [];
    }

    for (let i = 0; i < text.length; i++) {

        const char = text[i];

        if (quoted) {

            if (char === '"') {

                if (text[i + 1] === '"') {

                    field += '"';
                    i++;

                } else {

                    quoted = false;
                    closedQuote = true;
                }

            } else {

                field += char;
            }

        } else if (char === ",") {

            finishField();

        } else if (char === "\n" || char === "\r") {

            if (char === "\r" && text[i + 1] === "\n") {
                i++;
            }

            finishRow();

        } else if (
            char === '"' &&
            field === "" &&
            !closedQuote
        ) {

            quoted = true;

        } else {

            if (closedQuote || char === '"') {

                throw new Error("Invalid CSV formatting");
            }

            field += char;
        }
    }

    if (quoted) {

        throw new Error("Unclosed quotation in CSV");
    }

    finishRow();

    return rows;
}

function convertCSVToStudents(rows) {

    if (rows.length < 2) {

        throw new Error("No student records found");
    }

    const expectedHeaders =
        fields.map(([, label]) => label.toLowerCase());

    const headers =
        rows[0].map(value => value.trim().toLowerCase());

    if (
        headers.length !== expectedHeaders.length ||
        !expectedHeaders.every(
            (header, index) => header === headers[index]
        )
    ) {

        throw new Error(
            "Invalid columns. Use the downloaded template."
        );
    }

    const records = rows.slice(1);

    if (records.length > 500) {

        throw new Error(
            "Maximum 500 students per import"
        );
    }

    const registerNumbers = new Set();
    const phoneNumbers = new Set();

    return records.map((row, index) => {

        const studentNumber = index + 1;

        if (row.length !== fields.length) {

            throw new Error(
                "Student " + studentNumber +
                ": Expected 11 columns"
            );
        }

        const student = {};

        fields.forEach(([key], column) => {

            const value = row[column].trim();

            if (value === "" && key !== "arrearsCount") {

                throw new Error(
                    "Student " + studentNumber +
                    ": " + key + " is required"
                );
            }

            if ([
                "registerNo",
                "age",
                "academicYear",
                "arrearsCount"
            ].includes(key)) {

                if (key === "arrearsCount" && value === "") {

                    student[key] = null;

                } else {

                    if (
                        !/^\d+$/.test(value) ||
                        !Number.isSafeInteger(Number(value))
                    ) {

                        throw new Error(
                            "Student " + studentNumber +
                            ": Invalid " + key
                        );
                    }

                    student[key] = Number(value);
                }

            } else if ([
                "cgpa",
                "attendancePercent"
            ].includes(key)) {

                if (!/^\d+(\.\d{1,2})?$/.test(value)) {

                    throw new Error(
                        "Student " + studentNumber +
                        ": Invalid " + key
                    );
                }

                student[key] = Number(value);

            } else {

                student[key] = value;
            }
        });

        student.gender = student.gender.toUpperCase();

        if (
            student.registerNo < 1 ||
            student.registerNo > 9999999999
        ) {

            throw new Error(
                "Student " + studentNumber +
                ": Invalid register number"
            );
        }

        if (!/^\d{10}$/.test(student.phoneNumber)) {

            throw new Error(
                "Student " + studentNumber +
                ": Phone number must contain 10 digits"
            );
        }

        if (student.cgpa < 0 || student.cgpa > 10) {

            throw new Error(
                "Student " + studentNumber +
                ": CGPA must be between 0 and 10"
            );
        }

        if (
            student.attendancePercent < 0 ||
            student.attendancePercent > 100
        ) {

            throw new Error(
                "Student " + studentNumber +
                ": Attendance must be between 0 and 100"
            );
        }

        if (registerNumbers.has(student.registerNo)) {

            throw new Error(
                "Student " + studentNumber +
                ": Duplicate register number in CSV"
            );
        }

        if (phoneNumbers.has(student.phoneNumber)) {

            throw new Error(
                "Student " + studentNumber +
                ": Duplicate phone number in CSV"
            );
        }

        registerNumbers.add(student.registerNo);

        phoneNumbers.add(student.phoneNumber);

        return student;
    });
}

function openBulkDialog() {

    if (!dataReady || loading || saving ||
        deleting || bulkImporting || bulkReading) {

        return;
    }

    bulkStudents = [];

    $("bulkFile").value = "";

    $("bulkPreview").textContent = "No file selected.";

    message("bulkMessage", "", true);

    $("confirmBulk").disabled = true;

    $("confirmBulk").textContent = "Import Students";

    $("bulkDialog").showModal();
}

$("bulkFile").addEventListener("change", async function() {

    bulkStudents = [];

    $("confirmBulk").disabled = true;

    $("confirmBulk").textContent = "Import Students";

    message("bulkMessage", "", true);

    const file = this.files[0];

    if (!file) {

        $("bulkPreview").textContent = "No file selected.";

        return;
    }

    bulkReading = true;

    $("bulkFile").disabled = true;
    $("cancelBulk").disabled = true;

    try {

        if (!file.name.toLowerCase().endsWith(".csv")) {

            throw new Error("Please select a CSV file");
        }

        if (file.size > 1024 * 1024) {

            throw new Error(
                "CSV file must not exceed 1 MB"
            );
        }

        const content = await file.text();

        const rows = parseCSV(content);

        bulkStudents = convertCSVToStudents(rows);

        $("bulkPreview").textContent =
            file.name + "\n" +
            bulkStudents.length +
            " students ready for server validation and import.";

        $("confirmBulk").textContent =
            "Import " + bulkStudents.length + " Students";

        $("confirmBulk").disabled = false;

    } catch (error) {

        bulkStudents = [];

        $("bulkPreview").textContent = "Invalid CSV file.";

        message("bulkMessage", error.message, true);

    } finally {

        bulkReading = false;

        $("bulkFile").disabled = false;
        $("cancelBulk").disabled = false;
    }
});

async function importStudents() {

    if (bulkImporting || bulkReading ||
        bulkStudents.length === 0) {

        return;
    }

    bulkImporting = true;

    $("confirmBulk").disabled = true;
    $("cancelBulk").disabled = true;
    $("bulkFile").disabled = true;

    $("confirmBulk").textContent = "Importing...";

    message("bulkMessage", "", true);

    try {

        const response = await request("/bulk", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(bulkStudents)
        });

        const result = await response.json();

        bulkStudents = [];

        $("bulkDialog").close();

        resetFilters();

        const refreshed = await loadDashboard();

        message(
            "feedback",
            result.imported +
            " students imported successfully!" +
            (refreshed
                ? ""
                : " Please refresh to view the imported records."),
            !refreshed
        );

        $("students").scrollIntoView();

    } catch (error) {

        message("bulkMessage", error.message, true);

    } finally {

        bulkImporting = false;

        $("cancelBulk").disabled = false;
        $("bulkFile").disabled = false;

        $("confirmBulk").disabled =
            bulkStudents.length === 0;

        $("confirmBulk").textContent =
            bulkStudents.length
                ? "Import " + bulkStudents.length + " Students"
                : "Import Students";
    }
}

$("openBulkImport").addEventListener(
    "click",
    openBulkDialog
);

$("downloadTemplate").addEventListener(
    "click",
    downloadStudentTemplate
);

$("confirmBulk").addEventListener(
    "click",
    importStudents
);

$("cancelBulk").addEventListener(
    "click",
    () => $("bulkDialog").close()
);

$("bulkDialog").addEventListener("cancel", event => {

    if (bulkImporting || bulkReading) {

        event.preventDefault();
    }
});

function updateMonitoring() {

    const ids = [
        "lowAttendanceCount",
        "monitorArrearsCount",
        "monitorStrength",
        "lowCgpaCount"
    ];

    const thresholdInput = $("monitorCgpaThreshold");

    const thresholdValid =
        thresholdInput.validity.valid &&
        thresholdInput.value !== "";

    $("viewLowAttendance").disabled = !dataReady;

    $("viewArrears").disabled = !dataReady;

    $("viewDepartmentStrength").disabled = !dataReady;

    $("viewLowCgpa").disabled =
        !dataReady || !thresholdValid;

    if (!dataReady) {

        ids.forEach(id => {

            $(id).textContent = "--";
        });

        return;
    }

    const threshold = Number(thresholdInput.value);

    const lowAttendance = allStudents.filter(s =>

        s.attendancePercent != null &&
        Number(s.attendancePercent) < 75

    );

    const withArrears = allStudents.filter(s =>

        arrearsStatus(s) === "pending"

    );

    const lowCgpa = allStudents.filter(s =>

        s.cgpa != null &&
        Number(s.cgpa) < threshold

    );

    $("lowAttendanceCount").textContent =
        lowAttendance.length;

    $("monitorArrearsCount").textContent =
        withArrears.length;

    $("monitorStrength").textContent =
        allStudents.length;

    $("lowCgpaCount").textContent =
        thresholdValid ? lowCgpa.length : "--";
}

$("attendanceFilter").addEventListener(
    "change",
    applyFilters
);

$("cgpaFilter").addEventListener(
    "input",
    applyFilters
);

$("monitorCgpaThreshold").addEventListener(
    "input",
    updateMonitoring
);

$("viewLowAttendance").addEventListener(
    "click",
    function() {

        resetFilters();

        $("attendanceFilter").value = "low";

        applyFilters();

        $("students").scrollIntoView();
    }
);

$("viewArrears").addEventListener(
    "click",
    function() {

        resetFilters();

        $("arrearsFilter").value = "pending";

        applyFilters();

        $("students").scrollIntoView();
    }
);

$("viewDepartmentStrength").addEventListener(
    "click",
    function() {

     navigateToSection("departments");
    }
);

$("viewLowCgpa").addEventListener(
    "click",
    function() {

        const input = $("monitorCgpaThreshold");

        if (!input.reportValidity()) {
            return;
        }

        const threshold = input.value;

        resetFilters();

        $("cgpaFilter").value = threshold;

        applyFilters();

        $("students").scrollIntoView();
    }
);

updateMonitoring();
function navigateToSection(sectionId) {

    const section = document.getElementById(sectionId);

    if (!section) {
        console.error("Section not found:", sectionId);
        return;
    }

    window.location.hash = sectionId;

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    document.querySelectorAll("nav a").forEach(link => {

        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + sectionId
        );

    });
}

function checkSession(response) {

    const redirectedToLogin =
        response.redirected &&
        new URL(response.url).pathname === "/login.html";

    if (response.status === 401 || redirectedToLogin) {

        window.location.replace("/login.html");

        throw new Error("Session expired. Please sign in again.");
    }
}

async function getCsrfToken() {

    const response = await fetch("/api/auth/csrf", {

        method: "GET",

        cache: "no-store",

        credentials: "same-origin"
    });

    checkSession(response);

    if (!response.ok) {

        throw new Error("Unable to retrieve security token.");
    }

    const csrf = await response.json();

    if (!csrf.token || !csrf.headerName) {

        throw new Error("Invalid security token.");
    }

    return csrf;
}

async function loadCurrentUser() {

    const response = await fetch("/api/auth/me", {

        method: "GET",

        cache: "no-store",

        credentials: "same-origin"
    });

    checkSession(response);

    if (!response.ok) {

        throw new Error("Unable to retrieve account information.");
    }

    const user = await response.json();

    if (!user.username ||
        !["ADMIN", "FACULTY"].includes(user.role)) {

        throw new Error("Invalid user account.");
    }

    currentUser = user;

    const isAdmin = user.role === "ADMIN";

    $("profileName").textContent = user.username;

    $("profileRole").textContent = isAdmin
        ? "Administrator"
        : "Faculty Member";

    $("profileAvatar").textContent =
        user.username.charAt(0).toUpperCase();

    const welcome = document.querySelector(".hero h1");

    if (welcome) {

        welcome.textContent = isAdmin
            ? "Welcome back, Admin."
            : "Welcome back, Faculty.";
    }

    $("logoutBtn").disabled = false;
}

async function logoutUser() {

    $("logoutBtn").disabled = true;

    $("logoutBtn").textContent = "Signing out...";

    $("logoutMessage").textContent = "";

    try {

        const csrf = await getCsrfToken();

        const response = await fetch("/logout", {

            method: "POST",

            credentials: "same-origin",

            headers: {
                [csrf.headerName]: csrf.token
            }
        });

        if (!response.ok) {

            throw new Error(
                "Logout failed. Please try again."
            );
        }

        currentUser = null;

        allStudents = [];

        filteredStudents = [];

        window.location.replace("/login.html?logout");

    } catch (error) {

        $("logoutMessage").textContent = error.message;

        $("logoutBtn").disabled = false;

        $("logoutBtn").textContent = "Sign out";
    }
}

$("logoutBtn").addEventListener(
    "click",
    logoutUser
);

async function initializeApplication() {

    try {

        await loadCurrentUser();

        await loadDashboard();

    } catch (error) {

        $("status").textContent = error.message;

        $("status").className = "connection error";

        console.error(error);
    }
}

window.addEventListener("pageshow", function(event) {

    if (event.persisted) {

        window.location.reload();
    }
});

initializeApplication();
