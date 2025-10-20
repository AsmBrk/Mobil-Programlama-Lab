

import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Platform } from 'react-native';

// --- Small layout helper to replace CSS "gap" (not supported in RN) ---
const Stack = ({ children, space = 6, style }) => {
  const kids = React.Children.toArray(children);
  return (
    <View style={style}>
      {kids.map((child, idx) => (
        <View key={idx} style={{ marginBottom: idx < kids.length - 1 ? space : 0 }}>{child}</View>
      ))}
    </View>
  );
};

const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.h2}>{title}</Text>
    <Stack space={6}>{children}</Stack>
  </View>
);

const Code = ({ children }) => (
  <Text style={styles.code}>{String(children)}</Text>
);

function arrowFunctionExamples() {
  const out = [];

  // Basic arrow with implicit return
  const double = x => x * 2;
  out.push(`double(21) => ${double(21)}`);

  // Arrow returning an object — parentheses are required
  const toObj = x => ({ value: x, squared: x * x });
  out.push(`toObj(5) => ${JSON.stringify(toObj(5))}`);

  // Default parameters & concise body
  const add = (a = 0, b = 0) => a + b;
  out.push(`add(3, 4) => ${add(3, 4)}`);

  // "this" binding difference: arrow functions DO NOT bind their own this
  const counter = {
    count: 0,
    incRegular() {
      this.count += 1; // 'this' is the counter object
      return this.count;
    },
    // Intentionally incorrect: using 'this' inside an arrow function will throw when accessed
    incArrow: () => {
      // At call time, 'this' is lexical (likely undefined in strict modules)
      // The next line will throw when executed.
      // @ts-ignore
      // eslint-disable-next-line no-invalid-this
      return (/** @type {any} */ (this)).count + 1;
    },
  };

  const regularAfter = counter.incRegular();
  out.push(`counter.incRegular() => ${regularAfter} (count=${counter.count})`);

  try {
    counter.incArrow.call(counter);
    out.push(`counter.incArrow() unexpectedly worked`);
  } catch (e) {
    out.push(`counter.incArrow() error => ${e?.message ?? e}`);
  }

  return out;
}

function mapFilterReduceExamples() {
  const out = [];
  const nums = [1, 2, 3, 4, 5, 6];

  // map: transform
  const squares = nums.map(n => n * n);
  out.push(`squares via map => [${squares.join(', ')}]`);

  // filter: keep only even
  const evens = nums.filter(n => n % 2 === 0);
  out.push(`evens via filter => [${evens.join(', ')}]`);

  // reduce: sum
  const sum = nums.reduce((acc, n) => acc + n, 0);
  out.push(`sum via reduce => ${sum}`);

  // reduce: group by parity (object accumulation)
  const grouped = nums.reduce((acc, n) => {
    const key = n % 2 === 0 ? 'even' : 'odd';
    acc[key].push(n);
    return acc;
  }, { odd: [], even: [] });
  out.push(`grouped via reduce => ${JSON.stringify(grouped)}`);

  // chain: map -> filter -> reduce (immutable, no mutation)
  const chained = nums
    .map(n => n * 3) // [3,6,9,12,15,18]
    .filter(n => n > 10) // [12,15,18]
    .reduce((acc, n) => acc + n, 0); // 45
  out.push(`chained map→filter→reduce => ${chained}`);

  return out;
}

