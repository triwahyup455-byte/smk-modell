// KUNCI LOCAL STORAGE
const STORAGE_KEY = 'kas_tari_smk_transactions';

// STATE
let transactions = [];

// UTIL: FORMAT RUPIAH
function formatRupiah(value) {
    const number = Number(value) || 0;
    return 'Rp ' + number.toLocaleString('id-ID');
}

// UTIL: MUAT DARI LOCAL STORAGE
function loadTransactions() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        transactions = [];
        return;
    }
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            transactions = parsed;
        } else {
            transactions = [];
        }
    } catch (e) {
        transactions = [];
    }
}

// UTIL: SIMPAN KE LOCAL STORAGE
function saveTransactions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// HITUNG RINGKASAN GLOBAL
function calculateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
        const amount = Number(t.amount);
        if (t.type === 'income') {
            totalIncome += amount;
        } else if (t.type === 'expense') {
            totalExpense += amount;
        }
    });

    const balance = totalIncome - totalExpense;

    document.getElementById('total-income').textContent = formatRupiah(totalIncome);
    document.getElementById('total-expense').textContent = formatRupiah(totalExpense);
    document.getElementById('balance').textContent = formatRupiah(balance);
}

// RENDER TABEL TRANSAKSI
function renderTransactions(filteredList = null) {
    const tbody = document.getElementById('transactions-body');
    tbody.innerHTML = '';

    const list = filteredList || transactions;

    list.forEach((t, index) => {
        const tr = document.createElement('tr');

        const tdNo = document.createElement('td');
        tdNo.textContent = index + 1;

        const tdDate = document.createElement('td');
        tdDate.textContent = t.date;

        const tdType = document.createElement('td');
        tdType.textContent = t.type === 'income' ? 'Pemasukan' : 'Pengeluaran';

        const tdDesc = document.createElement('td');
        tdDesc.textContent = t.description;

        const tdAmount = document.createElement('td');
        const sign = t.type === 'expense' ? '-' : '';
        tdAmount.textContent = sign + formatRupiah(Number(t.amount));

        const tdAction = document.createElement('td');
        tdAction.classList.add('actions');
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Hapus';
        delBtn.className = 'btn small danger';
        delBtn.addEventListener('click', () => deleteTransaction(t.id));
        tdAction.appendChild(delBtn);

        tr.appendChild(tdNo);
        tr.appendChild(tdDate);
        tr.appendChild(tdType);
        tr.appendChild(tdDesc);
        tr.appendChild(tdAmount);
        tr.appendChild(tdAction);

        tbody.appendChild(tr);
    });
}

// RENDER TABEL TRANSAKSI DENGAN SALDO BERJALAN
function renderTransactions(filteredList = null) {
    const tbody = document.getElementById('transactions-body');
    tbody.innerHTML = '';

    const list = filteredList || transactions;

    // urutkan dulu supaya saldo konsisten
    const sorted = [...list].sort((a, b) => {
        if (a.date === b.date) {
            return a.id - b.id;
        }
        return a.date.localeCompare(b.date);
    });

    let runningBalance = 0;

    sorted.forEach((t, index) => {
        const amount = Number(t.amount);
        if (t.type === 'income') {
            runningBalance += amount;
        } else if (t.type === 'expense') {
            runningBalance -= amount;
        }

        const tr = document.createElement('tr');

        const tdNo = document.createElement('td');
        tdNo.textContent = index + 1;

        const tdDate = document.createElement('td');
        tdDate.textContent = t.date;

        const tdType = document.createElement('td');
        tdType.textContent = t.type === 'income' ? 'Pemasukan' : 'Pengeluaran';

        const tdDesc = document.createElement('td');
        tdDesc.textContent = t.description;

        const tdAmount = document.createElement('td');
        const sign = t.type === 'expense' ? '-' : '';
        tdAmount.textContent = sign + formatRupiah(amount);

        const tdBalance = document.createElement('td');   // saldo per baris
        tdBalance.textContent = formatRupiah(runningBalance);

        const tdAction = document.createElement('td');
        tdAction.classList.add('actions');
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Hapus';
        delBtn.className = 'btn small danger';
        delBtn.addEventListener('click', () => deleteTransaction(t.id));
        tdAction.appendChild(delBtn);

        tr.appendChild(tdNo);
        tr.appendChild(tdDate);
        tr.appendChild(tdType);
        tr.appendChild(tdDesc);
        tr.appendChild(tdAmount);
        tr.appendChild(tdBalance);
        tr.appendChild(tdAction);

        tbody.appendChild(tr);
    });
}


// TAMBAH TRANSAKSI
function addTransaction(data) {
    const newTransaction = {
        id: Date.now(),
        type: data.type, // 'income' | 'expense'
        date: data.date, // 'YYYY-MM-DD'
        amount: Number(data.amount),
        description: data.description
    };
    transactions.push(newTransaction);
    saveTransactions();
    calculateSummary();
    applyCurrentFilter(); // agar tabel ikut filter aktif
}

// HAPUS TRANSAKSI
function deleteTransaction(id) {
    if (!confirm('Hapus transaksi ini?')) return;
    transactions = transactions.filter(t => t.id !== id);
    saveTransactions();
    calculateSummary();
    applyCurrentFilter();
}

