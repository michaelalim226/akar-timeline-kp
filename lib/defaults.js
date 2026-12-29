function getDefaultStore() {
  return {
    group: {
      name: 'KP Kelompok 4 — Nusantara Digital',
      company: 'PT Nusantara Digital Studio',
      division: 'Divisi Produk & Rekayasa Web',
      period: 'Desember 2026 – Februari 2027',
      startDate: '2026-12-14',
      description:
        'Jurnal akar kegiatan harian Kerja Praktik kami. Setiap tanggal dan progres tim terjalin menurun seperti akar yang terus tumbuh.'
    },
    members: [
      {
        id: 'mem_raka',
        name: 'Raka Pratama',
        role: 'Backend & API',
        color: '#B85636',
        initials: 'RP',
        joinedAt: '2026-12-14T08:00:00.000Z'
      },
      {
        id: 'mem_nadya',
        name: 'Nadya Kusuma',
        role: 'UI/UX & Frontend',
        color: '#56724B',
        initials: 'NK',
        joinedAt: '2026-12-14T08:00:00.000Z'
      },
      {
        id: 'mem_dimas',
        name: 'Dimas Saputra',
        role: 'Data & QA',
        color: '#B5802A',
        initials: 'DS',
        joinedAt: '2026-12-14T08:00:00.000Z'
      },
      {
        id: 'mem_sinta',
        name: 'Sinta Maharani',
        role: 'Analis & Laporan',
        color: '#7A5440',
        initials: 'SM',
        joinedAt: '2026-12-14T08:00:00.000Z'
      }
    ],
    notes: [
      {
        id: 'note_1',
        date: '2026-12-14',
        title: 'Hari Pertama KP: Onboarding & Setup Workspace Tim',
        content:
          'Kenalan dengan mentor lapangan (Kak Farhan) dan tim produk. Kami langsung setup repository Git bersama, akses staging server, serta menyepakati ritme standup singkat tiap pagi jam 09.00 WIB.\n\nTarget minggu pertama: pahami arsitektur aplikasi internal dan alur pencatatan operasional.',
        authorId: 'mem_raka',
        category: 'Rapat',
        mood: 'semangat',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '🔥': ['Nadya Kusuma', 'Dimas Saputra'],
          '🙌': ['Sinta Maharani']
        },
        comments: [
          {
            id: 'cmt_1',
            authorName: 'Nadya Kusuma',
            text: 'Mentornya asik banget, penjelasannya terstruktur rapi!',
            createdAt: '2026-12-14T10:15:00.000Z'
          }
        ],
        createdAt: '2026-12-14T09:30:00.000Z',
        updatedAt: '2026-12-14T09:30:00.000Z'
      },
      {
        id: 'note_2',
        date: '2026-12-14',
        title: 'Eksplorasi Design System & Audit Tampilan Lama',
        content:
          'Mengumpulkan screenshot modul lama dan mencatat pain points dari sisi pengguna internal. Mulai menyusun palet warna baru dan komponen form supaya konsisten di seluruh halaman.',
        authorId: 'mem_nadya',
        category: 'Riset',
        mood: 'produktif',
        linkUrl: 'https://www.figma.com',
        linkLabel: 'Board Audit UI KP',
        photoUrl: '',
        reactions: {
          '💡': ['Raka Pratama', 'Sinta Maharani']
        },
        comments: [],
        createdAt: '2026-12-14T14:20:00.000Z',
        updatedAt: '2026-12-14T14:20:00.000Z'
      },
      {
        id: 'note_3',
        date: '2026-12-17',
        title: 'Observasi Lapangan di Divisi Operasional & Wawancara User',
        content:
          'Turun langsung ke ruang operasional untuk melihat bagaimana staf mencatat distribusi harian. Ternyata masih banyak rekap manual di spreadsheet terpisah.\n\n• 3 bottleneck utama ditemukan di proses verifikasi\n• User butuh ringkasan harian yang cepat difilter per tanggal',
        authorId: 'mem_sinta',
        category: 'Lapangan',
        mood: 'kompak',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '👏': ['Raka Pratama', 'Nadya Kusuma', 'Dimas Saputra'],
          '🔥': ['Dimas Saputra']
        },
        comments: [
          {
            id: 'cmt_2',
            authorName: 'Dimas Saputra',
            text: 'Catatan wawancaranya nanti aku bantu rapihin jadi tabel kebutuhan sistem ya.',
            createdAt: '2026-12-17T16:05:00.000Z'
          }
        ],
        createdAt: '2026-12-17T15:10:00.000Z',
        updatedAt: '2026-12-17T15:10:00.000Z'
      },
      {
        id: 'note_4',
        date: '2026-12-21',
        title: 'Sprint 1: Membangun Endpoint Log Kegiatan & Skema Database',
        content:
          'Selesai merancang tabel `activity_logs`, `team_members`, dan `daily_notes`. Endpoint CRUD dasar sudah jalan di lokal lengkap dengan validasi input tanggal dan kategori kegiatan.',
        authorId: 'mem_raka',
        category: 'Project',
        mood: 'produktif',
        linkUrl: 'https://github.com',
        linkLabel: 'Pull Request #12 — API Log',
        photoUrl: '',
        reactions: {
          '🔥': ['Dimas Saputra', 'Nadya Kusuma'],
          '❤️': ['Sinta Maharani']
        },
        comments: [],
        createdAt: '2026-12-21T11:45:00.000Z',
        updatedAt: '2026-12-21T11:45:00.000Z'
      },
      {
        id: 'note_5',
        date: '2026-12-21',
        title: 'Slicing Halaman Dashboard & Filter Tanggal Interaktif',
        content:
          'Mengubah hasil wireframe menjadi komponen responsif. Menambahkan filter cepat berdasarkan anggota dan kategori, plus state kosong yang ramah ketika belum ada catatan.',
        authorId: 'mem_nadya',
        category: 'Project',
        mood: 'semangat',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '👏': ['Raka Pratama']
        },
        comments: [],
        createdAt: '2026-12-21T16:30:00.000Z',
        updatedAt: '2026-12-21T16:30:00.000Z'
      },
      {
        id: 'note_6',
        date: '2026-12-24',
        title: 'Debugging Sinkronisasi Data & Pengujian Skenario Batas',
        content:
          'Menemukan isu zona waktu UTC vs WIB saat pergantian hari pukul 00.00. Sudah diperbaiki dengan normalisasi tanggal lokal YYYY-MM-DD dan ditambah 14 kasus uji manual untuk filter ganda.',
        authorId: 'mem_dimas',
        category: 'Project',
        mood: 'problem_solving',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '💡': ['Raka Pratama'],
          '🔥': ['Sinta Maharani', 'Nadya Kusuma']
        },
        comments: [
          {
            id: 'cmt_3',
            authorName: 'Raka Pratama',
            text: 'Mantap Dim, untung ketahuan sebelum demo ke mentor!',
            createdAt: '2026-12-24T13:40:00.000Z'
          }
        ],
        createdAt: '2026-12-24T13:00:00.000Z',
        updatedAt: '2026-12-24T13:00:00.000Z'
      },
      {
        id: 'note_7',
        date: '2026-12-28',
        title: 'Demo Progres Bulanan ke Mentor & Mulai Menyusun Logbook Laporan',
        content:
          'Alhamdulillah demo alur pencatatan kegiatan harian berjalan lancar! Mentor memberi masukan untuk menambahkan ringkasan kontribusi tim dan fitur ekspor catatan supaya mempermudah penyusunan laporan akhir KP.\n\nLangkah selanjutnya:\n1. Rapikan dokumentasi API di Notion\n2. Susun Bab II & lampiran tangkapan layar aplikasi',
        authorId: 'mem_sinta',
        category: 'Presentasi',
        mood: 'kompak',
        linkUrl: 'https://notion.so',
        linkLabel: 'Notulensi Demo Mentor',
        photoUrl: '',
        reactions: {
          '🔥': ['Raka Pratama', 'Nadya Kusuma', 'Dimas Saputra'],
          '❤️': ['Nadya Kusuma']
        },
        comments: [],
        createdAt: '2026-12-28T04:15:00.000Z',
        updatedAt: '2026-12-28T04:15:00.000Z'
      }
    ],
    dateHighlights: {}
  };
}

function normalizeStore(raw) {
  const fallback = getDefaultStore();
  if (!raw || typeof raw !== 'object') return fallback;
  const dateHighlights =
    raw.dateHighlights && typeof raw.dateHighlights === 'object' && !Array.isArray(raw.dateHighlights)
      ? raw.dateHighlights
      : {};
  return {
    group: { ...fallback.group, ...(raw.group || {}) },
    members: Array.isArray(raw.members) ? raw.members : fallback.members,
    notes: Array.isArray(raw.notes) ? raw.notes : [],
    dateHighlights
  };
}

module.exports = { getDefaultStore, normalizeStore };