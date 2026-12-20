// ==========================================================================
// Finance 4P Dashboard — Demo račun podjetja (Kavarna & Bistro Lipa d.o.o.)
// Deluje lokalno v brskalniku brez poseganja v produkcijsko bazo Supabase.
// ==========================================================================

(function () {
  const DEMO_EMAIL = "demo@finance4p.si";
  const DEMO_PASSWORD = "Demo4P!2026";
  const DEMO_USER_ID = "demo-employer-lipa-2026";
  const DEMO_SESSION_KEY = "4p_demo_session_active";
  const DEMO_COMPANY_NAME = "Kavarna & Bistro Lipa d.o.o.";
  const DEMO_CONNECT_CODE = "LP4P7";

  window.DEMO_ACCOUNT_CONFIG = {
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    companyName: DEMO_COMPANY_NAME,
    userId: DEMO_USER_ID,
  };

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function fmtDate(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function shiftMinutes(start, end) {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let mins = eh * 60 + em - (sh * 60 + sm);
    if (mins <= 0) mins += 24 * 60;
    return Math.round((mins / 60) * 10) / 10;
  }

  function isDemoCredentials(email, password) {
    return (
      String(email || "").trim().toLowerCase() === DEMO_EMAIL &&
      String(password || "") === DEMO_PASSWORD
    );
  }

  function isDemoUser(user = null) {
    const target = user || (typeof state !== "undefined" ? state.currentUser : null);
    return Boolean(target && (target.id === DEMO_USER_ID || target.isDemo === true));
  }

  function getDemoSession() {
    if (localStorage.getItem(DEMO_SESSION_KEY) !== "true") return null;
    return {
      user: {
        id: DEMO_USER_ID,
        email: DEMO_EMAIL,
        isDemo: true,
        user_metadata: {
          company_name: DEMO_COMPANY_NAME,
          full_name: "Demo Uporabnik",
        },
      },
      access_token: "demo-local-token",
    };
  }

  function activateDemoSession() {
    localStorage.setItem(DEMO_SESSION_KEY, "true");
    return getDemoSession();
  }

  function clearDemoSession() {
    localStorage.removeItem(DEMO_SESSION_KEY);
  }

  function buildDemoPayload() {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const todayDate = now.getDate();
    const todayStr = fmtDate(now);

    const prevMonthDate = new Date(curYear, curMonth - 1, 1);
    const prevYear = prevMonthDate.getFullYear();
    const prevMonth = prevMonthDate.getMonth();
    const daysInCurMonth = new Date(curYear, curMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(prevYear, prevMonth + 1, 0).getDate();

    const joinedIso = new Date(curYear, curMonth - 4, 3).toISOString();

    // 4 sektorji podjetja
    const sectors = [
      {
        id: "demo-sec-strezba",
        name: "Strežba",
        color: "#56829d",
        code: "STR01",
        notes: "Glavna dvorana in terasa",
      },
      {
        id: "demo-sec-kuhinja",
        name: "Kuhinja",
        color: "#d97706",
        code: "KUH02",
        notes: "Topla in hladna kuhinja",
      },
      {
        id: "demo-sec-sank",
        name: "Šank",
        color: "#10b981",
        code: "SNK03",
        notes: "Priprava kavnih in drugih napitkov",
      },
      {
        id: "demo-sec-dostava",
        name: "Dostava & Catering",
        color: "#8b5cf6",
        code: "DOS04",
        notes: "Poslovni zajtrki in dostava na lokacijo",
      },
    ];

    const sectorById = Object.fromEntries(sectors.map((s) => [s.id, s]));

    // 7 zaposlenih z različnimi vlogami, statusi in načini plačila
    const employeesDef = [
      {
        id: "demo-emp-1",
        name: "Maja Kovač",
        status: "Zaposlen",
        workType: "Polni čas (40h/teden)",
        jobTitle: "Vodja izmene",
        sectors: [
          { sectorId: "demo-sec-strezba", type: "fixed", hourlyRate: 0, netSalary: 1750, travelPerDay: 4.5 },
          { sectorId: "demo-sec-sank", type: "hourly", hourlyRate: 12.5, netSalary: 0, travelPerDay: 0 },
        ],
        pattern: {
          days: [1, 2, 3, 4, 5],
          start: "07:00",
          end: "15:00",
          note: "Dopoldanska izmena · vodja",
        },
        bonusShifts: [{ offset: 2, sectorId: "demo-sec-sank", start: "15:00", end: "19:00", note: "Podpora na šanku" }],
      },
      {
        id: "demo-emp-2",
        name: "Luka Novak",
        status: "Zaposlen",
        workType: "Polni čas (40h/teden)",
        jobTitle: "Glavni kuhar",
        sectors: [
          { sectorId: "demo-sec-kuhinja", type: "hourly", hourlyRate: 14.0, netSalary: 0, travelPerDay: 5.0 },
        ],
        pattern: {
          days: [1, 2, 3, 4, 5],
          start: "08:00",
          end: "16:00",
          note: "Dnevne malice in kosila",
        },
        bonusShifts: [{ offset: 0, sectorId: "demo-sec-kuhinja", start: "16:00", end: "18:00", note: "Priprava menija" }],
      },
      {
        id: "demo-emp-3",
        name: "Nina Horvat",
        status: "Študent",
        workType: "Študentsko delo",
        jobTitle: "Natakarica",
        sectors: [
          { sectorId: "demo-sec-strezba", type: "hourly", hourlyRate: 10.5, netSalary: 0, travelPerDay: 3.2 },
        ],
        pattern: {
          days: [2, 4, 5, 6],
          start: "14:00",
          end: "22:00",
          note: "Popoldanska strežba",
        },
      },
      {
        id: "demo-emp-4",
        name: "Žan Krajnc",
        status: "Študent",
        workType: "Študentsko delo",
        jobTitle: "Barista",
        sectors: [
          { sectorId: "demo-sec-sank", type: "hourly", hourlyRate: 10.8, netSalary: 0, travelPerDay: 2.8 },
          { sectorId: "demo-sec-strezba", type: "hourly", hourlyRate: 10.5, netSalary: 0, travelPerDay: 0 },
        ],
        pattern: {
          days: [1, 3, 5, 0],
          start: "08:00",
          end: "16:00",
          note: "Kavarna · priprava kave",
        },
      },
      {
        id: "demo-emp-5",
        name: "Ana Vidmar",
        status: "Zaposlen",
        workType: "Polni čas (40h/teden)",
        jobTitle: "Kuharica",
        sectors: [
          { sectorId: "demo-sec-kuhinja", type: "hourly", hourlyRate: 12.5, netSalary: 0, travelPerDay: 4.0 },
        ],
        pattern: {
          days: [3, 4, 5, 6, 0],
          start: "12:00",
          end: "20:00",
          note: "Popoldanska kuhinja",
        },
      },
      {
        id: "demo-emp-6",
        name: "Marko Zupančič",
        status: "Pogodbenik",
        workType: "Projektno / po naročilu",
        jobTitle: "Koordinator dostave",
        sectors: [
          { sectorId: "demo-sec-dostava", type: "project", hourlyRate: 13.0, netSalary: 0, travelPerDay: 9.5 },
        ],
        pattern: {
          days: [1, 3, 5],
          start: "09:00",
          end: "15:00",
          note: "Poslovna dostava in catering",
        },
      },
      {
        id: "demo-emp-7",
        name: "Sara Kos",
        status: "Zaposlen",
        workType: "Polni čas (40h/teden)",
        jobTitle: "Strežba & catering",
        sectors: [
          { sectorId: "demo-sec-strezba", type: "hourly", hourlyRate: 11.5, netSalary: 0, travelPerDay: 4.2 },
          { sectorId: "demo-sec-dostava", type: "hourly", hourlyRate: 12.0, netSalary: 0, travelPerDay: 0 },
        ],
        pattern: {
          days: [1, 2, 3, 4, 5],
          start: "10:00",
          end: "18:00",
          note: "Redna izmena · terasa in eventi",
        },
      },
    ];

    // Odsotnosti (1 dopust + 1 kratka bolniška)
    const vacStart = new Date(curYear, curMonth, Math.min(daysInCurMonth - 2, Math.max(10, todayDate + 1)));
    const vacEnd = new Date(vacStart.getFullYear(), vacStart.getMonth(), Math.min(daysInCurMonth, vacStart.getDate() + 2));

    const sickStart = new Date(curYear, curMonth, Math.max(2, todayDate - 5));
    const sickEnd = new Date(sickStart.getFullYear(), sickStart.getMonth(), Math.min(daysInCurMonth, sickStart.getDate() + 1));

    const absences = [
      {
        id: "demo-abs-1",
        userId: "demo-emp-7",
        userName: "Sara Kos",
        type: "vacation",
        startDate: fmtDate(vacStart),
        endDate: fmtDate(vacEnd),
        hoursPerDay: 8,
        payRatePercent: 100,
        note: "Odobren letni dopust",
        createdAt: joinedIso,
      },
      {
        id: "demo-abs-2",
        userId: "demo-emp-2",
        userName: "Luka Novak",
        type: "sick_leave",
        startDate: fmtDate(sickStart),
        endDate: fmtDate(sickEnd),
        hoursPerDay: 8,
        payRatePercent: 80,
        note: "Bolniški stalež (potrdilo prejeto)",
        createdAt: joinedIso,
      },
    ];

    function isEmployeeAbsent(empId, dateStr) {
      return absences.some(
        (ab) => ab.userId === empId && dateStr >= ab.startDate && dateStr <= ab.endDate
      );
    }

    // Zgradimo jobs, approvedRequests, incomeSources, connections in customStatuses
    const jobs = sectors.map((s) => ({ id: s.id, title: s.name, sectorId: s.id }));
    const approvedRequests = [];
    const incomeSources = [];
    const employerConnections = [];
    const employeeCustomStatuses = {};
    const employeeWorkTypes = {};

    employeesDef.forEach((emp) => {
      employeeCustomStatuses[emp.id] = emp.status;
      employeeWorkTypes[emp.id] = emp.workType;
      employerConnections.push({
        user_id: emp.id,
        employer_id: DEMO_USER_ID,
        user_name: emp.name,
        status: "approved",
        updated_at: joinedIso,
      });

      emp.sectors.forEach((secCfg, idx) => {
        const sec = sectorById[secCfg.sectorId];
        approvedRequests.push({
          id: `demo-req-${emp.id}-${idx}`,
          user_id: emp.id,
          user_name: emp.name,
          workplace_id: sec.id,
          status: "approved",
          is_active: true,
          salary_type: secCfg.type,
          hourly_rate: secCfg.hourlyRate,
          created_at: joinedIso,
          updated_at: joinedIso,
          workplaces: {
            id: sec.id,
            name: sec.name,
            sector_name: sec.name,
            sector_color: sec.color,
            join_code: sec.code,
          },
        });

        incomeSources.push({
          id: `demo-src-${emp.id}-${idx}`,
          user_id: emp.id,
          workplace_id: sec.id,
          name: emp.jobTitle,
          type: secCfg.type,
          hourly_rate: secCfg.hourlyRate,
          net_salary: secCfg.netSalary,
          created_at: joinedIso,
          updated_at: joinedIso,
        });
      });
    });

    // 1 čakajoča zahteva za pridružitev (da je viden potek odobritev)
    const pendingRequests = [
      {
        id: "demo-pending-1",
        user_id: "demo-emp-pending",
        user_name: "Tilen Potočnik",
        workplace_id: "demo-sec-sank",
        status: "pending",
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString(),
        workplaces: {
          id: "demo-sec-sank",
          name: "Šank",
          sector_name: "Šank",
          sector_color: "#10b981",
          join_code: "SNK03",
        },
      },
    ];

    // Generiraj dejanske delovne ure (prejšnji mesec = plačano, tekoči mesec do danes = odprto / mešano)
    const workLogs = [];
    let logSeq = 1;

    function addMonthLogs(y, m, maxDay, isPaidDefault) {
      for (let d = 1; d <= maxDay; d++) {
        const dt = new Date(y, m, d);
        const dow = dt.getDay();
        const dateStr = fmtDate(dt);

        employeesDef.forEach((emp, eIdx) => {
          if (!emp.pattern.days.includes(dow)) return;
          if (isEmployeeAbsent(emp.id, dateStr)) return;

          // Uporabi glavni sektor (ali sekundarni vsak 3. delovni dan, če ima več sektorjev)
          const secIdx = emp.sectors.length > 1 && (d + eIdx) % 4 === 0 ? 1 : 0;
          const secCfg = emp.sectors[secIdx];
          const primaryCfg = emp.sectors[0];
          const hours = shiftMinutes(emp.pattern.start, emp.pattern.end);
          const travel = primaryCfg.travelPerDay || 0;
          const earnings =
            secCfg.type === "fixed"
              ? travel
              : Math.round((hours * secCfg.hourlyRate + travel) * 100) / 100;

          workLogs.push({
            id: `demo-log-${logSeq++}`,
            user_id: emp.id,
            employee_name: emp.name,
            workplace_id: secCfg.sectorId,
            source_id: `demo-src-${emp.id}-${secIdx}`,
            date: dateStr,
            start_time: emp.pattern.start,
            end_time: emp.pattern.end,
            hours,
            travel_expenses: travel,
            earnings,
            note: emp.pattern.note,
            is_paid: isPaidDefault,
            is_manual: false,
            created_at: `${dateStr}T${emp.pattern.end}:00`,
          });
        });
      }
    }

    addMonthLogs(prevYear, prevMonth, daysInPrevMonth, true);
    addMonthLogs(curYear, curMonth, todayDate, false);

    // Dodatni realistični večerni/praznični zapis za bogatejši izvoz
    const eveningDate = new Date(curYear, curMonth, Math.max(1, todayDate - 2));
    const eveningDateStr = fmtDate(eveningDate);
    workLogs.push({
      id: `demo-log-${logSeq++}`,
      user_id: "demo-emp-2",
      employee_name: "Luka Novak",
      workplace_id: "demo-sec-kuhinja",
      source_id: "demo-src-demo-emp-2-0",
      date: eveningDateStr,
      start_time: "18:00",
      end_time: "23:30",
      hours: 5.5,
      travel_expenses: 0,
      earnings: 77.0,
      note: "Večerna pogostitev (zaključena družba)",
      is_paid: false,
      is_manual: false,
      created_at: `${eveningDateStr}T23:30:00`,
    });

    // Generiraj urnik izmen za celoten tekoči mesec + 10 dni naslednjega meseca
    const scheduleShifts = [];
    let shiftSeq = 1;
    const rangeStart = new Date(curYear, curMonth, 1);
    const rangeEnd = new Date(curYear, curMonth, daysInCurMonth + 10);

    for (let cur = new Date(rangeStart); cur <= rangeEnd; cur.setDate(cur.getDate() + 1)) {
      const dow = cur.getDay();
      const dateStr = fmtDate(cur);

      employeesDef.forEach((emp, eIdx) => {
        if (!emp.pattern.days.includes(dow)) return;
        if (isEmployeeAbsent(emp.id, dateStr)) return;

        const secIdx = emp.sectors.length > 1 && (cur.getDate() + eIdx) % 4 === 0 ? 1 : 0;
        const secCfg = emp.sectors[secIdx];
        const sec = sectorById[secCfg.sectorId];
        const hours = shiftMinutes(emp.pattern.start, emp.pattern.end);

        scheduleShifts.push({
          id: `demo-shift-${shiftSeq++}`,
          userId: emp.id,
          userName: emp.name,
          sectorId: sec.id,
          sectorName: sec.name,
          color: sec.color,
          date: dateStr,
          startTime: emp.pattern.start,
          endTime: emp.pattern.end,
          hours,
          note:
            dateStr === todayStr && emp.id === "demo-emp-1"
              ? "Preveri zalogo kave pred odprtjem\n- [x] Pregled blagajne\n- [ ] Priprava terase"
              : emp.pattern.note,
        });
      });
    }

    // 3 odprte izmene (1 zasedena, 2 s prostimi mesti)
    const os1Date = fmtDate(new Date(curYear, curMonth, Math.min(daysInCurMonth, todayDate + 1)));
    const os2Date = fmtDate(new Date(curYear, curMonth, Math.min(daysInCurMonth, todayDate + 3)));
    const os3Date = fmtDate(new Date(curYear, curMonth, Math.min(daysInCurMonth, todayDate + 5)));

    const openShifts = [
      {
        id: "demo-open-1",
        sectorId: "demo-sec-strezba",
        workplaceId: "demo-sec-strezba",
        sectorName: "Strežba",
        color: "#56829d",
        date: os1Date,
        startTime: "16:00",
        endTime: "22:00",
        hours: 6,
        requiredSpots: 2,
        note: "Dodatna pomoč za večerni dogodek",
        signups: [
          { id: "demo-su-1", userId: "demo-emp-3", userName: "Nina Horvat" },
        ],
        declines: [],
      },
      {
        id: "demo-open-2",
        sectorId: "demo-sec-dostava",
        workplaceId: "demo-sec-dostava",
        sectorName: "Dostava & Catering",
        color: "#8b5cf6",
        date: os2Date,
        startTime: "07:30",
        endTime: "12:30",
        hours: 5,
        requiredSpots: 2,
        note: "Poslovni zajtrk za 60 oseb (Center)",
        signups: [
          { id: "demo-su-2", userId: "demo-emp-6", userName: "Marko Zupančič" },
          { id: "demo-su-3", userId: "demo-emp-7", userName: "Sara Kos" },
        ],
        declines: [],
      },
      {
        id: "demo-open-3",
        sectorId: "demo-sec-sank",
        workplaceId: "demo-sec-sank",
        sectorName: "Šank",
        color: "#10b981",
        date: os3Date,
        startTime: "14:00",
        endTime: "20:00",
        hours: 6,
        requiredSpots: 1,
        note: "Nadomeščanje ob sobotni konici",
        signups: [],
        declines: [],
      },
    ];

    // Naloge in redne predloge
    const tasks = [
      {
        id: "demo-task-1",
        title: "Naročilo kave in mleka za prihodnji teden",
        description: "Preveri zalogo v skladišču in pošlji naročilo dobavitelju do 14:00.",
        worker_id: "demo-emp-1",
        worker_name: "Maja Kovač",
        location: "Šank",
        due_date: todayStr,
        due_time: "14:00",
        is_recurring: false,
        is_completed: false,
        completed: false,
        created_at: joinedIso,
      },
      {
        id: "demo-task-2",
        title: "Tedenska inventura hladilnice",
        description: "Popiši meso, mlečne izdelke in svežo zelenjavo ter označi roke uporabe.",
        worker_id: "demo-emp-2",
        worker_name: "Luka Novak",
        location: "Kuhinja",
        due_date: os1Date,
        due_time: "15:30",
        is_recurring: false,
        is_completed: false,
        completed: false,
        created_at: joinedIso,
      },
      {
        id: "demo-task-3",
        title: "Priprava ponudbe za poslovni zajtrk",
        description: "Pripravi škatle s croissanti, sendviči in termovkami za 60 udeležencev.",
        worker_id: "demo-emp-6",
        worker_name: "Marko Zupančič",
        location: "Dostava & Catering",
        due_date: os2Date,
        due_time: "09:00",
        is_recurring: false,
        is_completed: false,
        completed: false,
        created_at: joinedIso,
      },
      {
        id: "demo-task-4",
        title: "Čiščenje kavnega aparata",
        description: "Zvečer izvedi povratno izpiranje in čiščenje šob.",
        worker_id: "demo-emp-4",
        worker_name: "Žan Krajnc",
        location: "Šank",
        due_date: fmtDate(new Date(curYear, curMonth, Math.max(1, todayDate - 1))),
        due_time: "21:30",
        is_recurring: false,
        is_completed: true,
        completed: true,
        created_at: joinedIso,
      },
      {
        id: "demo-task-5",
        title: "Odpiranje lokala in priprava terase",
        description: "Redna jutranja zadolžitev pred začetkom izmene.",
        worker_id: "",
        worker_name: "",
        location: "Strežba",
        is_recurring: true,
        is_completed: false,
        completed: false,
        created_at: joinedIso,
      },
      {
        id: "demo-task-6",
        title: "Zaključni obračun blagajne",
        description: "Preštej gotovino, izpiši X/Z poročilo in shrani dnevni izkupiček.",
        worker_id: "",
        worker_name: "",
        location: "Šank",
        is_recurring: true,
        is_completed: false,
        completed: false,
        created_at: joinedIso,
      },
      {
        id: "demo-task-7",
        title: "Preverjanje temperatur hladilnikov (HACCP)",
        description: "Zapiši temperature v evidenčni list ob začetku in koncu dneva.",
        worker_id: "",
        worker_name: "",
        location: "Kuhinja",
        is_recurring: true,
        is_completed: false,
        completed: false,
        created_at: joinedIso,
      },
    ];

    const shiftPresets = [
      { id: "demo-p1", startTime: "07:00", endTime: "15:00", label: "Jutranja", days: null },
      { id: "demo-p2", startTime: "08:00", endTime: "16:00", label: "Dopoldanska", days: null },
      { id: "demo-p3", startTime: "14:00", endTime: "22:00", label: "Popoldanska", days: null },
      { id: "demo-p4", startTime: "08:00", endTime: "16:00", label: "Delovni teden", days: [1, 2, 3, 4, 5] },
    ];

    return {
      companyName: DEMO_COMPANY_NAME,
      connectCode: DEMO_CONNECT_CODE,
      sectors,
      jobs,
      employeesDef,
      approvedRequests,
      pendingRequests,
      incomeSources,
      employerConnections,
      employeeCustomStatuses,
      employeeWorkTypes,
      workLogs,
      scheduleShifts,
      openShifts,
      absences,
      tasks,
      shiftPresets,
    };
  }

  function loadDemoDataIntoState() {
    if (typeof state === "undefined") return;
    const data = buildDemoPayload();

    state.companyName = data.companyName;
    state.employerConnectCode = data.connectCode;
    state.sectors = data.sectors;
    state.jobs = data.jobs;
    state.approvedRequests = data.approvedRequests;
    state.pendingRequests = data.pendingRequests;
    state.pendingInvitations = [];
    state.employerConnections = data.employerConnections;
    state.connectionsByUserId = new Map(data.employerConnections.map((c) => [c.user_id, c]));
    state.userProfiles = new Map();
    data.employeesDef.forEach((emp) => state.userProfiles.set(emp.id, emp.name));
    state.manualEmployees = [];
    state.manualWorkLogs = [];
    state.incomeSources = data.incomeSources;
    state.workLogs = data.workLogs;
    state.employeeCustomStatuses = data.employeeCustomStatuses;
    state.employeeWorkTypes = data.employeeWorkTypes;

    // Ohrani morebitne uporabnikove demo spremembe v tej seji, sicer naloži sveže demo podatke
    const savedShifts = localStorage.getItem(getUserStorageKey("schedule_shifts"));
    state.scheduleShifts = savedShifts ? JSON.parse(savedShifts) : data.scheduleShifts;
    if (!savedShifts) {
      localStorage.setItem(getUserStorageKey("schedule_shifts"), JSON.stringify(state.scheduleShifts));
    }

    const savedOpenShifts = localStorage.getItem(getUserStorageKey("open_shifts"));
    state.openShifts = savedOpenShifts ? JSON.parse(savedOpenShifts) : data.openShifts;
    if (!savedOpenShifts) {
      localStorage.setItem(getUserStorageKey("open_shifts"), JSON.stringify(state.openShifts));
    }

    const savedAbsences = localStorage.getItem(getUserStorageKey("employee_absences"));
    state.absences = savedAbsences ? JSON.parse(savedAbsences) : data.absences;
    if (!savedAbsences) {
      localStorage.setItem(getUserStorageKey("employee_absences"), JSON.stringify(state.absences));
    }

    const savedTasks = localStorage.getItem(getUserStorageKey("employer_tasks"));
    state.tasks = savedTasks ? JSON.parse(savedTasks) : data.tasks;
    if (!savedTasks) {
      localStorage.setItem(getUserStorageKey("employer_tasks"), JSON.stringify(state.tasks));
    }

    state.shiftPresets = data.shiftPresets;
    state.supabaseConnected = true;

    if (typeof syncEmployeesAndLogs === "function") {
      syncEmployeesAndLogs(data.approvedRequests, data.incomeSources, data.workLogs);
    }

    // Posodobi oznako podjetja in kode v stranski vrstici
    const sidebarCompany = document.querySelector("#sidebarCompany");
    const sidebarCode = document.querySelector("#sidebarCompanyCode");
    if (sidebarCompany) sidebarCompany.textContent = state.companyName;
    if (sidebarCode) sidebarCode.textContent = state.employerConnectCode;

    if (typeof renderAll === "function") {
      renderAll();
    }
  }

  window.isDemoCredentials = isDemoCredentials;
  window.isDemoUser = isDemoUser;
  window.getDemoSession = getDemoSession;
  window.activateDemoSession = activateDemoSession;
  window.clearDemoSession = clearDemoSession;
  window.loadDemoDataIntoState = loadDemoDataIntoState;
})();
