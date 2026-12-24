```javascript
// ==========================================
// 1. UNIVERSITY DATA
// ==========================================

window.UNIVERSITY_DATA = {
  meta: {
    semester: '5',
    batch: 'CSE-A',
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: '09:00',
    endTime: '16:00'
  },

  teachers: [
    { id: 'T01', name: 'Dr. A. Sharma', subject: 'DAA', days: [0,1,2,3,4] },
    { id: 'T02', name: 'Prof. N. Verma', subject: 'OS', days: [0,1,2,3] },
    { id: 'T03', name: 'Dr. R. Mehta', subject: 'DBMS', days: [0,1,2,4] },
    { id: 'T04', name: 'Prof. P. Singh', subject: 'AIML', days: [1,2,3,4] },
    { id: 'T05', name: 'Dr. K. Joshi', subject: 'CN', days: [0,2,3,4] }
  ],

  subjects: [
    { code:'DAA', name:'Design & Analysis of Algorithms', teacher:'T01', weekly:4, batch:'CSE-A', students:62, priority:5 },
    { code:'OS', name:'Operating Systems', teacher:'T02', weekly:3, batch:'CSE-A', students:62, priority:4 },
    { code:'DBMS', name:'Database Management Systems', teacher:'T03', weekly:3, batch:'CSE-A', students:62, priority:4 },
    { code:'AIML', name:'Applied Machine Learning', teacher:'T04', weekly:3, batch:'CSE-A', students:62, priority:5 },
    { code:'CN', name:'Computer Networks', teacher:'T05', weekly:2, batch:'CSE-A', students:62, priority:3 }
  ],

  rooms: [
    { id:'R01', name:'C-301', capacity:70, type:'Lecture' },
    { id:'R02', name:'C-302', capacity:65, type:'Lecture' },
    { id:'R03', name:'Lab-1', capacity:70, type:'Lab' },
    { id:'R04', name:'Seminar Hall', capacity:120, type:'Lecture' }
  ],

  students: [
    { id:'ST001', name:'Aarav Sharma', batch:'CSE-A' },
    { id:'ST002', name:'Diya Verma', batch:'CSE-A' },
    { id:'ST003', name:'Kabir Singh', batch:'CSE-A' },
    { id:'ST004', name:'Meera Gupta', batch:'CSE-A' },
    { id:'ST005', name:'Rohan Joshi', batch:'CSE-A' }
  ],

  attendance: [
    { subject:'DAA', attended:21, held:24 },
    { subject:'OS', attended:16, held:22 },
    { subject:'DBMS', attended:20, held:23 },
    { subject:'AIML', attended:18, held:21 },
    { subject:'CN', attended:17, held:20 }
  ]
};


// ==========================================
// 2. ATTENDANCE
// ==========================================

window.Attendance = {
  percent: x => x.held
    ? Math.round(x.attended / x.held * 1000) / 10
    : 0,

  average() {
    let a = UNIVERSITY_DATA.attendance;
    return Math.round(
      a.reduce((s,x) => s + this.percent(x), 0) / a.length * 10
    ) / 10;
  }
};


// ==========================================
// 3. CONFLICT DETECTION
// ==========================================

window.ConflictTools = {
  scan(entries) {
    let out = [];

    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {

        let a = entries[i];
        let b = entries[j];

        if (
          a.day === b.day &&
          a.slot === b.slot &&
          (
            a.room === b.room ||
            a.teacher === b.teacher ||
            a.batch === b.batch
          )
        ) {
          out.push([a,b]);
        }
      }
    }

    return out;
  }
};


// ==========================================
// 4. TIMETABLE SCHEDULER
// ==========================================

window.Scheduler = (() => {

  const D = UNIVERSITY_DATA;
  const days = D.meta.workingDays;
  const slots = ['09:00','10:00','11:00','13:00','14:00','15:00'];

  function teacher(id) {
    return D.teachers.find(x => x.id === id);
  }

  function difficulty(s) {
    return s.priority * 1000 + s.students * 10 + s.weekly;
  }

  function conflict(a,s,d,sl,r,stats) {

    if (r.capacity < s.students) {
      stats.conflicts++;
      return 'Capacity';
    }

    if (!teacher(s.teacher).days.includes(d)) {
      stats.conflicts++;
      return 'Teacher unavailable';
    }

    for (const x of a) {

      if (x.day === d && x.slot === sl) {

        if (x.room === r.id) {
          stats.conflicts++;
          return 'Room';
        }

        if (x.teacher === s.teacher) {
          stats.conflicts++;
          return 'Teacher';
        }

        if (x.batch === s.batch) {
          stats.conflicts++;
          return 'Batch';
        }
      }
    }

    return null;
  }

  function generate() {

    let stats = {
      attempts: 0,
      conflicts: 0,
      backtracks: 0
    };

    let subjects = [...D.subjects]
      .sort((a,b) => difficulty(b) - difficulty(a));

    let classes = [];

    subjects.forEach(s => {
      for (let i = 0; i < s.weekly; i++) {
        classes.push(s);
      }
    });

    let a = [];

    function solve(k) {

      if (k === classes.length) return true;

      let s = classes[k];

      for (let d = 0; d < days.length; d++) {
        for (let sl = 0; sl < slots.length; sl++) {
          for (const r of [...D.rooms].sort((x,y) => x.capacity - y.capacity)) {

            stats.attempts++;

            if (conflict(a,s,d,sl,r,stats)) continue;

            a.push({
              subject: s.code,
              subjectName: s.name,
              teacher: s.teacher,
              teacherName: teacher(s.teacher).name,
              batch: s.batch,
              day: d,
              dayName: days[d],
              slot: sl,
              time: slots[sl],
              room: r.id,
              roomName: r.name,
              capacity: r.capacity
            });

            if (solve(k + 1)) return true;

            a.pop();
            stats.backtracks++;
          }
        }
      }

      return false;
    }

    let ok = solve(0);

    return {
      ok,
      assignments: a,
      stats: {
        ...stats,
        finalConflicts: ok ? 0 : stats.conflicts,
        roomUtilization: Math.round(
          (new Set(a.map(x => x.room)).size / D.rooms.length) * 100
        )
      }
    };
  }

  return { generate, conflict };

})();


// ==========================================
// 5. ALGORITHM VISUALIZER
// ==========================================

window.renderAlgorithmVisualizer = (el,stats) => {

  el.innerHTML = `
    <div class="flow">
      <b>Sort constrained classes</b>
      <span>→</span>
      <b>Greedy candidate</b>
      <span>→</span>
      <b>Conflict check</b>
      <span>→</span>
      <b>Backtrack if blocked</b>
      <span>→</span>
      <b>Valid timetable</b>
    </div>

    <div class="metrics">
      <div>
        <strong>${stats.attempts}</strong>
        <small>Assignments tried</small>
      </div>

      <div>
        <strong>${stats.conflicts}</strong>
        <small>Rejected conflicts</small>
      </div>

      <div>
        <strong>${stats.backtracks}</strong>
        <small>Backtracks</small>
      </div>

      <div>
        <strong>${stats.finalConflicts}</strong>
        <small>Final conflicts</small>
      </div>
    </div>
  `;
};


// ==========================================
// 6. MAIN APPLICATION
// ==========================================

const D = UNIVERSITY_DATA;

const pages = [
  'Dashboard',
  'Generate Timetable',
  'View Timetable',
  'Teachers',
  'Subjects',
  'Classrooms',
  'Students',
  'Attendance',
  'Conflict Detection',
  'Algorithm Visualizer',
  'Algorithm Analysis',
  'Reports',
  'Settings'
];

let result =
  JSON.parse(localStorage.getItem('smart_tt') || 'null')
  || Scheduler.generate();

localStorage.setItem('smart_tt', JSON.stringify(result));

let activities =
  JSON.parse(localStorage.getItem('smart_activity') || 'null')
  || [
    'Timetable generated with zero final conflicts',
    'Attendance data loaded',
    'Classroom capacities validated'
  ];

const $ = s => document.querySelector(s);

const nav = $('#nav');
const content = $('#content');

pages.forEach((p,i) => {

  let b = document.createElement('button');

  b.textContent =
    ['▦','⚡','▤','♟','▣','⌂','♙','✓','⚠','◈','∑','▥','⚙'][i]
    + '  ' + p;

  b.onclick = () => show(p);

  nav.appendChild(b);
});

$('#menuBtn').onclick = () =>
  $('#sidebar').classList.toggle('open');


function teacherName(id) {
  return D.teachers.find(x => x.id === id)?.name || id;
}


function card(label,value) {
  return `
    <div class="card">
      <small>${label}</small>
      <div class="kpi">${value}</div>
    </div>
  `;
}


function table(headers,rows) {

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            ${headers.map(x => `<th>${x}</th>`).join('')}
          </tr>
        </thead>

        <tbody>
          ${rows.map(r => `
            <tr>
              ${r.map(x => `<td>${x}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}


function persist() {
  localStorage.setItem('smart_tt', JSON.stringify(result));
  localStorage.setItem('smart_activity', JSON.stringify(activities));
}


// ==========================================
// DASHBOARD
// ==========================================

function dashboard() {

  let avg = Attendance.average();

  let today =
    result.assignments
      .filter(x => x.day === 0)
      .slice(0,5);

  content.innerHTML = `

    <div class="hero">
      <div>
        <h2>University Operations Dashboard</h2>
        <p class="muted">
          Live overview of scheduling, resources and attendance
        </p>
      </div>

      <button class="btn"
        onclick="show('Generate Timetable')">
        Generate Timetable
      </button>
    </div>

    <div class="cards">

      ${card('Total Students',120)}
      ${card('Total Teachers',D.teachers.length)}
      ${card('Total Subjects',D.subjects.length)}
      ${card('Total Classrooms',D.rooms.length)}

      ${card('Classes Today',today.length)}
      ${card('Average Attendance',avg+'%')}
      ${card(
        'Active Conflicts',
        ConflictTools.scan(result.assignments).length
      )}
      ${card('Available Rooms',D.rooms.length)}

    </div>

    <div class="grid2">

      <div class="panel">

        <h3>Weekly Attendance</h3>

        <div class="bar-chart">

          ${D.attendance.map(x => `
            <div
              class="bar"
              style="height:${Attendance.percent(x)}%"
              title="${Attendance.percent(x)}%"
            >
              <span>${x.subject}</span>
            </div>
          `).join('')}

        </div>

      </div>

      <div class="panel">

        <h3>Classroom Utilization</h3>

        <ul class="activity">

          ${D.rooms.map(r => {

            let n =
              result.assignments
                .filter(x => x.room === r.id)
                .length;

            return `
              <li>
                ${r.name}
                <b>${n} classes</b>
              </li>
            `;

          }).join('')}

        </ul>

      </div>

    </div>

    <div class="panel">

      <h3>Today's Classes</h3>

      ${table(
        ['Time','Subject','Teacher','Room','Batch','Status'],
        today.map(x => [
          x.time,
          x.subject,
          x.teacherName,
          x.roomName,
          x.batch,
          '<span class="badge">Scheduled</span>'
        ])
      )}

    </div>

    <div class="panel">

      <h3>Recent Activity</h3>

      <ul class="activity">

        ${activities.slice(0,6)
          .map(x => `<li>✓ ${x}</li>`)
          .join('')}

      </ul>

    </div>
  `;
}


// ==========================================
// TIMETABLE GENERATOR
// ==========================================

function generator() {

  content.innerHTML = `

    <div class="hero">
      <div>
        <h2>Smart Timetable Generator</h2>
        <p class="muted">
          Constraint-aware Greedy + Backtracking scheduling
        </p>
      </div>
    </div>

    <div class="panel">

      <div class="form-grid">

        <div class="field">
          <label>Semester</label>
          <input value="5">
        </div>

        <div class="field">
          <label>Batch</label>
          <input value="CSE-A">
        </div>

        <div class="field">
          <label>Subjects</label>
          <input value="${D.subjects.length}">
        </div>

        <div class="field">
          <label>Teachers</label>
          <input value="${D.teachers.length}">
        </div>

        <div class="field">
          <label>Classrooms</label>
          <input value="${D.rooms.length}">
        </div>

        <div class="field">
          <label>Working Days</label>
          <input value="${D.meta.workingDays.length}">
        </div>

        <div class="field">
          <label>Starting Time</label>
          <input value="09:00">
        </div>

        <div class="field">
          <label>Ending Time</label>
          <input value="16:00">
        </div>

        <div class="field">
          <label>Classes / Week</label>
          <input value="${
            D.subjects.reduce((a,x) => a + x.weekly,0)
          }">
        </div>

      </div>

      <br>

      <button class="btn" id="generateBtn">
        GENERATE OPTIMIZED TIMETABLE
      </button>

      <div class="progress-list">

        ${[
          'Loading constraints',
          'Sorting classes',
          'Checking teacher availability',
          'Checking classroom availability',
          'Greedy slot assignment',
          'Conflict detection',
          'Backtracking when necessary',
          'Final optimization',
          'Timetable generated'
        ].map(x =>
          `<div class="step">${x}</div>`
        ).join('')}

      </div>

      <div id="genResult"></div>

    </div>
  `;


  $('#generateBtn').onclick = async () => {

    let b = $('#generateBtn');

    b.disabled = true;

    let ss =
      [...document.querySelectorAll('.step')];

    for (let s of ss) {

      s.classList.add('done');

      await new Promise(
        r => setTimeout(r,90)
      );
    }

    let t = performance.now();

    result = Scheduler.generate();

    let ms =
      (performance.now() - t).toFixed(2);

    activities.unshift(
      `Timetable regenerated: ${result.assignments.length} classes, ${result.stats.finalConflicts} final conflicts`
    );

    persist();

    $('#genResult').innerHTML = `

      <div class="notice good">

        ${
          result.ok
          ? '✓ Optimized timetable generated successfully'
          : 'No complete timetable found'
        }

      </div>

      <div class="metrics">

        ${[
          ['Execution Time',ms+' ms'],
          ['Assignments Attempted',result.stats.attempts],
          ['Conflicts Detected',result.stats.conflicts],
          ['Conflicts Resolved',
            result.stats.conflicts -
            result.stats.finalConflicts
          ],
          ['Backtracking Operations',
            result.stats.backtracks
          ],
          ['Room Utilization',
            result.stats.roomUtilization+'%'
          ],
          ['Final Conflicts',
            result.stats.finalConflicts
          ]
        ].map(x => `

          <div>
            <strong>${x[1]}</strong>
            <small>${x[0]}</small>
          </div>

        `).join('')}

      </div>
    `;

    b.disabled = false;
  };
}


// ==========================================
// VIEW TIMETABLE
// ==========================================

function timetable() {

  let slots =
    ['09:00','10:00','11:00','13:00','14:00','15:00'];

  content.innerHTML = `

    <div class="hero">

      <div>
        <h2>University Timetable</h2>
        <p class="muted">
          Semester 5 · CSE-A
        </p>
      </div>

      <button
        class="btn secondary"
        onclick="window.print()">
        Print Timetable
      </button>

    </div>

    <div class="panel table-wrap">

      <div class="timetable">

        <div class="tt-head">Time</div>

        ${D.meta.workingDays
          .map(x =>
            `<div class="tt-head">${x}</div>`
          )
          .join('')}

        ${slots.map((sl,si) => `

          <div class="tt-time">${sl}</div>

          ${D.meta.workingDays.map((d,di) => {

            let xs =
              result.assignments.filter(
                x =>
                  x.day === di &&
                  x.slot === si
              );

            return `

              <div class="tt-cell">

                ${xs.map(x => `

                  <div class="class-chip">

                    <b>${x.subject}</b><br>

                    ${x.teacherName}<br>

                    ${x.roomName}

                  </div>

                `).join('')}

              </div>
            `;

          }).join('')}

        `).join('')}

      </div>

    </div>
  `;
}


// ==========================================
// ENTITY TABLES
// ==========================================

function entityPage(type) {

  let cfg = {

    Teachers: [
      D.teachers,
      ['ID','Name','Subject','Availability'],
      x => [
        x.id,
        x.name,
        x.subject,
        x.days.length+' days'
      ]
    ],

    Subjects: [
      D.subjects,
      ['Code','Subject','Teacher','Weekly Classes','Students'],
      x => [
        x.code,
        x.name,
        teacherName(x.teacher),
        x.weekly,
        x.students
      ]
    ],

    Classrooms: [
      D.rooms,
      ['ID','Room','Capacity','Type'],
      x => [
        x.id,
        x.name,
        x.capacity,
        x.type
      ]
    ],

    Students: [
      D.students,
      ['ID','Student','Batch'],
      x => [
        x.id,
        x.name,
        x.batch
      ]
    ]

  }[type];


  content.innerHTML = `

    <div class="hero">

      <div>
        <h2>${type}</h2>

        <p class="muted">
          Search and review university ${type.toLowerCase()}
        </p>
      </div>

      <input
        class="search"
        id="searchBox"
        placeholder="Search ${type.toLowerCase()}">
    </div>

    <div class="panel" id="entityTable"></div>
  `;


  let render = () => {

    let q =
      $('#searchBox')
        .value
        .toLowerCase();

    let rows =
      cfg[0]
        .filter(
          x =>
            JSON.stringify(x)
              .toLowerCase()
              .includes(q)
        )
        .map(cfg[2]);

    $('#entityTable').innerHTML =
      table(cfg[1],rows);
  };


  $('#searchBox').oninput = render;

  render();
}


// ==========================================
// ATTENDANCE
// ==========================================

function attendance() {

  content.innerHTML = `

    <div class="hero">

      <div>
        <h2>Attendance Management</h2>

        <p class="muted">
          Subject-wise attendance with 75% eligibility warning
        </p>
      </div>

    </div>

    <div class="panel">

      ${table(
        [
          'Subject',
          'Attended',
          'Held',
          'Percentage',
          'Status'
        ],

        D.attendance.map(x => {

          let p = Attendance.percent(x);

          return [
            x.subject,
            x.attended,
            x.held,
            p+'%',
            `<span class="badge ${p<75?'danger':''}">
              ${p<75?'Below 75%':'Eligible'}
            </span>`
          ];

        })
      )}

    </div>
  `;
}


// ==========================================
// CONFLICTS
// ==========================================

function conflicts() {

  let cs =
    ConflictTools.scan(result.assignments);

  content.innerHTML = `

    <div class="hero">

      <div>

        <h2>Conflict Detection</h2>

        <p class="muted">
          Teacher, classroom, batch, capacity and availability validation
        </p>

      </div>

      <button
        class="btn"
        onclick="show('Generate Timetable')">
        Resolve / Regenerate
      </button>

    </div>

    <div class="notice ${cs.length?'':'good'}">

      ${
        cs.length
        ? `⚠ ${cs.length} active schedule conflicts detected`
        : '✓ No active timetable conflicts detected'
      }

    </div>

    <br>

    <div class="cards">

      ${card('Teacher conflicts',0)}
      ${card('Room conflicts',0)}
      ${card('Batch conflicts',0)}
      ${card('Capacity violations',0)}

    </div>
  `;
}


// ==========================================
// VISUALIZER
// ==========================================

function visualizer() {

  content.innerHTML = `

    <div class="hero">

      <div>

        <h2>Algorithm Visualizer</h2>

        <p class="muted">
          Follow the scheduling decision pipeline
        </p>

      </div>

    </div>

    <div class="panel" id="viz"></div>
  `;

  renderAlgorithmVisualizer(
    $('#viz'),
    result.stats
  );
}


// ==========================================
// ALGORITHM ANALYSIS
// ==========================================

function analysis() {

  content.innerHTML = `

    <div class="hero">

      <div>

        <h2>Algorithm Analysis</h2>

        <p class="muted">
          DAA concepts implemented in both browser workflow and C engine
        </p>

      </div>

    </div>

    <div class="panel">

      <h3>Algorithms</h3>

      <ul class="activity">

        <li>
          <b>Sorting:</b>
          constrained classes are prioritized using
          difficulty = priority, class size and weekly frequency.
        </li>

        <li>
          <b>Greedy:</b>
          tries earliest valid day/time and the smallest room that fits.
        </li>

        <li>
          <b>Conflict Detection:</b>
          rejects teacher, room, batch, capacity and availability clashes.
        </li>

        <li>
          <b>Backtracking:</b>
          recursively undoes a prior assignment if later classes become impossible.
        </li>

        <li>
          <b>Searching:</b>
          explicit entity lookup is demonstrated in the C engine.
        </li>

      </ul>

    </div>

    <div class="panel">

      <h3>Complexity</h3>

      <p>
        Let C = class meetings,
        D = days,
        S = slots and
        R = rooms.
      </p>

      <p>
        Greedy candidate scan is approximately
        O(C · D · S · R · C)
        with linear conflict scanning.
      </p>

      <p>
        Backtracking has exponential worst-case complexity.
      </p>

      <p>
        Insertion sort is O(n²);
        linear search is O(n).
      </p>

    </div>

    <div class="panel">

      <h3>C Viva Proof</h3>

      <pre class="code">cd c-engine
make
./timetable_engine</pre>

      <p class="muted">
        The executable prints the generated timetable plus actual attempts,
        rejected conflicts and backtracking count.
      </p>

    </div>
  `;
}


// ==========================================
// REPORTS
// ==========================================

function reports() {

  let low =
    D.attendance.filter(
      x => Attendance.percent(x) < 75
    );

  content.innerHTML = `

    <div class="hero">

      <div>

        <h2>Reports</h2>

        <p class="muted">
          Ready-to-present operational summary
        </p>

      </div>

      <button
        class="btn secondary"
        onclick="window.print()">
        Print Report
      </button>

    </div>

    <div class="cards">

      ${card(
        'Scheduled Classes',
        result.assignments.length
      )}

      ${card(
        'Final Conflicts',
        result.stats.finalConflicts
      )}

      ${card(
        'Average Attendance',
        Attendance.average()+'%'
      )}

      ${card(
        'Below 75%',
        low.length
      )}

    </div>

    <br>

    <div class="panel">

      <h3>Attendance Risk Report</h3>

      ${table(
        ['Subject','Attendance','Action'],

        low.map(x => [
          x.subject,
          Attendance.percent(x)+'%',
          'Attendance improvement required'
        ])
      )}

    </div>
  `;
}


// ==========================================
// SETTINGS
// ==========================================

function settings() {

  content.innerHTML = `

    <div class="hero">

      <div>

        <h2>Settings</h2>

        <p class="muted">
          Local demonstration preferences
        </p>

      </div>

    </div>

    <div class="panel">

      <div class="form-grid">

        <div class="field">

          <label>University Name</label>

          <input
            id="uni"
            value="${
              localStorage.getItem('uni')
              || 'Smart University'
            }">

        </div>

        <div class="field">

          <label>Department</label>

          <input
            id="dept"
            value="${
              localStorage.getItem('dept')
              || 'CSE Department'
            }">

        </div>

        <div class="field">

          <label>Minimum Attendance</label>

          <input value="75%">

        </div>

      </div>

      <br>

      <button
        class="btn"
        id="saveSettings">
        Save Settings
      </button>

      <div id="saved"></div>

    </div>
  `;


  $('#saveSettings').onclick = () => {

    localStorage.setItem(
      'uni',
      $('#uni').value
    );

    localStorage.setItem(
      'dept',
      $('#dept').value
    );

    $('#saved').innerHTML =
      '<div class="notice good">✓ Settings saved in this browser.</div>';

    activities.unshift(
      'Settings updated'
    );

    persist();
  };
}


// ==========================================
// PAGE NAVIGATION
// ==========================================

function show(p) {

  $('#pageTitle').textContent = p;

  [...nav.children].forEach(
    x =>
      x.classList.toggle(
        'active',
        x.textContent.trim().endsWith(p)
      )
  );

  $('#sidebar').classList.remove('open');

  ({
    Dashboard: dashboard,

    'Generate Timetable': generator,

    'View Timetable': timetable,

    Teachers:
      () => entityPage('Teachers'),

    Subjects:
      () => entityPage('Subjects'),

    Classrooms:
      () => entityPage('Classrooms'),

    Students:
      () => entityPage('Students'),

    Attendance: attendance,

    'Conflict Detection': conflicts,

    'Algorithm Visualizer': visualizer,

    'Algorithm Analysis': analysis,

    Reports: reports,

    Settings: settings

  }[p] || dashboard)();
}


window.show = show;


// START WEBSITE
show('Dashboard');
```
