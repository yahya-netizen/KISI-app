import Link from 'next/link';
import { useAuth } from '../../hooks/UseAuth';
import { useRouter } from 'next/router';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <nav className="site-nav">
      <div className="nav-container">
        <div className="nav-brand">
          <Link href="/" className="nav-logo">
            <div className="logo-wrapper">
              <span className="logo-icon">🕌</span>
            </div>
            <div className="logo-text">
              <span className="main">MUTABAAH</span>
              <span className="sub">KISI UNSIL 2026</span>
            </div>
          </Link>
        </div>

        <div className="nav-links">
          <Link href="/" className={router.pathname === '/' ? 'active' : ''}>
            <span className="icon">📋</span> Habits
          </Link>
          <Link href="/mutabaah" className={router.pathname === '/mutabaah' ? 'active' : ''}>
            <span className="icon">📝</span> Laporan
          </Link>
        </div>

        <div className="nav-user">
          {user ? (
            <div className="user-info">
              <div className="user-badge">
                <span className="user-name">Akhi {user.username}</span>
              </div>
              <button onClick={logout} className="btn-logout">Keluar</button>
            </div>
          ) : (
            <Link href="/login" className="btn-login">Masuk</Link>
          )}
        </div>
      </div>
      
      {/* Palestine Accent Line */}
      <div className="palestine-line">
        <div className="p-red"></div>
        <div className="p-black"></div>
        <div className="p-white"></div>
        <div className="p-green"></div>
      </div>

      <style jsx>{`
        .site-nav {
          background: #1a4a2e; /* Hijau Islami Tua */
          padding: 0;
          position: sticky;
          top: 0;
          z-index: 1000;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          margin-bottom: 30px;
        }
        .nav-container {
          max-width: 1100px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 20px;
        }
        .nav-logo {
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo-wrapper {
          background: rgba(255,255,255,0.1);
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          border: 1px solid rgba(200, 168, 75, 0.3);
        }
        .logo-icon { font-size: 22px; }
        .logo-text { display: flex; flex-direction: column; }
        .logo-text .main { 
          color: #ffffff; 
          font-weight: 800; 
          font-size: 18px;
          letter-spacing: 1px;
          line-height: 1.2;
        }
        .logo-text .sub { 
          color: #c8a84b; /* Emas */
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }
        .nav-links {
          display: flex;
          gap: 8px;
        }
        .nav-links :global(a) {
          text-decoration: none;
          color: rgba(255,255,255,0.7);
          font-weight: 600;
          font-size: 14px;
          padding: 8px 16px;
          border-radius: 8px;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .nav-links :global(a:hover) {
          color: #fff;
          background: rgba(255,255,255,0.05);
        }
        .nav-links :global(a.active) {
          color: #1a4a2e;
          background: #c8a84b; /* Emas sebagai aksen aktif */
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }
        .nav-user {
          display: flex;
          align-items: center;
        }
        .user-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .user-badge {
          background: rgba(0,0,0,0.2);
          padding: 4px 12px;
          border-radius: 20px;
          border: 1px solid rgba(200, 168, 75, 0.2);
        }
        .user-name {
          font-size: 12px;
          color: #c8a84b;
          font-weight: 600;
        }
        .btn-logout {
          background: transparent;
          color: #ff9999;
          border: 1px solid rgba(255,153,153,0.3);
          padding: 5px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          transition: all 0.2s;
        }
        .btn-logout:hover {
          background: #b91c1c;
          color: white;
          border-color: #b91c1c;
        }
        .btn-login {
          background: #c8a84b;
          color: #1a4a2e;
          text-decoration: none;
          padding: 8px 20px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
        }

        /* Palestine Line Logic */
        .palestine-line {
          height: 4px;
          display: flex;
          width: 100%;
        }
        .p-red   { width: 15%; background: #E4312B; }
        .p-black { width: 28.33%; background: #000000; }
        .p-white { width: 28.33%; background: #FFFFFF; }
        .p-green { width: 28.33%; background: #00843D; }

        @media (max-width: 768px) {
          .nav-container { padding: 10px 15px; }
          .user-badge { display: none; }
          .nav-links :global(a) { padding: 8px 12px; font-size: 13px; }
          .logo-text { display: none; }
        }
      `}</style>
    </nav>
  );
}
