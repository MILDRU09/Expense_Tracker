let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let totalIncome = JSON.parse(localStorage.getItem("totalIncome")) || 0;
let editIndex = -1;

const balanceEl = document.getElementById("totalBalance");
const spentEl = document.getElementById("totalSpent");
const incomeEl = document.getElementById("totalIncome");

// Set Chart defaults for dark theme
Chart.defaults.color = "#9ca3af";
Chart.defaults.borderColor = "#1f2937";
Chart.defaults.font.family = "'Outfit', 'Inter', sans-serif";

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
};

// Open income modal manually
function openIncomeModal() {
    document.getElementById("setIncome").value = totalIncome || "";
    new bootstrap.Modal(document.getElementById('incomeModal')).show();
}

// Save income
function saveIncome() {
    totalIncome = parseFloat(document.getElementById("setIncome").value) || 0;
    localStorage.setItem("totalIncome", JSON.stringify(totalIncome));
    bootstrap.Modal.getInstance(document.getElementById('incomeModal')).hide();
    updateDashboard();
}

// Update dashboard
function updateDashboard() {
    let totalExpense = 0;
    expenses.forEach(exp => totalExpense += parseFloat(exp.amount));

    balanceEl.textContent = formatCurrency(totalIncome - totalExpense);
    spentEl.textContent = formatCurrency(totalExpense);
    incomeEl.textContent = formatCurrency(totalIncome);

    renderCharts();
}

// Render Charts
function renderCharts() {

    // Destroy old charts if exist
    if (window.balanceChartObj) window.balanceChartObj.destroy();
    if (window.categoryChartObj) window.categoryChartObj.destroy();

    // Line Chart
    let labels = expenses.map(e => e.date);
    let dataPoints = [];
    let runningExpense = 0;

    expenses.forEach(e => {
        runningExpense += parseFloat(e.amount);
        dataPoints.push(totalIncome - runningExpense);
    });

    window.balanceChartObj = new Chart(document.getElementById("balanceChart"), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Balance',
                data: dataPoints,
                borderColor: '#818cf8',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                pointBackgroundColor: '#ec4899',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#ec4899',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });

    // Pie Chart
    let categoryMap = {};
    expenses.forEach(e => {
        categoryMap[e.category] = (categoryMap[e.category] || 0) + parseFloat(e.amount);
    });

    window.categoryChartObj = new Chart(document.getElementById("categoryChart"), {
        type: 'doughnut',
        data: {
            labels: Object.keys(categoryMap),
            datasets: [{
                data: Object.values(categoryMap),
                backgroundColor: ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#3b82f6'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

// Display Expenses Table
function displayExpenses() {
    const table = $("#expenseTable");
    table.html("");

    expenses.forEach((exp, index) => {
        table.append(`
        <tr>
            <td>${exp.name}</td>
            <td>${exp.category}</td>
            <td>${exp.date}</td>
            <td class="text-danger">- ${formatCurrency(exp.amount)}</td>
            <td class="text-end">
                <button onclick="editExpense(${index})" class="btn btn-sm btn-outline-secondary me-1">
                    <i class="bi bi-pencil"></i>
                </button>
                <button onclick="deleteExpense(${index})" class="btn btn-sm btn-outline-danger">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
        `);
    });

    localStorage.setItem("expenses", JSON.stringify(expenses));
    updateDashboard();
}

// Add / Edit Expense
$("#transactionForm").submit(function (e) {
    e.preventDefault();

    let expense = {
        name: $("#name").val(),
        amount: $("#amount").val(),
        date: $("#date").val(),
        category: $("#category").val()
    };

    if (editIndex === -1) expenses.push(expense);
    else {
        expenses[editIndex] = expense;
        editIndex = -1;
    }

    $("#transactionModal").modal('hide');
    resetForm();
    displayExpenses();
});

function editExpense(index) {
    let e = expenses[index];
    $("#name").val(e.name);
    $("#amount").val(e.amount);
    $("#date").val(e.date);
    $("#category").val(e.category);
    editIndex = index;
    $("#modalTitle").text("Edit Expense");
    $("#transactionModal").modal('show');
}

function deleteExpense(index) {
    expenses.splice(index, 1);
    displayExpenses();
}

function resetForm() {
    $("#transactionForm")[0].reset();
    $("#modalTitle").text("Add Expense");
}

// On Load
$(document).ready(function () {
    if (totalIncome === 0) {
        openIncomeModal();
    }
    displayExpenses();
});
