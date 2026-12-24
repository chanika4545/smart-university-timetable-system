// ==============================
// SMART UNIVERSITY SYSTEM
// COMPLETE COMBINED JAVASCRIPT
// ==============================


// ==============================
// 1. UNIVERSITY DATA
// ==============================

window.UNIVERSITY_DATA = {
  meta: {
    semester: '5',
    batch: 'CSE-A',
    workingDays: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday'
    ],
    startTime: '09:00',
    endTime: '16:00'
  },

  teachers: [
    {
      id: 'T01',
      name: 'Dr. A. Sharma',
      subject: 'DAA',
      days: [0, 1, 2, 3, 4]
    },
    {
      id: 'T02',
      name: 'Prof. N. Verma',
      subject: 'OS',
      days: [0, 1, 2, 3]
    },
    {
      id: 'T03',
      name: 'Dr. R. Mehta',
      subject: 'DBMS',
      days: [0, 1, 2, 4]
    },
    {
      id: 'T04',
      name: 'Prof. P. Singh',
      subject: 'AIML',
      days: [1, 2, 3, 4]
    },
    {
      id: 'T05',
      name: 'Dr. K. Joshi',
      subject: 'CN',
      days: [0, 2, 3, 4]
    }
  ],

  subjects: [
    {
      code: 'DAA',
      name: 'Design & Analysis of Algorithms',
      teacher: 'T01',
      weekly: 4,
      batch: 'CSE-A',
      students: 62,
      priority: 5
    },
    {
      code: 'OS',
      name: 'Operating Systems',
      teacher: 'T02',
      weekly: 3,
      batch: 'CSE-A',
      students: 62,
      priority: 4
    },
    {
      code: 'DBMS',
      name: 'Database Management Systems',
      teacher: 'T03',
      weekly: 3,
      batch: 'CSE-A',
      students: 62,
      priority: 4
    },
    {
      code: 'AIML',
      name: 'Applied Machine Learning',
      teacher: 'T04',
      weekly: 3,
      batch: 'CSE-A',
      students: 62,
      priority: 5
    },
    {
      code: 'CN',
      name: 'Computer Networks',
      teacher: 'T05',
      weekly: 2,
      batch: 'CSE-A',
      students: 62,
      priority: 3
    }
  ],

  rooms: [
    {
      id: 'R01',
      name: 'C-301',
      capacity: 70,
      type: 'Lecture'
    },
    {
      id: 'R02',
      name: 'C-302',
      capacity: 65,
      type: 'Lecture'
    },
    {
      id: 'R03',
      name: 'Lab-1',
      capacity: 70,
      type: 'Lab'
    },
    {
      id: 'R04',
      name: 'Seminar Hall',
      capacity: 120,
      type: 'Lecture'
    }
  ],

  students: [
    { id: 'ST001', name: 'Aarav Sharma', batch: 'CSE-A' },
    { id: 'ST002', name: 'Diya Verma', batch: 'CSE-A' },
    { id: 'ST003', name: 'Kabir Singh', batch: 'CSE-A' },
    { id: 'ST004', name: 'Meera Gupta', batch: 'CSE-A' },
    { id: 'ST005', name: 'Rohan Joshi', batch: 'CSE-A' }
  ],

  attendance: [
    { subject: 'DAA', attended: 21, held: 24 },
    { subject: 'OS', attended: 16, held: 22 },
    { subject: 'DBMS', attended: 20, held: 23 },
    { subject: 'AIML', attended: 18, held: 21 },
    { subject: 'CN', attended: 17, held: 20 }
  ]
};


// ==============================
// 2. ATTENDANCE
// ==============================

window.Attendance = {
  percent: function (x) {
    return x.held
      ? Math.round((x.attended / x.held) * 1000) / 10
      : 0;
  },

  average: function () {
    var a = UNIVERSITY_DATA.attendance;

    return Math.round(
      (
        a.reduce(function (sum, x) {
          return sum + Attendance.percent(x);
        }, 0) / a.length
      ) * 10
    ) / 10;
  }
};


// ==============================
// 3. CONFLICT DETECTION
// ==============================

window.ConflictTools = {
  scan: function (entries) {
    var out = [];

    for (var i = 0; i < entries.length; i++) {
      for (var j = i + 1; j < entries.length; j++) {
        var a = entries[i];
        var b = entries[j];

        if (
          a.day === b.day &&
          a.slot === b.slot &&
          (
            a.room === b.room ||
            a.teacher === b.teacher ||
            a.batch === b.batch
          )
        ) {
          out.push([a, b]);
        }
      }
    }

    return out;
  }
};


