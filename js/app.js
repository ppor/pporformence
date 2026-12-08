const MODULES = [
  {
    id: "potensi-hp",
    cat: "drive",
    catLabel: "POTENSI HP",
    title: "Potensi HP",
    sub: "Estimasi HP & DK dari silinder, basic 2V/4V, CC, RPM, porting, klep, kompresi, & TB",
    desc: "Simulasi potensi tenaga mesin berdasarkan jumlah silinder, basic 2V atau 4V, kapasitas CC, RPM puncak, pilihan porting, ukuran klep, rasio kompresi, dan diameter throttle body.",
    fields: [
      {
        id: "cylCount",
        label: "Jumlah Silinder",
        type: "select",
        value: "1",
        options: [
          { value: "1", label: "1 Silinder" },
          { value: "2", label: "2 Silinder" },
          { value: "3", label: "3 Silinder" },
          { value: "4", label: "4 Silinder" }
        ]
      },
      {
        id: "basicValve",
        label: "Basic Mesin (2V atau 4V)",
        type: "select",
        value: "2v",
        options: [
          { value: "2v", label: "2V (2 Klep per Silinder)" },
          { value: "4v", label: "4V (4 Klep per Silinder)" }
        ]
      },
      { id: "cc", label: "Kapasitas Total Mesin (cc)", placeholder: "147.5", step: "0.1" },
      { id: "rpm", label: "Target Puncak RPM", placeholder: "13000", step: "100" },
      {
        id: "portingOpt",
        label: "Porting & Polishing",
        type: "select",
        value: "no",
        options: [
          { value: "no", label: "Tidak Porting" },
          { value: "yes", label: "Porting & Polishing" }
        ]
      },
      { id: "camLift", label: "Angka Lift / Durasi Cam (misal 8.5)", placeholder: "8.7", step: "0.1" },
      { id: "valveMm", label: "Angka Diameter Klep IN (mm)", placeholder: "21", step: "0.1" },
      { id: "compRatio", label: "Angka Rasio Kompresi (misal 10.5)", placeholder: "12.7", step: "0.1" },
      { id: "tbMm", label: "Angka Diameter Throttle Body / TB (mm)", placeholder: "32", step: "0.5" }
    ],
    calc: (v) => {
      const cyl = Math.max(1, Math.round(v.cylCount));
      const is4v = v.basicValve === "4v";

      const baseIndex = is4v ? 10.2 : 9.6;
      const baseValveRef = is4v ? 20.0 : 23.0;

      const cylFactor = cyl === 1 ? 1.0 : cyl === 2 ? 1.02 : cyl === 3 ? 1.03 : 1.04;
      const portingFactor = v.portingOpt === "yes" ? 1.04 : 1.0;
      const valveFactor = Math.max(0.92, Math.min(1.08, 1 + (v.valveMm - baseValveRef) * 0.008));
      const compFactor = Math.max(0.94, Math.min(1.1, 1 + (v.compRatio - 9.5) * 0.012));
      const tbFactor = Math.max(0.94, Math.min(1.08, 1 + (v.tbMm - 24) * 0.006));
      const camFactor = Math.max(0.94, Math.min(1.08, 1 + (v.camLift - 8.0) * 0.01));

      const effectiveIndex =
        baseIndex * cylFactor * portingFactor * valveFactor * compFactor * tbFactor * camFactor;

      const scaleDivisor = 1094808;
      const hp = (v.cc * v.rpm * effectiveIndex) / scaleDivisor;
      const dk = hp * 1.01387;

      return {
        main: `~${hp.toFixed(1)} HP (${dk.toFixed(1)} DK)`,
        detail: "",
        copy: `PPORFORMANCE Potensi HP: ~${hp.toFixed(1)} HP (${dk.toFixed(1)} DK)`
      };
    }
  },
  {
    id: "cc",
    cat: "blok",
    catLabel: "BLOK",
    title: "Volume Kapasitas Mesin",
    sub: "Hitung CC murni dari bore, stroke, & silinder",
    desc: "Hitung volume ruang silinder per blok dan total kapasitas mesin (cc).",
    fields: [
      { id: "bore", label: "Bore / Diameter Piston (mm)", placeholder: "53.5", step: "0.01" },
      { id: "stroke", label: "Stroke / Langkah Piston (mm)", placeholder: "55.2", step: "0.01" },
      { id: "cyl", label: "Jumlah Silinder", placeholder: "1", step: "1" }
    ],
    calc: (v) => {
      const perCyl = ((Math.PI / 4) * v.bore * v.bore * v.stroke) / 1000;
      const total = perCyl * v.cyl;
      return {
        main: `${total.toFixed(2)} cc`,
        detail: `Per silinder: ${perCyl.toFixed(2)} cc • Bore ${v.bore} mm × Stroke ${v.stroke} mm (${v.cyl} silinder).`,
        copy: `Volume Mesin: ${total.toFixed(2)} cc (${v.bore} x ${v.stroke} mm)`
      };
    }
  },
  {
    id: "noken-as",
    cat: "head",
    catLabel: "CAMSHAFT",
    title: "Noken As / Camshaft",
    sub: "Durasi buka-tutup klep, overlap, & LSA",
    desc: "Hitung durasi intake, durasi exhaust, overlap, dan Lobe Separation Angle (LSA) noken as.",
    fields: [
      { id: "io", label: "Intake Open (BTDC °)", placeholder: "25", step: "0.5" },
      { id: "ic", label: "Intake Close (ABDC °)", placeholder: "55", step: "0.5" },
      { id: "eo", label: "Exhaust Open (BBDC °)", placeholder: "55", step: "0.5" },
      { id: "ec", label: "Exhaust Close (ATDC °)", placeholder: "25", step: "0.5" }
    ],
    calc: (v) => {
      const durIn = v.io + 180 + v.ic;
      const durEx = v.eo + 180 + v.ec;
      const overlap = v.io + v.ec;
      const inCenter = durIn / 2 - v.io;
      const exCenter = durEx / 2 - v.ec;
      const lsa = (inCenter + exCenter) / 2;
      return {
        main: `IN ${durIn.toFixed(1)}° / EX ${durEx.toFixed(1)}°`,
        detail: `Overlap: ${overlap.toFixed(1)}° • Perkiraan LSA: ${lsa.toFixed(1)}° (LC IN ${inCenter.toFixed(1)}°, LC EX ${exCenter.toFixed(1)}°).`,
        copy: `Noken As: IN ${durIn.toFixed(1)}° / EX ${durEx.toFixed(1)}° | Overlap ${overlap.toFixed(1)}° | LSA ${lsa.toFixed(1)}°`
      };
    }
  },
  {
    id: "porting",
    cat: "head",
    catLabel: "PORTING",
    title: "Porting Polish",
    sub: "Luas penampang port vs payung klep",
    desc: "Hitung luas penampang lubang intake/exhaust (mm²) dan persentase terhadap diameter klep.",
    fields: [
      { id: "portD", label: "Diameter Lubang Porting (mm)", placeholder: "24", step: "0.1" },
      { id: "valveD", label: "Diameter Payung Klep (mm)", placeholder: "28", step: "0.1" }
    ],
    calc: (v) => {
      const portArea = (Math.PI / 4) * v.portD * v.portD;
      const valveArea = (Math.PI / 4) * v.valveD * v.valveD;
      const ratioPct = (v.portD / v.valveD) * 100;
      return {
        main: `${portArea.toFixed(1)} mm²`,
        detail: `Diameter port ${ratioPct.toFixed(1)}% dari diameter klep (acuan umum 80%–88% untuk intake). Luas klep: ${valveArea.toFixed(1)} mm².`,
        copy: `Porting: Port ${v.portD} mm (${portArea.toFixed(1)} mm²) = ${ratioPct.toFixed(1)}% klep ${v.valveD} mm`
      };
    }
  },
  {
    id: "klep",
    cat: "head",
    catLabel: "VALVE",
    title: "Klep IN & EX",
    sub: "Rekomendasi diameter klep 2V / 4V dari bore",
    desc: "Estimasi diameter klep intake & exhaust berdasarkan bore untuk kepala silinder (2 klep atau 4 klep).",
    fields: [
      { id: "bore", label: "Diameter Piston / Bore (mm)", placeholder: "58", step: "0.1" },
      { id: "valves", label: "Jumlah Klep per Silinder (2 atau 4)", placeholder: "2", step: "2" }
    ],
    calc: (v) => {
      const isFourValve = v.valves >= 4;
      const inMm = isFourValve ? v.bore * 0.37 : v.bore * 0.48;
      const exMm = inMm * 0.85;
      return {
        main: `IN ~${inMm.toFixed(1)} mm | EX ~${exMm.toFixed(1)} mm`,
        detail: `Acuan bore ${v.bore} mm (${isFourValve ? "4 klep/silinder" : "2 klep/silinder"}). Rasio EX/IN sekitar 85%.`,
        copy: `Klep (Bore ${v.bore} mm, ${isFourValve ? "4V" : "2V"}): IN ~${inMm.toFixed(1)} mm, EX ~${exMm.toFixed(1)} mm`
      };
    }
  },
  {
    id: "per-klep",
    cat: "head",
    catLabel: "SPRING",
    title: "Per Klep (Coil Bind)",
    sub: "Cek sisa jarak main per klep saat lift penuh",
    desc: "Pastikan per klep tidak mentok (coil bind) saat noken as mencapai lift maksimum.",
    fields: [
      { id: "installedH", label: "Tinggi Terpasang / Installed Height (mm)", placeholder: "34", step: "0.1" },
      { id: "solidH", label: "Tinggi Mentok / Coil Bind Height (mm)", placeholder: "22.5", step: "0.1" },
      { id: "lift", label: "Lift Maksimum Klep (mm)", placeholder: "9.2", step: "0.1" }
    ],
    calc: (v) => {
      const compressedH = v.installedH - v.lift;
      const safetyGap = compressedH - v.solidH;
      const status = safetyGap >= 1.5 ? "AMAN (jarak sisa ≥ 1.5 mm)." : "RAWAN MENTOK (jarak sisa < 1.5 mm, cek ulang tinggi/ganjal per).";
      return {
        main: `Sisa Jarak ${safetyGap.toFixed(2)} mm`,
        detail: `Tinggi saat lift penuh: ${compressedH.toFixed(2)} mm vs tinggi mentok ${v.solidH} mm. Status: ${status}`,
        copy: `Per Klep: Sisa jarak ${safetyGap.toFixed(2)} mm (Lift ${v.lift} mm) - ${status}`
      };
    }
  },
  {
    id: "kompresi",
    cat: "blok",
    catLabel: "CR",
    title: "Rasio Kompresi",
    sub: "Perbandingan volume silinder & ruang bakar + oktan",
    desc: "Hitung rasio kompresi mesin serta perkiraan rekomendasi oktan BBM.",
    fields: [
      { id: "cc", label: "Volume Silinder / CC (cc)", placeholder: "124.8", step: "0.01" },
      { id: "chamber", label: "Volume Ruang Bakar Total (cc)", placeholder: "12.2", step: "0.01" }
    ],
    calc: (v) => {
      const cr = (v.cc + v.chamber) / v.chamber;
      let ron = "Cocok untuk RON 90–92 (harian).";
      if (cr >= 10.5 && cr < 11.5) ron = "Disarankan minimal RON 92–95.";
      else if (cr >= 11.5) ron = "Kompresi tinggi: disarankan RON 95–98+ & cek timing pengapian.";
      return {
        main: `${cr.toFixed(2)} : 1`,
        detail: `Volume silinder ${v.cc} cc + ruang bakar ${v.chamber} cc. ${ron}`,
        copy: `Rasio Kompresi: ${cr.toFixed(2)} : 1 (${v.cc} cc / ruang bakar ${v.chamber} cc)`
      };
    }
  },
  {
    id: "effective-stroke",
    cat: "blok",
    catLabel: "EFF STROKE",
    title: "Effective Stroke",
    sub: "Langkah & kompresi efektif saat klep IN menutup",
    desc: "Hitung volume silinder efektif dan rasio kompresi efektif setelah klep intake menutup.",
    fields: [
      { id: "bore", label: "Bore / Diameter Piston (mm)", placeholder: "54", step: "0.1" },
      { id: "effStroke", label: "Langkah Efektif Klep Tertutup (mm)", placeholder: "38.5", step: "0.1" },
      { id: "chamber", label: "Volume Ruang Bakar (cc)", placeholder: "11.5", step: "0.1" }
    ],
    calc: (v) => {
      const effCc = ((Math.PI / 4) * v.bore * v.bore * v.effStroke) / 1000;
      const effCr = (effCc + v.chamber) / v.chamber;
      return {
        main: `${effCc.toFixed(2)} cc (CR ${effCr.toFixed(2)}:1)`,
        detail: `Volume silinder efektif ${effCc.toFixed(2)} cc dengan langkah efektif ${v.effStroke} mm.`,
        copy: `Effective Stroke: ${v.effStroke} mm | Volume Efektif ${effCc.toFixed(2)} cc | CR Efektif ${effCr.toFixed(2)}:1`
      };
    }
  },
  {
    id: "kruk-as",
    cat: "blok",
    catLabel: "CRANKSHAFT",
    title: "Kruk As",
    sub: "Perubahan stroke (naik/turun) dari geser pin big-end",
    desc: "Hitung total langkah (stroke) baru dari pergeseran titik center pin big-end.",
    fields: [
      { id: "stdStroke", label: "Stroke Standar (mm)", placeholder: "55.2", step: "0.1" },
      { id: "offset", label: "Geser Pin Big-End (mm, + naik / - turun)", placeholder: "2.0", step: "0.1" }
    ],
    calc: (v) => {
      const newStroke = v.stdStroke + v.offset * 2;
      const diff = newStroke - v.stdStroke;
      return {
        main: `${newStroke.toFixed(2)} mm`,
        detail: `Perubahan total stroke: ${diff >= 0 ? "+" : ""}${diff.toFixed(2)} mm (geser pin ${v.offset} mm × 2).`,
        copy: `Kruk As: Stroke standar ${v.stdStroke} mm + geser ${v.offset} mm = ${newStroke.toFixed(2)} mm`
      };
    }
  },
  {
    id: "piston-speed",
    cat: "blok",
    catLabel: "PISTON SPEED",
    title: "Piston Speed",
    sub: "Kecepatan gerak rata-rata piston (m/s) di RPM tertentu",
    desc: "Cek kecepatan rata-rata piston (m/s) pada putaran mesin tertentu.",
    fields: [
      { id: "stroke", label: "Stroke / Langkah Piston (mm)", placeholder: "55.2", step: "0.1" },
      { id: "rpm", label: "Putaran Mesin (RPM)", placeholder: "9500", step: "100" }
    ],
    calc: (v) => {
      const ms = (2 * (v.stroke / 1000) * v.rpm) / 60;
      let note = "Kategori aman harian.";
      if (ms >= 20 && ms < 25) note = "Kategori performa tinggi (perhatikan oli & valvetrain).";
      else if (ms >= 25) note = "Kategori ekstrem/racing (stres komponen tinggi).";
      return {
        main: `${ms.toFixed(2)} m/s`,
        detail: `Stroke ${v.stroke} mm pada ${v.rpm} RPM. ${note}`,
        copy: `Piston Speed: ${ms.toFixed(2)} m/s (Stroke ${v.stroke} mm @ ${v.rpm} RPM)`
      };
    }
  },
  {
    id: "rpm-limit",
    cat: "blok",
    catLabel: "RPM LIMIT",
    title: "Batas Aman RPM",
    sub: "Estimasi batas maksimal RPM dari target piston speed",
    desc: "Hitung batas putaran mesin maksimal dari panjang stroke dan target piston speed.",
    fields: [
      { id: "stroke", label: "Stroke / Langkah Piston (mm)", placeholder: "55.2", step: "0.1" },
      { id: "maxMs", label: "Target Batas Piston Speed (m/s, harian ~21, racing ~25)", placeholder: "22", step: "0.5" }
    ],
    calc: (v) => {
      const maxRpm = (v.maxMs * 60) / (2 * (v.stroke / 1000));
      return {
        main: `${Math.round(maxRpm).toLocaleString("id-ID")} RPM`,
        detail: `Dengan stroke ${v.stroke} mm pada batas piston speed ${v.maxMs} m/s.`,
        copy: `Batas Aman RPM: ~${Math.round(maxRpm)} RPM (Stroke ${v.stroke} mm, limit ${v.maxMs} m/s)`
      };
    }
  },
  {
    id: "gap-ring",
    cat: "blok",
    catLabel: "RING PISTON",
    title: "Gap Ring Piston",
    sub: "Celah ujung ring kompresi 1 & 2 sesuai bore",
    desc: "Hitung celah aman ujung ring piston saat dipasang di dalam liner silinder.",
    fields: [
      { id: "bore", label: "Diameter Bore / Liner (mm)", placeholder: "53.5", step: "0.1" },
      { id: "factor", label: "Faktor Pemakaian (0.004 harian, 0.005 bore-up/balap)", placeholder: "0.0045", step: "0.0005" }
    ],
    calc: (v) => {
      const ring1 = v.bore * v.factor;
      const ring2 = v.bore * (v.factor + 0.001);
      return {
        main: `Top ${ring1.toFixed(2)} mm | 2nd ${ring2.toFixed(2)} mm`,
        detail: `Acuan celah ring piston untuk bore ${v.bore} mm agar tidak macet saat mesin panas.`,
        copy: `Gap Ring Piston (Bore ${v.bore} mm): Ring 1 = ${ring1.toFixed(2)} mm, Ring 2 = ${ring2.toFixed(2)} mm`
      };
    }
  },
  {
    id: "pickup-rotor",
    cat: "fuel",
    catLabel: "IGNITION",
    title: "Panjang Pickup Rotor",
    sub: "Konversi sudut pengapian (°) ke panjang tonjolan (mm)",
    desc: "Hitung panjang busur tonjolan pulser pada diameter luar magnet/rotor.",
    fields: [
      { id: "rotorD", label: "Diameter Luar Magnet / Rotor (mm)", placeholder: "102", step: "0.1" },
      { id: "deg", label: "Sudut Durasi Tonjolan Pulser (Derajat °)", placeholder: "15", step: "0.5" }
    ],
    calc: (v) => {
      const circumference = Math.PI * v.rotorD;
      const arcMm = (v.deg / 360) * circumference;
      return {
        main: `${arcMm.toFixed(2)} mm`,
        detail: `Keliling rotor ${circumference.toFixed(1)} mm • Setiap 1° setara ${(circumference / 360).toFixed(3)} mm.`,
        copy: `Pickup Rotor: Diameter ${v.rotorD} mm, sudut ${v.deg}° = panjang ${arcMm.toFixed(2)} mm`
      };
    }
  },
  {
    id: "injektor",
    cat: "fuel",
    catLabel: "INJEKTOR",
    title: "Injektor Bahan Bakar",
    sub: "Estimasi debit injektor (cc/menit) sesuai target HP",
    desc: "Hitung kebutuhan flow rate injektor (cc/min) sesuai target tenaga dan duty cycle.",
    fields: [
      { id: "hp", label: "Target Tenaga Mesin (HP / DK)", placeholder: "18", step: "0.5" },
      { id: "cyl", label: "Jumlah Injektor / Silinder", placeholder: "1", step: "1" },
      { id: "duty", label: "Maksimal Duty Cycle (%, standar 80)", placeholder: "80", step: "5" }
    ],
    calc: (v) => {
      const ccMin = (v.hp * 5.25) / (v.cyl * (v.duty / 100));
      return {
        main: `~${Math.ceil(ccMin)} cc/menit`,
        detail: `Untuk target ${v.hp} HP (${v.cyl} injektor) pada batas duty cycle ${v.duty}%.`,
        copy: `Injektor: ~${Math.ceil(ccMin)} cc/menit (Target ${v.hp} HP, duty ${v.duty}%)`
      };
    }
  },
  {
    id: "karbu-tb",
    cat: "fuel",
    catLabel: "KARBU / TB",
    title: "Karburator / Throttle Body",
    sub: "Estimasi diameter venturi dari CC & RPM",
    desc: "Perkirakan diameter venturi karburator atau throttle body berdasarkan kapasitas & target RPM.",
    fields: [
      { id: "cc", label: "Kapasitas Silinder (cc)", placeholder: "150", step: "0.5" },
      { id: "rpm", label: "Target Puncak RPM", placeholder: "9000", step: "100" }
    ],
    calc: (v) => {
      const mm = 0.82 * Math.sqrt((v.cc * v.rpm) / 1000);
      return {
        main: `~${mm.toFixed(1)} mm`,
        detail: `Rentang aman: ${(mm * 0.93).toFixed(1)} mm – ${(mm * 1.07).toFixed(1)} mm untuk ${v.cc} cc @ ${v.rpm} RPM.`,
        copy: `Karbu/TB: ~${mm.toFixed(1)} mm (${v.cc} cc @ ${v.rpm} RPM)`
      };
    }
  },
  {
    id: "intake-filter",
    cat: "fuel",
    catLabel: "INTAKE",
    title: "Intake Filter",
    sub: "Perbandingan luas mulut intake vs area venturi",
    desc: "Hitung luas penampang velocity stack / leher filter udara agar tidak mencekik aliran masuk.",
    fields: [
      { id: "venturiD", label: "Diameter Venturi Karbu/TB (mm)", placeholder: "28", step: "0.5" },
      { id: "intakeD", label: "Diameter Mulut Velocity / Filter (mm)", placeholder: "42", step: "0.5" }
    ],
    calc: (v) => {
      const aVenturi = (Math.PI / 4) * v.venturiD * v.venturiD;
      const aIntake = (Math.PI / 4) * v.intakeD * v.intakeD;
      const ratio = aIntake / aVenturi;
      return {
        main: `${ratio.toFixed(2)}× Luas Venturi`,
        detail: `Luas intake ${aIntake.toFixed(1)} mm² vs venturi ${aVenturi.toFixed(1)} mm² (disarankan ≥ 1.8× agar aliran lancar).`,
        copy: `Intake Filter: Mulut ${v.intakeD} mm = ${ratio.toFixed(2)}x luas venturi ${v.venturiD} mm`
      };
    }
  },
  {
    id: "knalpot",
    cat: "fuel",
    catLabel: "EXHAUST",
    title: "Knalpot Racing",
    sub: "Konversi jumlah klep buang & estimasi diameter leher",
    desc: "Konversi jumlah klep buang per silinder (1 klep untuk 2V, 2 klep untuk 4V/8V) ke luas total & diameter dalam leher knalpot.",
    fields: [
      { id: "exValve", label: "Diameter per Klep Exhaust (mm)", placeholder: "23", step: "0.5" },
      {
        id: "exCount",
        label: "Jumlah Klep Buang per Silinder",
        type: "select",
        value: "1",
        options: [
          { value: "1", label: "1 Klep Buang (Mesin 2 Klep)" },
          { value: "2", label: "2 Klep Buang (Mesin 4 / 8 Klep)" }
        ]
      },
      { id: "cc", label: "Kapasitas Mesin (cc)", placeholder: "130", step: "1" }
    ],
    calc: (v) => {
      const count = Math.max(1, Math.round(v.exCount));
      const singleArea = (Math.PI / 4) * v.exValve * v.exValve;
      const totalArea = singleArea * count;
      const eqExDiameter = Math.sqrt((4 * totalArea) / Math.PI);
      const headerId = eqExDiameter * 1.12;
      const outletId = headerId * 1.25;
      const valveTypeLabel = count === 2 ? "2 klep buang (4V/8V)" : "1 klep buang (2V)";

      return {
        main: `Leher ~${headerId.toFixed(1)} mm`,
        detail: `Konversi ${valveTypeLabel} × ${v.exValve} mm: luas total klep EX ${totalArea.toFixed(1)} mm² (setara Ø ${eqExDiameter.toFixed(1)} mm). Acuan leher ~${headerId.toFixed(1)} mm & sarangan ~${outletId.toFixed(1)} mm (${v.cc} cc).`,
        copy: `Knalpot (${v.cc} cc, ${valveTypeLabel} @ ${v.exValve} mm, Eq Ø ${eqExDiameter.toFixed(1)} mm): Leher ~${headerId.toFixed(1)} mm`
      };
    }
  },
  {
    id: "top-speed",
    cat: "drive",
    catLabel: "TOP SPEED",
    title: "Potensi Top Speed",
    sub: "Estimasi kecepatan puncak (km/jam) dari RPM & gir",
    desc: "Hitung kecepatan teoritis berdasarkan RPM, rasio primer, gigi akhir, final gear, dan ban.",
    fields: [
      { id: "rpm", label: "Putaran Mesin / RPM", placeholder: "10000", step: "100" },
      { id: "primary", label: "Rasio Primer (misal 3.35)", placeholder: "3.35", step: "0.01" },
      { id: "topGear", label: "Rasio Gigi Tertinggi (misal 0.92)", placeholder: "0.92", step: "0.01" },
      { id: "frontGear", label: "Mata Gir Depan", placeholder: "14", step: "1" },
      { id: "rearGear", label: "Mata Gir Belakang", placeholder: "36", step: "1" },
      { id: "wheelMm", label: "Keliling Ban (mm, 80/80-17 ≈ 1758)", placeholder: "1758", step: "1" }
    ],
    calc: (v) => {
      const finalRatio = v.rearGear / v.frontGear;
      const totalReduction = v.primary * v.topGear * finalRatio;
      const wheelRpm = v.rpm / totalReduction;
      const kmh = (wheelRpm * (v.wheelMm / 1000) * 60) / 1000;
      return {
        main: `${kmh.toFixed(1)} km/jam`,
        detail: `Final gear ${finalRatio.toFixed(2)} • Reduksi total ${totalReduction.toFixed(2)} • Putaran roda ${Math.round(wheelRpm)} RPM.`,
        copy: `Potensi Top Speed: ${kmh.toFixed(1)} km/jam @ ${v.rpm} RPM (Gir ${v.frontGear}/${v.rearGear})`
      };
    }
  },
  {
    id: "performa",
    cat: "drive",
    catLabel: "DYNO",
    title: "Potensi Performa (DK & Torsi)",
    sub: "Konversi tenaga (HP/DK) serta torsi (Nm)",
    desc: "Hitung hubungan antara tenaga (DK/HP), torsi (Nm), dan putaran mesin (RPM).",
    fields: [
      { id: "torque", label: "Torsi Mesin (Nm)", placeholder: "13.5", step: "0.1" },
      { id: "rpm", label: "Pada Putaran Mesin (RPM)", placeholder: "8500", step: "100" }
    ],
    calc: (v) => {
      const hp = (v.torque * v.rpm) / 7127;
      const dk = hp * 1.01387;
      return {
        main: `${dk.toFixed(2)} DK (${hp.toFixed(2)} HP)`,
        detail: `Pada torsi ${v.torque} Nm di ${v.rpm} RPM.`,
        copy: `Performa Mesin: ${dk.toFixed(2)} DK / ${hp.toFixed(2)} HP (Torsi ${v.torque} Nm @ ${v.rpm} RPM)`
      };
    }
  },
  {
    id: "rasio-gear",
    cat: "drive",
    catLabel: "GEAR",
    title: "Rasio Final Gear",
    sub: "Hitung rasio mata gir depan-belakang & karakter",
    desc: "Bandingkan mata gir depan dan belakang untuk melihat perbandingan rasio akhir.",
    fields: [
      { id: "front", label: "Mata Gir Depan", placeholder: "14", step: "1" },
      { id: "rear", label: "Mata Gir Belakang", placeholder: "36", step: "1" }
    ],
    calc: (v) => {
      const ratio = v.rear / v.front;
      let char = "Rasio seimbang untuk harian.";
      if (ratio >= 2.8) char = "Rasio berat/pendek: akselerasi bawah lebih ringan & responsif.";
      else if (ratio <= 2.3) char = "Rasio ringan/panjang: napas atas lebih panjang untuk jalur lurus.";
      return {
        main: `${ratio.toFixed(2)} : 1`,
        detail: `Gir ${v.front}T / ${v.rear}T (1 putaran gir depan = ${(1 / ratio).toFixed(3)} putaran roda). ${char}`,
        copy: `Rasio Final Gear: ${ratio.toFixed(2)} : 1 (Depan ${v.front}T / Belakang ${v.rear}T)`
      };
    }
  }
];

