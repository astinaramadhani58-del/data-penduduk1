const defaultData = [
  {
    id: 1,
    nik: "1205011508820001",
    kk: "1205011002100001",
    nama: "Budi Santoso",
    hubungan: "Kepala Keluarga",
    gender: "Laki-laki",
    tempatLahir: "Binjai",
    tglLahir: "1982-08-15",
    agama: "Islam",
    pendidikan: "SMA/Sederajat",
    pekerjaan: "Petani",
    dusun: "Dusun I Mawar",
    rtrw: "001/001",
    status: "Aktif",
  },
  {
    id: 2,
    nik: "1205015204850002",
    kk: "1205011002100001",
    nama: "Siti Aminah",
    hubungan: "Istri",
    gender: "Perempuan",
    tempatLahir: "Medan",
    tglLahir: "1985-04-12",
    agama: "Islam",
    pendidikan: "SMA/Sederajat",
    pekerjaan: "IRT",
    dusun: "Dusun I Mawar",
    rtrw: "001/001",
    status: "Aktif",
  },
  {
    id: 3,
    nik: "1205012211780004",
    kk: "1205010506080002",
    nama: "Joko Widodo",
    hubungan: "Kepala Keluarga",
    gender: "Laki-laki",
    tempatLahir: "Langkat",
    tglLahir: "1978-11-22",
    agama: "Islam",
    pendidikan: "Sarjana (S1/D4)",
    pekerjaan: "Guru",
    dusun: "Dusun II Melati",
    rtrw: "002/001",
    status: "Aktif",
  },
];

let pendudukList =
  JSON.parse(localStorage.getItem("sidesa_penduduk")) || defaultData;
let charts = {};

document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons();
  refreshAll();
});

function saveDataToStorage() {
  localStorage.setItem("sidesa_penduduk", JSON.stringify(pendudukList));
}

function refreshAll() {
  updateDashboard();
  renderTable();
  renderKK();
}

function calculateAge(dobString) {
  const dob = new Date(dobString);
  const diffMs = Date.now() - dob.getTime();
  const ageDt = new Date(diffMs);
  return Math.abs(ageDt.getUTCFullYear() - 1970);
}

function switchTab(tabName) {
  document
    .querySelectorAll(".tab-content")
    .forEach((el) => el.classList.add("hidden"));
  document.getElementById(`tab-${tabName}`).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.remove("bg-emerald-800", "text-white");
    btn.classList.add("text-emerald-200");
  });
  const activeBtn = document.getElementById(`nav-${tabName}`);
  activeBtn.classList.add("bg-emerald-800", "text-white");
  activeBtn.classList.remove("text-emerald-200");

  const titles = {
    dashboard: [
      "Dashboard Kependudukan",
      "Ringkasan statistik dan demografi warga Desa Suka Makmur",
    ],
    penduduk: [
      "Manajemen Data Penduduk",
      "Kelola data induk warga, pencarian, dan pembaruan status",
    ],
    kk: [
      "Data Kartu Keluarga (KK)",
      "Pengelompokan penduduk berdasarkan Nomor Kartu Keluarga",
    ],
  };
  document.getElementById("page-title").innerText = titles[tabName][0];
  document.getElementById("page-subtitle").innerText = titles[tabName][1];
}

function updateDashboard() {
  const aktif = pendudukList.filter((p) => p.status === "Aktif");
  const nonAktif = pendudukList.filter((p) => p.status !== "Aktif");
  const uniqueKK = new Set(aktif.map((p) => p.kk)).size;
  const laki = aktif.filter((p) => p.gender === "Laki-laki").length;
  const perempuan = aktif.filter((p) => p.gender === "Perempuan").length;
  const totalAktif = aktif.length;

  document.getElementById("stat-total").innerText = totalAktif;
  document.getElementById("stat-kk").innerText = uniqueKK;
  document.getElementById("stat-gender").innerText = `${laki} / ${perempuan}`;

  const pctL = totalAktif ? Math.round((laki / totalAktif) * 100) : 0;
  const pctP = totalAktif ? Math.round((perempuan / totalAktif) * 100) : 0;
  document.getElementById("stat-gender-pct").innerText =
    `${pctL}% Laki-laki | ${pctP}% Perempuan`;
  document.getElementById("stat-nonaktif").innerText = nonAktif.length;

  renderCharts(aktif, laki, perempuan);
}

