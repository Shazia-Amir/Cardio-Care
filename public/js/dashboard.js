// public/js/dashboard.js
document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  const user = getUser();
  const nameEl = document.getElementById('user-name');
  const greetEl = document.getElementById('greeting');
  if (nameEl) nameEl.textContent = user?.name || 'User';
  if (greetEl) {
    const h = new Date().getHours();
    greetEl.textContent = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  }

  // Load data in parallel
  const [healthRes, apptRes, predRes] = await Promise.all([
    apiCall('GET', '/health/latest'),
    apiCall('GET', '/appointments/upcoming'),
    apiCall('GET', '/predict/history')
  ]);

  // Health stats
  const record = healthRes?.data;
  if (record) {
    setText('stat-bp', record.bloodPressure ? `${record.bloodPressure.systolic}/${record.bloodPressure.diastolic}` : '--');
    setText('stat-hr', record.heartRate ? `${record.heartRate} bpm` : '--');
    setText('stat-sugar', record.bloodSugar ? `${record.bloodSugar} mg/dL` : '--');
    setText('stat-chol', record.cholesterol ? `${record.cholesterol} mg/dL` : '--');
    // Animate heart pulse speed based on HR
    const heartEl = document.getElementById('live-heart');
    if (heartEl && record.heartRate) {
      const duration = (60 / record.heartRate).toFixed(2);
      heartEl.style.animationDuration = `${duration}s`;
    }
  }

  // Risk gauge
  if (predRes?.data?.length > 0) {
    const latest = predRes.data[0];
    const pct = Math.round(latest.riskScore * 100);
    const gaugeEl = document.getElementById('risk-gauge');
    const riskValEl = document.getElementById('risk-value');
    const riskLvlEl = document.getElementById('risk-level');
    if (gaugeEl) {
      setTimeout(() => {
        gaugeEl.style.width = pct + '%';
        gaugeEl.className = `risk-bar risk-${latest.riskLevel}`;
      }, 300);
    }
    if (riskValEl) riskValEl.textContent = pct + '%';
    if (riskLvlEl) {
      riskLvlEl.textContent = latest.riskLevel.toUpperCase();
      riskLvlEl.className = `badge badge-${latest.riskLevel === 'low' ? 'success' : latest.riskLevel === 'medium' ? 'warning' : 'danger'}`;
    }
  } else {
    setText('risk-value', 'No data');
  }

  // Upcoming appointments
  const apptContainer = document.getElementById('upcoming-appointments');
  if (apptContainer) {
    const appts = apptRes?.data || [];
    if (appts.length === 0) {
      apptContainer.innerHTML = '<p style="color:var(--text-3);font-size:13px;text-align:center;padding:20px">No upcoming appointments</p>';
    } else {
      apptContainer.innerHTML = appts.map(a => `
        <div class="appt-item" style="display:flex;gap:12px;align-items:center;padding:12px;background:var(--surface-2);border-radius:var(--r-sm);border:1px solid var(--border);">
          <div style="width:44px;height:44px;background:var(--red-glow);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">👨‍⚕️</div>
          <div style="flex:1;min-width:0;">
            <p style="font-weight:600;font-size:14px;color:var(--text)">${a.doctor?.name || 'Doctor'}</p>
            <p style="font-size:12px;color:var(--text-2)">${a.doctor?.specialty || ''}</p>
            <p style="font-size:11px;color:var(--red);margin-top:2px;">📅 ${formatDate(a.date)} • ${a.timeSlot}</p>
          </div>
          <span class="badge badge-${a.status === 'confirmed' ? 'success' : 'warning'}">${a.status}</span>
        </div>
      `).join('');
    }
  }

  // Load chart
  loadHealthChart();
  animateCounters();
});

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

async function loadHealthChart() {
  const res = await apiCall('GET', '/health/stats');
  const records = res?.data || [];
  if (!records.length || !document.getElementById('health-chart')) return;

  const labels = records.reverse().map(r => formatDate(r.recordedAt));
  const hrData = records.map(r => r.heartRate || null);
  const bpData = records.map(r => r.bloodPressure?.systolic || null);

  const ctx = document.getElementById('health-chart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Heart Rate (bpm)', data: hrData, borderColor: '#DC2626', backgroundColor: 'rgba(220,38,38,0.08)', tension: 0.4, fill: true, pointBackgroundColor: '#DC2626', pointRadius: 4 },
        { label: 'Systolic BP', data: bpData, borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,0.08)', tension: 0.4, fill: true, pointBackgroundColor: '#f97316', pointRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#9ca3c0', font: { family: 'DM Sans' } } } },
      scales: {
        x: { ticks: { color: '#5c6480' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { ticks: { color: '#5c6480' }, grid: { color: 'rgba(255,255,255,0.04)' } }
      }
    }
  });
}

function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    let current = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString();
      if (current >= target) clearInterval(timer);
    }, 40);
  });
}
