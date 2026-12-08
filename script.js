
/* ==========================================
   FINORA - INCOME & EXPENSE DASHBOARD
========================================== */


/* DOM ELEMENTS */

const form = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalBalance = document.getElementById("total-balance");
const totalIncome = document.getElementById("total-income");
const totalExpense = document.getElementById("total-expense");
const savingsRate = document.getElementById("savings-rate");

const transactionList = document.getElementById("transaction-list");
const emptyMessage = document.getElementById("empty-message");

const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const formMessage = document.getElementById("form-message");
const formHeading = document.getElementById("form-heading");

const searchInput = document.getElementById("search-input");
const filterType = document.getElementById("filter-type");
const filterMonth = document.getElementById("filter-month");

const exportBtn = document.getElementById("export-btn");
const chartPeriod = document.getElementById("chart-period");


/* APPLICATION STATE */

let transactions = [];

let editingId = null;

let incomeChart = null;
let categoryChart = null;


/* CONSTANTS */

const STORAGE_KEY = "finora_transactions";

const categoryColors = {
    Food: "#F2A447",
    Shopping: "#E45C70",
    Travel: "#5688E8",
    Bills: "#9874DB",
    Education: "#16A675",
    Health: "#42B8C5",
    Entertainment: "#E18AC3",
    Salary: "#6855D9",
    Business: "#5478BC",
    Investment: "#31A68B",
    Other: "#A4A4B5"
};


/* HELPER FUNCTIONS */

function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(value);
}

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function getMonthKey(dateString) {
    return dateString.slice(0, 7);
}

function getMonthName(monthKey) {
    const date = new Date(monthKey + "-01T00:00:00");

    return date.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric"
    });
}


/* LOCAL STORAGE */

function saveTransactions() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
    );
}

function loadTransactions() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return [];

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) return [];

        return parsed.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.description === "string" &&
            typeof item.category === "string" &&
            typeof item.date === "string" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type)
        );

    } catch (error) {
        console.error("Unable to load transactions:", error);
        return [];
    }
}


/* INITIAL SAMPLE DATA */

