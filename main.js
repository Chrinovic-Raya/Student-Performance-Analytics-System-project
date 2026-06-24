/* ============================================
   Student Performance Analytics — main.js
   Link in dashboard.html (before </body>):
   <script src="../static/js/main.js"></script>
   ============================================ */

// ── STATE ──
let selectedFile = null;
let barChartInstance = null;
let pieChartInstance = null;

// ── FILE INPUT ──
const fileInput = document.getElementById('fileInput');
const dropZone  = document.getElementById('dropZone');

fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  handleFile(e.dataTransfer.files[0]);
});

function handleFile(file) {
  clearError();
  if (!file) return;

  if (!file.name.endsWith('.csv')) {
    showError('Only CSV files are supported. Please choose a .csv file.');
    return;
  }

  selectedFile = file;
  document.getElementById('fileName').textContent =
    file.name + '  (' + (file.size / 1024).toFixed(1) + ' KB)';
  document.getElementById('fileSelected').classList.add('show');
  document.getElementById('analyseBtn').disabled = false;
}

// ── ANALYSIS ──
// There are two versions below:
//   DEMO MODE    — runs right now with fake data so you can see the UI working
//   FLASK MODE   — uncomment this when your Flask backend (app.py) is ready
//
// To switch: comment out the setTimeout block and uncomment the fetch() block.

function runAnalysis() {
  if (!selectedFile) return;
  clearError();
  document.getElementById('loadingBar').classList.add('show');
  document.getElementById('analyseBtn').disabled = true;

  // ── DEMO MODE ──
  // Simulates a server response with random data.
  // Delete this block once Flask is connected.
  setTimeout(() => {
    const demoResults = generateDemoResults();
    document.getElementById('loadingBar').classList.remove('show');
    renderResults(demoResults);
    document.getElementById('analyseBtn').disabled = false;
  }, 1200);

  // ── FLASK MODE (uncomment when backend is ready) ──
  // const formData = new FormData();
  // formData.append('file', selectedFile);
  //
  // fetch('/upload', { method: 'POST', body: formData })
  //   .then(res => res.json())
  //   .then(data => {
  //     document.getElementById('loadingBar').classList.remove('show');
  //     renderResults(data);
  //     document.getElementById('analyseBtn').disabled = false;
  //   })
  //   .catch(() => {
  //     document.getElementById('loadingBar').classList.remove('show');
  //     showError('Could not connect to the server. Make sure Flask is running.');
  //     document.getElementById('analyseBtn').disabled = false;
  //   });
}