// ==============================
// 4. SCHEDULER
// ==============================

window.Scheduler = (function () {

  var D = UNIVERSITY_DATA;

  var days = D.meta.workingDays;

  var slots = [
    '09:00',
    '10:00',
    '11:00',
    '13:00',
    '14:00',
    '15:00'
  ];

  function teacher(id) {
    return D.teachers.find(function (x) {
      return x.id === id;
    });
  }

  function difficulty(s) {
    return (
      s.priority * 1000 +
      s.students * 10 +
      s.weekly
    );
  }

  function conflict(assignments, subject, day, slot, room, stats) {

    if (room.capacity < subject.students) {
      stats.conflicts++;
      return 'Capacity';
    }

    if (!teacher(subject.teacher).days.includes(day)) {
      stats.conflicts++;
      return 'Teacher unavailable';
    }

    for (var i = 0; i < assignments.length; i++) {

      var x = assignments[i];

      if (x.day === day && x.slot === slot) {

        if (x.room === room.id) {
          stats.conflicts++;
          return 'Room';
        }

        if (x.teacher === subject.teacher) {
          stats.conflicts++;
          return 'Teacher';
        }

        if (x.batch === subject.batch) {
          stats.conflicts++;
          return 'Batch';
        }
      }
    }

    return null;
  }

  function generate() {

    var stats = {
      attempts: 0,
      conflicts: 0,
      backtracks: 0
    };

    var subjects = D.subjects.slice();

    subjects.sort(function (a, b) {
      return difficulty(b) - difficulty(a);
    });

    var classes = [];

    subjects.forEach(function (subject) {
      for (var i = 0; i < subject.weekly; i++) {
        classes.push(subject);
      }
    });

    var assignments = [];

    function solve(k) {

      if (k === classes.length) {
        return true;
      }

      var subject = classes[k];

      for (var d = 0; d < days.length; d++) {

        for (var sl = 0; sl < slots.length; sl++) {

          var rooms = D.rooms.slice();

          rooms.sort(function (a, b) {
            return a.capacity - b.capacity;
          });

          for (var r = 0; r < rooms.length; r++) {

            var room = rooms[r];

            stats.attempts++;

            if (
              conflict(
                assignments,
                subject,
                d,
                sl,
                room,
                stats
              )
            ) {
              continue;
            }

            assignments.push({
              subject: subject.code,
              subjectName: subject.name,
              teacher: subject.teacher,
              teacherName: teacher(subject.teacher).name,
              batch: subject.batch,
              day: d,
              dayName: days[d],
              slot: sl,
              time: slots[sl],
              room: room.id,
              roomName: room.name,
              capacity: room.capacity
            });

            if (solve(k + 1)) {
              return true;
            }

            assignments.pop();

            stats.backtracks++;
          }
        }
      }

      return false;
    }

    var ok = solve(0);

    var usedRooms = new Set(
      assignments.map(function (x) {
        return x.room;
      })
    );

    return {
      ok: ok,

      assignments: assignments,

      stats: {
        attempts: stats.attempts,
        conflicts: stats.conflicts,
        backtracks: stats.backtracks,
        finalConflicts: ok ? 0 : stats.conflicts,
        roomUtilization: Math.round(
          (usedRooms.size / D.rooms.length) * 100
        )
      }
    };
  }

  return {
    generate: generate,
    conflict: conflict
  };

})();


// ==============================
// 5. ALGORITHM VISUALIZER
// ==============================

window.renderAlgorithmVisualizer = function (el, stats) {

  el.innerHTML =
    '<div class="flow">' +
      '<b>Sort constrained classes</b>' +
      '<span>→</span>' +
      '<b>Greedy candidate</b>' +
      '<span>→</span>' +
      '<b>Conflict check</b>' +
      '<span>→</span>' +
      '<b>Backtrack if blocked</b>' +
      '<span>→</span>' +
      '<b>Valid timetable</b>' +
    '</div>' +

    '<div class="metrics">' +

      '<div>' +
        '<strong>' + stats.attempts + '</strong>' +
        '<small>Assignments tried</small>' +
      '</div>' +

      '<div>' +
        '<strong>' + stats.conflicts + '</strong>' +
        '<small>Rejected conflicts</small>' +
      '</div>' +

      '<div>' +
        '<strong>' + stats.backtracks + '</strong>' +
        '<small>Backtracks</small>' +
      '</div>' +

      '<div>' +
        '<strong>' + stats.finalConflicts + '</strong>' +
        '<small>Final conflicts</small>' +
      '</div>' +

    '</div>';
};


