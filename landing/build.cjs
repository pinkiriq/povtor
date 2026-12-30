// Сборка автономного HTML из актуальных файлов проекта
const fs=require('node:fs'),path=require('node:path');
const read=(name,encoding='utf8')=>fs.readFileSync(path.resolve(__dirname,name),encoding);
const base64=name=>read(name,'base64');
const css=read('style.css').replace(/url\((onest-[\w-]+\.woff2)\)/g,(_,name)=>'url(data:font/woff2;base64,'+base64(name)+')');
const source=read('page.html')
 .replace('landing/mark.svg','data:image/svg+xml;base64,'+base64('mark.svg'))
 .replace('<link rel="stylesheet" href="landing/style.css">',()=>'<style>\n'+css+'\n</style>')
 .replace(/<script defer src="landing\/(catalog|site)\.js"><\/script>/g,'')
 .replace('</body>',()=>'<script>\n'+read('catalog.js')+'\n'+read('site.js')+'\n</script>\n</body>')
 .replace('</html>',()=>'<!--\n'+read('Onest-LICENSE.txt').replaceAll('--','==')+'\n-->\n</html>');
const portable=source.replace('<body id="top">',()=>'<body id="top">\n<script type="application/octet-stream" id="demo-source">'+base64('../Повтор.html')+'</script>');
if(process.argv[2]==='--portable') process.stdout.write(portable);
else fs.writeFileSync(path.join(__dirname,'../index.html'),source);