// ── RENDER RESULTS ──
// Takes the JSON from Flask (or the demo generator) and updates the whole page.
function renderResults(data) {

  // Stat cards
  document.getElementById('val-total').textContent = data.total_students;
  document.getElementById('sub-total').textContent = 'from uploaded file';
  document.getElementById('card-total').classList.add('active');

  document.getElementById('val-avg').textContent = data.class_average.toFixed(1) + '%';
  document.getElementById('sub-avg').textContent = 'across all subjects';

  document.getElementById('val-pass').textContent = data.pass_rate.toFixed(1) + '%';
  document.getElementById('sub-pass').textContent =
    data.passed + ' passed · ' + data.failed + ' failed';

  document.getElementById('val-top').textContent = data.top_subject;
  document.getElementById('sub-top').textContent =
    'avg: ' + data.subject_averages[data.top_subject].toFixed(1) + '%';

  // Bar chart — average per subject
  const subjects  = Object.keys(data.subject_averages);
  const avgs      = Object.values(data.subject_averages);
  const barColors = avgs.map(v =>
    v >= 50 ? 'rgba(79,142,247,0.85)' : 'rgba(248,113,113,0.75)'
  );

  document.getElementById('barPlaceholder').style.display = 'none';
  document.getElementById('barWrap').classList.add('show');

  if (barChartInstance) barChartInstance.destroy();
  barChartInstance = new Chart(document.getElementById('barChart'), {
    type: 'bar',
    data: {
      labels: subjects,
      datasets: [{
        label: 'Class Average (%)',
        data: avgs,
        backgroundColor: barColors,
        borderRadius: 6,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.parsed.y.toFixed(1)}%`
          }
        }
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: {
            color: '#7b82a8',
            font: { family: 'JetBrains Mono', size: 11 },
            callback: v => v + '%'
          },
          grid: { color: '#2e3250' },
          border: { color: '#2e3250' }
        },
        x: {
          ticks: { color: '#7b82a8', font: { family: 'JetBrains Mono', size: 11 } },
          grid: { display: false },
          border: { color: '#2e3250' }
        }
      }
    }
  });

  // Doughnut chart — pass vs fail
  document.getElementById('piePlaceholder').style.display = 'none';
  document.getElementById('pieWrap').classList.add('show');

  if (pieChartInstance) pieChartInstance.destroy();
  pieChartInstance = new Chart(document.getElementById('pieChart'), {
    type: 'doughnut',
    data: {
      labels: ['Passed', 'Failed'],
      datasets: [{
        data: [data.passed, data.failed],
        backgroundColor: ['rgba(52,211,153,0.85)', 'rgba(248,113,113,0.75)'],
        borderColor: ['#34d399', '#f87171'],
        borderWidth: 1.5,
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#7b82a8',
            font: { family: 'Inter', size: 12 },
            padding: 16
          }
        },
        tooltip: {
          callbacks: {
            label: ctx =>
              ` ${ctx.label}: ${ctx.parsed} students ` +
              `(${((ctx.parsed / data.total_students) * 100).toFixed(1)}%)`
          }
        }
      }
    }
  });

  // Student table
  buildTable(data.students, subjects);
  document.getElementById('tableCount').textContent = data.total_students + ' students';
}

// ── BUILD TABLE ──
function buildTable(students, subjects) {
  const subjectCols = subjects.map(s => `<th>${s}</th>`).join('');

  const rows = students.map(s => {
    const marks = subjects.map(sub => {
      const v = s.marks[sub];
      const color = v >= 50 ? 'var(--green)' : v >= 40 ? 'var(--yellow)' : 'var(--red)';
      return `<td style="color:${color}; font-family:var(--mono)">${v}</td>`;
    }).join('');

    const pill = s.passed
      ? `<span class="pill pill-pass">PASS</span>`
      : `<span class="pill pill-fail">FAIL</span>`;

    const avgColor = s.average >= 50 ? 'var(--green)' : 'var(--red)';

    return `<tr>
      <td style="font-family:var(--mono);color:var(--muted)">${s.id}</td>
      <td style="font-weight:500">${s.name}</td>
      ${marks}
      <td style="font-family:var(--mono);font-weight:600;color:${avgColor}">${s.average.toFixed(1)}%</td>
      <td>${pill}</td>
    </tr>`;
  }).join('');

  document.getElementById('tableArea').innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          ${subjectCols}
          <th>Average</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

// ── DEMO DATA GENERATOR ──
// Produces fake results that match the exact shape Flask will return.
// Once Flask is connected, delete this whole function.
function generateDemoResults() {
  const names = [
    'Amara Dlamini', 'Sipho Nkosi', 'Lerato Mokoena', 'Thabo Sithole',
    'Zanele Khumalo', 'Mpho Molefe', 'Kagiso Ndlovu', 'Nomsa Zwane',
    'Bongani Cele', 'Ayanda Mahlangu'
  ];
  const subjects = ['Maths', 'Science', 'English', 'History'];

  const students = names.map((name, i) => {
    const marks = {};
    subjects.forEach(s => { marks[s] = Math.floor(30 + Math.random() * 65); });
    const avg = Object.values(marks).reduce((a, b) => a + b, 0) / subjects.length;
    return {
      id: 'S' + String(i + 1).padStart(3, '0'),
      name,
      marks,
      average: avg,
      passed: avg >= 50
    };
  });

  const subjectAverages = {};
  subjects.forEach(s => {
    subjectAverages[s] = students.reduce((a, st) => a + st.marks[s], 0) / students.length;
  });

  const passed     = students.filter(s => s.passed).length;
  const topSubject = Object.entries(subjectAverages).sort((a, b) => b[1] - a[1])[0][0];
  const classAvg   = students.reduce((a, s) => a + s.average, 0) / students.length;

  return {
    total_students:    students.length,
    class_average:     classAvg,
    pass_rate:         (passed / students.length) * 100,
    passed,
    failed:            students.length - passed,
    top_subject:       topSubject,
    subject_averages:  subjectAverages,
    students
  };
}

// ── HELPERS ──
function showError(msg) {
  document.getElementById('errorText').textContent = msg;
  document.getElementById('errorMsg').classList.add('show');
}

function clearError() {
  document.getElementById('errorMsg').classList.remove('show');
}

function resetAll() {
  selectedFile     = null;
  fileInput.value  = '';

  document.getElementById('fileSelected').classList.remove('show');
  document.getElementById('analyseBtn').disabled = true;
  clearError();
  document.getElementById('loadingBar').classList.remove('show');

  ['total', 'avg', 'pass', 'top'].forEach(k => {
    document.getElementById('card-' + k).classList.remove('active');
  });

  document.getElementById('val-total').innerHTML = '<span class="stat-placeholder">—</span>';
  document.getElementById('val-avg').innerHTML   = '<span class="stat-placeholder">—</span>';
  document.getElementById('val-pass').innerHTML  = '<span class="stat-placeholder">—</span>';
  document.getElementById('val-top').innerHTML   = '<span class="stat-placeholder">—</span>';
  document.getElementById('sub-total').textContent = 'Upload a CSV to begin';

  if (barChartInstance) { barChartInstance.destroy(); barChartInstance = null; }
  if (pieChartInstance) { pieChartInstance.destroy(); pieChartInstance = null; }

  document.getElementById('barPlaceholder').style.display = '';
  document.getElementById('piePlaceholder').style.display = '';
  document.getElementById('barWrap').classList.remove('show');
  document.getElementById('pieWrap').classList.remove('show');

  document.getElementById('tableArea').innerHTML = `
    <div class="table-empty">
      <div class="te-icon">📋</div>
      <p>No data yet — upload a CSV and click Analyse.</p>
    </div>`;
  document.getElementById('tableCount').textContent = '0 students';
}
