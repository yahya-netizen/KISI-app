import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../../hooks/UseAuth';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../../../components/layout/Navbar';
import Footer from '../../../components/layout/Footer';

export default function EditHabit() {
  const { user, loading: authLoading } = useAuth();
  const [name, setName] = useState('');
  const [type, setType] = useState('wajib');
  const [target, setTarget] = useState(5);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (id && user) {
      fetch(`/api/habits/${id}`)
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Gagal memuat data');
        })
        .then(data => {
          setName(data.name);
          setType(data.type);
          setTarget(data.target);
          setLoading(false);
        })
        .catch(err => {
          alert(err.message);
          router.push('/');
        });
    }
  }, [id, router, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/habits/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type, target }),
    });

    if (res.ok) {
      router.push('/');
    } else {
      alert('Gagal memperbarui kebiasaan');
    }
  };

  const handleDelete = async () => {
    if (confirm('Apakah kamu yakin ingin menghapus kebiasaan ini?')) {
      const res = await fetch(`/api/habits/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        router.push('/');
      } else {
        alert('Gagal menghapus kebiasaan');
      }
    }
  };

  if (authLoading || (user && loading)) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>;
  if (!user) return null;

  return (
    <>
      <Head>
        <title>Edit Kebiasaan - Mutabaah</title>
      </Head>

      <Navbar />

      <div className="page-wrap">
        <div className="card" style={{ maxWidth: '500px', margin: 'auto' }}>
          <div className="card-header">
            <h3>✏️ Edit Kebiasaan</h3>
            <p>Perbarui rencana amalanmu</p>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nama Amalan</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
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
                <button type="button" onClick={handleDelete} className="btn btn-secondary" style={{ flex: 1, backgroundColor: '#b91c1c', color: 'white' }}>
                  Hapus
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
