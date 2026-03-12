export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <span className="f-pattern">◆ ◇ ◆ ◇ ◆</span>
        <p>Dibuat dengan ❤️ oleh <strong>LDK KISI 2026</strong></p>
        <p className="location">
          <small>Universitas Siliwangi · Tasikmalaya · 🇵🇸</small>
        </p>
      </div>

      <style jsx>{`
        .site-footer {
          margin-top: 50px;
          padding: 40px 20px;
          background: #1a4a2e;
          color: white;
          text-align: center;
          border-top: 4px solid #c8a84b;
        }
        .footer-content {
          max-width: 1000px;
          margin: 0 auto;
        }
        .f-pattern {
          display: block;
          margin-bottom: 15px;
          color: #c8a84b;
          letter-spacing: 5px;
          font-size: 18px;
        }
        p {
          margin: 5px 0;
          font-size: 14px;
        }
        .location {
          opacity: 0.8;
          margin-top: 10px;
        }
        strong {
          color: #c8a84b;
        }
      `}</style>
    </footer>
  );
}