function scopeHoistExamples() {
  const out = [];

  // Block scope vs function scope
  (function scopeBlock() {
    if (true) {
      var a = 'var-in-if'; // function-scoped
      let b = 'let-in-if'; // block-scoped
      const c = 'const-in-if'; // block-scoped
      out.push(`inside block => a=${a}, b=${b}, c=${c}`);
    }
    out.push(`outside block => a=${a}`); // 'a' is visible
    try {
      // @ts-ignore
      // eslint-disable-next-line no-undef
      out.push(`outside block => b=${b}`);
    } catch (e) {
      out.push(`outside block => b throws => ${e?.message ?? e}`);
    }
    try {
      // @ts-ignore
      // eslint-disable-next-line no-undef
      out.push(`outside block => c=${c}`);
    } catch (e) {
      out.push(`outside block => c throws => ${e?.message ?? e}`);
    }
  })();

  // Hoisting & Temporal Dead Zone (TDZ)
  (function hoistTDZ() {
    let log = '';
    log += `typeof var before declaration => ${typeof v}\n`; // 'undefined' due to hoisting
    try {
      // Accessing a let/const before declaration is a ReferenceError (TDZ)
      // eslint-disable-next-line no-undef
      // @ts-ignore
      // @ts-expect-error
      log += `typeof let before declaration => ${typeof l}\n`;
    } catch (e) {
      log += `let TDZ error => ${e?.message ?? e}\n`;
    }
    var v = 42;
    let l = 7;
    const k = 3;
    log += `after declarations => v=${v}, l=${l}, k=${k}`;
    out.push(log.trim());
  })();

  // Closure in loops: var vs let
  (function closureInLoops() {
    const fnsVar = [];
    for (var i = 0; i < 3; i++) {
      fnsVar.push(() => i); // captures the SAME i (ends at 3)
    }
    const resVar = fnsVar.map(fn => fn()); // [3,3,3]

    const fnsLet = [];
    for (let j = 0; j < 3; j++) {
      fnsLet.push(() => j); // captures a NEW j each iteration
    }
    const resLet = fnsLet.map(fn => fn()); // [0,1,2]

    out.push(`closure with var => [${resVar.join(', ')}]`);
    out.push(`closure with let => [${resLet.join(', ')}]`);
  })();

  return out;
}

// --- Minimal in-app self tests (no external framework) ---
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b) return false;
  if (typeof a !== 'object' || a === null || b === null) return false;
  const ak = Object.keys(a); const bk = Object.keys(b);
  if (ak.length !== bk.length) return false;
  for (const k of ak) {
    if (!deepEqual(a[k], b[k])) return false;
  }
  return true;
}

function runSelfTests() {
  const results = [];
  try {
    // Arrow basics
    const double = x => x * 2;
    results.push({ name: 'double(21) === 42', pass: double(21) === 42 });

    const toObj = x => ({ value: x, squared: x * x });
    results.push({ name: 'toObj(5)', pass: deepEqual(toObj(5), { value: 5, squared: 25 }) });

    // map/filter/reduce
    const nums = [1, 2, 3, 4, 5, 6];
    results.push({ name: 'map squares', pass: deepEqual(nums.map(n => n * n), [1,4,9,16,25,36]) });
    results.push({ name: 'filter evens', pass: deepEqual(nums.filter(n => n % 2 === 0), [2,4,6]) });
    results.push({ name: 'reduce sum', pass: nums.reduce((a,n)=>a+n,0) === 21 });
    const grouped = nums.reduce((acc, n) => { (n%2?acc.odd:acc.even).push(n); return acc; }, { odd: [], even: [] });
    results.push({ name: 'reduce group parity', pass: deepEqual(grouped, { odd:[1,3,5], even:[2,4,6] }) });

    // var vs let closure behavior
    const fnsVar = []; for (var i = 0; i < 3; i++) fnsVar.push(() => i);
    const fnsLet = []; for (let j = 0; j < 3; j++) fnsLet.push(() => j);
    results.push({ name: 'closure with var', pass: deepEqual(fnsVar.map(f=>f()), [3,3,3]) });
    results.push({ name: 'closure with let', pass: deepEqual(fnsLet.map(f=>f()), [0,1,2]) });

    // arrow this-binding should throw
    const obj = { count: 1, bad: () => { /* @ts-ignore */ return (/** @type {any} */ (this)).count; } };
    let threw = false; try { obj.bad.call(obj); } catch { threw = true; }
    results.push({ name: "arrow 'this' misuse throws", pass: threw });
  } catch (e) {
    results.push({ name: 'Unexpected test harness error', pass: false, err: String(e) });
  }
  return results;
}

// =========================
// ASSIGNMENT SCAFFOLD (No design; students continue here)
// =========================

// Helper for some tasks
const isPrime = n => {
  if (n <= 1) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};