function renderCharts(aktif, laki, perempuan) {
  const dusunLabels = [
    "Dusun I Mawar",
    "Dusun II Melati",
    "Dusun III Anggrek",
    "Dusun IV Kenanga",
  ];
  const dusunCounts = dusunLabels.map(
    (d) => aktif.filter((p) => p.dusun === d).length,
  );

  if (charts.dusun) charts.dusun.destroy();
  charts.dusun = new Chart(document.getElementById("chartDusun"), {
    type: "bar",
    data: {
      labels: ["Dusun I", "Dusun II", "Dusun III", "Dusun IV"],
      datasets: [
        { data: dusunCounts, backgroundColor: "#10b981", borderRadius: 6 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
    },
  });

  let balita = 0,
    anak = 0,
    produktif = 0,
    lansia = 0;
  aktif.forEach((p) => {
    const age = calculateAge(p.tglLahir);
    if (age <= 5) balita++;
    else if (age <= 17) anak++;
    else if (age <= 59) produktif++;
    else lansia++;
  });

  if (charts.usia) charts.usia.destroy();
  charts.usia = new Chart(document.getElementById("chartUsia"), {
    type: "bar",
    data: {
      labels: ["Balita", "Anak", "Produktif", "Lansia"],
      datasets: [
        {
          data: [balita, anak, produktif, lansia],
          backgroundColor: ["#3b82f6", "#6366f1", "#059669", "#f59e0b"],
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
    },
  });

  if (charts.gender) charts.gender.destroy();
  charts.gender = new Chart(document.getElementById("chartGender"), {
    type: "doughnut",
    data: {
      labels: ["Laki-laki", "Perempuan"],
      datasets: [
        {
          data: [laki, perempuan],
          backgroundColor: ["#0284c7", "#ec4899"],
          borderWidth: 0,
        },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false },
  });
}

function renderTable() {
  const search = document.getElementById("filter-search").value.toLowerCase();
  const dusun = document.getElementById("filter-dusun").value;
  const gender = document.getElementById("filter-gender").value;
  const status = document.getElementById("filter-status").value;

  const filtered = pendudukList.filter((p) => {
    return (
      (p.nama.toLowerCase().includes(search) ||
        p.nik.includes(search) ||
        p.kk.includes(search)) &&
      (!dusun || p.dusun === dusun) &&
      (!gender || p.gender === gender) &&
      (!status || p.status === status)
    );
  });

  const tbody = document.getElementById("table-body");
  const emptyState = document.getElementById("empty-state");
  tbody.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  filtered.forEach((p) => {
    const age = calculateAge(p.tglLahir);
    const badgeColor =
      p.status === "Aktif"
        ? "bg-emerald-100 text-emerald-700"
        : p.status === "Pindah"
          ? "bg-amber-100 text-amber-700"
          : "bg-red-100 text-red-700";

    const tr = document.createElement("tr");
    tr.className = "hover:bg-slate-50 transition";
    tr.innerHTML = `
      <td class="py-3.5 px-4"><div class="font-mono text-xs font-semibold">${p.nik}</div><div class="font-mono text-[11px] text-slate-400">KK: ${p.kk}</div></td>
      <td class="py-3.5 px-4"><div class="font-semibold">${p.nama}</div><div class="text-xs text-slate-500">${p.hubungan}</div></td>
      <td class="py-3.5 px-4"><div>${p.gender === "Laki-laki" ? "L" : "P"} • ${age} Thn</div><div class="text-xs text-slate-400">${p.tempatLahir}, ${p.tglLahir}</div></td>
      <td class="py-3.5 px-4"><div>${p.dusun}</div><div class="text-xs text-slate-400">RT/RW ${p.rtrw}</div></td>
      <td class="py-3.5 px-4 text-slate-600">${p.pekerjaan}</td>
      <td class="py-3.5 px-4"><span class="px-2.5 py-1 rounded-full text-xs font-semibold ${badgeColor}">${p.status}</span></td>
      <td class="no-print py-3.5 px-4 text-right space-x-1">
        <button onclick="viewDetail(${p.id})" class="p-1.5 text-slate-500 hover:text-blue-600"><i data-lucide="eye" class="w-4 h-4"></i></button>
        <button onclick="editPenduduk(${p.id})" class="p-1.5 text-slate-500 hover:text-emerald-600"><i data-lucide="edit-3" class="w-4 h-4"></i></button>
        <button onclick="deletePenduduk(${p.id})" class="p-1.5 text-slate-500 hover:text-red-600"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  lucide.createIcons();
}

function renderKK() {
  const search = document.getElementById("filter-kk").value.toLowerCase();
  const grouped = {};
  pendudukList.forEach((p) => {
    if (!grouped[p.kk]) grouped[p.kk] = [];
    grouped[p.kk].push(p);
  });

  const container = document.getElementById("kk-container");
  container.innerHTML = "";

  Object.keys(grouped).forEach((noKK) => {
    const anggota = grouped[noKK];
    const kepala =
      anggota.find((a) => a.hubungan === "Kepala Keluarga") || anggota[0];

    if (
      search &&
      !noKK.includes(search) &&
      !kepala.nama.toLowerCase().includes(search)
    )
      return;

    const card = document.createElement("div");
    card.className =
      "bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between";
    card.innerHTML = `
      <div>
        <div class="flex items-start justify-between border-b border-slate-100 pb-3 mb-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">No. KK: ${noKK}</span>
            <h4 class="font-bold text-slate-800 text-base mt-0.5">${kepala.nama}</h4>
            <p class="text-xs text-slate-500">${kepala.dusun} • RT/RW ${kepala.rtrw}</p>
          </div>
          <span class="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-lg">${anggota.length} Anggota</span>
        </div>
        <ul class="space-y-2 text-xs">
          ${anggota.map((a) => `<li class="flex items-center justify-between py-1 border-b border-slate-50 last:border-0"><div><span class="font-medium text-slate-800">${a.nama}</span><span class="text-slate-400 ml-1">(${a.gender === "Laki-laki" ? "L" : "P"}, ${calculateAge(a.tglLahir)} th)</span></div><span class="text-slate-500 font-medium">${a.hubungan}</span></li>`).join("")}
        </ul>
      </div>
    `;
    container.appendChild(card);
  });
}

function openModalForm() {
  document.getElementById("penduduk-form").reset();
  document.getElementById("edit-id").value = "";
  document.getElementById("modal-title").innerText =
    "Tambah Data Penduduk Baru";
  document.getElementById("err-nik").classList.add("hidden");
  document.getElementById("err-kk").classList.add("hidden");
  document.getElementById("modal-form").classList.remove("hidden");
  document.getElementById("modal-form").classList.add("flex");
}

function closeModalForm() {
  document.getElementById("modal-form").classList.add("hidden");
  document.getElementById("modal-form").classList.remove("flex");
}

function editPenduduk(id) {
  const p = pendudukList.find((item) => item.id === id);
  if (!p) return;

  document.getElementById("edit-id").value = p.id;
  document.getElementById("modal-title").innerText = "Edit Data Penduduk";
  document.getElementById("input-nik").value = p.nik;
  document.getElementById("input-kk").value = p.kk;
  document.getElementById("input-nama").value = p.nama;
  document.getElementById("input-hubungan").value = p.hubungan;
  document.getElementById("input-gender").value = p.gender;
  document.getElementById("input-tempat-lahir").value = p.tempatLahir;
  document.getElementById("input-tgl-lahir").value = p.tglLahir;
  document.getElementById("input-agama").value = p.agama;
  document.getElementById("input-pendidikan").value = p.pendidikan;
  document.getElementById("input-pekerjaan").value = p.pekerjaan;
  document.getElementById("input-dusun").value = p.dusun;
  document.getElementById("input-rtrw").value = p.rtrw;
  document.getElementById("input-status").value = p.status;

  document.getElementById("modal-form").classList.remove("hidden");
  document.getElementById("modal-form").classList.add("flex");
}

function savePenduduk(e) {
  e.preventDefault();
  const nik = document.getElementById("input-nik").value.trim();
  const kk = document.getElementById("input-kk").value.trim();
  const editId = document.getElementById("edit-id").value;
  const is16Digits = /^\d{16}$/;
  let valid = true;

  if (!is16Digits.test(nik)) {
    document.getElementById("err-nik").classList.remove("hidden");
    valid = false;
  } else document.getElementById("err-nik").classList.add("hidden");

  if (!is16Digits.test(kk)) {
    document.getElementById("err-kk").classList.remove("hidden");
    valid = false;
  } else document.getElementById("err-kk").classList.add("hidden");

  if (!valid) return;

  const duplicate = pendudukList.find((p) => p.nik === nik && p.id != editId);
  if (duplicate) {
    alert(`NIK ${nik} sudah terdaftar atas nama ${duplicate.nama}!`);
    return;
  }

  const payload = {
    id: editId ? Number(editId) : Date.now(),
    nik,
    kk,
    nama: document.getElementById("input-nama").value.trim(),
    hubungan: document.getElementById("input-hubungan").value,
    gender: document.getElementById("input-gender").value,
    tempatLahir: document.getElementById("input-tempat-lahir").value.trim(),
    tglLahir: document.getElementById("input-tgl-lahir").value,
    agama: document.getElementById("input-agama").value,
    pendidikan: document.getElementById("input-pendidikan").value,
    pekerjaan: document.getElementById("input-pekerjaan").value.trim(),
    dusun: document.getElementById("input-dusun").value,
    rtrw: document.getElementById("input-rtrw").value.trim(),
    status: document.getElementById("input-status").value,
  };

  if (editId) {
    const index = pendudukList.findIndex((p) => p.id === Number(editId));
    pendudukList[index] = payload;
  } else {
    pendudukList.unshift(payload);
  }

  saveDataToStorage();
  refreshAll();
  closeModalForm();
}

function deletePenduduk(id) {
  const p = pendudukList.find((item) => item.id === id);
  if (confirm(`Hapus data warga "${p.nama}"?`)) {
    pendudukList = pendudukList.filter((item) => item.id !== id);
    saveDataToStorage();
    refreshAll();
  }
}

function viewDetail(id) {
  const p = pendudukList.find((item) => item.id === id);
  if (!p) return;

  document.getElementById("detail-nama").innerText = p.nama;
  document.getElementById("detail-content").innerHTML = `
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">NIK</span><span class="col-span-2 font-mono font-semibold">${p.nik}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">No. KK</span><span class="col-span-2 font-mono font-semibold">${p.kk}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">Hubungan</span><span class="col-span-2 font-medium">${p.hubungan}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">Gender</span><span class="col-span-2 font-medium">${p.gender}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">TTL</span><span class="col-span-2 font-medium">${p.tempatLahir}, ${p.tglLahir}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">Agama</span><span class="col-span-2 font-medium">${p.agama}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">Pendidikan</span><span class="col-span-2 font-medium">${p.pendidikan}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">Pekerjaan</span><span class="col-span-2 font-medium">${p.pekerjaan}</span></div>
    <div class="grid grid-cols-3 py-1.5 border-b"><span class="text-slate-500">Dusun</span><span class="col-span-2 font-medium">${p.dusun} (RT/RW ${p.rtrw})</span></div>
    <div class="grid grid-cols-3 py-1.5"><span class="text-slate-500">Status</span><span class="col-span-2 font-semibold text-emerald-700">${p.status}</span></div>
  `;

  document.getElementById("modal-detail").classList.remove("hidden");
  document.getElementById("modal-detail").classList.add("flex");
}

function closeModalDetail() {
  document.getElementById("modal-detail").classList.add("hidden");
  document.getElementById("modal-detail").classList.remove("flex");
}

function exportCSV() {
  const headers = [
    "NIK",
    "Nomor_KK",
    "Nama_Lengkap",
    "Hubungan_Keluarga",
    "Jenis_Kelamin",
    "Tempat_Lahir",
    "Tanggal_Lahir",
    "Agama",
    "Pendidikan",
    "Pekerjaan",
    "Dusun",
    "RT_RW",
    "Status",
  ];
  const rows = pendudukList.map((p) =>
    [
      `"${p.nik}"`,
      `"${p.kk}"`,
      `"${p.nama}"`,
      `"${p.hubungan}"`,
      `"${p.gender}"`,
      `"${p.tempatLahir}"`,
      `"${p.tglLahir}"`,
      `"${p.agama}"`,
      `"${p.pendidikan}"`,
      `"${p.pekerjaan}"`,
      `"${p.dusun}"`,
      `"${p.rtrw}"`,
      `"${p.status}"`,
    ].join(","),
  );
  const csvContent =
    "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute(
    "download",
    `Data_Penduduk_${new Date().toISOString().slice(0, 10)}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function printReport() {
  switchTab("penduduk");
  document.getElementById("print-date").innerText =
    "Dicetak pada: " + new Date().toLocaleDateString("id-ID");
  setTimeout(() => window.print(), 300);
}

function resetDemoData() {
  if (confirm("Kembalikan data ke pengaturan awal?")) {
    localStorage.removeItem("sidesa_penduduk");
    pendudukList = [...defaultData];
    saveDataToStorage();
    refreshAll();
  }
}