function createSampleTransactions() {

    const today = new Date();

    function dateInMonth(offset, day) {
        const d = new Date(
            today.getFullYear(),
            today.getMonth() + offset,
            day
        );

        return getTodayFromDate(d);
    }

    function getTodayFromDate(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${y}-${m}-${day}`;
    }

    const samples = [
        {
            id: "sample-1",
            description: "Monthly Salary",
            amount: 45000,
            type: "income",
            category: "Salary",
            date: dateInMonth(-2, 2)
        },
        {
            id: "sample-2",
            description: "Food and Groceries",
            amount: 4500,
            type: "expense",
            category: "Food",
            date: dateInMonth(-2, 5)
        },
        {
            id: "sample-3",
            description: "Monthly Salary",
            amount: 45000,
            type: "income",
            category: "Salary",
            date: dateInMonth(-1, 2)
        },
        {
            id: "sample-4",
            description: "Shopping",
            amount: 3500,
            type: "expense",
            category: "Shopping",
            date: dateInMonth(-1, 10)
        },
        {
            id: "sample-5",
            description: "Freelance Work",
            amount: 12000,
            type: "income",
            category: "Business",
            date: dateInMonth(-1, 15)
        },
        {
            id: "sample-6",
            description: "Travel Expenses",
            amount: 2500,
            type: "expense",
            category: "Travel",
            date: dateInMonth(-1, 20)
        },
        {
            id: "sample-7",
            description: "Monthly Salary",
            amount: 45000,
            type: "income",
            category: "Salary",
            date: dateInMonth(0, 2)
        },
        {
            id: "sample-8",
            description: "Food and Groceries",
            amount: 3000,
            type: "expense",
            category: "Food",
            date: dateInMonth(0, 5)
        },
        {
            id: "sample-9",
            description: "Electricity Bill",
            amount: 1800,
            type: "expense",
            category: "Bills",
            date: dateInMonth(0, 8)
        },
        {
            id: "sample-10",
            description: "Online Course",
            amount: 2500,
            type: "expense",
            category: "Education",
            date: dateInMonth(0, 12)
        }
    ];

    return samples;
}


/* DASHBOARD SUMMARY */

function updateSummary() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    const savings = income > 0
        ? (balance / income) * 100
        : 0;

    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expense);
    totalBalance.textContent = formatCurrency(balance);

    savingsRate.textContent = `${savings.toFixed(1)}%`;

    totalBalance.style.color =
        balance < 0 ? "#e45c70" : "#24243a";
}


/* TRANSACTION DISPLAY */

function displayTransactions() {

    transactionList.innerHTML = "";

    const searchTerm = searchInput.value.trim().toLowerCase();

    const selectedType = filterType.value;
    const selectedMonth = filterMonth.value;

    const filtered = transactions
        .filter(item => {

            const matchesSearch =
                item.description.toLowerCase().includes(searchTerm) ||
                item.category.toLowerCase().includes(searchTerm);

            const matchesType =
                selectedType === "all" ||
                item.type === selectedType;

            const matchesMonth =
                selectedMonth === "all" ||
                getMonthKey(item.date) === selectedMonth;

            return matchesSearch && matchesType && matchesMonth;

        })
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            b.id.localeCompare(a.id)
        );

    emptyMessage.hidden = filtered.length !== 0;

    filtered.forEach(item => {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.className = "transaction-description";
        descriptionCell.textContent = item.description;

        const categoryCell = document.createElement("td");

        const categoryTag = document.createElement("span");
        categoryTag.className = "category-tag";
        categoryTag.textContent = item.category;

        categoryCell.appendChild(categoryTag);

        const dateCell = document.createElement("td");
        dateCell.textContent = formatDate(item.date);

        const typeCell = document.createElement("td");

        const typeBadge = document.createElement("span");
        typeBadge.className = item.type === "income"
            ? "type-badge income-badge"
            : "type-badge expense-badge";

        typeBadge.textContent =
            item.type === "income" ? "Income" : "Expense";

        typeCell.appendChild(typeBadge);

        const amountCell = document.createElement("td");

        amountCell.className =
            item.type === "income"
                ? "income-amount"
                : "expense-amount";

        amountCell.textContent =
            (item.type === "income" ? "+" : "-") +
            formatCurrency(item.amount);

        const actionCell = document.createElement("td");

        const actionContainer = document.createElement("div");
        actionContainer.className = "action-buttons";

        const editButton = document.createElement("button");

        editButton.className = "action-btn";
        editButton.title = "Edit transaction";
        editButton.setAttribute("aria-label", "Edit transaction");
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';

        editButton.addEventListener("click", () => {
            editTransaction(item.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-action";
        deleteButton.title = "Delete transaction";
        deleteButton.setAttribute("aria-label", "Delete transaction");
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        actionContainer.append(editButton, deleteButton);
        actionCell.appendChild(actionContainer);

        row.append(
            descriptionCell,
            categoryCell,
            dateCell,
            typeCell,
            amountCell,
            actionCell
        );

        transactionList.appendChild(row);

    });

}


/* ADD OR UPDATE TRANSACTION */

function handleFormSubmit(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        !description ||
        !category ||
        !date ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !["income", "expense"].includes(type)
    ) {
        formMessage.textContent =
            "Please enter valid transaction details.";

        return;
    }

    if (date > getToday()) {
        formMessage.textContent =
            "Future transaction dates are not allowed.";

        return;
    }

    const transaction = {
        id: editingId || crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    if (editingId) {

        transactions = transactions.map(item =>
            item.id === editingId ? transaction : item
        );

        formMessage.style.color = "#16a675";
        formMessage.textContent = "Transaction updated successfully!";

    } else {

        transactions.push(transaction);

        formMessage.style.color = "#16a675";
        formMessage.textContent = "Transaction added successfully!";

    }

    saveTransactions();
    refreshDashboard();

    resetForm();

}


/* EDIT TRANSACTION */

function editTransaction(id) {

    const item = transactions.find(
        transaction => transaction.id === id
    );

    if (!item) return;

    editingId = id;

    descriptionInput.value = item.description;
    amountInput.value = item.amount;
    typeInput.value = item.type;
    categoryInput.value = item.category;
    dateInput.value = item.date;

    submitBtn.innerHTML =
        '<i class="fa-solid fa-check"></i> Update Transaction';

    cancelBtn.hidden = false;

    formHeading.textContent = "Edit Transaction";

    formMessage.style.color = "#6855d9";
    formMessage.textContent = "You are editing a transaction.";

    document.querySelector(".form-panel").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* DELETE TRANSACTION */

function deleteTransaction(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    transactions = transactions.filter(
        item => item.id !== id
    );

    if (editingId === id) {
        resetForm();
    }

    saveTransactions();
    refreshDashboard();

}


/* RESET FORM */

function resetForm() {

    form.reset();

    editingId = null;

    dateInput.value = getToday();

    submitBtn.innerHTML =
        '<i class="fa-solid fa-plus"></i> Add Transaction';

    cancelBtn.hidden = true;

    formHeading.textContent = "Add New Transaction";

}


/* MONTH FILTER */

function updateMonthFilter() {

    const selected = filterMonth.value;

    const months = [
        ...new Set(
            transactions.map(item => getMonthKey(item.date))
        )
    ].sort().reverse();

    filterMonth.innerHTML =
        '<option value="all">All Months</option>';

    months.forEach(month => {

        const option = document.createElement("option");

        option.value = month;
        option.textContent = getMonthName(month);

        filterMonth.appendChild(option);

    });

    filterMonth.value = months.includes(selected)
        ? selected
        : "all";

}


/* FINANCIAL LINE GRAPH */

function updateIncomeExpenseChart() {

    const monthsToShow = Number(chartPeriod.value);

    const now = new Date();

    const months = [];

    for (let i = monthsToShow - 1; i >= 0; i--) {

        const d = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
        );

        const key =
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

        months.push({
            key,
            label: d.toLocaleDateString("en-IN", {
                month: "short"
            })
        });

    }

    const incomeData = months.map(month => {

        return transactions
            .filter(item =>
                item.type === "income" &&
                getMonthKey(item.date) === month.key
            )
            .reduce((sum, item) => sum + item.amount, 0);

    });

    const expenseData = months.map(month => {

        return transactions
            .filter(item =>
                item.type === "expense" &&
                getMonthKey(item.date) === month.key
            )
            .reduce((sum, item) => sum + item.amount, 0);

    });

    const ctx = document
        .getElementById("incomeExpenseChart")
        .getContext("2d");

    if (incomeChart) {
        incomeChart.destroy();
    }

    incomeChart = new Chart(ctx, {

        type: "line",

        data: {

            labels: months.map(month => month.label),

            datasets: [

                {
                    label: "Income",
                    data: incomeData,

                    borderColor: "#6855d9",
                    backgroundColor: "rgba(104,85,217,0.10)",

                    borderWidth: 3,

                    pointRadius: 4,
                    pointHoverRadius: 7,

                    pointBackgroundColor: "#6855d9",

                    tension: 0.4,
                    fill: true
                },

                {
                    label: "Expenses",
                    data: expenseData,

                    borderColor: "#e45c70",
                    backgroundColor: "rgba(228,92,112,0.08)",

                    borderWidth: 3,

                    pointRadius: 4,
                    pointHoverRadius: 7,

                    pointBackgroundColor: "#e45c70",

                    tension: 0.4,
                    fill: true
                }

            ]

        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {

                legend: {
                    position: "top",
                    align: "end",

                    labels: {
                        usePointStyle: true,
                        boxWidth: 7,
                        padding: 20,
                        font: {
                            family: "Inter",
                            size: 10
                        }
                    }
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ": " +
                                formatCurrency(context.parsed.y);
                        }
                    }
                }

            },

            scales: {

                x: {
                    grid: {
                        display: false
                    },

                    ticks: {
                        font: {
                            family: "Inter",
                            size: 10
                        },
                        color: "#9999aa"
                    }
                },

                y: {
                    beginAtZero: true,

                    grid: {
                        color: "#f0f0f5"
                    },

                    ticks: {
                        color: "#9999aa",
                        font: {
                            family: "Inter",
                            size: 10
                        },

                        callback: function(value) {
                            return "₹" + value.toLocaleString("en-IN");
                        }
                    }
                }

            }

        }

    });

}


/* CATEGORY DOUGHNUT GRAPH */

function updateCategoryChart() {

    const categoryTotals = {};

    transactions
        .filter(item => item.type === "expense")
        .forEach(item => {

            categoryTotals[item.category] =
                (categoryTotals[item.category] || 0) + item.amount;

        });

    const labels = Object.keys(categoryTotals);

    const values = Object.values(categoryTotals);

    const colors = labels.map(category =>
        categoryColors[category] || "#A4A4B5"
    );

    const ctx = document
        .getElementById("categoryChart")
        .getContext("2d");

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(ctx, {

        type: "doughnut",

        data: {

            labels,

            datasets: [{

                data: values,

                backgroundColor: colors,

                borderWidth: 3,
                borderColor: "#ffffff",

                hoverOffset: 8

            }]

        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            cutout: "70%",

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ": " +
                                formatCurrency(context.parsed);
                        }
                    }
                }

            }

        }

    });


    /* CUSTOM LEGEND */

    const legend = document.getElementById("category-legend");

    legend.innerHTML = "";

    if (labels.length === 0) {

        const empty = document.createElement("p");
        empty.textContent = "No expense data available yet.";
        empty.style.color = "#88899d";
        empty.style.fontSize = "11px";

        legend.appendChild(empty);

        return;

    }

    labels.forEach((label, index) => {

        const item = document.createElement("div");
        item.className = "legend-item";

        const dot = document.createElement("span");
        dot.className = "legend-dot";
        dot.style.backgroundColor = colors[index];

        const text = document.createElement("span");

        text.textContent =
            `${label} · ${formatCurrency(values[index])}`;

        item.append(dot, text);

        legend.appendChild(item);

    });

}


/* REFRESH EVERYTHING */

function refreshDashboard() {

    updateSummary();

    updateMonthFilter();

    displayTransactions();

    updateIncomeExpenseChart();

    updateCategoryChart();

}


/* EXPORT TO CSV */

function exportTransactions() {

    if (transactions.length === 0) {

        alert("There are no transactions to export.");

        return;

    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [

        item.description,
        item.amount,
        item.type,
        item.category,
        item.date

    ]);

    function escapeCSV(value) {

        return '"' +
            String(value).replace(/"/g, '""') +
            '"';

    }

    const csv = [
        headers,
        ...rows
    ].map(row =>
        row.map(escapeCSV).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "finora-transactions.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

}


/* TODAY'S DATE */

function updateTodayDate() {

    const today = new Date();

    document.getElementById("today-date").textContent =
        today.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

}


/* EVENT LISTENERS */

form.addEventListener("submit", handleFormSubmit);

cancelBtn.addEventListener("click", resetForm);

searchInput.addEventListener("input", displayTransactions);

filterType.addEventListener("change", displayTransactions);

filterMonth.addEventListener("change", displayTransactions);

chartPeriod.addEventListener("change", updateIncomeExpenseChart);

exportBtn.addEventListener("click", exportTransactions);


/* INITIALIZE APPLICATION */

function initializeApp() {

    transactions = loadTransactions();

    // Load demo transactions only on the first launch.
    if (localStorage.getItem(STORAGE_KEY) === null) {

        transactions = createSampleTransactions();

        saveTransactions();

    }

    dateInput.value = getToday();

    updateTodayDate();

    refreshDashboard();

}

initializeApp();
