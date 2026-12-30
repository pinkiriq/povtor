// Пересборка компактного каталога для открытия index.html без сервера
const fs = require('node:fs');
const path = require('node:path');
const items = JSON.parse(fs.readFileSync(path.join(__dirname, '../Данные/exercises.json')));
const data = items.map(({name_ru, primary_muscle_ru, equipment_ru, disciplines, aliases, logging_note_ru, unilateral}) =>
  [name_ru, primary_muscle_ru, equipment_ru, disciplines, aliases, logging_note_ru, unilateral]);
fs.writeFileSync(path.join(__dirname,'catalog.js'), 'const catalog = ' + JSON.stringify(data) + ';\n');
