"use client";
import React, { useState, useEffect } from 'react';
import { Users, Calendar, Clock, BookOpen, BarChart3, Menu, X, Search, Plus, Edit2, Trash2, Download, TrendingUp, Award, CheckCircle, XCircle, Filter, RefreshCw, Settings, Bell, Sun, SunMedium, SunDim } from 'lucide-react';

// Interface types
interface Jurusan {
  kode: string;
  nama: string;
  color: string;
  day: number;
}

interface JadwalSholat {
  id: number;
  nama_sholat: string;
  waktu_mulai: string;
  waktu_selesai: string;
  hari: number[];
  jurusan: string;
  kelas: string; // Menambahkan kelas ke jadwal
}

interface Siswa {
  id_siswa: number;
  nis: string;
  nama_siswa: string;
  jenis_kelamin: string;
  kelas: string;
  jurusan: string;
  id_kelas: number;
}

interface Absensi {
  id_absen: number;
  id_siswa: number;
  id_sholat: number;
  status: string;
  deskripsi: string;
  created_at: string;
}

interface SesiSholat {
  id_sholat: number;
  nama_sholat: string;
  waktu_mulai: string;
  waktu_selesai: string;
  tanggal: string;
  jurusan: string;
}

interface FormData {
  // Jadwal
  id?: number;
  nama_sholat?: string;
  waktu_mulai?: string;
  waktu_selesai?: string;
  hari?: number[];
  jurusan?: string;
  kelas?: string; // Menambahkan kelas ke form data
  // Siswa
  nis?: string;
  nama_siswa?: string;
  jenis_kelamin?: string;
  kelas_siswa?: string; // Menamai ulang untuk menghindari konflik
  // Absensi
  status?: string;
  deskripsi?: string;
  id_siswa?: number;
  id_sholat?: number;
}

