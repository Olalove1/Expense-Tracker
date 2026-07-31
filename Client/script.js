
const API_BASE = "https://expense-tracker-ww3x.onrender.com/api";
const AUTH_URL = `${API_BASE}/auth`;
const TRANSACTIONS_URL = `${API_BASE}/transactions`;
 
// ------------------------
// Auth Elements
// ------------------------
 
const authScreen = document.getElementById("authScreen");
const appContainer = document.getElementById("appContainer");
 
const showLoginBtn = document.getElementById("showLoginBtn");
const showRegisterBtn = document.getElementById("showRegisterBtn");
 
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
 
const loginError = document.getElementById("loginError");
const registerError = document.getElementById("registerError");
 
const userGreeting = document.getElementById("userGreeting");
const logoutBtn = document.getElementById("logoutBtn");
 
// ------------------------
// App Elements
// ------------------------
 
const form = document.getElementById("form");
const tbody = document.getElementById("transactions");
 
const balance = document.getElementById("balance");
const income = document.getElementById("income");
const expense = document.getElementById("expense");
 
const search = document.getElementById("search");
const filter = document.getElementById("filter");
const themeBtn = document.getElementById("themeBtn");
const emptyMessage = document.getElementById("emptyMessage");
const exportBtn = document.getElementById("export");
 
let transactions = [];
let pieChart;
let barChart;
 
// ------------------------
// Auth Tab Switching
// ------------------------
 
showLoginBtn.addEventListener("click", () => {
    showLoginBtn.classList.add("active");
    showRegisterBtn.classList.remove("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
});
 
showRegisterBtn.addEventListener("click", () => {
    showRegisterBtn.classList.add("active");
    showLoginBtn.classList.remove("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
});
 
// ------------------------
// Register
// ------------------------
 
registerForm.addEventListener("submit", async function (e) {
 
    e.preventDefault();
 
    registerError.textContent = "";
 
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
 
    try {
 
        const res = await fetch(`${AUTH_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });
 
        const data = await res.json();
 
        if (!res.ok) {
            registerError.textContent = data.message || "Registration failed";
            return;
        }
 
        loginSuccess(data);
 
    } catch (error) {
 
        registerError.textContent = "Could not reach server. Is it running?";
 
    }
 
});
 
// ------------------------
// Login
// ------------------------
 
loginForm.addEventListener("submit", async function (e) {
 
    e.preventDefault();
 
    loginError.textContent = "";
 
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
 
    try {
 
        const res = await fetch(`${AUTH_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
 
        const data = await res.json();
 
        if (!res.ok) {
            loginError.textContent = data.message || "Login failed";
            return;
        }
 
        loginSuccess(data);
 
    } catch (error) {
 
        loginError.textContent = "Could not reach server. Is it running?";
 
    }
 
});
 
// ------------------------
// Handle Successful Login/Register
// ------------------------
 
function loginSuccess(data) {
 
    localStorage.setItem("token", data.token);
    localStorage.setItem("userName", data.name);
 
    showApp(data.name);
 
}
 
// ------------------------
// Logout
// ------------------------
 
logoutBtn.addEventListener("click", () => {
 
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
 
    transactions = [];
 
    appContainer.classList.add("hidden");
    authScreen.classList.remove("hidden");
 
    loginForm.reset();
    registerForm.reset();
    loginError.textContent = "";
    registerError.textContent = "";
 
});
 
// ------------------------
// Show App After Login
// ------------------------
 
function showApp(name) {
 
    authScreen.classList.add("hidden");
    appContainer.classList.remove("hidden");
 
    userGreeting.textContent = `Hi, ${name}`;
 
    fetchTransactions();
 
}
 
// ------------------------
// Auto-login if token already stored
// ------------------------
 
function checkExistingLogin() {
 
    const token = localStorage.getItem("token");
    const name = localStorage.getItem("userName");
 
    if (token && name) {
        showApp(name);
    }
 
}
 
// ------------------------
// Auth header helper
// ------------------------
 
function authHeaders() {
 
    const token = localStorage.getItem("token");
 
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };
 
}
 
// ------------------------
// Fetch Transactions from API
// ------------------------
 
async function fetchTransactions() {
 
    try {
 
        const res = await fetch(TRANSACTIONS_URL, {
            headers: authHeaders()
        });
 
        if (res.status === 401) {
            return logoutBtn.click();
        }
 
        if (!res.ok) throw new Error("Failed to fetch transactions");
 
        transactions = await res.json();
 
        render();
 
    } catch (error) {
 
        console.error(error);
        emptyMessage.textContent = "Could not load transactions. Is the server running?";
        emptyMessage.style.display = "block";
 
    }
 
}
 
// ------------------------
// Add Transaction
// ------------------------
 
form.addEventListener("submit", async function (e) {
 
    e.preventDefault();
 
    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const date = document.getElementById("date").value;
 
    if (!title || amount <= 0 || !date) return;
 
    try {
 
        const res = await fetch(TRANSACTIONS_URL, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ title, amount, type, date })
        });
 
        if (res.status === 401) {
            return logoutBtn.click();
        }
 
        if (!res.ok) throw new Error("Failed to add transaction");
 
        const newTransaction = await res.json();
 
        transactions.push(newTransaction);
 
        render();
 
        form.reset();
 
    } catch (error) {
 
        console.error(error);
        alert("Could not add transaction. Is the server running?");
 
    }
 
});
 
