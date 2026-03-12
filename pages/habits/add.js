import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../hooks/UseAuth';
import Head from 'next/head';
import Link from 'next/link';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../hooks/UseAuth';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';

export default function AddHabit() {
  const { user, loading } = useAuth();
  const [name, setName] = useState('');
  const [type, setType] = useState('wajib');
  const [target, setTarget] = useState(5);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type, target }),
    });

    if (res.ok) {
      router.push('/');
    } else {
      alert('Gagal menambah kebiasaan');
    }
  };

  if (loading || !user) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>;

  return (
    <>
      <Head>
        <title>Tambah Kebiasaan Baru - Mutabaah</title>
      </Head>

      <Navbar />

      <div className="page-wrap">
        <div className="card" style={{ maxWidth: '500px', margin: 'auto' }}>
          <div className="card-header">
            <h3>➕ Tambah Kebiasaan</h3>
            <p>Tentukan amalan kebaikanmu</p>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nama Amalan</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Contoh: Shalat Dhuha" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tipe Amalan</label>
                <select 
                  value={type} 
                  onChange={(e) => setType(e.target.value)} 
                >
                  <option value="wajib">Wajib</option>
                  <option value="sunnah">Sunnah</option>
                  <option value="mubah">Mubah / Lainnya</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Target Harian / Pekanan</label>
                <input 
                  type="number" 
                  value={target} 
                  onChange={(e) => setTarget(e.target.value)} 
                  min="1" 
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Simpan
                </button>
                <Link href="/" className="btn btn-secondary" style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }}>
                  Batal
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