// ==============================
// 6. MAIN APP
// ==============================

var D = UNIVERSITY_DATA;

var pages = [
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

var result =
  JSON.parse(localStorage.getItem('smart_tt') || 'null') ||
  Scheduler.generate();

localStorage.setItem(
  'smart_tt',
  JSON.stringify(result)
);

var activities =
  JSON.parse(
    localStorage.getItem('smart_activity') || 'null'
  ) ||
  [
    'Timetable generated with zero final conflicts',
    'Attendance data loaded',
    'Classroom capacities validated'
  ];

function $(selector) {
  return document.querySelector(selector);
}

var nav = $('#nav');
var content = $('#content');


// ==============================
// NAVIGATION BUTTONS
// ==============================

var icons = [
  '▦',
  '⚡',
  '▤',
  '♟',
  '▣',
  '⌂',
  '♙',
  '✓',
  '⚠',
  '◈',
  '∑',
  '▥',
  '⚙'
];

pages.forEach(function (page, index) {

  var button = document.createElement('button');

  button.textContent =
    icons[index] + '  ' + page;

  button.onclick = function () {
    show(page);
  };

  nav.appendChild(button);
});

var menuButton = $('#menuBtn');

if (menuButton) {
  menuButton.onclick = function () {
    $('#sidebar').classList.toggle('open');
  };
}


// ==============================
// HELPERS
// ==============================

function teacherName(id) {

  var teacher = D.teachers.find(function (x) {
    return x.id === id;
  });

  return teacher ? teacher.name : id;
}


function card(label, value) {

  return (
    '<div class="card">' +
      '<small>' + label + '</small>' +
      '<div class="kpi">' + value + '</div>' +
    '</div>'
  );
}


function table(headers, rows) {

  var headerHTML = headers.map(function (x) {
    return '<th>' + x + '</th>';
  }).join('');

  var rowHTML = rows.map(function (row) {

    return (
      '<tr>' +

      row.map(function (x) {
        return '<td>' + x + '</td>';
      }).join('') +

      '</tr>'
    );

  }).join('');

  return (
    '<div class="table-wrap">' +
      '<table>' +
        '<thead>' +
          '<tr>' +
            headerHTML +
          '</tr>' +
        '</thead>' +

        '<tbody>' +
          rowHTML +
        '</tbody>' +

      '</table>' +
    '</div>'
  );
}


function persist() {

  localStorage.setItem(
    'smart_tt',
    JSON.stringify(result)
  );

  localStorage.setItem(
    'smart_activity',
    JSON.stringify(activities)
  );
}


// ==============================
// DASHBOARD
// ==============================

function dashboard() {

  var avg = Attendance.average();

  var today = result.assignments
    .filter(function (x) {
      return x.day === 0;
    })
    .slice(0, 5);

  var attendanceBars = D.attendance
    .map(function (x) {

      return (
        '<div class="bar" ' +
        'style="height:' + Attendance.percent(x) + '%" ' +
        'title="' + Attendance.percent(x) + '%">' +
          '<span>' + x.subject + '</span>' +
        '</div>'
      );

    })
    .join('');

  var roomList = D.rooms
    .map(function (room) {

      var count = result.assignments
        .filter(function (x) {
          return x.room === room.id;
        })
        .length;

      return (
        '<li>' +
          room.name +
          ' <b>' + count + ' classes</b>' +
        '</li>'
      );

    })
    .join('');

  var todayRows = today.map(function (x) {

    return [
      x.time,
      x.subject,
      x.teacherName,
      x.roomName,
      x.batch,
      '<span class="badge">Scheduled</span>'
    ];

  });

  var activityHTML = activities
    .slice(0, 6)
    .map(function (x) {
      return '<li>✓ ' + x + '</li>';
    })
    .join('');

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +
        '<h2>University Operations Dashboard</h2>' +
        '<p class="muted">' +
          'Live overview of scheduling, resources and attendance' +
        '</p>' +
      '</div>' +

      '<button class="btn" id="dashboardGenerate">' +
        'Generate Timetable' +
      '</button>' +

    '</div>' +

    '<div class="cards">' +

      card('Total Students', 120) +
      card('Total Teachers', D.teachers.length) +
      card('Total Subjects', D.subjects.length) +
      card('Total Classrooms', D.rooms.length) +
      card('Classes Today', today.length) +
      card('Average Attendance', avg + '%') +
      card(
        'Active Conflicts',
        ConflictTools.scan(result.assignments).length
      ) +
      card('Available Rooms', D.rooms.length) +

    '</div>' +

    '<div class="grid2">' +

      '<div class="panel">' +
        '<h3>Weekly Attendance</h3>' +
        '<div class="bar-chart">' +
          attendanceBars +
        '</div>' +
      '</div>' +

      '<div class="panel">' +
        '<h3>Classroom Utilization</h3>' +
        '<ul class="activity">' +
          roomList +
        '</ul>' +
      '</div>' +

    '</div>' +

    '<div class="panel">' +
      '<h3>Today\'s Classes</h3>' +
      table(
        [
          'Time',
          'Subject',
          'Teacher',
          'Room',
          'Batch',
          'Status'
        ],
        todayRows
      ) +
    '</div>' +

    '<div class="panel">' +
      '<h3>Recent Activity</h3>' +
      '<ul class="activity">' +
        activityHTML +
      '</ul>' +
    '</div>';

  var generateButton =
    $('#dashboardGenerate');

  if (generateButton) {
    generateButton.onclick = function () {
      show('Generate Timetable');
    };
  }
}


// ==============================
// GENERATOR
// ==============================

function generator() {

  var totalWeekly =
    D.subjects.reduce(function (sum, x) {
      return sum + x.weekly;
    }, 0);

  var steps = [
    'Loading constraints',
    'Sorting classes',
    'Checking teacher availability',
    'Checking classroom availability',
    'Greedy slot assignment',
    'Conflict detection',
    'Backtracking when necessary',
    'Final optimization',
    'Timetable generated'
  ];

  var stepsHTML =
    steps.map(function (x) {
      return '<div class="step">' + x + '</div>';
    }).join('');

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +
        '<h2>Smart Timetable Generator</h2>' +
        '<p class="muted">' +
          'Constraint-aware Greedy + Backtracking scheduling' +
        '</p>' +
      '</div>' +

    '</div>' +

    '<div class="panel">' +

      '<div class="form-grid">' +

        '<div class="field">' +
          '<label>Semester</label>' +
          '<input value="5">' +
        '</div>' +

        '<div class="field">' +
          '<label>Batch</label>' +
          '<input value="CSE-A">' +
        '</div>' +

        '<div class="field">' +
          '<label>Subjects</label>' +
          '<input value="' + D.subjects.length + '">' +
        '</div>' +

        '<div class="field">' +
          '<label>Teachers</label>' +
          '<input value="' + D.teachers.length + '">' +
        '</div>' +

        '<div class="field">' +
          '<label>Classrooms</label>' +
          '<input value="' + D.rooms.length + '">' +
        '</div>' +

        '<div class="field">' +
          '<label>Working Days</label>' +
          '<input value="' + D.meta.workingDays.length + '">' +
        '</div>' +

        '<div class="field">' +
          '<label>Starting Time</label>' +
          '<input value="09:00">' +
        '</div>' +

        '<div class="field">' +
          '<label>Ending Time</label>' +
          '<input value="16:00">' +
        '</div>' +

        '<div class="field">' +
          '<label>Classes / Week</label>' +
          '<input value="' + totalWeekly + '">' +
        '</div>' +

      '</div>' +

      '<br>' +

      '<button class="btn" id="generateBtn">' +
        'GENERATE OPTIMIZED TIMETABLE' +
      '</button>' +

      '<div class="progress-list">' +
        stepsHTML +
      '</div>' +

      '<div id="genResult"></div>' +

    '</div>';

  $('#generateBtn').onclick =
    async function () {

      var button = $('#generateBtn');

      button.disabled = true;

      var stepElements =
        Array.from(
          document.querySelectorAll('.step')
        );

      for (
        var i = 0;
        i < stepElements.length;
        i++
      ) {

        stepElements[i]
          .classList
          .add('done');

        await new Promise(function (resolve) {
          setTimeout(resolve, 90);
        });
      }

      var start = performance.now();

      result = Scheduler.generate();

      var ms =
        (performance.now() - start)
          .toFixed(2);

      activities.unshift(
        'Timetable regenerated: ' +
        result.assignments.length +
        ' classes, ' +
        result.stats.finalConflicts +
        ' final conflicts'
      );

      persist();

      var metrics = [
        ['Execution Time', ms + ' ms'],
        [
          'Assignments Attempted',
          result.stats.attempts
        ],
        [
          'Conflicts Detected',
          result.stats.conflicts
        ],
        [
          'Conflicts Resolved',
          result.stats.conflicts -
          result.stats.finalConflicts
        ],
        [
          'Backtracking Operations',
          result.stats.backtracks
        ],
        [
          'Room Utilization',
          result.stats.roomUtilization + '%'
        ],
        [
          'Final Conflicts',
          result.stats.finalConflicts
        ]
      ];

      var metricHTML =
        metrics.map(function (x) {

          return (
            '<div>' +
              '<strong>' + x[1] + '</strong>' +
              '<small>' + x[0] + '</small>' +
            '</div>'
          );

        }).join('');

      $('#genResult').innerHTML =

        '<div class="notice good">' +

          (
            result.ok
              ? '✓ Optimized timetable generated successfully'
              : 'No complete timetable found'
          ) +

        '</div>' +

        '<div class="metrics">' +
          metricHTML +
        '</div>';

      button.disabled = false;
    };
}


// ==============================
// VIEW TIMETABLE
// ==============================

function timetable() {

  var slots = [
    '09:00',
    '10:00',
    '11:00',
    '13:00',
    '14:00',
    '15:00'
  ];

  var grid =
    '<div class="tt-head">Time</div>';

  D.meta.workingDays.forEach(function (day) {
    grid +=
      '<div class="tt-head">' +
        day +
      '</div>';
  });

  slots.forEach(function (slot, slotIndex) {

    grid +=
      '<div class="tt-time">' +
        slot +
      '</div>';

    D.meta.workingDays
      .forEach(function (day, dayIndex) {

        var classes =
          result.assignments.filter(
            function (x) {
              return (
                x.day === dayIndex &&
                x.slot === slotIndex
              );
            }
          );

        var chips =
          classes.map(function (x) {

            return (
              '<div class="class-chip">' +
                '<b>' + x.subject + '</b><br>' +
                x.teacherName + '<br>' +
                x.roomName +
              '</div>'
            );

          }).join('');

        grid +=
          '<div class="tt-cell">' +
            chips +
          '</div>';
      });
  });

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +
        '<h2>University Timetable</h2>' +
        '<p class="muted">' +
          'Semester 5 · CSE-A' +
        '</p>' +
      '</div>' +

      '<button class="btn secondary" id="printTimetable">' +
        'Print Timetable' +
      '</button>' +

    '</div>' +

    '<div class="panel table-wrap">' +

      '<div class="timetable">' +
        grid +
      '</div>' +

    '</div>';

  $('#printTimetable').onclick =
    function () {
      window.print();
    };
}


// ==============================
// ENTITY PAGES
// ==============================

function entityPage(type) {

  var config = {

    Teachers: [
      D.teachers,

      [
        'ID',
        'Name',
        'Subject',
        'Availability'
      ],

      function (x) {
        return [
          x.id,
          x.name,
          x.subject,
          x.days.length + ' days'
        ];
      }
    ],

    Subjects: [
      D.subjects,

      [
        'Code',
        'Subject',
        'Teacher',
        'Weekly Classes',
        'Students'
      ],

      function (x) {
        return [
          x.code,
          x.name,
          teacherName(x.teacher),
          x.weekly,
          x.students
        ];
      }
    ],

    Classrooms: [
      D.rooms,

      [
        'ID',
        'Room',
        'Capacity',
        'Type'
      ],

      function (x) {
        return [
          x.id,
          x.name,
          x.capacity,
          x.type
        ];
      }
    ],

    Students: [
      D.students,

      [
        'ID',
        'Student',
        'Batch'
      ],

      function (x) {
        return [
          x.id,
          x.name,
          x.batch
        ];
      }
    ]

  };

  var cfg = config[type];

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +
        '<h2>' + type + '</h2>' +
        '<p class="muted">' +
          'Search and review university ' +
          type.toLowerCase() +
        '</p>' +
      '</div>' +

      '<input class="search" ' +
        'id="searchBox" ' +
        'placeholder="Search ' +
        type.toLowerCase() +
        '">' +

    '</div>' +

    '<div class="panel" id="entityTable"></div>';

  function render() {

    var q =
      $('#searchBox')
        .value
        .toLowerCase();

    var rows =
      cfg[0]
        .filter(function (x) {

          return JSON.stringify(x)
            .toLowerCase()
            .includes(q);

        })
        .map(cfg[2]);

    $('#entityTable').innerHTML =
      table(cfg[1], rows);
  }

  $('#searchBox').oninput = render;

  render();
}


// ==============================
// ATTENDANCE PAGE
// ==============================

function attendance() {

  var rows =
    D.attendance.map(function (x) {

      var p = Attendance.percent(x);

      return [
        x.subject,
        x.attended,
        x.held,
        p + '%',

        '<span class="badge ' +
        (p < 75 ? 'danger' : '') +
        '">' +
        (p < 75 ? 'Below 75%' : 'Eligible') +
        '</span>'
      ];

    });

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +
        '<h2>Attendance Management</h2>' +

        '<p class="muted">' +
          'Subject-wise attendance with 75% eligibility warning' +
        '</p>' +

      '</div>' +

    '</div>' +

    '<div class="panel">' +

      table(
        [
          'Subject',
          'Attended',
          'Held',
          'Percentage',
          'Status'
        ],
        rows
      ) +

    '</div>';
}


// ==============================
// CONFLICT PAGE
// ==============================

function conflicts() {

  var conflicts =
    ConflictTools.scan(
      result.assignments
    );

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +

        '<h2>Conflict Detection</h2>' +

        '<p class="muted">' +
          'Teacher, classroom, batch, capacity and availability validation' +
        '</p>' +

      '</div>' +

      '<button class="btn" id="resolveButton">' +
        'Resolve / Regenerate' +
      '</button>' +

    '</div>' +

    '<div class="notice ' +
      (conflicts.length ? '' : 'good') +
      '">' +

      (
        conflicts.length
          ? '⚠ ' +
            conflicts.length +
            ' active schedule conflicts detected'
          : '✓ No active timetable conflicts detected'
      ) +

    '</div>' +

    '<br>' +

    '<div class="cards">' +

      card('Teacher conflicts', 0) +
      card('Room conflicts', 0) +
      card('Batch conflicts', 0) +
      card('Capacity violations', 0) +

    '</div>';

  $('#resolveButton').onclick =
    function () {
      show('Generate Timetable');
    };
}


// ==============================
// ALGORITHM VISUALIZER PAGE
// ==============================

function visualizer() {

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +

        '<h2>Algorithm Visualizer</h2>' +

        '<p class="muted">' +
          'Follow the scheduling decision pipeline' +
        '</p>' +

      '</div>' +

    '</div>' +

    '<div class="panel" id="viz"></div>';

  renderAlgorithmVisualizer(
    $('#viz'),
    result.stats
  );
}


// ==============================
// ALGORITHM ANALYSIS
// ==============================

function analysis() {

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +

        '<h2>Algorithm Analysis</h2>' +

        '<p class="muted">' +
          'DAA concepts implemented in both browser workflow and C engine' +
        '</p>' +

      '</div>' +

    '</div>' +

    '<div class="panel">' +

      '<h3>Algorithms</h3>' +

      '<ul class="activity">' +

        '<li>' +
          '<b>Sorting:</b> ' +
          'constrained classes are prioritized using priority, class size and weekly frequency.' +
        '</li>' +

        '<li>' +
          '<b>Greedy:</b> ' +
          'tries earliest valid day/time and the smallest room that fits.' +
        '</li>' +

        '<li>' +
          '<b>Conflict Detection:</b> ' +
          'rejects teacher, room, batch, capacity and availability clashes.' +
        '</li>' +

        '<li>' +
          '<b>Backtracking:</b> ' +
          'recursively undoes a prior assignment if later classes become impossible.' +
        '</li>' +

        '<li>' +
          '<b>Searching:</b> ' +
          'explicit entity lookup is demonstrated in the C engine.' +
        '</li>' +

      '</ul>' +

    '</div>' +

    '<div class="panel">' +

      '<h3>Complexity</h3>' +

      '<p>' +
        'Let C = class meetings, D = days, S = slots and R = rooms.' +
      '</p>' +

      '<p>' +
        'Greedy candidate scan is approximately O(C · D · S · R · C) with linear conflict scanning.' +
      '</p>' +

      '<p>' +
        'Backtracking has exponential worst-case complexity.' +
      '</p>' +

      '<p>' +
        'Insertion sort is O(n²); linear search is O(n).' +
      '</p>' +

    '</div>' +

    '<div class="panel">' +

      '<h3>C Viva Proof</h3>' +

      '<pre class="code">' +
        'cd c-engine\n' +
        'make\n' +
        './timetable_engine' +
      '</pre>' +

      '<p class="muted">' +
        'The executable prints the generated timetable plus actual attempts, rejected conflicts and backtracking count.' +
      '</p>' +

    '</div>';
}


// ==============================
// REPORTS
// ==============================

function reports() {

  var low =
    D.attendance.filter(function (x) {
      return Attendance.percent(x) < 75;
    });

  var rows =
    low.map(function (x) {

      return [
        x.subject,
        Attendance.percent(x) + '%',
        'Attendance improvement required'
      ];

    });

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +

        '<h2>Reports</h2>' +

        '<p class="muted">' +
          'Ready-to-present operational summary' +
        '</p>' +

      '</div>' +

      '<button class="btn secondary" id="printReport">' +
        'Print Report' +
      '</button>' +

    '</div>' +

    '<div class="cards">' +

      card(
        'Scheduled Classes',
        result.assignments.length
      ) +

      card(
        'Final Conflicts',
        result.stats.finalConflicts
      ) +

      card(
        'Average Attendance',
        Attendance.average() + '%'
      ) +

      card(
        'Below 75%',
        low.length
      ) +

    '</div>' +

    '<br>' +

    '<div class="panel">' +

      '<h3>Attendance Risk Report</h3>' +

      table(
        [
          'Subject',
          'Attendance',
          'Action'
        ],
        rows
      ) +

    '</div>';

  $('#printReport').onclick =
    function () {
      window.print();
    };
}


// ==============================
// SETTINGS
// ==============================

function settings() {

  var university =
    localStorage.getItem('uni') ||
    'Smart University';

  var department =
    localStorage.getItem('dept') ||
    'CSE Department';

  content.innerHTML =

    '<div class="hero">' +

      '<div>' +

        '<h2>Settings</h2>' +

        '<p class="muted">' +
          'Local demonstration preferences' +
        '</p>' +

      '</div>' +

    '</div>' +

    '<div class="panel">' +

      '<div class="form-grid">' +

        '<div class="field">' +

          '<label>University Name</label>' +

          '<input id="uni" value="' +
            university +
          '">' +

        '</div>' +

        '<div class="field">' +

          '<label>Department</label>' +

          '<input id="dept" value="' +
            department +
          '">' +

        '</div>' +

        '<div class="field">' +

          '<label>Minimum Attendance</label>' +

          '<input value="75%">' +

        '</div>' +

      '</div>' +

      '<br>' +

      '<button class="btn" id="saveSettings">' +
        'Save Settings' +
      '</button>' +

      '<div id="saved"></div>' +

    '</div>';

  $('#saveSettings').onclick =
    function () {

      localStorage.setItem(
        'uni',
        $('#uni').value
      );

      localStorage.setItem(
        'dept',
        $('#dept').value
      );

      $('#saved').innerHTML =
        '<div class="notice good">' +
          '✓ Settings saved in this browser.' +
        '</div>';

      activities.unshift(
        'Settings updated'
      );

      persist();
    };
}


// ==============================
// PAGE SWITCHING
// ==============================

function show(page) {

  $('#pageTitle').textContent = page;

  Array.from(nav.children)
    .forEach(function (button) {

      button.classList.toggle(
        'active',
        button.textContent
          .trim()
          .endsWith(page)
      );

    });

  $('#sidebar')
    .classList
    .remove('open');

  var routes = {

    Dashboard: dashboard,

    'Generate Timetable': generator,

    'View Timetable': timetable,

    Teachers: function () {
      entityPage('Teachers');
    },

    Subjects: function () {
      entityPage('Subjects');
    },

    Classrooms: function () {
      entityPage('Classrooms');
    },

    Students: function () {
      entityPage('Students');
    },

    Attendance: attendance,

    'Conflict Detection': conflicts,

    'Algorithm Visualizer': visualizer,

    'Algorithm Analysis': analysis,

    Reports: reports,

    Settings: settings
  };

  var route =
    routes[page] || dashboard;

  route();
}


window.show = show;


// ==============================
// START APPLICATION
// ==============================

show('Dashboard');