// ------------------------
// Delete Transaction
// ------------------------
 
async function deleteTransaction(id) {
 
    try {
 
        const res = await fetch(`${TRANSACTIONS_URL}/${id}`, {
            method: "DELETE",
            headers: authHeaders()
        });
 
        if (res.status === 401) {
            return logoutBtn.click();
        }
 
        if (!res.ok) throw new Error("Failed to delete transaction");
 
        transactions = transactions.filter(item => item._id !== id);
 
        render();
 
    } catch (error) {
 
        console.error(error);
        alert("Could not delete transaction. Is the server running?");
 
    }
 
}
 
// ------------------------
// Render
// ------------------------
 
function render() {
 
    tbody.innerHTML = "";
 
    let totalIncome = 0;
    let totalExpense = 0;
 
    const keyword = search.value.toLowerCase();
 
    const filtered = transactions.filter(item => {
 
        const matchSearch = item.title.toLowerCase().includes(keyword);
 
        const matchType =
            filter.value === "all" ||
            item.type === filter.value;
 
        return matchSearch && matchType;
 
    });
 
    emptyMessage.textContent = "No transactions yet.";
    emptyMessage.style.display =
        filtered.length === 0 ? "block" : "none";
 
    filtered.forEach(item => {
 
        const row = document.createElement("tr");
 
        row.innerHTML = `
            <td>${item.title}</td>
            <td>${item.date}</td>
            <td>${item.type}</td>
            <td>₦${item.amount.toLocaleString()}</td>
            <td>
                <button onclick="deleteTransaction('${item._id}')">
                    ❌
                </button>
            </td>
        `;
 
        tbody.appendChild(row);
 
    });
 
    transactions.forEach(item => {
 
        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }
 
    });
 
    income.textContent = `₦${totalIncome.toLocaleString()}`;
    expense.textContent = `₦${totalExpense.toLocaleString()}`;
    balance.textContent = `₦${(totalIncome - totalExpense).toLocaleString()}`;
 
    updateCharts();
 
}
 
// ------------------------
// Search & Filter
// ------------------------
 
search.addEventListener("input", render);
 
filter.addEventListener("change", render);
 
// ------------------------
// Theme
// ------------------------
 
if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light");
    themeBtn.textContent = "☀️";
}
 
themeBtn.addEventListener("click", () => {
 
    document.body.classList.toggle("light");
 
    const isLight = document.body.classList.contains("light");
 
    themeBtn.textContent = isLight ? "☀️" : "🌙";
 
    localStorage.setItem("theme", isLight ? "light" : "dark");
 
});
 
// ------------------------
// Export CSV
// ------------------------
 
exportBtn.addEventListener("click", () => {
 
    if (transactions.length === 0) return;
 
    const header = "Description,Date,Type,Amount\n";
 
    const rows = transactions.map(item =>
        `${item.title},${item.date},${item.type},${item.amount}`
    ).join("\n");
 
    const csvContent = header + rows;
 
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
 
    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions.csv";
    link.click();
 
    URL.revokeObjectURL(url);
 
});
 
// ------------------------
// Charts
// ------------------------
 
function updateCharts() {
 
    const expenses = transactions.filter(t => t.type === "expense");
 
    const labels = expenses.map(t => t.title);
 
    const data = expenses.map(t => t.amount);
 
    if (pieChart) pieChart.destroy();
 
    pieChart = new Chart(
        document.getElementById("pieChart"),
        {
            type: "pie",
            data: {
                labels,
                datasets: [{
                    data
                }]
            }
        }
    );
 
    if (barChart) barChart.destroy();
 
    barChart = new Chart(
        document.getElementById("barChart"),
        {
            type: "bar",
            data: {
                labels,
                datasets: [{
                    label: "Expenses",
                    data
                }]
            }
        }
    );
 
}
 
// ------------------------
// Start App
// ------------------------
 
checkExistingLogin();
 