// HAPUS SEMUA TRANSAKSI
function clearAllTransactions() {
    if (!confirm('Hapus SEMUA data kas?')) return;
    transactions = [];
    saveTransactions();
    calculateSummary();
    renderTransactions();
    updateRecapLabelAndValues(transactions, '', '');
}

// FILTER & REKAP

function filterTransactions(month, year) {
    return transactions.filter(t => {
        const d = new Date(t.date);
        const m = d.getMonth() + 1;
        const y = d.getFullYear();

        const matchMonth = month ? m === Number(month) : true;
        const matchYear = year ? y === Number(year) : true;

        return matchMonth && matchYear;
    });
}

function calculateRecap(list) {
    let totalIncome = 0;
    let totalExpense = 0;

    list.forEach(t => {
        const amount = Number(t.amount);
        if (t.type === 'income') {
            totalIncome += amount;
        } else if (t.type === 'expense') {
            totalExpense += amount;
        }
    });

    const balance = totalIncome - totalExpense;
    return { totalIncome, totalExpense, balance };
}

function getMonthName(number) {
    const names = [
        '',
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember'
    ];
    return names[Number(number)] || '';
}

function updateRecapLabelAndValues(list, month, year) {
    const recap = calculateRecap(list);

    let label = 'Semua transaksi';
    if (month || year) {
        const monthName = month ? getMonthName(month) : '';
        if (monthName && year) {
            label = `Periode ${monthName} ${year}`;
        } else if (monthName && !year) {
            label = `Periode ${monthName}`;
        } else if (!monthName && year) {
            label = `Periode tahun ${year}`;
        }
    }

    document.getElementById('recap-label').textContent = label;
    document.getElementById('recap-income').textContent = formatRupiah(recap.totalIncome);
    document.getElementById('recap-expense').textContent = formatRupiah(recap.totalExpense);
    document.getElementById('recap-balance').textContent = formatRupiah(recap.balance);
}

// SIMPAN FILTER AKTIF DI MEMORI (bukan localStorage, secukupnya saja)
let currentFilter = { month: '', year: '' };

function applyCurrentFilter() {
    const { month, year } = currentFilter;
    const filtered = filterTransactions(month, year);
    renderTransactions(filtered);
    updateRecapLabelAndValues(filtered, month, year);
}

// EXPORT EXCEL DENGAN SHEETJS
// Menggunakan library SheetJS untuk mengkonversi tabel HTML menjadi file .xlsx. [web:14]
function exportToExcel() {
    const table = document.getElementById('transactions-table');
    const wb = XLSX.utils.table_to_book(table, { sheet: 'Rekap Kas' });
    const fileName = buildFileName('rekap-kas', 'xlsx');
    XLSX.writeFile(wb, fileName);
}

   
  // BANTUAN NAMA FILE BERDASARKAN FILTER
function buildFileName(base, ext) {
    const { month, year } = currentFilter;
    let suffix = '';
    if (month || year) {
        const mName = month ? getMonthName(month) : '';
        if (mName && year) {
            suffix = `-${year}-${String(month).padStart(2, '0')}`;
        } else if (mName) {
            suffix = `-${mName.toLowerCase()}`;
        } else if (year) {
            suffix = `-${year}`;
        }
    }
    return `${base}${suffix}.${ext}`;
}

// INISIALISASI EVENT LISTENER
document.addEventListener('DOMContentLoaded', () => {
    // Muat data
    loadTransactions();
    calculateSummary();
    renderTransactions();
    updateRecapLabelAndValues(transactions, '', '');

    const form = document.getElementById('transaction-form');
    const clearAllBtn = document.getElementById('clear-all');
    const applyFilterBtn = document.getElementById('apply-filter');
    const resetFilterBtn = document.getElementById('reset-filter');
    const exportExcelBtn = document.getElementById('export-excel');
    
    form.addEventListener('submit', e => {
        e.preventDefault();
        const type = document.getElementById('type').value;
        const date = document.getElementById('date').value;
        const amountInput = document.getElementById('amount').value;
        const description = document.getElementById('description').value.trim();

        if (!date || !amountInput || !description) {
            alert('Lengkapi semua field transaksi.');
            return;
        }

        const amount = Number(amountInput);
        if (isNaN(amount) || amount <= 0) {
            alert('Nominal harus lebih besar dari 0.');
            return;
        }

        addTransaction({ type, date, amount, description });

        form.reset();
    });

    clearAllBtn.addEventListener('click', clearAllTransactions);

    applyFilterBtn.addEventListener('click', () => {
        const month = document.getElementById('filter-month').value;
        const year = document.getElementById('filter-year').value;

        currentFilter = { month, year };
        applyCurrentFilter();
    });

    resetFilterBtn.addEventListener('click', () => {
        document.getElementById('filter-month').value = '';
        document.getElementById('filter-year').value = '';
        currentFilter = { month: '', year: '' };
        applyCurrentFilter();
    });

    exportExcelBtn.addEventListener('click', exportToExcel);
    exportPdfBtn.addEventListener('click', exportToPDF);
});