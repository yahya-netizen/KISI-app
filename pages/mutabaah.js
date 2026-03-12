import { useState, useEffect } from 'react';
import Head from 'next/head';
import Script from 'next/script';
import Link from 'next/link';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function MutabaahWizard() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialData, setInitialData] = useState({ daftarBulan: [], bulanSekarang: '' });
  const [daftarNama, setDaftarNama] = useState([]);
  const [successData, setSuccessData] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    bulan: '', pekan: '1', nama: '',
    subuh: 0, dzuhur: 0, ashar: 0, magrib: 0, isya: 0,
    tahajjud: 0, dhuha: 0, istikhoroh: 0, puasa: 0, tilawah: 0,
    sedekah: 0, dzikir: 0, olahraga: 0, keluh: '-'
  });

  useEffect(() => {
    fetch('/api/initial-data')
      .then(r => r.json())
      .then(res => {
        setInitialData(res);
        if (res.bulanSekarang) {
          const match = res.daftarBulan.find(b => b.toLowerCase() === res.bulanSekarang.toLowerCase());
          setFormData(prev => ({ ...prev, bulan: match || res.daftarBulan[0] || '' }));
        }
      });
  }, []);

  useEffect(() => {
    if (formData.bulan && formData.pekan) {
      fetch(`/api/daftar-nama?bulan=${encodeURIComponent(formData.bulan)}&pekan=${encodeURIComponent(formData.pekan)}`)
        .then(r => r.json())
        .then(list => {
          setDaftarNama(list);
          if (list.length > 0) setFormData(prev => ({ ...prev, nama: list[0] }));
        });
    }
  }, [formData.bulan, formData.pekan]);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const nextStep = () => {
    if (step === 1 && (!formData.bulan || !formData.nama)) {
      alert('Mohon lengkapi data diri.');
      return;
    }
    setStep(prev => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const kirimLaporan = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/simpan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.status === 'Sukses') {
        setSuccessData(data);
        setStep(5);
        loadGrafik();
      } else {
        alert('Gagal: ' + data.msg);
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Logic Grafik & Analisis (sama seperti sebelumnya tapi dalam React)
  const loadGrafik = () => {
    // Implementasi grafik di step 5 (Success)
    // Akan dipicu saat step berubah ke 5
  };

  return (
    <>
      <Head>
        <title>Laporan Mutabaah - Wizard</title>
        <Script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js" strategy="beforeInteractive" />
      </Head>
      
      <Navbar />

      <div className="page-wrap">
        {/* Progress Indicator */}
        <div className="step-indicator-container">
          {[1, 2, 3, 4].map(num => (
            <div key={num} className={`step-dot-wrap ${step >= num ? 'active' : ''} ${step > num ? 'done' : ''}`}>
              <div className="dot">{num}</div>
              {num < 4 && <div className="line"></div>}
            </div>
          ))}
        </div>

        {/* STEP 1: DATA DIRI */}
        {step === 1 && (
          <div className="card animate-in">
            <div className="card-header">
              <h3>📋 Identitas & Pekan</h3>
              <p>Langkah 1 dari 4</p>
            </div>
            <div className="card-body">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Bulan</label>
                  <select id="bulan" value={formData.bulan} onChange={handleInputChange}>
                    {initialData.daftarBulan.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Pekan</label>
                  <select id="pekan" value={formData.pekan} onChange={handleInputChange}>
                    {[1,2,3,4,5].map(p => <option key={p} value={p}>Pekan {p}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <select id="nama" value={formData.nama} onChange={handleInputChange}>
                  {daftarNama.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" onClick={nextStep} style={{ width: '100%' }}>
                Lanjut ke Shalat Wajib ➜
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SHALAT WAJIB */}
        {step === 2 && (
          <div className="card animate-in">
            <div className="card-header">
              <h3>🌅 Shalat Wajib</h3>
              <p>Langkah 2 dari 4 (Isi jumlah waktu: 0-7)</p>
            </div>
            <div className="card-body">
              <div className="grid-2">
                {['subuh', 'dzuhur', 'ashar', 'magrib', 'isya'].map(sh => (
                  <div className="form-group" key={sh}>
                    <label className="form-label" style={{ textTransform: 'capitalize' }}>{sh}</label>
                    <input type="number" id={sh} min="0" max="7" value={formData[sh]} onChange={handleInputChange} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn btn-secondary" onClick={prevStep} style={{ flex: 1 }}>Kembali</button>
                <button className="btn btn-primary" onClick={nextStep} style={{ flex: 2 }}>Lanjut ke Sunnah ➜</button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: AMALAN SUNNAH */}
        {step === 3 && (
          <div className="card animate-in">
            <div className="card-header">
              <h3>📿 Sunnah & Amalan Lain</h3>
              <p>Langkah 3 dari 4</p>
            </div>
            <div className="card-body">
              <div className="grid-2">
                {[
                  ['tahajjud', 'Tahajjud (Rakaat)'], ['dhuha', 'Dhuha (Rakaat)'], 
                  ['istikhoroh', 'Witir/Istikh (Rakaat)'], ['puasa', 'Puasa (Hari)'],
                  ['tilawah', 'Tilawah (Halaman)'], ['sedekah', 'Sedekah (Nominal)'],
                  ['dzikir', 'Dzikir (x/pekan)'], ['olahraga', 'Olahraga (Menit)']
                ].map(([id, label]) => (
                  <div className="form-group" key={id}>
                    <label className="form-label">{label}</label>
                    <input type="number" id={id} value={formData[id]} onChange={handleInputChange} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn btn-secondary" onClick={prevStep} style={{ flex: 1 }}>Kembali</button>
                <button className="btn btn-primary" onClick={nextStep} style={{ flex: 2 }}>Lanjut ke Curhatan ➜</button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: KELUH KESAH */}
        {step === 4 && (
          <div className="card animate-in">
            <div className="card-header">
              <h3>💬 Keluh Kesah</h3>
              <p>Langkah terakhir</p>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Curhatan Kamu Untuk Allah & Kak KISI</label>
                <textarea id="keluh" rows="5" value={formData.keluh} onChange={handleInputChange} placeholder="Tulis di sini..." />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn btn-secondary" onClick={prevStep} style={{ flex: 1 }}>Kembali</button>
                <button className="btn btn-primary" onClick={kirimLaporan} disabled={loading} style={{ flex: 2 }}>
                  {loading ? 'Mengirim...' : 'Kirim Laporan Mutabaah ✅'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: SUCCESS & ANALYSIS */}
        {step === 5 && (
          <div className="card animate-in">
            <div className="success-header">
              <div className="check-ring">✔</div>
              <h2>Alhamdulillah, Jazakallahu Khairan!</h2>
              <p>Laporanmu pekan {formData.pekan} telah diterima server.</p>
            </div>
            <div className="card-body">
              <div className="quote-box" style={{ background: '#f0fdf4', padding: '20px', borderRadius: '12px', marginBottom: '20px', borderLeft: '5px solid #1a4a2e', fontStyle: 'italic' }}>
                {successData?.motivasi || 'Memuat motivasi...'}
              </div>
              
              <div className="analysis-placeholder" style={{ textAlign: 'center', padding: '40px' }}>
                <p>Klik tombol di bawah untuk kembali ke halaman utama.</p>
                <Link href="/" className="btn btn-primary">Kembali ke Habits</Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />

      <style jsx>{`
        .step-indicator-container {
          display: flex;
          justify-content: center;
          margin-bottom: 40px;
          gap: 10px;
        }
        .step-dot-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .dot {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          background: #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #64748b;
          border: 2px solid transparent;
          transition: all 0.3s;
        }
        .line {
          width: 40px;
          height: 3px;
          background: #e2e8f0;
          border-radius: 2px;
        }
        .step-dot-wrap.active .dot {
          background: white;
          border-color: #1a4a2e;
          color: #1a4a2e;
          transform: scale(1.1);
        }
        .step-dot-wrap.done .dot {
          background: #1a4a2e;
          color: white;
        }
        .step-dot-wrap.done .line {
          background: #1a4a2e;
        }
        .animate-in {
          animation: slideUp 0.4s ease-out;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .quote-box {
          font-family: 'Cairo', sans-serif;
          line-height: 1.5;
        }
      `}</style>
    </>
  );
}
