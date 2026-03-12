import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/UseAuth';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function HabitsList() {
  const { user, loading } = useAuth();
  const [habits, setHabits] = useState([]);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetch('/api/habits')
        .then(res => res.json())
        .then(data => setHabits(data));
    }
  }, [user]);

  if (loading || !user) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>;

  return (
    <>
      <Head>
        <title>Habit Tracker - Beranda</title>
      </Head>
      
      <Navbar />

      <div className="page-wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', marginTop: '20px' }}>
          <div>
            <h2 style={{ margin: 0 }}>📋 Daftar Kebiasaan</h2>
            <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>Kelola amalan harianmu di sini</p>
          </div>
          <Link href="/habits/add" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            + Tambah Baru
          </Link>
        </div>

      {habits.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center' }}>
            <p>Belum ada kebiasaan yang ditambahkan.</p>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {habits.map(habit => (
            <div key={habit.id} className="card" style={{ marginBottom: '10px' }}>
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{habit.name}</h3>
                    <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
                      Tipe: {habit.type} | Target: {habit.target}x
                    </p>
                  </div>
                  <Link href={`/habits/edit/${habit.id}`} style={{ color: '#1a4a2e', fontSize: '20px' }}>
                    ✏️
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '30px', textAlign: 'center', marginBottom: '40px' }}>
        <Link href="/mutabaah" style={{ color: '#1a4a2e' }}>← Isi Laporan Mutabaah</Link>
      </div>
    </div>
    <Footer />
    </>
  );
}
