/**
 * Database lab — queries.js
 * ---------------------
 * Standalone script: connect to the same DB, run example aggregate SELECTs.
 * Run after you have submitted at least one CV via the web form:
 *   node queries.js
 *   npm run queries
 */

const { connectDb, getPool } = require('./db');

async function Queries() {
  await connectDb();
  const pool = getPool();

  // —— QUERY 1: Persons enrolled in more than 2 courses
  console.log('\n── QUERY 1: Persons with more than 2 courses ──');

  const [proStudents] = await pool.query(`
    SELECT CONCAT(p.fName, ' ', p.lName) AS fullName, COUNT(c.idcourse) AS courseCount
    FROM person p
    INNER JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson
    HAVING courseCount > 2
  `);

  proStudents.forEach(row =>
    console.log(`  ${row.fullName} → ${row.courseCount} courses`)
  );

  // —— QUERY 2: Countries with more than 2 persons
  console.log('\n── QUERY 2: Countries with more than 2 persons ──');

  const [populousCountries] = await pool.query(`
    SELECT country, COUNT(idperson) AS personCount
    FROM person
    GROUP BY country
    HAVING personCount > 2
  `);

  populousCountries.forEach(row =>
    console.log(`  Country: ${row.country} → ${row.personCount} persons`)
  );

  // —— QUERY 3: UPDATE email for persons with at least one project
  console.log('\n── QUERY 3: Update emails for active project members ──');

  const [emailUpdateResult] = await pool.query(`
    UPDATE person p
    INNER JOIN project pr ON pr.person_idperson = p.idperson
    SET p.email = CONCAT(p.fName, p.lName, '@company.com')
  `);

  console.log(`  Updated ${emailUpdateResult.affectedRows} email(s).`);

  // —— QUERY 4: DELETE courses belonging to persons from a specific country
  // Using 'Egypt' as an example for the specific country
  console.log('\n── QUERY 4: Delete courses for a specific country (Egypt) ──');

  const [deleteResult] = await pool.query(`
    DELETE c FROM course c
    INNER JOIN person p ON c.person_idperson = p.idperson
    WHERE p.country = 'Egypt'
  `);

  console.log(`  Deleted ${deleteResult.affectedRows} course(s).`);

  // —— QUERY 5: Average languages per country (Average > 1)
  console.log('\n── QUERY 5: Countries with average languages > 1 ──');

  const [avgLanguages] = await pool.query(`
    SELECT p.country, COUNT(l.idlanguage) / COUNT(DISTINCT p.idperson) AS avgLangCount
    FROM person p
    LEFT JOIN language l ON p.idperson = l.person_idperson
    GROUP BY p.country
    HAVING avgLangCount > 1
  `);

  if (avgLanguages.length > 0) {
    avgLanguages.forEach(row =>
      console.log(`  ${row.country} → Average: ${parseFloat(row.avgLangCount).toFixed(2)} languages`)
    );
  } else {
    console.log('  No countries found with an average > 1.');
  }

  await pool.end();
}

Queries().catch(err => console.error('Error:', err.message));