export default function AbsensiSholatModern() {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'jadwal' | 'siswa' | 'absensi' | 'laporan'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'jadwal' | 'siswa' | 'sesi' | 'absensi' | null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterJurusan, setFilterJurusan] = useState('all');

  // Jadwal sholat
  const [jadwalSholat, setJadwalSholat] = useState<JadwalSholat[]>([
    { 
      id: 1, 
      nama_sholat: 'Dhuha', 
      waktu_mulai: '07:00', 
      waktu_selesai: '08:00',
      hari: [1, 2, 3, 4, 5], // Senin-Jumat
      jurusan: 'all',
      kelas: '10,11' // Kelas 10 dan 11
    },
    { 
      id: 2, 
      nama_sholat: 'Dhuhr', 
      waktu_mulai: '12:00', 
      waktu_selesai: '13:00',
      hari: [1, 2, 3, 4, 5], // Senin-Jumat
      jurusan: 'all',
      kelas: '10,11'
    },
    { 
      id: 3, 
      nama_sholat: 'Jumat', 
      waktu_mulai: '12:00', 
      waktu_selesai: '13:00',
      hari: [5], // Jumat saja
      jurusan: 'all',
      kelas: '10,11'
    }
  ]);

  // Daftar jurusan di SMKN 2 Singosari
  const jurusanList: Jurusan[] = [
    { kode: 'RPL', nama: 'Rekayasa Perangkat Lunak', color: 'from-blue-500 to-blue-600', day: 1 },
    { kode: 'TKJ', nama: 'Teknik Komputer & Jaringan', color: 'from-green-500 to-green-600', day: 2 },
    { kode: 'DKV', nama: 'Desain Komunikasi Visual', color: 'from-purple-500 to-purple-600', day: 3 },
    { kode: 'ANI', nama: 'Animasi', color: 'from-pink-500 to-pink-600', day: 4 },
    { kode: 'BRC', nama: 'Broadcasting', color: 'from-orange-500 to-orange-600', day: 5 },
    { kode: 'MT', nama: 'Mekatronika', color: 'from-red-500 to-red-600', day: 6 },
    { kode: 'AV', nama: 'Audio Video', color: 'from-indigo-500 to-indigo-600', day: 0 },
    { kode: 'EI', nama: 'Elektronika Industri', color: 'from-teal-500 to-teal-600', day: 1 }
  ];

  // Fungsi mendapatkan jurusan hari ini
  const getJurusanHariIni = (): Jurusan => {
    const today = new Date().getDay();
    const jurusan = jurusanList.find(j => j.day === today);
    return jurusan || jurusanList[0];
  };

  const jurusanHariIni = getJurusanHariIni();

  // Generate data siswa dummy
    // Generate data siswa dummy
    const generateSiswaData = (): Siswa[] => {
      const data: Siswa[] = [];
      let id = 1;
      jurusanList.forEach(jurusan => {
        for (let kelas = 10; kelas <= 12; kelas++) {
          for (let i = 1; i <= 33; i++) {
            data.push({
              id_siswa: id++,
              nis: `${2020 + (12 - kelas)}${jurusan.kode}${String(i).padStart(3, '0')}`,
              nama_siswa: `Siswa ${jurusan.kode} ${i}`,
              jenis_kelamin: i % 2 === 0 ? 'Laki-laki' : 'Perempuan',
              kelas: `${kelas} ${jurusan.kode}`,
              jurusan: jurusan.kode,
              id_kelas: id
            });
          }
        }
      });
      return data;
    };

  const [siswaData, setSiswaData] = useState<Siswa[]>(generateSiswaData());

  // Generate absensi untuk jurusan hari ini
  const generateAbsensiHariIni = (): Absensi[] => {
    const siswaJurusanHariIni = siswaData.filter(s => s.jurusan === jurusanHariIni.kode);
    return siswaJurusanHariIni.map((siswa, idx) => ({
      id_absen: idx + 1,
      id_siswa: siswa.id_siswa,
      id_sholat: 1,
      status: Math.random() > 0.15 ? 'Hadir' : (Math.random() > 0.5 ? 'Izin' : 'Sakit'),
      deskripsi: '',
      created_at: new Date().toISOString()
    }));
  };

  const [absensiData, setAbsensiData] = useState<Absensi[]>(generateAbsensiHariIni());

  const [sesiSholatData, setSesiSholatData] = useState<SesiSholat[]>([
    { 
      id_sholat: 1, 
      nama_sholat: 'Dhuha', 
      waktu_mulai: '07:00', 
      waktu_selesai: '08:00', 
      tanggal: new Date().toISOString().split('T')[0],
      jurusan: jurusanHariIni.kode
    }
  ]);

  const [formData, setFormData] = useState<FormData>({});

  // Statistik
  const siswaJurusanHariIni = siswaData.filter(s => s.jurusan === jurusanHariIni.kode);
  const totalSiswaHariIni = siswaJurusanHariIni.length;
  const totalHadirHariIni = absensiData.filter(a => a.status === 'Hadir').length;
  const totalIzinHariIni = absensiData.filter(a => a.status === 'Izin').length;
  const totalSakitHariIni = absensiData.filter(a => a.status === 'Sakit').length;
  const totalAbsenHariIni = totalSiswaHariIni - absensiData.length;
  const persentaseKehadiran = totalSiswaHariIni > 0 ? ((totalHadirHariIni / totalSiswaHariIni) * 100).toFixed(1) : 0;

  // Fungsi untuk mendapatkan jadwal terdekat
  const getJadwalTerdekat = (): JadwalSholat | null => {
    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes(); // Konversi ke menit

    // Filter jadwal untuk hari ini
    const jadwalHariIni = jadwalSholat.filter(j => j.hari.includes(currentDay));
    
    // Filter jadwal untuk kelas 10 dan 11
    const jadwalKelas1011 = jadwalHariIni.filter(j => {
      const kelasArray = j.kelas.split(',').map(k => k.trim());
      return kelasArray.includes('10') || kelasArray.includes('11');
    });

    // Urutkan berdasarkan waktu mulai
    jadwalKelas1011.sort((a, b) => {
      const [jamA, menitA] = a.waktu_mulai.split(':').map(Number);
      const [jamB, menitB] = b.waktu_mulai.split(':').map(Number);
      return (jamA * 60 + menitA) - (jamB * 60 + menitB);
    });

    // Cari jadwal yang paling dekat (sudah lewat atau sedang berlangsung)
    const jadwalTerdekat = jadwalKelas1011.find(j => {
      const [jam, menit] = j.waktu_mulai.split(':').map(Number);
      const waktuMulai = jam * 60 + menit;
      return waktuMulai <= currentTime;
    });

    return jadwalTerdekat || null;
  };

  const jadwalTerdekat = getJadwalTerdekat();

  const handleOpenModal = (type: 'jadwal' | 'siswa' | 'sesi' | 'absensi', item: any = null) => {
    setModalType(type);
    setSelectedItem(item);
    setFormData(item || {});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedItem(null);
    setFormData({});
  };

  const handleSave = () => {
    if (modalType === 'jadwal') {
      if (selectedItem) {
        setJadwalSholat(jadwalSholat.map(j => 
          j.id === selectedItem.id ? { ...formData as JadwalSholat, id: selectedItem.id } : j
        ));
      } else {
        const newId = Math.max(...jadwalSholat.map(j => j.id), 0) + 1;
        setJadwalSholat([...jadwalSholat, { ...formData as JadwalSholat, id: newId }]);
      }
    } else if (modalType === 'siswa') {
      if (selectedItem) {
        setSiswaData(siswaData.map(s => s.id_siswa === selectedItem.id_siswa ? { ...formData as Siswa, id_siswa: selectedItem.id_siswa } : s));
      } else {
        setSiswaData([...siswaData, { ...formData as Siswa, id_siswa: siswaData.length + 1 }]);
      }
    } else if (modalType === 'sesi') {
      if (selectedItem) {
        setSesiSholatData(sesiSholatData.map(s => s.id_sholat === selectedItem.id_sholat ? { ...formData as SesiSholat, id_sholat: selectedItem.id_sholat } : s));
      } else {
        setSesiSholatData([...sesiSholatData, { ...formData as SesiSholat, id_sholat: sesiSholatData.length + 1 }]);
      }
    } else if (modalType === 'absensi') {
      const existingAbsen = absensiData.find(a => a.id_siswa === (formData as Absensi).id_siswa);
      if (existingAbsen) {
        setAbsensiData(absensiData.map(a => 
          a.id_siswa === (formData as Absensi).id_siswa ? { ...a, status: (formData as Absensi).status, deskripsi: (formData as Absensi).deskripsi } : a
        ));
      } else {
        const newAbsen: Absensi = { 
          id_absen: absensiData.length + 1,
          id_siswa: (formData as Absensi).id_siswa,
          id_sholat: (formData as Absensi).id_sholat,
          status: (formData as Absensi).status || 'Hadir',
          deskripsi: (formData as Absensi).deskripsi || '',
          created_at: new Date().toISOString()
        };
        setAbsensiData([...absensiData, newAbsen]);
      }
    }
    handleCloseModal();
  };

  const handleDelete = (type: 'jadwal' | 'siswa' | 'sesi', id: number) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data ini?')) {
      if (type === 'jadwal') {
        setJadwalSholat(jadwalSholat.filter(j => j.id !== id));
      } else if (type === 'siswa') {
        setSiswaData(siswaData.filter(s => s.id_siswa !== id));
      } else if (type === 'sesi') {
        setSesiSholatData(sesiSholatData.filter(s => s.id_sholat !== id));
      }
    }
  };

  // Dashboard dengan jadwal
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard Absensi Sholat</h1>
            <p className="text-blue-100 text-lg">SMKN 2 Singosari - {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <Bell className="w-12 h-12 text-white opacity-80" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-blue-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Siswa</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{siswaData.length}</p>
            </div>
            <Users className="w-12 h-12 text-blue-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-green-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Hadir Hari Ini</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{totalHadirHariIni}</p>
              <p className="text-xs text-green-500 mt-1">Dari {totalSiswaHariIni} siswa</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-yellow-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Izin / Sakit</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{totalIzinHariIni + totalSakitHariIni}</p>
              <p className="text-xs text-gray-400 mt-1">{totalIzinHariIni} Izin, {totalSakitHariIni} Sakit</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Persentase Kehadiran</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{persentaseKehadiran}%</p>
              <p className="text-xs text-gray-400 mt-1">Target: 85%</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-500 opacity-80" />
          </div>
        </div>
      </div>

      {/* Jadwal Sholat Terdekat */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            Jadwal Sholat Terdekat
          </h2>
        </div>
        {jadwalTerdekat ? (
          <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {jadwalTerdekat.nama_sholat === 'Dhuha' && <SunDim className="w-5 h-5 text-blue-600" />}
                {jadwalTerdekat.nama_sholat === 'Dhuhr' && <SunMedium className="w-5 h-5 text-green-600" />}
                {jadwalTerdekat.nama_sholat === 'Jumat' && <Sun className="w-5 h-5 text-purple-600" />}
                <h3 className="font-bold text-lg text-gray-800">{jadwalTerdekat.nama_sholat}</h3>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">
              <span className="font-medium">Waktu:</span> {jadwalTerdekat.waktu_mulai} - {jadwalTerdekat.waktu_selesai}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <span className="font-medium">Jurusan:</span> {jadwalTerdekat.jurusan === 'all' ? 'Semua Jurusan' : jadwalTerdekat.jurusan}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Kelas:</span> {jadwalTerdekat.kelas}
            </p>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">Tidak ada jadwal terdekat untuk hari ini</p>
        )}
      </div>

      {/* Giliran Jurusan Hari Ini */}
      <div className={`bg-gradient-to-r ${jurusanHariIni.color} rounded-2xl p-6 text-white shadow-xl`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90 mb-1">Giliran Hari Ini</p>
            <h2 className="text-3xl font-bold">{jurusanHariIni.nama}</h2>
            <p className="text-lg mt-1">({jurusanHariIni.kode})</p>
          </div>
          <Award className="w-16 h-16 opacity-80" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-600" />
          Absensi Terbaru - {jurusanHariIni.kode}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-gray-200">
                <th className="text-left p-4 text-sm font-semibold text-gray-600">NIS</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Nama Siswa</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Kelas</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Waktu</th>
              </tr>
            </thead>
            <tbody>
              {absensiData.slice(0, 10).map(absen => {
                const siswa = siswaData.find(s => s.id_siswa === absen.id_siswa);
                return (
                  <tr key={absen.id_absen} className="border-b hover:bg-gray-50 transition">
                    <td className="p-4 text-sm text-gray-600">{siswa?.nis}</td>
                    <td className="p-4 text-sm font-medium text-gray-800">{siswa?.nama_siswa}</td>
                    <td className="p-4 text-sm text-gray-600">{siswa?.kelas}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        absen.status === 'Hadir' ? 'bg-green-100 text-green-700' :
                        absen.status === 'Izin' ? 'bg-yellow-100 text-yellow-700' :
                        absen.status === 'Sakit' ? 'bg-blue-100 text-blue-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {absen.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {new Date(absen.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

    // Render Jadwal
    const renderJadwal = () => (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Jadwal Sholat</h1>
          <button 
            onClick={() => handleOpenModal('jadwal')}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:shadow-lg transition transform hover:scale-105"
          >
            <Plus className="w-5 h-5" />
            Tambah Jadwal
          </button>
        </div>
  
        {/* Jadwal Sholat Dhuha - Giliran Jurusan */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-blue-600" />
              Jadwal Sholat Dhuha - Giliran Jurusan
            </h2>
            <button 
              onClick={() => handleOpenModal('jadwal', jadwalSholat.find(j => j.nama_sholat === 'Dhuha'))}
              className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-blue-50 to-purple-50 border-b-2 border-blue-200">
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Hari</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Jurusan 1</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Jurusan 2</th>
                </tr>
              </thead>
              <tbody>
                {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].map((hari, index) => {
                  // Dapatkan dua jurusan untuk hari tertentu berdasarkan properti 'day' di jurusanList
                  const jurusanHariIni = jurusanList.filter(j => j.day === index);
                  // Ambil maksimal 2 jurusan
                  const jurusan1 = jurusanHariIni[0];
                  const jurusan2 = jurusanHariIni[1];
  
                  return (
                    <tr key={index} className="border-b hover:bg-gray-50 transition">
                      <td className="p-4 text-sm font-medium text-gray-800">{hari}</td>
                      <td className="p-4 text-sm text-gray-600">
                        {jurusan1 ? (
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${jurusan1.color} text-black`}>
                            {jurusan1.nama} ({jurusan1.kode})
                          </span>
                        ) : '-'}
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {jurusan2 ? (
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${jurusan2.color} text-black`}>
                            {jurusan2.nama} ({jurusan2.kode})
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
  
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jadwalSholat.map(jadwal => {
            // Jangan tampilkan Dhuha di sini karena sudah ditampilkan di atas
            if (jadwal.nama_sholat === 'Dhuha') return null;
  
            const hariNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const hariStr = jadwal.hari.map(d => hariNames[d]).join(', ');
  
            const iconMap: Record<string, React.FC<{ className?: string }>> = {
              'Dhuhr': SunMedium,
              'Jumat': Sun
            };
            const Icon = iconMap[jadwal.nama_sholat] || Sun;
  
            return (
              <div key={jadwal.id} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg ${jadwal.nama_sholat === 'Dhuhr' ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{jadwal.nama_sholat}</h3>
                      <p className="text-sm text-gray-500">{hariStr}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenModal('jadwal', jadwal)}
                      className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete('jadwal', jadwal.id)}
                      className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Waktu:</span>
                    <span className="font-medium">{jadwal.waktu_mulai} - {jadwal.waktu_selesai}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Jurusan:</span>
                    <span className="font-medium">{jadwal.jurusan === 'all' ? 'Semua Jurusan' : jadwal.jurusan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Kelas:</span>
                    <span className="font-medium">{jadwal.kelas === 'all' ? 'Semua Kelas' : jadwal.kelas}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );

  // Render Data Siswa
  const renderSiswa = () => {
    const filteredSiswa = siswaData.filter(s => {
      const matchSearch = s.nama_siswa.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.nis.includes(searchTerm);
      const matchJurusan = filterJurusan === 'all' || s.jurusan === filterJurusan;
      const matchKelas = filterKelas === 'all' || s.kelas.includes(filterKelas);
      return matchSearch && matchJurusan && matchKelas;
    });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Data Siswa</h1>
          <button 
            onClick={() => handleOpenModal('siswa')}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:shadow-lg transition transform hover:scale-105"
          >
            <Plus className="w-5 h-5" />
            Tambah Siswa
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari siswa berdasarkan nama atau NIS..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <select
                value={filterJurusan}
                onChange={(e) => setFilterJurusan(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Jurusan</option>
                {jurusanList.map(j => (
                  <option key={j.kode} value={j.kode}>{j.kode} - {j.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={filterKelas}
                onChange={(e) => setFilterKelas(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Kelas</option>
                <option value="10">Kelas 10</option>
                <option value="11">Kelas 11</option>
                <option value="12">Kelas 12</option>
              </select>
            </div>
          </div>

          <div className="mb-4 text-sm text-gray-600">
            Menampilkan {filteredSiswa.length} dari {siswaData.length} siswa
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-blue-50 to-purple-50 border-b-2 border-blue-200">
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">NIS</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Nama</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">L/P</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Kelas</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Jurusan</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredSiswa.slice(0, 50).map(siswa => (
                  <tr key={siswa.id_siswa} className="border-b hover:bg-blue-50 transition">
                    <td className="p-4 text-sm text-gray-600">{siswa.nis}</td>
                    <td className="p-4 text-sm font-medium text-gray-800">{siswa.nama_siswa}</td>
                    <td className="p-4 text-sm text-gray-600">{siswa.jenis_kelamin === 'Laki-laki' ? 'L' : 'P'}</td>
                    <td className="p-4 text-sm text-gray-600">{siswa.kelas}</td>
                    <td className="p-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {siswa.jurusan}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleOpenModal('siswa', siswa)}
                          className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete('siswa', siswa.id_siswa)}
                          className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Render Input Absensi
  const renderAbsensi = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Input Absensi</h1>
          <p className="text-gray-600 mt-1">Jurusan: {jurusanHariIni.nama} ({jurusanHariIni.kode})</p>
        </div>
        <button 
          onClick={() => setAbsensiData(generateAbsensiHariIni())}
          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl hover:shadow-lg transition transform hover:scale-105"
        >
          <RefreshCw className="w-5 h-5" />
          Reset Absensi
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Kelas</label>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Kelas {jurusanHariIni.kode}</option>
              <option value="10">10 {jurusanHariIni.kode}</option>
              <option value="11">11 {jurusanHariIni.kode}</option>
              <option value="12">12 {jurusanHariIni.kode}</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Cari Siswa</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari nama atau NIS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-green-50 to-blue-50 border-b-2 border-green-200">
                <th className="text-left p-4 text-sm font-semibold text-gray-700">No</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">NIS</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Nama Siswa</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Kelas</th>
                <th className="text-center p-4 text-sm font-semibold text-gray-700">Status Absensi</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {siswaJurusanHariIni
                .filter(s => {
                  const matchSearch = s.nama_siswa.toLowerCase().includes(searchTerm.toLowerCase()) || s.nis.includes(searchTerm);
                  const matchKelas = filterKelas === 'all' || s.kelas.includes(filterKelas);
                  return matchSearch && matchKelas;
                })
                .slice(0, 50)
                .map((siswa, idx) => {
                  const absen = absensiData.find(a => a.id_siswa === siswa.id_siswa);
                  return (
                    <tr key={siswa.id_siswa} className="border-b hover:bg-green-50 transition">
                      <td className="p-4 text-sm text-gray-600">{idx + 1}</td>
                      <td className="p-4 text-sm text-gray-600">{siswa.nis}</td>
                      <td className="p-4 text-sm font-medium text-gray-800">{siswa.nama_siswa}</td>
                      <td className="p-4 text-sm text-gray-600">{siswa.kelas}</td>
                      <td className="p-4 text-center">
                        {absen ? (
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            absen.status === 'Hadir' ? 'bg-green-100 text-green-700' :
                            absen.status === 'Izin' ? 'bg-yellow-100 text-yellow-700' :
                            absen.status === 'Sakit' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {absen.status}
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-semibold">
                            Belum Absen
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => handleOpenModal('absensi', { id_siswa: siswa.id_siswa, id_sholat: 1, status: absen?.status || 'Hadir' })}
                          className="text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm transition"
                        >
                          {absen ? 'Edit' : 'Absen'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Render Laporan
  const renderLaporan = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Laporan Kehadiran</h1>
        <button className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl hover:shadow-lg transition transform hover:scale-105">
          <Download className="w-5 h-5" />
          Export Excel
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {jurusanList.map(jurusan => {
          // Ambil siswa kelas 10 dan 11 dari jurusan ini
          const siswaJurusanKelas1011 = siswaData.filter(s => 
            s.jurusan === jurusan.kode && (s.kelas.startsWith('10') || s.kelas.startsWith('11'))
          );
          
          const absensiJurusanKelas1011 = absensiData.filter(a => {
            const siswa = siswaData.find(s => s.id_siswa === a.id_siswa);
            return siswa?.jurusan === jurusan.kode && (siswa?.kelas.startsWith('10') || siswa?.kelas.startsWith('11'));
          });
          
          const hadirJurusanKelas1011 = absensiJurusanKelas1011.filter(a => a.status === 'Hadir').length;
          const persenJurusanKelas1011 = siswaJurusanKelas1011.length > 0 ? ((hadirJurusanKelas1011 / siswaJurusanKelas1011.length) * 100).toFixed(1) : 0;

          return (
            <div key={jurusan.kode} className="bg-white rounded-xl shadow-lg p-6">
              <div className={`bg-gradient-to-r ${jurusan.color} rounded-lg p-4 mb-4 text-white`}>
                <h3 className="text-xl font-bold">{jurusan.nama}</h3>
                <p className="text-sm opacity-90">{jurusan.kode}</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Siswa (Kelas 10 & 11):</span>
                  <span className="font-bold text-gray-800">{siswaJurusanKelas1011.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Hadir (Kelas 10 & 11):</span>
                  <span className="font-bold text-green-600">{hadirJurusanKelas1011}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Persentase (Kelas 10 & 11):</span>
                  <span className="font-bold text-blue-600">{persenJurusanKelas1011}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
                  <div 
                    className={`bg-gradient-to-r ${jurusan.color} h-3 rounded-full transition-all duration-500`}
                    style={{ width: `${persenJurusanKelas1011}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Modal Component
  const renderModal = () => {
    if (!showModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold">
              {modalType === 'jadwal' ? (selectedItem ? 'Edit Jadwal Sholat' : 'Tambah Jadwal Sholat') :
               modalType === 'siswa' ? (selectedItem ? 'Edit Siswa' : 'Tambah Siswa') :
               modalType === 'sesi' ? (selectedItem ? 'Edit Sesi' : 'Tambah Sesi') :
               'Input Absensi'}
            </h2>
          </div>
          <div className="p-6 space-y-4">
            {modalType === 'jadwal' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nama Sholat</label>
                  <select
                    value={formData.nama_sholat || ''}
                    onChange={(e) => setFormData({ ...formData, nama_sholat: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Dhuha">Dhuha</option>
                    <option value="Dhuhr">Dhuhr</option>
                    <option value="Jumat">Jumat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Waktu Mulai</label>
                  <input
                    type="time"
                    value={formData.waktu_mulai || ''}
                    onChange={(e) => setFormData({ ...formData, waktu_mulai: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Waktu Selesai</label>
                  <input
                    type="time"
                    value={formData.waktu_selesai || ''}
                    onChange={(e) => setFormData({ ...formData, waktu_selesai: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hari</label>
                  <select
                    multiple
                    value={formData.hari?.map(h => h.toString()) || []}
                    onChange={(e) => {
                      const selected = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                      setFormData({ ...formData, hari: selected });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 h-32"
                  >
                    <option value="0">Minggu</option>
                    <option value="1">Senin</option>
                    <option value="2">Selasa</option>
                    <option value="3">Rabu</option>
                    <option value="4">Kamis</option>
                    <option value="5">Jumat</option>
                    <option value="6">Sabtu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
                  <select
                    value={formData.jurusan || 'all'}
                    onChange={(e) => setFormData({ ...formData, jurusan: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Semua Jurusan</option>
                    {jurusanList.map(j => (
                      <option key={j.kode} value={j.kode}>{j.kode} - {j.nama}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
                  <select
                    multiple
                    value={formData.kelas?.split(',') || []}
                    onChange={(e) => {
                      const selected = Array.from(e.target.selectedOptions, option => option.value);
                      setFormData({ ...formData, kelas: selected.join(',') });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="10">Kelas 10</option>
                    <option value="11">Kelas 11</option>
                    <option value="12">Kelas 12</option>
                  </select>
                </div>
              </>
            )}
            {modalType === 'siswa' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">NIS</label>
                  <input
                    type="text"
                    value={formData.nis || ''}
                    onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Masukkan NIS"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nama Siswa</label>
                  <input
                    type="text"
                    value={formData.nama_siswa || ''}
                    onChange={(e) => setFormData({ ...formData, nama_siswa: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin</label>
                  <select
                    value={formData.jenis_kelamin || 'Laki-laki'}
                    onChange={(e) => setFormData({ ...formData, jenis_kelamin: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
                  <select
                    value={formData.jurusan || 'RPL'}
                    onChange={(e) => setFormData({ ...formData, jurusan: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {jurusanList.map(j => (
                      <option key={j.kode} value={j.kode}>{j.kode} - {j.nama}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
                  <input
                    type="text"
                    value={formData.kelas_siswa || ''}
                    onChange={(e) => setFormData({ ...formData, kelas_siswa: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: 10 RPL"
                  />
                </div>
              </>
            )}
            {modalType === 'absensi' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status Kehadiran</label>
                  <select
                    value={formData.status || 'Hadir'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Hadir">Hadir</option>
                    <option value="Izin">Izin</option>
                    <option value="Sakit">Sakit</option>
                    <option value="Alpa">Alpa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Keterangan (Opsional)</label>
                  <textarea
                    value={formData.deskripsi || ''}
                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Masukkan keterangan jika perlu"
                  />
                </div>
              </>
            )}
          </div>
          <div className="flex gap-3 p-6 border-t">
            <button
              onClick={handleCloseModal}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition font-medium"
            >
              Simpan
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full bg-gradient-to-b from-blue-900 to-purple-900 text-white transition-all duration-300 z-40 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            {isSidebarOpen && <h1 className="text-xl font-bold">SMKN 2 Singosari</h1>}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition">
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          
          <nav className="space-y-2">
            {[
              { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
              { id: 'jadwal', icon: Calendar, label: 'Jadwal' },
              { id: 'siswa', icon: Users, label: 'Data Siswa' },
              { id: 'absensi', icon: BookOpen, label: 'Input Absensi' },
              { id: 'laporan', icon: TrendingUp, label: 'Laporan' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  currentPage === item.id ? 'bg-white bg-opacity-20 shadow-lg' : 'hover:bg-white hover:bg-opacity-10'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {isSidebarOpen && <span className="font-medium">{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <div className="p-8">
          {currentPage === 'dashboard' && renderDashboard()}
          {currentPage === 'jadwal' && renderJadwal()}
          {currentPage === 'siswa' && renderSiswa()}
          {currentPage === 'absensi' && renderAbsensi()}
          {currentPage === 'laporan' && renderLaporan()}
        </div>
      </div>

      {/* Modal */}
      {renderModal()}
    </div>
  );
}