const menuViewEl = document.getElementById("menu-view");
const calcViewEl = document.getElementById("calc-view");
const moduleListEl = document.getElementById("module-list");
const searchInputEl = document.getElementById("module-search");
const menuCountEl = document.getElementById("menu-count");
const categoryPillsEl = document.getElementById("category-pills");

const topHomeBtn = document.getElementById("top-home-btn");
const backBtn = document.getElementById("back-btn");
const homeBtn = document.getElementById("home-btn");
const calcCatBadgeEl = document.getElementById("calc-cat-badge");
const calcTitleEl = document.getElementById("calc-title");
const calcDescEl = document.getElementById("calc-desc");
const calcBodyEl = document.getElementById("calc-body");

const navHistory = ["menu"];
let selectedCat = "all";

function renderMenuList() {
  const q = searchInputEl.value.trim().toLowerCase();
  const filtered = MODULES.filter((m) => {
    const matchCat = selectedCat === "all" || m.cat === selectedCat;
    const matchText =
      m.title.toLowerCase().includes(q) ||
      m.sub.toLowerCase().includes(q) ||
      m.catLabel.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  menuCountEl.textContent = `${filtered.length} Tools Ready`;
  moduleListEl.innerHTML = "";

  if (filtered.length === 0) {
    moduleListEl.innerHTML = `<p style="color: var(--muted); padding: 12px; grid-column: 1 / -1;">Pilihan tidak ditemukan. Coba kata kunci lain.</p>`;
    return;
  }

  filtered.forEach((mod) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bento-card";
    btn.innerHTML = `
      <div class="bento-top">
        <span class="bento-tag">${mod.catLabel}</span>
      </div>
      <div>
        <div class="bento-title">${mod.title}</div>
        <div class="bento-sub">${mod.sub}</div>
      </div>
    `;
    btn.addEventListener("click", () => openCalculator(mod));
    moduleListEl.appendChild(btn);
  });
}

function showMenuView(resetFilters = false) {
  if (resetFilters) {
    searchInputEl.value = "";
    selectedCat = "all";
    document.querySelectorAll(".cat-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.cat === "all");
    });
  }
  renderMenuList();
  calcViewEl.classList.add("hidden");
  menuViewEl.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderFieldInput(f) {
  if (f.type === "section") {
    return `<div class="form-section-title">${f.label}</div>`;
  }

  if (f.type === "select" && Array.isArray(f.options)) {
    const opts = f.options
      .map(
        (opt) =>
          `<option value="${opt.value}" ${String(opt.value) === String(f.value ?? "") ? "selected" : ""}>${opt.label}</option>`
      )
      .join("");
    return `
      <div class="form-group">
        <label for="inp-${f.id}">${f.label}</label>
        <select id="inp-${f.id}">${opts}</select>
      </div>
    `;
  }

  return `
    <div class="form-group">
      <label for="inp-${f.id}">${f.label}</label>
      <input
        type="number"
        id="inp-${f.id}"
        step="${f.step || "0.01"}"
        placeholder="Contoh: ${f.placeholder}"
        value="${f.value ?? ""}"
        required
      />
    </div>
  `;
}

function showCalcView(mod) {
  calcCatBadgeEl.textContent = `${mod.catLabel} CALCULATOR`;
  calcTitleEl.textContent = mod.title;
  calcDescEl.textContent = mod.desc;

  const fieldsHtml = mod.fields.map(renderFieldInput).join("");

  calcBodyEl.innerHTML = `
    <form id="active-calc-form" class="form-grid">
      ${fieldsHtml}
      <div class="form-actions">
        <button type="submit" class="btn-neon">HITUNG SEKARANG</button>
        <button type="button" id="active-reset-btn" class="btn-ghost">RESET</button>
      </div>
    </form>
    <div id="active-result" class="result-card hidden"></div>
  `;

  const form = document.getElementById("active-calc-form");
  const resetBtn = document.getElementById("active-reset-btn");
  const resultBox = document.getElementById("active-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const values = {};
    for (const f of mod.fields) {
      if (f.type === "section") continue;
      const rawVal = document.getElementById(`inp-${f.id}`).value;
      const parsed = parseFloat(rawVal);
      const val = f.type === "select" && Number.isNaN(parsed) ? rawVal : parsed;
      if (typeof val === "number" && Number.isNaN(val)) return;
      values[f.id] = val;
    }

    const res = mod.calc(values);
    const detailHtml =
      typeof res.detail === "string" && res.detail.trim().length > 0
        ? `<p class="result-detail">${res.detail}</p>`
        : "";
    const notesHtml =
      Array.isArray(res.notes) && res.notes.length > 0
        ? `<ul class="result-notes-list">${res.notes.map((n) => `<li>${n}</li>`).join("")}</ul>`
        : "";

    resultBox.classList.remove("hidden");
    resultBox.innerHTML = `
      <span class="result-label">OUTPUT RESULT</span>
      <div class="result-main">${res.main}</div>
      ${detailHtml}
      ${notesHtml}
      <button type="button" class="copy-btn">COPY HASIL KE CLIPBOARD</button>
    `;

    resultBox.querySelector(".copy-btn")?.addEventListener("click", async (ev) => {
      const btn = ev.currentTarget;
      try {
        await navigator.clipboard.writeText(res.copy);
        const old = btn.textContent;
        btn.textContent = "COPIED TO CLIPBOARD";
        setTimeout(() => {
          btn.textContent = old;
        }, 1400);
      } catch {
        btn.textContent = "GAGAL MENYALIN";
      }
    });
  });

  resetBtn.addEventListener("click", () => {
    form.reset();
    resultBox.classList.add("hidden");
  });

  menuViewEl.classList.add("hidden");
  calcViewEl.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openCalculator(mod) {
  navHistory.push({ type: "calc", mod });
  showCalcView(mod);
}

function goHome() {
  navHistory.length = 0;
  navHistory.push("menu");
  showMenuView(true);
}

backBtn.addEventListener("click", () => {
  if (navHistory.length > 1) {
    navHistory.pop();
    const prev = navHistory[navHistory.length - 1];
    if (prev === "menu") {
      showMenuView(false);
    } else if (prev && prev.type === "calc") {
      showCalcView(prev.mod);
    }
  } else {
    showMenuView(false);
  }
});

homeBtn.addEventListener("click", goHome);
topHomeBtn.addEventListener("click", goHome);

searchInputEl.addEventListener("input", renderMenuList);

categoryPillsEl.addEventListener("click", (e) => {
  const pill = e.target.closest(".cat-pill");
  if (!pill) return;
  selectedCat = pill.dataset.cat;
  document.querySelectorAll(".cat-pill").forEach((p) => p.classList.remove("active"));
  pill.classList.add("active");
  renderMenuList();
});

const NOTES_KEY = "pporformance_4t_garage_notes_v1";
const notesDrawer = document.getElementById("notes-drawer");
const notesBackdrop = document.getElementById("notes-backdrop");
const openNotesBtn = document.getElementById("open-notes-btn");
const closeNotesBtn = document.getElementById("close-notes-btn");
const workshopNotesEl = document.getElementById("workshop-notes");
const copyNotesBtn = document.getElementById("copy-notes-btn");
const clearNotesBtn = document.getElementById("clear-notes-btn");

workshopNotesEl.value = localStorage.getItem(NOTES_KEY) || "";
workshopNotesEl.addEventListener("input", () => {
  localStorage.setItem(NOTES_KEY, workshopNotesEl.value);
});

function toggleNotes(open) {
  notesDrawer.classList.toggle("hidden", !open);
  notesBackdrop.classList.toggle("hidden", !open);
}

openNotesBtn.addEventListener("click", () => toggleNotes(true));
closeNotesBtn.addEventListener("click", () => toggleNotes(false));
notesBackdrop.addEventListener("click", () => toggleNotes(false));

copyNotesBtn.addEventListener("click", async () => {
  if (!workshopNotesEl.value.trim()) return;
  try {
    await navigator.clipboard.writeText(workshopNotesEl.value);
    const old = copyNotesBtn.textContent;
    copyNotesBtn.textContent = "COPIED";
    setTimeout(() => {
      copyNotesBtn.textContent = old;
    }, 1200);
  } catch {
    copyNotesBtn.textContent = "GAGAL SALIN";
  }
});

clearNotesBtn.addEventListener("click", () => {
  workshopNotesEl.value = "";
  localStorage.removeItem(NOTES_KEY);
});

renderMenuList();