// ---- STUDENT TODO: Implement these functions ----
// Keep function names & signatures as-is; tests rely on them.
const Student = {
  tripleAll: (numbers) => numbers.map(n => n * 3),

  onlyPrimes: (numbers) => numbers.filter(isPrime),

  sumOfSquaresEven: (numbers) =>
    numbers.filter(n => n % 2 === 0)
           .map(n => n * n)
           .reduce((a, b) => a + b, 0),

  groupByLength: (words) =>
    words.reduce((acc, w) => {
      const len = w.length;
      if (!acc[len]) acc[len] = [];
      acc[len].push(w);
      return acc;
    }, {}),

  uniqueSorted: (arr) =>
    arr.reduce((acc, val) => {
      if (!acc.includes(val)) acc.push(val);
      return acc;
    }, [])
    .sort((a, b) => a - b),

  countChars: (str) =>
    str.split('').reduce((acc, ch) => {
      acc[ch] = (acc[ch] || 0) + 1;
      return acc;
    }, {}),

  flattenOnce: (nested) =>
    nested.reduce((acc, val) =>
      acc.concat(Array.isArray(val) ? val : [val]), []),

  compose: (...fns) =>
    (x) => fns.reduceRight((v, fn) => fn(v), x),

  closureVarVsLet: () => {
    const fnsVar = [];
    for (var i = 0; i < 3; i++) {
      fnsVar.push(() => i);
    }
    const varResult = fnsVar.map(fn => fn());

    const fnsLet = [];
    for (let j = 0; j < 3; j++) {
      fnsLet.push(() => j);
    }
    const letResult = fnsLet.map(fn => fn());

    return { varResult, letResult };
  },

  demoTDZ: () => {
    try {
      // eslint-disable-next-line no-undef
      // @ts-ignore
      const t = l;
      return 'TDZ not triggered';
    } catch (e) {
      return `ReferenceError demo: ${e?.name || 'Error'}`;
    }
  },

  makeCounter: () => {
    return {
      count: 0,
      incRegular() {
        this.count += 1;
        return this.count;
      },
      incArrow: () => {
        // 'this' bağlanmadığı için çağırıldığında hata verir
        // eslint-disable-next-line no-invalid-this
        return this.count + 1;
      },
    };
  },

  safeIncArrow: () => {
    let count = 0;
    return () => {
      count++;
      return count;
    };
  },
};


function runAssignmentTests() {
  const tests = [];
  const push = (name, fn) => {
    try { const pass = !!fn(); tests.push({ name, pass }); }
    catch (e) { tests.push({ name, pass: false, err: String(e && e.message ? e.message : e) }); }
  };

  // A — Arrays
  push('tripleAll([0,-1,2]) → [0,-3,6]', () => deepEqual(Student.tripleAll([0,-1,2]), [0,-3,6]));
  push('onlyPrimes([0,1,2,17,18,19,20]) → [2,17,19]', () => deepEqual(Student.onlyPrimes([0,1,2,17,18,19,20]), [2,17,19]));
  push('sumOfSquaresEven([2,2,2]) → 12', () => Student.sumOfSquaresEven([2,2,2]) === 12);
  push("groupByLength(['','x','yy','x'])", () => deepEqual(Student.groupByLength(['','x','yy','x']), { '0':[''], '1':['x','x'], '2':['yy'] }));
  push('uniqueSorted([5,4,4,3,2,2,1]) → [1,2,3,4,5]', () => deepEqual(Student.uniqueSorted([5,4,4,3,2,2,1]), [1,2,3,4,5]));
  push("countChars('AaBb!') → { A:1, a:1, B:1, b:1, '!':1 }", () => deepEqual(Student.countChars('AaBb!'), { A:1, a:1, B:1, b:1, '!':1 }));
  push('flattenOnce([1,[2],[3,4],[]]) → [1,2,3,4]', () => deepEqual(Student.flattenOnce([1,[2],[3,4],[]]), [1,2,3,4]));
  push('compose(x=>x+1, x=>x*2)(3) → 7', () => {
    const f = Student.compose(x=>x+1, x=>x*2); return f(3) === 7;
  });

  // B — Scope
  push('closureVarVsLet() → { varResult:[3,3,3], letResult:[0,1,2] }', () => deepEqual(Student.closureVarVsLet(), { varResult:[3,3,3], letResult:[0,1,2] }));
  push("demoTDZ() string includes 'ReferenceError'", () => String(Student.demoTDZ()).indexOf('ReferenceError') !== -1);

  // C — Arrow & this
  push('makeCounter().incArrow() throws', () => {
    const c = Student.makeCounter(); let threw = false; try { c.incArrow(); } catch { threw = true; } return threw;
  });
  push('safeIncArrow() increments safely', () => {
    const safe = Student.safeIncArrow(); const before = safe(); const after = safe(); return typeof before === 'number' && after === before + 1;
  });

  return tests;
}

