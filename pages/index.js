// pages/index.js
// Konversi dari index.html (Google Apps Script)
// google.script.run → fetch('/api/...') biasa

import Head from 'next/head';
import Script from 'next/script';
import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    // ── Init: muat data bulan & nama ──────────────────────────────
    const bSel = document.getElementById('bulan');
    const nSel = document.getElementById('nama');
    bSel.innerHTML = '<option value="">⏳ Memuat bulan...</option>';
    nSel.innerHTML = '<option value="">⏳ Memuat nama...</option>';

    fetch('/api/initial-data')
      .then(r => r.json())
      .then(res => {
        bSel.innerHTML = '';
        if (!res.daftarBulan || res.daftarBulan.length === 0) {
          bSel.innerHTML = '<option value="">⚠️ Tidak ada data bulan</option>';
          return;
        }
        let bulanMatch = '';
        res.daftarBulan.forEach(b => {
          const o = document.createElement('option');
          o.text = b; o.value = b;
          bSel.appendChild(o);
          if (res.bulanSekarang && b.toLowerCase() === res.bulanSekarang.toLowerCase()) bulanMatch = b;
        });
        bSel.value = bulanMatch || bSel.options[0]?.value;
        window.loadNama();
      })
      .catch(err => {
        bSel.innerHTML = '<option value="">⚠️ Gagal — coba reload</option>';
        nSel.innerHTML = '<option value="">—</option>';
        alert('Gagal memuat data awal.\nError: ' + err.message);
      });

    // ── Fungsi global (dipanggil dari HTML onclick) ───────────────

    window.loadNama = function () {
      const b = document.getElementById('bulan').value;
      const p = document.getElementById('pekan').value;
      const nSel = document.getElementById('nama');
      if (!b) { nSel.innerHTML = '<option value="">— Pilih bulan dulu —</option>'; return; }
      nSel.innerHTML = '<option value="">⏳ Memuat nama...</option>';
      fetch(`/api/daftar-nama?bulan=${encodeURIComponent(b)}&pekan=${encodeURIComponent(p)}`)
        .then(r => r.json())
        .then(list => {
          nSel.innerHTML = '';
          if (!list || list.length === 0) {
            nSel.innerHTML = '<option value="">— Nama tidak ditemukan —</option>';
            return;
          }
          list.forEach(n => {
            const o = document.createElement('option');
            o.text = n; o.value = n;
            nSel.appendChild(o);
          });
          nSel.selectedIndex = 0;
        })
        .catch(err => {
          nSel.innerHTML = '<option value="">⚠️ Gagal memuat nama</option>';
          console.error('daftar-nama error:', err);
        });
    };

    window.nextStep = function () {
      const bulan = document.getElementById('bulan').value;
      const nama  = document.getElementById('nama').value;
      if (!bulan) { alert('Pilih bulan dulu.'); return; }
      if (!nama)  { alert('Pilih nama dulu.');  return; }
      document.getElementById('step1').style.display = 'none';
      document.getElementById('step2').style.display = 'block';
      updateStepUI(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.prevStep = function () {
      document.getElementById('step2').style.display = 'none';
      document.getElementById('step1').style.display = 'block';
      updateStepUI(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.kirim = function () {
      const bulan = document.getElementById('bulan').value;
      const pekan = document.getElementById('pekan').value;
      const nama  = document.getElementById('nama').value;
      if (!bulan || !nama || !pekan) { alert('Data belum lengkap.'); return; }

      const btn = document.getElementById('btnKirim');
      btn.disabled = true;
      btn.innerHTML = '<div class="spinner"></div><span style="position:relative;z-index:1">Sedang Mengirim...</span>';

      const payload = {
        bulan, pekan, nama,
        subuh:      document.getElementById('subuh').value      || 0,
        dzuhur:     document.getElementById('dzuhur').value     || 0,
        ashar:      document.getElementById('ashar').value      || 0,
        magrib:     document.getElementById('magrib').value     || 0,
        isya:       document.getElementById('isya').value       || 0,
        tahajjud:   document.getElementById('tahajjud').value   || 0,
        dhuha:      document.getElementById('dhuha').value      || 0,
        istikhoroh: document.getElementById('istikhoroh').value || 0,
        puasa:      document.getElementById('puasa').value      || 0,
        tilawah:    document.getElementById('tilawah').value    || 0,
        sedekah:    document.getElementById('sedekah').value    || 0,
        dzikir:     document.getElementById('dzikir').value     || 0,
        olahraga:   document.getElementById('olahraga').value   || 0,
        keluh:      document.getElementById('keluh').value      || '-',
      };

      fetch('/api/simpan', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      })
        .then(r => r.json())
        .then(res => {
          if (res.status === 'Sukses') {
            document.getElementById('step2').style.display = 'none';
            document.getElementById('successPage').style.display = 'block';
            document.getElementById('quoteBox').innerText = res.motivasi;
            updateStepUI(3);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            loadGrafik(payload.nama, payload.bulan, payload.pekan);
          } else {
            alert('Gagal: ' + res.msg);
            btn.disabled = false;
            btn.innerHTML = '<span>Kirim Laporan</span>';
          }
        })
        .catch(err => {
          alert('Terjadi kesalahan: ' + err.message);
          btn.disabled = false;
          btn.innerHTML = '<span>Kirim Laporan</span>';
        });
    };

    // ── Step indicator ────────────────────────────────────────────
    function updateStepUI(step) {
      const dots  = ['dot1','dot2','dot3'].map(id => document.getElementById(id));
      const lines = ['line1','line2'].map(id => document.getElementById(id));
      dots.forEach((d, i) => {
        d.classList.remove('active', 'done');
        if (i + 1 < step)  d.classList.add('done');
        if (i + 1 === step) d.classList.add('active');
      });
      lines.forEach((l, i) => l.classList.toggle('done', i + 1 < step));
    }

    // ── Chart instances ───────────────────────────────────────────
    let lineChartInst  = null;
    let radarChartInst = null;

    function loadGrafik(nama, bulan, pekanSaatIni) {
      if (!nama || !bulan || !pekanSaatIni) return;

      fetch(`/api/grafik?nama=${encodeURIComponent(nama)}&bulan=${encodeURIComponent(bulan)}`)
        .then(r => r.json())
        .then(data => {
          if (data && data.length > 0) renderCharts(data, pekanSaatIni);
          else document.getElementById('chartLoading').innerText = 'Data grafik belum tersedia.';
          buatAnalisisGemini(nama, bulan, pekanSaatIni);
        })
        .catch(err => {
          document.getElementById('chartLoading').innerText = 'Gagal memuat grafik.';
          console.error('grafik error:', err);
          buatAnalisisGemini(nama, bulan, pekanSaatIni);
        });
    }

    function renderCharts(data, pekanSaatIni) {
      // Chart.js harus sudah dimuat via CDN
      if (typeof Chart === 'undefined') {
        document.getElementById('chartLoading').innerText = 'Library grafik belum siap.';
        return;
      }
      document.getElementById('chartLoading').style.display = 'none';

      const labels = data.map(d => 'Pekan ' + d.pekan);
      const scores = data.map(d =>
        (+d.subuh + +d.dzuhur + +d.ashar + +d.magrib + +d.isya) * 10 +
        (+d.tahajjud + +d.dhuha) * 5 +
        +d.tilawah * 3 + +d.dzikir * 2 + +d.olahraga
      );

      const lineCtx = document.getElementById('lineChart').getContext('2d');
      if (lineChartInst) lineChartInst.destroy();
      lineChartInst = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Skor Ibadah per Pekan',
            data: scores,
            borderColor: '#1a4a2e',
            backgroundColor: 'rgba(26,74,46,.12)',
            borderWidth: 2.5,
            pointBackgroundColor: '#c8a84b',
            pointBorderColor: '#1a4a2e',
            pointRadius: 5,
            tension: .4,
            fill: true,
          }],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { labels: { font: { family: 'Cairo', size: 11 }, color: '#1a4a2e' } },
            tooltip: { callbacks: { label: ctx => ' Skor: ' + ctx.parsed.y } },
          },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(45,122,79,.1)' },
                 ticks: { font: { family: 'Cairo', size: 10 }, color: '#1a4a2e' } },
            x: { grid: { display: false },
                 ticks: { font: { family: 'Cairo', size: 10 }, color: '#1a4a2e' } },
          },
        },
      });
      document.getElementById('lineWrap').style.display = 'block';

      const current = data.find(d => String(d.pekan) === String(pekanSaatIni)) || data[data.length - 1];
      if (current) {
        const radarCtx = document.getElementById('radarChart').getContext('2d');
        if (radarChartInst) radarChartInst.destroy();
        radarChartInst = new Chart(radarCtx, {
          type: 'radar',
          data: {
            labels: ['Subuh','Dzuhur','Ashar','Magrib','Isya','Tahajjud','Dhuha','Tilawah','Dzikir','Olahraga'],
            datasets: [{
              label: 'Pekan ' + current.pekan,
              data: [current.subuh, current.dzuhur, current.ashar, current.magrib, current.isya,
                     current.tahajjud, current.dhuha, current.tilawah, current.dzikir, current.olahraga],
              backgroundColor: 'rgba(26,74,46,.15)',
              borderColor: '#1a4a2e',
              borderWidth: 2,
              pointBackgroundColor: '#c8a84b',
              pointRadius: 4,
            }],
          },
          options: {
            responsive: true,
            plugins: { legend: { labels: { font: { family: 'Cairo', size: 11 }, color: '#1a4a2e' } } },
            scales: {
              r: {
                beginAtZero: true,
                grid: { color: 'rgba(45,122,79,.15)' },
                ticks: { font: { family: 'Cairo', size: 9 }, color: '#6b7280', stepSize: 1 },
                pointLabels: { font: { family: 'Cairo', size: 10 }, color: '#1a4a2e' },
              },
            },
          },
        });
        document.getElementById('radarWrap').style.display = 'block';
      }
    }

    function buatAnalisisGemini(nama, bulan, pekanSaatIni) {
      document.getElementById('geminiBox').style.display = 'block';
      document.getElementById('geminiText').innerHTML =
        '<em style="color:#6b7280">⏳ Kak KISI lagi baca data ibadah lo... sabar ya, ini butuh beberapa detik.</em>';

      fetch(`/api/analisis?nama=${encodeURIComponent(nama)}&bulan=${encodeURIComponent(bulan)}&pekan=${encodeURIComponent(pekanSaatIni)}`)
        .then(r => r.json())
        .then(res => {
          const raw = res.text || '';
          if (!raw) {
            document.getElementById('geminiText').innerHTML =
              '<em style="color:#b91c1c">⚠️ Analisis gagal dihasilkan. Coba reload dan submit ulang.</em>';
            return;
          }
          const formatted = raw
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
          document.getElementById('geminiText').innerHTML = formatted;
        })
        .catch(err => {
          console.error('analisis error:', err);
          document.getElementById('geminiText').innerHTML =
            '<em style="color:#b91c1c">⚠️ Gagal terhubung ke server. Error: ' + err.message + '</em>';
        });
    }
  }, []);

  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
        <title>Mutabaah Yaumiyah - LDK KISI UNSIL 2026</title>
      </Head>
      <Script
        src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"
        strategy="beforeInteractive"
      />
      {/* Palestine flag stripe */}
      <div className="flag-stripe">
        <div className="s1" /><div className="s2" /><div className="s3" />
        <div className="triangle" />
      </div>

      {/* Header */}
      <header className="site-header">
        <div className="header-inner">
          <img src="/images.jpg" alt="KISI" className="header-logo" onError={e => e.target.style.display='none'} />
          <div className="header-text">
            <div className="org">LDK KISI UNSIL</div>
            <span className="sub">Mutabaah Yaumiyah 2026</span>
            <span className="arabic">بسم الله الرحمن الرحيم</span>
          </div>
          <img src="/FT_UNSIL.jpg" alt="Unsil" className="header-logo" onError={e => e.target.style.display='none'} />
        </div>
      </header>

      <div className="page-wrap">
        {/* Step indicator */}
        <div className="step-indicator" id="stepIndicator">
          <div className="step-dot active" id="dot1">١</div>
          <div className="step-line" id="line1" />
          <div className="step-dot" id="dot2">٢</div>
          <div className="step-line" id="line2" />
          <div className="step-dot" id="dot3">٣</div>
        </div>

        {/* STEP 1 */}
        <div id="step1" className="card">
          <div className="card-header">
            <h3>📋 Data Diri &amp; Pekan</h3>
            <p>Pilih bulan, pekan, dan nama kamu</p>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label"><span className="licon">🗓</span> Bulan</label>
                <select id="bulan" onChange={() => window.loadNama && window.loadNama()}>
                  <option value="">⏳ Memuat bulan...</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label"><span className="licon">📅</span> Pekan</label>
                <select id="pekan" onChange={() => window.loadNama && window.loadNama()}>
                  <option value="1">Pekan 1</option>
                  <option value="2">Pekan 2</option>
                  <option value="3">Pekan 3</option>
                  <option value="4">Pekan 4</option>
                  <option value="5">Pekan 5</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label"><span className="licon">👤</span> Nama Lengkap</label>
              <select id="nama"><option value="">⏳ Memuat nama...</option></select>
            </div>
            <button className="btn btn-primary" onClick={() => window.nextStep && window.nextStep()}>
              <span>Lanjut Isi Amalan</span> <span style={{position:'relative',zIndex:1}}>➜</span>
            </button>
          </div>
        </div>

        {/* STEP 2 */}
        <div id="step2" className="card">
          <div className="card-header">
            <h3>🕌 Amalan Ibadah</h3>
            <p>Isi dengan jujur — Allah Maha Mengetahui</p>
          </div>
          <div className="card-body">
            <div className="section-divider"><span>Shalat Wajib</span></div>
            <div className="grid-2">
              {[['subuh','🌅','Subuh'],['dzuhur','☀️','Dzuhur'],['ashar','🌤','Ashar'],['magrib','🌇','Magrib'],['isya','🌙','Isya']].map(([id,icon,label]) => (
                <div className="form-group" key={id}>
                  <label className="form-label"><span className="licon">{icon}</span> {label}</label>
                  <input type="number" id={id} placeholder="0–7" min="0" max="7" />
                </div>
              ))}
            </div>
            <div className="section-divider"><span>Sunnah &amp; Amalan Lain</span></div>
            <div className="grid-2">
              {[['tahajjud','🌠','Tahajjud','Rakaat'],['dhuha','🌞','Dhuha','Rakaat'],['istikhoroh','🤲','Witir/Istikh','Rakaat'],['puasa','🌿','Puasa','Hari'],['tilawah','📖','Tilawah (Hal)','Halaman'],['sedekah','💛','Sedekah','Nominal'],['dzikir','📿','Dzikir Al-Ma\'tsurat','x/pekan'],['olahraga','🏃','Olahraga','Menit']].map(([id,icon,label,ph]) => (
                <div className="form-group" key={id}>
                  <label className="form-label"><span className="licon">{icon}</span> {label}</label>
                  <input type="number" id={id} placeholder={ph} min="0" />
                </div>
              ))}
            </div>
            <div className="section-divider"><span>Keluh Kesah</span></div>
            <div className="form-group">
              <label className="form-label"><span className="licon">💬</span> Curhatan Kamu</label>
              <textarea id="keluh" rows="3" placeholder="Tuliskan di sini, Allah selalu mendengar..." />
            </div>
            <button className="btn btn-primary" id="btnKirim" onClick={() => window.kirim && window.kirim()}>
              <span>Kirim Laporan</span>
            </button>
            <button className="btn btn-secondary" onClick={() => window.prevStep && window.prevStep()} style={{marginTop:10}}>
              ← Kembali
            </button>
          </div>
        </div>

        {/* SUCCESS PAGE */}
        <div id="successPage" className="card">
          <div className="success-header">
            <div className="check-ring">✔</div>
            <h2>Jazakallahu Khairan! 🌿</h2>
            <p>Laporan amalanmu telah tercatat</p>
          </div>
          <div className="card-body">
            <div className="quote-box" id="quoteBox">Memuat motivasi...</div>
            <div className="chart-section">
              <div className="chart-title">Grafik Ibadahmu Bulan Ini</div>
              <p id="chartLoading" className="loading-text" style={{textAlign:'center'}}>⏳ Memuat data grafik...</p>
              <div className="chart-wrap" id="lineWrap" style={{display:'none'}}>
                <canvas id="lineChart" />
              </div>
              <div className="chart-wrap" id="radarWrap" style={{display:'none'}}>
                <canvas id="radarChart" />
              </div>
              <div className="gemini-box" id="geminiBox" style={{display:'none'}}>
                <div className="gemini-label">
                  <div className="dot" /> Analisis Gemini AI
                </div>
                <div className="gemini-text" id="geminiText">Menganalisis pola ibadahmu...</div>
              </div>
            </div>
            <div className="ornament">✦ · ✦ · ✦</div>
            <button className="btn btn-primary" onClick={() => location.reload()}>
              <span>Isi Laporan Lain 🔄</span>
            </button>
          </div>
        </div>
      </div>

      <footer className="site-footer">
        <span className="f-pattern">◆ ◇ ◆ ◇ ◆</span>
        <p>Dibuat dengan ❤️ oleh <strong>LDK KISI 2026</strong></p>
        <p style={{marginTop:3}}><small>Universitas Siliwangi · Tasikmalaya · 🇵🇸</small></p>
      </footer>
    </>
  );
}