export default function JsFundamentalsExamples() {
  const [sections, setSections] = useState([]);
  const [tests, setTests] = useState([]);
  const [assignTests, setAssignTests] = useState([]);

  const run = () => {
    const data = [
      { title: 'Arrow Functions', lines: arrowFunctionExamples() },
      { title: 'map / filter / reduce', lines: mapFilterReduceExamples() },
      { title: 'var / let / const: Scope, Hoisting, Closures', lines: scopeHoistExamples() },
    ];
    setSections(data);
    setTests(runSelfTests());
  };

  const runAssignments = () => {
    setAssignTests(runAssignmentTests());
  };

  useEffect(() => {
    run();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.h1}>JavaScript Essentials for React Native</Text>
      <Text style={styles.p}>
        Aşağıda React Native içinde güvenle çalıştırabileceğiniz kısa, odaklı örnekler var. Her
        bölümde satır içi açıklamalar ve çıktılar listelenir. Kod, uygulama durumunu
        değiştirmez ve sadece eğitim amaçlıdır.
      </Text>

      <Pressable onPress={run} style={styles.button}>
        <Text style={styles.buttonText}>Run Examples & Tests</Text>
      </Pressable>

      {sections.map((sec, idx) => (
        <Section key={idx} title={sec.title}>
          {sec.lines.map((line, i) => (
            <Code key={i}>{line}</Code>
          ))}
        </Section>
      ))}

      <Section title="Self Tests">
        {tests.length === 0 ? (
          <Text style={styles.p}>No tests run yet.</Text>
        ) : (
          tests.map((t, i) => (
            <Text key={i} style={[styles.code, { backgroundColor: t.pass ? '#142a1a' : '#2a1414' }]}>
              {t.pass ? 'PASS' : 'FAIL'} — {t.name}{t.err ? ` — ${t.err}` : ''}
            </Text>
          ))
        )}
      </Section>

      <Section title="Uygulama Görevi (Siz devam edeceksiniz)">
        <Text style={styles.p}>
          Aşağıdaki testleri geçecek şekilde <Code>Student</Code> fonksiyonlarını bu dosyada
          uygulayın. Butona bastığınızda PASS/FAIL durumlarını göreceksiniz.
        </Text>
        <Pressable onPress={runAssignments} style={styles.button}>
          <Text style={styles.buttonText}>Run Assignment Tests</Text>
        </Pressable>
        {assignTests.length === 0 ? (
          <Text style={styles.p}>Henüz çalıştırılmadı.</Text>
        ) : (
          assignTests.map((t, i) => (
            <Text key={i} style={[styles.code, { backgroundColor: t.pass ? '#142a1a' : '#2a1414' }]}>
              {t.pass ? 'PASS' : 'FAIL'} — {t.name}{t.err ? ` — ${t.err}` : ''}
            </Text>
          ))
        )}
      </Section>

      <Section title="Bonus: Rendering with map()">
        <Text style={styles.p}>
          Aşağıda <Code>map()</Code> kullanarak küçük bir liste oluşturan basit bir örnek var.
        </Text>
        <RenderListExample />
      </Section>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

function RenderListExample() {
  const items = [
    { id: 'a', title: 'map → transform' },
    { id: 'b', title: 'filter → select subset' },
    { id: 'c', title: 'reduce → fold/aggregate' },
  ];
  return (
    <View style={styles.list}>
      {items.map((item, idx) => (
        <View key={item.id} style={[styles.listItem, { marginBottom: idx < items.length - 1 ? 6 : 0 }]}>
          <Text style={[styles.bullet, { marginRight: 8 }]}>•</Text>
          <Text style={styles.p}>{item.title}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#0b1020' },
  h1: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e8ecff',
    marginBottom: 8,
  },
  h2: {
    fontSize: 18,
    fontWeight: '600',
    color: '#cbd6ff',
    marginBottom: 6,
  },
  p: {
    fontSize: 14,
    color: '#c9cee8',
  },
  code: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 13,
    backgroundColor: '#141a33',
    color: '#e2e8ff',
    padding: 8,
    borderRadius: 10,
  },
  section: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#0f1530',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1c2452',
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 8,
  },
  buttonText: { color: 'white', fontWeight: '600' },
  list: { marginTop: 6 },
  listItem: { flexDirection: 'row', alignItems: 'center' },
  bullet: { color: '#9bb1ff', fontSize: 18 },
});